import React, { useState } from "react";
import { 
  Zap, Globe, Target, Trash2, ArrowRight, RefreshCw, Bot, Menu, Volume2, Square, X, Sparkles, Download, Loader2, FileDown, ZoomIn
} from "lucide-react";
import { CopyableMarkdown } from "../CopyableMarkdown";
import { ensureAiDisclaimer } from "../../constants/ai";
import { VoiceInput } from "../VoiceInput";
import { ImageUploadInput } from "../ImageUploadInput";
import { ImageLightboxModal } from "../common/ImageLightboxModal";
import { ProcessedImage } from "../../utils/imageUtils";
import { setupSpeechSynthesis, cancelSpeech, speakText as speakTextHelper } from "../../lib/speech";
import { exportAnalysisToPDF } from "../../utils/pdfExport";

interface TuTruTabProps {
  gender: "male" | "female";
  setGender: (val: "male" | "female") => void;
  maleDate: any;
  femaleDate: any;
  handleBirthInputChange: (e: React.ChangeEvent<HTMLInputElement>, g: "male" | "female") => void;
  isCalculatingTuTru: boolean;
  calculateTuTru: (g: "male" | "female") => void;
  tuTruResult: any;
  selectedTenYear: number;
  setSelectedTenYear: (val: number) => void;
  selectedYearYear: number;
  setSelectedYearYear: (val: number) => void;
  tuTruAnalysis: string;
  isAnalyzingTuTru: boolean;
  tuTruQuestion: string;
  setTuTruQuestion: (val: string) => void;
  analyzeTuTru: (res: any, question: string, image?: ProcessedImage | null) => void;
  renderColoredCanChi: (text: string) => React.ReactNode;
  getNguHanhColor: (text: string) => string;
  t: (key: string) => string;
  tuTruImage?: ProcessedImage | null;
  setTuTruImage?: (val: ProcessedImage | null) => void;
}

const TuTruTab: React.FC<TuTruTabProps> = ({
  gender,
  setGender,
  maleDate,
  femaleDate,
  handleBirthInputChange,
  isCalculatingTuTru,
  calculateTuTru,
  tuTruResult,
  selectedTenYear,
  setSelectedTenYear,
  selectedYearYear,
  setSelectedYearYear,
  tuTruAnalysis,
  isAnalyzingTuTru,
  tuTruQuestion,
  setTuTruQuestion,
  analyzeTuTru,
  renderColoredCanChi,
  getNguHanhColor,
  t,
  tuTruImage: externalImage,
  setTuTruImage: externalSetImage,
}) => {
  const date = gender === "male" ? maleDate : femaleDate;
  const [speakingTuTru, setSpeakingTuTru] = useState(false);
  const [interimTuTruQuestion, setInterimTuTruQuestion] = useState("");
  const [internalTuTruImage, setInternalTuTruImage] = useState<ProcessedImage | null>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const tuTruImage = externalImage !== undefined ? externalImage : internalTuTruImage;
  const setTuTruImage = externalSetImage || setInternalTuTruImage;
  const [isExportingPDF, setIsExportingPDF] = useState(false);

  const handleExportTuTruPDF = async () => {
    if (!tuTruAnalysis || isExportingPDF) return;
    setIsExportingPDF(true);
    try {
      const metadataItems = [
        { label: "Đương số", value: gender === "male" ? "Nam Mệnh" : "Nữ Mệnh" },
        { label: "Ngày sinh (Dương lịch)", value: `${date.day}/${date.month}/${date.year}` },
        { label: "Giờ sinh", value: `${date.hour} giờ ${date.minute || 0} phút` },
      ];

      if (tuTruResult?.pillars && tuTruResult.pillars.length === 4) {
        const p = tuTruResult.pillars;
        metadataItems.push({
          label: "Tứ Trụ (Năm - Tháng - Ngày - Giờ)",
          value: `${p[0].can} ${p[0].chi} | ${p[1].can} ${p[1].chi} | ${p[2].can} ${p[2].chi} | ${p[3].can} ${p[3].chi}`,
        });
      }

      const fileName = `LuanGiai_TuTru_${gender === "male" ? "Nam" : "Nu"}_${date.day || 1}_${date.month || 1}_${date.year || 2026}`;

      await exportAnalysisToPDF({
        title: "LUẬN GIẢI BÁT TỰ TỨ TRỤ",
        category: "TỨ TRỤ BÁT TỰ - MỆNH LÝ HỌC",
        subtitle: "Bát Quái Linh Phương • Luận Giải & Định Hướng Mệnh Số",
        metadata: metadataItems,
        question: tuTruQuestion || undefined,
        contentMarkdown: tuTruAnalysis,
        fileName,
      });
    } catch (err) {
      console.error("Failed to export Tu Tru PDF:", err);
    } finally {
      setIsExportingPDF(false);
    }
  };

  const speakTuTruResult = (text: string) => {
    if (speakingTuTru) {
      cancelSpeech();
      setSpeakingTuTru(false);
      return;
    }
    speakTextHelper(
      text,
      () => setSpeakingTuTru(true),
      () => setSpeakingTuTru(false),
      () => setSpeakingTuTru(false)
    );
  };

  return (
    <React.Fragment>
      <div className="w-full lg:w-[320px] shrink-0 space-y-4">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden overflow-y-auto max-h-[calc(100vh-160px)] custom-scrollbar">
          <div className="bg-slate-50 border-b border-slate-200 p-4 shrink-0">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-700">
                <Globe className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-slate-800 uppercase tracking-tight text-sm">Lập Lá Số Bát Tự</h3>
            </div>

            <div className="space-y-4">
              <div className="flex bg-slate-200/50 p-1 rounded-xl">
                <button
                  onClick={() => setGender("male")}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${gender === "male" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                >
                  Nam Mệnh
                </button>
                <button
                  onClick={() => setGender("female")}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${gender === "female" ? "bg-white text-rose-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                >
                  Nữ Mệnh
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Ngày Tháng Năm Dương Lịch</label>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="number"
                      placeholder="Ngày"
                      value={date.day}
                      onChange={(e) => handleBirthInputChange(e, gender)}
                      name="day"
                      className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold focus:outline-none focus:border-indigo-500 shadow-inner"
                    />
                    <input
                      type="number"
                      placeholder="Tháng"
                      value={date.month}
                      onChange={(e) => handleBirthInputChange(e, gender)}
                      name="month"
                      className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold focus:outline-none focus:border-indigo-500 shadow-inner"
                    />
                    <input
                      type="number"
                      placeholder="Năm"
                      value={date.year}
                      onChange={(e) => handleBirthInputChange(e, gender)}
                      name="year"
                      className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold focus:outline-none focus:border-indigo-500 shadow-inner"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Giờ & Phút</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      placeholder="Giờ"
                      value={date.hour}
                      onChange={(e) => handleBirthInputChange(e, gender)}
                      name="hour"
                      className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold focus:outline-none focus:border-indigo-500 shadow-inner"
                    />
                    <input
                      type="number"
                      placeholder="Phút"
                      value={date.minute}
                      onChange={(e) => handleBirthInputChange(e, gender)}
                      name="minute"
                      className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold focus:outline-none focus:border-indigo-500 shadow-inner"
                    />
                  </div>
                </div>
              </div>

              <button
                onClick={() => calculateTuTru(gender)}
                disabled={isCalculatingTuTru}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-widest text-xs rounded-2xl shadow-lg shadow-indigo-200 transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2"
              >
                {isCalculatingTuTru ? <RefreshCw className="w-4 h-4 animate-spin" /> : <><Zap className="w-4 h-4 fill-current" /> Lập Lá Số</>}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 min-w-0 space-y-4">
        {tuTruResult ? (
          <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-6 shadow-sm">
            <div className="grid grid-cols-4 gap-2 sm:gap-4">
              {tuTruResult.pillars.map((p: any, i: number) => (
                <div key={i} className="flex flex-col items-center p-3 rounded-2xl bg-slate-50 border border-slate-100 group hover:border-indigo-200 transition-colors">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                    {i === 0 ? "Năm" : i === 1 ? "Tháng" : i === 2 ? "Ngày" : "Giờ"}
                  </span>
                  <div className="text-lg sm:text-xl font-bold mb-1">{renderColoredCanChi(p.can)}</div>
                  <div className="text-lg sm:text-xl font-bold">{renderColoredCanChi(p.chi)}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 flex flex-col items-center justify-center text-center space-y-3 shadow-sm">
             <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-400">
               <Globe className="w-7 h-7" />
             </div>
             <div>
               <h3 className="text-base font-bold text-slate-800">Chưa lập lá số Bát Tự</h3>
               <p className="text-xs text-slate-400 mt-1">Nhập thông tin bên trái để lập lá số, hoặc tải ảnh / đặt câu hỏi cho AI ở bên dưới.</p>
             </div>
          </div>
        )}

        {/* AI Analysis Section - Always present at the bottom */}
        <div className="bg-slate-900 rounded-2xl p-5 sm:p-6 text-white shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm uppercase tracking-widest">Đại Sư Luận Giải AI</h3>
                </div>
                <p className="text-[11px] text-slate-400">Hỏi về Tứ Trụ Bát Tự hoặc tải ảnh lên để AI phân tích</p>
              </div>
            </div>
            {tuTruAnalysis && (
              <button
                onClick={handleExportTuTruPDF}
                disabled={isExportingPDF}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600/80 hover:bg-indigo-600 text-white rounded-xl text-xs font-bold transition-all shadow-md active:scale-95 border border-indigo-400/30 disabled:opacity-50 self-start sm:self-auto"
                title="Xuất file PDF luận giải AI về máy"
              >
                {isExportingPDF ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileDown className="w-3.5 h-3.5" />}
                <span>Xuất file PDF</span>
              </button>
            )}
          </div>
          
          <div className="space-y-4">
            {tuTruImage && (
              <div className="inline-flex items-center gap-2 p-1.5 bg-slate-800 rounded-xl border border-slate-700">
                <div 
                  className="relative group/preview cursor-zoom-in overflow-hidden rounded-lg border border-slate-700 w-12 h-12"
                  onClick={() => setLightboxImage(tuTruImage.previewUrl)}
                  title="Bấm để phóng to xem rõ hình ảnh"
                >
                  <img src={tuTruImage.previewUrl} alt="Preview" className="w-12 h-12 object-cover group-hover/preview:scale-110 transition-transform" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/preview:opacity-100 flex items-center justify-center transition-opacity text-white">
                    <ZoomIn className="w-3.5 h-3.5" />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTuTruImage(null)}
                  className="p-1 hover:bg-slate-700 rounded-full text-slate-400 hover:text-rose-400 transition-colors"
                  title="Xóa hình ảnh"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full">
              <input
                type="text"
                onFocus={(e) => {
                  setTimeout(() => {
                    e.target.scrollIntoView({ behavior: "smooth", block: "end" });
                  }, 300);
                }}
                placeholder="Hỏi về vận thế, công danh, tình duyên hoặc tải ảnh lên..."
                value={tuTruQuestion + (interimTuTruQuestion ? (tuTruQuestion ? " " : "") + interimTuTruQuestion : "")}
                onChange={(e) => setTuTruQuestion(e.target.value)}
                className="flex-1 px-4 py-3 bg-slate-800 border-none rounded-xl text-[16px] md:text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 outline-none w-full"
              />
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0">
                <ImageUploadInput
                  image={tuTruImage}
                  onImageChange={setTuTruImage}
                  disabled={isAnalyzingTuTru}
                  className="p-2.5 bg-slate-800 text-slate-300 rounded-xl hover:bg-slate-700 transition-colors border border-slate-700 shadow-sm"
                  iconSize={18}
                />
                <VoiceInput
                  onResult={(text, isFinal) => {
                    if (isFinal) {
                      setTuTruQuestion(tuTruQuestion + (tuTruQuestion ? " " : "") + text);
                      setInterimTuTruQuestion("");
                    } else {
                      setInterimTuTruQuestion(text);
                    }
                  }}
                  className="p-2.5 bg-slate-800 text-slate-300 rounded-xl hover:bg-slate-700 transition-colors border border-slate-700 shadow-sm"
                  iconSize={18}
                />
                <button
                  onClick={() => {
                    const fullQuestion = tuTruQuestion + (interimTuTruQuestion ? (tuTruQuestion ? " " : "") + interimTuTruQuestion : "");
                    cancelSpeech();
                    setSpeakingTuTru(false);
                    analyzeTuTru(tuTruResult, fullQuestion, tuTruImage);
                  }}
                  disabled={isAnalyzingTuTru}
                  className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 rounded-xl text-xs font-black uppercase tracking-widest transition-all disabled:opacity-50 flex items-center justify-center min-w-[125px] h-[44px]"
                >
                  {isAnalyzingTuTru ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Hỏi AI"}
                </button>
              </div>
            </div>
            
            {tuTruAnalysis && (
              <div className="bg-slate-800/50 rounded-xl p-4 sm:p-6 border border-slate-700/50 min-h-[100px] relative group select-text">
                <div className="absolute top-3 right-3 flex items-center gap-1.5 opacity-90 hover:opacity-100 transition-all z-10">
                  <button
                    onClick={handleExportTuTruPDF}
                    disabled={isExportingPDF}
                    className="p-2 rounded-lg border bg-slate-800 text-slate-300 hover:text-amber-400 hover:bg-slate-700 border-slate-700 transition-all shadow-md flex items-center gap-1.5 text-xs font-bold disabled:opacity-50"
                    title="Xuất file PDF luận giải về máy"
                  >
                    {isExportingPDF ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
                    ) : (
                      <Download className="w-3.5 h-3.5 text-amber-400" />
                    )}
                    <span className="hidden sm:inline">Xuất file PDF</span>
                  </button>
                  <button
                    onClick={() => speakTuTruResult(tuTruAnalysis)}
                    className={`p-2 rounded-lg border transition-all shadow-md ${
                      speakingTuTru
                        ? "bg-rose-950 text-rose-300 border-rose-800 animate-pulse"
                        : "bg-slate-800 text-slate-300 hover:text-white border-slate-700"
                    }`}
                    title={speakingTuTru ? "Dừng đọc" : "Đọc luận giải"}
                  >
                    {speakingTuTru ? (
                      <Square className="w-3.5 h-3.5 fill-current" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
                <div className="prose prose-invert prose-sm max-w-none markdown-body pr-10">
                  <CopyableMarkdown content={ensureAiDisclaimer(tuTruAnalysis)} />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      {lightboxImage && (
        <ImageLightboxModal
          imageUrl={lightboxImage}
          onClose={() => setLightboxImage(null)}
          title="Xem chi tiết ảnh lá số Tứ Trụ Bát Tự"
        />
      )}
    </React.Fragment>
  );
};

export default TuTruTab;

