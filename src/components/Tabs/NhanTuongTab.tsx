import React, { useState, useRef } from "react";
import { Upload, ScanFace, Sparkles, AlertCircle, RefreshCcw, CheckCircle2 } from "lucide-react";
import { CopyableMarkdown } from "../CopyableMarkdown";
import { motion, AnimatePresence } from "motion/react";
import { getApiUrl } from "../../utils/apiConfig";
import { ensureAiDisclaimer } from "../../constants/ai";
import { handleAIError } from "../../utils/aiErrorHandler";

function cn(...inputs: (string | boolean | undefined | null)[]) {
  return inputs.filter(Boolean).join(" ");
}

export type ReadingCategory = "all" | "face" | "hand" | "body";

export const NhanTuongTab: React.FC<{ t: (key: string) => string }> = ({ t }) => {
  const [readingCategory, setReadingCategory] = useState<ReadingCategory>("all");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [heicConverting, setHeicConverting] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPreviewFailed(false);
      const isHeic = file.name.toLowerCase().endsWith('.heic') || 
                     file.name.toLowerCase().endsWith('.heif') || 
                     file.type === 'image/heic' || 
                     file.type === 'image/heif' ||
                     file.type === 'image/heic-sequence';

      let activeFile = file;

      if (isHeic) {
        setHeicConverting(true);
        setError(null);
        try {
          console.log("Sử dụng máy chủ hiệu suất cao để chuyển đổi định dạng HEIC siêu tốc...");
          const rawHeicBase64 = await fileToBase64(file);
          const response = await fetch(getApiUrl('/api/convert-heic'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ imageBase64: rawHeicBase64 })
          });
          if (!response.ok) {
            throw new Error("Không thể kết nối dịch vụ giải mã ảnh HEIC từ xa.");
          }
          const data = await response.json();
          if (data.imageBase64) {
            const blob = dataURItoBlob(data.imageBase64);
            activeFile = new File([blob], file.name.replace(/\.(heic|heif)$/i, '.jpg'), {
              type: 'image/jpeg',
              lastModified: Date.now()
            });
            console.log("Giải mã HEIC qua máy chủ thành công!");
          } else {
            throw new Error("Dữ liệu ảnh chuyển đổi rỗng từ máy chủ.");
          }
        } catch (serverErr: any) {
          console.warn("Lỗi chuyển đổi HEIC phía máy chủ, thử dùng thư viện khách heic2any phòng hờ...", serverErr);
          try {
            console.log("Đang nỗ lực chuyển đổi dự phòng bằng client-side heic2any...");
            const heic2anyModule = await import('heic2any');
            const heic2anyFn = heic2anyModule.default || heic2anyModule;
            const result = await heic2anyFn({
              blob: file,
              toType: 'image/jpeg',
              quality: 0.8
            });
            
            let blobResult: Blob;
            if (Array.isArray(result)) {
              blobResult = result[0];
            } else {
              blobResult = result;
            }
            
            activeFile = new File([blobResult], file.name.replace(/\.(heic|heif)$/i, '.jpg'), {
              type: 'image/jpeg',
              lastModified: Date.now()
            });
            console.log("Giải mã HEIC bằng heic2any dự phòng thành công!");
          } catch (clientErr) {
            console.error("Cả phương pháp tối ưu HEIC đều bất thành:", clientErr);
            setError("Lưu ý: Hệ thống gặp trở ngại khi hiển thị định dạng ảnh HEIC trực tiếp trên điện thoại của bạn. Quý khách có thể thử chụp màn hình ảnh hoặc chuyển sang tải lên tệp ảnh đuôi PNG/JPG thường để có kết quả tốt nhất!");
          }
        } finally {
          setHeicConverting(false);
        }
      } else {
        if (!file.type.startsWith("image/") && !file.name.toLowerCase().match(/\.(jpe?g|png|webp)$/i)) {
          setError("Vui lòng tải lên một tệp hình ảnh hợp lệ (JPEG, PNG, WEBP).");
          return;
        }
      }

      let optimizedFile = activeFile;
      try {
        optimizedFile = await compressAndResizeImage(activeFile, 1000, 1000);
      } catch (compressErr) {
        console.warn("Lỗi nén ảnh:", compressErr);
      }

      setImageFile(optimizedFile);
      setPreviewFailed(false);
      setError(null);
      setResult(null);

      // Instantly set lightweight Object URL as preview to avoid browser memory pressure crashes
      try {
        const blobUrl = URL.createObjectURL(optimizedFile);
        setImagePreview(blobUrl);
      } catch (blobErr) {
        console.warn("Lỗi tạo ObjectURL, sử dụng FileReader...", blobErr);
        const reader = new FileReader();
        reader.onload = () => {
          if (reader.result) {
            setImagePreview(reader.result.toString());
          }
        };
        reader.readAsDataURL(optimizedFile);
      }
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleAnalyze = async () => {
    if (!imageFile) return;

    setLoading(true);
    setError(null);

    try {
      const base64Data = await fileToBase64(imageFile);
      let mimeType = imageFile.type;
      if (!mimeType || mimeType === 'application/octet-stream' || !mimeType.startsWith('image/')) {
        const ext = imageFile.name.toLowerCase().split('.').pop();
        if (ext === 'heic') mimeType = 'image/heic';
        else if (ext === 'heif') mimeType = 'image/heif';
        else if (ext === 'png') mimeType = 'image/png';
        else if (ext === 'webp') mimeType = 'image/webp';
        else mimeType = 'image/jpeg';
      }
      const localKey = (typeof localStorage !== "undefined" ? localStorage.getItem("user_gemini_key") : "") || "";

      const response = await fetch(getApiUrl("/api/analyze"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageParams: {
            mimeType,
            data: base64Data,
          },
          category: readingCategory,
          apiKey: localKey,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Có lỗi xảy ra khi phân tích.");
      }

      setResult(ensureAiDisclaimer(data.result));
    } catch (err: any) {
      setError(handleAIError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setImageFile(null);
    setImagePreview(null);
    setResult(null);
    setError(null);
    setPreviewFailed(false);
  };

  return (
    <div className="w-full bg-[#FDFCF8] text-[#2C2420] font-serif selection:bg-[#8B2622]/20 selection:text-[#2C2420] rounded-3xl p-4 sm:p-8 shadow-sm border border-stone-200/60">
      {/* Tab Inner Header */}
      <div className="border-b border-[#2C2420]/10 pb-6 mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex flex-col">
          <span className="text-[10px] tracking-[0.3em] uppercase opacity-60 mb-1 font-sans">Kinh Điển Nhân Tướng Học</span>
          <h2 className="text-2xl lg:text-3xl font-bold tracking-tighter uppercase">
            Cổ Thư Nhân Tướng
          </h2>
        </div>
        {/* Category selector */}
        <nav className="flex flex-wrap gap-4 md:gap-6 text-[10px] uppercase tracking-widest font-sans font-bold">
          {(['all', 'face', 'hand', 'body'] as const).map((cat) => {
            const labels = {
              all: "Toàn Diện",
              face: "Diện Tướng",
              hand: "Thủ Tướng",
              body: "Cốt Cách",
            };
            return (
              <button
                key={cat}
                onClick={() => setReadingCategory(cat)}
                className={cn(
                  "pb-1 border-b-2 transition-all",
                  readingCategory === cat ? "border-[#8B2622] text-[#8B2622]" : "border-transparent opacity-40 hover:opacity-100"
                )}
              >
                {labels[cat]}
              </button>
            );
          })}
        </nav>
        
        <div className="hidden sm:flex items-center gap-3">
           <div className="w-9 h-9 border border-[#2C2420] rounded-full flex items-center justify-center italic font-serif text-sm">
              {readingCategory === 'all' ? 'I' : readingCategory === 'face' ? 'II' : readingCategory === 'hand' ? 'III' : 'IV'}
           </div>
           <span className="text-[10px] leading-tight font-serif uppercase tracking-wider">
              Quyển {readingCategory === 'all' ? 'I' : readingCategory === 'face' ? 'II' : readingCategory === 'hand' ? 'III' : 'IV'}:<br/>
              <span className="font-bold text-[#8B2622]">
                {readingCategory === 'all' ? 'Tổng Quan' : readingCategory === 'face' ? 'Diện Tướng' : readingCategory === 'hand' ? 'Thủ Tướng' : 'Thân Hình'}
              </span>
           </span>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full">
        <div className="text-center max-w-xl mx-auto mb-4 space-y-1 relative">
          <h3 className="text-xl font-bold tracking-tight">Huyền Bí Nhân Tướng</h3>
          <p className="text-[#2C2420]/70 leading-relaxed font-serif text-xs sm:text-sm">
            Tải lên bức ảnh rõ nét để nhận luận đoán chuyên sâu về diện mạo và vận mệnh.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 relative z-10">
          {/* Left Column: Upload & Actions */}
          <div className={cn("md:col-span-12 transition-all duration-700 ease-in-out", result ? "md:col-span-4" : "md:col-span-8 md:col-start-3")}>
            <div className="bg-[#F7F3EA] border border-[#2C2420]/10 p-2 relative overflow-hidden group">
              <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: "radial-gradient(#000 1px, transparent 1px)", backgroundSize: "20px 20px" }}></div>

              {/* Decorative corner accents */}
              <div className="absolute top-0 left-0 w-6 h-6 border-t border-l border-[#8B2622]/30 m-2"></div>
              <div className="absolute top-0 right-0 w-6 h-6 border-t border-r border-[#8B2622]/30 m-2"></div>
              <div className="absolute bottom-0 left-0 w-6 h-6 border-b border-l border-[#8B2622]/30 m-2"></div>
              <div className="absolute bottom-0 right-0 w-6 h-6 border-b border-r border-[#8B2622]/30 m-2"></div>

              <div className="relative rounded-none p-4 sm:p-6 flex flex-col items-center justify-center min-h-[240px]">
                <AnimatePresence mode="wait">
                  {!imagePreview ? (
                    <motion.div
                      key="upload"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="flex flex-col items-center justify-center w-full"
                    >
                      {heicConverting ? (
                        <div className="flex flex-col items-center justify-center py-6">
                          <div className="w-12 h-12 border-4 border-[#8B2622]/20 border-t-[#8B2622] rounded-full animate-spin"></div>
                          <p className="mt-4 text-[10px] font-sans font-bold text-[#8B2622] tracking-wider animate-pulse">ĐANG CHUYỂN HÓA ĐỊNH DẠNG HEIC/HEIF...</p>
                        </div>
                      ) : (
                        <>
                          <button
                            onClick={handleUploadClick}
                            className="w-20 h-20 rounded-full border border-dashed border-[#2C2420]/30 flex items-center justify-center text-[#2C2420] hover:bg-[#8B2622]/5 hover:border-[#8B2622]/50 hover:text-[#8B2622] hover:scale-105 transition-all duration-300 bg-[#FDFCF8]"
                          >
                            <Upload className="w-6 h-6" strokeWidth={1} />
                          </button>
                          <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleImageChange}
                            accept="image/*"
                            className="hidden"
                          />
                          <div className="mt-6 text-center">
                            <p className="text-[#2C2420] font-bold mb-1 text-base">Tải lên ảnh cần phân tích</p>
                            <p className="text-[#2C2420]/50 text-xs font-sans">Định dạng JPG, PNG, HEIC. Chụp rõ nét phần cần xem.</p>
                          </div>
                        </>
                      )}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="preview"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="w-full flex flex-col items-center"
                    >
                      <div className="relative w-full max-w-xs overflow-hidden ring-1 shadow-lg bg-[#FDFCF8] ring-[#2C2420]/10 p-2 min-h-[220px] flex flex-col justify-center items-center">
                        {previewFailed ? (
                          <div className="flex flex-col items-center justify-center p-4 text-center space-y-3">
                            <div className="w-12 h-12 rounded-full bg-[#8B2622]/5 flex items-center justify-center border border-[#8B2622]/10 animate-pulse">
                              <CheckCircle2 className="w-6 h-6 text-[#8B2622]" />
                            </div>
                            <p className="text-[11px] font-sans font-bold text-[#8B2622] uppercase tracking-wider">
                              Ảnh nhân tướng đã sẵn sàng
                            </p>
                            <p className="text-[10px] text-[#2C2420]/70 font-sans leading-normal">
                              Tệp hình ảnh đã nạp thành công vào bộ nhớ tạm thời. Sẵn sàng bắt đầu phân tích cổ thư phong thủy.
                            </p>
                          </div>
                        ) : (
                          <img 
                            src={imagePreview} 
                            alt="Face Preview" 
                            referrerPolicy={imagePreview && (imagePreview.startsWith("http") || imagePreview.startsWith("//")) ? "no-referrer" : undefined}
                            onError={() => {
                              console.warn("Face preview failed to load, trying blob fallback...");
                              if (imagePreview?.startsWith('data:') && imageFile) {
                                try {
                                  const blobUrl = URL.createObjectURL(imageFile);
                                  setImagePreview(blobUrl);
                                } catch (e) {
                                  setPreviewFailed(true);
                                }
                              } else {
                                setPreviewFailed(true);
                              }
                            }}
                            className="w-full h-auto object-cover aspect-[3/4]"
                          />
                        )}
                        {loading && (
                          <div className="absolute inset-0 bg-[#FDFCF8]/80 backdrop-blur-sm flex flex-col items-center justify-center border-2 border-[#8B2622]/20 m-2">
                            <div className="relative w-14 h-14 flex items-center justify-center">
                              <div className="absolute inset-0 border-t-2 border-[#8B2622] rounded-full animate-spin"></div>
                              <ScanFace className="w-5 h-5 text-[#8B2622] animate-pulse" strokeWidth={1.5} />
                            </div>
                            <p className="text-[#8B2622] mt-3 font-sans font-bold uppercase tracking-widest text-[10px]">Đang xem tướng...</p>
                          </div>
                        )}
                      </div>

                      {!loading && !result && (
                         <div className="mt-8 flex flex-col sm:flex-row gap-4 w-full max-w-xs">
                          <button
                            onClick={handleAnalyze}
                            className="flex-1 bg-[#2C2420] hover:bg-[#4A3B35] text-white font-sans font-bold uppercase tracking-widest text-[10px] py-3.5 px-6 flex items-center justify-center gap-2 transition-colors shadow-md"
                          >
                            <Sparkles className="w-4 h-4" />
                            <span>Luận Giải</span>
                          </button>
                          <button
                            onClick={handleReset}
                            className="w-12 h-[46px] border border-[#2C2420] hover:bg-[#2C2420]/5 text-[#2C2420] rounded-none flex items-center justify-center transition-colors"
                            aria-label="Chọn ảnh khác"
                          >
                            <RefreshCcw className="w-4 h-4" strokeWidth={1.5} />
                          </button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {error && (
               <motion.div 
                 initial={{ opacity: 0, y: 10 }}
                 animate={{ opacity: 1, y: 0 }}
                 className="mt-6 bg-[#8B2622]/5 border-l-2 border-[#8B2622] text-[#8B2622] px-5 py-4 flex items-start gap-3 shadow-sm rounded-lg"
               >
                 <AlertCircle className="w-5 h-5 flex-shrink-0 mt-1 text-[#8B2622]" strokeWidth={1.5} />
                 <div className="text-xs leading-relaxed w-full min-w-0">
                   <CopyableMarkdown content={error} />
                 </div>
               </motion.div>
            )}
          </div>

          {/* Right Column: Results */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="md:col-span-8"
              >
                <div className="border border-[#2C2420]/10 bg-[#FDFCF8] p-6 sm:p-10 shadow-lg relative min-h-[360px]">
                  
                  <div className="flex items-center gap-3 mb-6 border-b border-[#2C2420]/10 pb-4">
                    <span className="text-[#8B2622] uppercase font-sans font-bold tracking-widest text-[10px] opacity-60">Luận Giải</span>
                    <h3 className="text-xl font-bold tracking-tighter ml-auto">KẾT QUẢ ĐỒNG NHÂN</h3>
                  </div>

                  <div className="prose prose-stone max-w-none">
                     <div className="markdown-body text-[#2C2420] leading-relaxed space-y-4">
                        <CopyableMarkdown content={ensureAiDisclaimer(result || "")} />
                     </div>
                  </div>

                  <div className="mt-10 pt-4 border-t border-[#2C2420]/10 flex justify-end">
                    <button
                      onClick={handleReset}
                      className="text-[9px] uppercase font-sans tracking-widest font-bold text-[#2C2420]/60 hover:text-[#8B2622] transition-colors flex items-center gap-2"
                    >
                      <RefreshCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                      Xem Tướng Mới
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

// Helper to convert File to base64 string
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      let encoded = reader.result?.toString().replace(/^data:(.*,)?/, "");
      if (encoded && encoded.length % 4 > 0) {
        encoded += "=".repeat(4 - (encoded.length % 4));
      }
      resolve(encoded || "");
    };
    reader.onerror = (error) => reject(error);
  });
}

function dataURItoBlob(dataURI: string): Blob {
  const byteString = atob(dataURI.split(',')[1]);
  const mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  return new Blob([ab], { type: mimeString });
}

function compressAndResizeImage(file: File, maxW: number = 800, maxH: number = 800): Promise<File> {
  return new Promise((resolve) => {
    if (!file.type.startsWith('image/')) {
      resolve(file);
      return;
    }
    
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        
        if (width > maxW || height > maxH) {
          if (width > height) {
            height = Math.round((height * maxW) / width);
            width = maxW;
          } else {
            width = Math.round((width * maxH) / height);
            height = maxH;
          }
        }
        
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file);
          return;
        }
        
        ctx.drawImage(img, 0, 0, width, height);
        
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, "") + "_compressed.jpg", {
                type: 'image/jpeg',
                lastModified: Date.now()
              });
              resolve(compressedFile);
            } else {
              resolve(file);
            }
          },
          'image/jpeg',
          0.8
        );
      };
      img.onerror = () => {
        resolve(file);
      };
      img.src = reader.result as string;
    };
    reader.onerror = () => {
      resolve(file);
    };
    reader.readAsDataURL(file);
  });
}

export default NhanTuongTab;

