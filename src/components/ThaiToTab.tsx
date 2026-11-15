import { handleAIError } from "../utils/aiErrorHandler";
import { sanitizeApiContents } from "../utils/aiHelpers";
import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Calendar,
  Download,
  BrainCircuit,
  Sparkles,
  RefreshCw,
  MessageSquareShare,
  Send,
  Copy,
  Check,
  Mic,
  Volume2,
  Square,
} from "lucide-react";
import { VoiceInput } from "./VoiceInput";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { MEDICAL_DATA } from "../constants/medicalData";
import { HEXAGRAM_MEANINGS } from "../hexagramMeanings";
import { Lunar } from "lunar-javascript";
import { setupSpeechSynthesis, cancelSpeech, speakText as speakTextHelper } from '../lib/speech';
import { getAI } from "../services/aiService";
import { getGeminiModel, PRO_MODEL, ensureAiDisclaimer, stripAiDisclaimer, AI_DISCLAIMER_HEADER } from "../constants/ai";
import { LucThanCalculator } from "./LucThanCalculator";
import { LinhPhuongDiagram } from "./LinhPhuongDiagram";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";

const translateGanZhi = (text: string) => {
  const map: Record<string, string> = {
    甲: "Giáp",
    乙: "Ất",
    丙: "Bính",
    丁: "Đinh",
    戊: "Mậu",
    己: "Kỷ",
    庚: "Canh",
    辛: "Tân",
    壬: "Nhâm",
    癸: "Quý",
    子: "Tý",
    丑: "Sửu",
    寅: "Dần",
    卯: "Mão",
    辰: "Thìn",
    巳: "Tỵ",
    午: "Ngọ",
    未: "Mùi",
    申: "Thân",
    酉: "Dậu",
    戌: "Tuất",
    亥: "Hợi",
  };
  return text
    .split("")
    .map((char) => map[char] || char)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
};

const Trigram = ({ values }: { values: boolean[] }) => {
  return (
    <div className="flex flex-col gap-[3px] sm:gap-[4px] md:gap-[6px] w-full">
      {values.map((v, i) => (
        <div
          key={i}
          className="flex justify-between w-full h-[3.5px] sm:h-[4.5px] md:h-[6px] lg:h-[8px] shrink-0"
        >
          {v ? (
            <div className="w-full bg-slate-800 rounded-[1px] shadow-sm"></div>
          ) : (
            <>
              <div className="w-[43%] bg-slate-800 rounded-[1px] shadow-sm"></div>
              <div className="w-[43%] bg-slate-800 rounded-[1px] shadow-sm"></div>
            </>
          )}
        </div>
      ))}
    </div>
  );
};

const TRIGRAM_VALUES: Record<string, boolean[]> = {
  Càn: [true, true, true],
  Đoài: [false, true, true],
  Ly: [true, false, true],
  Chấn: [false, false, true],
  Tốn: [true, true, false],
  Khảm: [false, true, false],
  Cấn: [true, false, false],
  Khôn: [false, false, false],
};

const BRANCHES = [
  "Tý",
  "Sửu",
  "Dần",
  "Mão",
  "Thìn",
  "Tỵ",
  "Ngọ",
  "Mùi",
  "Thân",
  "Dậu",
  "Tuất",
  "Hợi",
];
const GANS = [
  "Giáp",
  "Ất",
  "Bính",
  "Đinh",
  "Mậu",
  "Kỷ",
  "Canh",
  "Tân",
  "Nhâm",
  "Quý",
];

const getKhongVong = (gan: string, zhi: string) => {
  const gIdx = GANS.indexOf(gan);
  const zIdx = BRANCHES.indexOf(zhi);
  let res = zIdx - gIdx;
  if (res < 0) res += 12;
  const kv1 = (res + 10) % 12;
  const kv2 = (res + 11) % 12;
  return `${BRANCHES[kv1]} - ${BRANCHES[kv2]}`;
};

const getTriet = (gan: string, zhi: string) => {
  const normGan = gan.normalize("NFC");
  const GANS_NORM = GANS.map((g) => g.normalize("NFC"));
  const ganIdx = GANS_NORM.indexOf(normGan);
  if (ganIdx === 0 || ganIdx === 5) return "Thân - Dậu";
  if (ganIdx === 1 || ganIdx === 6) return "Ngọ - Mùi";
  if (ganIdx === 2 || ganIdx === 7) return "Thìn - Tỵ";
  if (ganIdx === 3 || ganIdx === 8) return "Dần - Mão";
  if (ganIdx === 4 || ganIdx === 9) return "Tý - Sửu";
  return "Không";
};

// Logic: Determine the 60-year cycle start (Giáp Tý), then find position of year/day pillar
const getTuan = (gan: string, zhi: string) => {
  // 0: Giáp, 1: Ất, ..., 9: Quý
  // 0: Tý, 1: Sửu, ..., 11: Hợi
  const gIdx = GANS.indexOf(gan);
  const zIdx = BRANCHES.indexOf(zhi);

  // Difference tells us which group
  let diff = zIdx - gIdx;
  if (diff < 0) diff += 12; // Should be [0, 2, 4, 6, 8, 10]

  const tuanMap: Record<number, string> = {
    0: "Tuất - Hợi",
    2: "Thân - Dậu",
    4: "Ngọ - Mùi",
    6: "Thìn - Tỵ",
    8: "Dần - Mão",
    10: "Tý - Sửu",
  };

  return tuanMap[diff] || "Không";
};

const TuanTrietDisplay = ({
  lunarInfo,
  manualYear,
}: {
  lunarInfo: any;
  manualYear?: string;
}) => {
  let yearGanZhi;
  if (manualYear && !isNaN(Number(manualYear)) && Number(manualYear) > 0) {
    try {
      const lunar = Lunar.fromYmd(Number(manualYear), 1, 1);
      yearGanZhi = lunar.getYearInGanZhi();
    } catch (e) {
      console.error(e);
    }
  } else if (lunarInfo?.lunar) {
    yearGanZhi = lunarInfo.lunar.getYearInGanZhi();
  }

  if (!yearGanZhi) return null;

  const translatedYear = translateGanZhi(yearGanZhi);
  const [yearGan, yearZhi] = translatedYear.split(" ");

  // Day pillar only if lunarInfo is available
  const dayPillar = lunarInfo?.lunar?.getDayInGanZhi();
  let dayGan, dayZhi;
  if (dayPillar) {
    const translatedDay = translateGanZhi(dayPillar);
    [dayGan, dayZhi] = translatedDay.split(" ");
  }

  const tuanYear = getTuan(yearGan, yearZhi);
  const trietYear = getTriet(yearGan, yearZhi);

  const tuanDay = dayGan && dayZhi ? getTuan(dayGan, dayZhi) : "Không";
  const trietDay = dayGan && dayZhi ? getTriet(dayGan, dayZhi) : "Không";

  return (
    <div className="grid grid-cols-1 gap-4 text-xs md:text-sm text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100 mt-4">
      <div>
        <div>
          <span className="text-red-500 font-semibold">Tuần:</span> {tuanYear}
        </div>
        <div>
          <span className="text-red-500 font-semibold">Triệt:</span> {trietYear}
        </div>
      </div>
    </div>
  );
};

const PALACES = [
  "Mệnh",
  "Phụ",
  "Phúc",
  "Điền",
  "Quan",
  "Nô",
  "Di",
  "Ách",
  "Tài",
  "Tử",
  "Thê",
  "Bào",
];

const calculateBatSan = (
  original: boolean[],
  selectedName: string,
  label: string,
) => {
  const selected = TRIGRAM_VALUES[selectedName];
  if (!selected) return "";

  // Bits: Top (0), Mid (1), Bottom (2)
  const b1 = original[0] !== selected[0] ? 1 : 0; // Top
  const b2 = original[1] !== selected[1] ? 1 : 0; // Mid
  const b3 = original[2] !== selected[2] ? 1 : 0; // Bottom

  const diff = (b1 << 2) | (b2 << 1) | b3;

  const mapping: Record<number, string> = {
    0: "PV", // 000
    4: "SK", // 100
    2: "TM", // 010
    6: "NQ", // 110
    1: "HH", // 001
    5: "LS", // 101
    3: "TY", // 011
    7: "PĐ", // 111
  };

  let result = mapping[diff] || "";

  // Special logic for specific labels: Tý Thìn Ngọ Thân Dần Tuất Ngày Tháng
  const specialLabels = [
    "Tý",
    "Thìn",
    "Ngọ",
    "Thân",
    "Dần",
    "Tuất",
    "Ngày - Hỏa",
    "Tháng - Kim",
  ];
  if (specialLabels.includes(label)) {
    const transform: Record<string, string> = {
      TY: "PĐ",
      PĐ: "HH",
      HH: "NQ",
      NQ: "TY",
    };
    if (transform[result]) {
      result = transform[result];
    }
  }

  return result;
};

const TEXT_OPTIONS = ["PV", "SK", "NQ", "PĐ", "LS", "HH", "TY", "TM"];
const NUMBER_OPTIONS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

const CustomNumberSelect = ({
  value,
  onChange,
  className,
  displayValue,
  textColorClass,
}: {
  value: string;
  onChange: (v: string) => void;
  className?: string;
  displayValue?: string;
  textColorClass?: string;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center shrink-0 ${isOpen ? "z-[1000]" : "z-10"}`}
      ref={containerRef}
    >
      <div
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full h-full cursor-pointer flex items-center justify-center select-none hover:bg-slate-50 transition-colors ${className || "text-lg md:text-3xl font-black"} ${textColorClass || "text-slate-600"}`}
      >
        {displayValue ?? (value || "\u00A0")}
      </div>

      {isOpen && (
        <div
          className={`absolute ${containerRef.current && containerRef.current.getBoundingClientRect().top > window.innerHeight / 2 ? "bottom-[100%]" : "top-[100%]"} ${containerRef.current && containerRef.current.getBoundingClientRect().left > window.innerWidth / 2 ? "right-0" : "left-0"} bg-white border border-slate-200 rounded-lg shadow-2xl flex flex-col items-center py-1 w-24 md:w-36 z-[9999] overflow-hidden`}
        >
          <div
            className="w-full text-center hover:bg-slate-50 cursor-pointer py-1 border-b border-slate-50 transition-colors"
            onClick={() => {
              onChange("");
              setIsOpen(false);
            }}
          >
            <span className="text-[0.6rem] md:text-lg text-rose-500 font-bold uppercase">
              X
            </span>
          </div>
          <div className="grid grid-cols-2 w-full">
            {NUMBER_OPTIONS.map((opt, i) => (
              <div
                key={i}
                className="cursor-pointer hover:bg-blue-50 active:bg-blue-100 w-full text-center py-2 md:py-4 flex items-center justify-center border-[0.5px] border-slate-50 transition-colors text-lg md:text-3xl font-black text-slate-700"
                onClick={() => {
                  onChange(opt);
                  setIsOpen(false);
                }}
              >
                {opt}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const CustomTextSelect = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div
      className={`relative flex items-center justify-center shrink-0 ${isOpen ? "z-[1000]" : "z-10"}`}
      ref={containerRef}
    >
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="border border-slate-200/80 hover:border-blue-400 bg-slate-50 hover:bg-slate-100 rounded-[4px] md:rounded-md px-0.5 w-[38px] md:w-14 h-7 md:h-10 cursor-pointer flex items-center justify-center select-none shadow-sm transition-all text-xs md:text-xl font-black text-slate-700"
      >
        {value || "\u00A0"}
      </div>

      {isOpen && (
        <div
          className={`absolute ${containerRef.current && containerRef.current.getBoundingClientRect().top > window.innerHeight / 2 ? "bottom-[105%]" : "top-[105%]"} ${containerRef.current && containerRef.current.getBoundingClientRect().left > window.innerWidth / 2 ? "right-0" : "left-0"} bg-white border border-slate-200 rounded-xl shadow-2xl flex flex-col items-center py-1 w-24 md:w-36 z-[9999] overflow-hidden`}
        >
          <div
            className="w-full text-center hover:bg-slate-50 cursor-pointer py-1.5 md:py-2 border-b border-slate-100 transition-colors"
            onClick={() => {
              onChange("");
              setIsOpen(false);
            }}
          >
            <span className="text-[0.6rem] md:text-xs text-rose-500 font-bold uppercase tracking-wider">
              XÓA
            </span>
          </div>
          <div className="grid grid-cols-2 w-full">
            {TEXT_OPTIONS.map((opt, i) => (
              <div
                key={i}
                className="cursor-pointer hover:bg-[#F2F2EB] active:bg-[#EAEADF] w-full text-center py-2 md:py-3 flex items-center justify-center border-[0.5px] border-slate-50 transition-colors text-xs md:text-lg font-black text-slate-700"
                onClick={() => {
                  onChange(opt);
                  setIsOpen(false);
                }}
              >
                {opt}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const CustomSelect = ({
  value,
  onChange,
  isCalculated,
  calculatedSource,
}: {
  value: string;
  onChange: (v: string) => void;
  isCalculated?: boolean;
  calculatedSource?: "black" | "blue";
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const options = Object.keys(TRIGRAM_VALUES).map((k) => ({
    value: k,
    label: k,
  }));

  const calculatedClasses =
    calculatedSource === "blue"
      ? "border-blue-500 bg-blue-50/50 ring-1 ring-blue-500"
      : "border-slate-800 bg-slate-200/50 ring-1 ring-slate-800";

  return (
    <div
      className={`relative flex items-center justify-center shrink-0 ${isOpen ? "z-[100]" : "z-10"}`}
      ref={containerRef}
    >
      <div
        onClick={() => setIsOpen(!isOpen)}
        className={`border hover:border-blue-400 rounded-[4px] md:rounded-md px-0.5 w-[30px] sm:w-[36px] md:w-[48px] h-7 md:h-10 cursor-pointer flex items-center justify-center select-none shadow-sm transition-all ${isCalculated ? calculatedClasses : "bg-slate-50 hover:bg-slate-100 border-slate-200/80"}`}
      >
        {value ? (
          <div className="w-full scale-[0.65] md:scale-110">
            <Trigram values={TRIGRAM_VALUES[value]} />
          </div>
        ) : (
          "\u00A0"
        )}
      </div>

      {isOpen && (
        <div className="absolute top-[105%] left-1/2 -translate-x-1/2 bg-white border border-slate-200 rounded-xl shadow-xl flex flex-col items-center py-1 w-24 sm:w-32 md:w-48 z-[1000] overflow-hidden">
          <div
            className="w-full text-center hover:bg-slate-50 cursor-pointer py-1.5 md:py-2 border-b border-slate-100 transition-colors"
            onClick={() => {
              onChange("");
              setIsOpen(false);
            }}
          >
            <span className="text-[0.6rem] md:text-xs text-rose-500 font-bold uppercase tracking-wider">
              XÓA {isCalculated ? "(SỬ DỤNG LẠI GIÁ TRỊ TỰ ĐỘNG)" : ""}
            </span>
          </div>
          <div className="grid grid-cols-2 w-full">
            {options.map((opt, i) => (
              <div
                key={i}
                className="cursor-pointer hover:bg-[#F2F2EB] active:bg-[#EAEADF] w-full text-center py-2 md:py-3 flex flex-col items-center justify-center px-1 border-[0.5px] border-slate-50 transition-colors gap-1"
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
              >
                <div className="w-[80%] md:w-full">
                  <Trigram values={TRIGRAM_VALUES[opt.value]} />
                </div>
                <span className="text-[0.4rem] md:text-[0.6rem] font-bold text-slate-500 uppercase tracking-tighter">
                  {opt.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const QueInputBox = ({
  value,
  onChange,
  isMiddle = false,
  alignRight = false,
}: {
  value: string;
  onChange: (v: string) => void;
  isMiddle?: boolean;
  alignRight?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const commonQuas = [
    { name: "Càn", symbol: "☰" },
    { name: "Đoài", symbol: "☱" },
    { name: "Ly", symbol: "☲" },
    { name: "Chấn", symbol: "☳" },
    { name: "Tốn", symbol: "☴" },
    { name: "Khảm", symbol: "☵" },
    { name: "Cấn", symbol: "☶" },
    { name: "Khôn", symbol: "☷" }
  ];

  const trigramLinesMap: { [key: string]: number[] } = {
    "Càn": [1, 1, 1],
    "Đoài": [0, 1, 1],
    "Ly": [1, 0, 1],
    "Chấn": [0, 0, 1],
    "Tốn": [1, 1, 0],
    "Khảm": [0, 1, 0],
    "Cấn": [1, 0, 0],
    "Khôn": [0, 0, 0],
  };

  const hasValue = value && trigramLinesMap[value];
  const lines = hasValue ? trigramLinesMap[value] : [1, 1, 1];

  const drawMiniQuar = (quarName: string, isRed: boolean) => {
    const miniLines = trigramLinesMap[quarName] || [1, 1, 1];
    return (
      <div className="flex flex-col gap-1 items-center w-full py-1 justify-center">
        {miniLines.map((bit, idx) => {
          if (bit === 1) {
            return (
              <div
                key={idx}
                className={`w-[44px] h-[5px] rounded-[1.5px] ${
                  isRed ? "bg-red-600" : "bg-neutral-950"
                }`}
              />
            );
          } else {
            return (
              <div key={idx} className="w-[44px] h-[5px] flex justify-between">
                <div className={`w-[41%] rounded-[1.5px] ${isRed ? "bg-red-600" : "bg-neutral-950"}`} />
                <div className="w-[18%]" />
                <div className={`w-[41%] rounded-[1.5px] ${isRed ? "bg-red-600" : "bg-neutral-950"}`} />
              </div>
            );
          }
        })}
      </div>
    );
  };

  return (
    <div
      ref={containerRef}
      className={`relative flex flex-col justify-center items-center transition-all duration-300 ${isMiddle ? "w-[48px] h-[36px]" : "w-[44px] h-[46px]"} ${isOpen ? "z-[500]" : "z-10"}`}
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full h-full flex flex-col items-center justify-center p-0.5 rounded-md border border-transparent bg-transparent active:scale-[0.98] transition-all relative cursor-pointer select-none focus:outline-none ${
          isMiddle
            ? "hover:bg-red-50/70"
            : "hover:bg-neutral-100/40"
        }`}
        title={hasValue ? `Quẻ ${value} - Nhấp để thay đổi` : "Nhấp để chọn quẻ"}
      >
        {/* Render 3 lines visually inside the box */}
        <div className={`flex flex-col items-center transition-opacity duration-200 ${isMiddle ? "w-9 gap-1" : "w-8 gap-1.5"} opacity-100`}>
          {lines.map((bit, idx) => {
            const yangClass = isMiddle
              ? "w-full h-[5px] bg-red-600 rounded-[1.5px] shadow-xs"
              : "w-full h-[5px] bg-neutral-950 rounded-[1.5px] shadow-xs";

            const yinClassLeftRight = isMiddle
              ? "w-[41%] bg-red-600 rounded-[1.5px] shadow-xs"
              : "w-[41%] bg-neutral-950 rounded-[1.5px] shadow-xs";

            if (bit === 1) {
              return <div key={idx} className={yangClass} />;
            } else {
              return (
                <div key={idx} className="w-full flex justify-between h-[5px]">
                  <div className={yinClassLeftRight} />
                  <div className="w-[18%]" />
                  <div className={yinClassLeftRight} />
                </div>
              );
            }
          })}
        </div>


      </button>

      {isOpen && (
        <div className={`absolute top-[102%] ${alignRight ? "right-0" : "left-1/2 -translate-x-1/2"} w-[112px] bg-white/95 border shadow-2xl rounded-lg backdrop-blur-md overflow-hidden grid grid-cols-2 z-[500] p-1 gap-1.5 ${
          isMiddle 
            ? "border-red-200" 
            : "border-amber-200"
        }`}>
          {commonQuas.map((q) => (
            <button
              key={q.name}
              onClick={() => {
                onChange(q.name);
                setIsOpen(false);
              }}
              className={`w-full h-10 flex items-center justify-center rounded transition-colors cursor-pointer border-none ${
                isMiddle 
                  ? "hover:bg-red-50 active:bg-red-100" 
                  : "hover:bg-amber-100/80 active:bg-amber-100"
              }`}
              title={`Quẻ ${q.name}`}
            >
              {drawMiniQuar(q.name, isMiddle)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const CungSelect = ({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (disabled)
    return (
      <div className="relative flex items-center justify-center shrink-0 z-10 pointer-events-none opacity-0">
        <div className="border border-slate-200/80 rounded-[4px] md:rounded-md px-0.5 w-[30px] sm:w-[36px] md:w-[48px] text-[0.45rem] sm:text-[0.65rem] md:text-xl font-bold text-slate-700 h-7 md:h-10 flex items-center justify-center select-none text-center leading-tight transition-all shadow-sm">
          {"\u00A0"}
        </div>
      </div>
    );

  return (
    <div
      className={`relative flex items-center justify-center shrink-0 ${isOpen ? "z-[100]" : "z-10"}`}
      ref={containerRef}
    >
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="border border-slate-200/80 hover:border-blue-400 bg-slate-50 hover:bg-slate-100 rounded-[4px] md:rounded-md px-0.5 w-[30px] sm:w-[36px] md:w-[48px] text-[0.45rem] sm:text-[0.65rem] md:text-xl font-bold text-slate-700 h-7 md:h-10 cursor-pointer flex items-center justify-center select-none text-center leading-tight transition-all shadow-sm"
      >
        {value || "\u00A0"}
      </div>

      {isOpen && (
        <div className="absolute top-[105%] left-1/2 -translate-x-1/2 bg-white border border-slate-200 rounded-xl shadow-xl flex flex-col items-center py-1 w-18 sm:w-24 md:w-40 z-[1000] overflow-hidden">
          <div
            className="w-full text-center hover:bg-slate-50 cursor-pointer py-1.5 md:py-2 border-b border-slate-100 transition-colors"
            onClick={() => {
              onChange("");
              setIsOpen(false);
            }}
          >
            <span className="text-[0.6rem] md:text-xs text-rose-500 font-bold uppercase tracking-wider">
              XÓA
            </span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 w-full">
            {PALACES.map((opt, i) => (
              <div
                key={i}
                className="text-[0.6rem] sm:text-[0.7rem] md:text-base font-bold text-slate-700 cursor-pointer hover:bg-[#F2F2EB] active:bg-[#EAEADF] w-full text-center py-2 md:py-3 flex items-center justify-center border-[0.5px] border-slate-50 transition-colors"
                onClick={() => {
                  onChange(opt);
                  setIsOpen(false);
                }}
              >
                {opt}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const MedicalModal = ({
  info,
  onClose,
}: {
  info: { title: string; content: string };
  onClose: () => void;
}) => {
  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col overflow-hidden border border-slate-200/60"
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50">
          <h3 className="text-xl font-black text-slate-800 tracking-tight">
            {info.title}
          </h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-200 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>
        <div className="p-5 sm:p-6 md:p-8 overflow-y-auto text-slate-700 leading-relaxed text-[15px] sm:text-base whitespace-pre-line font-medium">
          {info.content}
        </div>
        <div className="p-4 border-t border-slate-100 flex justify-end bg-slate-50/50">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-slate-800 text-white rounded-xl font-bold hover:bg-slate-700 active:scale-95 transition-all shadow-sm"
          >
            Đóng
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const InputRow = ({
  label,
  originalTrigram,
  palace,
  onPalaceChange,
  onShowMedical,
  selected,
  onSelectedChange,
  calculatedTrigramName,
  calculatedTrigramSource,
  isTuan,
  isTriet,
  isYang,
}: {
  label: string;
  originalTrigram: boolean[];
  palace: string;
  onPalaceChange: (v: string) => void;
  onShowMedical: (info: { title: string; content: string }) => void;
  selected?: string;
  onSelectedChange?: (v: string) => void;
  calculatedTrigramName?: string;
  calculatedTrigramSource?: "black" | "blue";
  isTuan?: boolean;
  isTriet?: boolean;
  isYang?: boolean;
}) => {
  const activeTrigram = selected || calculatedTrigramName || "";
  const batSan = calculateBatSan(originalTrigram, activeTrigram, label);
  const isGood = ["SK", "PĐ", "PV", "TY"].includes(batSan);
  const isCalculated = !selected && !!calculatedTrigramName;

  const handleClickBatSan = () => {
    if (!batSan) return;
    const data = MEDICAL_DATA[label];
    if (data && data.descriptions[batSan]) {
      onShowMedical({
        title: `${data.title} - ${batSan}`,
        content: data.descriptions[batSan],
      });
    }
  };

  const organName = ORGAN_MAPPING[label];

  return (
    <div className="grid grid-cols-[1fr_30px_65px] sm:grid-cols-[1fr_36px_90px] md:grid-cols-[1fr_48px_120px] items-center w-full gap-1 sm:gap-2 group">
      {/* Địa Chi + Organ Column */}
      <div className="flex flex-col items-start min-w-0 pr-0.5">
        <div
          className={`text-[0.6rem] sm:text-base md:text-xl lg:text-2xl font-bold leading-tight w-full truncate ${isTuan || isTriet ? "text-red-700" : "text-slate-900"}`}
        >
          {label}
        </div>
        {organName && (
          <div className="text-[0.4rem] sm:text-[0.6rem] md:text-sm text-slate-500 font-medium leading-none mt-0.5 w-full uppercase tracking-tighter truncate">
            {organName}
          </div>
        )}
      </div>

      {/* Trigram Select Column */}
      <div className="flex items-center justify-center shrink-0">
        <CustomSelect
          value={activeTrigram}
          onChange={(v) => onSelectedChange?.(v)}
          isCalculated={isCalculated}
          calculatedSource={calculatedTrigramSource}
        />
      </div>

      {/* Selects & Results Column */}
      <div className="grid grid-cols-2 gap-1 sm:gap-1.5 md:gap-2 shrink-0">
        <CungSelect
          value={palace}
          onChange={onPalaceChange}
          disabled={!BRANCHES.includes(label)}
        />
        <div
          onClick={handleClickBatSan}
          className={`w-[30px] sm:w-[36px] md:w-[48px] h-7 md:h-10 border border-slate-200/80 bg-slate-50 hover:bg-slate-100 rounded-[4px] md:rounded-md shrink-0 flex items-center justify-center text-[0.55rem] sm:text-sm md:text-xl font-black cursor-pointer shadow-sm transition-all ${isGood ? "text-rose-600 hover:text-rose-700 hover:border-rose-300" : "text-slate-700"}`}
        >
          {batSan}
        </div>
      </div>
    </div>
  );
};

const ORGAN_MAPPING: Record<string, string> = {
  Tỵ: "Tim",
  Ngọ: "Tiểu Trường",
  Dậu: "Phổi",
  Thân: "Đại Trường",
  Sửu: "Tỳ",
  Thìn: "Vị",
  Mão: "Gan",
  Dần: "Mật",
  Hợi: "Thận Thủy",
  Tý: "Bàng Quang",
  Mùi: "Thận hỏa",
  Tuất: "Tam Tiêu",
  "Năm - Thủy": "Huyết",
  "Tháng - Kim": "Tinh",
  "Giờ - Mộc": "Khí",
  "Ngày - Hỏa": "Thần",
};

const CellContent = ({
  rows,
  originalTrigram,
  getPalace,
  onPalaceChange,
  onShowMedical,
  getCalculatedTrigram,
  selectedTrigrams,
  onSelectedChange,
  tuanBranches = [],
  trietBranches = [],
}: {
  rows: { label: string }[];
  originalTrigram: boolean[];
  getPalace: (l: string) => string;
  onPalaceChange: (l: string, v: string) => void;
  onShowMedical: (info: { title: string; content: string }) => void;
  getCalculatedTrigram?: (
    l: string,
  ) => { value: string; source: "black" | "blue" } | null;
  selectedTrigrams: Record<string, string>;
  onSelectedChange: (l: string, v: string) => void;
  tuanBranches: string[];
  trietBranches: string[];
}) => (
  <div className="flex flex-col justify-center gap-1 sm:gap-3 md:gap-6 text-slate-900 font-bold w-full relative">
    {rows.map((r, i) => {
      const calcData = getCalculatedTrigram?.(r.label);
      const isTuan = tuanBranches
        .map((b) => b.normalize("NFC"))
        .includes(r.label.normalize("NFC"));
      const isTriet = trietBranches
        .map((b) => b.normalize("NFC"))
        .includes(r.label.normalize("NFC"));
      const yangBranches = ["Tý", "Dần", "Thìn", "Ngọ", "Thân", "Tuất"].map(
        (b) => b.normalize("NFC"),
      );
      const isYang = yangBranches.includes(r.label.normalize("NFC"));

      return (
        <InputRow
          key={i}
          label={r.label}
          originalTrigram={originalTrigram}
          palace={getPalace(r.label)}
          onPalaceChange={(v) => onPalaceChange(r.label, v)}
          onShowMedical={onShowMedical}
          selected={selectedTrigrams[r.label]}
          onSelectedChange={(v) => onSelectedChange(r.label, v)}
          calculatedTrigramName={calcData?.value}
          calculatedTrigramSource={calcData?.source}
          isTuan={isTuan}
          isTriet={isTriet}
          isYang={isYang}
        />
      );
    })}
  </div>
);

const TIEN_THIEN_BAT_QUAI_REMAINDER: Record<number, string> = {
  1: "Càn",
  2: "Đoài",
  3: "Ly",
  4: "Chấn",
  5: "Tốn",
  6: "Khảm",
  7: "Cấn",
  8: "Khôn",
};

const getRemainder = (num: number | string | undefined | null) => {
  if (num === undefined || num === null || num === "") return "--";
  const val = Number(num);
  if (isNaN(val)) return "--";
  const rem = val % 8;
  return rem === 0 ? 8 : rem;
};

const TIEN_THIEN_REMAINDER_LINES: Record<number, [number, number, number]> = {
  1: [1, 1, 1], // 1 Càn: Dương, Dương, Dương
  2: [1, 1, 0], // 2 Đoài: Dương, Dương, Âm
  3: [1, 0, 1], // 3 Ly: Dương, Âm, Dương
  4: [1, 0, 0], // 4 Chấn: Dương, Âm, Âm
  5: [0, 1, 1], // 5 Tốn: Âm, Dương, Dương
  6: [0, 1, 0], // 6 Khảm: Âm, Dương, Âm
  7: [0, 0, 1], // 7 Cấn: Âm, Âm, Dương
  8: [0, 0, 0], // 8 Khôn: Âm, Âm, Âm
};

const getLinesForRemainder = (num: number | string | undefined | null): [number, number, number] => {
  const rem = getRemainder(num);
  if (typeof rem === "number" && TIEN_THIEN_REMAINDER_LINES[rem]) {
    return TIEN_THIEN_REMAINDER_LINES[rem];
  }
  return [1, 1, 1];
};

const renderRemainderBadge = (num: number | string | undefined | null) => {
  const rem = getRemainder(num);
  const quaiName = typeof rem === "number" ? TIEN_THIEN_BAT_QUAI_REMAINDER[rem] : "";
  return (
    <div
      className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-amber-50 to-orange-100 border border-amber-200 text-amber-800 font-extrabold font-mono text-xs shadow-sm ring-1 ring-white"
      title={quaiName ? `Số dư ${rem}: ${quaiName} (Tiên Thiên)` : undefined}
    >
      {rem}
    </div>
  );
};

const PALACE_TO_ELEMENT: Record<string, string> = {
  "Khôn": "Thổ",
  "Chấn": "Mộc",
  "Khảm": "Thủy",
  "Đoài": "Kim",
  "Cấn": "Thổ",
  "Ly": "Hỏa",
  "Tốn": "Mộc",
  "Càn": "Kim",
};

const BRANCH_TO_ELEMENT: Record<string, string> = {
  "Tý": "Thủy", "Hợi": "Thủy",
  "Dần": "Mộc", "Mão": "Mộc",
  "Tỵ": "Hỏa", "Ngọ": "Hỏa",
  "Thân": "Kim", "Dậu": "Kim",
  "Thìn": "Thổ", "Tuất": "Thổ", "Sửu": "Thổ", "Mùi": "Thổ",
};

const LUC_THAN_FULL: Record<string, string> = {
  "HĐ": "Huynh Đệ",
  "PM": "Phụ Mẫu",
  "Tử": "Tử Tôn",
  "QQ": "Quan Quỷ",
  "Tài": "Thê Tài",
};

const NAP_GIAP_BOT = [
  ["Mùi", "Tỵ", "Mão"], // 0: Khôn
  ["Tý", "Dần", "Thìn"], // 1: Chấn
  ["Dần", "Thìn", "Ngọ"], // 2: Khảm
  ["Tỵ", "Mão", "Sửu"], // 3: Đoài
  ["Thìn", "Ngọ", "Thân"], // 4: Cấn
  ["Mão", "Sửu", "Hợi"], // 5: Ly
  ["Sửu", "Hợi", "Dậu"], // 6: Tốn
  ["Tý", "Dần", "Thìn"], // 7: Càn
];

const NAP_GIAP_TOP = [
  ["Sửu", "Hợi", "Dậu"], // 0: Khôn
  ["Ngọ", "Thân", "Tuất"], // 1: Chấn
  ["Thân", "Tuất", "Tý"], // 2: Khảm
  ["Hợi", "Dậu", "Mùi"], // 3: Đoài
  ["Tuất", "Tý", "Dần"], // 4: Cấn
  ["Dậu", "Mùi", "Tỵ"],  // 5: Ly
  ["Mùi", "Tỵ", "Mão"],  // 6: Tốn
  ["Ngọ", "Thân", "Tuất"], // 7: Càn
];

function getHex12Branches(lines12: number[]): string[] {
  const branches: string[] = [];
  
  // Lower 6 lines (0 to 5)
  const lowerLines = lines12.slice(0, 6);
  const lowerBotTri = (lowerLines[2] === 1 ? 4 : 0) | (lowerLines[1] === 1 ? 2 : 0) | (lowerLines[0] === 1 ? 1 : 0);
  const lowerTopTri = (lowerLines[5] === 1 ? 4 : 0) | (lowerLines[4] === 1 ? 2 : 0) | (lowerLines[3] === 1 ? 1 : 0);
  
  for (let i = 0; i < 6; i++) {
    const branchArray = i < 3 ? NAP_GIAP_BOT[lowerBotTri] : NAP_GIAP_TOP[lowerTopTri];
    const branch = i < 3 ? branchArray[i] : branchArray[i - 3];
    branches.push(branch || "");
  }
  
  // Upper 6 lines (6 to 11)
  const upperLines = lines12.slice(6, 12);
  const upperBotTri = (upperLines[2] === 1 ? 4 : 0) | (upperLines[1] === 1 ? 2 : 0) | (upperLines[0] === 1 ? 1 : 0);
  const upperTopTri = (upperLines[5] === 1 ? 4 : 0) | (upperLines[4] === 1 ? 2 : 0) | (upperLines[3] === 1 ? 1 : 0);
  
  for (let i = 0; i < 6; i++) {
    const branchArray = i < 3 ? NAP_GIAP_BOT[upperBotTri] : NAP_GIAP_TOP[upperTopTri];
    const branch = i < 3 ? branchArray[i] : branchArray[i - 3];
    branches.push(branch || "");
  }
  
  return branches;
}

function getHaoBienInfo(
  lines12: number[],
  originalIdx: number,
  middleFamName: string
) {
  const isUpper = originalIdx >= 6;
  const sixLines = isUpper ? lines12.slice(6, 12) : lines12.slice(0, 6);
  const localIdx = isUpper ? originalIdx - 6 : originalIdx;

  // Invert only this line
  const mutatedSixLines = sixLines.map((val, idx) => (idx === localIdx ? (val === 1 ? 0 : 1) : val));

  // Determine bottom and top trigrams of the mutated 6-line hexagram
  const botTri =
    (mutatedSixLines[2] === 1 ? 4 : 0) |
    (mutatedSixLines[1] === 1 ? 2 : 0) |
    (mutatedSixLines[0] === 1 ? 1 : 0);
  const topTri =
    (mutatedSixLines[5] === 1 ? 4 : 0) |
    (mutatedSixLines[4] === 1 ? 2 : 0) |
    (mutatedSixLines[3] === 1 ? 1 : 0);

  // Get mutated branch for this line
  const branchArray = localIdx < 3 ? NAP_GIAP_BOT[botTri] : NAP_GIAP_TOP[topTri];
  const mutantBranch = (localIdx < 3 ? branchArray[localIdx] : branchArray[localIdx - 3]) || "";

  // Get Lục Thân based on palace of middleFamName
  const palaceElement = PALACE_TO_ELEMENT[middleFamName] || "";
  const mutantBranchElement = BRANCH_TO_ELEMENT[mutantBranch] || "";
  const mutantLucThan = getLucThanLocal(palaceElement, mutantBranchElement);

  return {
    mutantBranch,
    mutantLucThan,
    botTri,
    topTri
  };
}

function getLucThanLocal(palaceElement: string, branchElement: string): string {
  if (!palaceElement || !branchElement) return "";
  if (palaceElement === branchElement) return "HĐ";
  const sinh: Record<string, string> = { 'Kim': 'Thủy', 'Thủy': 'Mộc', 'Mộc': 'Hỏa', 'Hỏa': 'Thổ', 'Thổ': 'Kim' };
  const khac: Record<string, string> = { 'Kim': 'Mộc', 'Mộc': 'Thổ', 'Thổ': 'Thủy', 'Thủy': 'Hỏa', 'Hỏa': 'Kim' };
  if (sinh[branchElement] === palaceElement) return "PM";
  if (sinh[palaceElement] === branchElement) return "Tử";
  if (khac[branchElement] === palaceElement) return "QQ";
  if (khac[palaceElement] === branchElement) return "Tài";
  return "?";
}

function isHinhTuTuyet(b1: string, b2: string): boolean {
  if (!b1 || !b2) return false;
  const n1 = b1.trim().replace("Tị", "Tỵ");
  const n2 = b2.trim().replace("Tị", "Tỵ");
  const match = (x: string, y: string) =>
    (n1 === x && n2 === y) || (n1 === y && n2 === x);

  return (
    // Tý Mão (Vô lễ chi hình)
    match("Tý", "Mão") ||
    // Tam hình Dần - Tỵ - Thân
    match("Dần", "Tỵ") ||
    match("Tỵ", "Thân") ||
    match("Dần", "Thân") ||
    // Tam hình Sửu - Tuất - Mùi
    match("Sửu", "Mùi") ||
    match("Mùi", "Tuất") ||
    match("Sửu", "Tuất") ||
    // Tự hình: Thìn Thìn, Ngọ Ngọ, Dậu Dậu, Hợi Hợi
    match("Thìn", "Thìn") ||
    match("Ngọ", "Ngọ") ||
    match("Dậu", "Dậu") ||
    match("Hợi", "Hợi") ||
    // Tử Tuyệt
    match("Dần", "Dậu") ||
    match("Mão", "Thân") ||
    match("Hợi", "Ngọ") ||
    match("Tý", "Tỵ")
  );
}

export function ThaiToTab({
  date,
  lunarInfo,
  manualYear,
  onChange,
  onAutoUpdateChange,
  isAutoUpdate,
  renderColoredCanChi,
  onRequireApiKey,
}: {
  date: any;
  lunarInfo: any;
  manualYear?: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onAutoUpdateChange: (val: boolean) => void;
  isAutoUpdate: boolean;
  renderColoredCanChi: (val: string | undefined) => React.ReactNode;
  onRequireApiKey?: () => void;
}) {
  const exportRef = useRef<HTMLDivElement>(null);
  const [localManualYear, setLocalManualYear] = useState(
    manualYear || date?.year?.toString() || new Date().getFullYear().toString(),
  );

  useEffect(() => {
    if (manualYear) {
      setLocalManualYear(manualYear);
    } else if (date?.year) {
      setLocalManualYear(date.year.toString());
    }
  }, [manualYear, date?.year]);

  const [palaceStart, setPalaceStart] = useState<{
    branch: string;
    palace: string;
  } | null>(null);
  const [explicitPalaces, setExplicitPalaces] = useState<
    Record<string, string>
  >({});
  const [explicitCalculatedTrigrams, setExplicitCalculatedTrigrams] = useState<
    Record<string, { value: string; source: "black" | "blue" }>
  >({});
  const [manualTrigrams, setManualTrigrams] = useState<Record<string, string>>(
    {},
  );
  const [medicalInfo, setMedicalInfo] = useState<{
    title: string;
    content: string;
  } | null>(null);

  let yearGanZhiRaw;
  if (localManualYear && !isNaN(Number(localManualYear)) && Number(localManualYear) > 0) {
    try {
      yearGanZhiRaw = Lunar.fromYmd(Number(localManualYear), 1, 1).getYearInGanZhi();
    } catch (e) {
      console.error(e);
      yearGanZhiRaw = lunarInfo?.lunar?.getYearInGanZhi();
    }
  } else {
    yearGanZhiRaw = lunarInfo?.lunar?.getYearInGanZhi();
  }
  const yearGanZhi = yearGanZhiRaw ? translateGanZhi(yearGanZhiRaw) : "";
  const [yearGan, yearZhi] = yearGanZhi ? yearGanZhi.split(" ") : ["", ""];
  const tuan = getTuan(yearGan, yearZhi);
  const triet = getTriet(yearGan, yearZhi);
  const tuanBranches = tuan === "Không" ? [] : tuan.split(" - ");
  const trietBranches = triet === "Không" ? [] : triet.split(" - ");

  const [name, setName] = useState("");
  const [gridMiddleData, setGridMiddleData] = useState<string[][][]>(
    Array(3)
      .fill(null)
      .map(() =>
        Array(3)
          .fill(null)
          .map(() => Array(4).fill("")),
      ),
  );
  const [gridExtraData, setGridExtraData] = useState<string[][][]>(
    Array(3)
      .fill(null)
      .map(() =>
        Array(3)
          .fill(null)
          .map(() => Array(4).fill("")),
      ),
  );
  const [gridNumberLeftData, setGridNumberLeftData] = useState<string[][]>(
    Array(3)
      .fill(null)
      .map(() => Array(3).fill("")),
  );
  const [showRightTrigrams, setShowRightTrigrams] = useState(false);

  const [gridExtraData2, setGridExtraData2] = useState<string[][][]>(
    Array(3)
      .fill(null)
      .map(() =>
        Array(3)
          .fill(null)
          .map(() => Array(2).fill("")),
      ),
  );
  const [gridNumberLeftData2, setGridNumberLeftData2] = useState<string[][]>(
    Array(3)
      .fill(null)
      .map(() => Array(3).fill("")),
  );
  const [showRightTrigrams2, setShowRightTrigrams2] = useState(false);
  const [activeGridMode, setActiveGridMode] = useState<"2col" | "4col">("4col");

  // Four pillars remainders for 12-line hexagram
  const remNamVal = getRemainder(
    date?.year ? lunarInfo?.lunarYear || date.year : undefined,
  );
  const remThangVal = getRemainder(
    date?.month ? lunarInfo?.lunarMonth : undefined,
  );
  const remNgayVal = getRemainder(
    date?.day ? lunarInfo?.lunarDay : undefined,
  );
  const remGioVal = getRemainder(
    date?.hour !== "" && date?.hour !== undefined
      ? lunarInfo?.lunarHourIndex
      : undefined,
  );

  const getComputed12Lines = useCallback(() => {
    const linesThang = getLinesForRemainder(remThangVal);
    const linesNgay = getLinesForRemainder(remNgayVal);
    const linesNam = getLinesForRemainder(remNamVal);
    const linesGio = getLinesForRemainder(remGioVal);
    // Quẻ 12 hào: Tháng (hào 1-3) / Ngày (hào 4-6) / Năm (hào 7-9) / Giờ (hào 10-12)
    return [
      ...linesThang, // Hào 1, 2, 3: THÁNG
      ...linesNgay,  // Hào 4, 5, 6: NGÀY
      ...linesNam,   // Hào 7, 8, 9: NĂM
      ...linesGio,   // Hào 10, 11, 12: GIỜ
    ];
  }, [remThangVal, remNgayVal, remNamVal, remGioVal]);

  // 12-line hexagram interactive state: arranged as Tháng / Ngày / Năm / Giờ
  const [hex12Lines, setHex12Lines] = useState<number[]>(() => {
    const initRemThang = getRemainder(date?.month ? lunarInfo?.lunarMonth : undefined);
    const initRemNgay = getRemainder(date?.day ? lunarInfo?.lunarDay : undefined);
    const initRemNam = getRemainder(date?.year ? lunarInfo?.lunarYear || date.year : undefined);
    const initRemGio = getRemainder(date?.hour !== "" && date?.hour !== undefined ? lunarInfo?.lunarHourIndex : undefined);
    return [
      ...getLinesForRemainder(initRemThang),
      ...getLinesForRemainder(initRemNgay),
      ...getLinesForRemainder(initRemNam),
      ...getLinesForRemainder(initRemGio),
    ];
  });
  const [hex12Dong, setHex12Dong] = useState<boolean[]>(
    Array(12).fill(false)
  );
  const [hex12LinesMutant, setHex12LinesMutant] = useState<number[]>(() => hex12Lines);

  const pillarsKey = `${remThangVal}-${remNgayVal}-${remNamVal}-${remGioVal}`;
  const prevPillarsKeyRef = useRef<string>(pillarsKey);

  useEffect(() => {
    if (prevPillarsKeyRef.current !== pillarsKey) {
      prevPillarsKeyRef.current = pillarsKey;
      setHex12Lines(getComputed12Lines());
      setHex12Dong(Array(12).fill(false));
    }
  }, [pillarsKey, getComputed12Lines]);
  const [menhBranchIndex, setMenhBranchIndex] = useState<number | null>(null);
  const [customCungList, setCustomCungList] = useState<string[]>(() => Array(12).fill(""));

  const an12CungFrom = (startIdx: number) => {
    const PALACES_12 = ["Mệnh", "Phụ", "Phúc", "Điền", "Quan", "Nô", "Di", "Ách", "Tài", "Tử", "Thê", "Bào"];
    const next = Array(12).fill("");
    for (let i = 0; i < 12; i++) {
      const palaceIdx = (i - startIdx + 12) % 12;
      next[i] = PALACES_12[palaceIdx];
    }
    setCustomCungList(next);
  };
  const [hex12Quas, setHex12Quas] = useState<string[]>(["", "", ""]);
  const [hex12QuasMutant, setHex12QuasMutant] = useState<string[]>(["", "", ""]);

  // Keep mutant lines perfectly updated automatically when hex12Lines or hex12Dong changes
  useEffect(() => {
    const mutant = hex12Lines.map((line, idx) => {
      if (hex12Dong[idx]) {
        return line === 1 ? 0 : 1;
      }
      return line;
    });
    setHex12LinesMutant(mutant);
  }, [hex12Lines, hex12Dong]);

  // Automatically calculate and pre-fill family trigrams (quẻ họ) for Upper, Lower and Middle boxes
  useEffect(() => {
    const getTrigramDetailsLocal = (sixLines: number[]) => {
      const botTri = (sixLines[2] === 1 ? 4 : 0) | (sixLines[1] === 1 ? 2 : 0) | (sixLines[0] === 1 ? 1 : 0);
      const topTri = (sixLines[5] === 1 ? 4 : 0) | (sixLines[4] === 1 ? 2 : 0) | (sixLines[3] === 1 ? 1 : 0);
      const xor = topTri ^ botTri;
      let palaceTri = botTri;
      
      switch(xor) {
        case 0: palaceTri = topTri; break;
        case 1: palaceTri = topTri; break;
        case 3: palaceTri = topTri; break;
        case 7: palaceTri = topTri; break;
        case 6: palaceTri = topTri ^ 1; break;
        case 4: palaceTri = topTri ^ 3; break;
        case 5: palaceTri = topTri ^ 2; break;
        case 2: palaceTri = botTri; break;
      }
      return palaceTri;
    };

    const PALACE_NAMES = ["Khôn", "Chấn", "Khảm", "Đoài", "Cấn", "Ly", "Tốn", "Càn"];

    // 1. Main (Bản/Chính) quẻ họ calculations
    const sixLinesLower = [0, 1, 2, 3, 4, 5].map(idx => hex12Lines[idx]);
    const pTriLower = getTrigramDetailsLocal(sixLinesLower);
    const lowerFamName = PALACE_NAMES[pTriLower] || "";

    const sixLinesUpper = [6, 7, 8, 9, 10, 11].map(idx => hex12Lines[idx]);
    const pTriUpper = getTrigramDetailsLocal(sixLinesUpper);
    const upperFamName = PALACE_NAMES[pTriUpper] || "";

    const xorMiddle = pTriUpper ^ pTriLower;
    let pTriMiddle = pTriLower;
    switch(xorMiddle) {
      case 0: pTriMiddle = pTriUpper; break;
      case 1: pTriMiddle = pTriUpper; break;
      case 3: pTriMiddle = pTriUpper; break;
      case 7: pTriMiddle = pTriUpper; break;
      case 6: pTriMiddle = pTriUpper ^ 1; break;
      case 4: pTriMiddle = pTriUpper ^ 3; break;
      case 5: pTriMiddle = pTriUpper ^ 2; break;
      case 2: pTriMiddle = pTriLower; break;
    }
    const middleFamName = PALACE_NAMES[pTriMiddle] || "";

    if (
      hex12Quas[0] !== lowerFamName ||
      hex12Quas[1] !== middleFamName ||
      hex12Quas[2] !== upperFamName
    ) {
      setHex12Quas([lowerFamName, middleFamName, upperFamName]);
    }

    // 2. Mutant (Biến) quẻ họ calculations
    const sixLinesLowerMutant = [0, 1, 2, 3, 4, 5].map(idx => hex12LinesMutant[idx]);
    const pTriLowerMutant = getTrigramDetailsLocal(sixLinesLowerMutant);
    const lowerFamNameMutant = PALACE_NAMES[pTriLowerMutant] || "";

    const sixLinesUpperMutant = [6, 7, 8, 9, 10, 11].map(idx => hex12LinesMutant[idx]);
    const pTriUpperMutant = getTrigramDetailsLocal(sixLinesUpperMutant);
    const upperFamNameMutant = PALACE_NAMES[pTriUpperMutant] || "";

    const xorMiddleMutant = pTriUpperMutant ^ pTriLowerMutant;
    let pTriMiddleMutant = pTriLowerMutant;
    switch(xorMiddleMutant) {
      case 0: pTriMiddleMutant = pTriUpperMutant; break;
      case 1: pTriMiddleMutant = pTriUpperMutant; break;
      case 3: pTriMiddleMutant = pTriUpperMutant; break;
      case 7: pTriMiddleMutant = pTriUpperMutant; break;
      case 6: pTriMiddleMutant = pTriUpperMutant ^ 1; break;
      case 4: pTriMiddleMutant = pTriUpperMutant ^ 3; break;
      case 5: pTriMiddleMutant = pTriUpperMutant ^ 2; break;
      case 2: pTriMiddleMutant = pTriLowerMutant; break;
    }
    const middleFamNameMutant = PALACE_NAMES[pTriMiddleMutant] || "";

    if (
      hex12QuasMutant[0] !== lowerFamNameMutant ||
      hex12QuasMutant[1] !== middleFamNameMutant ||
      hex12QuasMutant[2] !== upperFamNameMutant
    ) {
      setHex12QuasMutant([lowerFamNameMutant, middleFamNameMutant, upperFamNameMutant]);
    }
  }, [hex12Lines, hex12LinesMutant, hex12Quas, hex12QuasMutant]);

  // AI Chat States
  const [thaiToChat, setThaiToChat] = useState<
    { role: "user" | "model"; text: string }[]
  >([]);
  const [thaiToQuestion, setThaiToQuestion] = useState("");
  const [interimThaiToQuestion, setInterimThaiToQuestion] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setupSpeechSynthesis();
    return () => cancelSpeech();
  }, []);

  const speakText = (text: string, index: number) => {
    if (speakingIndex === index) {
      cancelSpeech();
      setSpeakingIndex(null);
      return;
    }

    speakTextHelper(
      text,
      () => setSpeakingIndex(index),
      () => setSpeakingIndex(null),
      () => setSpeakingIndex(null)
    );
  };

  useEffect(() => {
    if (chatEndRef.current && thaiToChat.length > 0) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [thaiToChat]);

  const analyzeThaiTo = async (customQuestion?: string) => {
    const questionToUse = customQuestion || thaiToQuestion;
    if (!questionToUse.trim() && !customQuestion) {
      if (!thaiToQuestion.trim()) return;
    }

    setIsAnalyzing(true);
    try {
      // Calculate Bát San for all organs to provide to AI
      const pulseDetails = rows
        .flatMap((row) => row)
        .flatMap((cell) => cell.labels)
        .map((label) => {
          // Find original trigram for this label
          const rowData = rows
            .flat()
            .find((r) => r.labels.includes(label));
          const originalTrigram = rowData?.trigram || [true, true, true];

          const calcData = explicitCalculatedTrigrams[label];
          const activeTrigram =
            manualTrigrams[label] || calcData?.value || "";
          const batSan = calculateBatSan(originalTrigram, activeTrigram, label);
          const organ = ORGAN_MAPPING[label] || "";

          return `- Bộ mạch ${label} (${organ}): Trạng thái Bát San là ${batSan || "Chưa xác định"}.`;
        })
        .join("\n");

      const baguaContext = typeof localStorage !== 'undefined' ? localStorage.getItem("bagua_calendar_context") || "" : "";
      const systemInstruction = `Bạn là Chuyên gia Mạch Thái Tử Dịch hàng đầu. Bạn có khả năng luận đoán tình trạng sức khỏe và tạng phủ thông qua các bộ mạch và trạng thái Bát San.

${baguaContext ? `[BỐ CẢNH THỜI GIAN HIỆN TẠI (LỊCH BÁT QUÁI)]:\n${baguaContext}\nBạn hãy kết hợp bối cảnh ngày giờ hiện tại này của Lịch Bát Quái khi luận giải tình trạng sức khỏe hoặc sự biến thiên tạng phủ.` : ""}

YÊU CẦU BẮT BUỘC:
1. Bắt đầu mọi câu trả lời bằng: **Mạch Thái Tử Dịch - Luận đoán Tạng Phủ**
2. Phân tích các bộ mạch được cung cấp (Tỵ, Ngọ, Dậu, Thân, Sửu, Thìn, Mão, Dần, Hợi, Tý, Mùi, Tuất và các mạch Năm, Tháng, Ngày, Giờ).
3. Tập trung vào các mạch có Bát San xấu: LS (Lục Sát), NQ (Ngũ Quỷ), TM (Tuyệt Mệnh), HH (Họa Hại).
4. Đối với mỗi mạch bị lỗi (Bát San xấu), hãy ghi rõ tạng phủ tương ứng bị bệnh và tính chất của bệnh đó dựa trên lý thuyết Mạch Thái Tử Dịch.
5. Thêm mục "Hóa Giải Quẻ Xấu": Đưa ra phương pháp hóa giải các quẻ xấu (LS, NQ, TM, HH) theo lý thuyết Kinh Dịch, Ngũ hành hoặc Phong thủy.
6. Luôn nhắc nhở "Đức năng thắng số" và khuyên người dùng thăm khám y tế chuyên khoa khi có dấu hiệu bất thường.
7. Ngôn ngữ: Trang nghiêm, súc tích, chuyên nghiệp bằng Tiếng Việt.

DỮ LIỆU MẠCH HIỆN TẠI:
${pulseDetails}`;

      const userPrompt =
        questionToUse || "Hãy luận giải tổng quan về bộ mạch hiện tại.";
      const displayUserMsg =
        questionToUse || "Luận giải tổng quan đồ bản hiện tại.";

      const apiContents = sanitizeApiContents(thaiToChat, userPrompt);

      setThaiToChat((prev) => [
        ...prev,
        { role: "user", text: displayUserMsg },
        { role: "model", text: "" },
      ]);
      setThaiToQuestion("");
      setInterimThaiToQuestion("");

      const aiInstance = getAI();
      const stream = await aiInstance.models.generateContentStream({
        model: getGeminiModel(),
        contents: apiContents,
        config: {
          systemInstruction: systemInstruction + "\n\nTUYỆT ĐỐI KHÔNG xuất bất kỳ câu từ chối trách nhiệm hay miễn trừ trách nhiệm nào.",
        },
      });

      let fullResp = "";
      let lastUpdate = Date.now();
      for await (const chunk of stream) {
        fullResp += chunk.text || "";
        if (Date.now() - lastUpdate > 50) {
          setThaiToChat((prev) => {
            if (prev.length === 0) return prev;
            const newChat = [...prev];
            newChat[newChat.length - 1] = {
              ...newChat[newChat.length - 1],
              text: stripAiDisclaimer(fullResp),
            };
            return newChat;
          });
          lastUpdate = Date.now();
        }
      }
      // final update
      setThaiToChat((prev) => {
        if (prev.length === 0) return prev;
        const newChat = [...prev];
        newChat[newChat.length - 1] = {
          ...newChat[newChat.length - 1],
          text: stripAiDisclaimer(fullResp),
        };
        return newChat;
      });
    } catch (error: any) {
      if (error?.message !== "API_KEY_MISSING") {
        console.error(error);
      }
      const errorMsg = handleAIError(error);
      if (error?.message === "API_KEY_MISSING") {
        if (onRequireApiKey) onRequireApiKey();
      }
      setThaiToChat((prev) => {
        if (prev.length === 0) return prev;
        const newChat = [...prev];
        newChat[newChat.length - 1] = {
          ...newChat[newChat.length - 1],
          text: errorMsg,
        };
        return newChat;
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const resolveTrigramValue = (
    val: string,
    r?: number,
    c?: number,
    sideIdx?: number,
    extraData?: string[][][],
  ) => {
    if (
      val === "5" &&
      r !== undefined &&
      c !== undefined
    ) {
      if (r === 1 && c === 1) return val; // Center cell 5 stays 5
      const centerNum = extraData === gridExtraData2 ? gridNumberLeftData2[1]?.[1] : gridNumberLeftData[1]?.[1];
      if (["1", "3", "6", "8"].includes(centerNum)) {
        return "8";
      } else if (["2", "4", "7", "9"].includes(centerNum)) {
        return "2";
      }
    }
    return val;
  };

  const getTrigramDisplay = (
    val: string,
    r?: number,
    c?: number,
    sideIdx?: number,
    extraData?: string[][][],
  ) => {
    const resolvedVal = resolveTrigramValue(val, r, c, sideIdx, extraData);
    const mapping: Record<string, string> = {
      "1": "☵",
      "2": "☷",
      "3": "☳",
      "4": "☴",
      "5": "",
      "6": "☰",
      "7": "☱",
      "8": "☶",
      "9": "☲",
    };
    return resolvedVal ? mapping[resolvedVal] || resolvedVal : "";
  };

  const TRIGRAM_BITS: Record<string, number> = {
    "1": 0b010, // Khảm
    "2": 0b000, // Khôn
    "3": 0b001, // Chấn
    "4": 0b110, // Tốn
    "6": 0b111, // Càn
    "7": 0b011, // Đoài
    "8": 0b100, // Cấn
    "9": 0b101, // Ly
  };

  const getRootPalaceTrigram = (uVal: string, lVal: string) => {
    if (!uVal || !lVal || uVal === "5" || lVal === "5") return "";
    const U = TRIGRAM_BITS[uVal];
    const L = TRIGRAM_BITS[lVal];
    if (U === undefined || L === undefined) return "";
    const diff = U ^ L;
    let rootBits;
    switch (diff) {
      case 0:
      case 1:
      case 3:
      case 7:
        rootBits = U;
        break;
      case 6:
        rootBits = U ^ 1; // 1 is 0b001
        break;
      case 4:
        rootBits = U ^ 3; // 3 is 0b011
        break;
      case 5:
        rootBits = U ^ 2; // 2 is 0b010
        break;
      case 2:
        rootBits = L;
        break;
      default:
        return "";
    }
    for (const [key, val] of Object.entries(TRIGRAM_BITS)) {
      if (val === rootBits) return key;
    }
    return "";
  };

  const getBatSanTrigram = (uVal: string, lVal: string) => {
    if (!uVal || !lVal || uVal === "5" || lVal === "5") return "";
    const U = TRIGRAM_BITS[uVal];
    const L = TRIGRAM_BITS[lVal];
    if (U === undefined || L === undefined) return "";
    const diff = U ^ L;
    const XOR_TO_BAT_SAN: Record<number, string> = {
      0: "1",
      7: "9",
      2: "7",
      4: "6",
      3: "4",
      5: "3",
      6: "2",
      1: "8",
    };
    return XOR_TO_BAT_SAN[diff] || "";
  };

  const handleExport = async () => {
    if (exportRef.current) {
      // Wait a small amount to ensure rendering is settled
      await new Promise((resolve) => setTimeout(resolve, 500));

      try {
        const canvas = await html2canvas(exportRef.current, {
          scale: 2,
          useCORS: true,
          allowTaint: true,
          backgroundColor: "#ffffff",
          logging: false,
        });
        const imgData = canvas.toDataURL("image/png");
        const pdf = new jsPDF("p", "mm", "a4");
        const imgProps = pdf.getImageProperties(imgData);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
        pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
        pdf.save(`MachThaiTuDich_${name || "Thanchu"}.pdf`);
      } catch (err) {
        console.error("Export error", err);
      }
    }
  };

  const getPalaceForBranch = (branchLabel: string) => {
    if (explicitPalaces[branchLabel]) return explicitPalaces[branchLabel];
    if (!palaceStart) return "";
    const branchIdx = BRANCHES.indexOf(branchLabel);
    if (branchIdx === -1) return "";

    const startBranchIdx = BRANCHES.indexOf(palaceStart.branch);
    const startPalaceIdx = PALACES.indexOf(palaceStart.palace);

    const offset = (branchIdx - startBranchIdx + 12) % 12;
    const currentPalaceIdx = (startPalaceIdx + offset) % 12;
    return PALACES[currentPalaceIdx];
  };

  const handlePalaceChange = (branch: string, palace: string) => {
    if (!palace) {
      setPalaceStart(null);
      setExplicitPalaces({});
    } else {
      setPalaceStart({ branch, palace });
      setExplicitPalaces({});
    }
  };

  const getCalculatedTrigramName = (label: string): string => {
    let r = -1,
      c = -1,
      topBot = -1;
    switch (label) {
      case "Tỵ":
        r = 1;
        c = 0;
        topBot = 0;
        break;
      case "Ngọ":
        r = 1;
        c = 0;
        topBot = 1;
        break;
      case "Dậu":
        r = 1;
        c = 2;
        topBot = 0;
        break;
      case "Thân":
        r = 1;
        c = 2;
        topBot = 1;
        break;
      case "Sửu":
        r = 2;
        c = 0;
        topBot = 0;
        break;
      case "Thìn":
        r = 2;
        c = 0;
        topBot = 1;
        break;
      case "Mão":
        r = 0;
        c = 0;
        topBot = 0;
        break;
      case "Dần":
        r = 0;
        c = 0;
        topBot = 1;
        break;
      case "Hợi":
        r = 2;
        c = 1;
        topBot = 0;
        break;
      case "Tý":
        r = 2;
        c = 1;
        topBot = 1;
        break;
      case "Mùi":
        r = 0;
        c = 1;
        topBot = 0;
        break;
      case "Tuất":
        r = 0;
        c = 1;
        topBot = 1;
        break;
      case "Năm - Thủy":
        r = 2;
        c = 2;
        topBot = 0;
        break;
      case "Tháng - Kim":
        r = 2;
        c = 2;
        topBot = 1;
        break;
      case "Giờ - Mộc":
        r = 0;
        c = 2;
        topBot = 0;
        break;
      case "Ngày - Hỏa":
        r = 0;
        c = 2;
        topBot = 1;
        break;
    }
    if (r === -1) return "";
    const idx1 = topBot === 0 ? 0 : 2;
    const idx2 = topBot === 0 ? 1 : 3;
    const tNum = getRootPalaceTrigram(
      resolveTrigramValue(gridExtraData[r][c][idx1], r, c, idx1, gridExtraData),
      resolveTrigramValue(gridExtraData[r][c][idx2], r, c, idx2, gridExtraData),
    );
    if (!tNum) return "";

    const map: Record<string, string> = {
      "1": "Khảm",
      "2": "Khôn",
      "3": "Chấn",
      "4": "Tốn",
      "6": "Càn",
      "7": "Đoài",
      "8": "Cấn",
      "9": "Ly",
    };
    return map[tNum] || "";
  };

  const getCalculatedVanQueName = (label: string): string => {
    let r = -1,
      c = -1,
      topBot = -1;
    switch (label) {
      case "Tỵ":
        r = 1;
        c = 0;
        topBot = 0;
        break;
      case "Ngọ":
        r = 1;
        c = 0;
        topBot = 1;
        break;
      case "Dậu":
        r = 1;
        c = 2;
        topBot = 0;
        break;
      case "Thân":
        r = 1;
        c = 2;
        topBot = 1;
        break;
      case "Sửu":
        r = 2;
        c = 0;
        topBot = 0;
        break;
      case "Thìn":
        r = 2;
        c = 0;
        topBot = 1;
        break;
      case "Mão":
        r = 0;
        c = 0;
        topBot = 0;
        break;
      case "Dần":
        r = 0;
        c = 0;
        topBot = 1;
        break;
      case "Hợi":
        r = 2;
        c = 1;
        topBot = 0;
        break;
      case "Tý":
        r = 2;
        c = 1;
        topBot = 1;
        break;
      case "Mùi":
        r = 0;
        c = 1;
        topBot = 0;
        break;
      case "Tuất":
        r = 0;
        c = 1;
        topBot = 1;
        break;
      case "Năm - Thủy":
        r = 2;
        c = 2;
        topBot = 0;
        break;
      case "Tháng - Kim":
        r = 2;
        c = 2;
        topBot = 1;
        break;
      case "Giờ - Mộc":
        r = 0;
        c = 2;
        topBot = 0;
        break;
      case "Ngày - Hỏa":
        r = 0;
        c = 2;
        topBot = 1;
        break;
    }
    if (r === -1) return "";
    const idx1 = topBot === 0 ? 0 : 2;
    const idx2 = topBot === 0 ? 1 : 3;
    const tNum = getBatSanTrigram(
      resolveTrigramValue(gridExtraData[r][c][idx1], r, c, idx1, gridExtraData),
      resolveTrigramValue(gridExtraData[r][c][idx2], r, c, idx2, gridExtraData),
    );
    if (!tNum) return "";

    const map: Record<string, string> = {
      "1": "Khảm",
      "2": "Khôn",
      "3": "Chấn",
      "4": "Tốn",
      "6": "Càn",
      "7": "Đoài",
      "8": "Cấn",
      "9": "Ly",
    };
    return map[tNum] || "";
  };

  const handleBlackButtonClick = () => {
    const newTrigrams: Record<
      string,
      { value: string; source: "black" | "blue" }
    > = {};
    const branchesToUpdate = [
      "Tỵ",
      "Ngọ",
      "Dậu",
      "Thân",
      "Sửu",
      "Thìn",
      "Mão",
      "Dần",
      "Hợi",
      "Tý",
      "Mùi",
      "Tuất",
      "Năm - Thủy",
      "Tháng - Kim",
      "Giờ - Mộc",
      "Ngày - Hỏa",
    ];
    branchesToUpdate.forEach((b) => {
      const val = getCalculatedTrigramName(b);
      if (val) {
        newTrigrams[b] = { value: val, source: "black" };
      }
    });
    setExplicitCalculatedTrigrams(newTrigrams);
  };

  const handleBlueButtonClick = () => {
    const newTrigrams: Record<
      string,
      { value: string; source: "black" | "blue" }
    > = {};
    const branchesToUpdate = [
      "Tỵ",
      "Ngọ",
      "Dậu",
      "Thân",
      "Sửu",
      "Thìn",
      "Mão",
      "Dần",
      "Hợi",
      "Tý",
      "Mùi",
      "Tuất",
      "Năm - Thủy",
      "Tháng - Kim",
      "Giờ - Mộc",
      "Ngày - Hỏa",
    ];
    branchesToUpdate.forEach((b) => {
      const val = getCalculatedVanQueName(b);
      if (val) {
        newTrigrams[b] = { value: val, source: "blue" };
      }
    });
    setExplicitCalculatedTrigrams(newTrigrams);
  };

  const rows = [
    [
      {
        labels: ["Tỵ", "Ngọ"],
        trigram: [false, false, true],
        content: (
          <CellContent
            rows={[{ label: "Tỵ" }, { label: "Ngọ" }]}
            originalTrigram={[false, false, true]}
            getPalace={getPalaceForBranch}
            onPalaceChange={handlePalaceChange}
            onShowMedical={setMedicalInfo}
            getCalculatedTrigram={(l) => explicitCalculatedTrigrams[l] || ""}
            selectedTrigrams={manualTrigrams}
            onSelectedChange={(l, v) =>
              setManualTrigrams((prev) => ({ ...prev, [l]: v }))
            }
            tuanBranches={tuanBranches}
            trietBranches={trietBranches}
          />
        ),
      },
      {
        labels: ["Dậu", "Thân"],
        trigram: [false, true, true],
        content: (
          <CellContent
            rows={[{ label: "Dậu" }, { label: "Thân" }]}
            originalTrigram={[false, true, true]}
            getPalace={getPalaceForBranch}
            onPalaceChange={handlePalaceChange}
            onShowMedical={setMedicalInfo}
            getCalculatedTrigram={(l) => explicitCalculatedTrigrams[l] || ""}
            selectedTrigrams={manualTrigrams}
            onSelectedChange={(l, v) =>
              setManualTrigrams((prev) => ({ ...prev, [l]: v }))
            }
            tuanBranches={tuanBranches}
            trietBranches={trietBranches}
          />
        ),
      },
    ],
    [
      {
        labels: ["Sửu", "Thìn"],
        trigram: [true, false, false],
        content: (
          <CellContent
            rows={[{ label: "Sửu" }, { label: "Thìn" }]}
            originalTrigram={[true, false, false]}
            getPalace={getPalaceForBranch}
            onPalaceChange={handlePalaceChange}
            onShowMedical={setMedicalInfo}
            getCalculatedTrigram={(l) => explicitCalculatedTrigrams[l] || ""}
            selectedTrigrams={manualTrigrams}
            onSelectedChange={(l, v) =>
              setManualTrigrams((prev) => ({ ...prev, [l]: v }))
            }
            tuanBranches={tuanBranches}
            trietBranches={trietBranches}
          />
        ),
      },
      {
        labels: ["Mão", "Dần"],
        trigram: [true, true, false],
        content: (
          <CellContent
            rows={[{ label: "Mão" }, { label: "Dần" }]}
            originalTrigram={[true, true, false]}
            getPalace={getPalaceForBranch}
            onPalaceChange={handlePalaceChange}
            onShowMedical={setMedicalInfo}
            getCalculatedTrigram={(l) => explicitCalculatedTrigrams[l] || ""}
            selectedTrigrams={manualTrigrams}
            onSelectedChange={(l, v) =>
              setManualTrigrams((prev) => ({ ...prev, [l]: v }))
            }
            tuanBranches={tuanBranches}
            trietBranches={trietBranches}
          />
        ),
      },
    ],
    [
      {
        labels: ["Hợi", "Tý"],
        trigram: [false, true, false],
        content: (
          <CellContent
            rows={[{ label: "Hợi" }, { label: "Tý" }]}
            originalTrigram={[false, true, false]}
            getPalace={getPalaceForBranch}
            onPalaceChange={handlePalaceChange}
            onShowMedical={setMedicalInfo}
            getCalculatedTrigram={(l) => explicitCalculatedTrigrams[l] || ""}
            selectedTrigrams={manualTrigrams}
            onSelectedChange={(l, v) =>
              setManualTrigrams((prev) => ({ ...prev, [l]: v }))
            }
            tuanBranches={tuanBranches}
            trietBranches={trietBranches}
          />
        ),
      },
      {
        labels: ["Mùi", "Tuất"],
        trigram: [true, false, true],
        content: (
          <CellContent
            rows={[{ label: "Mùi" }, { label: "Tuất" }]}
            originalTrigram={[true, false, true]}
            getPalace={getPalaceForBranch}
            onPalaceChange={handlePalaceChange}
            onShowMedical={setMedicalInfo}
            getCalculatedTrigram={(l) => explicitCalculatedTrigrams[l] || ""}
            selectedTrigrams={manualTrigrams}
            onSelectedChange={(l, v) =>
              setManualTrigrams((prev) => ({ ...prev, [l]: v }))
            }
            tuanBranches={tuanBranches}
            trietBranches={trietBranches}
          />
        ),
      },
    ],
    [
      {
        labels: ["Năm - Thủy", "Tháng - Kim"],
        trigram: [true, true, true],
        content: (
          <CellContent
            rows={[{ label: "Năm - Thủy" }, { label: "Tháng - Kim" }]}
            originalTrigram={[true, true, true]}
            getPalace={getPalaceForBranch}
            onPalaceChange={handlePalaceChange}
            onShowMedical={setMedicalInfo}
            getCalculatedTrigram={(l) => explicitCalculatedTrigrams[l] || ""}
            selectedTrigrams={manualTrigrams}
            onSelectedChange={(l, v) =>
              setManualTrigrams((prev) => ({ ...prev, [l]: v }))
            }
            tuanBranches={tuanBranches}
            trietBranches={trietBranches}
          />
        ),
      },
      {
        labels: ["Giờ - Mộc", "Ngày - Hỏa"],
        trigram: [false, false, false],
        content: (
          <CellContent
            rows={[{ label: "Giờ - Mộc" }, { label: "Ngày - Hỏa" }]}
            originalTrigram={[false, false, false]}
            getPalace={getPalaceForBranch}
            onPalaceChange={handlePalaceChange}
            onShowMedical={setMedicalInfo}
            getCalculatedTrigram={(l) => explicitCalculatedTrigrams[l] || ""}
            selectedTrigrams={manualTrigrams}
            onSelectedChange={(l, v) =>
              setManualTrigrams((prev) => ({ ...prev, [l]: v }))
            }
            tuanBranches={tuanBranches}
            trietBranches={trietBranches}
          />
        ),
      },
    ],
  ];

  const badPulses = useMemo(() => {
    const list: {
      label: string;
      organ: string;
      batSan: string;

      theHexName: string;
      theTopTrigramVars: boolean[];
      theBottomTrigramVars: boolean[];
      theCureHexName: string;
      theCureTopTrigramVars: boolean[];
      theCureBottomTrigramVars: boolean[];
      theCureNum: number;

      dungHexName: string;
      dungTopTrigramVars: boolean[];
      dungBottomTrigramVars: boolean[];
      dungCureHexName: string;
      dungCureTopTrigramVars: boolean[];
      dungCureBottomTrigramVars: boolean[];
      dungCureNum: number;

      tableName: string;
    }[] = [];
    const labelsToTrigram: Record<string, boolean[]> = {
      "Tỵ": [false, false, true], "Ngọ": [false, false, true],
      "Dậu": [false, true, true], "Thân": [false, true, true],
      "Sửu": [true, false, false], "Thìn": [true, false, false],
      "Mão": [true, true, false], "Dần": [true, true, false],
      "Hợi": [false, true, false], "Tý": [false, true, false],
      "Mùi": [true, false, true], "Tuất": [true, false, true],
      "Năm - Thủy": [true, true, true], "Tháng - Kim": [true, true, true],
      "Giờ - Mộc": [false, false, false], "Ngày - Hỏa": [false, false, false],
    };

    const topLabels = ["Tỵ", "Dậu", "Sửu", "Mão", "Hợi", "Mùi", "Năm - Thủy", "Giờ - Mộc"];
    const trigramKeys = ["Càn", "Đoài", "Ly", "Chấn", "Tốn", "Khảm", "Cấn", "Khôn"];
    const getBotIdx = (tName: string) => trigramKeys.indexOf(tName);
    const getTopIdx = (arr: boolean[]) => Object.values(TRIGRAM_VALUES).findIndex(v => v.every((val, i) => val === arr[i]));

    const getTrigramName = (vars: boolean[]) => {
      return trigramKeys.find(k => TRIGRAM_VALUES[k].every((v, i) => v === vars[i])) || "";
    };

    const getCure = (topVars: boolean[], botVars: boolean[], tableName: string, batSan: string) => {
      let cureTop: boolean[] = [];
      let cureBot: boolean[] = [];
      
      const topName = getTrigramName(topVars);
      const botName = getTrigramName(botVars);
      const key = `${topName}/${botName}`;
      const revKey = `${botName}/${topName}`;
      
      const useBatSanCure = tableName === "Tam Bát San" || (tableName === "Tam Lữ Tài" && ["LS", "TM"].includes(batSan));

      if (useBatSanCure) {
        const TAM_BAT_SAN_CURE: Record<string, string> = {
          "Càn/Ly": "Cấn/Chấn",
          "Càn/Chấn": "Cấn/Khảm",
          "Càn/Tốn": "Ly/Khảm",
          "Càn/Khảm": "Cấn/Càn",
          "Đoài/Ly": "Đoài/Khôn",
          "Đoài/Chấn": "Khảm/Chấn",
          "Đoài/Tốn": "Khôn/Ly",
          "Đoài/Khảm": "Ly/Chấn",
          "Cấn/Ly": "Ly/Tốn",
          "Cấn/Chấn": "Ly/Đoài",
          "Cấn/Tốn": "Ly/Khảm",
          "Cấn/Khảm": "Tốn/Càn",
          "Khôn/Ly": "Càn/Chấn",
          "Khôn/Chấn": "Càn/Khảm",
          "Khôn/Tốn": "Đoài/Khảm",
          "Khôn/Khảm": "Ly/Tốn",
        };
        
        if (TAM_BAT_SAN_CURE[key]) {
          const [cTop, cBot] = TAM_BAT_SAN_CURE[key].split('/');
          cureTop = TRIGRAM_VALUES[cTop];
          cureBot = TRIGRAM_VALUES[cBot];
        } else if (TAM_BAT_SAN_CURE[revKey]) {
          const [cTop, cBot] = TAM_BAT_SAN_CURE[revKey].split('/');
          cureTop = TRIGRAM_VALUES[cBot];
          cureBot = TRIGRAM_VALUES[cTop];
        } else {
          cureTop = topVars.map(v => !v);
          cureBot = botVars.map(v => !v);
        }
      } else {
        const TAM_LU_TAI_CURE: Record<string, string> = {
          "Càn/Khôn": "Khảm/Tốn",
          "Càn/Tốn": "Khôn/Khảm",
          "Đoài/Cấn": "Khảm/Tốn",
          "Đoài/Khảm": "Khôn/Chấn",
          "Ly/Khảm": "Tốn/Càn",
          "Ly/Cấn": "Khảm/Đoài",
          "Chấn/Tốn": "Ly/Đoài",
          "Chấn/Khôn": "Khảm/Càn",
          "Tốn/Chấn": "Đoài/Ly",
          "Tốn/Càn": "Khảm/Khôn",
          "Khảm/Ly": "Càn/Tốn",
          "Khảm/Đoài": "Chấn/Khôn",
          "Cấn/Đoài": "Tốn/Khảm",
          "Cấn/Ly": "Đoài/Khảm",
          "Khôn/Càn": "Tốn/Khảm",
          "Khôn/Chấn": "Càn/Khảm",
        };
        
        if (TAM_LU_TAI_CURE[key]) {
          const [cTop, cBot] = TAM_LU_TAI_CURE[key].split('/');
          cureTop = TRIGRAM_VALUES[cTop];
          cureBot = TRIGRAM_VALUES[cBot];
        } else if (TAM_LU_TAI_CURE[revKey]) {
          const [cTop, cBot] = TAM_LU_TAI_CURE[revKey].split('/');
          cureTop = TRIGRAM_VALUES[cBot];
          cureBot = TRIGRAM_VALUES[cTop];
        } else {
          cureTop = topVars.map(v => !v);
          cureBot = botVars.map(v => !v);
        }
      }

      const cureThIndex = Object.values(TRIGRAM_VALUES).findIndex(v => v.every((val, i) => val === cureTop[i]));
      const cureHaIndex = Object.values(TRIGRAM_VALUES).findIndex(v => v.every((val, i) => val === cureBot[i]));

      let cureHex = "";
      const cureHexMeanObj = HEXAGRAM_MEANINGS[`${cureThIndex},${cureHaIndex}`];
      if (cureHexMeanObj) {
         cureHex = cureHexMeanObj.split(":")[0];
      }

      const cureNum = (cureTop[0] ? 0 : 1) + (cureTop[1] ? 0 : 2) + (cureTop[2] ? 0 : 4) +
                      (cureBot[0] ? 0 : 8) + (cureBot[1] ? 0 : 16) + (cureBot[2] ? 0 : 32);

      return { cureTop, cureBot, cureHex, cureNum };
    };

    Object.entries(labelsToTrigram).forEach(([label, originalTrigram]) => {
       const calcData = explicitCalculatedTrigrams[label];
       const activeTrigram = manualTrigrams[label] || calcData?.value || "";
       const batSan = calculateBatSan(originalTrigram, activeTrigram, label);
       if (["LS", "NQ", "TM", "HH"].includes(batSan)) {
         let theHexName = "";
         let theTopTrigramVars: boolean[] = [];
         let theBottomTrigramVars: boolean[] = [];
         
         let dungHexName = "";
         let dungTopTrigramVars: boolean[] = [];
         let dungBottomTrigramVars: boolean[] = [];
         
         const isYinProvider = ["Sửu", "Mão", "Tỵ", "Mùi", "Dậu", "Hợi", "Năm - Thủy", "Giờ - Mộc"].includes(label);
         const tableName = isYinProvider ? "Tam Bát San" : "Tam Lữ Tài";

         const origIdx = getTopIdx(originalTrigram);
         const activeIdx = getBotIdx(activeTrigram);
         if (origIdx !== -1 && activeIdx !== -1) {
           const isTop = topLabels.includes(label);
           
           const thIndex = isTop ? origIdx : activeIdx;
           const haIndex = isTop ? activeIdx : origIdx;
           
           theTopTrigramVars = Object.values(TRIGRAM_VALUES)[thIndex];
           theBottomTrigramVars = Object.values(TRIGRAM_VALUES)[haIndex];

           const hexMeanObj = HEXAGRAM_MEANINGS[`${thIndex},${haIndex}`];
           if (hexMeanObj) {
              theHexName = hexMeanObj.split(":")[0];
           }

           const dungThIndex = isTop ? activeIdx : origIdx;
           const dungHaIndex = isTop ? origIdx : activeIdx;
           
           dungTopTrigramVars = Object.values(TRIGRAM_VALUES)[dungThIndex];
           dungBottomTrigramVars = Object.values(TRIGRAM_VALUES)[dungHaIndex];

           const dungHexMeanObj = HEXAGRAM_MEANINGS[`${dungThIndex},${dungHaIndex}`];
           if (dungHexMeanObj) {
              dungHexName = dungHexMeanObj.split(":")[0];
           }
         }
         
         const theCure = getCure(theTopTrigramVars, theBottomTrigramVars, tableName, batSan);
         const dungCure = getCure(dungTopTrigramVars, dungBottomTrigramVars, tableName, batSan);
         
         list.push({ 
             label, organ: ORGAN_MAPPING[label] || "", batSan, tableName,
             theHexName, theTopTrigramVars, theBottomTrigramVars, 
             theCureHexName: theCure.cureHex, theCureTopTrigramVars: theCure.cureTop, theCureBottomTrigramVars: theCure.cureBot, theCureNum: theCure.cureNum,
             dungHexName, dungTopTrigramVars, dungBottomTrigramVars,
             dungCureHexName: dungCure.cureHex, dungCureTopTrigramVars: dungCure.cureTop, dungCureBottomTrigramVars: dungCure.cureBot, dungCureNum: dungCure.cureNum
         });
       }
    });
    return list;
  }, [explicitCalculatedTrigrams, manualTrigrams]);

  return (
    <>
    <div className="w-full py-4 sm:py-6 md:py-8" ref={exportRef}>
      <div className="max-w-7xl mx-auto flex flex-col gap-4 sm:gap-6 md:gap-8">
        {/* Profile Info Section */}
        <div className="bg-white p-3 sm:p-4 md:p-5 rounded-xl md:rounded-2xl border border-slate-200/80 shadow-[0_2px_10px_rgba(0,0,0,0.04)] w-full max-w-3xl mx-auto flex flex-col gap-2 sm:gap-4 relative">
          <button
            onClick={handleExport}
            className="absolute top-4 right-4 p-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl shadow-lg hover:from-blue-700 hover:to-blue-800 transition-all flex items-center gap-2 font-bold text-sm"
          >
            <Download className="w-4 h-4" />
            PDF
          </button>
          <div className="flex items-center gap-3 border-b border-slate-100 pb-2">
            <div className="p-2 bg-gradient-to-tr from-amber-100 to-orange-50 rounded-xl">
              <Calendar className="w-5 h-5 text-amber-600" />
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
              Thông tin thân chủ
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-2">
            <div className="flex gap-2">
              <div className="flex-1 flex flex-col gap-1">
                <label className="text-sm font-bold text-slate-700">
                  Họ và tên
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nhập họ tên..."
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 bg-slate-50 transition-all font-medium text-slate-800"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-700">
                Thời gian (Âm lịch sẽ tự động tính)
              </span>
              {isAutoUpdate !== undefined && (
                <button
                  onClick={() => onAutoUpdateChange(!isAutoUpdate)}
                  className={`text-xs font-bold px-2.5 py-1 rounded-full text-center leading-tight transition-all ${
                    isAutoUpdate
                      ? "bg-amber-100 text-amber-700"
                      : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                  }`}
                >
                  {isAutoUpdate ? "Tự động giờ h.tại" : "Đang nhập thủ công"}
                </button>
              )}
            </div>

            <div className="w-full pt-1">
              <div className="w-full">
                <div className="grid grid-cols-[50px_1fr_1fr_1fr_1.8fr] gap-1 sm:gap-1.5 items-stretch bg-slate-100/65 p-1 sm:p-1.5 rounded-xl border border-slate-200/85 shadow-[0_8px_20px_-4px_rgba(15,23,42,0.06),_inset_0_1px_0_0_rgba(255,255,255,0.8)] backdrop-blur-sm">
                  {/* Headers */}
                  <div className="rounded-none flex items-center justify-center bg-[#eadbc8]/10 border border-[#d8c3ab]/30 text-[9px] sm:text-[10px] tracking-wider uppercase font-black text-slate-400 py-1">
                    Trụ
                  </div>
                  <div className="bg-[#eadbc8] text-[#503a21] text-[9px] sm:text-xs uppercase tracking-widest py-1 sm:py-1.5 text-center font-black rounded-none border border-[#d8c3ab] shadow-sm flex items-center justify-center">
                    Dương
                  </div>
                  <div className="bg-[#eadbc8] text-[#503a21] text-[9px] sm:text-xs uppercase tracking-widest py-1 sm:py-1.5 text-center font-black rounded-none border border-[#d8c3ab] shadow-sm flex items-center justify-center">
                    Âm
                  </div>
                  <div
                    className="bg-[#eadbc8] text-[#503a21] text-[9px] sm:text-xs uppercase tracking-widest py-1 sm:py-1.5 text-center font-black rounded-none border border-[#d8c3ab] shadow-sm flex items-center justify-center cursor-help"
                    title="Số dư sau khi chia 8 theo Tiên Thiên Bát Quái: 1 Càn, 2 Đoài, 3 Ly, 4 Chấn, 5 Tốn, 6 Khảm, 7 Cấn, 8 Khôn (Số dư 0 là 8)"
                  >
                    Số dư
                  </div>
                  <div className="bg-[#eadbc8] text-[#503a21] text-[9px] sm:text-xs uppercase tracking-widest py-1 sm:py-1.5 text-center font-black rounded-none border border-[#d8c3ab] shadow-sm flex items-center justify-center">
                    Can Chi
                  </div>

                  {/* Năm */}
                  <div className="bg-gradient-to-br from-[#eadbc8] to-[#e1cdb4] text-[#503a21] border border-[#d8c3ab] text-[9px] sm:text-[10px] font-black uppercase tracking-widest py-1 text-center flex flex-col items-center justify-center rounded-none shadow-sm">
                    Năm
                  </div>
                  <div className="p-0.5 sm:p-1 rounded-lg border border-slate-200/70 bg-white flex items-center justify-center shadow-sm hover:border-amber-400/50 transition-all focus-within:border-amber-500/80 focus-within:ring-2 focus-within:ring-amber-500/10">
                    <input
                      type="number"
                      name="year"
                      value={date?.year || ""}
                      onChange={onChange}
                      className="bg-transparent text-slate-900 text-xs sm:text-sm py-0.5 font-mono font-extrabold focus:outline-none w-full text-center"
                    />
                  </div>
                  <div className="text-xs sm:text-sm text-slate-700 font-mono font-extrabold text-center p-0.5 sm:p-1 rounded-lg border border-slate-200/70 bg-gradient-to-b from-white to-slate-50/50 flex items-center justify-center shadow-sm">
                    {date?.year ? lunarInfo?.lunarYear || date.year : "--"}
                  </div>
                  <div className="text-center p-0.5 sm:p-1 rounded-lg border border-slate-200/70 bg-white flex items-center justify-center shadow-sm">
                    {renderRemainderBadge(
                      date?.year
                        ? lunarInfo?.lunarYear || date.year
                        : undefined,
                    )}
                  </div>
                  <div className="p-1 sm:p-1.5 rounded-lg border border-slate-200/70 bg-gradient-to-br from-white to-slate-50/50 flex flex-col items-center justify-center shadow-sm gap-0.5 min-h-[38px]">
                    <div className="text-xs sm:text-sm font-extrabold text-center tracking-tight leading-none">
                      {date?.year
                        ? lunarInfo?.lunarYearName
                          ? renderColoredCanChi(lunarInfo?.lunarYearName)
                          : "--"
                        : "--"}
                    </div>
                    {date?.year && (
                      <div className="flex flex-wrap gap-0.5 mt-0.5 justify-center w-full">
                        <span className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded bg-rose-50 border border-rose-100/80 text-[8px] sm:text-[9px] font-bold text-rose-700 shadow-sm leading-none whitespace-nowrap">
                          <span>Tuần:</span>
                          <span className="font-extrabold text-slate-800">{tuan || "--"}</span>
                        </span>
                        <span className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded bg-indigo-50 border border-indigo-100/80 text-[8px] sm:text-[9px] font-bold text-indigo-700 shadow-sm leading-none whitespace-nowrap">
                          <span>Triệt:</span>
                          <span className="font-extrabold text-slate-800">{triet || "--"}</span>
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Tháng */}
                  <div className="bg-gradient-to-br from-[#eadbc8] to-[#e1cdb4] text-[#503a21] border border-[#d8c3ab] text-[9px] sm:text-[10px] font-black uppercase tracking-widest py-1 text-center flex flex-col items-center justify-center rounded-none shadow-sm">
                    Tháng
                  </div>
                  <div className="p-0.5 sm:p-1 rounded-lg border border-slate-200/70 bg-white flex items-center justify-center shadow-sm hover:border-amber-400/50 transition-all focus-within:border-amber-500/80 focus-within:ring-2 focus-within:ring-amber-500/10">
                    <input
                      type="number"
                      name="month"
                      min="1"
                      max="12"
                      value={date?.month || ""}
                      onChange={onChange}
                      className="bg-transparent text-slate-900 text-xs sm:text-sm py-0.5 font-mono font-extrabold focus:outline-none w-full text-center"
                    />
                  </div>
                  <div className="text-xs sm:text-sm text-slate-700 font-mono font-extrabold text-center p-0.5 sm:p-1 rounded-lg border border-slate-200/70 bg-gradient-to-b from-white to-slate-50/50 flex items-center justify-center shadow-sm">
                    {date?.month ? lunarInfo?.lunarMonth || "--" : "--"}
                  </div>
                  <div className="text-center p-0.5 sm:p-1 rounded-lg border border-slate-200/70 bg-white flex items-center justify-center shadow-sm">
                    {renderRemainderBadge(
                      date?.month ? lunarInfo?.lunarMonth : undefined,
                    )}
                  </div>
                  <div className="p-1 sm:p-1.5 rounded-lg border border-slate-200/70 bg-gradient-to-br from-white to-slate-50/50 flex items-center justify-center shadow-sm min-h-[38px]">
                    <div className="text-xs sm:text-sm font-extrabold text-center tracking-tight leading-tight">
                      {date?.month
                        ? lunarInfo?.lunarMonthName
                          ? renderColoredCanChi(lunarInfo?.lunarMonthName)
                          : "--"
                        : "--"}
                    </div>
                  </div>

                  {/* Ngày */}
                  <div className="bg-gradient-to-br from-[#eadbc8] to-[#e1cdb4] text-[#503a21] border border-[#d8c3ab] text-[9px] sm:text-[10px] font-black uppercase tracking-widest py-1 text-center flex flex-col items-center justify-center rounded-none shadow-sm">
                    Ngày
                  </div>
                  <div className="p-0.5 sm:p-1 rounded-lg border border-slate-200/70 bg-white flex items-center justify-center shadow-sm hover:border-amber-400/50 transition-all focus-within:border-amber-500/80 focus-within:ring-2 focus-within:ring-amber-500/10">
                    <input
                      type="number"
                      name="day"
                      min="1"
                      max="31"
                      value={date?.day || ""}
                      onChange={onChange}
                      className="bg-transparent text-slate-900 text-xs sm:text-sm py-0.5 font-mono font-extrabold focus:outline-none w-full text-center"
                    />
                  </div>
                  <div className="text-xs sm:text-sm text-slate-700 font-mono font-extrabold text-center p-0.5 sm:p-1 rounded-lg border border-slate-200/70 bg-gradient-to-b from-white to-slate-50/50 flex items-center justify-center shadow-sm">
                    {date?.day ? lunarInfo?.lunarDay || "--" : "--"}
                  </div>
                  <div className="text-center p-0.5 sm:p-1 rounded-lg border border-slate-200/70 bg-white flex items-center justify-center shadow-sm">
                    {renderRemainderBadge(date?.day ? lunarInfo?.lunarDay : undefined)}
                  </div>
                  <div className="p-1 sm:p-1.5 rounded-lg border border-slate-200/70 bg-gradient-to-br from-white to-slate-50/50 flex items-center justify-center shadow-sm min-h-[38px]">
                    <div className="text-xs sm:text-sm font-extrabold text-center tracking-tight leading-tight">
                      {date?.day
                        ? lunarInfo?.lunarDayName
                          ? renderColoredCanChi(lunarInfo?.lunarDayName)
                          : "--"
                        : "--"}
                    </div>
                  </div>

                  {/* Giờ */}
                  <div className="bg-gradient-to-br from-[#eadbc8] to-[#e1cdb4] text-[#503a21] border border-[#d8c3ab] text-[9px] sm:text-[10px] font-black uppercase tracking-widest py-1 text-center flex flex-col items-center justify-center rounded-none shadow-sm">
                    Giờ
                  </div>
                  <div className="p-0.5 sm:p-1 rounded-lg border border-slate-200/70 bg-white flex items-center justify-center shadow-sm hover:border-amber-400/50 transition-all focus-within:border-amber-500/80 focus-within:ring-2 focus-within:ring-amber-500/10">
                    <input
                      type="number"
                      name="hour"
                      min="0"
                      max="23"
                      value={date?.hour ?? ""}
                      onChange={onChange}
                      className="bg-transparent text-slate-900 text-xs sm:text-sm py-0.5 font-mono font-extrabold focus:outline-none w-full text-center"
                    />
                  </div>
                  <div className="text-xs sm:text-sm text-slate-700 font-mono font-extrabold text-center p-0.5 sm:p-1 rounded-lg border border-slate-200/70 bg-gradient-to-b from-white to-slate-50/50 flex items-center justify-center shadow-sm">
                    {date?.hour !== "" && date?.hour !== undefined
                      ? lunarInfo?.lunarHourIndex || "--"
                      : "--"}
                  </div>
                  <div className="text-center p-0.5 sm:p-1 rounded-lg border border-slate-200/70 bg-white flex items-center justify-center shadow-sm">
                    {renderRemainderBadge(
                      date?.hour !== "" && date?.hour !== undefined
                        ? lunarInfo?.lunarHourIndex
                        : undefined,
                    )}
                  </div>
                  <div className="p-1 sm:p-1.5 rounded-lg border border-slate-200/70 bg-gradient-to-br from-white to-slate-50/50 flex items-center justify-center shadow-sm min-h-[38px]">
                    <div className="text-xs sm:text-sm font-extrabold text-center tracking-tight leading-tight">
                      {date?.hour !== "" && date?.hour !== undefined
                        ? lunarInfo?.lunarHourName
                          ? renderColoredCanChi(lunarInfo?.lunarHourName)
                          : "--"
                        : "--"}
                    </div>
                  </div>
                </div>



                {/* Interactive 12-line hexagram widget added here (vị trí khoanh đỏ) */}
                {(() => {
                  const TIEN_THIEN = ["Càn", "Đoài", "Ly", "Chấn", "Tốn", "Khảm", "Cấn", "Khôn"];
                  const LIEN_SON_BAT_SAN = ["PV", "SK", "NQ", "PĐ", "LS", "HH", "TY", "TM"];
                  const TRI_VAL_TO_NAME: Record<number, string> = {
                    7: "Càn", 3: "Đoài", 5: "Ly", 1: "Chấn", 6: "Tốn", 2: "Khảm", 4: "Cấn", 0: "Khôn"
                  };
                  const TRI_NAME_TO_VAL: Record<string, number> = {
                    "Càn": 7, "Đoài": 3, "Ly": 5, "Chấn": 1, "Tốn": 6, "Khảm": 2, "Cấn": 4, "Khôn": 0
                  };
                  const XOR_TO_BAT_SAN: Record<number, string> = {
                    0: "PV", 4: "SK", 2: "TM", 6: "NQ", 1: "HH", 5: "LS", 3: "TY", 7: "PĐ"
                  };
                  const BAT_SAN_FULL: Record<string, { name: string; type: "cat" | "hung" }> = {
                    "SK": { name: "Sinh Khí (Đại Cát)", type: "cat" },
                    "TY": { name: "Thiên Y (Trung Cát)", type: "cat" },
                    "PĐ": { name: "Phúc Đức (Thứ Cát)", type: "cat" },
                    "PV": { name: "Phục Vị (Tiểu Cát)", type: "cat" },
                    "TM": { name: "Tuyệt Mạng (Đại Hung)", type: "hung" },
                    "NQ": { name: "Ngũ Quỷ (Đại Hung)", type: "hung" },
                    "LS": { name: "Lục Sát (Thứ Hung)", type: "hung" },
                    "HH": { name: "Họa Hại (Tiểu Hung)", type: "hung" }
                  };
                  const PALACE_NAMES = ["Khôn", "Chấn", "Khảm", "Đoài", "Cấn", "Ly", "Tốn", "Càn"];

                  const getLienSonDich2Ho = (
                    redFam: string,
                    mutantUpper: string,
                    mutantLower: string
                  ): { labelUpper: string; labelLower: string; baseBatSan: string } => {
                    if (!redFam || !mutantUpper || !mutantLower) {
                      return { labelUpper: "", labelLower: "", baseBatSan: "" };
                    }

                    // 1. Xác định Bát San của 2 họ quẻ biến (Thượng ^ Hạ, ví dụ Trạch Sơn Hàm: Đoài ^ Cấn = 3 ^ 4 = 7 -> PĐ)
                    const valUpper = TRI_NAME_TO_VAL[mutantUpper] ?? 0;
                    const valLower = TRI_NAME_TO_VAL[mutantLower] ?? 0;
                    const changedXor = valUpper ^ valLower;
                    const baseBatSan = XOR_TO_BAT_SAN[changedXor] || "PV";

                    // 2. Khởi từ họ quẻ chính màu đỏ theo chiều "phục sinh ngũ phúc sát hại thiên mạng"
                    const startTriIdx = TIEN_THIEN.indexOf(redFam);
                    const startBsIdx = LIEN_SON_BAT_SAN.indexOf(baseBatSan);

                    if (startTriIdx === -1 || startBsIdx === -1) {
                      return { labelUpper: "", labelLower: "", baseBatSan };
                    }

                    // 3. Chạy theo Tiên Thiên tới họ thượng quẻ biến
                    const targetUpperIdx = TIEN_THIEN.indexOf(mutantUpper);
                    let labelUpper = "";
                    if (targetUpperIdx !== -1) {
                      const distUpper = (targetUpperIdx - startTriIdx + 8) % 8;
                      labelUpper = LIEN_SON_BAT_SAN[(startBsIdx + distUpper) % 8];
                    }

                    // 4. Chạy theo Tiên Thiên tới họ hạ quẻ biến
                    const targetLowerIdx = TIEN_THIEN.indexOf(mutantLower);
                    let labelLower = "";
                    if (targetLowerIdx !== -1) {
                      const distLower = (targetLowerIdx - startTriIdx + 8) % 8;
                      labelLower = LIEN_SON_BAT_SAN[(startBsIdx + distLower) % 8];
                    }

                    return { labelUpper, labelLower, baseBatSan };
                  };

                  const getLienSonDichHao = (
                    lines12: number[],
                    originalIdx: number,
                    rootFam: string,
                    hex12Dong: boolean[]
                  ): { label: string; name: string; type: "cat" | "hung" } => {
                    if (!lines12 || lines12.length < 12) {
                      return { label: "", name: "", type: "cat" };
                    }

                    const isUpper = originalIdx >= 6;
                    const halfStart = isUpper ? 6 : 0;

                    // 6 hào của quẻ kép (thượng: 6..11, hạ: 0..5)
                    const halfIndices = [halfStart, halfStart + 1, halfStart + 2, halfStart + 3, halfStart + 4, halfStart + 5];
                    const botIndices = [halfStart, halfStart + 1, halfStart + 2];
                    const topIndices = [halfStart + 3, halfStart + 4, halfStart + 5];

                    const hasAnyDong = halfIndices.some(i => hex12Dong[i]);

                    // Khi có hào động trong quẻ kép này: các hào động sẽ đảo giá trị
                    // Khi chưa có hào nào động: tính giả định riêng cho hào đang xét nếu động
                    const mutatedHalfLines = halfIndices.map(i => {
                      if (hasAnyDong) {
                        return hex12Dong[i] ? (lines12[i] === 1 ? 0 : 1) : lines12[i];
                      } else {
                        return i === originalIdx ? (lines12[i] === 1 ? 0 : 1) : lines12[i];
                      }
                    });

                    const mutBotVal =
                      (mutatedHalfLines[2] === 1 ? 4 : 0) |
                      (mutatedHalfLines[1] === 1 ? 2 : 0) |
                      (mutatedHalfLines[0] === 1 ? 1 : 0);
                    const mutBotName = PALACE_NAMES[mutBotVal] || "";

                    const mutTopVal =
                      (mutatedHalfLines[5] === 1 ? 4 : 0) |
                      (mutatedHalfLines[4] === 1 ? 2 : 0) |
                      (mutatedHalfLines[3] === 1 ? 1 : 0);
                    const mutTopName = PALACE_NAMES[mutTopVal] || "";

                    // 1. Xác định Bát San của quẻ kép biến (Thượng ^ Hạ)
                    const changedXor = mutTopVal ^ mutBotVal;
                    const baseBatSan = XOR_TO_BAT_SAN[changedXor] || "PV";

                    // 2. Khởi từ họ quẻ gốc theo vòng Liên Sơn Dịch
                    const startTriIdx = TIEN_THIEN.indexOf(rootFam);
                    const startBsIdx = LIEN_SON_BAT_SAN.indexOf(baseBatSan);

                    // 3. Quái biến ứng với vị trí hào này:
                    // Nếu hào thuộc quẻ thượng -> target là mutTopName
                    // Nếu hào thuộc quẻ hạ -> target là mutBotName
                    const isThisTop = topIndices.includes(originalIdx);
                    const targetTriName = isThisTop ? mutTopName : mutBotName;
                    const targetTriIdx = TIEN_THIEN.indexOf(targetTriName);

                    let label = baseBatSan;
                    if (startTriIdx !== -1 && startBsIdx !== -1 && targetTriIdx !== -1) {
                      const dist = (targetTriIdx - startTriIdx + 8) % 8;
                      label = LIEN_SON_BAT_SAN[(startBsIdx + dist) % 8];
                    }

                    const info = BAT_SAN_FULL[label] || { name: label, type: "cat" };
                    return { label, name: info.name, type: info.type };
                  };

                  const getTrigramDetailsLocal = (sixLines: number[]) => {
                    const botTri = (sixLines[2] === 1 ? 4 : 0) | (sixLines[1] === 1 ? 2 : 0) | (sixLines[0] === 1 ? 1 : 0);
                    const topTri = (sixLines[5] === 1 ? 4 : 0) | (sixLines[4] === 1 ? 2 : 0) | (sixLines[3] === 1 ? 1 : 0);
                    const xor = topTri ^ botTri;
                    let palaceTri = botTri;
                    
                    switch(xor) {
                      case 0: palaceTri = topTri; break;
                      case 1: palaceTri = topTri; break;
                      case 3: palaceTri = topTri; break;
                      case 7: palaceTri = topTri; break;
                      case 6: palaceTri = topTri ^ 1; break;
                      case 4: palaceTri = topTri ^ 3; break;
                      case 5: palaceTri = topTri ^ 2; break;
                      case 2: palaceTri = botTri; break;
                    }
                    return { botTri, topTri, palaceTri };
                  };

                  const sixLinesLower = [0, 1, 2, 3, 4, 5].map(idx => hex12Lines[idx]);
                  const sixLinesUpper = [6, 7, 8, 9, 10, 11].map(idx => hex12Lines[idx]);

                  // Determine middle family/palace (quẻ trung) based on upper and lower Trigram details
                  const infoLower = getTrigramDetailsLocal(sixLinesLower);
                  const infoUpper = getTrigramDetailsLocal(sixLinesUpper);
                  const pTriLower = infoLower.palaceTri;
                  const pTriUpper = infoUpper.palaceTri;
                  const upperFamName = PALACE_NAMES[pTriUpper] || "";
                  const lowerFamName = PALACE_NAMES[pTriLower] || "";

                  const xorMiddle = pTriUpper ^ pTriLower;
                  let pTriMiddle = pTriLower;
                  switch(xorMiddle) {
                    case 0: pTriMiddle = pTriUpper; break;
                    case 1: pTriMiddle = pTriUpper; break;
                    case 3: pTriMiddle = pTriUpper; break;
                    case 7: pTriMiddle = pTriUpper; break;
                    case 6: pTriMiddle = pTriUpper ^ 1; break;
                    case 4: pTriMiddle = pTriUpper ^ 3; break;
                    case 5: pTriMiddle = pTriUpper ^ 2; break;
                    case 2: pTriMiddle = pTriLower; break;
                  }
                  const middleFamName = PALACE_NAMES[pTriMiddle] || "";

                  // Determine mutant families for upper & lower
                  const sixLinesLowerMutant = [0, 1, 2, 3, 4, 5].map(idx => hex12LinesMutant[idx]);
                  const sixLinesUpperMutant = [6, 7, 8, 9, 10, 11].map(idx => hex12LinesMutant[idx]);
                  const infoLowerMutant = getTrigramDetailsLocal(sixLinesLowerMutant);
                  const infoUpperMutant = getTrigramDetailsLocal(sixLinesUpperMutant);
                  const upperFamNameMutant = PALACE_NAMES[infoUpperMutant.palaceTri] || "";
                  const lowerFamNameMutant = PALACE_NAMES[infoLowerMutant.palaceTri] || "";

                  const redFam = hex12Quas[1] || middleFamName;
                  const mutantUpper = hex12QuasMutant[2] || upperFamNameMutant;
                  const mutantLower = hex12QuasMutant[0] || lowerFamNameMutant;

                  const lienSonResult = getLienSonDich2Ho(redFam, mutantUpper, mutantLower);

                  const mainBranches = getHex12Branches(hex12Lines);
                  const mutantBranches = getHex12Branches(hex12LinesMutant);

                  const getTierInfo = (originalIdx: number) => {
                    if (originalIdx >= 0 && originalIdx <= 2) {
                      return {
                        tier: "Tháng",
                        rem: remThangVal,
                        quai: typeof remThangVal === "number" ? TIEN_THIEN_BAT_QUAI_REMAINDER[remThangVal] : "",
                      };
                    }
                    if (originalIdx >= 3 && originalIdx <= 5) {
                      return {
                        tier: "Ngày",
                        rem: remNgayVal,
                        quai: typeof remNgayVal === "number" ? TIEN_THIEN_BAT_QUAI_REMAINDER[remNgayVal] : "",
                      };
                    }
                    if (originalIdx >= 6 && originalIdx <= 8) {
                      return {
                        tier: "Năm",
                        rem: remNamVal,
                        quai: typeof remNamVal === "number" ? TIEN_THIEN_BAT_QUAI_REMAINDER[remNamVal] : "",
                      };
                    }
                    return {
                      tier: "Giờ",
                      rem: remGioVal,
                      quai: typeof remGioVal === "number" ? TIEN_THIEN_BAT_QUAI_REMAINDER[remGioVal] : "",
                    };
                  };

                  const renderQueChinhPart = (originalIdx: number) => {
                    const lineVal = hex12Lines[originalIdx];
                    const branchName = mainBranches[originalIdx] || "";
                    const palaceElement = PALACE_TO_ELEMENT[middleFamName] || "";
                    const branchElement = BRANCH_TO_ELEMENT[branchName] || "";
                    const lucThanVal = getLucThanLocal(palaceElement, branchElement);
                    const tierInfo = getTierInfo(originalIdx);

                    return (
                      <div key={originalIdx} className="h-5 w-[120px] shrink-0 flex items-center gap-0.5 px-0.5 justify-start">
                        {/* 1. Line Container (Main) - Displays main line, click directly to toggle "Động" status */}
                        <div className="w-[48px] shrink-0">
                          {lineVal === 1 ? (
                            <button
                              onClick={() => {
                                const nextDong = [...hex12Dong];
                                nextDong[originalIdx] = !nextDong[originalIdx];
                                setHex12Dong(nextDong);
                              }}
                              className={`w-full h-3 rounded-[2px] border transition-all flex items-center justify-center cursor-pointer relative shadow-xs ${
                                hex12Dong[originalIdx]
                                  ? "bg-red-600 border-red-700/30 hover:bg-red-500 shadow-[0_0_5px_rgba(220,38,38,0.35)]"
                                  : "bg-neutral-950 border-neutral-950/20 hover:bg-neutral-900"
                              }`}
                              title={`Hào ${originalIdx + 1} (${branchName}) [${tierInfo.tier}${tierInfo.quai ? ` - ${tierInfo.quai}` : ""}]: Dương. Click để bật/tắt ĐỘNG`}
                            >
                              <span className="absolute inset-0 bg-white/5 hover:bg-white/0 rounded-[2px]" />
                              {hex12Dong[originalIdx] && (
                                <span className="absolute w-1 h-1 rounded-full bg-white animate-pulse" />
                              )}
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                const nextDong = [...hex12Dong];
                                nextDong[originalIdx] = !nextDong[originalIdx];
                                setHex12Dong(nextDong);
                              }}
                              className="w-full h-3 bg-transparent border-none flex justify-between gap-0.5 items-stretch cursor-pointer relative focus:outline-none"
                              title={`Hào ${originalIdx + 1} (${branchName}) [${tierInfo.tier}${tierInfo.quai ? ` - ${tierInfo.quai}` : ""}]: Âm. Click để bật/tắt ĐỘNG`}
                            >
                              <div className={`w-[42%] rounded-[2px] border transition-colors ${
                                hex12Dong[originalIdx]
                                  ? "bg-red-600 border-red-700/30 hover:bg-red-500"
                                  : "bg-neutral-950 border-neutral-950/20 hover:bg-neutral-900"
                              }`} />
                              <div className="w-[16%] flex items-center justify-center">
                                {hex12Dong[originalIdx] && (
                                  <span className="text-[8px] font-black text-red-600 leading-none">✕</span>
                                )}
                              </div>
                              <div className={`w-[42%] rounded-[2px] border transition-colors ${
                                hex12Dong[originalIdx]
                                  ? "bg-red-600 border-red-700/30 hover:bg-red-500"
                                  : "bg-neutral-950 border-neutral-950/20 hover:bg-neutral-900"
                              }`} />
                            </button>
                          )}
                        </div>

                        {/* 2. Nút Âm Dương */}
                        <button
                          onClick={() => {
                            const next = [...hex12Lines];
                            next[originalIdx] = next[originalIdx] === 1 ? 0 : 1;
                            setHex12Lines(next);
                          }}
                          className={`w-[18px] h-[18px] flex items-center justify-center rounded-full hover:bg-neutral-100 active:scale-95 transition-all text-[9.5px] font-black cursor-pointer select-none border border-neutral-200/50 bg-white shadow-xs ${
                            lineVal === 1 ? "text-neutral-900" : "text-neutral-400"
                          }`}
                          title={`Hào ${originalIdx + 1} (${tierInfo.tier}): Nhấp để đổi thành ${lineVal === 1 ? "Âm" : "Dương"}`}
                        >
                          ☯
                        </button>

                        {/* 3. Earthly Branch Label (Đổi thành màu vàng nếu cặp nằm ngang bị Hình / Tử Tuyệt) */}
                        {(() => {
                          const { mutantBranch } = getHaoBienInfo(hex12Lines, originalIdx, middleFamName);
                          const isPairHinhTuyet = isHinhTuTuyet(branchName, mutantBranch);
                          return isPairHinhTuyet ? (
                            <span
                              className="w-[26px] h-5 rounded-[4px] bg-yellow-300 border border-yellow-500/90 text-yellow-950 font-black text-[10.5px] flex items-center justify-center shrink-0 shadow-2xs ring-1 ring-yellow-400/80 leading-none select-none transition-all"
                              title={`Cặp Hình / Tử Tuyệt: ${branchName} - ${mutantBranch} (màu vàng)`}
                            >
                              {branchName}
                            </span>
                          ) : (
                            <span className="text-[11px] font-black text-amber-900/90 leading-none select-none text-center w-[26px] shrink-0">
                              {branchName}
                            </span>
                          );
                        })()}

                        {/* 4. Lục Thân Label */}
                        <span
                          className="text-[10.5px] font-extrabold text-rose-700/95 leading-none select-none text-center w-[20px] shrink-0 hover:text-rose-600 transition-colors cursor-help"
                          title={LUC_THAN_FULL[lucThanVal] ? `${LUC_THAN_FULL[lucThanVal]} (${lucThanVal})` : ""}
                        >
                          {lucThanVal}
                        </span>
                      </div>
                    );
                  };

                  const DIA_CHI_12_HAO = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
                  const renderDiaChi12HaoPart = (originalIdx: number) => {
                    const chiName = DIA_CHI_12_HAO[originalIdx] || "";
                    const cungVal = customCungList[originalIdx] || "";
                    const isMenh = cungVal.trim().toLowerCase() === "mệnh" || cungVal.trim().toLowerCase() === "menh";

                    return (
                      <div
                        key={originalIdx}
                        className="h-5 w-[32px] shrink-0 flex items-center justify-center select-none"
                      >
                        <button
                          type="button"
                          onClick={() => an12CungFrom(originalIdx)}
                          className={`w-[28px] h-5 rounded-[4px] font-black text-[10.5px] flex items-center justify-center shrink-0 shadow-2xs leading-none select-none transition-all cursor-pointer active:scale-95 ${
                            isMenh
                              ? "bg-amber-800 border border-amber-950 text-white shadow-xs"
                              : "bg-amber-100/90 hover:bg-amber-200 border border-amber-300/80 hover:border-amber-400 text-amber-950 font-bold"
                          }`}
                          title={`Hào ${originalIdx + 1} (${chiName}): Chi cố định của 12 hào (từ dưới lên Tý → Hợi). Bấm để an 12 Cung (Mệnh) từ đây`}
                        >
                          {chiName}
                        </button>
                      </div>
                    );
                  };

                  const renderHaoBienPart = (originalIdx: number) => {
                    const { mutantBranch } = getHaoBienInfo(hex12Lines, originalIdx, middleFamName);
                    const branchName = mainBranches[originalIdx] || "";
                    const isPairHinhTuyet = isHinhTuTuyet(branchName, mutantBranch);
                    const cungVal = customCungList[originalIdx] || "";
                    const isMenh = cungVal.trim().toLowerCase() === "mệnh" || cungVal.trim().toLowerCase() === "menh";

                    return (
                      <div key={originalIdx} className="h-5 w-[76px] shrink-0 flex items-center justify-between gap-1">
                        {/* 1. Ô Địa Chi hào biến riêng biệt (Đổi thành màu vàng nếu cặp nằm ngang bị Hình / Tử Tuyệt) */}
                        <button
                          type="button"
                          onClick={() => an12CungFrom(originalIdx)}
                          className={`w-[28px] h-5 rounded-[4px] font-black text-[11px] flex items-center justify-center cursor-pointer shadow-2xs select-none transition-all active:scale-95 shrink-0 ${
                            isPairHinhTuyet
                              ? "border border-yellow-500/90 bg-yellow-300 hover:bg-yellow-400 text-yellow-950 ring-1 ring-yellow-400/80 shadow-xs"
                              : "border border-amber-200/80 bg-white hover:bg-amber-50 text-amber-900 font-bold"
                          }`}
                          title={
                            isPairHinhTuyet
                              ? `Cặp Hình / Tử Tuyệt: ${branchName} - ${mutantBranch} (màu vàng). Hào ${originalIdx + 1} (${branchName}) biến ra: ${mutantBranch}. Nhấp để an 12 Cung`
                              : `Hào ${originalIdx + 1} (${branchName}) biến ra: ${mutantBranch}. Nhấp để an 12 Cung (Mệnh, Phụ, Phúc...) từ hào này`
                          }
                        >
                          {mutantBranch}
                        </button>

                        {/* 2. Ô Cung (bấm vào ô nào thì Mệnh hiện ở đó và tự động an 12 Cung) */}
                        <button
                          type="button"
                          onClick={() => an12CungFrom(originalIdx)}
                          className={`w-[44px] h-5 text-[10px] font-black text-center rounded-[4px] px-0.5 transition-all select-none flex items-center justify-center shrink-0 cursor-pointer active:scale-95 ${
                            isMenh
                              ? "bg-amber-800 border border-amber-950 text-white shadow-xs"
                              : cungVal
                              ? "bg-white text-amber-950 border border-amber-300/85 hover:bg-amber-50 hover:border-amber-400"
                              : "bg-white/70 hover:bg-amber-100/60 text-amber-900/40 border border-dashed border-amber-300/70"
                          }`}
                          title={
                            isMenh
                              ? "Cung Mệnh (Bấm hào khác để chuyển Mệnh)"
                              : cungVal
                              ? `Cung ${cungVal} (Bấm để chuyển Mệnh vào đây)`
                              : "Bấm để đặt Mệnh vào đây và an 12 cung"
                          }
                        >
                          {cungVal}
                        </button>
                      </div>
                    );
                  };

                  const renderLienSonHaoPart = (originalIdx: number) => {
                    const rootFam = redFam;
                    const ls = getLienSonDichHao(hex12Lines, originalIdx, rootFam, hex12Dong);
                    const isDong = hex12Dong[originalIdx];
                    const isCat = ["SK", "PĐ", "PV", "TY"].includes(ls.label);

                    return (
                      <div
                        key={originalIdx}
                        className="h-5 w-[36px] shrink-0 flex items-center justify-center select-none"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            const nextDong = [...hex12Dong];
                            nextDong[originalIdx] = !nextDong[originalIdx];
                            setHex12Dong(nextDong);
                          }}
                          className={`w-[28px] h-5 rounded-[4px] flex items-center justify-center border text-[9.5px] font-black cursor-pointer transition-all active:scale-95 shadow-2xs ${
                            isDong
                              ? isCat
                                ? "bg-emerald-600 text-white border-emerald-700 shadow-[0_0_6px_rgba(5,150,105,0.4)] ring-1 ring-emerald-400/80 scale-105"
                                : "bg-rose-600 text-white border-rose-700 shadow-[0_0_6px_rgba(225,29,72,0.4)] ring-1 ring-rose-400/80 scale-105"
                              : isCat
                              ? "bg-emerald-50 text-emerald-800 border-emerald-300/80 hover:bg-emerald-100"
                              : "bg-rose-50 text-rose-800 border-rose-300/80 hover:bg-rose-100"
                          }`}
                          title={`Liên Sơn Dịch hào ${originalIdx + 1}: ${ls.name} (${ls.label}) - ${isCat ? "Cát" : "Hung"}${isDong ? " [HÀO ĐỘNG]" : ""}. Nhấp để bật/tắt Động`}
                        >
                          {ls.label}
                        </button>
                      </div>
                    );
                  };

                  const renderQueBienPart = (originalIdx: number) => {
                    const lineValMutant = hex12LinesMutant[originalIdx];
                    const branchNameMutant = mutantBranches[originalIdx] || "";
                    const palaceElement = PALACE_TO_ELEMENT[middleFamName] || "";
                    const branchElementMutant = BRANCH_TO_ELEMENT[branchNameMutant] || "";
                    const lucThanValMutant = getLucThanLocal(palaceElement, branchElementMutant);

                    return (
                      <div key={originalIdx} className="h-5 w-[96px] shrink-0 flex items-center gap-0.5 justify-start">
                        {/* 5. Line Container (Mutant) */}
                        <div className="w-[48px] shrink-0">
                          {lineValMutant === 1 ? (
                            <div
                              className="w-full h-3 bg-neutral-950 rounded-[2px] border border-neutral-950/20 flex items-center justify-center relative shadow-xs"
                              title={`Hào Biến ${originalIdx + 1} (${branchNameMutant}): Dương`}
                            >
                              <span className="absolute inset-0 bg-white/5 rounded-[2px]" />
                            </div>
                          ) : (
                            <div
                              className="w-full h-3 bg-transparent border-none flex justify-between gap-0.5 items-stretch relative"
                              title={`Hào Biến ${originalIdx + 1} (${branchNameMutant}): Âm`}
                            >
                              <div className="w-[42%] bg-neutral-950 rounded-[2px] border border-neutral-950/20" />
                              <div className="w-[16%]" />
                              <div className="w-[42%] bg-neutral-950 rounded-[2px] border border-neutral-950/20" />
                            </div>
                          )}
                        </div>

                        {/* 6. Mutant Earthly Branch Label */}
                        <span className="text-[11px] font-bold text-amber-900/70 leading-none select-none text-center w-[24px] shrink-0">
                          {branchNameMutant}
                        </span>

                        {/* 7. Mutant Lục Thân Label */}
                        <span
                          className="text-[10.5px] font-bold text-rose-700/75 select-none text-center w-[20px] shrink-0 hover:text-rose-600 transition-colors cursor-help"
                          title={LUC_THAN_FULL[lucThanValMutant] ? `${LUC_THAN_FULL[lucThanValMutant]} (${lucThanValMutant})` : ""}
                        >
                          {lucThanValMutant}
                        </span>
                      </div>
                    );
                  };

                  return (
                    <div className="mt-6 w-full max-w-[570px] mx-auto bg-amber-50/50 border border-amber-200/80 rounded-2xl pb-4 pt-4 px-2 sm:px-4 shadow-sm backdrop-blur-xs flex flex-col gap-2.5 overflow-x-auto">
                      <div className="w-fit mx-auto min-w-[520px] pl-2.5 pr-2 flex flex-col gap-2.5">
                        <div className="flex flex-col items-center gap-1.5 border-b border-amber-200/65 pb-2 text-center w-full">
                          <div className="flex items-center gap-2 flex-wrap justify-center">
                            <h3 className="text-[11px] font-black text-amber-900 tracking-tight uppercase leading-none">
                              Quẻ 12 Hào Bản Mạch (Chính & Biến)
                            </h3>
                            <span className="text-[8.5px] font-black px-2 py-0.5 rounded-full bg-amber-200/80 text-amber-900 border border-amber-300 shadow-2xs">
                              Tháng / Ngày / Năm / Giờ
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 justify-center flex-wrap">
                            <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 leading-none">
                              Chạm hào để Động / Tĩnh
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setHex12Lines(getComputed12Lines());
                                setHex12Dong(Array(12).fill(false));
                              }}
                              className="text-[8px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100/90 hover:bg-amber-200 text-amber-900 leading-none cursor-pointer border border-amber-300/60 transition-colors shadow-2xs"
                              title="Đặt lại 12 hào theo sắp xếp Tháng / Ngày / Năm / Giờ từ Tứ Trụ"
                            >
                              ↺ Đặt lại theo Tứ Trụ
                            </button>
                            {customCungList.some(v => v.trim() !== "") && (
                              <button
                                onClick={() => setCustomCungList(Array(12).fill(""))}
                                className="text-[8px] font-black px-1.5 py-0.5 rounded-full bg-red-50 hover:bg-red-100 text-red-600 leading-none cursor-pointer border border-red-200/50 transition-colors"
                                title="Xóa tất cả các cung đã nhập"
                              >
                                Xóa Cung
                              </button>
                            )}
                          </div>
                          {/* 4 Tiers Breakdown Badges */}
                          <div className="flex items-center justify-center gap-1 text-[8px] font-mono font-bold text-amber-900/80 mt-0.5 flex-wrap">
                            <span className="px-1.5 py-0.5 rounded bg-white/70 border border-amber-200/60 shadow-2xs">
                              H.1-3: Tháng (<strong>{typeof remThangVal === "number" ? TIEN_THIEN_BAT_QUAI_REMAINDER[remThangVal] : "--"}</strong>)
                            </span>
                            <span className="text-amber-400 font-normal">•</span>
                            <span className="px-1.5 py-0.5 rounded bg-white/70 border border-amber-200/60 shadow-2xs">
                              H.4-6: Ngày (<strong>{typeof remNgayVal === "number" ? TIEN_THIEN_BAT_QUAI_REMAINDER[remNgayVal] : "--"}</strong>)
                            </span>
                            <span className="text-amber-400 font-normal">•</span>
                            <span className="px-1.5 py-0.5 rounded bg-white/70 border border-amber-200/60 shadow-2xs">
                              H.7-9: Năm (<strong>{typeof remNamVal === "number" ? TIEN_THIEN_BAT_QUAI_REMAINDER[remNamVal] : "--"}</strong>)
                            </span>
                            <span className="text-amber-400 font-normal">•</span>
                            <span className="px-1.5 py-0.5 rounded bg-white/70 border border-amber-200/60 shadow-2xs">
                              H.10-12: Giờ (<strong>{typeof remGioVal === "number" ? TIEN_THIEN_BAT_QUAI_REMAINDER[remGioVal] : "--"}</strong>)
                            </span>
                          </div>
                        </div>

                        {/* Header for all columns - Exact matching widths and gaps */}
                        <div className="flex items-center gap-1.5 text-[9px] font-black tracking-wider text-amber-900/85 px-0.5 pb-1.5 border-b border-amber-200/50 select-none">
                          {/* Spacer matching Column 1 (Left - Họ quẻ chính) */}
                          <div className="w-[56px] shrink-0 text-center uppercase text-[7.5px] text-amber-900/50 font-bold tracking-tight">HỌ QUẺ</div>
                          
                          {/* Column 2: QUẺ CHÍNH */}
                          <div className="w-[120px] shrink-0 text-center uppercase font-black text-amber-950 tracking-wider">
                            QUẺ CHÍNH
                          </div>

                          {/* Column 3: HÀO BIẾN */}
                          <div className="w-[76px] shrink-0 text-center uppercase text-[8px] font-black tracking-tight leading-tight text-amber-950" title="Địa Chi và ô nhập 12 Cung (Mệnh, Phụ, Phúc...)">
                            HÀO BIẾN
                          </div>

                          {/* Cột 12 ĐỊA CHI (chuyển qua phải nằm sát cột an Mệnh) */}
                          <div className="w-[32px] shrink-0 text-center uppercase text-[7.5px] font-black tracking-tight leading-tight text-amber-950" title="12 Địa Chi cố định từ dưới lên: Hào 1 (Tý) → Hào 12 (Hợi)">
                            ĐỊA CHI
                          </div>

                          {/* New Column: LIÊN SƠN HÀO */}
                          <div className="w-[36px] shrink-0 text-center uppercase text-[7.5px] font-black tracking-tight leading-tight text-amber-950" title="Bát San Liên Sơn Dịch của từng hào">
                            LIÊN SƠN
                          </div>

                          {/* Column 4: QUẺ BIẾN */}
                          <div className="w-[96px] shrink-0 text-center uppercase font-black text-amber-950 tracking-wider">
                            QUẺ BIẾN
                          </div>

                          {/* Column 5: HỌ BIẾN & LIÊN SƠN */}
                          <div className="w-[56px] shrink-0 text-center uppercase text-[7.5px] text-amber-900/60 font-bold tracking-tight" title="Họ Biến và Bát San Liên Sơn Dịch">
                            HỌ BIẾN
                          </div>
                        </div>

                        {/* Unified layout: Left contains 3 boxes, Center contains 12 visual rows */}
                        <div className="relative flex gap-1.5 items-stretch min-h-[332px]">
                        {/* Column 1 (Left): 3 Boxes representing Upper, Middle, Lower Quẻ with exact alignments */}
                        <div className="w-[56px] shrink-0 flex flex-col gap-1.5 select-none relative z-30 items-center justify-center">
                          {/* Upper 6-line block: Height matches Sibling 1 (72px) + Gap (6px) + Sibling 2 (72px) = 150px */}
                          <div className="h-[150px] w-full flex items-center justify-center relative">
                            <QueInputBox
                              value={hex12Quas[2]}
                              onChange={(v) => {
                                const next = [...hex12Quas];
                                next[2] = v;
                                setHex12Quas(next);
                              }}
                            />
                          </div>

                          {/* Middle dot line parallel box: Height matches the Dot Divider (6px) */}
                          <div className="h-[6px] w-full flex items-center justify-center relative">
                            <div className="absolute top-1/2 -translate-y-1/2 z-40 focus-within:z-50 hover:z-50">
                              <QueInputBox
                                value={hex12Quas[1]}
                                onChange={(v) => {
                                  const next = [...hex12Quas];
                                  next[1] = v;
                                  setHex12Quas(next);
                                }}
                                isMiddle={true}
                              />
                            </div>
                          </div>

                          {/* Lower 6-line block: Height matches Sibling 4 (72px) + Gap (6px) + Sibling 5 (72px) = 150px */}
                          <div className="h-[150px] w-full flex items-center justify-center relative">
                            <QueInputBox
                              value={hex12Quas[0]}
                              onChange={(v) => {
                                const next = [...hex12Quas];
                                next[0] = v;
                                setHex12Quas(next);
                              }}
                            />
                          </div>
                        </div>

                        {/* Column 2: Quẻ Chính (120px) */}
                        <div className="w-[120px] shrink-0 flex flex-col gap-1.5 select-none">
                          {[11, 10, 9, 8, 7, 6].map(renderQueChinhPart)}
                          <div className="h-[6px] flex items-center justify-start px-0.5">
                            <div className="w-[48px] shrink-0 flex items-center justify-center">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-700/80 shadow-[0_0_4px_rgba(180,83,9,0.3)]" />
                            </div>
                          </div>
                          {[5, 4, 3, 2, 1, 0].map(renderQueChinhPart)}
                        </div>

                        {/* Column 3: Hào Biến (76px - Địa Chi & Ô nhập Mệnh) */}
                        <div className="w-[76px] shrink-0 flex flex-col gap-1.5 select-none">
                          {[11, 10, 9, 8, 7, 6].map(renderHaoBienPart)}
                          <div className="h-[6px]" />
                          {[5, 4, 3, 2, 1, 0].map(renderHaoBienPart)}
                        </div>

                        {/* Cột 12 Địa Chi cố định từ dưới lên: Tý -> Hợi (32px - chuyển qua phải nằm sát cột an Mệnh) */}
                        <div className="w-[32px] shrink-0 flex flex-col gap-1.5 select-none items-center">
                          {[11, 10, 9, 8, 7, 6].map(renderDiaChi12HaoPart)}
                          <div className="h-[6px] flex items-center justify-center">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-700/80 shadow-[0_0_4px_rgba(180,83,9,0.3)]" />
                          </div>
                          {[5, 4, 3, 2, 1, 0].map(renderDiaChi12HaoPart)}
                        </div>

                        {/* Cột Liên Sơn Dịch từng hào (36px - Nằm giữa Cột Điền Mệnh và Cột Quẻ Biến) */}
                        <div className="w-[36px] shrink-0 flex flex-col gap-1.5 select-none items-center">
                          {[11, 10, 9, 8, 7, 6].map(renderLienSonHaoPart)}
                          <div className="h-[6px] flex items-center justify-center">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-700/80 shadow-[0_0_4px_rgba(180,83,9,0.3)]" />
                          </div>
                          {[5, 4, 3, 2, 1, 0].map(renderLienSonHaoPart)}
                        </div>

                        {/* Column 4: Quẻ Biến (96px) */}
                        <div className="w-[96px] shrink-0 flex flex-col gap-1.5 select-none">
                          {[11, 10, 9, 8, 7, 6].map(renderQueBienPart)}
                          <div className="h-[6px] flex items-center justify-start">
                            <div className="w-[48px] shrink-0 flex items-center justify-center">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-700/80 shadow-[0_0_4px_rgba(180,83,9,0.3)]" />
                            </div>
                          </div>
                          {[5, 4, 3, 2, 1, 0].map(renderQueBienPart)}
                        </div>

                        {/* Column 5: 3 Boxes representing Upper, Middle, Lower Quẻ Họ & Liên Sơn Dịch (56px) */}
                        <div className="w-[56px] shrink-0 flex flex-col gap-1.5 select-none relative z-30 items-center justify-center">
                          {/* Upper 6-line block: Height 150px, Họ quẻ biến thượng nằm giữa 2 quẻ của quẻ thượng */}
                          <div className="h-[150px] w-full flex items-center justify-center relative">
                            {/* Quẻ Họ Thượng Biến: nằm cân đối giữa 2 quẻ của quẻ thượng (hào 7-12) */}
                            <div className="z-30">
                              <QueInputBox
                                value={hex12QuasMutant[2]}
                                onChange={(v) => {
                                  const next = [...hex12QuasMutant];
                                  next[2] = v;
                                  setHex12QuasMutant(next);
                                }}
                                alignRight={true}
                              />
                            </div>

                            {/* Liên Sơn Dịch Họ Thượng Biến (nằm dưới quẻ thượng, khu vực hào 7-9) */}
                            {lienSonResult.labelUpper && (
                              <div className="absolute top-[103px] left-1/2 -translate-x-1/2 z-20 flex items-center justify-center pointer-events-auto">
                                <span
                                  className={`w-[24px] h-[24px] rounded-full flex items-center justify-center border shadow-xs select-none text-center leading-none text-[9px] font-black cursor-help transition-transform hover:scale-110 ${
                                    ["SK", "PĐ", "PV", "TY"].includes(lienSonResult.labelUpper)
                                      ? "bg-emerald-50 text-emerald-800 border-emerald-300 ring-1 ring-emerald-400/30"
                                      : "bg-rose-50 text-rose-800 border-rose-300 ring-1 ring-rose-400/30"
                                  }`}
                                  title={`Liên Sơn Dịch (Họ Thượng Biến - ${mutantUpper}): ${BAT_SAN_FULL[lienSonResult.labelUpper]?.name || lienSonResult.labelUpper}`}
                                >
                                  {lienSonResult.labelUpper}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Middle dot line parallel box: Quẻ Họ Trung Biến (Red trigram) - Cân giữa quẻ biến thượng và quẻ biến hạ */}
                          <div className="h-[6px] w-full flex items-center justify-center relative">
                            <div className="absolute top-1/2 -translate-y-1/2 z-40 focus-within:z-50 hover:z-50">
                              <QueInputBox
                                value={hex12QuasMutant[1]}
                                onChange={(v) => {
                                  const next = [...hex12QuasMutant];
                                  next[1] = v;
                                  setHex12QuasMutant(next);
                                }}
                                isMiddle={true}
                                alignRight={true}
                              />
                            </div>
                          </div>

                          {/* Lower 6-line block: Height 150px, Họ quẻ biến hạ nằm giữa 2 quẻ của quẻ hạ */}
                          <div className="h-[150px] w-full flex items-center justify-center relative">
                            {/* Liên Sơn Dịch Họ Hạ Biến (nằm trên họ quẻ hạ, khu vực hào 4-6) */}
                            {lienSonResult.labelLower && (
                              <div className="absolute top-[23px] left-1/2 -translate-x-1/2 z-20 flex items-center justify-center pointer-events-auto">
                                <span
                                  className={`w-[24px] h-[24px] rounded-full flex items-center justify-center border shadow-xs select-none text-center leading-none text-[9px] font-black cursor-help transition-transform hover:scale-110 ${
                                    ["SK", "PĐ", "PV", "TY"].includes(lienSonResult.labelLower)
                                      ? "bg-emerald-50 text-emerald-800 border-emerald-300 ring-1 ring-emerald-400/30"
                                      : "bg-rose-50 text-rose-800 border-rose-300 ring-1 ring-rose-400/30"
                                  }`}
                                  title={`Liên Sơn Dịch (Họ Hạ Biến - ${mutantLower}): ${BAT_SAN_FULL[lienSonResult.labelLower]?.name || lienSonResult.labelLower}`}
                                >
                                  {lienSonResult.labelLower}
                                </span>
                              </div>
                            )}

                            {/* Quẻ Họ Hạ Biến: nằm cân đối giữa 2 quẻ của quẻ hạ (hào 1-6) */}
                            <div className="z-30">
                              <QueInputBox
                                value={hex12QuasMutant[0]}
                                onChange={(v) => {
                                  const next = [...hex12QuasMutant];
                                  next[0] = v;
                                  setHex12QuasMutant(next);
                                }}
                                alignRight={true}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

                {/* Grid Controls */}
                <div className="mt-8 flex flex-row items-center justify-center gap-2">
                  <button
                    onClick={() => setActiveGridMode("2col")}
                    className={`px-4 py-2 font-bold text-sm tracking-wide rounded-full transition-all border ${activeGridMode === "2col" ? "bg-amber-100 text-amber-800 border-amber-300 shadow-sm" : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"}`}
                  >
                    Bảng 2 cột
                  </button>
                  <button
                    onClick={() => setActiveGridMode("4col")}
                    className={`px-4 py-2 font-bold text-sm tracking-wide rounded-full transition-all border ${activeGridMode === "4col" ? "bg-amber-100 text-amber-800 border-amber-300 shadow-sm" : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"}`}
                  >
                    Bảng 4 cột
                  </button>
                </div>

                {/* 3x3 Table Section */}
                {activeGridMode === "4col" && (
                <div className="mt-4 w-full flex flex-col items-center">
                  <div className="flex justify-between items-center w-full px-2 mb-2">
                    <div className="flex gap-2">
                      <button
                        onClick={handleBlackButtonClick}
                        className="w-8 h-8 md:w-10 md:h-10 bg-slate-800 rounded border border-slate-900 shadow-sm hover:bg-slate-700 active:scale-95 active:translate-y-px transition-all flex items-center justify-center text-white text-xs md:text-sm font-bold"
                        title="Nhập họ quẻ vào địa chi"
                      >
                        H
                      </button>
                      <button
                        onClick={handleBlueButtonClick}
                        className="w-8 h-8 md:w-10 md:h-10 bg-blue-500 rounded border border-blue-600 shadow-sm hover:bg-blue-400 active:scale-95 active:translate-y-px transition-all flex items-center justify-center text-white text-xs md:text-sm font-bold"
                        title="Nhập vận quẻ vào địa chi"
                      >
                        V
                      </button>
                    </div>
                    <button
                      onClick={() => setShowRightTrigrams(!showRightTrigrams)}
                      className="text-xs px-3 py-1.5 md:px-4 md:py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded border border-slate-300 font-bold transition-all active:scale-95 active:translate-y-px shadow-sm"
                    >
                      {showRightTrigrams
                        ? "Hiển thị số (cột 4 ô)"
                        : "Hiển thị quẻ (cột 4 ô)"}
                    </button>
                  </div>
                  <div className="grid grid-cols-3 aspect-[100/130] w-full max-w-[400px] sm:max-w-[450px] md:max-w-[500px] lg:max-w-[550px] border-2 border-slate-400 rounded-xl md:rounded-3xl shadow-sm bg-white">
                    {[0, 1, 2].map((rowIndex) => (
                      <React.Fragment key={rowIndex}>
                        {[0, 1, 2].map((colIndex) => (
                          <div
                            key={`${rowIndex}-${colIndex}`}
                            className={`border-slate-400 flex items-center justify-center relative
                              ${rowIndex !== 2 ? "border-b-2" : ""} 
                              ${colIndex !== 2 ? "border-r-2" : ""}`}
                          >
                            {/* Left Number Selection Cell (1-9) */}
                            <div className="w-[28%] h-full flex flex-col justify-center border-r border-slate-200">
                              <div className="h-full w-full">
                                <CustomNumberSelect
                                  value={gridNumberLeftData[rowIndex][colIndex]}
                                  displayValue={
                                    !(rowIndex === 1 && colIndex === 1) && gridNumberLeftData[rowIndex][colIndex] === "5"
                                      ? (["1", "3", "6", "8"].includes(gridNumberLeftData[1][1]) ? "8" : ["2", "4", "7", "9"].includes(gridNumberLeftData[1][1]) ? "2" : "5")
                                      : undefined
                                  }
                                  textColorClass={
                                    !(rowIndex === 1 && colIndex === 1) && gridNumberLeftData[rowIndex][colIndex] === "5"
                                      ? "text-red-600"
                                      : "text-slate-800"
                                  }
                                  onChange={(v) => {
                                    const newData = [
                                      ...gridNumberLeftData.map((row) => [
                                        ...row,
                                      ]),
                                    ];
                                    newData[rowIndex][colIndex] = v;

                                    if (
                                      rowIndex === 1 &&
                                      colIndex === 1 &&
                                      (!v || v === "")
                                    ) {
                                      setGridNumberLeftData(
                                        Array(3)
                                          .fill(null)
                                          .map(() => Array(3).fill("")),
                                      );
                                      return;
                                    }

                                    let filledCellsCount = 0;
                                    for (let r = 0; r < 3; r++) {
                                      for (let c = 0; c < 3; c++) {
                                        if (
                                          newData[r][c] &&
                                          newData[r][c] !== ""
                                        )
                                          filledCellsCount++;
                                      }
                                    }

                                    if (filledCellsCount === 3) {
                                      const rotatePath = (p: number[][]) =>
                                        p.map(([r, c]) => [c, 2 - r]);
                                      let f: number[][] = [
                                        [1, 1],
                                        [2, 2],
                                        [1, 2],
                                        [2, 0],
                                        [0, 1],
                                        [2, 1],
                                        [0, 2],
                                        [1, 0],
                                        [0, 0],
                                      ];
                                      let b: number[][] = [
                                        [1, 1],
                                        [2, 2],
                                        [2, 1],
                                        [0, 2],
                                        [1, 0],
                                        [1, 2],
                                        [2, 0],
                                        [0, 1],
                                        [0, 0],
                                      ];
                                      const paths: number[][][] = [];
                                      for (let i = 0; i < 4; i++) {
                                        paths.push(f);
                                        f = rotatePath(f);
                                      }
                                      for (let i = 0; i < 4; i++) {
                                        paths.push(b);
                                        b = rotatePath(b);
                                      }
                                      for (const path of paths) {
                                        const [r0, c0] = path[0];
                                        const [r1, c1] = path[1];
                                        const [r2, c2] = path[2];
                                        if (
                                          newData[r0][c0] &&
                                          newData[r1][c1] &&
                                          newData[r2][c2]
                                        ) {
                                          const v0 = parseInt(
                                            newData[r0][c0],
                                            10,
                                          );
                                          const v1 = parseInt(
                                            newData[r1][c1],
                                            10,
                                          );
                                          const v2 = parseInt(
                                            newData[r2][c2],
                                            10,
                                          );
                                          if (
                                            !isNaN(v0) &&
                                            !isNaN(v1) &&
                                            !isNaN(v2)
                                          ) {
                                            const diff1 = (v1 - v0 + 9) % 9;
                                            const diff2 = (v2 - v1 + 9) % 9;
                                            if (
                                              diff1 === diff2 &&
                                              (diff1 === 1 || diff1 === 8)
                                            ) {
                                              const step = diff1 === 1 ? 1 : -1;
                                              let currentVal = v0;
                                              for (
                                                let i = 0;
                                                i < path.length;
                                                i++
                                              ) {
                                                const [r, c] = path[i];
                                                newData[r][c] =
                                                  currentVal.toString();
                                                currentVal += step;
                                                if (currentVal > 9)
                                                  currentVal = 1;
                                                if (currentVal < 1)
                                                  currentVal = 9;
                                              }
                                              break;
                                            }
                                          }
                                        }
                                      }
                                    }

                                    setGridNumberLeftData(newData);
                                  }}
                                  className="text-3xl md:text-4xl lg:text-5xl font-black text-slate-800"
                                />
                              </div>
                            </div>

                            {/* Main large input area */}
                            <div className="w-[42%] h-full flex flex-col border-r border-slate-200">
                              {[0, 1, 2, 3].map((midIdx) => {
                                let calculatedValue = "";
                                if (midIdx === 0) {
                                  calculatedValue = getRootPalaceTrigram(
                                    resolveTrigramValue(
                                      gridExtraData[rowIndex][colIndex][0],
                                      rowIndex,
                                      colIndex,
                                      0,
                                      gridExtraData,
                                    ),
                                    resolveTrigramValue(
                                      gridExtraData[rowIndex][colIndex][1],
                                      rowIndex,
                                      colIndex,
                                      1,
                                      gridExtraData,
                                    ),
                                  );
                                } else if (midIdx === 1) {
                                  calculatedValue = getBatSanTrigram(
                                    resolveTrigramValue(
                                      gridExtraData[rowIndex][colIndex][0],
                                      rowIndex,
                                      colIndex,
                                      0,
                                      gridExtraData,
                                    ),
                                    resolveTrigramValue(
                                      gridExtraData[rowIndex][colIndex][1],
                                      rowIndex,
                                      colIndex,
                                      1,
                                      gridExtraData,
                                    ),
                                  );
                                } else if (midIdx === 2) {
                                  calculatedValue = getRootPalaceTrigram(
                                    resolveTrigramValue(
                                      gridExtraData[rowIndex][colIndex][2],
                                      rowIndex,
                                      colIndex,
                                      2,
                                      gridExtraData,
                                    ),
                                    resolveTrigramValue(
                                      gridExtraData[rowIndex][colIndex][3],
                                      rowIndex,
                                      colIndex,
                                      3,
                                      gridExtraData,
                                    ),
                                  );
                                } else if (midIdx === 3) {
                                  calculatedValue = getBatSanTrigram(
                                    resolveTrigramValue(
                                      gridExtraData[rowIndex][colIndex][2],
                                      rowIndex,
                                      colIndex,
                                      2,
                                      gridExtraData,
                                    ),
                                    resolveTrigramValue(
                                      gridExtraData[rowIndex][colIndex][3],
                                      rowIndex,
                                      colIndex,
                                      3,
                                      gridExtraData,
                                    ),
                                  );
                                }
                                const displayString =
                                  getTrigramDisplay(calculatedValue);

                                return (
                                  <div
                                    key={midIdx}
                                    className={`h-1/4 w-full relative flex items-center justify-center bg-slate-50 ${midIdx !== 3 ? "border-b border-slate-200" : ""}`}
                                  >
                                    <span
                                      className={`text-slate-800 ${displayString && calculatedValue !== "5" ? "text-2xl md:text-[2rem] lg:text-[2.5rem] font-bold leading-none" : "text-lg md:text-2xl lg:text-3xl font-black"} transition-colors`}
                                    >
                                      {displayString}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>

                            {/* Column of 4 small cells on the right */}
                            <div className="w-[30%] h-full flex flex-col">
                              {[0, 1, 2, 3].map((sideIdx) => (
                                <div
                                  key={sideIdx}
                                  className={`w-full h-1/4 ${sideIdx !== 3 ? "border-b border-slate-300" : ""}`}
                                >
                                  <CustomNumberSelect
                                    value={
                                      gridExtraData[rowIndex][colIndex][sideIdx]
                                    }
                                    displayValue={
                                      showRightTrigrams
                                        ? getTrigramDisplay(
                                            gridExtraData[rowIndex][colIndex][
                                              sideIdx
                                            ],
                                            rowIndex,
                                            colIndex,
                                            sideIdx,
                                            gridExtraData,
                                          )
                                        : gridExtraData[rowIndex][colIndex][
                                              sideIdx
                                            ] === "5"
                                          ? resolveTrigramValue(
                                              gridExtraData[rowIndex][colIndex][
                                                sideIdx
                                              ],
                                              rowIndex,
                                              colIndex,
                                              sideIdx,
                                              gridExtraData,
                                            )
                                          : undefined
                                    }
                                    className={`w-full h-full ${showRightTrigrams && gridExtraData[rowIndex][colIndex][sideIdx] !== "" && gridExtraData[rowIndex][colIndex][sideIdx] !== "5" ? "text-2xl md:text-[2.2rem] lg:text-[2.5rem] font-bold leading-none" : "text-lg md:text-2xl lg:text-3xl font-black"}`}
                                    textColorClass={
                                      !showRightTrigrams &&
                                      gridExtraData[rowIndex][colIndex][
                                        sideIdx
                                      ] === "5" &&
                                      resolveTrigramValue(
                                        gridExtraData[rowIndex][colIndex][
                                          sideIdx
                                        ],
                                        rowIndex,
                                        colIndex,
                                        sideIdx,
                                        gridExtraData,
                                      ) !== "5"
                                        ? "text-red-500"
                                        : "text-slate-800"
                                    }
                                    onChange={(v) => {
                                      const newData = [
                                        ...gridExtraData.map((r) =>
                                          r.map((c) => [...c]),
                                        ),
                                      ];
                                      newData[rowIndex][colIndex][sideIdx] = v;

                                      if (
                                        rowIndex === 1 &&
                                        colIndex === 1 &&
                                        (!v || v === "")
                                      ) {
                                        for (let r = 0; r < 3; r++) {
                                          for (let c = 0; c < 3; c++) {
                                            newData[r][c][sideIdx] = "";
                                          }
                                        }
                                        setGridExtraData(newData);
                                        return;
                                      }

                                      let filledCellsCount = 0;
                                      for (let r = 0; r < 3; r++) {
                                        for (let c = 0; c < 3; c++) {
                                          if (
                                            newData[r][c][sideIdx] &&
                                            newData[r][c][sideIdx] !== ""
                                          )
                                            filledCellsCount++;
                                        }
                                      }

                                      if (filledCellsCount === 3) {
                                        const rotatePath = (p: number[][]) =>
                                          p.map(([r, c]) => [c, 2 - r]);
                                        let f: number[][] = [
                                          [1, 1],
                                          [2, 2],
                                          [1, 2],
                                          [2, 0],
                                          [0, 1],
                                          [2, 1],
                                          [0, 2],
                                          [1, 0],
                                          [0, 0],
                                        ];
                                        let b: number[][] = [
                                          [1, 1],
                                          [2, 2],
                                          [2, 1],
                                          [0, 2],
                                          [1, 0],
                                          [1, 2],
                                          [2, 0],
                                          [0, 1],
                                          [0, 0],
                                        ];
                                        const paths: number[][][] = [];
                                        for (let i = 0; i < 4; i++) {
                                          paths.push(f);
                                          f = rotatePath(f);
                                        }
                                        for (let i = 0; i < 4; i++) {
                                          paths.push(b);
                                          b = rotatePath(b);
                                        }
                                        for (const path of paths) {
                                          const [r0, c0] = path[0];
                                          const [r1, c1] = path[1];
                                          const [r2, c2] = path[2];
                                          if (
                                            newData[r0][c0][sideIdx] &&
                                            newData[r1][c1][sideIdx] &&
                                            newData[r2][c2][sideIdx]
                                          ) {
                                            const v0 = parseInt(
                                              newData[r0][c0][sideIdx],
                                              10,
                                            );
                                            const v1 = parseInt(
                                              newData[r1][c1][sideIdx],
                                              10,
                                            );
                                            const v2 = parseInt(
                                              newData[r2][c2][sideIdx],
                                              10,
                                            );
                                            if (
                                              !isNaN(v0) &&
                                              !isNaN(v1) &&
                                              !isNaN(v2)
                                            ) {
                                              const diff1 = (v1 - v0 + 9) % 9;
                                              const diff2 = (v2 - v1 + 9) % 9;
                                              if (
                                                diff1 === diff2 &&
                                                (diff1 === 1 || diff1 === 8)
                                              ) {
                                                const step =
                                                  diff1 === 1 ? 1 : -1;
                                                let currentVal = v0;
                                                for (
                                                  let i = 0;
                                                  i < path.length;
                                                  i++
                                                ) {
                                                  const [r, c] = path[i];
                                                  newData[r][c][sideIdx] =
                                                    currentVal.toString();
                                                  currentVal += step;
                                                  if (currentVal > 9)
                                                    currentVal = 1;
                                                  if (currentVal < 1)
                                                    currentVal = 9;
                                                }
                                                break;
                                              }
                                            }
                                          }
                                        }
                                      }

                                      setGridExtraData(newData);
                                    }}
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
                )}

{/* 3x3 Table Section 2 (2 ô) */}
                {activeGridMode === "2col" && (
                <div className="mt-4 w-full flex flex-col items-center">
                  <div className="flex justify-between items-center w-full px-2 mb-4">
                    <div className="flex gap-2">
                      <button
                        onClick={handleBlackButtonClick}
                        className="w-8 h-8 md:w-10 md:h-10 bg-slate-800 rounded border border-slate-900 shadow-sm hover:bg-slate-700 active:scale-95 active:translate-y-px transition-all flex items-center justify-center text-white text-xs md:text-sm font-bold"
                        title="Nhập họ quẻ vào địa chi"
                      >
                        H
                      </button>
                      <button
                        onClick={handleBlueButtonClick}
                        className="w-8 h-8 md:w-10 md:h-10 bg-blue-500 rounded border border-blue-600 shadow-sm hover:bg-blue-400 active:scale-95 active:translate-y-px transition-all flex items-center justify-center text-white text-xs md:text-sm font-bold"
                        title="Nhập vận quẻ vào địa chi"
                      >
                        V
                      </button>
                    </div>
                    <button onClick={() => setShowRightTrigrams2(!showRightTrigrams2)}
                      className="text-xs px-3 py-1.5 md:px-4 md:py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded border border-slate-300 font-bold transition-all active:scale-95 active:translate-y-px shadow-sm"
                    >
                      {showRightTrigrams2
                        ? "Hiển thị số (cột 2 ô)"
                        : "Hiển thị quẻ (cột 2 ô)"}
                    </button>
                  </div>
                  <div className="grid grid-cols-3 aspect-[100/80] w-full max-w-[400px] sm:max-w-[500px] md:max-w-[600px] lg:max-w-[700px] border-2 border-slate-400 rounded-xl md:rounded-3xl shadow-sm bg-white">
                    {[0, 1, 2].map((rowIndex) => (
                      <React.Fragment key={rowIndex}>
                        {[0, 1, 2].map((colIndex) => (
                          <div
                            key={`${rowIndex}-${colIndex}`}
                            className={`border-slate-400 flex items-center justify-center relative
                              ${rowIndex !== 2 ? "border-b-2" : ""} 
                              ${colIndex !== 2 ? "border-r-2" : ""}`}
                          >
                            {/* Left Number Selection Cell (1-9) */}
                            <div className="w-[28%] h-full flex flex-col justify-center border-r border-slate-200">
                              <div className="h-full w-full">
                                <CustomNumberSelect
                                  value={gridNumberLeftData2[rowIndex][colIndex]}
                                  displayValue={
                                    !(rowIndex === 1 && colIndex === 1) && gridNumberLeftData2[rowIndex][colIndex] === "5"
                                      ? (["1", "3", "6", "8"].includes(gridNumberLeftData2[1][1]) ? "8" : ["2", "4", "7", "9"].includes(gridNumberLeftData2[1][1]) ? "2" : "5")
                                      : undefined
                                  }
                                  textColorClass={
                                    !(rowIndex === 1 && colIndex === 1) && gridNumberLeftData2[rowIndex][colIndex] === "5"
                                      ? "text-red-600"
                                      : "text-slate-800"
                                  }
                                  onChange={(v) => {
                                    const newData = [
                                      ...gridNumberLeftData2.map((row) => [
                                        ...row,
                                      ]),
                                    ];
                                    newData[rowIndex][colIndex] = v;

                                    if (
                                      rowIndex === 1 &&
                                      colIndex === 1 &&
                                      (!v || v === "")
                                    ) {
                                      setGridNumberLeftData2(
                                        Array(3)
                                          .fill(null)
                                          .map(() => Array(3).fill("")),
                                      );
                                      return;
                                    }

                                    let filledCellsCount = 0;
                                    for (let r = 0; r < 3; r++) {
                                      for (let c = 0; c < 3; c++) {
                                        if (
                                          newData[r][c] &&
                                          newData[r][c] !== ""
                                        )
                                          filledCellsCount++;
                                      }
                                    }

                                    if (filledCellsCount === 3) {
                                      const rotatePath = (p: number[][]) =>
                                        p.map(([r, c]) => [c, 2 - r]);
                                      let f: number[][] = [
                                        [1, 1],
                                        [2, 2],
                                        [1, 2],
                                        [2, 0],
                                        [0, 1],
                                        [2, 1],
                                        [0, 2],
                                        [1, 0],
                                        [0, 0],
                                      ];
                                      let b: number[][] = [
                                        [1, 1],
                                        [2, 2],
                                        [2, 1],
                                        [0, 2],
                                        [1, 0],
                                        [1, 2],
                                        [2, 0],
                                        [0, 1],
                                        [0, 0],
                                      ];
                                      const paths: number[][][] = [];
                                      for (let i = 0; i < 4; i++) {
                                        paths.push(f);
                                        f = rotatePath(f);
                                      }
                                      for (let i = 0; i < 4; i++) {
                                        paths.push(b);
                                        b = rotatePath(b);
                                      }
                                      for (const path of paths) {
                                        const [r0, c0] = path[0];
                                        const [r1, c1] = path[1];
                                        const [r2, c2] = path[2];
                                        if (
                                          newData[r0][c0] &&
                                          newData[r1][c1] &&
                                          newData[r2][c2]
                                        ) {
                                          const v0 = parseInt(
                                            newData[r0][c0],
                                            10,
                                          );
                                          const v1 = parseInt(
                                            newData[r1][c1],
                                            10,
                                          );
                                          const v2 = parseInt(
                                            newData[r2][c2],
                                            10,
                                          );
                                          if (
                                            !isNaN(v0) &&
                                            !isNaN(v1) &&
                                            !isNaN(v2)
                                          ) {
                                            const diff1 = (v1 - v0 + 9) % 9;
                                            const diff2 = (v2 - v1 + 9) % 9;
                                            if (
                                              diff1 === diff2 &&
                                              (diff1 === 1 || diff1 === 8)
                                            ) {
                                              const step = diff1 === 1 ? 1 : -1;
                                              let currentVal = v0;
                                              for (
                                                let i = 0;
                                                i < path.length;
                                                i++
                                              ) {
                                                const [r, c] = path[i];
                                                newData[r][c] =
                                                  currentVal.toString();
                                                currentVal += step;
                                                if (currentVal > 9)
                                                  currentVal = 1;
                                                if (currentVal < 1)
                                                  currentVal = 9;
                                              }
                                              break;
                                            }
                                          }
                                        }
                                      }
                                    }

                                    setGridNumberLeftData2(newData);
                                  }}
                                  className="text-3xl md:text-4xl lg:text-5xl font-black text-slate-800"
                                />
                              </div>
                            </div>

                            {/* Main large input area */}
                            <div className="w-[42%] h-full flex flex-col border-r border-slate-200">
                              {[0, 1].map((midIdx) => {
                                let calculatedValue = "";
                                if (midIdx === 0) {
                                  calculatedValue = getRootPalaceTrigram(
                                    resolveTrigramValue(
                                      gridExtraData2[rowIndex][colIndex][0],
                                      rowIndex,
                                      colIndex,
                                      0,
                                      gridExtraData2,
                                    ),
                                    resolveTrigramValue(
                                      gridExtraData2[rowIndex][colIndex][1],
                                      rowIndex,
                                      colIndex,
                                      1,
                                      gridExtraData2,
                                    ),
                                  );
                                } else if (midIdx === 1) {
                                  calculatedValue = getBatSanTrigram(
                                    resolveTrigramValue(
                                      gridExtraData2[rowIndex][colIndex][0],
                                      rowIndex,
                                      colIndex,
                                      0,
                                      gridExtraData2,
                                    ),
                                    resolveTrigramValue(
                                      gridExtraData2[rowIndex][colIndex][1],
                                      rowIndex,
                                      colIndex,
                                      1,
                                      gridExtraData2,
                                    ),
                                  );
                                } else if (midIdx === 2) {
                                  calculatedValue = getRootPalaceTrigram(
                                    resolveTrigramValue(
                                      gridExtraData2[rowIndex][colIndex][2],
                                      rowIndex,
                                      colIndex,
                                      2,
                                      gridExtraData2,
                                    ),
                                    resolveTrigramValue(
                                      gridExtraData2[rowIndex][colIndex][3],
                                      rowIndex,
                                      colIndex,
                                      3,
                                      gridExtraData2,
                                    ),
                                  );
                                } else if (midIdx === 3) {
                                  calculatedValue = getBatSanTrigram(
                                    resolveTrigramValue(
                                      gridExtraData2[rowIndex][colIndex][2],
                                      rowIndex,
                                      colIndex,
                                      2,
                                      gridExtraData2,
                                    ),
                                    resolveTrigramValue(
                                      gridExtraData2[rowIndex][colIndex][3],
                                      rowIndex,
                                      colIndex,
                                      3,
                                      gridExtraData2,
                                    ),
                                  );
                                }
                                const displayString =
                                  getTrigramDisplay(calculatedValue);

                                return (
                                  <div
                                    key={midIdx}
                                    className={`h-1/2 w-full relative flex items-center justify-center bg-slate-50 ${midIdx !== 1 ? "border-b border-slate-200" : ""}`}
                                  >
                                    <span
                                      className={`text-slate-800 ${displayString && calculatedValue !== "5" ? "text-2xl md:text-[2rem] lg:text-[2.5rem] font-bold leading-none" : "text-lg md:text-2xl lg:text-3xl font-black"} transition-colors`}
                                    >
                                      {displayString}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>

                            {/* Column of 4 small cells on the right */}
                            <div className="w-[30%] h-full flex flex-col">
                              {[0, 1].map((sideIdx) => (
                                <div
                                  key={sideIdx}
                                  className={`w-full h-1/2 ${sideIdx !== 1 ? "border-b border-slate-300" : ""}`}
                                >
                                  <CustomNumberSelect
                                    value={
                                      gridExtraData2[rowIndex][colIndex][sideIdx]
                                    }
                                    displayValue={
                                      showRightTrigrams2
                                        ? getTrigramDisplay(
                                            gridExtraData2[rowIndex][colIndex][
                                              sideIdx
                                            ],
                                            rowIndex,
                                            colIndex,
                                            sideIdx,
                                            gridExtraData2,
                                          )
                                        : gridExtraData2[rowIndex][colIndex][
                                              sideIdx
                                            ] === "5"
                                          ? resolveTrigramValue(
                                              gridExtraData2[rowIndex][colIndex][
                                                sideIdx
                                              ],
                                              rowIndex,
                                              colIndex,
                                              sideIdx,
                                              gridExtraData2,
                                            )
                                          : undefined
                                    }
                                    className={`w-full h-full ${showRightTrigrams2 && gridExtraData2[rowIndex][colIndex][sideIdx] !== "" && gridExtraData2[rowIndex][colIndex][sideIdx] !== "5" ? "text-2xl md:text-[2.2rem] lg:text-[2.5rem] font-bold leading-none" : "text-lg md:text-2xl lg:text-3xl font-black"}`}
                                    textColorClass={
                                      !showRightTrigrams2 &&
                                      gridExtraData2[rowIndex][colIndex][
                                        sideIdx
                                      ] === "5" &&
                                      resolveTrigramValue(
                                        gridExtraData2[rowIndex][colIndex][
                                          sideIdx
                                        ],
                                        rowIndex,
                                        colIndex,
                                        sideIdx,
                                        gridExtraData2,
                                      ) !== "5"
                                        ? "text-red-500"
                                        : "text-slate-800"
                                    }
                                    onChange={(v) => {
                                      const newData = [
                                        ...gridExtraData2.map((r) =>
                                          r.map((c) => [...c]),
                                        ),
                                      ];
                                      newData[rowIndex][colIndex][sideIdx] = v;

                                      if (
                                        rowIndex === 1 &&
                                        colIndex === 1 &&
                                        (!v || v === "")
                                      ) {
                                        for (let r = 0; r < 3; r++) {
                                          for (let c = 0; c < 3; c++) {
                                            newData[r][c][sideIdx] = "";
                                          }
                                        }
                                        setGridExtraData2(newData);
                                        return;
                                      }

                                      let filledCellsCount = 0;
                                      for (let r = 0; r < 3; r++) {
                                        for (let c = 0; c < 3; c++) {
                                          if (
                                            newData[r][c][sideIdx] &&
                                            newData[r][c][sideIdx] !== ""
                                          )
                                            filledCellsCount++;
                                        }
                                      }

                                      if (filledCellsCount === 3) {
                                        const rotatePath = (p: number[][]) =>
                                          p.map(([r, c]) => [c, 2 - r]);
                                        let f: number[][] = [
                                          [1, 1],
                                          [2, 2],
                                          [1, 2],
                                          [2, 0],
                                          [0, 1],
                                          [2, 1],
                                          [0, 2],
                                          [1, 0],
                                          [0, 0],
                                        ];
                                        let b: number[][] = [
                                          [1, 1],
                                          [2, 2],
                                          [2, 1],
                                          [0, 2],
                                          [1, 0],
                                          [1, 2],
                                          [2, 0],
                                          [0, 1],
                                          [0, 0],
                                        ];
                                        const paths: number[][][] = [];
                                        for (let i = 0; i < 4; i++) {
                                          paths.push(f);
                                          f = rotatePath(f);
                                        }
                                        for (let i = 0; i < 4; i++) {
                                          paths.push(b);
                                          b = rotatePath(b);
                                        }
                                        for (const path of paths) {
                                          const [r0, c0] = path[0];
                                          const [r1, c1] = path[1];
                                          const [r2, c2] = path[2];
                                          if (
                                            newData[r0][c0][sideIdx] &&
                                            newData[r1][c1][sideIdx] &&
                                            newData[r2][c2][sideIdx]
                                          ) {
                                            const v0 = parseInt(
                                              newData[r0][c0][sideIdx],
                                              10,
                                            );
                                            const v1 = parseInt(
                                              newData[r1][c1][sideIdx],
                                              10,
                                            );
                                            const v2 = parseInt(
                                              newData[r2][c2][sideIdx],
                                              10,
                                            );
                                            if (
                                              !isNaN(v0) &&
                                              !isNaN(v1) &&
                                              !isNaN(v2)
                                            ) {
                                              const diff1 = (v1 - v0 + 9) % 9;
                                              const diff2 = (v2 - v1 + 9) % 9;
                                              if (
                                                diff1 === diff2 &&
                                                (diff1 === 1 || diff1 === 8)
                                              ) {
                                                const step =
                                                  diff1 === 1 ? 1 : -1;
                                                let currentVal = v0;
                                                for (
                                                  let i = 0;
                                                  i < path.length;
                                                  i++
                                                ) {
                                                  const [r, c] = path[i];
                                                  newData[r][c][sideIdx] =
                                                    currentVal.toString();
                                                  currentVal += step;
                                                  if (currentVal > 9)
                                                    currentVal = 1;
                                                  if (currentVal < 1)
                                                    currentVal = 9;
                                                }
                                                break;
                                              }
                                            }
                                          }
                                        }
                                      }

                                      setGridExtraData2(newData);
                                    }}
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:gap-6 md:gap-8">
          {rows.map((row, i) => (
            <div
              key={i}
              className="grid grid-cols-2 gap-2 sm:gap-4 md:gap-8 lg:gap-10"
            >
              {row.map((cell: any, j) => {
                const b1 = cell.labels?.[0];
                const b2 = cell.labels?.[1];

                const checkHas = (branch: string, listStr: string) => {
                  if (!branch || !listStr || listStr === "Không") return false;
                  const b = branch.normalize("NFC").split(" ")[0]; // Lấy chữ cái đầu (vd: Mão)
                  return listStr.normalize("NFC").includes(b);
                };

                const b1Tuan = checkHas(b1, tuan);
                const b1Triet = checkHas(b1, triet);
                const b2Tuan = checkHas(b2, tuan);
                const b2Triet = checkHas(b2, triet);

                return (
                  <div
                    key={j}
                    className="flex bg-white p-2 sm:p-4 md:p-6 lg:p-8 rounded-xl md:rounded-3xl border border-slate-200/80 shadow-[0_2px_10px_rgba(0,0,0,0.04)] items-center gap-2 sm:gap-4 md:gap-6 hover:shadow-[0_4px_15px_rgba(0,0,0,0.06)] transition-all relative group"
                  >
                    <div className="w-[1.2rem] sm:w-[1.5rem] md:w-[2.2rem] lg:w-[4rem] shrink-0 relative flex flex-col items-center h-full min-h-[4.5rem] sm:min-h-[6.5rem]">
                      {/* Top slot for Branch 1 T/R - Aligned with first row */}
                      <div className="h-5 sm:h-7 flex items-center justify-center shrink-0">
                        {b1Tuan && (
                          <div
                            className="w-5 h-5 sm:w-7 sm:h-7 rounded-full border border-amber-200 bg-white shadow-sm flex items-center justify-center text-red-600 font-black text-[9px] sm:text-xs"
                            title="Tuần"
                          >
                            T
                          </div>
                        )}
                        {b1Triet && (
                          <div
                            className="w-5 h-5 sm:w-7 sm:h-7 rounded-full border border-rose-200 bg-white shadow-sm flex items-center justify-center text-red-700 font-black text-[9px] sm:text-xs"
                            title="Triệt"
                          >
                            R
                          </div>
                        )}
                      </div>

                      {/* Middle slot for Trigram - Always centered */}
                      <div className="w-full flex-1 flex items-center justify-center py-1 sm:py-2">
                        <Trigram values={cell.trigram} />
                      </div>

                      {/* Bottom slot for Branch 2 T/R - Aligned with second row */}
                      <div className="h-5 sm:h-7 flex items-center justify-center shrink-0">
                        {b2Tuan && (
                          <div
                            className="w-5 h-5 sm:w-7 sm:h-7 rounded-full border border-amber-200 bg-white shadow-sm flex items-center justify-center text-red-600 font-black text-[9px] sm:text-xs"
                            title="Tuần"
                          >
                            T
                          </div>
                        )}
                        {b2Triet && (
                          <div
                            className="w-5 h-5 sm:w-7 sm:h-7 rounded-full border border-rose-200 bg-white shadow-sm flex items-center justify-center text-red-700 font-black text-[9px] sm:text-xs"
                            title="Triệt"
                          >
                            R
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex-1 relative">{cell.content}</div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {badPulses.length > 0 && (
        <div className="mt-8 max-w-7xl mx-auto w-full px-4">
          <div className="bg-rose-50/70 rounded-[1.5rem] p-4 sm:p-6 border border-rose-200 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 to-rose-400" />
            <div className="flex items-center gap-2 mb-4 relative z-10">
              <div className="p-2 bg-red-100 rounded-xl shadow-sm">
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-red-600" />
              </div>
              <div>
                <h3 className="font-black text-rose-900 uppercase tracking-tight text-base sm:text-lg">
                  Hóa Giải Quẻ Xấu
                </h3>
                <p className="text-[9px] sm:text-[10px] font-bold text-rose-400 uppercase tracking-widest mt-0.5">
                  Các cung có bát san xấu cần lưu ý
                </p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 relative z-10">
              {badPulses.map((bp, idx) => (
                <div key={idx} className="bg-white p-3 sm:p-4 rounded-xl border border-rose-100 shadow-sm flex flex-col hover:shadow-md hover:-translate-y-0.5 transition-all">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-black text-slate-800">{bp.label.split(' - ')[0]}</span>
                    <span className="px-2 py-0.5 bg-rose-100 text-rose-700 text-[10px] sm:text-xs font-black rounded-md shadow-sm border border-rose-200/50">
                      {bp.batSan}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 uppercase tracking-[0.1em] font-bold mb-2 border-b border-slate-100 pb-2">
                    {bp.organ}
                  </div>
                  <div className="text-xs text-slate-600 font-medium leading-relaxed whitespace-pre-wrap flex-grow">
                    {MEDICAL_DATA[bp.label]?.descriptions[bp.batSan] || "Cần chú ý theo dõi sức khỏe và thăm khám y tế kịp thời."}
                  </div>
                </div>
              ))}
            </div>

            {(badPulses.some(bp => bp.theHexName) || badPulses.some(bp => bp.dungHexName)) && (
              <div className="mt-5 pt-4 border-t border-rose-200/50 relative z-10 space-y-8">
                
                {badPulses.some(bp => bp.theHexName) && (
                  <div>
                    <h4 className="text-[11px] sm:text-xs font-black text-rose-900 uppercase tracking-widest mb-6 text-center">Chế hóa Thể</h4>
                    <div className="flex flex-wrap justify-center gap-x-4 gap-y-6 sm:gap-x-6 sm:gap-y-8">
                      {badPulses.filter(bp => bp.theHexName).map((bp, idx) => (
                        <div key={`the-${idx}`} className="flex flex-col items-center gap-1.5 sm:gap-2">
                           <span className="text-[10px] sm:text-xs font-bold text-rose-700 tracking-wider bg-rose-100 px-2 py-1 rounded-md uppercase text-center mb-1">
                             {bp.label.split(' - ')[0]}<br/>
                             <span className="text-[8px] sm:text-[9px] opacity-80">{bp.tableName}</span>
                           </span>
                           
                           <div className="flex flex-col items-center gap-1">
                             <div className="bg-white p-1.5 rounded-lg border border-rose-100 shadow-sm flex flex-col gap-[6px] sm:gap-[8px] w-[45px] sm:w-[50px]">
                               <Trigram values={bp.theTopTrigramVars} />
                               <Trigram values={bp.theBottomTrigramVars} />
                             </div>
                           </div>

                           <div className="h-2.5 sm:h-3 w-px bg-rose-200"></div>

                           <div className="flex flex-col items-center gap-1">
                             <span className="text-[9px] font-bold text-rose-500 flex items-center gap-0.5 uppercase tracking-widest">
                                <Sparkles className="w-2 h-2 sm:w-2.5 sm:h-2.5" />
                                Chế Hóa
                             </span>
                             <div className="bg-rose-50 p-1.5 rounded-lg border border-rose-200/60 shadow-sm flex flex-col gap-[6px] sm:gap-[8px] w-[45px] sm:w-[50px]">
                               <Trigram values={bp.theCureTopTrigramVars} />
                               <Trigram values={bp.theCureBottomTrigramVars} />
                             </div>
                             <span className="text-[10px] sm:text-xs font-black text-rose-800">{bp.theCureNum}</span>
                           </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-6 flex justify-center">
                      <div className="bg-rose-100 text-rose-800 px-4 py-2 rounded-lg text-xs font-bold shadow-sm border border-rose-200/50 uppercase tracking-widest">
                        Tổng số: {badPulses.filter(bp => bp.theHexName).reduce((acc, bp) => acc + bp.theCureNum, 0)}
                      </div>
                    </div>
                  </div>
                )}

                {badPulses.some(bp => bp.dungHexName) && (
                  <div>
                    <h4 className="text-[11px] sm:text-xs font-black text-rose-900 uppercase tracking-widest mb-6 text-center">Chế hóa Dụng</h4>
                    <div className="flex flex-wrap justify-center gap-x-4 gap-y-6 sm:gap-x-6 sm:gap-y-8">
                      {badPulses.filter(bp => bp.dungHexName).map((bp, idx) => (
                        <div key={`dung-${idx}`} className="flex flex-col items-center gap-1.5 sm:gap-2">
                           <span className="text-[10px] sm:text-xs font-bold text-rose-700 tracking-wider bg-rose-100 px-2 py-1 rounded-md uppercase text-center mb-1">
                             {bp.label.split(' - ')[0]}<br/>
                             <span className="text-[8px] sm:text-[9px] opacity-80">{bp.tableName}</span>
                           </span>
                           
                           <div className="flex flex-col items-center gap-1">
                             <div className="bg-white p-1.5 rounded-lg border border-rose-100 shadow-sm flex flex-col gap-[6px] sm:gap-[8px] w-[45px] sm:w-[50px]">
                               <Trigram values={bp.dungTopTrigramVars} />
                               <Trigram values={bp.dungBottomTrigramVars} />
                             </div>
                           </div>

                           <div className="h-2.5 sm:h-3 w-px bg-rose-200"></div>

                           <div className="flex flex-col items-center gap-1">
                             <span className="text-[9px] font-bold text-rose-500 flex items-center gap-0.5 uppercase tracking-widest">
                                <Sparkles className="w-2 h-2 sm:w-2.5 sm:h-2.5" />
                                Chế Hóa
                             </span>
                             <div className="bg-rose-50 p-1.5 rounded-lg border border-rose-200/60 shadow-sm flex flex-col gap-[6px] sm:gap-[8px] w-[45px] sm:w-[50px]">
                               <Trigram values={bp.dungCureTopTrigramVars} />
                               <Trigram values={bp.dungCureBottomTrigramVars} />
                             </div>
                             <span className="text-[10px] sm:text-xs font-black text-rose-800">{bp.dungCureNum}</span>
                           </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-6 flex justify-center">
                      <div className="bg-rose-100 text-rose-800 px-4 py-2 rounded-lg text-xs font-bold shadow-sm border border-rose-200/50 uppercase tracking-widest">
                        Tổng số: {badPulses.filter(bp => bp.dungHexName).reduce((acc, bp) => acc + bp.dungCureNum, 0)}
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="mt-8 flex justify-center border-t border-rose-200/50 pt-6">
                  <div className="bg-rose-600 text-white px-6 py-3 rounded-xl text-sm font-black shadow-md border border-rose-700/50 uppercase tracking-widest flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-rose-200" />
                    Tổng Trị Số Hóa Giải: {
                      badPulses.filter(bp => bp.theHexName).reduce((acc, bp) => acc + bp.theCureNum, 0) + 
                      badPulses.filter(bp => bp.dungHexName).reduce((acc, bp) => acc + bp.dungCureNum, 0)
                    }
                    <Sparkles className="w-4 h-4 text-rose-200" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <LucThanCalculator />

      <LinhPhuongDiagram />

      <AnimatePresence>
        {medicalInfo && (
          <MedicalModal
            info={medicalInfo}
            onClose={() => setMedicalInfo(null)}
          />
        )}
      </AnimatePresence>
    </div>
    </>
  );
}

export default ThaiToTab;
