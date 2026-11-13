import React, { useState } from "react";
import {
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  Volume2,
  Square,
  ZoomIn,
  X,
  BookOpen,
  Eye,
  Send,
  ScrollText,
  SlidersHorizontal,
  ChevronRight,
} from "lucide-react";
import { CopyableMarkdown } from "./CopyableMarkdown";
import { ensureAiDisclaimer } from "../constants/ai";
import { VoiceInput } from "./VoiceInput";
import { ImageUploadInput } from "./ImageUploadInput";
import { ProcessedImage } from "../utils/imageUtils";
import { speakText as speakTextHelper, cancelSpeech } from "../lib/speech";

export interface ChatMessage {
  role: "user" | "model";
  text: string;
  imageInfo?: { mimeType: string; data: string };
  image?: string;
}

interface BaziAiSectionProps {
  pillars: any;
  lunar: any;
  gender: string;
  personName?: string;
  // Tu Binh state
  tuBinhChat: ChatMessage[];
  onClearTuBinhChat: () => void;
  isAnalyzingTuBinh: boolean;
  tuBinhPhaseText: string;
  // Manh Phai state
  manhPhaiChat: ChatMessage[];
  onClearManhPhaiChat: () => void;
  isAnalyzingManhPhai: boolean;
  manhPhaiPhaseText: string;
  // Trigger analyze
  onAnalyze: (
    school: "tubinh" | "manhphai",
    question?: string,
    image?: ProcessedImage | null
  ) => void;
  onOpenLightbox: (imageUrl: string | null) => void;
  t: (key: string) => string;
}

export const BaziAiSection: React.FC<BaziAiSectionProps> = ({
  pillars,
  lunar,
  gender,
  personName,
  tuBinhChat,
  onClearTuBinhChat,
  isAnalyzingTuBinh,
  tuBinhPhaseText,
  manhPhaiChat,
  onClearManhPhaiChat,
  isAnalyzingManhPhai,
  manhPhaiPhaseText,
  onAnalyze,
  onOpenLightbox,
  t,
}) => {
  // View mode: "tubinh" (Mục Tử Bình) | "manhphai" (Mục Manh Phái)
  const [viewMode, setViewMode] = useState<"tubinh" | "manhphai">("tubinh");

  // Separate question states for each school
  const [tuBinhQuestion, setTuBinhQuestion] = useState("");
  const [interimTuBinhQuestion, setInterimTuBinhQuestion] = useState("");
  const [tuBinhImage, setTuBinhImage] = useState<ProcessedImage | null>(null);

  const [manhPhaiQuestion, setManhPhaiQuestion] = useState("");
  const [interimManhPhaiQuestion, setInterimManhPhaiQuestion] = useState("");
  const [manhPhaiImage, setManhPhaiImage] = useState<ProcessedImage | null>(null);

  // Speech and copy tracking
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleSpeak = (text: string, key: string) => {
    if (speakingKey === key) {
      cancelSpeech();
      setSpeakingKey(null);
      return;
    }
    speakTextHelper(
      text,
      () => setSpeakingKey(key),
      () => setSpeakingKey(null),
      () => setSpeakingKey(null)
    );
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleSendTuBinh = () => {
    const fullQ = tuBinhQuestion + (interimTuBinhQuestion ? (tuBinhQuestion ? " " : "") + interimTuBinhQuestion : "");
    if ((fullQ.trim() || tuBinhImage || tuBinhChat.length === 0) && !isAnalyzingTuBinh) {
      onAnalyze("tubinh", fullQ.trim() ? fullQ : undefined, tuBinhImage);
      setTuBinhQuestion("");
      setInterimTuBinhQuestion("");
      setTuBinhImage(null);
    }
  };

  const handleSendManhPhai = () => {
    const fullQ = manhPhaiQuestion + (interimManhPhaiQuestion ? (manhPhaiQuestion ? " " : "") + interimManhPhaiQuestion : "");
    if ((fullQ.trim() || manhPhaiImage || manhPhaiChat.length === 0) && !isAnalyzingManhPhai) {
      onAnalyze("manhphai", fullQ.trim() ? fullQ : undefined, manhPhaiImage);
      setManhPhaiQuestion("");
      setInterimManhPhaiQuestion("");
      setManhPhaiImage(null);
    }
  };

  /* ============================================================
     RENDER CARD: MỤC 1 - TỬ BÌNH
     ============================================================ */
  const renderTuBinhCard = () => {
    return (
      <div className="border-2 border-amber-300/80 rounded-3xl overflow-hidden shadow-xl bg-[#F4F1EA] flex flex-col transition-all">
        {/* Chat Timeline */}
        <div className={`px-1.5 py-2.5 sm:p-4 bg-[#F2F2EB] ${tuBinhChat.length > 0 || isAnalyzingTuBinh ? "min-h-[220px]" : "min-h-0"} max-h-[650px] overflow-y-auto flex flex-col gap-4 border-b border-amber-200/60 select-text`}>
          {tuBinhChat.map((msg, idx) => {
            const itemKey = `tubinh-${idx}`;
            return (
              <div
                key={idx}
                className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"} max-w-full`}
              >
                {msg.role === "user" ? (
                  <div className="bg-amber-100 text-amber-950 px-3.5 py-2.5 rounded-2xl rounded-tr-sm text-[13px] font-medium w-max max-w-[85%] whitespace-pre-wrap leading-relaxed shadow-xs flex flex-col gap-2 border border-amber-200">
                    {msg.image && (
                      <div
                        className="relative group cursor-zoom-in overflow-hidden rounded-lg border border-amber-300"
                        onClick={() => onOpenLightbox(msg.image || null)}
                        title="Bấm để phóng to hình ảnh"
                      >
                        <img src={msg.image} alt="Uploaded" className="max-w-[200px] max-h-[150px] object-cover group-hover:scale-105 transition-transform" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-xs font-semibold gap-1.5 pointer-events-none">
                          <ZoomIn className="w-4 h-4" />
                          <span>Phóng to</span>
                        </div>
                      </div>
                    )}
                    <span>{msg.text}</span>
                  </div>
                ) : (
                  <div className="bg-white/85 text-slate-800 px-2.5 py-3 sm:p-4 rounded-2xl rounded-tl-sm border border-amber-200/70 w-full prose prose-amber max-w-none text-[13px] leading-relaxed markdown-body shadow-xs relative group">
                    {msg.text && (
                      <div className="absolute top-2 right-2 flex items-center gap-1 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-all z-10">
                        <button
                          type="button"
                          onClick={() => handleSpeak(msg.text, itemKey)}
                          className={`p-2 rounded-lg border transition-all ${
                            speakingKey === itemKey
                              ? "bg-rose-50 text-rose-600 border-rose-250 animate-pulse shadow-xs"
                              : "bg-white text-slate-400 hover:text-amber-600 hover:bg-amber-50 border-slate-200"
                          }`}
                          title={speakingKey === itemKey ? "Dừng đọc" : "Đọc luận giải"}
                        >
                          {speakingKey === itemKey ? <Square className="w-3.5 h-3.5 fill-current" /> : <Volume2 className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.text, itemKey)}
                          className="p-2 bg-white text-slate-400 hover:text-amber-600 hover:bg-amber-50 border border-slate-200 rounded-lg transition-colors"
                          title="Sao chép"
                        >
                          {copiedKey === itemKey ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    )}
                    {msg.text ? (
                      <CopyableMarkdown content={ensureAiDisclaimer(msg.text)} />
                    ) : (
                      <div className="flex gap-2 items-center h-6">
                        <div className="w-2 h-2 bg-amber-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                        <div className="w-2 h-2 bg-amber-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                        <div className="w-2 h-2 bg-amber-500 rounded-full animate-bounce"></div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {isAnalyzingTuBinh && (
            <div className="flex flex-col items-center justify-center py-5 gap-2.5 bg-amber-500/10 rounded-2xl border border-amber-300 p-4 max-w-xl mx-auto w-full">
              <div className="flex gap-2">
                <div className="w-2.5 h-2.5 bg-amber-600 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-2.5 h-2.5 bg-amber-600 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-2.5 h-2.5 bg-amber-600 rounded-full animate-bounce"></div>
              </div>
              <p className="text-xs font-black uppercase text-amber-800 tracking-wider">
                {tuBinhPhaseText || "Đại Sư Tử Bình đang luận giải chi tiết lá số..."}
              </p>
            </div>
          )}
        </div>

        {/* Input & Action Footer */}
        <div className="p-3 sm:p-4 bg-white/70 flex flex-col gap-2.5">
          {tuBinhImage && (
            <div className="inline-flex items-center gap-2 p-1.5 bg-amber-50 rounded-xl border border-amber-300 w-max">
              <img src={tuBinhImage.previewUrl} alt="Preview" className="w-12 h-12 object-cover rounded-lg border border-amber-200" />
              <button
                type="button"
                onClick={() => setTuBinhImage(null)}
                className="p-1 hover:bg-amber-100 rounded-full text-slate-400 hover:text-rose-500 transition-colors"
                title="Xóa hình ảnh"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center gap-2 w-full">
            <textarea
              disabled={isAnalyzingTuBinh}
              className="flex-1 p-3 bg-white border border-amber-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-amber-500 min-h-[46px] max-h-[120px] resize-y shadow-inner transition-colors disabled:bg-slate-100 w-full"
              placeholder="Đặt câu hỏi chuyên sâu cho Đại Sư Tử Bình (Cách cục, Điều hậu, Dụng thần, Thiên Khắc Địa Xung, Vận hạn...)"
              value={tuBinhQuestion + (interimTuBinhQuestion ? (tuBinhQuestion ? " " : "") + interimTuBinhQuestion : "")}
              onChange={(e) => setTuBinhQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendTuBinh();
                }
              }}
            />
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0">
              {tuBinhChat.length > 0 && (
                <button
                  type="button"
                  onClick={onClearTuBinhChat}
                  disabled={isAnalyzingTuBinh}
                  className="p-2.5 bg-white text-rose-500 border border-amber-200 rounded-xl hover:bg-rose-50 transition-colors h-[46px] w-[46px] flex items-center justify-center shadow-xs cursor-pointer disabled:opacity-50"
                  title="Xóa cuộc trò chuyện Tử Bình / Luận lại từ đầu"
                >
                  <RefreshCw size={16} className={isAnalyzingTuBinh ? "animate-spin" : ""} />
                </button>
              )}
              <ImageUploadInput
                image={tuBinhImage}
                onImageChange={setTuBinhImage}
                disabled={isAnalyzingTuBinh}
                className="p-2.5 bg-white text-slate-700 border border-amber-200 rounded-xl hover:bg-amber-50 transition-colors h-[46px] w-[46px] flex items-center justify-center shadow-xs cursor-pointer"
                iconSize={18}
              />
              <VoiceInput
                onResult={(text, isFinal) => {
                  if (isFinal) {
                    setTuBinhQuestion((prev) => prev + (prev ? " " : "") + text);
                    setInterimTuBinhQuestion("");
                  } else {
                    setInterimTuBinhQuestion(text);
                  }
                }}
                className="p-2.5 bg-white text-slate-700 border border-amber-200 rounded-xl hover:bg-amber-50 transition-colors h-[46px] w-[46px] flex items-center justify-center shadow-xs cursor-pointer"
                iconSize={18}
              />
              <button
                type="button"
                onClick={handleSendTuBinh}
                disabled={
                  isAnalyzingTuBinh ||
                  (!(tuBinhQuestion + interimTuBinhQuestion).trim() && !tuBinhImage && tuBinhChat.length > 0)
                }
                className={`h-[46px] px-5 rounded-xl font-black text-xs uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  isAnalyzingTuBinh ||
                  (!(tuBinhQuestion + interimTuBinhQuestion).trim() && !tuBinhImage && tuBinhChat.length > 0)
                    ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                    : "bg-amber-500 hover:bg-amber-400 text-slate-950 active:scale-95 shadow-md shadow-amber-500/20"
                }`}
              >
                {isAnalyzingTuBinh ? (
                  <>
                    <RefreshCw size={14} className="animate-spin" />
                    <span>Đang Luận...</span>
                  </>
                ) : tuBinhChat.length === 0 ? (
                  <>
                    <Sparkles size={14} />
                    <span>📜 Luận Tử Bình</span>
                  </>
                ) : (
                  <>
                    <Send size={14} />
                    <span>Gửi Câu Hỏi</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  /* ============================================================
     RENDER CARD: MỤC 2 - MANH PHÁI
     ============================================================ */
  const renderManhPhaiCard = () => {
    return (
      <div className="border-2 border-indigo-300/80 rounded-3xl overflow-hidden shadow-xl bg-[#F0F0F7] flex flex-col transition-all">
        {/* Chat Timeline */}
        <div className={`px-1.5 py-2.5 sm:p-4 bg-[#ECECF5] ${manhPhaiChat.length > 0 || isAnalyzingManhPhai ? "min-h-[220px]" : "min-h-0"} max-h-[650px] overflow-y-auto flex flex-col gap-4 border-b border-indigo-200/60 select-text`}>
          {manhPhaiChat.map((msg, idx) => {
            const itemKey = `manhphai-${idx}`;
            return (
              <div
                key={idx}
                className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"} max-w-full`}
              >
                {msg.role === "user" ? (
                  <div className="bg-indigo-100 text-indigo-950 px-3.5 py-2.5 rounded-2xl rounded-tr-sm text-[13px] font-medium w-max max-w-[85%] whitespace-pre-wrap leading-relaxed shadow-xs flex flex-col gap-2 border border-indigo-200">
                    {msg.image && (
                      <div
                        className="relative group cursor-zoom-in overflow-hidden rounded-lg border border-indigo-300"
                        onClick={() => onOpenLightbox(msg.image || null)}
                        title="Bấm để phóng to hình ảnh"
                      >
                        <img src={msg.image} alt="Uploaded" className="max-w-[200px] max-h-[150px] object-cover group-hover:scale-105 transition-transform" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-xs font-semibold gap-1.5 pointer-events-none">
                          <ZoomIn className="w-4 h-4" />
                          <span>Phóng to</span>
                        </div>
                      </div>
                    )}
                    <span>{msg.text}</span>
                  </div>
                ) : (
                  <div className="bg-white/85 text-slate-800 px-2.5 py-3 sm:p-4 rounded-2xl rounded-tl-sm border border-indigo-200/70 w-full prose prose-indigo max-w-none text-[13px] leading-relaxed markdown-body shadow-xs relative group">
                    {msg.text && (
                      <div className="absolute top-2 right-2 flex items-center gap-1 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-all z-10">
                        <button
                          type="button"
                          onClick={() => handleSpeak(msg.text, itemKey)}
                          className={`p-2 rounded-lg border transition-all ${
                            speakingKey === itemKey
                              ? "bg-rose-50 text-rose-600 border-rose-250 animate-pulse shadow-xs"
                              : "bg-white text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 border-slate-200"
                          }`}
                          title={speakingKey === itemKey ? "Dừng đọc" : "Đọc luận giải"}
                        >
                          {speakingKey === itemKey ? <Square className="w-3.5 h-3.5 fill-current" /> : <Volume2 className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.text, itemKey)}
                          className="p-2 bg-white text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 border border-slate-200 rounded-lg transition-colors"
                          title="Sao chép"
                        >
                          {copiedKey === itemKey ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    )}
                    {msg.text ? (
                      <CopyableMarkdown content={ensureAiDisclaimer(msg.text)} />
                    ) : (
                      <div className="flex gap-2 items-center h-6">
                        <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                        <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                        <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {isAnalyzingManhPhai && (
            <div className="flex flex-col items-center justify-center py-5 gap-2.5 bg-indigo-500/10 rounded-2xl border border-indigo-300 p-4 max-w-xl mx-auto w-full">
              <div className="flex gap-2">
                <div className="w-2.5 h-2.5 bg-indigo-600 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-2.5 h-2.5 bg-indigo-600 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-2.5 h-2.5 bg-indigo-600 rounded-full animate-bounce"></div>
              </div>
              <p className="text-xs font-black uppercase text-indigo-800 tracking-wider">
                {manhPhaiPhaseText || "Đại Sư Manh Phái đang luận giải chi tiết lá số..."}
              </p>
            </div>
          )}
        </div>

        {/* Input & Action Footer */}
        <div className="p-3 sm:p-4 bg-white/70 flex flex-col gap-2.5">
          {manhPhaiImage && (
            <div className="inline-flex items-center gap-2 p-1.5 bg-indigo-50 rounded-xl border border-indigo-300 w-max">
              <img src={manhPhaiImage.previewUrl} alt="Preview" className="w-12 h-12 object-cover rounded-lg border border-indigo-200" />
              <button
                type="button"
                onClick={() => setManhPhaiImage(null)}
                className="p-1 hover:bg-indigo-100 rounded-full text-slate-400 hover:text-rose-500 transition-colors"
                title="Xóa hình ảnh"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center gap-2 w-full">
            <textarea
              disabled={isAnalyzingManhPhai}
              className="flex-1 p-3 bg-white border border-indigo-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-indigo-500 min-h-[46px] max-h-[120px] resize-y shadow-inner transition-colors disabled:bg-slate-100 w-full"
              placeholder="Đặt câu hỏi chuyên sâu cho Đại Sư Manh Phái (Thể dụng, Làm công, Mở khố, Thiên Khắc Địa Xung, Vận hạn...)"
              value={manhPhaiQuestion + (interimManhPhaiQuestion ? (manhPhaiQuestion ? " " : "") + interimManhPhaiQuestion : "")}
              onChange={(e) => setManhPhaiQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendManhPhai();
                }
              }}
            />
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0">
              {manhPhaiChat.length > 0 && (
                <button
                  type="button"
                  onClick={onClearManhPhaiChat}
                  disabled={isAnalyzingManhPhai}
                  className="p-2.5 bg-white text-rose-500 border border-indigo-200 rounded-xl hover:bg-rose-50 transition-colors h-[46px] w-[46px] flex items-center justify-center shadow-xs cursor-pointer disabled:opacity-50"
                  title="Xóa cuộc trò chuyện Manh Phái / Luận lại từ đầu"
                >
                  <RefreshCw size={16} className={isAnalyzingManhPhai ? "animate-spin" : ""} />
                </button>
              )}
              <ImageUploadInput
                image={manhPhaiImage}
                onImageChange={setManhPhaiImage}
                disabled={isAnalyzingManhPhai}
                className="p-2.5 bg-white text-slate-700 border border-indigo-200 rounded-xl hover:bg-indigo-50 transition-colors h-[46px] w-[46px] flex items-center justify-center shadow-xs cursor-pointer"
                iconSize={18}
              />
              <VoiceInput
                onResult={(text, isFinal) => {
                  if (isFinal) {
                    setManhPhaiQuestion((prev) => prev + (prev ? " " : "") + text);
                    setInterimManhPhaiQuestion("");
                  } else {
                    setInterimManhPhaiQuestion(text);
                  }
                }}
                className="p-2.5 bg-white text-slate-700 border border-indigo-200 rounded-xl hover:bg-indigo-50 transition-colors h-[46px] w-[46px] flex items-center justify-center shadow-xs cursor-pointer"
                iconSize={18}
              />
              <button
                type="button"
                onClick={handleSendManhPhai}
                disabled={
                  isAnalyzingManhPhai ||
                  (!(manhPhaiQuestion + interimManhPhaiQuestion).trim() && !manhPhaiImage && manhPhaiChat.length > 0)
                }
                className={`h-[46px] px-5 rounded-xl font-black text-xs uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  isAnalyzingManhPhai ||
                  (!(manhPhaiQuestion + interimManhPhaiQuestion).trim() && !manhPhaiImage && manhPhaiChat.length > 0)
                    ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                    : "bg-indigo-600 hover:bg-indigo-500 text-white active:scale-95 shadow-md shadow-indigo-500/20"
                }`}
              >
                {isAnalyzingManhPhai ? (
                  <>
                    <RefreshCw size={14} className="animate-spin" />
                    <span>Đang Luận...</span>
                  </>
                ) : manhPhaiChat.length === 0 ? (
                  <>
                    <Sparkles size={14} />
                    <span>👁️ Luận Manh Phái</span>
                  </>
                ) : (
                  <>
                    <Send size={14} />
                    <span>Gửi Câu Hỏi</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="mt-8 flex flex-col gap-6">
      {/* Top Selector / Navigation Bar */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border-2 border-slate-800 rounded-3xl p-3.5 sm:p-5 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-amber-500/20 rounded-2xl flex items-center justify-center text-amber-400 border border-amber-500/30 shrink-0">
            <Sparkles size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-serif text-sm sm:text-base md:text-lg font-black text-white uppercase tracking-wider">
                2 MỤC LUẬN GIẢI BÁT TỰ TỨ TRỤ RIÊNG BIỆT
              </h3>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-300 font-medium mt-0.5">
              Phân định độc lập 100%: <strong>Mục 1 (Tử Bình)</strong> và <strong>Mục 2 (Manh Phái)</strong> sở hữu bài luận, lịch sử và câu hỏi riêng biệt.
            </p>
          </div>
        </div>

        {/* View Mode Buttons */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-900/90 rounded-2xl border border-white/10 w-full md:w-auto shadow-inner">
          <button
            type="button"
            onClick={() => setViewMode("tubinh")}
            className={`flex-1 md:flex-initial px-4 py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              viewMode === "tubinh"
                ? "bg-amber-500 text-slate-950 shadow-md ring-1 ring-amber-400"
                : "text-slate-300 hover:text-white hover:bg-white/5"
            }`}
          >
            <span>📜</span>
            <span>Mục Tử Bình</span>
            {tuBinhChat.length > 0 && <span className="w-2 h-2 rounded-full bg-emerald-400 ml-0.5" />}
          </button>

          <button
            type="button"
            onClick={() => setViewMode("manhphai")}
            className={`flex-1 md:flex-initial px-4 py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              viewMode === "manhphai"
                ? "bg-indigo-600 text-white shadow-md ring-1 ring-indigo-400"
                : "text-slate-300 hover:text-white hover:bg-white/5"
            }`}
          >
            <span>👁️</span>
            <span>Mục Manh Phái</span>
            {manhPhaiChat.length > 0 && <span className="w-2 h-2 rounded-full bg-emerald-400 ml-0.5" />}
          </button>
        </div>
      </div>

      {/* Content Rendering based on viewMode */}
      {viewMode === "tubinh" && (
        <div className="flex flex-col gap-6">
          {renderTuBinhCard()}
        </div>
      )}

      {viewMode === "manhphai" && (
        <div className="flex flex-col gap-6">
          {renderManhPhaiCard()}
        </div>
      )}
    </div>
  );
};
export default BaziAiSection;
