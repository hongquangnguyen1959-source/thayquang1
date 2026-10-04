import React, { useState, useMemo, useEffect } from "react";
import {
  Sparkles,
  RefreshCw,
  Volume2,
  Square,
  BookOpen,
  Search,
  Check,
  Flame,
  Droplets,
  Wind,
  Mountain,
  ChevronRight,
  Compass,
  Clock,
  X,
  Copy,
  Layers,
  Shield,
  Eye
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { VoiceInput } from "../VoiceInput";
import { getAI } from "../../services/aiService";
import { GEMINI_MODEL } from "../../constants/ai";
import { cancelSpeech, speakText as speakTextHelper } from "../../lib/speech";
import {
  TarotCard,
  SpreadPosition,
  TAROT_SPREADS,
  TAROT_DECK,
  CARD_BACK_IMAGE,
  CARD_BACK_FALLBACK,
  getTarotCardFallback
} from "../../constants/tarotData";

// Robust Card Image with Automatic Fallback & Visual Placeholder
const TarotCardDisplay: React.FC<{
  card: TarotCard;
  isReversed?: boolean;
  className?: string;
  onClick?: () => void;
}> = ({ card, isReversed = false, className = "", onClick }) => {
  const [imgSrc, setImgSrc] = useState<string>(card.image);
  const [hasError, setHasError] = useState<boolean>(false);
  const [fallbackTried, setFallbackTried] = useState<boolean>(false);

  useEffect(() => {
    setImgSrc(card.image);
    setHasError(false);
    setFallbackTried(false);
  }, [card.id, card.image]);

  const handleError = () => {
    if (!fallbackTried) {
      setFallbackTried(true);
      const fallback = getTarotCardFallback(card.id);
      if (fallback && fallback !== imgSrc) {
        setImgSrc(fallback);
        return;
      }
    }
    setHasError(true);
  };

  return (
    <div
      onClick={onClick}
      className={`relative w-full aspect-[300/515] rounded-xl overflow-hidden bg-gradient-to-b from-stone-100 to-amber-50/50 flex items-center justify-center select-none ${className}`}
    >
      {!hasError ? (
        <img
          src={imgSrc}
          alt={card.name}
          onError={handleError}
          className={`w-full h-full object-contain transition-transform duration-300 ${
            isReversed ? "rotate-180" : ""
          }`}
        />
      ) : (
        /* Rich decorative Tarot fallback card if image can't be fetched */
        <div
          className={`w-full h-full p-2.5 flex flex-col justify-between items-center text-center border-2 border-amber-600/40 rounded-xl bg-gradient-to-b from-[#FAF7F0] via-[#F5EFEB] to-[#EAE0D5] text-[#2C2420] font-serif ${
            isReversed ? "rotate-180" : ""
          }`}
        >
          <div className="text-[10px] font-bold text-amber-800 tracking-wider font-sans">
            #{card.number}
          </div>
          <div className="flex flex-col items-center gap-0.5 my-auto">
            <Sparkles className="w-5 h-5 text-amber-600 mb-1" />
            <span className="font-bold text-xs font-serif text-[#2C2420] leading-tight">
              {card.vietnameseName}
            </span>
            <span className="text-[9px] text-stone-500 italic">
              {card.name}
            </span>
            <span className="text-[8px] font-sans px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 mt-1">
              {card.element}
            </span>
          </div>
          <div className="text-[8px] text-stone-400 font-sans tracking-widest uppercase">
            TAROT
          </div>
        </div>
      )}
    </div>
  );
};

// Robust Card Back Component that never shows a broken image box
const TarotCardBack: React.FC<{
  label?: string;
  subLabel?: string;
  onClick?: () => void;
  className?: string;
}> = ({ label = "Nhấp để rút", subLabel, onClick, className = "" }) => {
  const [imgSrc, setImgSrc] = useState<string>(CARD_BACK_IMAGE);
  const [hasError, setHasError] = useState<boolean>(false);

  const handleError = () => {
    if (imgSrc !== CARD_BACK_FALLBACK) {
      setImgSrc(CARD_BACK_FALLBACK);
    } else {
      setHasError(true);
    }
  };

  return (
    <div
      onClick={onClick}
      className={`relative w-full aspect-[300/515] rounded-xl overflow-hidden cursor-pointer group shadow-sm transition-all hover:scale-[1.01] bg-[#1a1727] border border-amber-500/30 flex items-center justify-center select-none ${className}`}
    >
      {/* Pristine Mystic Sacred Geometry Base Pattern (Always visible as luxury backdrop) */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#181424] via-[#241c38] to-[#120f1c] flex items-center justify-center overflow-hidden">
        <div className="w-full h-full absolute inset-0 opacity-20 bg-[radial-gradient(#d97706_1px,transparent_1px)] [background-size:12px_12px]" />
        <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full border border-amber-400/30 flex items-center justify-center opacity-40">
          <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-full border border-dashed border-amber-300/40 rotate-45 flex items-center justify-center" />
        </div>
      </div>

      {!hasError && (
        <img
          src={imgSrc}
          alt=""
          onError={handleError}
          className="absolute inset-0 w-full h-full object-contain group-hover:brightness-110 transition-all duration-300"
        />
      )}

      {/* Overlay interactive action badge */}
      <div className="absolute inset-0 bg-black/35 group-hover:bg-black/15 transition-colors flex flex-col items-center justify-center p-2 text-center rounded-xl z-10">
        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#FDFCF8] text-amber-800 flex items-center justify-center shadow-md mb-1 group-hover:scale-110 transition-transform">
          <Sparkles className="w-4 h-4 text-amber-700" />
        </div>
        <span className="text-[11px] sm:text-xs font-bold text-white drop-shadow">
          {label}
        </span>
        {subLabel && (
          <span className="text-[9px] sm:text-[10px] text-amber-200">
            {subLabel}
          </span>
        )}
      </div>
    </div>
  );
};

interface DrawnCard {
  card: TarotCard;
  isReversed: boolean;
  position: SpreadPosition;
}

export const TarotTab: React.FC = () => {
  // Default to 3 cards draw mode
  const [selectedSpreadId, setSelectedSpreadId] = useState<string>("draw_3");
  const [useReversed, setUseReversed] = useState<boolean>(true);
  const [useMajorOnly, setUseMajorOnly] = useState<boolean>(false);
  const [question, setQuestion] = useState<string>("");
  const [interimQuestion, setInterimQuestion] = useState<string>("");

  const [drawnCards, setDrawnCards] = useState<DrawnCard[]>([]);
  const [isShuffling, setIsShuffling] = useState<boolean>(false);
  const [activeDeck, setActiveDeck] = useState<TarotCard[]>([]);

  // AI Reading state
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<string>("");
  const [speaking, setSpeaking] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  // Modal / Card Detail Inspector
  const [inspectCard, setInspectCard] = useState<{ card: TarotCard; isReversed?: boolean } | null>(null);

  // Encyclopedia Sub-view
  const [viewMode, setViewMode] = useState<"reading" | "encyclopedia">("reading");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [encyclopediaFilter, setEncyclopediaFilter] = useState<"all" | "major" | "wands" | "cups" | "swords" | "pentacles">("all");

  const currentSpread = useMemo(() => {
    return TAROT_SPREADS.find((s) => s.id === selectedSpreadId) || TAROT_SPREADS[2];
  }, [selectedSpreadId]);

  // Initialize deck based on filters
  useEffect(() => {
    const base = useMajorOnly ? TAROT_DECK.filter((c) => c.arcana === "major") : TAROT_DECK;
    setActiveDeck([...base]);
  }, [useMajorOnly]);

  // Select spread mode
  const handleSelectSpread = (spreadId: string) => {
    if (selectedSpreadId === spreadId) return;
    setSelectedSpreadId(spreadId);
    setDrawnCards([]);
    setAnalysisResult("");
    cancelSpeech();
    setSpeaking(false);
  };

  // Shuffle deck
  const handleShuffle = () => {
    setIsShuffling(true);
    setDrawnCards([]);
    setAnalysisResult("");
    cancelSpeech();
    setSpeaking(false);

    setTimeout(() => {
      const base = useMajorOnly ? TAROT_DECK.filter((c) => c.arcana === "major") : TAROT_DECK;
      const shuffled = [...base].sort(() => Math.random() - 0.5);
      setActiveDeck(shuffled);
      setIsShuffling(false);
    }, 600);
  };

  // Draw all cards at once
  const handleDrawAll = () => {
    cancelSpeech();
    setSpeaking(false);
    setAnalysisResult("");

    const base = useMajorOnly ? TAROT_DECK.filter((c) => c.arcana === "major") : TAROT_DECK;
    const pool = [...base].sort(() => Math.random() - 0.5);
    const count = currentSpread.cardCount;

    const results: DrawnCard[] = [];
    for (let i = 0; i < count; i++) {
      const card = pool[i];
      const isReversed = useReversed ? Math.random() < 0.35 : false;
      results.push({
        card,
        isReversed,
        position: currentSpread.positions[i]
      });
    }

    setDrawnCards(results);
  };

  // Draw one card into next open slot
  const handleDrawNext = () => {
    if (drawnCards.length >= currentSpread.cardCount) return;

    const currentIdx = drawnCards.length;
    const drawnIds = new Set(drawnCards.map((d) => d.card.id));
    const available = activeDeck.filter((c) => !drawnIds.has(c.id));

    if (available.length === 0) return;

    const randomPick = available[Math.floor(Math.random() * available.length)];
    const isReversed = useReversed ? Math.random() < 0.35 : false;

    setDrawnCards((prev) => [
      ...prev,
      {
        card: randomPick,
        isReversed,
        position: currentSpread.positions[currentIdx]
      }
    ]);
  };

  // Gemini AI Interpretation
  const handleAnalyzeTarot = async () => {
    if (drawnCards.length === 0) return;

    cancelSpeech();
    setSpeaking(false);
    setIsAnalyzing(true);
    setAnalysisResult("");

    try {
      const cardsSummary = drawnCards
        .map(
          (d, idx) =>
            `${idx + 1}. [Vị trí: ${d.position.title} - ${d.position.description}]\n   - Lá bài: ${d.card.vietnameseName} (${d.card.name}) - ${d.isReversed ? "NGƯỢC (Reversed)" : "XUÔI (Upright)"}\n   - Nguyên tố: ${d.card.element} | Chiêm tinh: ${d.card.astrologyOrElement}\n   - Từ khóa: ${(d.isReversed ? d.card.keywordsReversed : d.card.keywordsUpright).join(", ")}\n   - Ý nghĩa: ${d.isReversed ? d.card.reversedMeaning : d.card.uprightMeaning}\n   - Lời khuyên: ${d.card.advice}`
        )
        .join("\n\n");

      const prompt = `Bạn là một Bậc Thầy Tarot Huyền Học (Tarot Master) uyên bác, thấu triệt trực giác và tâm lý học sâu sắc. Hãy đưa ra bài luận giải chuẩn xác, tối giản, sâu sắc và truyền cảm hứng cho người hỏi:

[KIỂU RÚT BÀI]: ${currentSpread.name} (${currentSpread.description})
${question ? `[CÂU HỎI CỦA NGƯỜI HỎI]: "${question}"` : "[CÂU HỎI]: Luận đoán tổng quan năng lượng, trạng thái tâm thức và lời khuyên chỉ dẫn."}

[CÁC LÁ BÀI ĐÃ RÚT]:
${cardsSummary}

CẤU TRÚC BÀI LUẬN GIẢI (Markdown ngắn gọn, sắc nét, trang nhã):
1. ✨ **Dòng Chảy Năng Lượng & Nguyên Tố Chủ Đạo**
2. 🔮 **Giải Mã Chi Tiết Từng Lá Bài Theo Vị Trí (${currentSpread.name})**
3. ⚖️ **Điểm Thắt Nút & Mối Tương Tác Giữa Các Lá Bài**
4. 💡 **Trả Lời Trực Diện & Lời Khuyên Hành Động Cụ Thể**
5. 🕊️ **Thông Điệp Tinh Thần Khai Sáng (Affirmation)**

Phong văn điềm đạm, ấm áp, sâu sắc, 100% tiếng Việt, tập trung vào giải pháp và phát triển nội lực.`;

      const aiInstance = getAI();
      const stream = await aiInstance.models.generateContentStream({
        model: GEMINI_MODEL,
        contents: [{ role: "user", parts: [{ text: prompt }] }]
      });

      let fullText = "";
      for await (const chunk of stream) {
        fullText += (chunk as any).text || "";
        setAnalysisResult(fullText);
      }
    } catch (err: any) {
      console.error("Tarot AI Reading Error:", err);
      setAnalysisResult(
        "Đại sư Tarot đang tĩnh tâm hoặc kết nối bị gián đoạn. Vui lòng thử lại sau giây lát!"
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const toggleSpeech = () => {
    if (speaking) {
      cancelSpeech();
      setSpeaking(false);
    } else {
      if (!analysisResult) return;
      setSpeaking(true);
      speakTextHelper(analysisResult, () => setSpeaking(false));
    }
  };

  const handleCopy = () => {
    if (!analysisResult) return;
    navigator.clipboard.writeText(analysisResult);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Filter encyclopedia cards
  const filteredEncyclopedia = useMemo(() => {
    return TAROT_DECK.filter((c) => {
      if (encyclopediaFilter === "major" && c.arcana !== "major") return false;
      if (encyclopediaFilter === "wands" && c.suit !== "wands") return false;
      if (encyclopediaFilter === "cups" && c.suit !== "cups") return false;
      if (encyclopediaFilter === "swords" && c.suit !== "swords") return false;
      if (encyclopediaFilter === "pentacles" && c.suit !== "pentacles") return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = c.name.toLowerCase().includes(q);
        const matchVi = c.vietnameseName.toLowerCase().includes(q);
        const matchKeywords = [...c.keywordsUpright, ...c.keywordsReversed].some((k) =>
          k.toLowerCase().includes(q)
        );
        return matchName || matchVi || matchKeywords;
      }
      return true;
    });
  }, [encyclopediaFilter, searchQuery]);

  const getElementColor = (el: string) => {
    if (el.includes("Lửa")) return "bg-rose-100 text-rose-900 border-rose-300";
    if (el.includes("Nước")) return "bg-sky-100 text-sky-900 border-sky-300";
    if (el.includes("Khí")) return "bg-indigo-100 text-indigo-900 border-indigo-300";
    if (el.includes("Đất")) return "bg-emerald-100 text-emerald-900 border-emerald-300";
    return "bg-amber-100 text-amber-900 border-amber-300";
  };

  const getElementIcon = (el: string) => {
    if (el.includes("Lửa")) return <Flame className="w-3 h-3 text-rose-600 inline mr-1" />;
    if (el.includes("Nước")) return <Droplets className="w-3 h-3 text-sky-600 inline mr-1" />;
    if (el.includes("Khí")) return <Wind className="w-3 h-3 text-indigo-600 inline mr-1" />;
    if (el.includes("Đất")) return <Mountain className="w-3 h-3 text-emerald-600 inline mr-1" />;
    return <Sparkles className="w-3 h-3 text-amber-600 inline mr-1" />;
  };

  // Reusable Single Card Slot Component
  const renderCardSlot = (pos: SpreadPosition, idx: number, compact = false) => {
    const drawn = drawnCards[idx];

    return (
      <div
        key={pos.id}
        className={`flex flex-col items-center justify-center transition-all ${
          compact ? "w-full max-w-[210px]" : "w-full"
        }`}
      >
        {/* Card Container */}
        <div className="w-full flex items-center justify-center">
          <AnimatePresence mode="wait">
            {drawn ? (
              <motion.div
                key={drawn.card.id}
                initial={{ rotateY: 90, scale: 0.9, opacity: 0 }}
                animate={{ rotateY: 0, scale: 1, opacity: 1 }}
                transition={{ duration: 0.35 }}
                className="w-full aspect-[300/515] rounded-xl cursor-pointer transition-transform hover:scale-[1.02] shadow-sm hover:shadow-md relative overflow-hidden group"
              >
                <TarotCardDisplay
                  card={drawn.card}
                  isReversed={drawn.isReversed}
                  onClick={() => setInspectCard({ card: drawn.card, isReversed: drawn.isReversed })}
                />
              </motion.div>
            ) : (
              <TarotCardBack
                label="Nhấp để rút"
                subLabel={`Lá #${pos.id}`}
                onClick={handleDrawNext}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full bg-[#FDFCF8] text-[#2C2420] font-serif selection:bg-[#8B2622]/20 selection:text-[#2C2420] rounded-2xl p-3 sm:p-5 shadow-sm border border-stone-200/60 flex flex-col gap-3 sm:gap-4">
      {/* Tab Inner Header */}
      <div className="border-b border-[#2C2420]/10 pb-3 mb-1 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-4">
        <div className="flex flex-col">
          <span className="text-[9px] sm:text-[10px] tracking-[0.25em] uppercase opacity-60 font-sans">
            Kinh Điển Huyền Học Tarot
          </span>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight uppercase text-[#2C2420]">
            Cổ Thư Bài Tarot
          </h2>
        </div>

        {/* View mode toggle */}
        <nav className="flex flex-wrap gap-3 sm:gap-5 text-xs sm:text-sm uppercase tracking-wider font-sans font-bold">
          <button
            onClick={() => setViewMode("reading")}
            className={`pb-1.5 transition-all flex items-center gap-1.5 ${
              viewMode === "reading"
                ? "border-b-2 border-[#8B2622] text-[#8B2622]"
                : "border-b-2 border-transparent text-[#2C2420]/60 hover:text-[#2C2420]"
            }`}
          >
            <Compass className="w-4 h-4" />
            Trải Bài Luận Đoán
          </button>
          <button
            onClick={() => setViewMode("encyclopedia")}
            className={`pb-1.5 transition-all flex items-center gap-1.5 ${
              viewMode === "encyclopedia"
                ? "border-b-2 border-[#8B2622] text-[#8B2622]"
                : "border-b-2 border-transparent text-[#2C2420]/60 hover:text-[#2C2420]"
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Tra Cứu 78 Lá Bài
          </button>
        </nav>
      </div>

      {/* READING MODE */}
      {viewMode === "reading" && (
        <div className="flex flex-col gap-3 sm:gap-4 max-w-5xl mx-auto w-full">
          {/* CÁC NÚT RÚT BÀI: 4 THANH MÀU CAM NẰM NGANG */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-orange-600 font-sans flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-orange-600" />
                Chọn kiểu rút bài:
              </span>
              <div className="text-xs sm:text-sm text-stone-500 font-sans font-medium">
                {currentSpread.cardCount} Lá ({currentSpread.name})
              </div>
            </div>

            <div className="flex flex-col gap-1.5 sm:gap-2 w-full">
              {TAROT_SPREADS.map((spread) => {
                const isSelected = selectedSpreadId === spread.id;

                const getParenthesisPositions = () => {
                  if (spread.cardCount === 1) {
                    return "Thông điệp & Lời khuyên";
                  }
                  if (spread.cardCount === 2) {
                    return "Hiện trạng, Hướng đi";
                  }
                  if (spread.cardCount === 3) {
                    return "Quá khứ, Hiện tại, Tương lai";
                  }
                  return "Tâm thức, Trí tuệ, Động lực, Cảm xúc, Lời khuyên & Kết quả";
                };

                const parenthesisText = getParenthesisPositions();

                return (
                  <button
                    key={spread.id}
                    onClick={() => handleSelectSpread(spread.id)}
                    className={`relative w-full px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl transition-all duration-200 flex items-center justify-start gap-1.5 sm:gap-2 overflow-hidden group text-left ${
                      isSelected
                        ? "bg-gradient-to-r from-orange-500 via-amber-500 to-amber-600 text-white shadow-sm scale-[1.005]"
                        : "bg-[#FAF7F0] border border-orange-300/80 hover:border-orange-500 hover:bg-orange-50/50 text-[#2C2420] shadow-xs"
                    }`}
                  >
                    <div className="flex items-baseline flex-wrap gap-2">
                      <span
                        className={`text-sm sm:text-base font-extrabold tracking-wide uppercase font-sans ${
                          isSelected ? "text-white" : "text-[#2C2420] group-hover:text-orange-950"
                        }`}
                      >
                        {spread.name}
                      </span>
                      <span
                        className={`text-xs sm:text-sm font-sans ${
                          isSelected
                            ? "text-orange-100 font-medium"
                            : "text-stone-600 group-hover:text-stone-800"
                        }`}
                      >
                        ({parenthesisText})
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Deck actions bar */}
          <div className="bg-[#FAF7F0] rounded-xl p-3 border border-stone-200/80 flex items-center justify-end gap-2 sm:gap-3 shadow-xs font-sans">
            <div className="flex items-center gap-2.5">
              <button
                onClick={handleShuffle}
                disabled={isShuffling}
                className="px-3.5 py-2 rounded-lg text-sm sm:text-base font-semibold bg-[#FDFCF8] border border-stone-300 hover:border-stone-400 hover:text-amber-800 text-stone-700 flex items-center gap-1.5 transition-all shadow-xs"
              >
                <RefreshCw className={`w-4 h-4 ${isShuffling ? "animate-spin text-amber-600" : ""}`} />
                Xáo Bài
              </button>
              <button
                onClick={handleDrawAll}
                disabled={isShuffling}
                className="px-4 py-2 rounded-lg text-sm sm:text-base font-bold bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 active:scale-95 text-white flex items-center gap-1.5 transition-all shadow-xs"
              >
                <Sparkles className="w-4 h-4 fill-current" />
                Rút {currentSpread.cardCount} Lá
              </button>
            </div>
          </div>

          {/* CARD BOARD - HORIZONTAL FOR 1-3 CARDS & 5 CARDS FORMATION */}
          <div className="bg-[#FAF7F0] rounded-2xl p-3.5 sm:p-5 border border-stone-200/80 shadow-xs flex flex-col gap-3">
            <div className="border-b border-stone-200/80 pb-2.5">
              <p className="text-sm sm:text-base text-stone-600 font-serif italic">{currentSpread.description}</p>
            </div>

            {/* CASE 1: 1 HOẶC 2 LÁ -> NẰM NGANG */}
            {currentSpread.cardCount <= 2 && (
              <div
                className={`grid gap-3 sm:gap-4 pt-1 ${
                  currentSpread.cardCount === 1
                    ? "grid-cols-1 max-w-[180px] sm:max-w-[200px] mx-auto w-full"
                    : "grid-cols-2 max-w-sm sm:max-w-md mx-auto w-full"
                }`}
              >
                {currentSpread.positions.map((pos, idx) => renderCardSlot(pos, idx))}
              </div>
            )}

            {/* CASE 2: 3 LÁ -> 2 LÁ NẰM NGANG PHÍA TRÊN & 1 LÁ NẰM Ở DƯỚI */}
            {currentSpread.cardCount === 3 && (
              <div className="flex flex-col items-center gap-2 sm:gap-3 pt-1 max-w-sm sm:max-w-lg mx-auto w-full">
                {/* Hàng trên: 2 lá nằm ngang */}
                <div className="grid grid-cols-2 gap-3 sm:gap-4 w-full">
                  {renderCardSlot(currentSpread.positions[0], 0)}
                  {renderCardSlot(currentSpread.positions[1], 1)}
                </div>
                {/* Hàng dưới: 1 lá nằm ở giữa */}
                <div className="w-full max-w-[calc(50%-0.375rem)] sm:max-w-[calc(50%-0.5rem)] flex justify-center">
                  {renderCardSlot(currentSpread.positions[2], 2)}
                </div>
              </div>
            )}

            {/* CASE 3: 5 LÁ -> 2 LÁ Ở TRÊN, 1 LÁ Ở GIỮA, 2 LÁ Ở DƯỚI CÙNG */}
            {currentSpread.cardCount === 5 && (
              <div className="flex flex-col items-center gap-2 sm:gap-3 pt-1 max-w-sm sm:max-w-lg mx-auto w-full">
                {/* Hàng trên: 2 lá nằm ngang */}
                <div className="grid grid-cols-2 gap-3 sm:gap-4 w-full">
                  {renderCardSlot(currentSpread.positions[0], 0)}
                  {renderCardSlot(currentSpread.positions[1], 1)}
                </div>

                {/* Hàng giữa: 1 lá nằm ở giữa */}
                <div className="w-full max-w-[calc(50%-0.375rem)] sm:max-w-[calc(50%-0.5rem)] flex justify-center">
                  {renderCardSlot(currentSpread.positions[2], 2)}
                </div>

                {/* Hàng dưới cùng: 2 lá nằm ngang */}
                <div className="grid grid-cols-2 gap-3 sm:gap-4 w-full">
                  {renderCardSlot(currentSpread.positions[3], 3)}
                  {renderCardSlot(currentSpread.positions[4], 4)}
                </div>
              </div>
            )}
          </div>

          {/* AI INTERPRETATION (ĐẠI SƯ LUẬN GIẢI TAROT) */}
          {drawnCards.length > 0 && (
            <div className="bg-[#FAF7F0] rounded-2xl border border-stone-200/80 overflow-hidden shadow-xs flex flex-col">
              <div className="p-3 sm:p-4 flex flex-col gap-3 border-b border-stone-200 bg-[#F5F0E6]">
                {/* Header row */}
                <div className="flex items-start sm:items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-amber-500/20 border border-amber-600/40 flex items-center justify-center text-amber-800 shadow-xs flex-shrink-0">
                    <Sparkles className="w-4 h-4 text-amber-700" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#2C2420] text-sm sm:text-base uppercase tracking-wider font-serif">
                      Luận Giải Toàn Diện ({currentSpread.name})
                    </h3>
                    <p className="text-xs sm:text-sm text-stone-600 font-serif mt-0.5">
                      Tổng hợp tương tác các lá bài, dòng chảy nguyên tố và lời khuyên hành động
                    </p>
                  </div>
                </div>

                {/* Question input moved inside here */}
                <div className="flex flex-col sm:flex-row items-center gap-2 w-full">
                  <div className="relative flex-1 w-full">
                    <input
                      type="text"
                      placeholder="Nhập câu hỏi hoặc băn khoăn của bạn (để trống nếu muốn nhận thông điệp chung)..."
                      className="w-full px-3.5 py-2.5 bg-[#FDFCF8] border border-stone-300 rounded-xl text-sm sm:text-base text-[#2C2420] placeholder-stone-400 focus:outline-none focus:border-amber-600 focus:ring-1 focus:ring-amber-600 transition-colors font-serif shadow-inner"
                      value={question + (interimQuestion ? (question ? " " : "") + interimQuestion : "")}
                      onChange={(e) => setQuestion(e.target.value)}
                    />
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <VoiceInput
                      onResult={(text, isFinal) => {
                        if (isFinal) {
                          setQuestion((prev) => prev + (prev ? " " : "") + text);
                          setInterimQuestion("");
                        } else {
                          setInterimQuestion(text);
                        }
                      }}
                      className="p-2.5 bg-[#FDFCF8] text-stone-600 rounded-xl hover:bg-stone-100 hover:text-amber-700 transition-colors border border-stone-300 shadow-xs"
                      iconSize={18}
                    />
                  </div>
                </div>

                {/* Big Orange Ask Button as shown in screenshot */}
                <button
                  onClick={handleAnalyzeTarot}
                  disabled={isAnalyzing}
                  className={`w-full py-3 sm:py-3.5 px-4 rounded-xl font-bold text-sm sm:text-base uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-sm ${
                    isAnalyzing
                      ? "bg-amber-600/70 text-black animate-pulse cursor-wait"
                      : "bg-gradient-to-r from-orange-500 via-amber-500 to-orange-500 hover:from-orange-600 hover:to-amber-600 active:scale-[0.99] text-black hover:text-stone-900"
                  }`}
                >
                  <Sparkles className="w-4 h-4 fill-current" />
                  {isAnalyzing ? "Đang Luận Giải..." : "Hỏi Đại Sư Tarot"}
                </button>
              </div>

              {/* Analysis Result */}
              {analysisResult && (
                <div className="p-5 sm:p-8 text-[#2C2420] text-sm sm:text-base leading-relaxed bg-[#FDFCF8]">
                  <div className="flex items-center justify-between border-b border-stone-200 pb-3 mb-4">
                    <span className="text-sm font-bold text-[#8B2622] uppercase tracking-wider flex items-center gap-1.5 font-sans">
                      <Sparkles className="w-4 h-4 text-[#8B2622]" />
                      Thông Điệp Chỉ Dẫn
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={toggleSpeech}
                        className={`p-2 rounded-lg border transition-all ${
                          speaking
                            ? "bg-rose-100 text-rose-800 border-rose-300 animate-pulse"
                            : "bg-[#FAF7F0] text-stone-600 hover:text-amber-800 border-stone-300"
                        }`}
                        title={speaking ? "Dừng đọc" : "Đọc luận giải"}
                      >
                        {speaking ? <Square className="w-4 h-4 fill-current" /> : <Volume2 className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={handleCopy}
                        className="p-2 rounded-lg bg-[#FAF7F0] hover:bg-stone-100 text-stone-600 hover:text-stone-900 border border-stone-300 transition-all"
                        title="Sao chép"
                      >
                        {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="prose prose-stone max-w-none text-sm sm:text-base text-[#2C2420] leading-relaxed space-y-2.5 font-serif">
                    <Markdown remarkPlugins={[remarkGfm]}>
                      {analysisResult}
                    </Markdown>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ENCYCLOPEDIA (TRA CỨU 78 LÁ) */}
      {viewMode === "encyclopedia" && (
        <div className="bg-[#FAF7F0] rounded-2xl p-4 sm:p-6 border border-stone-200/80 flex flex-col gap-5 max-w-5xl mx-auto w-full">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-[#2C2420] font-serif">
              Tra Cứu 78 Lá Bài Tarot
            </h3>
            <p className="text-xs text-stone-500 font-serif">
              Biểu tượng, ý nghĩa xuôi - ngược và lời khuyên chuẩn 1909 Rider-Waite-Smith
            </p>
          </div>

          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between font-sans">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "all", label: "Tất cả 78 Lá" },
                { id: "major", label: "22 Ẩn Chính" },
                { id: "wands", label: "Bộ Gậy (Lửa)" },
                { id: "cups", label: "Bộ Cốc (Nước)" },
                { id: "swords", label: "Bộ Kiếm (Khí)" },
                { id: "pentacles", label: "Bộ Tiền (Đất)" }
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setEncyclopediaFilter(f.id as any)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    encyclopediaFilter === f.id
                      ? "bg-[#8B2622] text-white shadow-sm"
                      : "bg-[#FDFCF8] text-stone-600 hover:text-stone-900 border border-stone-300"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm tên hoặc từ khóa..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-stone-300 rounded-lg text-xs bg-[#FDFCF8] text-[#2C2420] placeholder-stone-400 focus:outline-none focus:border-amber-600"
              />
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {filteredEncyclopedia.map((card) => (
              <div
                key={card.id}
                onClick={() => setInspectCard({ card, isReversed: false })}
                className="rounded-xl border border-stone-200 bg-[#FDFCF8] hover:border-amber-600 transition-all cursor-pointer flex flex-col overflow-hidden group shadow-sm hover:shadow-md hover:scale-[1.02]"
              >
                <div className="w-full aspect-[300/515] relative overflow-hidden">
                  <TarotCardDisplay card={card} isReversed={false} />
                </div>

                <div className="p-2.5 flex items-center justify-center">
                  <h4 className="font-bold text-xs sm:text-sm text-[#2C2420] group-hover:text-amber-800 transition-colors line-clamp-1 font-serif text-center">
                    {card.vietnameseName}
                  </h4>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CARD DETAIL INSPECTOR MODAL */}
      <AnimatePresence>
        {inspectCard && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#FDFCF8] rounded-2xl shadow-2xl max-w-lg w-full max-h-[88vh] sm:max-h-[90vh] overflow-y-auto p-4 sm:p-6 border border-stone-300 relative text-[#2C2420] font-serif my-auto"
            >
              {/* Header Bar with Tags & Close Button */}
              <div className="flex justify-between items-center mb-3 pb-2 border-b border-stone-200">
                <div className="flex flex-wrap items-center gap-1.5 font-sans">
                  <span className="text-xs font-black px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                    Lá #{inspectCard.card.number}
                  </span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded border ${getElementColor(inspectCard.card.element)}`}>
                    {getElementIcon(inspectCard.card.element)}
                    {inspectCard.card.element}
                  </span>
                  {inspectCard.isReversed !== undefined && (
                    <span className={`text-xs font-bold px-2 py-0.5 rounded border ${inspectCard.isReversed ? "bg-rose-100 text-rose-800 border-rose-300" : "bg-emerald-100 text-emerald-800 border-emerald-300"}`}>
                      {inspectCard.isReversed ? "Lá Ngược" : "Lá Xuôi"}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setInspectCard(null)}
                  className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-600 hover:text-stone-900 transition-colors shadow-xs"
                  aria-label="Đóng"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Main Info Row */}
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-center sm:items-start border-b border-stone-200 pb-4 mb-4">
                {/* High-res Card Image */}
                <div className="w-28 sm:w-36 flex-shrink-0 aspect-[300/515] rounded-xl overflow-hidden shadow-md relative border border-stone-300 bg-stone-100">
                  <TarotCardDisplay
                    card={inspectCard.card}
                    isReversed={inspectCard.isReversed}
                  />
                  <div className="absolute top-1.5 left-1.5 bg-black/70 text-amber-200 border border-amber-400/40 px-1.5 py-0.5 rounded text-[10px] font-black font-sans z-10">
                    #{inspectCard.card.number}
                  </div>
                </div>

                <div className="flex-1 w-full text-center sm:text-left">
                  <h3 className="text-base sm:text-lg font-bold text-[#2C2420]">
                    {inspectCard.card.vietnameseName} ({inspectCard.card.name})
                  </h3>
                  <p className="text-xs text-stone-500 mb-2">
                    {inspectCard.card.astrologyOrElement}
                  </p>
                  <div className="p-2.5 rounded-lg bg-[#FAF7F0] border border-stone-200 text-xs text-stone-700 font-sans text-left">
                    <span className="font-semibold text-amber-800 block mb-0.5">
                      {inspectCard.card.arcana === "major" ? "22 Lá Đại Bí Tích (Ẩn Chính)" : `Bộ: ${inspectCard.card.suitNameVi || "Ẩn Phụ"}`}
                    </span>
                    <span className="text-[11px] text-stone-500">Rider-Waite-Smith 1909 Art</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4 text-xs sm:text-sm text-[#2C2420]">
                {/* Keywords */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-sans">
                  <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                    <span className="font-bold text-emerald-900 block mb-1">
                      Từ khóa Xuôi (Upright):
                    </span>
                    <p className="text-xs text-emerald-800">
                      {inspectCard.card.keywordsUpright.join(", ")}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-rose-50 border border-rose-200">
                    <span className="font-bold text-rose-900 block mb-1">
                      Từ khóa Ngược (Reversed):
                    </span>
                    <p className="text-xs text-rose-800">
                      {inspectCard.card.keywordsReversed.join(", ")}
                    </p>
                  </div>
                </div>

                {/* Meanings */}
                <div className="space-y-3">
                  <div className="p-3 rounded-lg bg-[#FAF7F0] border border-stone-200">
                    <span className="font-bold text-amber-900 block mb-1 font-sans">
                      Ý nghĩa Xuôi (Upright Meaning):
                    </span>
                    <p className="text-xs text-stone-700 leading-relaxed font-serif">
                      {inspectCard.card.uprightMeaning}
                    </p>
                  </div>

                  <div className="p-3 rounded-lg bg-[#FAF7F0] border border-stone-200">
                    <span className="font-bold text-rose-900 block mb-1 font-sans">
                      Ý nghĩa Ngược (Reversed Meaning):
                    </span>
                    <p className="text-xs text-stone-700 leading-relaxed font-serif">
                      {inspectCard.card.reversedMeaning}
                    </p>
                  </div>

                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                    <span className="font-bold text-amber-900 block mb-1 font-sans">
                      Lời khuyên từ Lá Bài:
                    </span>
                    <p className="text-xs text-stone-800 leading-relaxed font-medium font-serif">
                      {inspectCard.card.advice}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TarotTab;
