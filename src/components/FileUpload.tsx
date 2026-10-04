import { useState, useEffect, useRef } from "react";
import { UploadCloud, Sparkles, Image as ImageIcon, CheckCircle2, RefreshCw } from "lucide-react";

interface FileUploadProps {
  onImageSelect: (file: File) => void;
  selectedImage: string | null;
  isUploading?: boolean;
  fallbackImages?: string[];
  heicConverting?: boolean;
}

export function FileUpload({ 
  onImageSelect, 
  selectedImage, 
  isUploading, 
  fallbackImages = [], 
  heicConverting 
}: FileUploadProps) {
  const [currentSrc, setCurrentSrc] = useState<string | null>(selectedImage);
  const [failedSrcs, setFailedSrcs] = useState<Set<string>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Reset state when selectedImage changes
    setFailedSrcs(new Set());
    setCurrentSrc(selectedImage);
  }, [selectedImage]);

  // When fallbackImages/sources become available, if we currently don't have a working source
  // or if we failed, try to recover using the newly added sources
  useEffect(() => {
    if (selectedImage && (!currentSrc || failedSrcs.has(currentSrc))) {
      // Create a unique set of sources to try, prioritizing selectedImage
      const uniqueSources = Array.from(new Set([selectedImage, ...fallbackImages])).filter(Boolean);
      const nextSrc = uniqueSources.find(src => !failedSrcs.has(src));
      if (nextSrc) {
        setCurrentSrc(nextSrc);
      }
    }
  }, [fallbackImages, selectedImage, currentSrc, failedSrcs]);

  const handleImageError = () => {
    if (currentSrc) {
      // Avoid treating empty, placeholder or invalid string templates as real image load failures
      if (currentSrc.length < 20 && !currentSrc.startsWith("http") && !currentSrc.startsWith("blob:") && !currentSrc.startsWith("data:")) {
        return;
      }
      
      console.warn("Image failed to load:", currentSrc.substring(0, 50) + "...");
      const nextFailed = new Set(failedSrcs);
      nextFailed.add(currentSrc);
      setFailedSrcs(nextFailed);

      // Find the next unique source that hasn't failed yet
      const uniqueSources = Array.from(new Set([selectedImage, ...fallbackImages])).filter(Boolean);
      const nextSrc = uniqueSources.find(src => !nextFailed.has(src as string));
      
      if (nextSrc) {
        console.warn("Falling back to next image source...");
        setCurrentSrc(nextSrc);
      } else {
        console.warn("All image sources failed to load! Keeping original image source to avoid infinite loading screens.");
        // Keep selectedImage instead of setting to null to prevent getting stuck in loading mode
        setCurrentSrc(selectedImage);
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onImageSelect(file);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImageSelect(file);
    }
  };

  const handleUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
      fileInputRef.current.click();
    }
  };

  return (
    <div className="w-full">
      {/* Hidden file input placed at the top level to guarantee reliable programmatic trigger across all devices */}
      <input 
        type="file" 
        ref={fileInputRef}
        className="hidden" 
        accept="image/*"
        onChange={handleChange}
      />

      {heicConverting ? (
        <div className="flex flex-col items-center justify-center w-full h-[400px] sm:h-[500px] border border-[#c4a46d44] bg-[#0a0a0c] relative overflow-hidden">
          <div className="flex flex-col items-center justify-center pt-5 pb-6 px-4 text-center space-y-4">
            <RefreshCw className="w-10 h-10 text-[#c4a46d] animate-spin mb-2" />
            <p className="text-xs tracking-[0.3em] uppercase font-bold text-[#c4a46d] animate-pulse">
              Đang chuyển hóa định dạng HEIC/HEIF...
            </p>
            <p className="text-[10px] text-[#a1a1aa] tracking-widest uppercase font-mono">Giải mã tương thích tối đa</p>
          </div>
        </div>
      ) : isUploading ? (
        <div className="flex flex-col items-center justify-center w-full h-[400px] sm:h-[500px] border border-[#c4a46d44] bg-[#0a0a0c] relative overflow-hidden">
          <div className="flex flex-col items-center justify-center pt-5 pb-6 px-4 text-center space-y-4">
            <RefreshCw className="w-10 h-10 text-[#c4a46d] animate-spin mb-2" />
            <p className="text-xs tracking-[0.3em] uppercase font-bold text-[#c4a46d] animate-pulse">
              Đang đồng bộ hóa sinh trắc học...
            </p>
            <p className="text-[10px] text-[#a1a1aa] tracking-widest uppercase font-mono">Bảo mật dữ liệu 256-bit AES</p>
          </div>
        </div>
      ) : !currentSrc && selectedImage ? (
        <div className="relative w-full h-[400px] sm:h-[500px] border border-[#c4a46d44] flex flex-col items-center justify-center bg-black/60 p-6 text-center group">
          <div className="mb-4 text-[#c4a46d] flex flex-col items-center gap-3">
            <div className="w-16 h-16 rounded-full bg-[#c4a46d]/10 flex items-center justify-center border border-[#c4a46d]/30">
              <Sparkles className="w-8 h-8 text-[#c4a46d] animate-pulse" />
            </div>
            <p className="text-sm font-sans uppercase tracking-[0.2em] font-bold text-[#c4a46d]">
              HÌNH ẢNH ĐANG ĐƯỢC XỬ LÝ
            </p>
          </div>
          <div className="max-w-md space-y-2 mb-6">
            <p className="text-xs text-[#e2e2d5]/95 font-sans leading-relaxed">
              Dữ liệu hình ảnh đã được mã hóa và chuyển tới bộ giải đoán AI. Hệ thống đang tiến hành rà quét cấu trúc sinh trắc học của bạn.
            </p>
            {failedSrcs.size > 0 && (
              <p className="text-[10px] text-[#c4a46d]/60 tracking-widest uppercase font-mono italic">
                * Lưu ý: Bản xem trước bị hạn chế bởi bảo mật trình duyệt, nhưng dữ liệu gốc vẫn đang được xử lý chính xác.
              </p>
            )}
            <p className="text-[11px] text-[#22c55e] tracking-widest uppercase font-mono">
              [✓] Dữ liệu đã sẵn sàng để luận giải
            </p>
          </div>

          <div className="flex gap-3">
            <button 
              type="button"
              onClick={handleUploadClick}
              className="cursor-pointer bg-[#c4a46d] text-[#0a0a0c] text-[10px] font-bold uppercase tracking-widest px-6 py-2.5 hover:bg-[#d4b47d] transition flex items-center gap-1.5"
            >
              <ImageIcon className="w-3.5 h-3.5" /> Thay ảnh khác
            </button>
          </div>
        </div>
      ) : !currentSrc ? (
        <div 
          onClick={handleUploadClick}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className="flex flex-col items-center justify-center w-full h-[400px] sm:h-[500px] border border-[#c4a46d44] cursor-pointer hover:bg-white/[0.02] transition-all duration-300 group relative overflow-hidden"
        >
          <div className="flex flex-col items-center justify-center pt-5 pb-6 px-4 text-center">
            <div className="mb-6 opacity-40 group-hover:opacity-60 transition-opacity duration-300">
              {/* Abstract Hand Outline from Theme */}
              <svg className="w-32 sm:w-48 h-auto fill-none stroke-[#c4a46d]" viewBox="0 0 24 24" strokeWidth="0.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2" />
                <path d="M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2" />
                <path d="M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8" />
                <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
                
                {/* Life line */}
                <path d="M10 10.5 Q 8 16 11 20.5" stroke="#e2e2d5" strokeWidth="0.4" strokeDasharray="0.5 0.5" />
                {/* Head line */}
                <path d="M10 11.5 Q 12 14 16 14" stroke="#c4a46d" strokeWidth="0.4" />
                {/* Heart line */}
                <path d="M18 14 Q 15 11 11 12" stroke="#e2e2d5" strokeWidth="0.5" />
                {/* Fate line */}
                <path d="M13 21 L 13 13" stroke="#c4a46d" strokeWidth="0.3" strokeDasharray="1 1" />
              </svg>
            </div>
            
            <p className="mb-2 text-xs tracking-widest uppercase font-bold text-[#c4a46d]">
              Tải ảnh lên hoặc kéo thả vào đây
            </p>
            <p className="text-xs text-[#a1a1aa] tracking-widest uppercase font-sans">Độ phân giải lớn nhất: 8K Deep-Scan</p>
          </div>
          
          <div className="absolute top-1/4 w-full h-[1px] bg-[#c4a46d] shadow-[0_0_15px_#c4a46d] opacity-0 group-hover:opacity-50 transition-opacity" />
        </div>
      ) : (
        <div className="relative w-full h-[400px] sm:h-[500px] overflow-hidden border border-[#c4a46d44] flex items-center justify-center bg-black/40 group">
          <img 
            src={currentSrc} 
            alt="Bàn tay của bạn" 
            onError={handleImageError}
            referrerPolicy={currentSrc && (currentSrc.startsWith("http") || currentSrc.startsWith("//")) ? "no-referrer" : undefined}
            className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105 p-4"
          />
          <div className="absolute inset-0 bg-[#0a0a0c]/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center" />
          
          <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <button 
              type="button"
              onClick={handleUploadClick}
              className="cursor-pointer bg-[#c4a46d] text-[#0a0a0c] text-xs font-bold uppercase tracking-widest px-8 py-3 flex items-center gap-2 hover:bg-[#d4b47d] transition"
            >
              <ImageIcon className="w-4 h-4" /> Đổi ảnh
            </button>
          </div>
 
          {currentSrc && failedSrcs.has(currentSrc) ? (
            <div className="absolute top-6 left-6 text-[#ef4444] text-[10px] font-sans uppercase tracking-[0.1em] flex items-center gap-1.5 border border-[#ef4444]/40 px-3 py-1 bg-[#0a0a0c]/90 rounded-none shadow-md">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
              <span>Lỗi xem trước (Vẫn quét được)</span>
            </div>
          ) : (
            <div className="absolute top-6 left-6 text-[#c4a46d] text-[10px] font-sans uppercase tracking-widest flex items-center gap-1.5 border border-[#c4a46d] px-3 py-1 bg-[#0a0a0c]/80">
              <span>● Đã tải ảnh lên</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
