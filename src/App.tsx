/* eslint-disable react-refresh/only-export-components */
import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { Solar, Lunar, LunarUtil } from "lunar-javascript";
interface GenerateContentResponse {
  text?: string;
  [key: string]: any;
}
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import { motion, AnimatePresence } from "motion/react";
import Markdown from "react-markdown";
import { CopyableMarkdown } from "./components/CopyableMarkdown";
import remarkGfm from "remark-gfm";
import { HEXAGRAM_MEANINGS } from "./hexagramMeanings";
import { TRIGRAM_NATURES, HEXAGRAM_RELATIONS } from "./hexagramDetails";
import {
  Heart,
  Calendar,
  Info,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  User,
  UserCircle,
  Clock,
  Globe,
  CircleDot,
  AlertCircle,
  BrainCircuit,
  MessageSquareShare,
  Send,
  Zap,
  Copy,
  Check,
  Save,
  Users,
  Trash2,
  FolderOpen,
  Plus,
  KeyRound,
  Settings,
  Book,
  Hand,
  Compass,
  Menu,
  RefreshCw,
  Volume2,
  Square,
  X,
  Crown,
  Lock,
  ExternalLink,
  ZoomIn,
} from "lucide-react";
import { VoiceInput } from "./components/VoiceInput";
import { ImageUploadInput } from "./components/ImageUploadInput";
import { ImageLightboxModal } from "./components/common/ImageLightboxModal";
import { ProcessedImage } from "./utils/imageUtils";
import { setupSpeechSynthesis, cancelSpeech, speakText as speakTextHelper } from "./lib/speech";
import { PWAInstallButton } from "./components/PWAInstallButton";

function lazyWithRetry<T extends React.ComponentType<any>>(
  importFunc: () => Promise<{ default: T } | { [key: string]: any }>
): React.LazyExoticComponent<T> {
  return React.lazy(async () => {
    const maxRetries = 2;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const module = await importFunc();
        if ("default" in module && module.default) {
          return { default: module.default as T };
        }
        const keys = Object.keys(module);
        for (const key of keys) {
          if (typeof (module as any)[key] === "function") {
            return { default: (module as any)[key] as T };
          }
        }
        return module as { default: T };
      } catch (error) {
        if (attempt < maxRetries) {
          await new Promise((res) => setTimeout(res, (attempt + 1) * 600));
          continue;
        }
        console.error("Dynamic import failed after retries:", error);
        const errorMsg = (error && ((error as any).message || String(error))) || "";
        const isChunkError =
          errorMsg.includes("Failed to fetch") ||
          errorMsg.includes("dynamically imported module") ||
          errorMsg.includes("loading chunk") ||
          errorMsg.includes("Importing a sell-out module");

        if (isChunkError && typeof window !== "undefined") {
          const reloadKey = "ais_last_chunk_reload";
          const lastReload = parseInt(sessionStorage.getItem(reloadKey) || "0", 10);
          if (Date.now() - lastReload > 15000) {
            sessionStorage.setItem(reloadKey, String(Date.now()));
            window.location.reload();
          }
        }
        throw error;
      }
    }
    throw new Error("Failed to load module");
  });
}

const TuViTab = lazyWithRetry(() => import("./components/TuViTab"));
const TuViHoiTab = lazyWithRetry(() => import("./components/Tabs/TuViHoiTab"));
const XemNgayTab = lazyWithRetry(() => import("./components/XemNgayTab"));
const ThaiToTab = lazyWithRetry(() => import("./components/ThaiToTab"));
const KyMonTab = lazyWithRetry(() => import("./components/KyMonTab"));
const PTDonGiapTab = lazyWithRetry(() => import("./components/PTDonGiapTab"));
const ThaiAtTab = lazyWithRetry(() => import("./components/ThaiAtTab"));
const TuTruTab = lazyWithRetry(() => import("./components/Tabs/TuTruTab"));
const HonNhanTab = lazyWithRetry(() => import("./components/Tabs/HonNhanTab"));
const ThanSoHocTab = lazyWithRetry(() => import("./components/Tabs/ThanSoHocTab"));
const ChiTayTab = lazyWithRetry(() => import("./components/Tabs/ChiTayTab"));
const NhanTuongTab = lazyWithRetry(() => import("./components/Tabs/NhanTuongTab"));
const HuyenKhongTab = lazyWithRetry(() => import("./components/Tabs/HuyenKhongTab"));
const PTNhaTab = lazyWithRetry(() => import("./components/Tabs/PTNhaTab"));
const TarotTab = lazyWithRetry(() => import("./components/Tabs/TarotTab"));
const MuoiHaiHaoTab = lazyWithRetry(() => import("./components/Tabs/MuoiHaiHaoTab"));

import ProfileListModal from "./components/ProfileListModal";
import BaziAiSection from "./components/BaziAiSection";
import { loadBaziProfiles, saveBaziProfiles } from "./services/profileStorageService";
import { performCompleteLucHaoAnalysis, CHI_XUNG } from "./utils/lucHaoAnalysis";

const TabSuspense: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <React.Suspense
      fallback={
        <div className="flex flex-col items-center justify-center p-12 min-h-[300px] w-full gap-3 text-amber-800 font-medium bg-[#FDFBF7]">
          <div className="w-8 h-8 rounded-full border-4 border-amber-600/30 border-t-amber-700 animate-spin" />
          <span className="text-xs uppercase tracking-widest text-[#a85507] opacity-80 font-semibold">Đang tải dữ liệu...</span>
        </div>
      }
    >
      {children}
    </React.Suspense>
  );
};
import { handleAIError } from "./utils/aiErrorHandler";
import { sanitizeApiContents } from "./utils/aiHelpers";
import { getAI } from "./services/aiService";
import { GEMINI_MODEL, RECOMMENDED_MODELS, MODEL_LABELS, getGeminiModel, ensureAiDisclaimer, AI_DISCLAIMER_HEADER } from "./constants/ai";
import { auth, loginWithGoogle } from "./services/firebaseService";
import {
  onAuthStateChanged,
} from "firebase/auth";

declare global {
  interface Window {
    aistudio?: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

// Helper to get Gemini AI instance with the correct key

function sumDigits(num: number): number {
  let current = num;
  while (current >= 10) {
    current = String(current)
      .split("")
      .reduce((acc, digit) => acc + Number(digit), 0);
  }
  return current;
}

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
const ZHIS = [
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

const GAN_INFO: Record<string, { element: string; polarity: "Yang" | "Yin" }> =
  {
    Giáp: { element: "Mộc", polarity: "Yang" },
    Ất: { element: "Mộc", polarity: "Yin" },
    Bính: { element: "Hỏa", polarity: "Yang" },
    Đinh: { element: "Hỏa", polarity: "Yin" },
    Mậu: { element: "Thổ", polarity: "Yang" },
    Kỷ: { element: "Thổ", polarity: "Yin" },
    Canh: { element: "Kim", polarity: "Yang" },
    Tân: { element: "Kim", polarity: "Yin" },
    Nhâm: { element: "Thủy", polarity: "Yang" },
    Quý: { element: "Thủy", polarity: "Yin" },
  };

const ZHI_INFO: Record<string, { element: string; polarity: "Yang" | "Yin" }> =
  {
    Tý: { element: "Thủy", polarity: "Yang" },
    Sửu: { element: "Thổ", polarity: "Yin" },
    Dần: { element: "Mộc", polarity: "Yang" },
    Mão: { element: "Mộc", polarity: "Yin" },
    Thìn: { element: "Thổ", polarity: "Yang" },
    Tỵ: { element: "Hỏa", polarity: "Yin" },
    Ngọ: { element: "Hỏa", polarity: "Yang" },
    Mùi: { element: "Thổ", polarity: "Yin" },
    Thân: { element: "Kim", polarity: "Yang" },
    Dậu: { element: "Kim", polarity: "Yin" },
    Tuất: { element: "Thổ", polarity: "Yang" },
    Hợi: { element: "Thủy", polarity: "Yin" },
  };

const TANG_DON: Record<string, string[]> = {
  Tý: ["Quý"],
  Sửu: ["Kỷ", "Quý", "Tân"],
  Dần: ["Giáp", "Bính", "Mậu"],
  Mão: ["Ất"],
  Thìn: ["Mậu", "Ất", "Quý"],
  Tỵ: ["Bính", "Canh", "Mậu"],
  Ngọ: ["Đinh", "Kỷ"],
  Mùi: ["Kỷ", "Đinh", "Ất"],
  Thân: ["Canh", "Nhâm", "Mậu"],
  Dậu: ["Tân"],
  Tuất: ["Mậu", "Tân", "Đinh"],
  Hợi: ["Nhâm", "Giáp"],
};

const TRUONG_SINH_STAGES = [
  "Trường sinh",
  "Mộc dục",
  "Quan đới",
  "Lâm quan",
  "Đế vượng",
  "Suy",
  "Bệnh",
  "Tử",
  "Mộ",
  "Tuyệt",
  "Thai",
  "Dưỡng",
];

const TRUONG_SINH_START: Record<
  string,
  { startZhi: string; direction: 1 | -1 }
> = {
  Giáp: { startZhi: "Hợi", direction: 1 },
  Bính: { startZhi: "Dần", direction: 1 },
  Mậu: { startZhi: "Dần", direction: 1 },
  Canh: { startZhi: "Tỵ", direction: 1 },
  Nhâm: { startZhi: "Thân", direction: 1 },
  Ất: { startZhi: "Ngọ", direction: -1 },
  Đinh: { startZhi: "Dậu", direction: -1 },
  Kỷ: { startZhi: "Dậu", direction: -1 },
  Tân: { startZhi: "Tý", direction: -1 },
  Quý: { startZhi: "Mão", direction: -1 },
};

function getTruongSinh(gan: string, zhi: string) {
  const config = TRUONG_SINH_START[gan];
  if (!config) return "";
  const startIndex = ZHIS.indexOf(config.startZhi);
  const targetIndex = ZHIS.indexOf(zhi);
  let steps = (targetIndex - startIndex + 12) % 12;
  if (config.direction === -1) {
    steps = (startIndex - targetIndex + 12) % 12;
  }
  return TRUONG_SINH_STAGES[steps];
}

function getThapThan(dayGan: string, targetGan: string) {
  const dayInfo = GAN_INFO[dayGan];
  const targetInfo = GAN_INFO[targetGan];
  if (!dayInfo || !targetInfo) return "";

  const elements = ["Mộc", "Hỏa", "Thổ", "Kim", "Thủy"];
  const dayElemIdx = elements.indexOf(dayInfo.element);
  const targetElemIdx = elements.indexOf(targetInfo.element);
  const diff = (targetElemIdx - dayElemIdx + 5) % 5;

  // Âm gặp Âm, Dương gặp Dương (Cùng dấu) => Tỷ, Thực, T.Tài, Sát, Kiêu
  // Âm gặp Dương, Dương gặp Âm (Khác dấu) => Kiếp, Thương, C.Tài, Quan, Ấn
  const samePolarity = dayInfo.polarity === targetInfo.polarity;

  if (diff === 0) return samePolarity ? "Tỷ" : "Kiếp";
  if (diff === 1) return samePolarity ? "Thực" : "Thương";
  if (diff === 2) return samePolarity ? "T.Tài" : "C.Tài";
  if (diff === 3) return samePolarity ? "Sát" : "Quan";
  if (diff === 4) return samePolarity ? "Kiêu" : "Ấn";

  return "";
}

const ZHI_XUNG: Record<string, string> = {
  Tý: "Ngọ",
  Ngọ: "Tý",
  Sửu: "Mùi",
  Mùi: "Sửu",
  Dần: "Thân",
  Thân: "Dần",
  Mão: "Dậu",
  Dậu: "Mão",
  Thìn: "Tuất",
  Tuất: "Thìn",
  Tỵ: "Hợi",
  Hợi: "Tỵ",
};

const ZHI_HOP: Record<string, string> = {
  Tý: "Sửu",
  Sửu: "Tý",
  Dần: "Hợi",
  Hợi: "Dần",
  Mão: "Tuất",
  Tuất: "Mão",
  Thìn: "Dậu",
  Dậu: "Thìn",
  Tỵ: "Thân",
  Thân: "Tỵ",
  Ngọ: "Mùi",
  Mùi: "Ngọ",
};

const GAN_HOP: Record<string, string> = {
  Giáp: "Kỷ",
  Kỷ: "Giáp",
  Ất: "Canh",
  Canh: "Ất",
  Bính: "Tân",
  Tân: "Bính",
  Đinh: "Nhâm",
  Nhâm: "Đinh",
  Mậu: "Quý",
  Quý: "Mậu",
};

const ELEMENT_KHAC: Record<string, string> = {
  Mộc: "Thổ",
  Thổ: "Thủy",
  Thủy: "Hỏa",
  Hỏa: "Kim",
  Kim: "Mộc",
};

function isThienKhacDiaXung(g1: string, z1: string, g2: string, z2: string) {
  if (ZHI_XUNG[z1] !== z2) return false;
  const e1 = GAN_INFO[g1]?.element;
  const e2 = GAN_INFO[g2]?.element;
  return ELEMENT_KHAC[e1] === e2 || ELEMENT_KHAC[e2] === e1;
}

function isThienHopDiaHop(g1: string, z1: string, g2: string, z2: string) {
  return GAN_HOP[g1] === g2 && ZHI_HOP[z1] === z2;
}

function getInteractionBgClass(gan: string, zhi: string, pillars: any[]) {
  const isTKDX = pillars.some((p) =>
    isThienKhacDiaXung(gan, zhi, p.gan, p.zhi),
  );
  const isTHDH = pillars.some((p) => isThienHopDiaHop(gan, zhi, p.gan, p.zhi));
  if (isTKDX) return "bg-[#FADBD8]"; // Soft Red for Clash
  if (isTHDH) return "bg-[#D1F2EB]"; // Soft Green for Harmony
  return "";
}

function getInteractionTextClass(gan: string, zhi: string, pillars: any[]) {
  const isTKDX = pillars.some((p) =>
    isThienKhacDiaXung(gan, zhi, p.gan, p.zhi),
  );
  const isTHDH = pillars.some((p) => isThienHopDiaHop(gan, zhi, p.gan, p.zhi));
  if (isTKDX || isTHDH) return "text-slate-900 font-bold";
  return "text-slate-500 font-medium";
}

function getThapThanClass(dayElement: string, targetElement: string) {
  if (!dayElement || !targetElement) return "";
  const elements = ["Mộc", "Hỏa", "Thổ", "Kim", "Thủy"];
  const dayIdx = elements.indexOf(dayElement);
  const targetIdx = elements.indexOf(targetElement);
  const diff = (targetIdx - dayIdx + 5) % 5;

  switch (diff) {
    case 0:
      return "Tỷ Kiếp";
    case 1:
      return "Thực Thương";
    case 2:
      return "Tài Tinh";
    case 3:
      return "Quan Sát";
    case 4:
      return "Ấn Tinh";
    default:
      return "";
  }
}

const NINE_STAR_MAP: Record<string, string> = {
  一: "1",
  二: "2",
  三: "3",
  四: "4",
  五: "5",
  六: "6",
  七: "7",
  八: "8",
  九: "9",
};

const NAYIN_MAP: Record<string, string> = {
  海中金: "Hải Trung Kim",
  炉中火: "Lư Trung Hỏa",
  大林木: "Đại Lâm Mộc",
  路旁土: "Lộ Bàng Thổ",
  剑锋金: "Kiếm Phong Kim",
  山头火: "Sơn Đầu Hỏa",
  涧下水: "Giản Hạ Thủy",
  城头土: "Thành Đầu Thổ",
  白蜡金: "Bạch Lạp Kim",
  杨柳木: "Dương Liễu Mộc",
  泉中水: "Tuyền Trung Thủy",
  屋上土: "Ốc Thượng Thổ",
  霹雳火: "Tích Lịch Hỏa",
  松柏木: "Tùng Bách Mộc",
  长流水: "Trường Lưu Thủy",
  沙中金: "Sa Trung Kim",
  山下火: "Sơn Hạ Hỏa",
  平地木: "Bình Địa Mộc",
  壁上土: "Bích Thượng Thổ",
  金箔金: "Kim Bạch Kim",
  覆灯火: "Phúc Đăng Hỏa",
  天河水: "Thiên Hà Thủy",
  大驿土: "Đại Dịch Thổ",
  钗钏金: "Thoa Xuyến Kim",
  桑柘木: "Tang Đố Mộc",
  大溪水: "Đại Khê Thủy",
  沙中土: "Sa Trung Thổ",
  天上火: "Thiên Thượng Hỏa",
  石榴木: "Thạch Lựu Mộc",
  大海水: "Đại Hải Thủy",
  "Giản Hạ Thủy": "Giản Hạ Thủy",
  "Tuyền Trung Thủy": "Tuyền Trung Thủy",
  "Trường Lưu Thủy": "Trường Lưu Thủy",
  "Thiên Hà Thủy": "Thiên Hà Thủy",
  "Đại Khê Thủy": "Đại Khê Thủy",
  "Đại Hải Thủy": "Đại Hải Thủy",
  "Sơn Đầu Hỏa": "Sơn Đầu Hỏa",
  "Sơn Hạ Hỏa": "Sơn Hạ Hỏa",
  "Lư Trung Hỏa": "Lư Trung Hỏa",
  "Tích Lịch Hỏa": "Tích Lịch Hỏa",
  "Thiên Thượng Hỏa": "Thiên Thượng Hỏa",
  "Phúc Đăng Hỏa": "Phúc Đăng Hỏa",
  "Kiếm Phong Kim": "Kiếm Phong Kim",
  "Bạch Lạp Kim": "Bạch Lạp Kim",
  "Sa Trung Kim": "Sa Trung Kim",
  "Kim Bạch Kim": "Kim Bạch Kim",
  "Thoa Xuyến Kim": "Thoa Xuyến Kim",
  "Hải Trung Kim": "Hải Trung Kim",
  "Đại Lâm Mộc": "Đại Lâm Mộc",
  "Tùng Bách Mộc": "Tùng Bách Mộc",
  "Dương Liễu Mộc": "Dương Liễu Mộc",
  "Bình Địa Mộc": "Bình Địa Mộc",
  "Tang Đố Mộc": "Tang Đố Mộc",
  "Thạch Lựu Mộc": "Thạch Lựu Mộc",
  "Lộ Bàng Thổ": "Lộ Bàng Thổ",
  "Thành Đầu Thổ": "Thành Đầu Thổ",
  "Ốc Thượng Thổ": "Ốc Thượng Thổ",
  "Bích Thượng Thổ": "Bích Thượng Thổ",
  "Đại Dịch Thổ": "Đại Dịch Thổ",
  "Sa Trung Thổ": "Sa Trung Thổ",
};

const ELEMENT_COLORS: Record<string, string> = {
  Kim: "#999",
  Mộc: "#10b981",
  Thủy: "#3b82f6",
  Hỏa: "#ef4444",
  Thổ: "#f59e0b",
};

function getThaiNguyen(monthGan: string, monthZhi: string) {
  const ganIdx = (GANS.indexOf(monthGan) + 1) % 10;
  const zhiIdx = (ZHIS.indexOf(monthZhi) + 3) % 12;
  return `${GANS[ganIdx]} ${ZHIS[zhiIdx]}`;
}

function getMenhCung(monthZhiIdx: number, hourZhiIdx: number, yearGan: string) {
  // Mệnh Cung calculation starting index from Dần (寅) = 1
  // ZHIS: Tý=0, Sửu=1, Dần=2, Mão=3, Thìn=4, Tị=5, Ngọ=6, Mùi=7, Thân=8, Dậu=9, Tuất=10, Hợi=11
  const m = ((monthZhiIdx - 2 + 12) % 12) + 1;
  const h = ((hourZhiIdx - 2 + 12) % 12) + 1;
  const sum = m + h;
  let res = sum <= 14 ? 14 - sum : 26 - sum;
  if (res === 0) res = 12;

  // Convert back to ZHIS index (Dần=1 -> index 2)
  const branchIdx = (res + 1) % 12;
  const branch = ZHIS[branchIdx];

  const yearGanIdx = GANS.indexOf(yearGan);
  const month1CanIdx = ((yearGanIdx % 5) * 2 + 2) % 10;
  const diff = (branchIdx - 2 + 12) % 12;
  const stemIdx = (month1CanIdx + diff) % 10;
  const stem = GANS[stemIdx];

  return `${stem} ${branch}`;
}

function getKhongVong(gan: string, zhi: string) {
  const gIdx = GANS.indexOf(gan);
  const zIdx = ZHIS.indexOf(zhi);
  let res = zIdx - gIdx;
  if (res < 0) res += 12;
  const kv1 = (res + 10) % 12;
  const kv2 = (res + 11) % 12;
  return `${ZHIS[kv1]} - ${ZHIS[kv2]}`;
}

function getShenSha(
  dayGan: string,
  yearZhi: string,
  monthZhi: string,
  dayZhi: string,
  hourZhi: string,
  yearGan: string,
  pillars: any[],
) {
  const stars: Record<string, string[]> = {
    year: [],
    month: [],
    day: [],
    hour: [],
  };

  const zhis = [yearZhi, monthZhi, dayZhi, hourZhi];
  const gans = [pillars[0].gan, pillars[1].gan, pillars[2].gan, pillars[3].gan];
  const keys: ("year" | "month" | "day" | "hour")[] = [
    "year",
    "month",
    "day",
    "hour",
  ];

  // 1. Thiên Ất Quý Nhân (Nhật Can hoặc Niên Can)
  const thienAtTable: Record<string, string[]> = {
    Giáp: ["Sửu", "Mùi"],
    Mậu: ["Sửu", "Mùi"],
    Ất: ["Tý", "Thân"],
    Kỷ: ["Tý", "Thân"],
    Bính: ["Hợi", "Dậu"],
    Đinh: ["Hợi", "Dậu"],
    Canh: ["Dần", "Ngọ"],
    Tân: ["Dần", "Ngọ"],
    Nhâm: ["Mão", "Tỵ"],
    Quý: ["Mão", "Tỵ"],
  };
  zhis.forEach((z, i) => {
    if (thienAtTable[dayGan]?.includes(z)) stars[keys[i]].push("Thiên Ất QN");
    if (thienAtTable[yearGan]?.includes(z))
      stars[keys[i]].push("Niên Quý Nhân");
  });

  // 2. Thiên Đức Quý Nhân (Chi Tháng tra Can/Chi)
  const thienDucTable: Record<string, string> = {
    Tý: "Tỵ",
    Sửu: "Canh",
    Dần: "Đinh",
    Mão: "Thân",
    Thìn: "Nhâm",
    Tỵ: "Tân",
    Ngọ: "Hợi",
    Mùi: "Giáp",
    Thân: "Quý",
    Dậu: "Dần",
    Tuất: "Bính",
    Hợi: "Ất",
  };
  const tdVal = thienDucTable[monthZhi];
  zhis.forEach((z, i) => {
    if (z === tdVal || gans[i] === tdVal) stars[keys[i]].push("Thiên Đức");
  });

  // 3. Nguyệt Đức Quý Nhân (Chi Tháng tra Thiên Can)
  const nguyetDucTable: Record<string, string> = {
    Dần: "Bính",
    Ngọ: "Bính",
    Tuất: "Bính",
    Thân: "Nhâm",
    Tý: "Nhâm",
    Thìn: "Nhâm",
    Hợi: "Giáp",
    Mão: "Giáp",
    Mùi: "Giáp",
    Tỵ: "Canh",
    Dậu: "Canh",
    Sửu: "Canh",
  };
  const ndVal = nguyetDucTable[monthZhi];
  gans.forEach((g, i) => {
    if (g === ndVal) stars[keys[i]].push("Nguyệt Đức");
  });

  // 4. Hoa Cái (Chi Ngày hoặc Chi Năm)
  // User Prompt rules: Dần Ngọ Tuất -> Tuất, Thân Tý Thìn -> Tuất, Tỵ Dậu Sửu -> Thìn, Hợi Mão Mùi -> Ngọ
  const hoaCaiRule = (zhi: string) => {
    if (["Dần", "Ngọ", "Tuất"].includes(zhi)) return "Tuất";
    if (["Thân", "Tý", "Thìn"].includes(zhi)) return "Tuất";
    if (["Tỵ", "Dậu", "Sửu"].includes(zhi)) return "Thìn";
    if (["Hợi", "Mão", "Mùi"].includes(zhi)) return "Ngọ";
    return "";
  };
  const hcDay = hoaCaiRule(dayZhi);
  const hcYear = hoaCaiRule(yearZhi);
  zhis.forEach((z, i) => {
    if (z === hcDay || z === hcYear) stars[keys[i]].push("Hoa Cái");
  });

  // 5. Đào Hoa (Chi Ngày hoặc Chi Năm)
  const daoHoaRule = (zhi: string) => {
    if (["Dần", "Ngọ", "Tuất"].includes(zhi)) return "Mão";
    if (["Thân", "Tý", "Thìn"].includes(zhi)) return "Dậu";
    if (["Tỵ", "Dậu", "Sửu"].includes(zhi)) return "Tý";
    if (["Hợi", "Mão", "Mùi"].includes(zhi)) return "Ngọ";
    return "";
  };
  const dhDay = daoHoaRule(dayZhi);
  const dhYear = daoHoaRule(yearZhi);
  zhis.forEach((z, i) => {
    if (z === dhDay || z === dhYear) stars[keys[i]].push("Đào Hoa");
  });

  // 6. Kiếp Sát
  const kietSatRule = (zhi: string) => {
    if (["Dần", "Ngọ", "Tuất"].includes(zhi)) return "Hợi";
    if (["Thân", "Tý", "Thìn"].includes(zhi)) return "Tỵ";
    if (["Hợi", "Mão", "Mùi"].includes(zhi)) return "Thân";
    if (["Tỵ", "Dậu", "Sửu"].includes(zhi)) return "Dần";
    return "";
  };
  const ksDay = kietSatRule(dayZhi);
  const ksYear = kietSatRule(yearZhi);
  zhis.forEach((z, i) => {
    if (z === ksDay || z === ksYear) stars[keys[i]].push("Kiếp Sát");
  });

  // 7. Không Vong (Nhật Trụ tuần)
  const dayIndex = GANS.indexOf(dayGan);
  const dayZhiIndex = ZHIS.indexOf(dayZhi);
  const kvStart = (dayZhiIndex - dayIndex + 12) % 12;
  const kv1 = ZHIS[(kvStart + 10) % 12];
  const kv2 = ZHIS[(kvStart + 11) % 12];
  zhis.forEach((z, i) => {
    if (z === kv1 || z === kv2) stars[keys[i]].push("Không Vong");
  });

  // 8. Thái Tuế (An tại Chi Năm và bất kỳ trụ nào có Chi trùng với Chi Năm)
  zhis.forEach((z, i) => {
    if (z === yearZhi) stars[keys[i]].push("Thái Tuế");
  });

  // Văn Xương / Học Sỹ
  const vanXuongMap: Record<string, string> = {
    Giáp: "Tỵ",
    Ất: "Ngọ",
    Bính: "Thân",
    Đinh: "Dậu",
    Mậu: "Thân",
    Kỷ: "Dậu",
    Canh: "Hợi",
    Tân: "Tý",
    Nhâm: "Dần",
    Quý: "Mão",
  };
  zhis.forEach((z, i) => {
    if (z === vanXuongMap[dayGan]) stars[keys[i]].push("Văn Xương");
    if (z === vanXuongMap[yearGan]) stars[keys[i]].push("Học Sỹ");
  });

  // Tuế Lộc / Lộc Thần
  const locThanMap: Record<string, string> = {
    Giáp: "Dần",
    Ất: "Mão",
    Bính: "Tỵ",
    Đinh: "Ngọ",
    Mậu: "Tỵ",
    Kỷ: "Ngọ",
    Canh: "Thân",
    Tân: "Dậu",
    Nhâm: "Hợi",
    Quý: "Tý",
  };
  zhis.forEach((z, i) => {
    if (z === locThanMap[dayGan]) stars[keys[i]].push("Lộc Thần");
    if (z === locThanMap[yearGan]) stars[keys[i]].push("Tuế Lộc");
  });

  // Hồng Loan
  const hongLoanMap: Record<string, string> = {
    Tý: "Mão",
    Sửu: "Dần",
    Dần: "Sửu",
    Mão: "Tý",
    Thìn: "Hợi",
    Tỵ: "Tuất",
    Ngọ: "Dậu",
    Mùi: "Thân",
    Thân: "Mùi",
    Dậu: "Ngọ",
    Tuất: "Tỵ",
    Hợi: "Thìn",
  };
  zhis.forEach((z, i) => {
    if (z === hongLoanMap[yearZhi]) stars[keys[i]].push("Hồng Loan");
  });

  // Cô Thần - Quả Tú
  const coThanMap: Record<string, string> = {
    Dần: "Tỵ",
    Mão: "Tỵ",
    Thìn: "Tỵ",
    Tỵ: "Thân",
    Ngọ: "Thân",
    Mùi: "Thân",
    Thân: "Hợi",
    Dậu: "Hợi",
    Tuất: "Hợi",
    Hợi: "Dần",
    Tý: "Dần",
    Sửu: "Dần",
  };
  const quaTuMap: Record<string, string> = {
    Dần: "Sửu",
    Mão: "Sửu",
    Thìn: "Sửu",
    Tỵ: "Thìn",
    Ngọ: "Thìn",
    Mùi: "Thìn",
    Thân: "Mùi",
    Dậu: "Mùi",
    Tuất: "Mùi",
    Hợi: "Tuất",
    Tý: "Tuất",
    Sửu: "Tuất",
  };
  zhis.forEach((z, i) => {
    if (z === coThanMap[yearZhi]) stars[keys[i]].push("Cô Thần");
    if (z === quaTuMap[yearZhi]) stars[keys[i]].push("Quả Tú");
  });

  // Tướng Tinh
  const tuongTinhTable: Record<string, string> = {
    Dần: "Ngọ",
    Ngọ: "Ngọ",
    Tuất: "Ngọ",
    Thân: "Tý",
    Tý: "Tý",
    Thìn: "Tý",
    Hợi: "Mão",
    Mão: "Mão",
    Mùi: "Mão",
    Tỵ: "Dậu",
    Dậu: "Dậu",
    Sửu: "Dậu",
  };
  const ttDay = tuongTinhTable[dayZhi];
  const ttYear = tuongTinhTable[yearZhi];
  zhis.forEach((z, i) => {
    if (z === ttDay || z === ttYear) stars[keys[i]].push("Tướng Tinh");
  });

  // Quan Phù (Vòng Thái Tuế - vị trí thứ 5)
  const yearZhiIdx = ZHIS.indexOf(yearZhi);
  zhis.forEach((z, i) => {
    const zIdx = ZHIS.indexOf(z);
    const diff = (zIdx - yearZhiIdx + 12) % 12;
    if (diff === 4) stars[keys[i]].push("Quan Phù");
  });

  // Dịch Mã (Standard)
  const dichMaRule = (zhi: string) => {
    if (["Dần", "Ngọ", "Tuất"].includes(zhi)) return "Thân";
    if (["Thân", "Tý", "Thìn"].includes(zhi)) return "Dần";
    if (["Hợi", "Mão", "Mùi"].includes(zhi)) return "Tỵ";
    if (["Tỵ", "Dậu", "Sửu"].includes(zhi)) return "Hợi";
    return "";
  };
  const dmDay = dichMaRule(dayZhi);
  const dmYear = dichMaRule(yearZhi);
  zhis.forEach((z, i) => {
    if (z === dmDay || z === dmYear) stars[keys[i]].push("Dịch Mã");
  });

  return stars;
}

const getPhiCung = (starStr: string) => {
  const firstChar = starStr.charAt(0);
  return NINE_STAR_MAP[firstChar] || starStr;
};

const getMang = (nayinStr: string) => {
  const vietName = NAYIN_MAP[nayinStr] || nayinStr;
  if (vietName.endsWith("Kim")) return "Kim";
  if (vietName.endsWith("Mộc")) return "Mộc";
  if (vietName.endsWith("Thủy")) return "Thủy";
  if (vietName.endsWith("Hỏa")) return "Hỏa";
  if (vietName.endsWith("Thổ")) return "Thổ";
  return vietName;
};

const formatPhiCung = (numStr: string, gender?: "male" | "female") => {
  const num = parseInt(numStr);
  if (isNaN(num)) return numStr;

  const map: Record<number, string> = {
    1: "Khảm",
    2: "Khôn",
    3: "Chấn",
    4: "Tốn",
    6: "Càn",
    7: "Đoài",
    8: "Cấn",
    9: "Ly",
  };

  if (num === 5) {
    if (gender === "male") return "Khôn";
    if (gender === "female") return "Cấn";
    return "Khôn/Cấn";
  }

  return map[num] || numStr;
};

const getSinhCungTrigram = (canIndex: number, chiIndex: number): string => {
  // Map of Giáp Chi Index -> { startNum, fallbackTrigram }
  const giapMap: Record<number, { start: number; fallback: string }> = {
    0: { start: 3, fallback: "Khảm" }, // Giáp Tý
    10: { start: 6, fallback: "Ly" }, // Giáp Tuất
    8: { start: 2, fallback: "Chấn" }, // Giáp Thân
    6: { start: 9, fallback: "Cấn" }, // Giáp Ngọ
    4: { start: 4, fallback: "Đoài" }, // Giáp Thìn
    2: { start: 8, fallback: "Khôn" }, // Giáp Dần
  };

  const giapChiIndex = (chiIndex - canIndex + 12) % 12;
  const giapInfo = giapMap[giapChiIndex];

  if (!giapInfo) return "";

  let targetNum = (giapInfo.start + canIndex) % 9;
  if (targetNum === 0) targetNum = 9;

  if (targetNum === 5) {
    return giapInfo.fallback;
  }

  const standardTrigramMap: Record<number, string> = {
    1: "Khảm",
    2: "Khôn",
    3: "Chấn",
    4: "Tốn",
    6: "Càn",
    7: "Đoài",
    8: "Cấn",
    9: "Ly",
  };

  return standardTrigramMap[targetNum] || "";
};

const JIE_QI_MAP: Record<string, string> = {
  立春: "Lập Xuân",
  雨水: "Vũ Thủy",
  惊蛰: "Kinh Trập",
  春分: "Xuân Phân",
  清明: "Thanh Minh",
  谷雨: "Cốc Vũ",
  立夏: "Lập Hạ",
  小满: "Tiểu Mãn",
  芒种: "Mang Chủng",
  夏至: "Hạ Chí",
  小暑: "Tiểu Thử",
  大暑: "Đại Thử",
  立秋: "Lập Thu",
  处暑: "Xử Thử",
  白露: "Bạch Lộ",
  秋分: "Thu Phân",
  寒露: "Hàn Lộ",
  霜降: "Sương Giáng",
  立冬: "Lập Đông",
  小雪: "Tiểu Tuyết",
  大雪: "Đại Tuyết",
  冬至: "Đông Chí",
  小寒: "Tiểu Hàn",
  大寒: "Đại Hàn",
};

const DAY_PHI_CUNG_CONFIG: Record<string, { start: number; dir: 1 | -1 }> = {
  冬至: { start: 1, dir: 1 },
  小寒: { start: 1, dir: 1 },
  大寒: { start: 1, dir: 1 },
  立春: { start: 1, dir: 1 },
  雨水: { start: 7, dir: 1 },
  惊蛰: { start: 7, dir: 1 },
  春分: { start: 7, dir: 1 },
  清明: { start: 7, dir: 1 },
  谷雨: { start: 4, dir: 1 },
  立夏: { start: 4, dir: 1 },
  小满: { start: 4, dir: 1 },
  芒种: { start: 4, dir: 1 },
  夏至: { start: 9, dir: -1 },
  小暑: { start: 9, dir: -1 },
  大暑: { start: 9, dir: -1 },
  立秋: { start: 9, dir: -1 },
  处暑: { start: 3, dir: -1 },
  白露: { start: 3, dir: -1 },
  秋分: { start: 3, dir: -1 },
  寒露: { start: 3, dir: -1 },
  霜降: { start: 6, dir: -1 },
  立冬: { start: 6, dir: -1 },
  小雪: { start: 6, dir: -1 },
  大雪: { start: 6, dir: -1 },
};

const getCustomDayPhiCung = (lunar: any) => {
  const jieQi = lunar.getPrevJieQi(true).getName();
  const dayIndex = LunarUtil.getJiaZiIndex(lunar.getDayInGanZhi());
  const config = DAY_PHI_CUNG_CONFIG[jieQi];
  if (!config) return "";

  let starNum;
  if (config.dir === 1) {
    starNum = ((config.start - 1 + dayIndex) % 9) + 1;
  } else {
    starNum = ((config.start - 1 - (dayIndex % 9) + 9) % 9) + 1;
  }

  return starNum.toString();
};

const getCustomMonthPhiCung = (lunar: any) => {
  const yearZhi = lunar.getYearZhi();
  const lunarMonth = Math.abs(lunar.getMonth());

  let startStar = 0;
  // Tý (子), Ngọ (午), Mão (卯), Dậu (酉)
  if (["子", "午", "卯", "酉", "Tý", "Ngọ", "Mão", "Dậu"].includes(yearZhi))
    startStar = 8;
  // Thìn (辰), Tuất (戌), Sửu (丑), Mùi (未)
  else if (
    ["辰", "戌", "丑", "未", "Thìn", "Tuất", "Sửu", "Mùi"].includes(yearZhi)
  )
    startStar = 5;
  // Dần (寅), Thân (申), Tỵ (巳), Hợi (亥)
  else if (
    ["寅", "申", "巳", "亥", "Dần", "Thân", "Tỵ", "Hợi"].includes(yearZhi)
  )
    startStar = 2;

  let starNum = startStar - (lunarMonth - 1);
  while (starNum <= 0) starNum += 9;
  while (starNum > 9) starNum -= 9;

  return starNum.toString();
};

function getLunarYearGanZhi(lunarYear: number): string {
  const yearCanIndex = (lunarYear - 4) % 10;
  const normalizedYearCanIndex =
    yearCanIndex < 0 ? yearCanIndex + 10 : yearCanIndex;
  const yearChiIndex = (lunarYear - 4) % 12;
  const normalizedYearChiIndex =
    yearChiIndex < 0 ? yearChiIndex + 12 : yearChiIndex;

  return `${GANS[normalizedYearCanIndex]} ${ZHIS[normalizedYearChiIndex]}`;
}

function getLunarMonthGanZhi(lunarYear: number, lunarMonth: number): string {
  const yearCanIndex = (lunarYear - 4) % 10;
  const normalizedYearCanIndex =
    yearCanIndex < 0 ? yearCanIndex + 10 : yearCanIndex;

  const month1CanIndex = ((normalizedYearCanIndex % 5) * 2 + 2) % 10;
  const monthCanIndex = (month1CanIndex + lunarMonth - 1) % 10;
  const monthChiIndex = (lunarMonth + 1) % 12;

  return `${GANS[monthCanIndex]} ${ZHIS[monthChiIndex]}`;
}

export const renderColoredCanChi = (text: string | undefined) => {
  if (!text) return null;
  const parts = text.split(" ");
  return (
    <div className="flex justify-center gap-1 font-sans not-italic">
      {parts.map((part, i) => {
        const info = GAN_INFO[part] || ZHI_INFO[part];
        const color = info ? ELEMENT_COLORS[info.element] : "inherit";
        return (
          <span key={i} style={{ color }} className="not-italic font-bold">
            {part}
          </span>
        );
      })}
    </div>
  );
};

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
    .join(" ");
};

const TRIGRAMS: Record<number, string> = {
  0: "Càn",
  1: "Đoài",
  2: "Ly",
  3: "Chấn",
  4: "Tốn",
  5: "Khảm",
  6: "Cấn",
  7: "Khôn",
};

const TRIGRAM_STEMS: Record<number, string> = {
  0: "Giáp",
  1: "Đinh",
  2: "Kỷ",
  3: "Canh",
  4: "Tân",
  5: "Mậu",
  6: "Bính",
  7: "Ất",
};

const TRIGRAM_LINES = {
  0: {
    lower: [
      { chi: "Tý", element: "Thủy" },
      { chi: "Dần", element: "Mộc" },
      { chi: "Thìn", element: "Thổ" },
    ],
    upper: [
      { chi: "Ngọ", element: "Hỏa" },
      { chi: "Thân", element: "Kim" },
      { chi: "Tuất", element: "Thổ" },
    ],
    binary: [1, 1, 1],
  },
  1: {
    lower: [
      { chi: "Tỵ", element: "Hỏa" },
      { chi: "Mão", element: "Mộc" },
      { chi: "Sửu", element: "Thổ" },
    ],
    upper: [
      { chi: "Hợi", element: "Thủy" },
      { chi: "Dậu", element: "Kim" },
      { chi: "Mùi", element: "Thổ" },
    ],
    binary: [1, 1, 0],
  },
  2: {
    lower: [
      { chi: "Mão", element: "Mộc" },
      { chi: "Sửu", element: "Thổ" },
      { chi: "Hợi", element: "Thủy" },
    ],
    upper: [
      { chi: "Dậu", element: "Kim" },
      { chi: "Mùi", element: "Thổ" },
      { chi: "Tỵ", element: "Hỏa" },
    ],
    binary: [1, 0, 1],
  },
  3: {
    lower: [
      { chi: "Ngọ", element: "Hỏa" },
      { chi: "Thân", element: "Kim" },
      { chi: "Tuất", element: "Thổ" },
    ],
    upper: [
      { chi: "Tý", element: "Thủy" },
      { chi: "Dần", element: "Mộc" },
      { chi: "Thìn", element: "Thổ" },
    ],
    binary: [1, 0, 0],
  },
  4: {
    lower: [
      { chi: "Sửu", element: "Thổ" },
      { chi: "Hợi", element: "Thủy" },
      { chi: "Dậu", element: "Kim" },
    ],
    upper: [
      { chi: "Mùi", element: "Thổ" },
      { chi: "Tỵ", element: "Hỏa" },
      { chi: "Mão", element: "Mộc" },
    ],
    binary: [0, 1, 1],
  },
  5: {
    lower: [
      { chi: "Dần", element: "Mộc" },
      { chi: "Thìn", element: "Thổ" },
      { chi: "Ngọ", element: "Hỏa" },
    ],
    upper: [
      { chi: "Thân", element: "Kim" },
      { chi: "Tuất", element: "Thổ" },
      { chi: "Tý", element: "Thủy" },
    ],
    binary: [0, 1, 0],
  },
  6: {
    lower: [
      { chi: "Thìn", element: "Thổ" },
      { chi: "Ngọ", element: "Hỏa" },
      { chi: "Thân", element: "Kim" },
    ],
    upper: [
      { chi: "Tuất", element: "Thổ" },
      { chi: "Tý", element: "Thủy" },
      { chi: "Dần", element: "Mộc" },
    ],
    binary: [0, 0, 1],
  },
  7: {
    lower: [
      { chi: "Mùi", element: "Thổ" },
      { chi: "Tỵ", element: "Hỏa" },
      { chi: "Mão", element: "Mộc" },
    ],
    upper: [
      { chi: "Sửu", element: "Thổ" },
      { chi: "Hợi", element: "Thủy" },
      { chi: "Dậu", element: "Kim" },
    ],
    binary: [0, 0, 0],
  },
};

const HEXAGRAM_NAMES: Record<string, string> = {
  "0,0": "Bát Thuần Càn",
  "0,1": "Thiên Trạch Lý",
  "0,2": "Thiên Hỏa Đồng Nhân",
  "0,3": "Thiên Lôi Vô Vọng",
  "0,4": "Thiên Phong Cấu",
  "0,5": "Thiên Thủy Tụng",
  "0,6": "Thiên Sơn Độn",
  "0,7": "Thiên Địa Bĩ",
  "1,0": "Trạch Thiên Quải",
  "1,1": "Bát Thuần Đoài",
  "1,2": "Trạch Hỏa Cách",
  "1,3": "Trạch Lôi Tùy",
  "1,4": "Trạch Phong Đại Quá",
  "1,5": "Trạch Thủy Khốn",
  "1,6": "Trạch Sơn Hàm",
  "1,7": "Trạch Địa Tụy",
  "2,0": "Hỏa Thiên Đại Hữu",
  "2,1": "Hỏa Trạch Khuê",
  "2,2": "Bát Thuần Ly",
  "2,3": "Hỏa Lôi Phệ Hạp",
  "2,4": "Hỏa Phong Đỉnh",
  "2,5": "Hỏa Thủy Vị Tế",
  "2,6": "Hỏa Sơn Lữ",
  "2,7": "Hỏa Địa Tấn",
  "3,0": "Lôi Thiên Đại Tráng",
  "3,1": "Lôi Trạch Quy Muội",
  "3,2": "Lôi Hỏa Phong",
  "3,3": "Bát Thuần Chấn",
  "3,4": "Lôi Phong Hằng",
  "3,5": "Lôi Thủy Giải",
  "3,6": "Lôi Sơn Tiểu Quá",
  "3,7": "Lôi Địa Dự",
  "4,0": "Phong Thiên Tiểu Súc",
  "4,1": "Phong Trạch Trung Phu",
  "4,2": "Phong Hỏa Gia Nhân",
  "4,3": "Phong Lôi Ích",
  "4,4": "Bát Thuần Tốn",
  "4,5": "Phong Thủy Hoán",
  "4,6": "Phong Sơn Tiệm",
  "4,7": "Phong Địa Quan",
  "5,0": "Thủy Thiên Nhu",
  "5,1": "Thủy Trạch Tiết",
  "5,2": "Thủy Hỏa Ký Tế",
  "5,3": "Thủy Lôi Truân",
  "5,4": "Thủy Phong Tỉnh",
  "5,5": "Bát Thuần Khảm",
  "5,6": "Thủy Sơn Kiển",
  "5,7": "Thủy Địa Tỷ",
  "6,0": "Sơn Thiên Đại Súc",
  "6,1": "Sơn Trạch Tổn",
  "6,2": "Sơn Hỏa Bí",
  "6,3": "Sơn Lôi Di",
  "6,4": "Sơn Phong Cổ",
  "6,5": "Sơn Thủy Mông",
  "6,6": "Bát Thuần Cấn",
  "6,7": "Sơn Địa Bác",
  "7,0": "Địa Thiên Thái",
  "7,1": "Địa Trạch Lâm",
  "7,2": "Địa Hỏa Minh Di",
  "7,3": "Địa Lôi Phục",
  "7,4": "Địa Phong Thăng",
  "7,5": "Địa Thủy Sư",
  "7,6": "Địa Sơn Khiêm",
  "7,7": "Bát Thuần Khôn",
};

const PALACES = [
  {
    palace: 0,
    element: "Kim",
    hexagrams: [
      [0, 0],
      [0, 4],
      [0, 6],
      [0, 7],
      [4, 7],
      [6, 7],
      [2, 7],
      [2, 0],
    ],
  },
  {
    palace: 1,
    element: "Kim",
    hexagrams: [
      [1, 1],
      [1, 5],
      [1, 7],
      [1, 6],
      [5, 6],
      [7, 6],
      [3, 6],
      [3, 1],
    ],
  },
  {
    palace: 2,
    element: "Hỏa",
    hexagrams: [
      [2, 2],
      [2, 6],
      [2, 4],
      [2, 5],
      [6, 5],
      [4, 5],
      [0, 5],
      [0, 2],
    ],
  },
  {
    palace: 3,
    element: "Mộc",
    hexagrams: [
      [3, 3],
      [3, 7],
      [3, 5],
      [3, 4],
      [7, 4],
      [5, 4],
      [1, 4],
      [1, 3],
    ],
  },
  {
    palace: 4,
    element: "Mộc",
    hexagrams: [
      [4, 4],
      [4, 0],
      [4, 2],
      [4, 3],
      [0, 3],
      [2, 3],
      [6, 3],
      [6, 4],
    ],
  },
  {
    palace: 5,
    element: "Thủy",
    hexagrams: [
      [5, 5],
      [5, 1],
      [5, 3],
      [5, 2],
      [1, 2],
      [3, 2],
      [7, 2],
      [7, 5],
    ],
  },
  {
    palace: 6,
    element: "Thổ",
    hexagrams: [
      [6, 6],
      [6, 2],
      [6, 0],
      [6, 1],
      [2, 1],
      [0, 1],
      [4, 1],
      [4, 6],
    ],
  },
  {
    palace: 7,
    element: "Thổ",
    hexagrams: [
      [7, 7],
      [7, 3],
      [7, 1],
      [7, 0],
      [3, 0],
      [1, 0],
      [5, 0],
      [5, 7],
    ],
  },
];

const THE_UNG_MAP = [
  { the: 6, ung: 3 },
  { the: 1, ung: 4 },
  { the: 2, ung: 5 },
  { the: 3, ung: 6 },
  { the: 4, ung: 1 },
  { the: 5, ung: 2 },
  { the: 4, ung: 1 },
  { the: 3, ung: 6 },
];

const LUC_THU = ["T.long", "C.tước", "C.trần", "Đ.xà", "B.hổ", "H.vũ"];

const TRIGRAM_ELEMENTS_SIMPLE: Record<string, string> = {
  Khảm: "Thủy",
  Khôn: "Thổ",
  Chấn: "Mộc",
  Tốn: "Mộc",
  Càn: "Kim",
  Đoài: "Kim",
  Cấn: "Thổ",
  Ly: "Hỏa",
};

const TRUONG_SINH_STAGES_ALL = [
  "Trường sinh",
  "Mộc dục",
  "Quan đới",
  "Lâm quan",
  "Đế vượng",
  "Suy",
  "Bệnh",
  "Tử",
  "Mộ",
  "Tuyệt",
  "Thai",
  "Dưỡng",
];

function getPalaceInfo(upper: number, lower: number) {
  for (const p of PALACES) {
    const hexIndex = p.hexagrams.findIndex(
      (h) => h[0] === upper && h[1] === lower,
    );
    if (hexIndex !== -1) {
      return {
        palace: p.palace,
        palaceElement: p.element,
        theLine: THE_UNG_MAP[hexIndex].the,
        ungLine: THE_UNG_MAP[hexIndex].ung,
      };
    }
  }
  return { palace: -1, palaceElement: "", theLine: 0, ungLine: 0 };
}

function getLucThuStartIndex(dayChi: string) {
  switch (dayChi) {
    case "Dần":
    case "Mão":
      return 0;
    case "Tỵ":
    case "Ngọ":
      return 1;
    case "Thìn":
    case "Tuất":
      return 2;
    case "Sửu":
    case "Mùi":
      return 3;
    case "Thân":
    case "Dậu":
      return 4;
    case "Hợi":
    case "Tý":
      return 5;
    default:
      return 0;
  }
}

function getLucThan(lineElement: string, palaceElement: string) {
  if (lineElement === palaceElement) return "HĐ";
  const sinh: Record<string, string> = {
    Kim: "Thủy",
    Thủy: "Mộc",
    Mộc: "Hỏa",
    Hỏa: "Thổ",
    Thổ: "Kim",
  };
  const khac: Record<string, string> = {
    Kim: "Mộc",
    Mộc: "Thổ",
    Thổ: "Thủy",
    Thủy: "Hỏa",
    Hỏa: "Kim",
  };
  if (sinh[lineElement] === palaceElement) return "Phụ";
  if (sinh[palaceElement] === lineElement) return "Tử";
  if (khac[lineElement] === palaceElement) return "QQ";
  if (khac[palaceElement] === lineElement) return "Tài";
  return "";
}

function SmallTrigramIcon({
  trigramIndex,
  color = "black",
}: {
  trigramIndex: number;
  color?: string;
}) {
  const data = TRIGRAM_LINES[trigramIndex as keyof typeof TRIGRAM_LINES];
  if (!data) return null;

  return (
    <div className="flex flex-col gap-0.5 w-[14px] sm:w-[18px] md:w-[24px] opacity-80 my-1">
      {[...data.binary].reverse().map((isYang, i) => (
        <div key={i} className="h-[2px] sm:h-[3px] w-full flex justify-center">
          {isYang ? (
            <div
              className="h-full w-full"
              style={{ backgroundColor: color }}
            ></div>
          ) : (
            <div className="h-full w-full flex justify-between">
              <div
                className="h-full w-[40%]"
                style={{ backgroundColor: color }}
              ></div>
              <div
                className="h-full w-[40%]"
                style={{ backgroundColor: color }}
              ></div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function HexagramDisplay({
  upper,
  lower,
  title,
  interactive = false,
  onLineClick,
  dayChi,
  forcedPalaceElement,
  changingLine,
  movingLines,
  withLucThuSpace = false,
  isChangedView = false,
  narrowWidth = false,
  showStems,
}: {
  upper: number;
  lower: number;
  title?: string;
  interactive?: boolean;
  onLineClick?: (lineNum: number) => void;
  dayChi?: string;
  forcedPalaceElement?: string;
  changingLine?: number;
  movingLines?: Set<number>;
  withLucThuSpace?: boolean;
  isChangedView?: boolean;
  palaceUpper?: number;
  palaceLower?: number;
  narrowWidth?: boolean;
  showStems?: boolean;
}) {
  const upperData = TRIGRAM_LINES[upper as keyof typeof TRIGRAM_LINES];
  const lowerData = TRIGRAM_LINES[lower as keyof typeof TRIGRAM_LINES];

  if (!upperData || !lowerData) return null;

  const palaceInfo = getPalaceInfo(upper, lower);
  const palaceElement = forcedPalaceElement || palaceInfo.palaceElement;
  const theLine = palaceInfo.theLine;
  const ungLine = palaceInfo.ungLine;

  const lines = [
    ...lowerData.lower.map((l, i) => ({
      ...l,
      isYang: lowerData.binary[i] === 1,
      lineNum: i + 1,
    })),
    ...upperData.upper.map((l, i) => ({
      ...l,
      isYang: upperData.binary[i] === 1,
      lineNum: i + 4,
    })),
  ];

  const hexagramName = HEXAGRAM_NAMES[`${upper},${lower}`] || "";
  const palaceName =
    palaceInfo.palace !== -1
      ? TRIGRAMS[palaceInfo.palace as keyof typeof TRIGRAMS]
      : "";
  const is5Cols = !!dayChi || withLucThuSpace;

  let gridColsClasses = "";
  if (isChangedView) {
    gridColsClasses =
      "grid-cols-[0px_10px_38px_32px_36px] sm:grid-cols-[0px_15px_50px_42px_46px] md:grid-cols-[0px_18px_58px_46px_50px] lg:grid-cols-[0px_18px_64px_50px_54px]";
  } else if (is5Cols) {
    gridColsClasses =
      "grid-cols-[32px_12px_38px_30px_32px_36px] sm:grid-cols-[32px_15px_50px_40px_42px_46px] md:grid-cols-[34px_18px_58px_44px_46px_50px] lg:grid-cols-[38px_18px_64px_48px_50px_54px]";
  } else {
    gridColsClasses =
      "grid-cols-[32px_12px_38px_32px_36px] sm:grid-cols-[32px_15px_50px_42px_46px] md:grid-cols-[34px_18px_58px_46px_50px] lg:grid-cols-[38px_18px_64px_50px_54px]";
  }
  const showLucThu = is5Cols && !isChangedView;

  const presentLucThanSet = new Set(
    lines.map((line) => getLucThan(line.element, palaceElement)),
  );
  const allPossibleLucThan: Array<"HĐ" | "Phụ" | "Tử" | "QQ" | "Tài"> = [
    "HĐ",
    "Phụ",
    "Tử",
    "QQ",
    "Tài",
  ];
  const missingLucThan = allPossibleLucThan.filter(
    (lt) => !presentLucThanSet.has(lt) && lt !== "HĐ",
  );

  const phucThanMap: Record<
    number,
    { lucThan: string; chi: string; element: string }
  > = {};
  if (missingLucThan.length > 0 && palaceInfo.palace !== -1 && !isChangedView) {
    const baseUpperData =
      TRIGRAM_LINES[palaceInfo.palace as keyof typeof TRIGRAM_LINES];
    const baseLowerData =
      TRIGRAM_LINES[palaceInfo.palace as keyof typeof TRIGRAM_LINES];
    const baseLines = [
      ...baseLowerData.lower.map((l, i) => ({ ...l, lineNum: i + 1 })),
      ...baseUpperData.upper.map((l, i) => ({ ...l, lineNum: i + 4 })),
    ];

    for (const m of missingLucThan) {
      const foundLine = baseLines.find(
        (l) => getLucThan(l.element, palaceElement) === m,
      );
      if (foundLine) {
        phucThanMap[foundLine.lineNum] = {
          lucThan: m,
          chi: foundLine.chi,
          element: foundLine.element,
        };
      }
    }
  }

  const wrapperClass = `flex flex-col gap-0 mt-1 p-1.5 sm:p-2.5 md:p-3 bg-[#F2F2EB] border border-[#E0DCCE] rounded-xl shadow-xs shrink-0 ${
    isChangedView
      ? "min-w-[145px] sm:min-w-[180px] md:min-w-[205px] max-w-[260px]"
      : "min-w-[215px] sm:min-w-[260px] md:min-w-[290px] lg:min-w-[320px] max-w-[380px]"
  }`;

  return (
    <div className={wrapperClass}>
      <div className="flex flex-col items-center justify-center w-full mb-1 sm:mb-1.5 md:mb-2 px-0.5 text-center shrink-0">
        {title && (
          <div className="text-gray-500 text-[9px] sm:text-[10px] md:text-[11px] uppercase tracking-wider mb-0.5 font-bold">
            {title}
          </div>
        )}
        <div className="text-amber-700 font-extrabold text-[13.5px] sm:text-[15.5px] md:text-[16.5px] lg:text-[18px] uppercase tracking-tight leading-tight line-clamp-1">
          {hexagramName}
        </div>
      </div>
      <div className="flex-1 flex flex-row w-full items-stretch mb-0.5">
        <div className="flex-1 flex flex-col justify-end w-full gap-[5px] sm:gap-[7px] md:gap-[8px] lg:gap-[9px] px-0.5">
          {[...lines].reverse().map((line) => {
            const rawLucThan = getLucThan(line.element, palaceElement);
            const lucThan = rawLucThan === "Phụ" ? "PM" : rawLucThan;
            const phucThanRecord = phucThanMap[line.lineNum];
            const displayPhucThanLucThan =
              phucThanRecord?.lucThan === "Phụ"
                ? "PM"
                : phucThanRecord?.lucThan;

            const lucThuStartIndex = dayChi ? getLucThuStartIndex(dayChi) : 0;
            const lucThu = dayChi
              ? LUC_THU[(lucThuStartIndex + line.lineNum - 1) % 6]
              : "";
            const isThe = line.lineNum === theLine;
            const isUng = line.lineNum === ungLine;
            const isBaseChanging =
              line.lineNum === changingLine ||
              (movingLines && movingLines.has(line.lineNum));

            let bgColor = "bg-slate-800";
            const ringClass = "";
            let shadowClass = "";

            if (isBaseChanging) {
              bgColor = "bg-red-500";
              shadowClass = "shadow-[0_0_5px_rgba(239,68,68,0.5)]";
            } else {
              bgColor = "bg-slate-800";
            }

            return (
              <div
                key={line.lineNum}
                className={`grid justify-center ${gridColsClasses} gap-1 sm:gap-1.5 items-center transition-all ${interactive ? "cursor-pointer hover:bg-amber-50/60 rounded-sm" : ""}`}
                onClick={() =>
                  interactive && onLineClick && onLineClick(line.lineNum)
                }
              >
                <div className="flex items-center justify-center relative w-full h-full">
                  {showStems && !isChangedView && line.lineNum === 5 && (
                    <span className="text-[#B71C1C] font-black text-[11px] sm:text-[12.5px] md:text-[14px] leading-none">
                      {TRIGRAM_STEMS[upper]}
                    </span>
                  )}
                  {showStems && !isChangedView && line.lineNum === 2 && (
                    <span className="text-[#1565C0] font-black text-[11px] sm:text-[12.5px] md:text-[14px] leading-none">
                      {TRIGRAM_STEMS[lower]}
                    </span>
                  )}
                  {showStems &&
                    !isChangedView &&
                    palaceInfo.palace !== -1 &&
                    line.lineNum === 4 && (
                      <div className="absolute top-[100%] mt-[2px] sm:mt-[3px] z-10 scale-[1.15] sm:scale-[1.3] left-[50%] -translate-x-1/2 -translate-y-1/2">
                        <SmallTrigramIcon trigramIndex={palaceInfo.palace} />
                      </div>
                    )}
                </div>
                <div className="text-right text-[9px] sm:text-[10px] md:text-[11.5px] lg:text-[12.5px] font-black text-red-600 leading-none">
                  {isThe ? "T" : isUng ? "Ư" : ""}
                </div>
                <div
                  className={`flex justify-center w-full px-0.5 relative ${!isChangedView ? ringClass : ""}`}
                >
                  {line.isYang ? (
                    <div
                      className={`h-2 sm:h-2.5 md:h-3 w-full transition-all ${bgColor} ${shadowClass} rounded-[1px]`}
                    ></div>
                  ) : (
                    <div className="h-2 sm:h-2.5 md:h-3 w-full flex justify-between">
                      <div
                        className={`h-full w-[43%] transition-all ${bgColor} ${shadowClass} rounded-[1px]`}
                      ></div>
                      <div
                        className={`h-full w-[43%] transition-all ${bgColor} ${shadowClass} rounded-[1px]`}
                      ></div>
                    </div>
                  )}
                </div>
                {showLucThu && (
                  <div className="w-full flex justify-start whitespace-nowrap pr-0.5 text-[9.5px] sm:text-[10.5px] md:text-[11.5px] lg:text-[12.5px] font-bold text-blue-600">
                    {lucThu}
                  </div>
                )}
                <div className="text-left whitespace-nowrap text-[11px] sm:text-[12px] md:text-[13.5px] lg:text-[14.5px] font-black flex flex-row items-center gap-0.5 leading-tight">
                  <span style={{ color: ELEMENT_COLORS[line.element] }}>
                    {lucThan}
                  </span>
                  {phucThanMap[line.lineNum] && (
                    <span
                      className="opacity-75 text-[8.5px] sm:text-[9.5px] md:text-[10.5px] lg:text-[11.5px] font-semibold"
                      style={{
                        color:
                          ELEMENT_COLORS[phucThanMap[line.lineNum].element],
                      }}
                    >
                      ({displayPhucThanLucThan})
                    </span>
                  )}
                </div>
                <div className="text-left whitespace-nowrap text-[11px] sm:text-[12px] md:text-[13.5px] lg:text-[14.5px] font-black flex flex-row items-center gap-0.5 leading-tight">
                  <span style={{ color: ELEMENT_COLORS[line.element] }}>
                    {line.chi}
                  </span>
                  {phucThanMap[line.lineNum] && (
                    <span
                      className="opacity-75 text-[8.5px] sm:text-[9.5px] md:text-[10.5px] lg:text-[11.5px] font-semibold"
                      style={{
                        color:
                          ELEMENT_COLORS[phucThanMap[line.lineNum].element],
                      }}
                    >
                      ({phucThanMap[line.lineNum].chi})
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const CH_TRUC_MAP: Record<string, string> = {
  建: "Kiến",
  除: "Trừ",
  满: "Mãn",
  平: "Bình",
  定: "Định",
  执: "Chấp",
  破: "Phá",
  危: "Nguy",
  成: "Thành",
  收: "Thâu",
  开: "Khai",
  闭: "Bế",
};

function calculateYearOnlyInfo(year: number, gender?: "male" | "female") {
  try {
    const solar = Solar.fromYmdHms(year, 7, 1, 0, 0, 0);
    const lunar = solar.getLunar();
    const result = {
      lunarYear: year,
      lunarYearName: translateGanZhi(lunar.getYearInGanZhi()),
      yearMang: getMang(lunar.getYearNaYin()),
      yearPhiCung: (() => {
        let star = parseInt(getPhiCung(lunar.getYearNineStar().toString()));
        if (gender === "female") {
          star = (15 - star) % 9;
          if (star === 0) star = 9;
        }
        return formatPhiCung(star.toString(), gender);
      })(),
      yearSinhCung: getSinhCungTrigram(
        lunar.getYearGanIndex(),
        lunar.getYearZhiIndex(),
      ),
    };
    return result;
  } catch (e) {
    return null;
  }
}

function calculateLunarInfo(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number = 0,
  gender?: "male" | "female",
) {
  if (
    !year ||
    !month ||
    !day ||
    isNaN(hour) ||
    month < 1 ||
    month > 12 ||
    hour < 0 ||
    hour > 23 ||
    isNaN(minute) ||
    minute < 0 ||
    minute > 59
  ) {
    return null;
  }

  try {
    const solar = Solar.fromYmdHms(year, month, day, hour, minute, 0);
    const lunar = solar.getLunar();

    const lunarYear = lunar.getYear();
    const lunarMonth = Math.abs(lunar.getMonth());
    const lunarDay = lunar.getDay();
    const lunarHourIndex = lunar.getTimeZhiIndex() + 1; // 1-12

    const sum = lunarYear + lunarMonth + lunarDay + lunarHourIndex;
    const solarSum = year + month + day + hour + minute;
    let remainder = sum % 8;
    let quotient = Math.floor(sum / 8);
    let finalQuotient = sumDigits(quotient);

    let solarRemainder = solarSum % 8;
    let solarQuotient = Math.floor(solarSum / 8);
    let solarFinalQuotient = sumDigits(solarQuotient);

    const originalRemainder = remainder;
    const originalQuotient = quotient;
    const originalFinalQuotient = finalQuotient;
    const specialSteps = [];

    while (finalQuotient === 8) {
      const tempVal = remainder === 0 ? 9 : remainder * 10;
      const newQuotient = Math.floor(tempVal / 8);
      const newRemainder = tempVal % 8;
      const newFinalQuotient = sumDigits(newQuotient);

      specialSteps.push({
        tempVal,
        oldRemainder: remainder,
        newQuotient,
        newRemainder,
        newFinalQuotient,
      });

      quotient = newQuotient;
      remainder = newRemainder;
      finalQuotient = newFinalQuotient;
    }

    const solarOriginalRemainder = solarRemainder;
    const solarOriginalQuotient = solarQuotient;
    const solarOriginalFinalQuotient = solarFinalQuotient;
    const solarSpecialSteps = [];

    while (solarFinalQuotient === 8) {
      const tempVal = solarRemainder === 0 ? 9 : solarRemainder * 10;
      const newQuotient = Math.floor(tempVal / 8);
      const newRemainder = tempVal % 8;
      const newFinalQuotient = sumDigits(newQuotient);

      solarSpecialSteps.push({
        tempVal,
        oldRemainder: solarRemainder,
        newQuotient,
        newRemainder,
        newFinalQuotient,
      });

      solarQuotient = newQuotient;
      solarRemainder = newRemainder;
      solarFinalQuotient = newFinalQuotient;
    }

    const jieQiName = lunar.getPrevJieQi(true).getName();
    const vietnameseJieQi = JIE_QI_MAP[jieQiName] || jieQiName;

    const changingLine = sum % 6 === 0 ? 6 : sum % 6;
    const solarChangingLine = solarSum % 6 === 0 ? 6 : solarSum % 6;

    // Pillar-based moving lines (Calculated from Lunar values)
    // Rule: year(lunar) % 6, month(lunar) % 6, day(lunar) % 6, hour(chi) % 6, sum(Tổng Âm) % 6. If duplicate, they cancel out.
    const rawPillarLines = [
      lunarYear % 6 || 6,
      lunarMonth % 6 || 6,
      lunarDay % 6 || 6,
      lunarHourIndex % 6 || 6,
      sum % 6 || 6,
    ];

    // Cancellation logic: Cancel pairs of identical values (2, 4). Keep odd ones active.
    const lineIndices: Record<number, number[]> = {};
    rawPillarLines.forEach((l, i) => {
      if (!lineIndices[l]) lineIndices[l] = [];
      lineIndices[l].push(i);
    });

    const activePillarLines: number[] = [];
    const cancelledPillarIndices: number[] = [];

    Object.keys(lineIndices).forEach((lStr) => {
      const l = parseInt(lStr);
      const indices = lineIndices[l];
      const cancelCount = Math.floor(indices.length / 2) * 2;

      for (let i = 0; i < cancelCount; i++) {
        cancelledPillarIndices.push(indices[i]);
      }

      if (indices.length % 2 !== 0) {
        activePillarLines.push(l);
      }
    });

    const rawSolarPillarLines = [
      year % 6 || 6,
      month % 6 || 6,
      day % 6 || 6,
      hour % 6 || 6,
      minute % 6 || 6,
      solarSum % 6 || 6,
    ];

    const solarLineIndices: Record<number, number[]> = {};
    rawSolarPillarLines.forEach((l, i) => {
      if (!solarLineIndices[l]) solarLineIndices[l] = [];
      solarLineIndices[l].push(i);
    });

    const activeSolarPillarLines: number[] = [];
    const cancelledSolarPillarIndices: number[] = [];

    Object.keys(solarLineIndices).forEach((lStr) => {
      const l = parseInt(lStr);
      const indices = solarLineIndices[l];
      const cancelCount = Math.floor(indices.length / 2) * 2;

      for (let i = 0; i < cancelCount; i++) {
        cancelledSolarPillarIndices.push(indices[i]);
      }

      if (indices.length % 2 !== 0) {
        activeSolarPillarLines.push(l);
      }
    });

    // Phi Cung calculation
    const getYearPhi = () => {
      let star = parseInt(getPhiCung(lunar.getYearNineStar().toString()));
      if (gender === "female") {
        star = (15 - star) % 9;
        if (star === 0) star = 9;
      }
      return star.toString();
    };

    const getMonthPhi = () => {
      return getCustomMonthPhiCung(lunar);
    };

    const getDayPhi = () => {
      return getCustomDayPhiCung(lunar);
    };

    const getHourPhi = () => {
      return getPhiCung(lunar.getTimeNineStar().toString());
    };

    const ec2 = lunar.getEightChar(2);

    return {
      lunar,
      lunarYear,
      lunarMonth,
      lunarDay,
      lunarHourIndex,
      lunarYearZhiIndex: lunar.getYearZhiIndex(),
      lunarYearName: translateGanZhi(ec2.getYear()),
      lunarMonthName: translateGanZhi(ec2.getMonth()),
      lunarDayName: translateGanZhi(ec2.getDay()),
      lunarHourName: translateGanZhi(ec2.getTime()),
      yearPhiCung: formatPhiCung(getYearPhi(), gender),
      yearMang: getMang(lunar.getYearNaYin()),
      yearSinhCung: getSinhCungTrigram(
        lunar.getYearGanIndex(),
        lunar.getYearZhiIndex(),
      ),
      monthPhiCung: formatPhiCung(getMonthPhi(), gender),
      monthMang: getMang(lunar.getMonthNaYin()),
      monthSinhCung: getSinhCungTrigram(
        lunar.getMonthGanIndex(),
        lunar.getMonthZhiIndex(),
      ),
      dayPhiCung: formatPhiCung(getDayPhi(), gender),
      dayMang: getMang(lunar.getDayNaYin()),
      daySinhCung: getSinhCungTrigram(
        lunar.getDayGanIndex(),
        lunar.getDayZhiIndex(),
      ),
      dayTruc: CH_TRUC_MAP[lunar.getZhiXing()] || lunar.getZhiXing(),
      hourPhiCung: formatPhiCung(getHourPhi(), gender),
      hourMang: getMang(lunar.getTimeNaYin()),
      hourSinhCung: getSinhCungTrigram(
        lunar.getTimeGanIndex(),
        lunar.getTimeZhiIndex(),
      ),
      sum,
      solarSum,
      solarRemainder,
      solarFinalQuotient,
      solarOriginalRemainder,
      solarOriginalQuotient,
      solarOriginalFinalQuotient,
      solarSpecialSteps,
      remainder,
      quotient,
      finalQuotient,
      originalRemainder,
      originalQuotient,
      originalFinalQuotient,
      specialSteps,
      jieQi: vietnameseJieQi,
      changingLine,
      solarYear: year,
      solarMonth: month,
      solarDay: day,
      solarHour: hour,
      solarMinute: minute,
      rawPillarLines,
      pillarLines: activePillarLines,
      cancelledPillarIndices,
      rawSolarPillarLines,
      solarPillarLines: activeSolarPillarLines,
      cancelledSolarPillarIndices,
    };
  } catch (e) {
    return null;
  }
}

function MarriageDateTable({
  title,
  date,
  lunarInfo,
  onChange,
}: {
  title: string;
  date: any;
  lunarInfo: any;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  const isMale = title === "Nam";

  return (
    <div className="flex-1 bg-white border border-slate-100 hover:border-amber-200/50 rounded-2xl p-3 sm:p-5 shadow-[0_4px_24px_rgba(217,119,6,0.02)] hover:shadow-[0_8px_32px_rgba(217,119,6,0.06)] transition-all duration-300 relative overflow-hidden flex flex-col justify-between">
      {/* Top Gender Indicator border */}
      <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${isMale ? 'from-blue-400 to-indigo-500' : 'from-rose-400 to-pink-500'}`} />

      {/* Header Info */}
      <div className="flex items-center gap-2 sm:gap-3 mb-3 pb-3 border-b border-slate-100/80">
        <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center ${isMale ? 'bg-blue-50 text-blue-600' : 'bg-rose-50 text-rose-600'} shadow-sm`}>
          <User size={16} className="sm:size-[18px] stroke-[2.5]" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
            {isMale ? "Nam Mệnh" : "Nữ Mệnh"}
          </div>
          <FastInput
            type="text"
            name="name"
            value={date.name}
            onChange={onChange}
            placeholder="Nhập tên..."
            className="bg-transparent text-slate-800 font-sans font-black text-base sm:text-lg focus:outline-none w-full placeholder:text-slate-300"
          />
        </div>
      </div>

      {/* Grid Table */}
      <div className="w-full overflow-x-visible rounded-xl border border-slate-100/90 shadow-sm">
        <div className="grid grid-cols-[40px_52px_32px_1.1fr_0.9fr_0.9fr_0.9fr] sm:grid-cols-[50px_68px_44px_1.3fr_1fr_1.1fr_1.1fr] w-full min-w-0 items-stretch bg-slate-50/20 select-none">
          {/* Headers */}
          <div className="bg-slate-50/90 border-b border-r border-slate-100/80 h-8"></div>
          <div className="bg-slate-50/90 text-slate-500 text-[10px] sm:text-[12px] uppercase font-black tracking-wider h-8 flex items-center justify-center border-b border-r border-slate-100/80 text-center px-0.5">
            DƯƠNG
          </div>
          <div className="bg-slate-50/90 text-slate-500 text-[10px] sm:text-[12px] uppercase font-black tracking-wider h-8 flex items-center justify-center border-b border-r border-slate-100/80 text-center px-0.5">
            ÂM
          </div>
          <div className="bg-slate-50/90 text-slate-500 text-[10px] sm:text-[12px] uppercase font-black tracking-wider h-8 flex items-center justify-center border-b border-r border-slate-100/80 text-center px-0.5 leading-none">
            CAN CHI
          </div>
          <div className="bg-slate-50/90 text-slate-500 text-[10px] sm:text-[12px] uppercase font-black tracking-wider h-8 flex items-center justify-center border-b border-r border-slate-100/80 text-center px-0.5">
            MẠNG
          </div>
          <div className="bg-slate-50/90 text-slate-500 text-[10px] sm:text-[12px] uppercase font-black tracking-wider h-8 flex items-center justify-center border-b border-r border-slate-100/80 text-center px-0.5 leading-none">
            PHI CUNG
          </div>
          <div className="bg-slate-50/90 text-slate-500 text-[10px] sm:text-[12px] uppercase font-black tracking-wider h-8 flex items-center justify-center border-b border-slate-100/80 text-center px-0.5 leading-none">
            SINH CUNG
          </div>

          {/* Năm */}
          <div className="bg-slate-50/80 text-slate-400 text-[9px] sm:text-[11px] font-black uppercase tracking-normal sm:tracking-wider text-center h-[38px] flex items-center justify-center border-b border-r border-slate-100/80 leading-none">
            NĂM
          </div>
          <div className="p-0.5 sm:p-1 border-b border-r border-slate-100/80 bg-white h-[38px] flex items-center justify-center">
            <FastInput
              type="number"
              name="year"
              placeholder="YYYY"
              value={date.year}
              onChange={onChange}
              className="bg-slate-50 text-slate-800 text-[11px] sm:text-[13px] font-mono font-bold focus:outline-none focus:bg-amber-50/30 focus:ring-1 focus:ring-amber-200 duration-150 h-[26px] sm:h-7 w-full rounded border border-slate-200/50 text-center placeholder:text-[11px]"
            />
          </div>
          <div className="text-[11px] sm:text-[13px] text-slate-600 font-mono text-center p-0.5 sm:p-1 border-b border-r border-slate-100/80 bg-white h-[38px] flex items-center justify-center font-bold">
            {date.year ? lunarInfo?.lunarYear || date.year : <span className="text-slate-200">--</span>}
          </div>
          <div className="text-[11px] sm:text-[13px] md:text-sm text-center p-0.5 sm:p-1 border-b border-r border-slate-100/80 bg-white h-[38px] flex items-center justify-center">
            {date.year
              ? lunarInfo?.lunarYearName
                ? renderColoredCanChi(lunarInfo?.lunarYearName)
                : <span className="text-slate-200">--</span>
              : <span className="text-slate-200">--</span>}
          </div>
          <div className="text-[10px] sm:text-[11px] md:text-xs text-slate-600 font-bold text-center p-0.5 sm:p-1 border-b border-r border-slate-100/80 bg-white h-[38px] flex items-center justify-center break-words leading-none sm:leading-tight">
            {date.year ? <span className="px-0.5">{lunarInfo?.yearMang}</span> : <span className="text-slate-200">--</span>}
          </div>
          <div className="p-0.5 sm:p-1 border-b border-r border-slate-100/80 bg-white h-[38px] flex items-center justify-center">
            {date.year ? (
              lunarInfo?.yearPhiCung && lunarInfo.yearPhiCung !== "--" ? (
                <span className="text-blue-700 bg-blue-50/80 border border-blue-100/80 px-0.5 sm:px-1.5 py-0.5 rounded text-[10px] sm:text-[12px] font-bold tracking-tight inline-flex items-center justify-center text-center">
                  {lunarInfo.yearPhiCung}
                </span>
              ) : (
                <span className="text-slate-200">--</span>
              )
            ) : (
              <span className="text-slate-200">--</span>
            )}
          </div>
          <div className="p-0.5 sm:p-1 border-b border-slate-100/80 bg-white h-[38px] flex items-center justify-center">
            {date.year ? (
              lunarInfo?.yearSinhCung && lunarInfo.yearSinhCung !== "--" ? (
                <span className="text-emerald-700 bg-emerald-50/80 border border-emerald-100/80 px-0.5 sm:px-1.5 py-0.5 rounded text-[10px] sm:text-[12px] font-bold tracking-tight inline-flex items-center justify-center text-center">
                  {lunarInfo.yearSinhCung}
                </span>
              ) : (
                <span className="text-slate-200">--</span>
              )
            ) : (
              <span className="text-slate-200">--</span>
            )}
          </div>

          {/* Tháng */}
          <div className="bg-slate-50/80 text-slate-400 text-[9px] sm:text-[11px] font-black uppercase tracking-normal sm:tracking-wider text-center h-[38px] flex items-center justify-center border-b border-r border-slate-100/80 leading-none">
            THÁNG
          </div>
          <div className="p-0.5 sm:p-1 border-b border-r border-slate-100/80 bg-white h-[38px] flex items-center justify-center">
            <input
              type="number"
              name="month"
              min="1"
              max="12"
              placeholder="MM"
              value={date.month}
              onChange={onChange}
              className="bg-slate-50 text-slate-800 text-[11px] sm:text-[13px] font-mono font-bold focus:outline-none focus:bg-amber-50/30 focus:ring-1 focus:ring-amber-200 duration-150 h-[26px] sm:h-7 w-full rounded border border-slate-200/50 text-center placeholder:text-[11px]"
            />
          </div>
          <div className="text-[11px] sm:text-[13px] text-slate-600 font-mono text-center p-0.5 sm:p-1 border-b border-r border-slate-100/80 bg-white h-[38px] flex items-center justify-center font-bold">
            {date.month ? lunarInfo?.lunarMonth || <span className="text-slate-200">--</span> : <span className="text-slate-200">--</span>}
          </div>
          <div className="text-[11px] sm:text-[13px] md:text-sm text-center p-0.5 sm:p-1 border-b border-r border-slate-100/80 bg-white h-[38px] flex items-center justify-center">
            {date.month
              ? lunarInfo?.lunarMonthName
                ? renderColoredCanChi(lunarInfo?.lunarMonthName)
                : <span className="text-slate-200">--</span>
              : <span className="text-slate-200">--</span>}
          </div>
          <div className="text-[10px] sm:text-[11px] md:text-xs text-slate-600 font-bold text-center p-0.5 sm:p-1 border-b border-r border-slate-100/80 bg-white h-[38px] flex items-center justify-center break-words leading-none sm:leading-tight">
            {date.month ? <span className="px-0.5">{lunarInfo?.monthMang}</span> : <span className="text-slate-200">--</span>}
          </div>
          <div className="p-0.5 sm:p-1 border-b border-r border-slate-100/80 bg-white h-[38px] flex items-center justify-center">
            {date.month ? (
              lunarInfo?.monthPhiCung && lunarInfo.monthPhiCung !== "--" ? (
                <span className="text-blue-700 bg-blue-50/80 border border-blue-100/80 px-0.5 sm:px-1.5 py-0.5 rounded text-[10px] sm:text-[12px] font-bold tracking-tight inline-flex items-center justify-center text-center">
                  {lunarInfo.monthPhiCung}
                </span>
              ) : (
                <span className="text-slate-200">--</span>
              )
            ) : (
              <span className="text-slate-200">--</span>
            )}
          </div>
          <div className="p-0.5 sm:p-1 border-b border-slate-100/80 bg-white h-[38px] flex items-center justify-center">
            {date.month ? (
              lunarInfo?.monthSinhCung && lunarInfo.monthSinhCung !== "--" ? (
                <span className="text-emerald-700 bg-emerald-50/80 border border-emerald-100/80 px-0.5 sm:px-1.5 py-0.5 rounded text-[10px] sm:text-[12px] font-bold tracking-tight inline-flex items-center justify-center text-center">
                  {lunarInfo.monthSinhCung}
                </span>
              ) : (
                <span className="text-slate-200">--</span>
              )
            ) : (
              <span className="text-slate-200">--</span>
            )}
          </div>

          {/* Ngày */}
          <div className="bg-slate-50/80 text-slate-400 text-[9px] sm:text-[11px] font-black uppercase tracking-normal sm:tracking-wider text-center h-[38px] flex items-center justify-center border-b border-r border-slate-100/80 leading-none">
            NGÀY
          </div>
          <div className="p-0.5 sm:p-1 border-b border-r border-slate-100/80 bg-white h-[38px] flex items-center justify-center">
            <input
              type="number"
              name="day"
              min="1"
              max="31"
              placeholder="DD"
              value={date.day}
              onChange={onChange}
              className="bg-slate-50 text-slate-800 text-[11px] sm:text-[13px] font-mono font-bold focus:outline-none focus:bg-amber-50/30 focus:ring-1 focus:ring-amber-200 duration-150 h-[26px] sm:h-7 w-full rounded border border-slate-200/50 text-center placeholder:text-[11px]"
            />
          </div>
          <div className="text-[11px] sm:text-[13px] text-slate-600 font-mono text-center p-0.5 sm:p-1 border-b border-r border-slate-100/80 bg-white h-[38px] flex items-center justify-center font-bold">
            {date.day ? lunarInfo?.lunarDay || <span className="text-slate-200">--</span> : <span className="text-slate-200">--</span>}
          </div>
          <div className="text-[11px] sm:text-[13px] md:text-sm text-center p-0.5 sm:p-1 border-b border-r border-slate-100/80 bg-white h-[38px] flex items-center justify-center">
            {date.day
              ? lunarInfo?.lunarDayName
                ? renderColoredCanChi(lunarInfo?.lunarDayName)
                : <span className="text-slate-200">--</span>
              : <span className="text-slate-200">--</span>}
          </div>
          <div className="text-[10px] sm:text-[11px] md:text-xs text-slate-600 font-bold text-center p-0.5 sm:p-1 border-b border-r border-slate-100/80 bg-white h-[38px] flex items-center justify-center break-words leading-none sm:leading-tight">
            {date.day ? <span className="px-0.5">{lunarInfo?.dayMang}</span> : <span className="text-slate-200">--</span>}
          </div>
          <div className="p-0.5 sm:p-1 border-b border-r border-slate-100/80 bg-white h-[38px] flex items-center justify-center">
            {date.day ? (
              lunarInfo?.dayPhiCung && lunarInfo.dayPhiCung !== "--" ? (
                <span className="text-blue-700 bg-blue-50/80 border border-blue-100/80 px-0.5 sm:px-1.5 py-0.5 rounded text-[10px] sm:text-[12px] font-bold tracking-tight inline-flex items-center justify-center text-center">
                  {lunarInfo.dayPhiCung}
                </span>
              ) : (
                <span className="text-slate-200">--</span>
              )
            ) : (
              <span className="text-slate-200">--</span>
            )}
          </div>
          <div className="p-0.5 sm:p-1 border-b border-slate-100/80 bg-white h-[38px] flex items-center justify-center">
            {date.day ? (
              lunarInfo?.daySinhCung && lunarInfo.daySinhCung !== "--" ? (
                <span className="text-emerald-700 bg-emerald-50/80 border border-emerald-100/80 px-0.5 sm:px-1.5 py-0.5 rounded text-[10px] sm:text-[12px] font-bold tracking-tight inline-flex items-center justify-center text-center">
                  {lunarInfo.daySinhCung}
                </span>
              ) : (
                <span className="text-slate-200">--</span>
              )
            ) : (
              <span className="text-slate-200">--</span>
            )}
          </div>

          {/* Giờ */}
          <div className="bg-slate-50/80 text-slate-400 text-[9px] sm:text-[11px] font-black uppercase tracking-normal sm:tracking-wider text-center h-[38px] flex items-center justify-center border-r border-slate-100/80 leading-none">
            GIỜ
          </div>
          <div className="p-0.5 sm:p-1 border-r border-slate-100/80 bg-white h-[38px] flex items-center justify-center">
            <input
              type="number"
              name="hour"
              min="0"
              max="23"
              placeholder="HH"
              value={date.hour}
              onChange={onChange}
              className="bg-slate-50 text-slate-800 text-[11px] sm:text-[13px] font-mono font-bold focus:outline-none focus:bg-amber-50/30 focus:ring-1 focus:ring-amber-200 duration-150 h-[26px] sm:h-7 w-full rounded border border-slate-200/50 text-center placeholder:text-[11px]"
            />
          </div>
          <div className="text-[11px] sm:text-[13px] text-slate-600 font-mono text-center p-0.5 sm:p-1 border-r border-slate-100/80 bg-white h-[38px] flex items-center justify-center font-bold">
            {date.hour !== "" && date.hour !== undefined ? (
              lunarInfo?.lunarHourIndex || <span className="text-slate-200">--</span>
            ) : (
              <span className="text-slate-200">--</span>
            )}
          </div>
          <div className="text-[11px] sm:text-[13px] md:text-sm text-center p-0.5 sm:p-1 border-r border-slate-100/80 bg-white h-[38px] flex items-center justify-center">
            {date.hour !== "" && date.hour !== undefined ? (
              lunarInfo?.lunarHourName ? (
                renderColoredCanChi(lunarInfo?.lunarHourName)
              ) : (
                <span className="text-slate-200">--</span>
              )
            ) : (
              <span className="text-slate-200">--</span>
            )}
          </div>
          <div className="text-[10px] sm:text-[11px] md:text-xs text-slate-600 font-bold text-center p-0.5 sm:p-1 border-r border-slate-100/80 bg-white h-[38px] flex items-center justify-center break-words leading-none sm:leading-tight">
            {date.hour !== "" && date.hour !== undefined ? (
              lunarInfo?.hourMang || <span className="text-slate-200">--</span>
            ) : (
              <span className="text-slate-200">--</span>
            )}
          </div>
          <div className="p-0.5 sm:p-1 border-r border-slate-100/80 bg-white h-[38px] flex items-center justify-center">
            {date.hour !== "" && date.hour !== undefined ? (
              lunarInfo?.hourPhiCung && lunarInfo.hourPhiCung !== "--" ? (
                <span className="text-blue-700 bg-blue-50/80 border border-blue-100/80 px-0.5 sm:px-1.5 py-0.5 rounded text-[10px] sm:text-[12px] font-bold tracking-tight inline-flex items-center justify-center text-center">
                  {lunarInfo.hourPhiCung}
                </span>
              ) : (
                <span className="text-slate-200">--</span>
              )
            ) : (
              <span className="text-slate-200">--</span>
            )}
          </div>
          <div className="p-0.5 sm:p-1 bg-white h-[38px] flex items-center justify-center">
            {date.hour !== "" && date.hour !== undefined ? (
              lunarInfo?.hourSinhCung && lunarInfo.hourSinhCung !== "--" ? (
                <span className="text-emerald-700 bg-emerald-50/80 border border-emerald-100/80 px-0.5 sm:px-1.5 py-0.5 rounded text-[10px] sm:text-[12px] font-bold tracking-tight inline-flex items-center justify-center text-center">
                  {lunarInfo.hourSinhCung}
                </span>
              ) : (
                <span className="text-slate-200">--</span>
              )
            ) : (
              <span className="text-slate-200">--</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function getCompatibilityScore(
  male: any,
  female: any,
  maleDate: any,
  femaleDate: any,
) {
  if (!male && !female) return null;

  const m = male || {};
  const f = female || {};
  const results: any[] = [];
  let totalScore = 0;
  let maleGoodPoints = 0;
  let femaleGoodPoints = 0;
  let pillarsCompared = 0;

  // ... (canMap, tamHop, etc. remain the same)

  // ... (rest of the content remains the same - but update the compare calls)
  // ... (rest of the content remains the same)

  const canMap: Record<string, string[]> = {
    Giáp: ["Kỷ"],
    Kỷ: ["Giáp"],
    Ất: ["Canh"],
    Canh: ["Ất"],
    Bính: ["Tân"],
    Tân: ["Bính"],
    Đinh: ["Nhâm"],
    Nhâm: ["Đinh"],
    Mậu: ["Quý"],
    Quý: ["Mậu"],
  };
  const canKhac: Record<string, string[]> = {
    Giáp: ["Canh", "Tân"],
    Ất: ["Canh", "Tân"],
    Bính: ["Nhâm", "Quý"],
    Đinh: ["Nhâm", "Quý"],
    Mậu: ["Giáp", "Ất"],
    Kỷ: ["Giáp", "Ất"],
    Canh: ["Bính", "Đinh"],
    Tân: ["Bính", "Đinh"],
    Nhâm: ["Mậu", "Kỷ"],
    Quý: ["Mậu", "Kỷ"],
  };
  const tamHop = [
    ["Thân", "Tý", "Thìn"],
    ["Dần", "Ngọ", "Tuất"],
    ["Tỵ", "Dậu", "Sửu"],
    ["Hợi", "Mão", "Mùi"],
  ];
  const lucHop = [
    ["Tý", "Sửu"],
    ["Dần", "Hợi"],
    ["Mão", "Tuất"],
    ["Thìn", "Dậu"],
    ["Tỵ", "Thân"],
    ["Ngọ", "Mùi"],
  ];
  const tuHanhXung = [
    ["Tý", "Ngọ", "Mão", "Dậu"],
    ["Thìn", "Tuất", "Sửu", "Mùi"],
    ["Dần", "Thân", "Tỵ", "Hợi"],
  ];

  const canElements: Record<string, string> = {
    Giáp: "Mộc",
    Ất: "Mộc",
    Bính: "Hỏa",
    Đinh: "Hỏa",
    Mậu: "Thổ",
    Kỷ: "Thổ",
    Canh: "Kim",
    Tân: "Kim",
    Nhâm: "Thủy",
    Quý: "Thủy",
  };
  const chiElements: Record<string, string> = {
    Tý: "Thủy",
    Sửu: "Thổ",
    Dần: "Mộc",
    Mão: "Mộc",
    Thìn: "Thổ",
    Tỵ: "Hỏa",
    Ngọ: "Hỏa",
    Mùi: "Thổ",
    Thân: "Kim",
    Dậu: "Kim",
    Tuất: "Thổ",
    Hợi: "Thủy",
  };

  const sinh: Record<string, string> = {
    Kim: "Thủy",
    Thủy: "Mộc",
    Mộc: "Hỏa",
    Hỏa: "Thổ",
    Thổ: "Kim",
  };
  const khac: Record<string, string> = {
    Kim: "Mộc",
    Mộc: "Thổ",
    Thổ: "Thủy",
    Thủy: "Hỏa",
    Hỏa: "Kim",
  };

  const phiCungMap: Record<string, Record<string, string>> = {
    Khảm: {
      Khảm: "Phục Vị",
      Khôn: "TM",
      Chấn: "Thiên Y",
      Tốn: "Sinh Khí",
      Càn: "Lục Sát",
      Đoài: "Họa Hại",
      Cấn: "Ngũ Quỷ",
      Ly: "Diên Niên",
    },
    Khôn: {
      Khảm: "TM",
      Khôn: "Phục Vị",
      Chấn: "Họa Hại",
      Tốn: "Ngũ Quỷ",
      Càn: "Diên Niên",
      Đoài: "Thiên Y",
      Cấn: "Sinh Khí",
      Ly: "Lục Sát",
    },
    Chấn: {
      Khảm: "Thiên Y",
      Khôn: "Họa Hại",
      Chấn: "Phục Vị",
      Tốn: "Diên Niên",
      Càn: "Ngũ Quỷ",
      Đoài: "TM",
      Cấn: "Lục Sát",
      Ly: "Sinh Khí",
    },
    Tốn: {
      Khảm: "Sinh Khí",
      Khôn: "Ngũ Quỷ",
      Chấn: "Diên Niên",
      Tốn: "Phục Vị",
      Càn: "Họa Hại",
      Đoài: "Lục Sát",
      Cấn: "TM",
      Ly: "Thiên Y",
    },
    Càn: {
      Khảm: "Lục Sát",
      Khôn: "Diên Niên",
      Chấn: "Ngũ Quỷ",
      Tốn: "Họa Hại",
      Càn: "Phục Vị",
      Đoài: "Sinh Khí",
      Cấn: "Thiên Y",
      Ly: "TM",
    },
    Đoài: {
      Khảm: "Họa Hại",
      Khôn: "Thiên Y",
      Chấn: "TM",
      Tốn: "Lục Sát",
      Càn: "Sinh Khí",
      Đoài: "Phục Vị",
      Cấn: "Diên Niên",
      Ly: "Ngũ Quỷ",
    },
    Cấn: {
      Khảm: "Ngũ Quỷ",
      Khôn: "Sinh Khí",
      Chấn: "Lục Sát",
      Tốn: "TM",
      Càn: "Thiên Y",
      Đoài: "Diên Niên",
      Cấn: "Phục Vị",
      Ly: "Họa Hại",
    },
    Ly: {
      Khảm: "Diên Niên",
      Khôn: "Lục Sát",
      Chấn: "Sinh Khí",
      Tốn: "Thiên Y",
      Càn: "TM",
      Đoài: "Ngũ Quỷ",
      Cấn: "Họa Hại",
      Ly: "Phục Vị",
    },
  };

  const tot = ["Sinh Khí", "Diên Niên", "Thiên Y", "Phục Vị", "Phúc Đức"];

  const calculateGoodness = (mEl: string, fEl: string) => {
    if (sinh[fEl] === mEl) return { m: 1, f: 0 }; // Female generates Male -> Male Good
    if (sinh[mEl] === fEl) return { m: 0, f: 1 }; // Male generates Female -> Female Good
    if (khac[mEl] === fEl) return { m: 1, f: 0 }; // Male overcomes Female -> Male Good
    if (khac[fEl] === mEl) return { m: 0, f: 1 }; // Female overcomes Male -> Female Good
    return { m: 0.5, f: 0.5 }; // Same element
  };

  const compare = (
    mGanZhi: string,
    fGanZhi: string,
    mMangFull: string,
    fMangFull: string,
    mPhiFull: string,
    fPhiFull: string,
    mSinhFull: string,
    fSinhFull: string,
    weight: number,
    label: string,
  ) => {
    if (!mGanZhi || !fGanZhi) return;

    pillarsCompared++;

    const mCan = mGanZhi.split(" ")[0];
    const fCan = fGanZhi.split(" ")[0];
    const mChi = mGanZhi.split(" ")[1];
    const fChi = fGanZhi.split(" ")[1];
    const mMang = mMangFull.split(" ").pop() || "";
    const fMang = fMangFull.split(" ").pop() || "";
    const mPhi = mPhiFull.split(" ")[0];
    const fPhi = fPhiFull.split(" ")[0];
    const mSinh = mSinhFull.split(" ")[0];
    const fSinh = fSinhFull.split(" ")[0];

    const wCan = weight * 0.2;
    const wChi = weight * 0.2;
    const wMang = weight * 0.2;
    const wPhi = weight * 0.2;
    const wSinh = weight * 0.2;

    // Can
    let canScore = wCan / 2;
    let canDesc = "Bình thường";
    if (canMap[mCan]?.includes(fCan)) {
      canScore = wCan;
      canDesc = "Tương hợp";
    } else if (canKhac[mCan]?.includes(fCan) || canKhac[fCan]?.includes(mCan)) {
      canScore = 0;
      canDesc = "Tương khắc";
    }

    // Chi
    let chiScore = wChi / 2;
    let chiDesc = "Bình thường";
    if (tamHop.some((g) => g.includes(mChi) && g.includes(fChi))) {
      chiScore = wChi;
      chiDesc = "Tam hợp";
    } else if (lucHop.some((g) => g.includes(mChi) && g.includes(fChi))) {
      chiScore = wChi;
      chiDesc = "Lục hợp";
    } else if (tuHanhXung.some((g) => g.includes(mChi) && g.includes(fChi))) {
      chiScore = 0;
      chiDesc = "Tứ hành xung";
    }

    // Mang
    let mangScore = wMang / 2;
    let mangDesc = "Bình thường";
    if (sinh[mMang] === fMang || sinh[fMang] === mMang) {
      mangScore = wMang;
      mangDesc = "Tương sinh";
    } else if (mMang === fMang) {
      mangScore = wMang * 0.75;
      mangDesc = "Bình hòa";
    } else if (khac[mMang] === fMang || khac[fMang] === mMang) {
      mangScore = 0;
      mangDesc = "Tương khắc";
    }

    // Phi Cung
    const phiBatTrach = phiCungMap[mPhi]?.[fPhi] || "Bình thường";
    const phiScore = tot.includes(phiBatTrach)
      ? wPhi
      : phiBatTrach === "Bình thường"
        ? wPhi / 2
        : 0;

    // Sinh Cung
    let sinhBatTrach = phiCungMap[mSinh]?.[fSinh] || "Bình thường";

    // Custom mapping for Sinh Cung as requested
    if (sinhBatTrach === "Thiên Y") sinhBatTrach = "Phúc Đức";
    else if (sinhBatTrach === "Diên Niên" || sinhBatTrach === "Phúc Đức")
      sinhBatTrach = "Họa Hại";
    else if (sinhBatTrach === "Họa Hại") sinhBatTrach = "Ngũ Quỷ";
    else if (sinhBatTrach === "Ngũ Quỷ") sinhBatTrach = "Thiên Y";

    // Calculate score: Good ones get full points, bad ones (Họa Hại, Ngũ Quỷ, etc.) get 0
    let sinhScore = tot.includes(sinhBatTrach)
      ? wSinh
      : sinhBatTrach === "Bình thường"
        ? wSinh / 2
        : 0;
    if (["Họa Hại", "Ngũ Quỷ", "TM", "Lục Sát"].includes(sinhBatTrach))
      sinhScore = 0;

    // Goodness Calculation (Can & Chi)
    const canGood = calculateGoodness(canElements[mCan], canElements[fCan]);
    const chiGood = calculateGoodness(chiElements[mChi], chiElements[fChi]);
    maleGoodPoints += canGood.m + chiGood.m;
    femaleGoodPoints += canGood.f + chiGood.f;

    results.push({
      label,
      can: {
        male: mCan,
        female: fCan,
        score: canScore,
        max: wCan,
        desc: canDesc,
      },
      chi: {
        male: mChi,
        female: fChi,
        score: chiScore,
        max: wChi,
        desc: chiDesc,
      },
      mang: {
        male: mMangFull,
        female: fMangFull,
        score: mangScore,
        max: wMang,
        desc: mangDesc,
      },
      phiCung: {
        male: mPhiFull,
        female: fPhiFull,
        score: phiScore,
        max: wPhi,
        desc: phiBatTrach,
      },
      sinhCung: {
        male: mSinhFull,
        female: fSinhFull,
        score: sinhScore,
        max: wSinh,
        desc: sinhBatTrach,
      },
    });

    totalScore += canScore + chiScore + mangScore + phiScore + sinhScore;
  };

  compare(
    m.lunarYearName,
    f.lunarYearName,
    m.yearMang,
    f.yearMang,
    m.yearPhiCung,
    f.yearPhiCung,
    m.yearSinhCung,
    f.yearSinhCung,
    20,
    "Trụ Năm",
  );

  if (
    maleDate.month !== "" &&
    femaleDate.month !== "" &&
    maleDate.month !== undefined &&
    femaleDate.month !== undefined
  ) {
    compare(
      m.lunarMonthName,
      f.lunarMonthName,
      m.monthMang,
      f.monthMang,
      m.monthPhiCung,
      f.monthPhiCung,
      m.monthSinhCung,
      f.monthSinhCung,
      20,
      "Trụ Tháng",
    );
  }
  if (
    maleDate.day !== "" &&
    femaleDate.day !== "" &&
    maleDate.day !== undefined &&
    femaleDate.day !== undefined
  ) {
    compare(
      m.lunarDayName,
      f.lunarDayName,
      m.dayMang,
      f.dayMang,
      m.dayPhiCung,
      f.dayPhiCung,
      m.daySinhCung,
      f.daySinhCung,
      40,
      "Trụ Ngày",
    );
  }
  if (
    maleDate.hour !== "" &&
    femaleDate.hour !== "" &&
    maleDate.hour !== undefined &&
    femaleDate.hour !== undefined
  ) {
    compare(
      m.lunarHourName,
      f.lunarHourName,
      m.hourMang,
      f.hourMang,
      m.hourPhiCung,
      f.hourPhiCung,
      m.hourSinhCung,
      f.hourSinhCung,
      20,
      "Trụ Giờ",
    );
  }

  return {
    totalScore: Math.round(totalScore),
    results,
    maleGoodPercent: Math.round(
      (maleGoodPoints / ((pillarsCompared || 1) * 2)) * 100,
    ),
    femaleGoodPercent: Math.round(
      (femaleGoodPoints / ((pillarsCompared || 1) * 2)) * 100,
    ),
  };
}

function calculateElementDistribution(pillars: any[]) {
  const distribution: Record<string, number> = {
    Mộc: 0,
    Hỏa: 0,
    Thổ: 0,
    Kim: 0,
    Thủy: 0,
  };

  pillars.forEach((p) => {
    // Stem (Can) - 12.5%
    const stemElement = GAN_INFO[p.gan]?.element;
    if (stemElement) {
      distribution[stemElement] += 12.5;
    }

    // Branch (Chi) - Hidden Stems (Can ẩn)
    const hiddenStems = TANG_DON[p.zhi] || [];
    if (hiddenStems.length === 1) {
      const el = GAN_INFO[hiddenStems[0]]?.element;
      if (el) distribution[el] += 12.5;
    } else if (hiddenStems.length === 2) {
      const el1 = GAN_INFO[hiddenStems[0]]?.element;
      const el2 = GAN_INFO[hiddenStems[1]]?.element;
      if (el1) distribution[el1] += 6.5;
      if (el2) distribution[el2] += 6;
    } else if (hiddenStems.length === 3) {
      const el1 = GAN_INFO[hiddenStems[0]]?.element;
      const el2 = GAN_INFO[hiddenStems[1]]?.element;
      const el3 = GAN_INFO[hiddenStems[2]]?.element;
      if (el1) distribution[el1] += 6;
      if (el2) distribution[el2] += 4.5;
      if (el3) distribution[el3] += 2;
    }
  });

  return Object.entries(distribution)
    .map(([name, value]) => ({ name, value: Number(value.toFixed(1)) }))
    .filter((item) => item.value > 0);
}

const ELEMENT_MOTHER: Record<string, string> = {
  Mộc: "Thủy",
  Hỏa: "Mộc",
  Thổ: "Hỏa",
  Kim: "Thổ",
  Thủy: "Kim",
};

function FiveElementsChart({
  pillars,
  dayMasterElement,
  gender,
}: {
  pillars: any[];
  dayMasterElement: string;
  gender: string;
}) {
  const data = calculateElementDistribution(pillars);

  const yearGan = pillars[0]?.gan;
  const polarity = GAN_INFO[yearGan]?.polarity;
  const isMale = gender === "male";
  let destYangYin = "Không rõ";
  if (polarity) {
    destYangYin =
      polarity === "Yang"
        ? isMale
          ? "Dương Nam"
          : "Dương Nữ"
        : isMale
          ? "Âm Nam"
          : "Âm Nữ";
  }

  const motherEl = ELEMENT_MOTHER[dayMasterElement] || "";
  const selfVal = data.find((d) => d.name === dayMasterElement)?.value || 0;
  const motherVal = data.find((d) => d.name === motherEl)?.value || 0;
  const totalSupport = selfVal + motherVal;

  // Rule of thumb for FiveElementsChart: > 40% combined is considered strong if it's out of 5.
  const isVuong = totalSupport >= 45;
  const strengthStr = isVuong ? "Thân Vượng" : "Thân Nhược";

  return (
    <div className="w-full mt-6 bg-[#F2F2EB] border border-gray-100 rounded-xl p-4 shadow-sm flex flex-col items-center">
      <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.3em] mb-2">
        Phân Bổ Ngũ Hành (Nhật Chủ: {dayMasterElement})
      </h3>
      <div className="w-full h-[320px] overflow-visible">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart margin={{ top: 20, right: 20, left: 20, bottom: 20 }}>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius="35%"
              outerRadius="55%"
              paddingAngle={5}
              dataKey="value"
              label={({
                cx,
                cy,
                midAngle,
                innerRadius,
                outerRadius,
                value,
                name,
                x,
                y,
                textAnchor,
              }) => {
                const thapThan = getThapThanClass(
                  dayMasterElement || "",
                  name || "",
                );
                return (
                  <text
                    x={x}
                    y={y}
                    textAnchor={textAnchor}
                    dominantBaseline="central"
                    fontSize="11"
                    fontWeight="bold"
                    fill="#475569"
                  >
                    <tspan x={x} dy="-0.6em">
                      {name} ({thapThan})
                    </tspan>
                    <tspan x={x} dy="1.2em">
                      {value}%
                    </tspan>
                  </text>
                );
              }}
              labelLine={{ stroke: "#94a3b8", strokeWidth: 1 }}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={ELEMENT_COLORS[entry.name]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: any) =>
                [`${value}%`, "Tỷ lệ"] as [string, string]
              }
              contentStyle={{
                borderRadius: "8px",
                border: "none",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              }}
            />
            <Legend
              verticalAlign="bottom"
              height={30}
              iconSize={10}
              wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between w-full text-xs text-gray-600 gap-2 px-2">
        <div className="flex items-center gap-1.5 bg-amber-50 px-4 py-1.5 rounded-full border border-amber-100 shadow-sm">
          <span className="font-bold text-amber-800">Âm Dương:</span>
          <span className="font-medium text-amber-900">{destYangYin}</span>
        </div>
        <div className="flex items-center gap-1.5 bg-blue-50 px-4 py-1.5 rounded-full border border-blue-100 shadow-sm">
          <span className="font-bold text-blue-800">Cường Nhược:</span>
          <span className="font-medium text-blue-900">
            {strengthStr} (Lực trợ: {totalSupport.toFixed(1)}%)
          </span>
        </div>
      </div>
    </div>
  );
}

const JIE_QI_VIET: Record<string, string> = {
  冬至: "Đông Chí",
  小寒: "Tiểu Hàn",
  大寒: "Đại Hàn",
  立春: "Lập Xuân",
  雨水: "Vũ Thủy",
  惊蛰: "Kinh Trập",
  驚蟄: "Kinh Trập",
  春分: "Xuân Phân",
  清明: "Thanh Minh",
  谷雨: "Cốc Vũ",
  穀雨: "Cốc Vũ",
  立夏: "Lập Hạ",
  小满: "Tiểu Mãn",
  小滿: "Tiểu Mãn",
  芒种: "Mang Chủng",
  芒種: "Mang Chủng",
  夏至: "Hạ Chí",
  小暑: "Tiểu Thử",
  大暑: "Đại Thử",
  立秋: "Lập Thu",
  处暑: "Xử Thử",
  處暑: "Xử Thử",
  白露: "Bạch Lộ",
  秋分: "Thu Phân",
  寒露: "Hàn Lộ",
  霜降: "Sương Giáng",
  立冬: "Lập Đông",
  小雪: "Tiểu Tuyết",
  大雪: "Đại Tuyết",
};

const JieQiModal = ({
  year,
  onClose,
}: {
  year: number;
  onClose: () => void;
}) => {
  const [terms, setTerms] = useState<any[]>([]);

  useEffect(() => {
    if (!year || year < 1) return;
    try {
      const lunar1 = Solar.fromYmd(year, 6, 1).getLunar();
      const table1 = lunar1.getJieQiTable() as any;
      const lunar2 = Solar.fromYmd(year + 1, 1, 1).getLunar();
      const table2 = lunar2.getJieQiTable() as any;

      const allNames = lunar1.getJieQiList() as string[];
      const result: any[] = [];

      allNames.forEach((name) => {
        let d = table1[name];
        let added = false;
        const vietName = JIE_QI_VIET[name] || name;
        if (d && d.getYear() === year) {
          result.push({ name: vietName, solar: d });
          added = true;
        }
        if (!added) {
          d = table2[name];
          if (d && d.getYear() === year) {
            result.push({ name: vietName, solar: d });
          }
        }
      });

      result.sort((a, b) =>
        a.solar.toYmdHms().localeCompare(b.solar.toYmdHms()),
      );
      setTerms(result);
    } catch (e) {
      console.error(e);
    }
  }, [year]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-[#F2F2EB] rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h3 className="font-bold text-gray-800 uppercase tracking-wider">
            Bảng Tra Tiết Khí Năm {year}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-gray-200 rounded-full text-gray-500 transition-colors"
            aria-label="Đóng"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
        <div className="overflow-y-auto p-4">
          <div className="grid grid-cols-2 gap-3">
            {terms.map((term, idx) => (
              <div
                key={idx}
                className="flex flex-col p-3 border border-gray-100 rounded-xl bg-gray-50/50 hover:bg-amber-50 hover:border-amber-200 transition-colors"
              >
                <span className="text-amber-700 font-bold text-sm tracking-wide">
                  {term.name}
                </span>
                <span className="text-gray-600 font-mono text-xs mt-1">
                  {term.solar.toYmdHms()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};



import { useLanguage } from "./contexts/LanguageContext";

const FastInput = React.memo(
  ({ value, onChange, name, delay, ...props }: any) => {
    const handleChange = (e: any) => {
      if (onChange) {
        onChange(e);
      }
    };
    return (
      <input name={name} value={value} onChange={handleChange} {...props} />
    );
  },
);

export default function App() {
  return <AppContent />;
}

function AppContent() {
  const { t } = useLanguage();
  const [showSettings, setShowSettings] = useState(false);
  const [userApiKey, setUserApiKey] = useState(() => {
    try {
      return typeof window !== "undefined"
        ? localStorage.getItem("user_gemini_key") || ""
        : "";
    } catch (e) {
      return "";
    }
  });
  const [accessCode, setAccessCode] = useState(() => {
    try {
      return typeof window !== "undefined"
        ? localStorage.getItem("user_access_code") || ""
        : "";
    } catch (e) {
      return "";
    }
  });
  const [user, setUser] = useState<any>(null);
  const [copySuccess, setCopySuccess] = useState(false);
  const [appLightboxImage, setAppLightboxImage] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u: any) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (showSettings) {
      try {
        setUserApiKey(localStorage.getItem("user_gemini_key") || "");
        setAccessCode(localStorage.getItem("user_access_code") || "");
      } catch (e) {}
    }
  }, [showSettings]);

  const saveSettings = () => {
    try {
      localStorage.setItem("user_gemini_key", userApiKey);
      localStorage.setItem("user_access_code", accessCode);
      localStorage.setItem("user_gemini_model", selectedModel);
    } catch (e) {
      console.warn("Could not save settings to localStorage.");
    }
    setShowSettings(false);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText("https://aistudio.google.com/app/apikey");
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };
  const [activeTab, setActiveTab] = useState<
    | "lichBatQuai"
    | "xemNgay"
    | "gieoQue"
    | "muoiHaiHao"
    | "honNhan"
    | "tuTru"
    | "tuVi"
    | "tuViHoi"
    | "thaiTo"
    | "thaiAt"
    | "kyMon"
    | "ptDonGiap"
    | "huyenKhong"
    | "ptNha"
    | "thanSoHoc"
    | "chiTay"
    | "nhanTuong"
    | "tarot"
  >("lichBatQuai");

  const navTabsRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkTabScroll = useCallback(() => {
    if (navTabsRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = navTabsRef.current;
      setCanScrollLeft(scrollLeft > 4);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 4);
    }
  }, []);

  useEffect(() => {
    checkTabScroll();
    const el = navTabsRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.deltaY !== 0) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      }
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    el.addEventListener("scroll", checkTabScroll);
    window.addEventListener("resize", checkTabScroll);

    return () => {
      el.removeEventListener("wheel", handleWheel);
      el.removeEventListener("scroll", checkTabScroll);
      window.removeEventListener("resize", checkTabScroll);
    };
  }, [checkTabScroll]);

  useEffect(() => {
    if (navTabsRef.current) {
      const activeBtn = navTabsRef.current.querySelector<HTMLElement>(
        `[data-tab-id="${activeTab}"]`
      );
      if (activeBtn) {
        activeBtn.scrollIntoView({
          behavior: "smooth",
          inline: "center",
          block: "nearest",
        });
      }
    }
  }, [activeTab]);

  const scrollTabs = (direction: "left" | "right") => {
    if (navTabsRef.current) {
      const offset = direction === "left" ? -260 : 260;
      navTabsRef.current.scrollBy({ left: offset, behavior: "smooth" });
    }
  };

  const [selectedModel, setSelectedModel] = useState(() => {
    try {
      if (typeof localStorage !== "undefined") {
        const stored = localStorage.getItem("user_gemini_model");
        // Aggressive migration for ALL legacy versions or invalid names
        if (stored && (
          !RECOMMENDED_MODELS.includes(stored) || 
          stored.includes("gemini-1.5") || 
          stored.includes("gemini-2.0")
        )) {
          localStorage.setItem("user_gemini_model", GEMINI_MODEL);
          return GEMINI_MODEL;
        }
        return stored || GEMINI_MODEL;
      }
    } catch (e) {}
    return GEMINI_MODEL;
  });
  const [tuTruManhPhai, setTuTruManhPhai] = useState<boolean>(false);
  const [gieoQueMode, setGieoQueMode] = useState<
    "thuCong" | "linhUng" | "yNghia"
  >("thuCong");
  const [manualLines, setManualLines] = useState<boolean[]>([
    true,
    true,
    true,
    true,
    true,
    true,
  ]); // true = Yang, false = Yin. Index 0 is Hào 1
  const [manualMovingLines, setManualMovingLines] = useState<Set<number>>(
    new Set(),
  );
  const [manualToggledLines, setManualToggledLines] = useState<Set<number>>(
    new Set(),
  );
  const [manualIsCast, setManualIsCast] = useState<boolean>(false);
  const [manualCastDate, setManualCastDate] = useState<{
    year: number | string;
    month: number | string;
    day: number | string;
    hour: number | string;
  }>(() => {
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
      hour: now.getHours(),
    };
  });
  const [manualCastLunarInfo, setManualCastLunarInfo] = useState<any>(null);
  const [linhUngLines, setLinhUngLines] = useState<number[]>([]);
  const [linhUngToggledLines, setLinhUngToggledLines] = useState<Set<number>>(
    new Set(),
  );
  const [linhUngDateInfo, setLinhUngDateInfo] = useState<any>(null);
  const [linhUngShowMain, setLinhUngShowMain] = useState(false);
  const [linhUngShowChanged, setLinhUngShowChanged] = useState(false);
  const [selectedLookupHex, setSelectedLookupHex] = useState<{
    upper: number;
    lower: number;
  } | null>(null);
  const [gieoQueQuestion, setGieoQueQuestion] = useState("");
  const [gieoQueAnalysis, setGieoQueAnalysis] = useState("");
  const [isAnalyzingGieoQue, setIsAnalyzingGieoQue] = useState(false);
  const [interimGieoQueQuestion, setInterimGieoQueQuestion] = useState("");
  const [speakingGieoQue, setSpeakingGieoQue] = useState(false);

  const speakGieoQueResult = (text: string) => {
    if (speakingGieoQue) {
      cancelSpeech();
      setSpeakingGieoQue(false);
      return;
    }
    speakTextHelper(
      text,
      () => setSpeakingGieoQue(true),
      () => setSpeakingGieoQue(false),
      () => setSpeakingGieoQue(false)
    );
  };
  const tieuVanRef = useRef<HTMLDivElement>(null);
  const liuNianRef = useRef<HTMLDivElement>(null);
  const liuThangRef = useRef<HTMLDivElement>(null);
  const liuNgayRef = useRef<HTMLDivElement>(null);
  const [showJieQiModal, setShowJieQiModal] = useState(false);
  const [selectedLiuNian, setSelectedLiuNian] = useState<number>(
    new Date().getFullYear(),
  );
  const [liuNianStartYear, setLiuNianStartYear] = useState<number>(
    new Date().getFullYear(),
  );
  const [selectedMonthIdx, setSelectedMonthIdx] = useState<number>(0);
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(0);
  const [selectedHourIdx, setSelectedHourIdx] = useState<number>(-1);
  const [savedProfiles, setSavedProfiles] = useState<any[]>([]);
  const [showProfileList, setShowProfileList] = useState(false);

  const handleSaveApiKey = () => {
    if (userApiKey.trim()) {
      try {
        localStorage.setItem("user_gemini_key", userApiKey.trim());
        localStorage.setItem("user_gemini_model", selectedModel);
      } catch (e) {
        console.warn("Could not save to localStorage.");
      }
      setShowSettings(false);
      alert("Đã lưu cấu hình API thành công!");
    }
  };

  const handleClearApiKey = () => {
    try {
      localStorage.removeItem("user_gemini_key");
    } catch (e) {}
    setUserApiKey("");
    alert("Đã xóa cấu hình API!");
  };

  useEffect(() => {
    // Ngăn chặn hành vi "Kéo để tải lại" (Pull-to-refresh) trên ứng dụng APK/WebView
    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      if (scrollY === 0) {
        // Có thể thêm logic kiểm tra hướng vuốt ở đây nếu cần
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      // Nếu overscroll-behavior: none trong CSS chưa đủ, ta có thể can thiệp thêm ở đây
    };

    document.addEventListener("touchstart", handleTouchStart, {
      passive: true,
    });
    return () => document.removeEventListener("touchstart", handleTouchStart);
  }, []);

  useEffect(() => {
    loadBaziProfiles(user).then((profiles) => {
      if (profiles && profiles.length > 0) {
        setSavedProfiles(profiles);
      }
    });
  }, [user]);

  // Sync core state with shared profile on initial mount or from storage updates
  useEffect(() => {
    const handleSync = () => {
      try {
        const stored = localStorage.getItem("lunar_bazi_shared_profile");
        if (stored) {
          const p = JSON.parse(stored);
          if (p && p.year) {
            setTuTruForm({
              name: p.name || "",
              year: p.year,
              month: p.month,
              day: p.day,
              hour: p.hour || 0,
              gender: p.gender === "female" ? "female" : "male",
            });
            setDate({
              name: p.name || "",
              year: p.year,
              month: p.month,
              day: p.day,
              hour: p.hour || 0,
            });
            setGender(p.gender === "female" ? "female" : "male");
            setIsLunarInput(!!p.isLunar);
            setTuTruChartGenerated(true);

            // Populate marriage dates
            if (p.gender === "female") {
              setFemaleDate({
                name: p.name || "",
                year: p.year,
                month: p.month,
                day: p.day,
                hour: p.hour || 0,
              });
            } else {
              setMaleDate({
                name: p.name || "",
                year: p.year,
                month: p.month,
                day: p.day,
                hour: p.hour || 0,
              });
            }
          }
        }
      } catch (e) {
        console.warn("Error reading shared profile", e);
      }
    };

    window.addEventListener("storage_profile_updated", handleSync);
    return () => window.removeEventListener("storage_profile_updated", handleSync);
  }, []);

  const saveCurrentProfile = () => {
    const newProfile = {
      id: Date.now().toString(),
      name: date.name || "Người dùng",
      year: date.year,
      month: date.month,
      day: date.day,
      hour: date.hour,
      gender: gender,
      isLunar: isLunarInput,
      createdAt: Date.now(),
    };
    const updated = [newProfile, ...savedProfiles];
    setSavedProfiles(updated);
    saveBaziProfiles(updated, user);
    alert("Đã lưu lá số thành công!");
  };

  const deleteProfile = (id: string) => {
    const updated = savedProfiles.filter((p) => p.id !== id);
    setSavedProfiles(updated);
    saveBaziProfiles(updated, user);
  };

  const handleImportProfiles = (imported: any[]) => {
    const mergedMap = new Map<string, any>();
    imported.forEach((p) => {
      if (p && p.id) mergedMap.set(p.id, p);
    });
    savedProfiles.forEach((p) => {
      if (p && p.id) mergedMap.set(p.id, p);
    });
    const updated = Array.from(mergedMap.values());
    setSavedProfiles(updated);
    saveBaziProfiles(updated, user);
    alert(`Đã nhập thành công ${imported.length} lá số thân chủ!`);
  };

  const syncPrimaryProfile = (p: {
    name: string;
    year: number | string;
    month: number | string;
    day: number | string;
    hour: number | string;
    gender: "male" | "female";
    isLunar: boolean;
  }) => {
    try {
      localStorage.setItem("lunar_bazi_shared_profile", JSON.stringify(p));
      window.dispatchEvent(new Event("storage_profile_updated"));
    } catch (e) {
      console.warn("Could not sync primary profile to localStorage.", e);
    }
  };

  const loadProfile = (profile: any) => {
    const isProfileFemale = profile.gender === "female" || profile.gender === "F";
    const updatedForm = {
      name: profile.name,
      year: profile.year,
      month: profile.month,
      day: profile.day,
      hour: profile.hour,
      gender: (isProfileFemale ? "female" : "male") as "male" | "female",
    };
    setTuTruForm(updatedForm);
    setDate({
      name: profile.name,
      year: profile.year,
      month: profile.month,
      day: profile.day,
      hour: profile.hour,
    });
    setGender(isProfileFemale ? "female" : "male");
    setIsLunarInput(!!profile.isLunar);
    setTuTruChartGenerated(true);
    setBaziChat([]);
    setBaziTuBinhChat([]);
    setBaziManhPhaiChat([]);
    
    setBaguaDate({
      year: profile.year,
      month: profile.month,
      day: profile.day,
      hour: profile.hour,
      minute: 0,
    });

    if (isProfileFemale) {
      setFemaleDate({
        name: profile.name,
        year: profile.year,
        month: profile.month,
        day: profile.day,
        hour: profile.hour,
      });
    } else {
      setMaleDate({
        name: profile.name,
        year: profile.year,
        month: profile.month,
        day: profile.day,
        hour: profile.hour,
      });
    }

    setShowProfileList(false);
    
    syncPrimaryProfile({
      name: profile.name,
      year: profile.year,
      month: profile.month,
      day: profile.day,
      hour: profile.hour,
      gender: isProfileFemale ? "female" : "male",
      isLunar: !!profile.isLunar,
    });
  };

  const baziMonths = useMemo(() => {
    if (!selectedLiuNian) return [];
    let solar = Solar.fromYmdHms(selectedLiuNian, 1, 15, 12, 0, 0);

    // Tìm ngày đầu tiên của năm Bát Tự (Lập Xuân) cho năm selectedLiuNian
    while (true) {
      const ec = solar.getLunar().getEightChar(2);
      // Bắt đầu một năm mới khi tháng là Dần và ngày tiết khí đã điểm
      if (translateGanZhi(ec.getMonthZhi()) === "Dần") {
        break;
      }
      solar = solar.next(1);
    }

    const months = [];
    for (let i = 0; i < 12; i++) {
      const currentMonthDays = [];
      const ecStart = solar.getLunar().getEightChar(2);
      const currentGanZhi = translateGanZhi(ecStart.getMonth());
      const currentZhi = translateGanZhi(ecStart.getMonthZhi());
      const currentGan = translateGanZhi(ecStart.getMonthGan());

      while (true) {
        currentMonthDays.push(solar);
        solar = solar.next(1);
        const ecNext = solar.getLunar().getEightChar(2);
        if (translateGanZhi(ecNext.getMonth()) !== currentGanZhi) {
          break;
        }
      }

      months.push({
        name: currentZhi,
        ganZhi: currentGanZhi,
        gan: currentGan,
        zhi: currentZhi,
        days: currentMonthDays,
      });
    }
    return months;
  }, [selectedLiuNian]);

  const [isLunarInput, setIsLunarInput] = useState(false);
  const [tuTruForm, setTuTruForm] = useState<{
    name: string;
    year: number | string;
    month: number | string;
    day: number | string;
    hour: number | string;
    gender: "male" | "female";
  }>({
    name: "",
    year: "",
    month: "",
    day: "",
    hour: "",
    gender: "male",
  });
  const [tuTruChartGenerated, setTuTruChartGenerated] = useState(false);
  
  const handleTuTruFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setTuTruForm((prev) => ({
      ...prev,
      [name]: name === "name" ? value : value === "" ? "" : parseInt(value),
    }));
  };

  const handleGenerateTuTru = () => {
    setDate({
      name: tuTruForm.name,
      year: tuTruForm.year,
      month: tuTruForm.month,
      day: tuTruForm.day,
      hour: tuTruForm.hour,
    });
    setGender(tuTruForm.gender);
    setTuTruChartGenerated(true);

    setBaguaDate((prev) => ({
      ...prev,
      year: tuTruForm.year || prev.year,
      month: tuTruForm.month || prev.month,
      day: tuTruForm.day || prev.day,
      hour: tuTruForm.hour !== "" ? tuTruForm.hour : prev.hour,
    }));

    if (tuTruForm.gender === "female") {
      setFemaleDate({
        name: tuTruForm.name,
        year: tuTruForm.year,
        month: tuTruForm.month,
        day: tuTruForm.day,
        hour: tuTruForm.hour,
      });
    } else {
      setMaleDate({
        name: tuTruForm.name,
        year: tuTruForm.year,
        month: tuTruForm.month,
        day: tuTruForm.day,
        hour: tuTruForm.hour,
      });
    }

    syncPrimaryProfile({
      name: tuTruForm.name,
      year: tuTruForm.year,
      month: tuTruForm.month,
      day: tuTruForm.day,
      hour: tuTruForm.hour,
      gender: tuTruForm.gender,
      isLunar: isLunarInput,
    });
  };

  const [date, setDate] = useState<{
    name: string;
    year: number | string;
    month: number | string;
    day: number | string;
    hour: number | string;
  }>(() => {
    const now = new Date();
    return {
      name: "Hội Viên",
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
      hour: now.getHours(),
    };
  });

  const [baguaDate, setBaguaDate] = useState<{
    year: number | string;
    month: number | string;
    day: number | string;
    hour: number | string;
    minute: number | string;
  }>(() => {
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
      hour: now.getHours(),
      minute: now.getMinutes(),
    };
  });
  const [baguaLunarInfo, setBaguaLunarInfo] = useState<any>(null);
  const [isBaguaAutoUpdate, setIsBaguaAutoUpdate] = useState(true);

  const [maleDate, setMaleDate] = useState<{
    name: string;
    year: number | string;
    month: number | string;
    day: number | string;
    hour: number | string;
  }>({
    name: "Nam",
    year: "",
    month: "",
    day: "",
    hour: "",
  });
  const [femaleDate, setFemaleDate] = useState<{
    name: string;
    year: number | string;
    month: number | string;
    day: number | string;
    hour: number | string;
  }>({
    name: "Nữ",
    year: "",
    month: "",
    day: "",
    hour: "",
  });

  const [maleLunarInfo, setMaleLunarInfo] = useState<any>(null);
  const [femaleLunarInfo, setFemaleLunarInfo] = useState<any>(null);

  const [lunarInfo, setLunarInfo] = useState<any>(null);
  const [gender, setGender] = useState<"male" | "female">("male");

  const pillars = useMemo(() => {
    if (!lunarInfo?.lunar) return [];
    const eightChar = lunarInfo.lunar.getEightChar(2);
    return [
      {
        label: t("bazi.year"),
        gan: t(translateGanZhi(eightChar.getYearGan())),
        zhi: t(translateGanZhi(eightChar.getYearZhi())),
        nayin: t(
          NAYIN_MAP[lunarInfo.lunar.getYearNaYin()] ||
            lunarInfo.lunar.getYearNaYin(),
        ),
      },
      {
        label: `${t("bazi.month")} ${Math.abs(lunarInfo.lunar.getMonth())}`,
        gan: t(translateGanZhi(eightChar.getMonthGan())),
        zhi: t(translateGanZhi(eightChar.getMonthZhi())),
        nayin: t(
          NAYIN_MAP[lunarInfo.lunar.getMonthNaYin()] ||
            lunarInfo.lunar.getMonthNaYin(),
        ),
      },
      {
        label: t("bazi.day"),
        gan: t(translateGanZhi(eightChar.getDayGan())),
        zhi: t(translateGanZhi(eightChar.getDayZhi())),
        nayin: t(
          NAYIN_MAP[lunarInfo.lunar.getDayNaYin()] ||
            lunarInfo.lunar.getDayNaYin(),
        ),
      },
      {
        label: t("bazi.gio"),
        gan: t(translateGanZhi(eightChar.getTimeGan())),
        zhi: t(translateGanZhi(eightChar.getTimeZhi())),
        nayin: t(
          NAYIN_MAP[lunarInfo.lunar.getTimeNaYin()] ||
            lunarInfo.lunar.getTimeNaYin(),
        ),
      },
    ];
  }, [lunarInfo?.lunar, t]);

  const dayGan = pillars[2]?.gan || "";

  const liuNianYears = useMemo(() => {
    if (!lunarInfo?.lunar || !dayGan) return [];
    const birthYear = lunarInfo.lunar.getYear();
    return Array.from({ length: 100 }, (_, index) => {
      const currentYear = birthYear + index;
      const solarYear = Solar.fromYmdHms(currentYear, 7, 1, 0, 0, 0);
      const lYear = solarYear.getLunar();
      const gz = translateGanZhi(lYear.getYearInGanZhi());
      const [g, z] = gz.split(" ");
      return {
        year: currentYear,
        g,
        z,
        ttGan: getThapThan(dayGan, g),
        ttZhi: getThapThan(dayGan, TANG_DON[z]?.[0] || ""),
      };
    });
  }, [lunarInfo?.lunar, dayGan]);

  const xiaoYunMap = useMemo(() => {
    if (!lunarInfo?.lunar || !dayGan || pillars.length < 4) return {};
    const birthYear = lunarInfo.lunar.getYear();
    const isForward =
      (gender === "male" && GAN_INFO[pillars[0]?.gan]?.polarity === "Yang") ||
      (gender === "female" && GAN_INFO[pillars[0]?.gan]?.polarity === "Yin");
    const direction = isForward ? 1 : -1;
    const hourGan = pillars[3]?.gan || "";
    const hourZhi = pillars[3]?.zhi || "";
    const hourGanIdx = GANS.indexOf(hourGan);
    const hourZhiIdx = ZHIS.indexOf(hourZhi);

    const yearZhiIdx = ZHIS.indexOf(pillars[0]?.zhi || "");
    let startTieuHanZhiIdx = 1; // Sửu
    if ([8, 0, 4].includes(yearZhiIdx)) {
      startTieuHanZhiIdx = 10; // Tuất (Thân Tý Thìn)
    } else if ([2, 6, 10].includes(yearZhiIdx)) {
      startTieuHanZhiIdx = 4; // Thìn (Dần Ngọ Tuất)
    } else if ([5, 9, 1].includes(yearZhiIdx)) {
      startTieuHanZhiIdx = 7; // Mùi (Tỵ Dậu Sửu)
    } else {
      startTieuHanZhiIdx = 1; // Sửu (Hợi Mão Mùi)
    }
    const tieuHanDirection = gender === "male" ? 1 : -1;

    const map: Record<
      number,
      { g: string; z: string; ttGan: string; ttZhi: string; cungTieuHan: string; age: number }
    > = {};

    for (let i = 0; i < 100; i++) {
      const targetYear = birthYear + i;
      const age = i + 1; // Tuổi mụ (1 tuổi mụ tại năm sinh)
      const gIdx = ((hourGanIdx + direction * age) % 10 + 10) % 10;
      const zIdx = ((hourZhiIdx + direction * age) % 12 + 12) % 12;
      const g = GANS[gIdx] || "";
      const z = ZHIS[zIdx] || "";

      const hanZhiIdx =
        ((startTieuHanZhiIdx + tieuHanDirection * (age - 1)) % 12 + 12) % 12;
      const cungTieuHan = ZHIS[hanZhiIdx] || "";

      map[targetYear] = {
        g,
        z,
        ttGan: getThapThan(dayGan, g),
        ttZhi: getThapThan(dayGan, TANG_DON[z]?.[0] || ""),
        cungTieuHan,
        age,
      };
    }
    return map;
  }, [lunarInfo?.lunar, gender, dayGan, pillars]);

  const [baziQuestion, setBaziQuestion] = useState<string>("");
  const [baziChat, setBaziChat] = useState<
    { role: "user" | "model"; text: string; imageInfo?: { mimeType: string; data: string }; image?: string }[]
  >([]);
  const [baziTuBinhChat, setBaziTuBinhChat] = useState<
    { role: "user" | "model"; text: string; imageInfo?: { mimeType: string; data: string }; image?: string }[]
  >([]);
  const [baziManhPhaiChat, setBaziManhPhaiChat] = useState<
    { role: "user" | "model"; text: string; imageInfo?: { mimeType: string; data: string }; image?: string }[]
  >([]);

  // Keep active baziChat synced with the currently selected school
  useEffect(() => {
    setBaziChat(tuTruManhPhai ? baziManhPhaiChat : baziTuBinhChat);
  }, [tuTruManhPhai, baziManhPhaiChat, baziTuBinhChat]);
  const [baziImage, setBaziImage] = useState<ProcessedImage | null>(null);
  const [interimBaziQuestion, setInterimBaziQuestion] = useState<string>("");
  const [speakingBaziIndex, setSpeakingBaziIndex] = useState<number | null>(null);
  const [baziPhaseText, setBaziPhaseText] = useState<string>("");
  const [isAnalyzingTuBinh, setIsAnalyzingTuBinh] = useState<boolean>(false);
  const [tuBinhPhaseText, setTuBinhPhaseText] = useState<string>("");
  const [isAnalyzingManhPhai, setIsAnalyzingManhPhai] = useState<boolean>(false);
  const [manhPhaiPhaseText, setManhPhaiPhaseText] = useState<string>("");

  useEffect(() => {
    setupSpeechSynthesis();
    return () => cancelSpeech();
  }, []);

  const speakBaziResult = (text: string, index: number) => {
    if (speakingBaziIndex === index) {
      cancelSpeech();
      setSpeakingBaziIndex(null);
      return;
    }
    speakTextHelper(
      text,
      () => setSpeakingBaziIndex(index),
      () => setSpeakingBaziIndex(null),
      () => setSpeakingBaziIndex(null)
    );
  };
  const [marriageQuestion, setMarriageQuestion] = useState<string>("");
  const [lichQuestion, setLichQuestion] = useState<string>("");
  const [marriageAiAnalysis, setMarriageAiAnalysis] = useState<string>("");
  const [lichAiAnalysis, setLichAiAnalysis] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [isAnalyzingMarriage, setIsAnalyzingMarriage] = useState(false);
  const [isAnalyzingLich, setIsAnalyzingLich] = useState(false);
  const [autoLichAnalysis, setAutoLichAnalysis] = useState<string>("");
  const [isAutoAnalyzing, setIsAutoAnalyzing] = useState(false);
  const [lastAutoAnalyzedSignature, setLastAutoAnalyzedSignature] =
    useState<string>("");
  const lastAutoAnalyzedTimeRef = useRef<number>(0);
  const [customRemainder, setCustomRemainder] = useState<number | null>(null);
  const [customQuotient, setCustomQuotient] = useState<number | null>(null);

  const getTrigramFromBinary = (binary: number[]) => {
    for (let i = 0; i < 8; i++) {
      const b = TRIGRAM_LINES[i as keyof typeof TRIGRAM_LINES].binary;
      if (b[0] === binary[0] && b[1] === binary[1] && b[2] === binary[2]) {
        return i;
      }
    }
    return 0;
  };

  useEffect(() => {
    if (activeTab === "tuTru") {
      setTimeout(() => {
        const currentYear = new Date().getFullYear();
        if (tieuVanRef.current) {
          const el = tieuVanRef.current.querySelector(
            `[data-year="${currentYear}"]`,
          );
          if (el)
            tieuVanRef.current.scrollTo({
              left: (el as HTMLElement).offsetLeft - 60,
              behavior: "smooth",
            });
        }
        if (liuNianRef.current) {
          const el = liuNianRef.current.querySelector(
            `[data-year="${currentYear}"]`,
          );
          if (el)
            liuNianRef.current.scrollTo({
              left: (el as HTMLElement).offsetLeft - 60,
              behavior: "smooth",
            });
        }
        if (liuThangRef.current)
          liuThangRef.current.scrollTo({ left: 0, behavior: "smooth" });
        if (liuNgayRef.current)
          liuNgayRef.current.scrollTo({ left: 0, behavior: "smooth" });
      }, 100);
    }
  }, [activeTab, lunarInfo]);

  useEffect(() => {
    if (liuThangRef.current)
      liuThangRef.current.scrollTo({ left: 0, behavior: "smooth" });
    if (liuNgayRef.current)
      liuNgayRef.current.scrollTo({ left: 0, behavior: "smooth" });
  }, [selectedLiuNian, selectedMonthIdx]);

  useEffect(() => {
    try {
      const year = Number(date.year);
      const month = Number(date.month);
      const day = Number(date.day);
      const hour = Number(date.hour);

      if (
        !year ||
        year < 1 ||
        !month ||
        month < 1 ||
        month > 12 ||
        !day ||
        day < 1 ||
        day > 31 ||
        isNaN(hour) ||
        hour < 0 ||
        hour > 23
      ) {
        return;
      }

      let solarDate: any;
      if (isLunarInput) {
        const lunarDate = Lunar.fromYmd(year, month, day);
        solarDate = lunarDate.getSolar();
      } else {
        solarDate = Solar.fromYmdHms(year, month, day, hour, 0, 0);
      }

      const info = calculateLunarInfo(
        solarDate.getYear(),
        solarDate.getMonth(),
        solarDate.getDay(),
        hour,
        0,
        gender,
      );
      if (info) {
        setLunarInfo(info);
      }
    } catch (error) {
      console.error("Invalid date or lunar input", error);
    }
  }, [date, isLunarInput, gender]);

  useEffect(() => {
    try {
      const year = Number(baguaDate.year);
      const month = Number(baguaDate.month);
      const day = Number(baguaDate.day);
      const hour = Number(baguaDate.hour);
      const minute = Number(baguaDate.minute || 0);

      if (
        !year ||
        year < 1 ||
        !month ||
        month < 1 ||
        month > 12 ||
        !day ||
        day < 1 ||
        day > 31 ||
        isNaN(hour) ||
        hour < 0 ||
        hour > 23 ||
        isNaN(minute) ||
        minute < 0 ||
        minute > 59
      ) {
        return;
      }

      const solarDate = Solar.fromYmdHms(
        year,
        month,
        day,
        hour || 0,
        minute,
        0,
      );
      const info = calculateLunarInfo(
        solarDate.getYear(),
        solarDate.getMonth(),
        solarDate.getDay(),
        hour,
        minute,
        gender,
      );
      if (info) {
        setBaguaLunarInfo(info);
        // Save current Bagua calendar context for AI analyzers
        const contextStr = `[Thời gian hiện tại theo Lịch Bát Quái]:
- Dương lịch: Giờ ${baguaDate.hour}:${String(baguaDate.minute).padStart(2, '0')}, Ngày ${baguaDate.day}/${baguaDate.month}/${baguaDate.year}
- Âm lịch: Ngày ${info.lunarDay}/${info.lunarMonth}/${info.lunarYear} (Giờ ${info.lunarHourName}, Ngày ${info.lunarDayName}, Tháng ${info.lunarMonthName}, Năm ${info.lunarYearName})
- Nạp âm: Giờ ${info.hourMang || ""}, Ngày ${info.dayMang || ""}, Tháng ${info.monthMang || ""}, Năm ${info.yearMang || ""}
- Quẻ lập (Âm lịch): Quẻ Chính là ${HEXAGRAM_NAMES[`${info.remainder % 8},${info.finalQuotient % 8}`] || ""}, Hào động là ${info.changingLine}`;
        localStorage.setItem("bagua_calendar_context", contextStr);
      }
    } catch (error) {
      console.error("Invalid bagua date input", error);
    }
  }, [baguaDate, gender]);

  useEffect(() => {
    if (!isBaguaAutoUpdate || activeTab !== "lichBatQuai") return;

    const intervalId = setInterval(() => {
      const now = new Date();
      setBaguaDate((prev) => {
        if (
          prev.year === now.getFullYear() &&
          prev.month === now.getMonth() + 1 &&
          prev.day === now.getDate() &&
          prev.hour === now.getHours() &&
          prev.minute === now.getMinutes()
        ) {
          return prev;
        }
        return {
          year: now.getFullYear(),
          month: now.getMonth() + 1,
          day: now.getDate(),
          hour: now.getHours(),
          minute: now.getMinutes(),
        };
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [isBaguaAutoUpdate, activeTab]);

  useEffect(() => {
    try {
      const year = Number(maleDate.year);
      const month = Number(maleDate.month);
      const day = Number(maleDate.day);
      const hour = Number(maleDate.hour);

      if (!year) {
        setMaleLunarInfo(null);
        return;
      }

      // If full date is provided
      if (
        month &&
        day &&
        !isNaN(hour) &&
        month >= 1 &&
        month <= 12 &&
        day >= 1 &&
        day <= 31 &&
        hour >= 0 &&
        hour <= 23
      ) {
        const info = calculateLunarInfo(year, month, day, hour, 0, "male");
        setMaleLunarInfo(info);
      } else {
        // If only year is provided
        const info = calculateYearOnlyInfo(year, "male");
        setMaleLunarInfo(info);
      }
    } catch (e) {}
  }, [maleDate]);

  useEffect(() => {
    try {
      const year = Number(femaleDate.year);
      const month = Number(femaleDate.month);
      const day = Number(femaleDate.day);
      const hour = Number(femaleDate.hour);

      if (!year) {
        setFemaleLunarInfo(null);
        return;
      }

      // If full date is provided
      if (
        month &&
        day &&
        !isNaN(hour) &&
        month >= 1 &&
        month <= 12 &&
        day >= 1 &&
        day <= 31 &&
        hour >= 0 &&
        hour <= 23
      ) {
        const info = calculateLunarInfo(year, month, day, hour, 0, "female");
        setFemaleLunarInfo(info);
      } else {
        // If only year is provided
        const info = calculateYearOnlyInfo(year, "female");
        setFemaleLunarInfo(info);
      }
    } catch (e) {}
  }, [femaleDate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setDate((prev) => ({
      ...prev,
      [name]: name === "name" ? value : value === "" ? "" : parseInt(value),
    }));
    setBaziChat([]);
    setBaziTuBinhChat([]);
    setBaziManhPhaiChat([]);
  };

  const handleBaguaInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsBaguaAutoUpdate(false);
    const { name, value } = e.target;
    setBaguaDate((prev) => ({
      ...prev,
      [name]: value === "" ? "" : parseInt(value),
    }));
  };

  const analyzeMarriage = async (
    maleInfo: any,
    femaleInfo: any,
    comp: any,
    question?: string,
  ) => {
    setIsAnalyzingMarriage(true);
    setMarriageAiAnalysis("");
    try {
      const baguaContext = localStorage.getItem("bagua_calendar_context") || "";
      const prompt = `Bạn là Đại sư tư vấn hôn nhân và phong thủy hàng đầu, tinh thông các kỳ thư: "Hiệp Kỷ Biện Phương Thư", "Ngọc Hạp Ký", "Tam Mệnh Thông Hội", phép "Lữ Tài Hiệp Hôn" và "Bát San Giao Chiến". Hãy luận sơ bộ mức độ hòa hợp của cặp đôi sau dựa trên lý luận sâu sắc của cổ nhân.

${baguaContext ? `[BỐ CẢNH THỜI GIAN HIỆN TẠI (LỊCH BÁT QUÁI)]:\n${baguaContext}\n` : ""}

THÔNG TIN CẶP ĐÔI:
NAM: ${maleInfo?.lunarYearName || "Chưa có năm sinh"} (${maleInfo?.yearMang || ""}), Cung phi: ${maleInfo?.yearPhiCung || ""}, Sinh cung: ${maleInfo?.yearSinhCung || ""}
NỮ: ${femaleInfo?.lunarYearName || "Chưa có năm sinh"} (${femaleInfo?.yearMang || ""}), Cung phi: ${femaleInfo?.yearPhiCung || ""}, Sinh cung: ${femaleInfo?.yearSinhCung || ""}
KẾT QUẢ SƠ BỘ: Tổng ${comp?.totalScore ?? 0}%, Nam tốt ${comp?.maleGoodPercent ?? 0}%, Nữ tốt ${comp?.femaleGoodPercent ?? 0}%

${
  question
    ? `CÂU HỎI CỤ THỂ: "${question}"

YÊU CẦU DỰA TRÊN CỔ THƯ:
1. CHỈ TRẢ LỜI TRỰC TIẾP vào câu hỏi trên bằng cách trích dẫn lý thuyết từ các kỳ thư hoặc phép Lữ Tài. Không trả lời tổng quát rườm rà.
2. Trình bày súc tích, ngắn gọn, đi thẳng vào vấn đề kỹ thuật chuyên môn (Cát/Hung ở đâu, phạm Bát San gì, có cách nào hóa giải không...).
3. Câu trả lời phải mang đậm tính hàn lâm nhưng vẫn có giá trị tư vấn thực tế.`
    : `YÊU CẦU LUẬN ĐOÁN (Theo Cổ Thư):
1. Sự hòa hợp về Thiên Can, Địa Chi (Tương sinh, Tương khắc, Tam hợp, Lục xung...).
2. Sự hòa hợp về Ngũ Hành (Mạng) nạp âm năm sinh.
3. Luận Bát San Giao Chiến (Lữ Tài Hiệp Hôn) qua Cung Phi và Cung Sinh (Sinh Khí, Thiên Y, Diên Niên, Phục Vị hay Lục Sát, Họa Hại, Ngũ Quỷ, Tuyệt Mệnh).
4. Phân tích nguyên nhân sâu xa của những điểm thuận lợi và hung hiểm.
5. Đưa ra pháp môn hóa giải xung khắc cụ thể, thiết thực để duy trì tổ ấm.`
}

QUY TẮC: 
1. TUYỆT ĐỐI KHÔNG lời chào, không lời dẫn rườm rà (ví dụ "Dưới đây là...", "Chào bạn...").
2. ĐI THẲNG VÀO VẤN ĐỀ. Trả lời súc tích, ngắn gọn nhất có thể nhưng vẫn đảm bảo giá trị chuyên môn cao.
3. Trình bày bằng tiếng Việt, dùng Markdown.`;

      const aiInstance = getAI();
      const stream = await aiInstance.models.generateContentStream({
        model: GEMINI_MODEL,
        contents: [{ role: "user", parts: [{ text: prompt }] }],
      });

      let fullText = "";
      for await (const chunk of stream) {
        const c = chunk as GenerateContentResponse;
        fullText += c.text || "";
        setMarriageAiAnalysis(fullText);
      }
    } catch (error: any) {
      const errStr = handleAIError(error);
      if (error?.message !== "API_KEY_MISSING" && !errStr.toLowerCase().includes("api key") && !errStr.includes("MÃ API KEY")) {
        console.error("Marriage AI Analysis Error:", error);
      }
      if (
        errStr.toLowerCase().includes("api key") ||
        errStr.toLowerCase().includes("quota") ||
        error?.message === "API_KEY_MISSING"
      )
        setShowSettings(true);
      setMarriageAiAnalysis(errStr);
    } finally {
      setIsAnalyzingMarriage(false);
    }
  };

  const analyzeBazi = async (
    pillars: any[],
    lunar: any,
    gender: string,
    name: string,
    question?: string,
    imageToAnalyze?: ProcessedImage | null,
    targetSchool?: "tubinh" | "manhphai",
  ) => {
    cancelSpeech();
    setSpeakingBaziIndex(null);
    const isManhPhai = targetSchool !== undefined ? targetSchool === "manhphai" : tuTruManhPhai;
    if (targetSchool !== undefined && tuTruManhPhai !== isManhPhai) {
      setTuTruManhPhai(isManhPhai);
    }
    setIsAnalyzing(true);
    if (isManhPhai) {
      setIsAnalyzingManhPhai(true);
      setManhPhaiPhaseText("🔮 Đang chuẩn bị luận Bát Tự Manh Phái...");
    } else {
      setIsAnalyzingTuBinh(true);
      setTuBinhPhaseText("🔮 Đang chuẩn bị luận Bát Tự Tử Bình...");
    }

    const updateBaziPhase = (text: string) => {
      setBaziPhaseText(text);
      if (isManhPhai) {
        setManhPhaiPhaseText(text);
      } else {
        setTuBinhPhaseText(text);
      }
    };

    try {
      const targetChatSetter = isManhPhai ? setBaziManhPhaiChat : setBaziTuBinhChat;
      const currentSchoolChat = isManhPhai ? baziManhPhaiChat : baziTuBinhChat;

      const activeImage = imageToAnalyze !== undefined ? imageToAnalyze : baziImage;
      const imageInfo = activeImage ? { mimeType: activeImage.mimeType, data: activeImage.base64 } : undefined;

      const isTruncatedText = (text: string): boolean => {
        if (!text) return false;
        const trimmed = text.trim();
        if (trimmed.length < 20) return false;
        const lastChar = trimmed.slice(-1);
        const endsWithPunct = /[.!?:"*`\]}\n\)]/.test(lastChar);
        const endsWithIncompleteWord = /(,|-|—|–|…|và|là|hoặc|như|nhưng|bởi|vì|mà|nên|tại|với|của|trong|ngoài|khi|được|cho|có|phải|đặc\s+biệt|nhất\s+là|cụ\s+thể|gồm|bao\s+gồm)\s*,?$/i.test(trimmed);
        if (endsWithIncompleteWord) return true;
        if (!endsWithPunct) return true;
        return false;
      };

      // Helper check cho Thiên Khắc Địa Xung & Thiên Hợp Địa Hợp
      const isStemClashLocal = (g1: string, g2: string): boolean => {
        const info1 = GAN_INFO[g1];
        const info2 = GAN_INFO[g2];
        if (!info1 || !info2) return false;
        if (info1.polarity !== info2.polarity) return false;
        const el1 = info1.element;
        const el2 = info2.element;
        return (
          (el1 === "Kim" && el2 === "Mộc") ||
          (el1 === "Mộc" && el2 === "Kim") ||
          (el1 === "Thủy" && el2 === "Hỏa") ||
          (el1 === "Hỏa" && el2 === "Thủy") ||
          (el1 === "Mộc" && el2 === "Thổ") ||
          (el1 === "Thổ" && el2 === "Mộc") ||
          (el1 === "Hỏa" && el2 === "Kim") ||
          (el1 === "Kim" && el2 === "Hỏa") ||
          (el1 === "Thổ" && el2 === "Thủy") ||
          (el1 === "Thủy" && el2 === "Thổ")
        );
      };

      const isStemCombineLocal = (g1: string, g2: string): boolean => {
        const pairs = [
          ["Giáp", "Kỷ"], ["Kỷ", "Giáp"],
          ["Ất", "Canh"], ["Canh", "Ất"],
          ["Bính", "Tân"], ["Tân", "Bính"],
          ["Đinh", "Nhâm"], ["Nhâm", "Đinh"],
          ["Mậu", "Quý"], ["Quý", "Mậu"]
        ];
        return pairs.some(([p1, p2]) => p1 === g1 && p2 === g2);
      };

      const isBranchClashLocal = (z1: string, z2: string): boolean => {
        const clashes: Record<string, string> = {
          "Tý": "Ngọ", "Ngọ": "Tý",
          "Sửu": "Mùi", "Mùi": "Sửu",
          "Dần": "Thân", "Thân": "Dần",
          "Mão": "Dậu", "Dậu": "Mão",
          "Thìn": "Tuất", "Tuất": "Thìn",
          "Tị": "Hợi", "Hợi": "Tị"
        };
        return clashes[z1] === z2;
      };

      const isBranchCombineLocal = (z1: string, z2: string): boolean => {
        const combines: Record<string, string> = {
          "Tý": "Sửu", "Sửu": "Tý",
          "Dần": "Hợi", "Hợi": "Dần",
          "Mão": "Tuất", "Tuất": "Mão",
          "Thìn": "Dậu", "Dậu": "Thìn",
          "Tị": "Thân", "Thân": "Tị",
          "Ngọ": "Mùi", "Mùi": "Ngọ"
        };
        return combines[z1] === z2;
      };

      const PILLAR_LABELS = ["Trụ Năm", "Trụ Tháng", "Trụ Ngày", "Trụ Giờ"];
      const checkPillarInteractionsLocal = (g: string, z: string, timeLabel: string) => {
        const inters: string[] = [];
        pillars.forEach((p, idx) => {
          if (!p || !p.gan || !p.zhi) return;
          const pGan = p.gan;
          const pZhi = p.zhi;
          const pName = PILLAR_LABELS[idx];

          if (isStemClashLocal(g, pGan) && isBranchClashLocal(z, pZhi)) {
            inters.push(`- **${timeLabel} (${g} ${z})** THIÊN KHẮC ĐỊA XUNG với **${pName} (${pGan} ${pZhi})**: can ${g} khắc can ${pGan} và chi ${z} xung chi ${pZhi}.`);
          } else if (isStemCombineLocal(g, pGan) && isBranchCombineLocal(z, pZhi)) {
            inters.push(`- **${timeLabel} (${g} ${z})** THIÊN HỢP ĐỊA HỢP với **${pName} (${pGan} ${pZhi})**: can ${g} hợp can ${pGan} và chi ${z} hợp chi ${pZhi}.`);
          }
        });
        return inters;
      };

      let daYunStr = "";
      let daYunListPart1 = "";
      let daYunListPart2 = "";
      const detectedDaYunList: string[] = [];
      try {
        const isForward =
          (gender === "male" &&
            GAN_INFO[pillars[0].gan]?.polarity === "Yang") ||
          (gender === "female" &&
            GAN_INFO[pillars[0].gan]?.polarity === "Yin");

        const solarBirth = lunar.getSolar();
        const jieQi = isForward ? lunar.getNextJie() : lunar.getPrevJie();
        const jqSolar = jieQi.getSolar();

        const jqDate = new Date(
          jqSolar.getYear(),
          jqSolar.getMonth() - 1,
          jqSolar.getDay(),
          jqSolar.getHour(),
          jqSolar.getMinute(),
          jqSolar.getSecond(),
        );
        const birthDate = new Date(
          solarBirth.getYear(),
          solarBirth.getMonth() - 1,
          solarBirth.getDay(),
          solarBirth.getHour(),
          solarBirth.getMinute(),
          solarBirth.getSecond(),
        );
        const diffMs = Math.abs(jqDate.getTime() - birthDate.getTime());
        const totalMinutes = Math.floor(diffMs / (1000 * 60));
        const totalLifeDays = Math.floor(totalMinutes / 12);

        const rawYearOffset = Math.floor(totalLifeDays / 360);
        const leftoverLifeDays = totalLifeDays % 360;
        const rawMonthOffset = Math.floor(leftoverLifeDays / 30);
        const sDayOffset = leftoverLifeDays % 30;

        const sYearOffset = rawYearOffset + Math.floor(rawMonthOffset / 12);
        const sMonthOffset = rawMonthOffset % 12;

        const eightChar = lunar.getEightChar(2);
        const yun = eightChar.getYun(gender === "male" ? 1 : 0);
        const rawDaYunList = yun.getDaYun();
        
        const dys = rawDaYunList.filter(
          (dy: any) => dy.getGanZhi().length > 0,
        ).slice(0, 10);

        const nowYear = new Date().getFullYear();

        const startSolarDate = new Date(birthDate.getTime());
        startSolarDate.setFullYear(
          startSolarDate.getFullYear() + sYearOffset,
        );
        startSolarDate.setMonth(startSolarDate.getMonth() + sMonthOffset);
        startSolarDate.setDate(startSolarDate.getDate() + sDayOffset);
        const startYear = startSolarDate.getFullYear();

        const formattedDaYuns = dys.map((dy: any, i: number) => {
          const startYearLabel = startYear + i * 10;
          const startAgeLabel = startYearLabel - lunar.getYear() + 1;
          const endYearLabel = startYearLabel + 9;
          const endAgeLabel = startAgeLabel + 9;
          const isCurrentLuck = nowYear >= startYearLabel && nowYear < startYearLabel + 10;
          const currentLabel = isCurrentLuck 
            ? " [ĐẠI VẬN HIỆN TẠI]"
            : "";
          return {
            index: i + 1,
            label: `Đại vận thứ ${i + 1} - Can Chi: ${translateGanZhi(dy.getGanZhi())} (Từ năm ${startYearLabel} đến năm ${endYearLabel}, từ ${startAgeLabel} đến ${endAgeLabel} tuổi mụ)${currentLabel}`
          };
        });

        daYunStr = formattedDaYuns.map(item => `- ${item.label}`).join("\n");
        daYunListPart1 = formattedDaYuns.slice(0, 5).map(item => `- ${item.label}`).join("\n");
        daYunListPart2 = formattedDaYuns.slice(5, 10).map(item => `- ${item.label}`).join("\n");

        dys.forEach((dy: any, i: number) => {
          const startYearLabel = startYear + i * 10;
          const startAgeLabel = startYearLabel - lunar.getYear() + 1;
          const gz = translateGanZhi(dy.getGanZhi());
          const [g, z] = gz.split(" ");
          const inters = checkPillarInteractionsLocal(g, z, `Đại vận từ ${startAgeLabel} tuổi mụ (${startYearLabel})`);
          detectedDaYunList.push(...inters);
        });
      } catch (e) {
        console.error("Lỗi lấy đại vận", e);
      }

      const birthYear = parseInt(tuTruForm.year) || (lunar ? lunar.getYear() : 2026);

      const detectedLuuNienList: string[] = [];
      if (liuNianYears && liuNianYears.length > 0) {
        liuNianYears.forEach((item: any) => {
          const targetYearNum = parseInt(item.year) || birthYear;
          const currentAge = targetYearNum - birthYear;
          const inters = checkPillarInteractionsLocal(item.g, item.z, `Năm ${item.year} (đương số ${currentAge} tuổi)`);
          detectedLuuNienList.push(...inters);
        });
      }

      const detectedLuuNguyetList: string[] = [];
      if (baziMonths && baziMonths.length > 0) {
        baziMonths.forEach((item: any, idx: number) => {
          const targetYearNum = selectedLiuNian || birthYear;
          const currentAge = targetYearNum - birthYear;
          const inters = checkPillarInteractionsLocal(item.gan, item.zhi, `Tháng ${idx + 1}/${targetYearNum} (đương số ${currentAge} tuổi)`);
          detectedLuuNguyetList.push(...inters);
        });
      }

      const daYunInteractionsStr = detectedDaYunList.join("\n") || "- Không có đại vận nào phạm thiên khắc địa xung hay thiên hợp địa hợp với bát tự gốc.";
      const luuNienInteractionsStr = detectedLuuNienList.join("\n") || "- Không có năm nào phạm thiên khắc địa xung hay thiên hợp địa hợp với bát tự gốc.";
      const luuNguyetInteractionsStr = detectedLuuNguyetList.join("\n") || "- Không có tháng nào phạm thiên khắc địa xung hay thiên hợp địa hợp với bát tự gốc.";

      const dayGan = pillars[2].gan;
      const yearZhi = pillars[0].zhi;
      const monthZhi = pillars[1].zhi;
      const dayZhi = pillars[2].zhi;
      const hourZhi = pillars[3].zhi;
      const commonShenSha = getShenSha(
        dayGan,
        yearZhi,
        monthZhi,
        dayZhi,
        hourZhi,
        pillars[0].gan,
        pillars,
      );
      const thaiNguyen = getThaiNguyen(pillars[1].gan, pillars[1].zhi);
      const menhCung = getMenhCung(
        ZHIS.indexOf(pillars[1].zhi),
        ZHIS.indexOf(pillars[3].zhi),
        pillars[0].gan,
      );

      const elementDistribution = calculateElementDistribution(pillars);
      const distStrings = elementDistribution.map(item => `${item.name}: ${item.value}%`).join(", ");

      const dayMasterElement = GAN_INFO[dayGan]?.element || "";
      const motherEl = ELEMENT_MOTHER[dayMasterElement] || "";
      const selfVal = elementDistribution.find((d) => d.name === dayMasterElement)?.value || 0;
      const motherVal = elementDistribution.find((d) => d.name === motherEl)?.value || 0;
      const totalSupport = selfVal + motherVal;
      const isVuong = totalSupport >= 45;
      const strengthStr = isVuong ? "Thân Vượng" : "Thân Nhược";

      const allElements = ["Mộc", "Hỏa", "Thổ", "Kim", "Thủy"];
      const presentElements = elementDistribution.map(e => e.name);
      const absentElements = allElements.filter(el => !presentElements.includes(el));

      const systemInstruction = isManhPhai
        ? `Bạn là Đại sư Bát Tự Manh Phái (Tứ Trụ) uyên thâm, truyền nhân phái mù, nắm vững cốt tủy của lý thuyết Manh Phái qua các kỳ thư kinh điển: "Manh Phái Mệnh Lý", "Mệnh Lý Khảo Nghiệm", "Mệnh Lý Trân Bảo" (Đoàn Kiến Nghiệp, Hạ Trọng Kỳ).

BÍ QUYẾT LUẬN ĐOÁN (Cốt lõi Manh Phái CHUYÊN SÂU - Bát Tự Đoàn Gia & Khảo Nghiệm Thực Chiến):
1. BỎ QUA Vượng Suy, Điều Hậu, Cách Cục truyền thống.
2. THỂ DỤNG & TÂN CHỦ (Khách Chủ): 
   + Thể là ta (Nhật chủ, Ấn, Tỷ kiếp, Lộc). Dụng là cái ta mưu cầu (Tài, Quan, Sát, Thực, Thương).
   + Tân Chủ (Cung Vị): Trụ Ngày Giờ là Chủ (trong nhà). Trụ Năm Tháng là Tân (khách/ngoài thiên hạ). Nguyên lý: Lấy Chủ (Thể) để đi vồ lấy, chế phục Tân (Dụng) ngoài cửa.
3. HIỆU SUẤT "LÀM CÔNG" (Công Thần & Phế Thần):
   + Đánh giá lá số qua việc "chế" (sinh, khắc, hợp, xung, hình, xuyên, mộ). 
   + Băng Đảng: Mộc Hỏa tạo thế đi chế Kim Thủy hay ngược lại? Cái bị chế càng có căn/gốc mà ta chế được thì công danh càng lớn. Kỵ nhất là Phản cục (ví dụ thế Mộc Hỏa đang đi khắc Kim Thủy lại lòi ra Thủy hỏa tương tranh làm phá vỡ trận).
4. SỰ TƯƠNG TÁC ĐỊA CHI (Tuyệt kỹ Manh Phái):
   + Tương Xuyên (Hại): Tử Mùi, Sửu Ngọ, Dần Tị, Mão Thìn, Thân Hợi, Dậu Tuất (Xuyên phá thảm khốc hơn Xung, thường chỉ tai nạn, mổ xẻ, mất mát đột ngột). Lộc của mình mà bị Xuyên là bị thương tổn thân thể.
   + Mộ Khố: Thìn (Thuỷ Thổ), Tuất (Hoả), Sửu (Kim), Mùi (Mộc). Khố đóng là chết (vô dụng), phải có Hình/Xung/Phá để MỞ KHỐ mới lấy được Tài Quan bên trong. Tài khố mở là đại phát.
5. TƯỢNG PHÁP & MẸO LUẬN:
   + Quỷ & Thần: Quan/Sát mà ta không chế được (hoặc nó quay lại khắc Thể) thì biến thành Quỷ (tai hoạ, bệnh ác).
   + Tượng mang theo: Ấn mang tượng nhà cửa/văn bằng; Lộc mang tượng cơ thể/hưởng thụ.
   + Thái Cực: Theo Bát Tự Đoàn Gia, xem xét điểm mấu chốt của lá số (Mắt xích quan trọng nhất làm công).
   + Lưu Niên ứng kỳ: Luận đoán chuẩn xác thời điểm cát hung theo sách "Mệnh Lý Khảo Nghiệm", lưu niên đến là việc đến (Hợp là đến, Xung là động, Xuyên là cắt đứt đột ngột, Nhập Mộ là ẩn tàng/đình trệ).`
        : `Bạn là Đại sư Bát Tự (Tứ Trụ) tinh thông các kỳ thư cổ thư và sách nghiệm lý kinh điển: "Dự Đoán Theo Tứ Trụ" (Thiệu Vĩ Hoa), "Tử Bình Chân Thuyên" (Thẩm Hiếu Chiêm), "Tử Bình Chân Thuyên Bình Chú" (Từ Lạc Ngô), "Uyên Hải Tử Bình" (Từ Đại Thăng), "Tích Thiên Tủy" (Lưu Bá Ôn), "Tích Thiên Tủy Chinh Nghĩa" (Nhậm Thiết Tiêu), "Cùng Thông Bảo Giám", "Tam Mệnh Thông Hội" (Vạn Dân Anh), "Thần Phong Thông Khảo" (Trương Nam), "Bát Tự Nghiệm Lý" (Trần Viên), và "Ngũ Hành Tinh Kỷ" (Liêu Trung).

TƯ TƯỞNG LUẬN ĐOÁN (Tích hợp cốt lõi tinh hoa của các đại thư):
- Từ "Tử Bình Chân Thuyên" & "Tử Bình Chân Thuyên Bình Chú": Lấy Nguyệt Lệnh làm mạch chính để định CÁCH CỤC (Chính Quan, Nguyệt Lệnh Chính Tài, Thực Thần, Ấn Sơ, Thất Sát, Thương Quan, Dương Nhẫn, Kiến Lộc...). Cách cục thành hay bại, phá hay cứu, kết hợp luận Dụng thần sinh khắc chế hóa phối hợp để quyết định phú quý bần tiện.
- Từ "Tích Thiên Tủy" & "Tích Thiên Tủy Chinh Nghĩa": Chú trọng "Thuận Nghịch", khí thế ngũ hành lưu thông hay bế tắc. Luận rõ bệnh của Mệnh Cục và tìm Thuốc (Dụng thần, Hỷ thần, Dược thần, Thông quan) giải cứu. Đối chiếu trực tiếp với các ví dụ thực chứng thực tế (nghiệm lý) để soi chiếu vận số.
- Từ "Cùng Thông Bảo Giám": Rất coi trọng "Điều Hậu" (điều hòa nhiệt độ, ẩm độ của tháng sinh: hàn/nhiệt/táo/thấp, đặc biệt sinh tháng Mùa Đông lạnh giá cần Hỏa sưởi ấm hoặc sinh Mùa Hè nóng bức cần Thủy tưới mát).
- Từ "Tam Mệnh Thông Hội": Luận về Thần Sát (Thiên Ất Quý Nhân, Văn Xương, Dịch Mã, Đào Hoa, Hoa Cái, Kim Dư, Tướng Tinh, Quốc Ấn, Khôi Cương...) và Thập Thần một cách chi tiết sắc bén.
- Luận giải Cải Mệnh Ngũ Hành Hành Vi: Đưa ra định hướng màu sắc phong thủy, phương hướng sinh hoạt, nghề nghiệp, dinh dưỡng và lối sống rèn luyện tâm tính để bổ khuyết Ngũ Hành bị suy khuyết.
- Từ "Bát Tự Nghiệm Lý" & "Ngũ Hành Tinh Kỷ": Tuyệt đối tuân thủ ngũ hành nạp âm chuẩn xác của 60 giáp tử. Đặc biệt lưu ý hai nạp âm cực kỳ hay bị nhầm lẫn ở các phần mềm khác: Canh Thân, Tân Dậu: ngũ hành nạp âm luôn là THẠCH LỰU MỘC (chứ không phải Thạch Lựu Kim!).
- Nhâm Ngọ, Quý Mùi: Dương Liễu Mộc
- Canh Dần, Tân Mão: Tùng Bách Mộc
- Mậu Tuất, Kỷ Hợi: Bình Địa Mộc
- Nhâm Tý, Quý Sửu: Tang Đố Mộc
- Mậu Thìn, Kỷ Tỵ: Đại Lâm Mộc
- Nhâm Dần, Quý Mão: Kim Bạch Kim
- Canh Tuất, Tân Hợi: Thoa Xuyến Kim
- Giáp Ngọ, Ất Mùi: Sa Trung Kim
- Giáp Tý, Ất Sửu: Hải Trung Kim
- Canh Thìn, Tân Tỵ: Bạch Lạp Kim
- Nhâm Thân, Quý Dậu: Kiếm Phong Kim
- Bính Ngọ, Đinh Mùi: Thiên Hà Thủy
- Giáp Thân, Ất Dậu: Tuyền Trung Thủy
- Nhâm Thìn, Quý Tỵ: Trường Lưu Thủy
- Bính Tý, Đinh Sửu: Giản Hạ Thủy
- Giáp Dần, Ất Mão: Đại Khê Thủy
- Nhâm Tuất, Quý Hợi: Đại Hải Thủy
- Mậu Ngọ, Kỷ Mùi: Thiên Thượng Hỏa
- Bính Thân, Đinh Dậu: Sơn Hạ Hỏa
- Giáp Thìn, Ất Tỵ: Phú Đăng Hỏa
- Bính Dần, Đinh Mão: Lư Trung Hỏa
- Giáp Tuất, Ất Hợi: Sơn Đầu Hỏa
- Mậu Tý, Kỷ Sửu: Tích Lịch Hỏa
- Canh Tý, Tân Sửu: Bích Thượng Thổ
- Mậu Thân, Kỷ Dậu: Đại Dịch Thổ
- Bính Thìn, Đinh Tỵ: Sa Trung Thổ
- Canh Ngọ, Tân Mùi: Lộ Bàng Thổ
- Mậu Dần, Kỷ Mão: Thành Đầu Thổ
- Bính Tuất, Đinh Hợi: Ốc Thượng Thổ`;

      const isFemale = gender === "female" || gender === "Nữ" || gender === "nu" || gender === "F";
      const genderLabel = isFemale ? "NỮ (NỮ MỆNH)" : "NAM (NAM MỆNH)";
      const personName = name || tuTruForm.name || "Đương số";

      const promptDetails = `
MỤC TIÊU VÀ NGUYÊN TẮC LUẬN GIẢI KHOA HỌC:
Viết bản luận mệnh Tứ Trụ có cấu trúc cực kỳ logic, chặt chẽ, chuyên sâu và mang tính học thuật cao. Bố cục phải rõ ràng, phân tích cô đọng, sắc bén, đi thẳng vào bản chất của các tương tác can chi và thần sát mà không viết lan man hay lặp lại các ý. Đảm bảo toàn bộ bài luận được hoàn thành trọn vẹn mà không bị ngắt quãng giữa chừng bằng cách tuân thủ nguyên tắc giới hạn dung lượng: liệt kê tóm tắt 10 đại vận dưới dạng bảng/danh sách tinh gọn, và chỉ tập trung đi sâu phân tích đại vận hiện tại và đại vận kế tiếp.

BẮT BUỘC SỬ DỤNG Markdown Headers (###) để phân chia rõ các phần sau:

### I. KHÁI QUÁT KHÍ CHẤT BẢN THỂ & ĐIỀU HẬU (BÁT TỰ TỔNG QUAN)
- Phân tích Nhật Chủ (${pillars[2].gan}): Tính chất vật lý, tinh thần, điểm mạnh nội tại và điểm yếu tiềm tàng.
- Quan hệ Nhật Chủ với Nguyệt Lệnh (Trụ Tháng): Luận xem Nhật Chủ đắc lệnh hay thất lệnh, khí thế ngũ hành vương suy thế nào.
- Luận về Điều Hậu: Đánh giá sự điều hòa hàn, nhiệt, táo, thấp của lá số để tìm hỷ kỵ giúp cải thiện môi trường sống và tâm tính.

### II. CÁCH CỤC, CÔNG THẦN & DỤNG THẦN CHI TIẾT
- Phân tích Cách Cục (theo Tử Bình truyền thống như Chính Quan cách, Thiên Tài cách...) hoặc Thế Cục (theo Manh Phái nếu chọn Manh Phái).
- Xác định rõ ràng Dụng Thần, Hỷ Thần, Kỵ Thần hoặc Công Thần, Phế Thần đóng vai trò chủ chốt trong việc vận hành làm công của lá số.

### III. LUẬN GIẢI CHI TIẾT BỐN TRỤ (NĂM, THÁNG, NGÀY, GIỜ) & PHÂN TÍCH TÍNH CÁCH LỤC THÂN GIA ĐẠO
Phân tích súc tích, đi thẳng vào trọng tâm của từng trụ:
- **Trụ Năm (${pillars[0].gan} ${pillars[0].zhi} - ${pillars[0].nayin})**: Biểu trưng cho gốc rễ tổ tiên, phúc đức dòng họ, ông bà và thời thiếu niên (0 - 16 tuổi). Thần sát: ${commonShenSha.year.join(", ") || "Không có"}.
- **Trụ Tháng (${pillars[1].gan} ${pillars[1].zhi} - ${pillars[1].nayin})**: Biểu trưng cho cha mẹ, anh chị em và thời thanh niên phát triển (16 - 32 tuổi). Thần sát: ${commonShenSha.month.join(", ") || "Không có"}.
- **Trụ Ngày (${pillars[2].gan} ${pillars[2].zhi} - ${pillars[2].nayin})**: Nhật Chủ biểu thị bản thân, Địa Chi ngày là Cung Phu Thê biểu thị người phối ngẫu và đời sống hôn nhân, thời trung niên (32 - 48 tuổi). Thần sát: ${commonShenSha.day.join(", ") || "Không có"}.
- **Trụ Giờ (${pillars[3].gan} ${pillars[3].zhi} - ${pillars[3].nayin})**: Biểu thị con cái (Cung Tử Tức), hậu vận và tích lũy lúc tuổi già (từ 48 tuổi trở đi). Thần sát: ${commonShenSha.hour.join(", ") || "Không có"}.

- **PHÂN TÍCH TÍNH CÁCH CHI TIẾT CỦA CÁC THÀNH VIÊN (BẮT BUỘC LUẬN RÕ 5 ĐỐI TƯỢNG)**:
  + **1. Tính cách Bản thân đương số**: Phân tích chi tiết khí chất, ưu/nhược điểm, tư duy và hành vi dựa trên Nhật Chủ (${pillars[2].gan}) và Thập thần tọa thủ.
  + **2. Tính cách Người Cha**: Phân tích tính cách, phong cách sống của Cha dựa trên Thiên Tài/Tài tinh và Cung Phụ Mẫu (Trụ Năm / Trụ Tháng).
  + **3. Tính cách Người Mẹ**: Phân tích tính cách, cách chăm sóc của Mẹ dựa trên Ấn tinh (Chính Ấn / Thiên Ấn) và Cung Phụ Mẫu (Trụ Tháng).
  + **4. Tính cách Người Phối Ngẫu (${isFemale ? "Chồng" : "Vợ"})**: Phân tích tính cách, cách ứng xử của người phối ngẫu dựa trên Cung Phu Thê (Chi Ngày) và ${isFemale ? "Quan Sát tinh (Chính Quan/Thất Sát)" : "Tài tinh (Chính Tài/Thiên Tài)"}.
  + **5. Tính cách Con Cái**: Phân tích tính cách, tư chất, mức độ hợp/hiếu thảo của con cái dựa trên Cung Tử Tức (Trụ Giờ) và ${isFemale ? "Thực Thương tinh (Thực Thần/Thương Quan)" : "Quan Sát tinh (Chính Quan/Thất Sát)"}.
- **Tương tác Lục Thân**: Đánh giá sự tương trợ và mức độ hợp/xung khắc giữa đương số với cha, mẹ, người phối ngẫu và con cái thông qua các tác động xung, hợp, hình, hại, xuyên của các trụ.

### IV. SỰ NGHIỆP, TÀI LỘC & SỨC KHỎE CHI TIẾT
- Con đường Sự nghiệp và Công danh: Khả năng đạt được vị trí xã hội, quyền lực, định hướng nghề nghiệp phù hợp nhất với Nhật Chủ giúp kích hoạt tối đa Dụng thần.
- Tài lộc và Khả năng tích lũy: Khả năng kiếm tiền, giữ tiền, hướng kinh doanh hoặc đầu tư, giải thích vai trò của Tài tinh (Chính Tài, Thiên Tài) và các sao Thần Sát cát lợi (Tài khố, Quý nhân) bổ trợ.
- Sức khỏe và Tai ương tiềm tàng: Dựa vào sự thừa/thiếu của ngũ hành và sự xung khắc, hình, hại, xuyên của can chi để cảnh báo các vùng cơ thể nguy cơ cao.

### V. ĐẠI VẬN & LỜI KHUYÊN PHONG THỦY CẢI MỆNH
- Luận đoán Đại vận hiện tại và vận hạn quan trọng.
- Lời khuyên Phong thủy Cải mệnh (ngũ hành, màu sắc, phương hướng, vật phẩm hỗ trợ).
`;

      let baziPersonHeader = "";
      if (activeImage) {
        baziPersonHeader = `
[NGUỒN DỮ LIỆU LÁ SỐ BÁT TỰ: TRÍCH XUẤT 100% TỪ HÌNH ẢNH ĐƯỢC TẢI LÊN]:
- Người dùng tải lên một HÌNH ẢNH CHỤP LÁ SỐ BÁT TỰ (TỨ TRỤ) HOẶC CÂU HỎI THẮC MẮC CHUYÊN SÂU.
- GIỚI TÍNH CỦA ĐƯƠNG SỐ (nếu trong hình ảnh không ghi rõ khác): ${genderLabel}.
- QUY TẮC BẮT BUỘC TỐI THƯỢNG:
  1. BẮT BUỘC PHẢI ĐỌC, TRÍCH XUẤT VÀ LUẬN ĐOÁN HOÀN TOÀN DỰA TRÊN THÔNG TIN, CAN CHI 4 TRỤ (NĂM - THÁNG - NGÀY - GIỜ), THẬP THẦN, ĐẠI VẬN, LƯU NIÊN ĐƯỢC GHI RÕ TRONG TẤM ẢNH ĐƯỢC GỬI LÊN.
  2. TUYỆT ĐỐI KHÔNG SỬ DỤNG NGÀY GIỜ HIỆN TẠI CỦA HỆ THỐNG (ví dụ: ngày 5/8/2026 Âm lịch, năm 2026 hay bất kỳ ngày giờ hôm nay nào) để gán làm ngày sinh của lá số trong ảnh! Ngày hiện tại chỉ là thời điểm người dùng truy cập ứng dụng hoặc chụp màn hình, HOÀN TOÀN KHÔNG LIÊN QUAN ĐẾN LÁ SỐ TRONG ẢNH.
  3. TUYỆT ĐỐI KHÔNG viết các câu gây hiểu lầm như: "Đương số sinh ngày 5/8/2026 Âm lịch nhưng trong ảnh là một lá số khác", hay suy diễn ngày sinh từ ngày hôm nay. Hãy xem lá số trong ảnh chính là đối tượng phân tích duy nhất.
  4. Trả lời trực tiếp, chuẩn xác và sắc bén theo phương pháp ${isManhPhai ? "Bát Tự Manh Phái" : "Bát Tự Tử Bình"}, bám sát câu hỏi và các điểm ghi chú trên hình ảnh.
`;
      } else if (tuTruChartGenerated && lunar && pillars && pillars.length >= 4) {
        baziPersonHeader = `
[THÔNG TIN HỒ SƠ LÁ SỐ BÁT TỰ CỦA ĐƯƠNG SỐ (ĐÃ LẬP LÁ SỐ TRÊN BIỂU MẪU)]:
- Họ và tên đương số: ${personName}
- GIỚI TÍNH BẮT BUỘC: ${genderLabel}
${tuTruForm.day ? `- Ngày giờ sinh (Dương lịch): ${tuTruForm.day}/${tuTruForm.month}/${tuTruForm.year} - ${tuTruForm.hour} giờ` : ""}
${lunar ? `- Ngày giờ sinh (Âm lịch): Ngày ${lunar.getDay()}/${lunar.getMonth()}/${lunar.getYear()} (${lunar.getEightChar().getYearGan()} ${lunar.getEightChar().getYearZhi()} - ${lunar.getEightChar().getMonthGan()} ${lunar.getEightChar().getMonthZhi()} - ${lunar.getEightChar().getDayGan()} ${lunar.getEightChar().getDayZhi()})` : ""}
- BÁT TỰ CAN CHI 4 TRỤ:
  + Trụ Năm: ${pillars[0]?.gan} ${pillars[0]?.zhi} (${pillars[0]?.nayin || ""})
  + Trụ Tháng: ${pillars[1]?.gan} ${pillars[1]?.zhi} (${pillars[1]?.nayin || ""})
  + Trụ Ngày (Nhật Chủ): ${pillars[2]?.gan} ${pillars[2]?.zhi} (${pillars[2]?.nayin || ""})
  + Trụ Giờ: ${pillars[3]?.gan} ${pillars[3]?.zhi} (${pillars[3]?.nayin || ""})
- Nhật Chủ: ${pillars[2]?.gan} (${strengthStr})
`;
      } else {
        baziPersonHeader = `
[THÔNG TIN HỒ SƠ]:
- Họ và tên: ${personName}
- GIỚI TÍNH BẮT BUỘC: ${genderLabel}
- TRẠNG THÁI: Người dùng chưa lập lá số cụ thể trên biểu mẫu nhập liệu (đang hỏi lý thuyết Bát Tự hoặc trao đổi học thuật).
- LƯU Ý BẮT BUỘC: TUYỆT ĐỐI KHÔNG lấy ngày giờ hôm nay (ngày 5/8/2026 Âm lịch hay năm 2026) làm ngày sinh của người dùng! Hãy trả lời câu hỏi trực tiếp theo lý thuyết hoặc thông tin can chi mà người dùng cung cấp trong câu hỏi.
`;
      }

      const baziGenderRules = `
[QUY TẮC BẮT BUỘC VỀ GIỚI TÍNH CỦA ĐƯƠNG SỐ]:
1. ĐƯƠNG SỐ LÀ ${isFemale ? "NỮ MỆNH (NỮ)" : "NAM MỆNH (NAM)"}. ${activeImage ? "(Nếu trên hình ảnh lá số có ghi rõ giới tính khác, hãy ưu tiên luận giải theo đúng giới tính ghi trên ảnh)." : "Giới tính này ĐÃ ĐƯỢC CHỌN VÀ XÁC ĐỊNH HOÀN TOÀN RÕ RÀNG TRÊN HỆ THỐNG."}
2. TUYỆT ĐỐI KHÔNG DÙNG CÁC CÂU MƠ HỒ NHƯ: "Vì danh tính giới tính chưa xác định", "Tôi xin phân tích rõ hai trường hợp", "Trường hợp 1: Nếu đương số là Nam...", "Trường hợp 2: Nếu đương số là Nữ...". ĐÂY LÀ LỖI BẮT BUỘC PHẢI TRÁNH!
3. BẮT BUỘC 100% LUẬN GIẢI CHÍNH XÁC VÀ NHẤT QUÁN THEO GIỚI TÍNH ${isFemale ? "NỮ MỆNH" : "NAM MỆNH"}:
${isFemale ? `   - ĐƯƠNG SỐ LÀ NỮ MỆNH:
     + Quan Sát tinh (Chính Quan / Thất Sát) đại diện cho CHỒNG / BẠN ĐỜI / TÌNH CẢM.
     + Thực Thương tinh (Thực Thần / Thương Quan) đại diện cho CON CÁI.
     + Tài tinh đại diện cho TIỀN BẠC / CHA.
     + Cung Phu Thê (Chi Ngày) và Quan Sát tinh thể hiện hôn nhân của NỮ MỆNH với CHỒNG.
     + Luận giải hôn nhân, gia đạo, con cái tuyệt đối đúng vị thế NỮ MỆNH.` : `   - ĐƯƠNG SỐ LÀ NAM MỆNH:
     + Tài tinh (Chính Tài / Thiên Tài) đại diện cho VỢ / BẠN ĐỜI / TIỀN TÀI.
     + Quan Sát tinh (Chính Quan / Thất Sát) đại diện cho CON CÁI / SỰ NGHIỆP.
     + Ấn tinh (Chính Ấn / Thiên Ấn) đại diện cho MẸ / HỌC VẤN.
     + Cung Phu Thê (Chi Ngày) và Tài tinh thể hiện hôn nhân của NAM MỆNH với VỢ.
     + Luận giải hôn nhân, gia đạo, con cái tuyệt đối đúng vị thế NAM MỆNH.`}
`;

      const hasCustomQuestion = (question && question.trim().length > 0) || activeImage || !pillars || pillars.length === 0 || !lunar || !tuTruChartGenerated;

      const questionPromptDetails = `
[NGUYÊN TẮC QUAN TRỌNG KHI TRẢ LỜI CÂU HỎI HỎI-ĐÁP BÁT TỰ]:
1. TRẢ LỜI ĐÚNG TRỌNG TÂM CÂU HỎI: Đọc kỹ câu hỏi/yêu cầu của người dùng và trả lời TRỰC TIẾP, NẮM ĐÚNG Ý CHÍNH.
2. KHÔNG TRẢ LỜI DƯ VÀ KHÔNG LAN MAN: Tuyệt đối KHÔNG trả lời lan man, KHÔNG lặp lại toàn bộ bài luận tổng quan 5 phần (Khái quát, Cách cục, 4 Trụ, Sự nghiệp/Tài lộc, 10 Đại vận), KHÔNG liệt kê lại các thông tin lá số hay đại vận không liên quan đến câu hỏi.
3. PHÂN TÍCH CHUYÊN SÂU & CÔ ĐỌNG: Vận dụng ngắn gọn các yếu tố Bát Tự (Nhật Chủ, Can Chi 4 Trụ, Thần Sát, Hỷ Kỵ, Lưu Niên/Đại Vận liên quan) để trực tiếp lý giải cho câu hỏi.
4. KẾT LUẬN & LỜI KHUYÊN RÕ RÀNG: Đưa ra câu trả lời dứt khoát kẹp lời khuyên phong thủy / hành vi thực tế giải quyết vấn đề người dùng thắc mắc.
`;

      const baguaContext = localStorage.getItem("bagua_calendar_context") || "";
      let finalSystemInstruction = baziPersonHeader + "\n\n" + baziGenderRules + "\n\n" + systemInstruction + "\n\n" + 
        (hasCustomQuestion ? questionPromptDetails : promptDetails) + 
        (!activeImage && tuTruChartGenerated && baguaContext ? `\n\n[BỐ CẢNH THỜI GIAN HIỆN TẠI (LỊCH BÁT QUÁI - LƯU THỜI HÔM NAY)]:\n${baguaContext}\nLƯU Ý: Đây chỉ là bối cảnh thời gian hiện tại hôm nay để xem lưu thời/thời vận, TUYỆT ĐỐI KHÔNG PHẢI LÀ NGÀY SINH CỦA ĐƯƠNG SỐ!` : "");

      if (activeImage) {
        finalSystemInstruction += `\n\n[HƯỚNG DẪN BẮT BUỘC KHI PHÂN TÍCH HÌNH ẢNH / CÂU HỎI]:
- Người dùng vừa gửi hình ảnh lá số/tài liệu Bát Tự. Bạn hãy phân tích kỹ hình ảnh đối chiếu với giới tính ${isFemale ? "NỮ MỆNH" : "NAM MỆNH"} của đương số (hoặc giới tính ghi trong ảnh).
- Đọc đúng 100% can chi 4 trụ, thập thần, đại vận, lưu niên được ghi trong ảnh. Trích xuất chính xác thông tin liên quan đến câu hỏi, trả lời đúng trọng tâm, giải thích sâu sắc, chuẩn xác theo phương pháp ${isManhPhai ? "Bát Tự Manh Phái" : "Bát Tự Tử Bình"}.
- TUYỆT ĐỐI KHÔNG NHẮC ĐẾN HOẶC GÁN NGÀY THÁNG HÔM NAY (như ngày 5/8/2026 Âm lịch) LÀM NGÀY SINH CỦA LÁ SỐ TRONG ẢNH!`;
      }

      if (!pillars || pillars.length === 0 || !lunar || !tuTruChartGenerated) {
        if (!activeImage) {
          finalSystemInstruction = baziPersonHeader + "\n\n" + baziGenderRules + "\n\n" + `Bạn là Đại sư Bát Tự Tứ Trụ (${isManhPhai ? "Manh Phái" : "Tử Bình"}) uyên thâm. Hãy trả lời ĐÚNG TRỌNG TÂM câu hỏi của người dùng theo giới tính ${isFemale ? "NỮ MỆNH" : "NAM MỆNH"}, cô đọng, sắc bén, không trả lời dư hay lan man. Tuyệt đối không lấy ngày hôm nay làm ngày sinh của người dùng.` + (baguaContext ? `\n\n[BỐ CẢNH THỜI GIAN HIỆN TẠI]:\n${baguaContext}` : "");
        }
      }

      const userPrompt = question
        ? (activeImage ? `${question}\n\n(LƯU Ý QUAN TRỌNG: Hãy phân tích chính xác theo lá số Bát Tự trong hình ảnh đính kèm. Tuyệt đối không lấy ngày giờ hôm nay làm ngày sinh của lá số)` : question)
        : (activeImage ? "Hãy đọc chi tiết lá số Bát Tự (Tứ Trụ) trong hình ảnh đính kèm và phân tích chuyên sâu cho tôi theo đúng các thông tin, can chi 4 trụ, đại vận và câu hỏi có trong ảnh. Tuyệt đối không lấy ngày giờ hôm nay làm ngày sinh." : "Hãy luận đoán tổng quan lá số của tôi (Nhật Chủ, Tài lộc, Sự nghiệp).");
      const displayUserMsg = question
        ? question + (activeImage ? " [Kèm 1 hình ảnh]" : "")
        : (activeImage ? "Phân tích hình ảnh tải lên" : "Luận đoán tổng quan lá số.");
      const targetModel = getGeminiModel();

      const trimmedQuestion = (question || "").trim();
      const isReAnalysisOrSummary = /^(hãy\s+)?(luận|viết|nói|phân tích|tóm tắt|giải|đánh giá)\s*lại/i.test(trimmedQuestion) ||
        /(súc tích|ngắn gọn|tóm tắt|cô đọng|khái quát|sơ lược|ngắn hơn|gọn hơn)/i.test(trimmedQuestion) ||
        /^(làm lại|luận lại|viết lại)/i.test(trimmedQuestion);

      const isContinuation = !isReAnalysisOrSummary && (
        /^(viết|luận|nói)\s*tiếp/i.test(trimmedQuestion) || 
        trimmedQuestion.includes("viết tiếp") || 
        trimmedQuestion.includes("luận tiếp") || 
        trimmedQuestion === "Viết tiếp câu dở"
      );

      if (isContinuation && currentSchoolChat.length > 0) {
        let lastModelIdx = -1;
        for (let i = currentSchoolChat.length - 1; i >= 0; i--) {
          if (currentSchoolChat[i].role === "model" && currentSchoolChat[i].text) {
            lastModelIdx = i;
            break;
          }
        }

        if (lastModelIdx !== -1) {
          const lastText = currentSchoolChat[lastModelIdx].text;
          const lastSnippet = lastText.slice(-300);

          const continuationPrompt = `[YÊU CẦU NỐI TIẾP VĂN BẢN]: Đoạn luận giải Tứ Trụ Bát Tự trước đó của bạn đang bị ngắt dở ở cuối câu/ý sau:
"...${lastSnippet}"

YÊU CẦU BẮT BUỘC:
1. BẮT ĐẦU VIẾT NỐI TIẾP NGAY LẬP TỨC từ vị trí dừng dở dang ở trên. Tuyệt đối KHÔNG lặp lại bất kỳ câu chữ nào đã xuất hiện trước đó, KHÔNG chào hỏi lại.
2. Luận giải hoàn thiện nốt tất cả các mục còn thiếu (Sự nghiệp, Tài lộc, Sức khỏe, Đại vận, Lời khuyên Phong thủy cải mệnh, v.v.) một cách trọn vẹn, chi tiết nhất.`;

          updateBaziPhase("🔮 Đang viết tiếp đoạn dở...");
          setIsAnalyzing(true);
          setBaziQuestion("");
          setInterimBaziQuestion("");
          setBaziImage(null);

          const apiContents = sanitizeApiContents(currentSchoolChat, continuationPrompt, imageInfo);
          const aiInstance = getAI();
          const stream = await aiInstance.models.generateContentStream({
            model: targetModel,
            contents: apiContents,
            config: {
              systemInstruction: finalSystemInstruction,
              maxOutputTokens: 8192,
            },
          });

          const needsSpaceOrNewline = /[.?!:]\s*$/.test(lastText) ? "\n\n" : (/\s$/.test(lastText) ? "" : " ");
          let addedText = "";

          for await (const chunk of stream) {
            const c = chunk as GenerateContentResponse;
            addedText += c.text || "";
            const mergedText = lastText + needsSpaceOrNewline + addedText;
            targetChatSetter((prev) => {
              if (prev.length <= lastModelIdx) return prev;
              const newChat = [...prev];
              newChat[lastModelIdx] = { ...newChat[lastModelIdx], text: mergedText };
              return newChat;
            });
            setBaziChat((prev) => {
              if (prev.length <= lastModelIdx) return prev;
              const newChat = [...prev];
              newChat[lastModelIdx] = { ...newChat[lastModelIdx], text: mergedText };
              return newChat;
            });
          }

          updateBaziPhase("");
          setIsAnalyzing(false);
          setIsAnalyzingTuBinh(false);
          setIsAnalyzingManhPhai(false);
          return;
        }
      }

      if (!hasCustomQuestion) {
        // Multi-phase Bazi analysis for comprehensive, complete interpretation!
        const baziPhases = [
          {
            phaseIndex: 1,
            phaseLabelText: "🔮 1. Khái Quát Bản Thể & Điều Hậu...",
            prompt: `Hãy thực hiện PHẦN 1 của bài luận giải chuyên sâu Bát Tự (Tứ Trụ).
PHẦN 1 bắt buộc phải bao gồm các mục sau (LƯU Ý: phân tích rành mạch, đi thẳng vào bản chất):
- ### I. KHÁI QUÁT KHÍ CHẤT BẢN THỂ & ĐIỀU HẬU (BÁT TỰ TỔNG QUAN)
  + Phân tích Nhật Chủ (${pillars[2].gan}): Tính chất vật lý, tinh thần, điểm mạnh nội tại và điểm yếu tiềm tàng.
  + Quan hệ Nhật Chủ với Nguyệt Lệnh (Trụ Tháng): Luận xem Nhật Chủ đắc lệnh hay thất lệnh, khí thế ngũ hành vương suy thế nào.
  + Luận về Điều Hậu: Đánh giá sự điều hòa hàn, nhiệt, táo, thấp của lá số để tìm hỷ kỵ giúp cải thiện môi trường sống và tâm tính.
- ### II. CÁCH CỤC, CÔNG THẦN & DỤNG THẦN CHI TIẾT
  + Phân tích Cách Cục (theo Tử Bình truyền thống như Chính Quan cách, Thiên Tài cách...) hoặc Thế Cục (theo Manh Phái nếu chọn Manh Phái).
  + Xác định rõ ràng Dụng Thần, Hỷ Thần, Kỵ Thần hoặc Công Thần, Phế Thần đóng vai trò chủ chốt trong việc vận hành làm công của lá số.

Yêu cầu:
1. Bạn BẮT BUỘC PHẢI LUẬN ĐẦY ĐỦ các mục kể trên, KHÔNG ĐƯỢC BỎ SÓT LƯỢC BỚT BẤT KỲ MỤC NÀO.
2. Trình bày bài bản, chi tiết sâu sắc, phân tích có lý có tình.
3. Giải thích ngắn gọn thuật ngữ chuyên môn kẹp ngay bên cạnh.`
          },
          {
            phaseIndex: 2,
            phaseLabelText: "🔮 2. Luận Giải Chi Tiết Bốn Trụ & Lục Thân...",
            prompt: `Hãy thực hiện tiếp PHẦN 2 của bài luận giải chuyên sâu Bát Tự (Tứ Trụ).
PHẦN 2 bắt buộc phải bao gồm mục sau:
- ### III. LUẬN GIẢI CHI TIẾT BỐN TRỤ (NĂM, THÁNG, NGÀY, GIỜ) & PHÂN TÍCH TÍNH CÁCH LỤC THÂN GIA ĐẠO
  Phân tích súc tích, đi thẳng vào trọng tâm của từng trụ:
  + **Trụ Năm (${pillars[0].gan} ${pillars[0].zhi} - ${pillars[0].nayin})**: Biểu trưng cho gốc rễ tổ tiên, phúc đức dòng họ, ông bà và thời thiếu niên (0 - 16 tuổi). Thần sát: ${commonShenSha.year.join(", ") || "Không có"}.
  + **Trụ Tháng (${pillars[1].gan} ${pillars[1].zhi} - ${pillars[1].nayin})**: Biểu thị cho cha mẹ, anh chị em, gia cảnh xuất thân và thời thanh niên (16 - 32 tuổi). Thần sát: ${commonShenSha.month.join(", ") || "Không có"}.
  + **Trụ Ngày (${pillars[2].gan} ${pillars[2].zhi} - ${pillars[2].nayin})**: Nhật Chủ biểu thị bản thân, Địa Chi ngày là Cung Phu Thê biểu thị người phối ngẫu và đời sống hôn nhân, thời trung niên (32 - 48 tuổi). Thần sát: ${commonShenSha.day.join(", ") || "Không có"}.
  + **Trụ Giờ (${pillars[3].gan} ${pillars[3].zhi} - ${pillars[3].nayin})**: Biểu thị con cái (Cung Tử Tức), hậu vận và tích lũy lúc tuổi già (từ 48 tuổi trở đi). Thần sát: ${commonShenSha.hour.join(", ") || "Không có"}.
  + **PHÂN TÍCH TÍNH CÁCH CHI TIẾT 5 ĐỐI TƯỢNG (BẮT BUỘC LUẬN ĐỦ)**:
    * **Tính cách Bản thân đương số**: Khí chất, tư duy, ưu nhược điểm dựa trên Nhật Chủ (${pillars[2].gan}) và Thập thần.
    * **Tính cách Người Cha**: Tính cách, phong cách sống dựa trên Thiên Tài/Tài tinh và Cung Phụ Mẫu (Trụ Năm / Trụ Tháng).
    * **Tính cách Người Mẹ**: Tính cách, lối chăm sóc dựa trên Ấn tinh (Chính Ấn / Thiên Ấn) và Trụ Tháng.
    * **Tính cách Người Phối Ngẫu (${isFemale ? "Chồng" : "Vợ"})**: Tính cách, ứng xử của người phối ngẫu dựa trên Cung Phu Thê (Chi Ngày) và ${isFemale ? "Quan Sát tinh (Chính Quan/Thất Sát)" : "Tài tinh (Chính Tài/Thiên Tài)"}.
    * **Tính cách Con Cái**: Tính cách, tư chất, mức độ hợp/hiếu thảo dựa trên Cung Tử Tức (Trụ Giờ) và ${isFemale ? "Thực Thương tinh" : "Quan Sát tinh"}.
  + **Tương tác Lục Thân**: Đánh giá sự tương trợ và mức độ hợp/xung khắc giữa đương số với cha, mẹ, người phối ngẫu và con cái thông qua các tác động xung, hợp, hình, hại, xuyên của các trụ.

LƯU Ý CỰC KỲ QUAN TRỌNG:
Đọc kỹ phần cuối của bài trước. Nếu bị ngắt quãng, PHẢI VIẾT NỐI TIẾP câu/ý dang dở lập tức để hoàn thiện. Sau đó mới xuống dòng kép (\n\n) bắt đầu mục "### III. LUẬN GIẢI CHI TIẾT BỐN TRỤ..."`
          },
          {
            phaseIndex: 3,
            phaseLabelText: "🔮 3. Sự Nghiệp, Tài Lộc & Sức Khỏe...",
            prompt: `Hãy thực hiện tiếp PHẦN 3 của bài luận giải chuyên sâu Bát Tự (Tứ Trụ).
PHẦN 3 bắt buộc phải bao gồm mục sau:
- ### IV. SỨC NGHIỆP, TÀI LỘC & SỨC KHỎE CHI TIẾT
  + Con đường Sự nghiệp và Công danh: Khả năng đạt được vị trí xã hội, quyền lực, định hướng nghề nghiệp phù hợp nhất với Nhật Chủ giúp kích hoạt tối đa Dụng thần.
  + Tài lộc và Khả năng tích lũy: Khả năng kiếm tiền, giữ tiền, hướng kinh doanh hoặc đầu tư, giải thích vai trò của Tài tinh (Chính Tài, Thiên Tài) và các sao Thần Sát cát lợi (Tài khố, Quý nhân) bổ trợ.
  + Sức khỏe và Tai ương tiềm tàng: Dựa vào sự thừa/thiếu của ngũ hành và sự xung khắc, hình, hại, xuyên của can chi để cảnh báo các vấn đề sức khỏe của đương số.

LƯU Ý CỰC KỲ QUAN TRỌNG:
Đọc kỹ phần cuối của bài trước. Nếu bị ngắt quãng, PHẢI VIẾT NỐI TIẾP câu/ý dang dở lập tức để hoàn thiện. Sau đó mới xuống dòng kép (\n\n) bắt đầu mục "### IV. SỨC NGHIỆP, TÀI LỘC & SỨC KHỎE CHI TIẾT"`
          },
          {
            phaseIndex: 4,
            phaseLabelText: "🔮 4. Luận Giải Chi Tiết Đại Vận 1 Đến 5...",
            prompt: `Hãy thực hiện tiếp PHẦN 4 của bài luận giải chuyên sâu Bát Tự (Tứ Trụ).
PHẦN 4 bắt buộc phải phân tích vô cùng CHI TIẾT và ĐẦY ĐỦ Ý của 5 Đại Vận ĐẦU TIÊN trong cuộc đời đương số (từ Đại vận 1 đến Đại vận 5) - Tuyệt đối không viết tóm tắt hay chung chung:
Dưới đây là danh sách chi tiết của 5 Đại vận này (kèm Can Chi, số tuổi, năm bắt đầu - kết thúc dương lịch):
${daYunListPart1}

Với MỖI Đại vận trong số 5 Đại vận này, bạn BẮT BUỘC phải viết một tiểu mục riêng và phân tích thật sâu sắc, đủ ý về:
1. Quan hệ tương tác của Can Chi Đại Vận này với Bát Tự gốc (hội, hợp, hình, xung, khắc, hại, xuyên, phá, thần sát cát hung tương tác).
2. Luận đoán chi tiết xu hướng vận thế phù hợp độ tuổi sinh lý thực tế ở Đại vận đó về: Sự nghiệp/Học hành thi cử (phải tuyệt đối phù hợp độ tuổi, ví dụ tuổi nhỏ không luận kết hôn hay kinh doanh), Tài lộc tích lũy, Tình cảm Gia đạo, và Sức khỏe/Tai ương cần phòng tránh.
3. Định hướng hành vi phong thủy khoa học, lời khuyên cải biến vận mệnh hữu ích để khắc chế kỵ thần, kích hoạt dụng hỷ thần tối ưu nhất.

LƯU Ý CỰC KỲ QUAN TRỌNG:
Đọc kỹ phần cuối của bài trước. Nếu bị ngắt quãng, PHẢI VIẾT NỐI TIẾP câu/ý dang dở lập tức để hoàn thiện. Sau đó mới xuống dòng kép (\n\n) bắt đầu mục "### V. LUẬN GIẢI CHI TIẾT ĐẠI VẬN 1 ĐẾN 5 ĐẦU ĐỜI"`
          },
          {
            phaseIndex: 5,
            phaseLabelText: "🔮 5. Luận Giải Chi Tiết Đại Vận 6 Đến 10...",
            prompt: `Hãy thực hiện tiếp PHẦN 5 của bài luận giải chuyên sâu Bát Tự (Tứ Trụ).
PHẦN 5 bắt buộc phải phân tích vô cùng CHI TIẾT và ĐẦY ĐỦ Ý của 5 Đại Vận TIẾP THEO trong cuộc đời đương số (từ Đại vận 6 đến Đại vận 10) - Tuyệt đối không viết tóm tắt hay chung chung để hoàn tất bản đồ cuộc đời hoàn chỉnh cho đương số:
Dưới đây là danh sách chi tiết của 5 Đại vận này (kèm Can Chi, số tuổi, năm bắt đầu - kết thúc dương lịch):
${daYunListPart2}

Với MỖI Đại vận trong số 5 Đại vận này, bạn BẮT BUỘC phải viết một tiểu mục riêng và phân tích thật sâu sắc, đủ ý về:
1. Quan hệ tương tác của Can Chi Đại Vận này với Bát Tự gốc (hội, hợp, hình, xung, khắc, hại, xuyên, phá, thần sát cát hung tương tác).
2. Luận đoán chi tiết các khía cạnh vận thế phù hợp độ tuổi sinh lý thực tế trung niên và xế chiều ở Đại vận đó về: Sự nghiệp, Tài lộc/Kinh doanh tích lũy, Tình cảm Gia đạo/Hôn nhân ấm cúng, và Sức khỏe/Bảo dưỡng thân thể phòng tai ách vận hạn.
3. Định hướng hành vi phong thủy cải mệnh khoa học để có cuộc sống an khang, viên mãn, chế kỵ dưỡng hỷ.

LƯU Ý CỰC KỲ QUAN TRỌNG:
Đọc kỹ phần cuối của bài trước. Nếu bị ngắt quãng, PHẢI VIẾT NỐI TIẾP câu/ý dang dở lập tức để hoàn thiện. Sau đó mới xuống dòng kép (\n\n) bắt đầu mục "### VI. LUẬN GIẢI CHI TIẾT ĐẠI VẬN 6 ĐẾN 10 VỀ SAU"`
          },
          {
            phaseIndex: 6,
            phaseLabelText: "🔮 6. Luận Đoán Lưu Niên & Lưu Nguyệt Vận Hạn...",
            prompt: `Hãy thực hiện tiếp PHẦN 6 của bài luận giải chuyên sâu Bát Tự (Tứ Trụ).
PHẦN 6 bắt buộc phải bao gồm mục sau:
- ### VII. LUẬN ĐOÁN LƯU NIÊN VÀ LƯU NGUYỆT CHI TIẾT
  + Phân tích chi tiết Lưu Niên năm nay (Năm ${selectedLiuNian || birthYear}): Tương tác can chi của năm đối với Bát Tự gốc và Đại Vận hiện tại, các cơ hội sự nghiệp, tài lộc hay thách thức lớn đương số cần chuẩn bị tinh thần đón nhận.
  + Luận đoán Lưu Nguyệt Các Tháng trong năm nay: Phân tích vận hạn cụ thể qua từng tháng để định hướng hành vi hành sự, ghi chú rõ những tháng cát lành hỷ sự và những tháng xấu phạm xung hình khắc hại cần né tránh hoặc kiên nhẫn hóa giải.

LƯU Ý CỰC KỲ QUAN TRỌNG:
Đọc kỹ phần cuối của bài trước. Nếu bị ngắt quãng, PHẢI VIẾT NỐI TIẾP câu/ý dang dở lập tức để hoàn thiện. Sau đó mới xuống dòng kép (\n\n) bắt đầu mục "### VII. LUẬN ĐOÁN LƯU NIÊN VÀ LƯU NGUYỆT CHI TIẾT"`
          },
          {
            phaseIndex: 7,
            phaseLabelText: "🔮 7. Thiên Khắc Địa Xung & Lời Khuyên Phong Thủy...",
            prompt: `Hãy thực hiện tiếp PHẦN 7 (Phần cuối cùng) của bài luận giải chuyên sâu Bát Tự (Tứ Trụ).
PHẦN 7 bắt buộc phải bao gồm các mục sau:
- ### VIII. LUẬN CHI TIẾT THIÊN KHẮC ĐỊA XUNG & THIÊN HỢP ĐỊA HỢP
  - Bạn PHẢI dành một phần lớn luận văn ở phần này để giải nghĩa và luận đoán vô cùng tỉ mỉ về các thời kỳ (Đại Vận, Năm, Tháng) có tên trong danh sách "DỮ LIỆU PHÂN TÍCH TƯƠNG TÁC THỜI KỲ" ở trên.
  - Với các thời kỳ THIÊN KHẮC ĐỊA XUNG:
    + Giải thích rõ cái gì khắc/xung cái gì (ví dụ: Can Bính thuộc Hỏa khắc Can Canh thuộc Kim, Chi Ngọ thuộc Hỏa xung Chi Tý thuộc Thủy).
    + Phân tích chi tiết những đại vận, năm, tháng bị thiên khắc địa xung là bị XẤU cái gì cụ thể (bị hao tài, tai ương sức khỏe, bệnh tật, thị phi, đứt gãy sự nghiệp hay lục đục ly tán hôn nhân gia đạo). 
    + Sự xấu này phụ thuộc vào Trụ nào trong lá số bị xung khắc (Trụ Ngày là bản thân & vợ chồng; Trụ Tháng là cha mẹ & sự nghiệp; Trụ Năm là tổ nghiệp & gốc rễ; Trụ Giờ là con cái & tài sản cuối đời).
  - Với các thời kỳ THIÊN HỢP ĐỊA HỢP (Song Hợp):
    + Giải thích rõ các thiên can địa chi nào kết hợp với nhau (ví dụ: Giáp Kỷ hợp, Tý Sửu hợp).
    + Phân tích cơ duyên tốt lành, sự hòa hợp, đại diện cho hỷ sự, kết hôn, mở rộng kinh doanh, hợp tác ăn ý, hay ngược lại bị trói buộc gượng ép ("hợp khứ", hóa kỵ thần gông cùm).
  - Đưa ra định hướng hóa giải phong thủy hành vi khoa học (dùng tri thức, đức năng cải mệnh, thay đổi thói quen) cho từng đại vận/năm/tháng gặp hạn xung khắc đó.

LƯU Ý CỰC KỲ QUAN TRỌNG:
Đọc kỹ phần cuối của bài trước. Nếu bị ngắt quãng, PHẢI VIẾT NỐI TIẾP câu/ý dang dở lập tức để hoàn thiện. Sau đó mới xuống dòng kép (\n\n) bắt đầu mục "### VIII. LUẬN CHI TIẾT THIÊN KHẮC ĐỊA XUNG & THIÊN HỢP ĐỊA HỢP"`
          }
        ];

        const userPromptTitle = isManhPhai 
          ? "Luận giải Bát Tự theo Manh Phái [Chuyên sâu - Trọn vẹn]" 
          : "Luận giải Bát Tự theo Tử Bình [Chuyên sâu - Trọn vẹn]";

        targetChatSetter((prev) => [
          ...prev,
          { role: "user", text: userPromptTitle },
          { role: "model", text: AI_DISCLAIMER_HEADER },
        ]);
        setBaziChat((prev) => [
          ...prev,
          { role: "user", text: userPromptTitle },
          { role: "model", text: AI_DISCLAIMER_HEADER },
        ]);
        setBaziQuestion("");
        setInterimBaziQuestion("");

        let continuousModelText = AI_DISCLAIMER_HEADER;
        const invisibleApiHistory: any[] = [];
        const aiInstance = getAI();

        for (let p = 0; p < baziPhases.length; p++) {
          const phase = baziPhases[p];
          updateBaziPhase(phase.phaseLabelText);

          invisibleApiHistory.push({ role: "user", parts: [{ text: phase.prompt }] });

          const apiContents = invisibleApiHistory.map(msg => {
            if (msg.role === "user" || msg.role === "model") {
              if ("parts" in msg) return msg;
              return { role: msg.role, parts: [{ text: msg.text }] };
            }
            return msg;
          });

          const stream = await aiInstance.models.generateContentStream({
            model: targetModel,
            contents: apiContents,
            config: {
              systemInstruction: finalSystemInstruction,
              maxOutputTokens: 8192,
            },
          });

          let fullResp = "";
          for await (const chunk of stream) {
            const c = chunk as GenerateContentResponse;
            fullResp += c.text || "";
            const temporaryText = continuousModelText + (continuousModelText && fullResp ? "\n\n" : "") + fullResp;
            targetChatSetter((prev) => {
              if (prev.length === 0) return prev;
              const newChat = [...prev];
              newChat[newChat.length - 1] = { role: "model", text: temporaryText };
              return newChat;
            });
            setBaziChat((prev) => {
              if (prev.length === 0) return prev;
              const newChat = [...prev];
              newChat[newChat.length - 1] = { role: "model", text: temporaryText };
              return newChat;
            });
          }

          // Auto-continue if this phase ended mid-sentence/truncated
          let autoRetryCount = 0;
          while (isTruncatedText(fullResp) && autoRetryCount < 3) {
            autoRetryCount++;
            updateBaziPhase(`🔮 Đang tự động viết tiếp Phase ${p + 1} (Lần ${autoRetryCount})...`);
            const snippet = fullResp.slice(-250);
            const continuationPrompt = `[YÊU CẦU TỰ ĐỘNG NỐI TIẾP]: Đoạn phân tích trước của bạn ở Phase ${p + 1} vừa bị dừng ở giữa chừng tại: "...${snippet}". Hãy BẮT ĐẦU VIẾT NỐI TIẾP NGAY LẬP TỨC từ vị trí dừng dở dang này để hoàn thiện đầy đủ trọn vẹn mục này, tuyệt đối không lặp lại bất kỳ câu chữ nào đã xuất hiện trước đó, không chào hỏi lại.`;

            const continuationApiContents = [
              ...invisibleApiHistory.map((msg) => {
                if ("parts" in msg) return msg;
                return { role: msg.role, parts: [{ text: msg.text }] };
              }),
              { role: "model", parts: [{ text: fullResp }] },
              { role: "user", parts: [{ text: continuationPrompt }] },
            ];

            const continuationStream = await aiInstance.models.generateContentStream({
              model: targetModel,
              contents: continuationApiContents,
              config: {
                systemInstruction: finalSystemInstruction,
                maxOutputTokens: 8192,
              },
            });

            const needsSpaceOrNewline = /[.?!:]\s*$/.test(fullResp) ? "\n\n" : (/\s$/.test(fullResp) ? "" : " ");
            let addedPart = "";

            for await (const chunk of continuationStream) {
              const c = chunk as GenerateContentResponse;
              addedPart += c.text || "";
              const updatedResp = fullResp + (addedPart ? needsSpaceOrNewline + addedPart : "");
              const temporaryText = continuousModelText + (continuousModelText && updatedResp ? "\n\n" : "") + updatedResp;
              targetChatSetter((prev) => {
                if (prev.length === 0) return prev;
                const newChat = [...prev];
                newChat[newChat.length - 1] = { role: "model", text: temporaryText };
                return newChat;
              });
              setBaziChat((prev) => {
                if (prev.length === 0) return prev;
                const newChat = [...prev];
                newChat[newChat.length - 1] = { role: "model", text: temporaryText };
                return newChat;
              });
            }

            if (addedPart.trim().length > 0) {
              fullResp += (addedPart ? needsSpaceOrNewline + addedPart : "");
            } else {
              break;
            }
          }

          continuousModelText += (continuousModelText && fullResp ? "\n\n" : "") + fullResp;
          invisibleApiHistory.push({ role: "model", parts: [{ text: fullResp }] });

          if (p < baziPhases.length - 1) {
            await new Promise((resolve) => setTimeout(resolve, 800));
          }
        }

        updateBaziPhase("");
      } else {
        // Single focused custom question or image analysis
        updateBaziPhase("🔮 Đang luận đoán...");
        const apiContents = sanitizeApiContents(currentSchoolChat, userPrompt, imageInfo);

        targetChatSetter((prev) => [
          ...prev,
          { role: "user", text: displayUserMsg, imageInfo, image: activeImage?.previewUrl },
          { role: "model", text: AI_DISCLAIMER_HEADER },
        ]);
        setBaziChat((prev) => [
          ...prev,
          { role: "user", text: displayUserMsg, imageInfo, image: activeImage?.previewUrl },
          { role: "model", text: AI_DISCLAIMER_HEADER },
        ]);
        setBaziQuestion("");
        setInterimBaziQuestion("");
        setBaziImage(null);

        const aiInstance = getAI();
        const stream = await aiInstance.models.generateContentStream({
          model: targetModel,
          contents: apiContents,
          config: {
            systemInstruction: finalSystemInstruction,
            maxOutputTokens: 8192,
          },
        });

        let fullText = "";
        for await (const chunk of stream) {
          const c = chunk as GenerateContentResponse;
          fullText += c.text || "";
          targetChatSetter((prev) => {
            if (prev.length === 0) return prev;
            const newChat = [...prev];
            newChat[newChat.length - 1] = { role: "model", text: ensureAiDisclaimer(fullText) };
            return newChat;
          });
          setBaziChat((prev) => {
            if (prev.length === 0) return prev;
            const newChat = [...prev];
            newChat[newChat.length - 1] = { role: "model", text: ensureAiDisclaimer(fullText) };
            return newChat;
          });
        }

        // Auto-continue if response ended mid-sentence/truncated
        let autoRetryCount = 0;
        while (isTruncatedText(fullText) && autoRetryCount < 3) {
          autoRetryCount++;
          updateBaziPhase(`🔮 Đang tự động viết tiếp (Lần ${autoRetryCount})...`);
          const snippet = fullText.slice(-250);
          const continuationPrompt = `[YÊU CẦU TỰ ĐỘNG NỐI TIẾP]: Đoạn trả lời của bạn vừa bị ngắt dở ở: "...${snippet}". Hãy BẮT ĐẦU VIẾT NỐI TIẾP NGAY LẬP TỨC từ vị trí dừng dở dang này để hoàn thành câu trả lời, tuyệt đối không lặp lại bất kỳ câu chữ nào đã xuất hiện trước đó, không chào hỏi lại.`;

          const chatWithPartial = [
            ...currentSchoolChat,
            { role: "user" as const, text: userPrompt, imageInfo: imageInfo || undefined },
            { role: "model" as const, text: fullText },
          ];
          const continuationApiContents = sanitizeApiContents(chatWithPartial, continuationPrompt);
          const continuationStream = await aiInstance.models.generateContentStream({
            model: targetModel,
            contents: continuationApiContents,
            config: {
              systemInstruction: finalSystemInstruction,
              maxOutputTokens: 8192,
            },
          });

          const needsSpaceOrNewline = /[.?!:]\s*$/.test(fullText) ? "\n\n" : (/\s$/.test(fullText) ? "" : " ");
          let addedPart = "";

          for await (const chunk of continuationStream) {
            const c = chunk as GenerateContentResponse;
            addedPart += c.text || "";
            const mergedText = fullText + (addedPart ? needsSpaceOrNewline + addedPart : "");
            targetChatSetter((prev) => {
              if (prev.length === 0) return prev;
              const newChat = [...prev];
              newChat[newChat.length - 1] = { role: "model", text: mergedText };
              return newChat;
            });
            setBaziChat((prev) => {
              if (prev.length === 0) return prev;
              const newChat = [...prev];
              newChat[newChat.length - 1] = { role: "model", text: mergedText };
              return newChat;
            });
          }

          if (addedPart.trim().length > 0) {
            fullText += (addedPart ? needsSpaceOrNewline + addedPart : "");
          } else {
            break;
          }
        }

        updateBaziPhase("");
      }
    } catch (error: any) {
      const displayError = handleAIError(error);
      if (error?.message !== "API_KEY_MISSING" && !displayError.toLowerCase().includes("api key") && !displayError.includes("MÃ API KEY")) {
        console.error("AI Analysis Error:", error);
      }
      if (
        displayError.toLowerCase().includes("api key") ||
        displayError.toLowerCase().includes("quota") ||
        error?.message === "API_KEY_MISSING"
      )
        setShowSettings(true);

      const appendErrorToChat = (prev: any[]) => {
        if (prev.length === 0) return prev;
        const newChat = [...prev];
        const last = newChat[newChat.length - 1];
        if (last && last.role === "model") {
          if (last.text && last.text.trim().length > 0) {
            newChat[newChat.length - 1] = {
              ...last,
              text: last.text + "\n\n⚠️ *" + displayError + "*",
            };
          } else {
            newChat[newChat.length - 1] = {
              role: "model",
              text: displayError,
            };
          }
        }
        return newChat;
      };

      targetChatSetter(appendErrorToChat);
      setBaziChat(appendErrorToChat);
    } finally {
      setIsAnalyzing(false);
      setIsAnalyzingTuBinh(false);
      setIsAnalyzingManhPhai(false);
      setTuBinhPhaseText("");
      setManhPhaiPhaseText("");
      setBaziPhaseText("");
    }
  };

  const analyzeGieoQue = async (
    mainUpper: number,
    mainLower: number,
    changedUpper: number,
    changedLower: number,
    movingLines: Set<number>,
    question: string,
    lunarInfoContext?: any,
  ) => {
    cancelSpeech();
    setSpeakingGieoQue(false);
    setIsAnalyzingGieoQue(true);
    setGieoQueAnalysis("");
    try {
      const activeLunarInfo = lunarInfoContext || manualCastLunarInfo || linhUngDateInfo || baguaLunarInfo;
      const analysis = performCompleteLucHaoAnalysis({
        upper: mainUpper,
        lower: mainLower,
        changedUpper: movingLines.size > 0 ? changedUpper : undefined,
        changedLower: movingLines.size > 0 ? changedLower : undefined,
        movingLines,
        lunarInfo: activeLunarInfo,
      });

      const hexName = analysis.hexName;
      const changedHexName = HEXAGRAM_NAMES[`${changedUpper},${changedLower}`] || "Không có";
      const movingStr = Array.from(movingLines).join(", ") || "Không có (Quẻ Tĩnh)";

      const linesSummary = analysis.lines
        .map(
          (l) =>
            `- Hào ${l.lineNum} (${l.isThe ? "THẾ [Chủ thể], " : ""}${l.isUng ? "ỨNG [Khách thể/Đối tượng], " : ""}${l.isMoving ? "ĐỘNG -> Hóa " + l.changedChi + " (" + l.dongBienType + "), " : "Tĩnh, "}${l.lucThu}): ${l.lucThan} ${l.chi} (${l.element}) -> Nguyệt Lệnh: ${l.monthImpact} [${l.monthElementState} Khí, Vòng Trường Sinh: ${l.truongSinhStage}], Nhật Kiến: ${l.dayImpact} => Đánh giá sức mạnh: ${l.strengthLevel} (${l.strengthScore}% lực)`
        )
        .join("\n");

      const phucThanSummary =
        analysis.phucThanList.length > 0
          ? `\n[PHỤC THẦN (LỤC THÂN ẨN GIẤU DƯỚI HÀO)]:\n` +
            analysis.phucThanList
              .map(
                (p) =>
                  `- ${p.lucThan} (Hào ${p.lineNum} ${p.chi} ${p.element}) phục dưới Phi Thần ${p.phiThanLucThan} ${p.phiThanChi} (${p.phiThanElement}) -> Quan hệ: ${p.relationType} (${p.evaluation})`
              )
              .join("\n")
          : "";

      const baguaContext = localStorage.getItem("bagua_calendar_context") || "";
      const trimmedQuestion = question?.trim() || "";

      let prompt = "";
      if (trimmedQuestion) {
        prompt = `Bạn là Đại sư Dự trắc Lục Hào Kinh Dịch (theo tông phái Dã Hạc Lão Nhân - Tăng San Bốc Dịch, Bốc Phệ Chính Tông và Thiệu Vĩ Hoa).

⚡ NGUYÊN TẮC CAO NHẤT: BÀI LUẬN PHẢI TRẢ LỜI TRỰC DIỆN, SÁT VÀO CÂU HỎI ĐƯỢC HỎI. Tuyệt đối không lan man lý thuyết giáo điều dông dài. Mọi phân tích Dịch lý (Dụng Thần, Hào Thế, Hào Ứng, Hào Động, Nhật Nguyệt, Tuần Không) đều phải được vận dụng sắc bén để trả lời thẳng thắn, rõ ràng và chuẩn xác cho câu hỏi này.

[CÂU HỎI MONG CẦU CỦA NGƯỜI GIEO QUẺ]:
👉 "${trimmedQuestion}"

${baguaContext ? `[BỐ CẢNH THỜI GIAN HIỆN TẠI (LỊCH BÁT QUÁI)]:\n${baguaContext}\n` : ""}
[THÔNG TIN THỜI GIAN GIEO QUẺ]:
- Can Chi 4 trụ: Năm ${analysis.yearName}, Tháng ${analysis.monthName} (${analysis.monthElement} Khí), Ngày ${analysis.dayName}, Giờ ${analysis.hourName}
- Tuần Không (Không Vong): ${analysis.tuanKhongChi.join(", ")}
- Chi bị Nguyệt Phá: ${analysis.monthChi ? (CHI_XUNG[analysis.monthChi] || "Không") : "Không"}

[QUẺ DỊCH VÀ ĐẶC TÍNH QUẺ]:
- Quẻ Chính: ${hexName} (Cung ${analysis.palaceName} - Ngũ hành ${analysis.palaceElement})
- Quẻ Biến: ${movingLines.size > 0 ? changedHexName : "Không có (Quẻ Tĩnh)"}
- Hào Động: ${movingStr}
- Đặc tính quẻ: ${analysis.hexClassificationTitle} (${analysis.hexClassificationDesc})
- Tương quan Thế - Ứng: Hào Thế (Hào ${analysis.theLine}, ${analysis.theLineInfo.lucThan} ${analysis.theLineInfo.chi} - ${analysis.theLineInfo.strengthLevel}), Hào Ứng (Hào ${analysis.ungLine}, ${analysis.ungLineInfo.lucThan} ${analysis.ungLineInfo.chi}). Quan hệ: ${analysis.theUngRelation} (${analysis.theUngEvaluation}).

[CHI TIẾT VƯỢNG SUY 6 HÀO VÀ TÁC ĐỘNG NHẬT NGUYỆT]:
${linesSummary}
${phucThanSummary}

CẤU TRÚC BÀI LUẬN GIẢI BÁM SÁT CÂU HỎI (Trình bày mạch lạc bằng Markdown):

1. **ĐÁNH GIÁ TRỰC DIỆN & KẾT LUẬN SƠ BỘ**:
   - Trả lời ngay vào bản chất câu hỏi: Việc này **Cát hay Hung? Thuận hay Nghịch? Có thành hay Bại? Có nên tiến hành hay nên dừng lại?**
   - Đưa ra nhận định dứt khoát, súc tích (khoảng 2-3 câu) định hình rõ kết quả chính.

2. **ĐỊNH DỤNG THẦN & PHÂN TÍCH HÀO CHỦ ĐẠO LIÊN QUAN ĐẾN CÂU HỎI**:
   - Xác định chính xác Dụng Thần cho câu hỏi (Quan Quỷ: công danh/sự nghiệp/chức vụ/chồng/bệnh; Thê Tài: tiền bạc/lợi nhuận/buôn bán/đầu tư/vợ; Phụ Mẫu: giấy tờ/hợp đồng/nhà đất/thi cử/học vấn; Tử Tôn: con cái/sức khỏe/thuốc men/giải hạn/an vui; Huynh Đệ: bạn bè/đối tác/cạnh tranh/hao tổn).
   - Đánh giá sức mạnh Dụng Thần: Ở hào mấy, vượng hay suy theo Nguyệt Lệnh và Nhật Kiến, có lâm Tuần Không, Nguyệt Phá, Mộ, Tuyệt hoặc Phục Thần hay không.

3. **PHÂN TÍCH TƯƠNG QUAN THẾ - ỨNG & TÁC ĐỘNG HÀO ĐỘNG ĐẾN VIỆC HỎI**:
   - **Hào Thế (Người hỏi)**: Nội lực mạnh hay yếu, có nắm giữ Dụng Thần hay được Dụng Thần/Nhật Nguyệt sinh trợ không?
   - **Hào Ứng (Đối phương / Môi trường / Cơ quan / Đối tác)**: Thiện chí hỗ trợ, hòa hợp hay xung khắc, cản trở?
   - **Hào Động & Biến Hóa (nếu có)**: Hào nào động, biến thành gì (Hồi đầu sinh, Hồi đầu khắc, Hóa Tiến/Thoái, Hóa Không/Phá) và ảnh hưởng tốt hay xấu trực tiếp đến việc hỏi.

4. **DIỄN BIẾN THỰC TẾ & NHỮNG ĐIỂM CẦN LƯU Ý (THUẬN LỢI & RỦI RO)**:
   - Phân tích chi tiết diễn biến sự việc sẽ xảy ra như thế nào trong thực tế theo câu hỏi.
   - Chỉ rõ điểm thuận lợi để phát huy và các cạm bẫy/rủi ro tiềm ẩn cần cảnh giác (về giấy tờ, tiền tài, tiểu nhân, mâu thuẫn hay thời điểm chưa chín muồi).

5. **ỨNG KỲ (MỐC THỜI GIAN DIỄN BIẾN & KẾT QUẢ)**:
   - Dự báo mốc thời gian cụ thể (ngày, tháng, thời điểm xung hợp hoặc xuất Không/Phá) mà việc hỏi sẽ có kết quả rõ ràng hoặc chuyển biến quyết định.

6. **LỜI KHUYÊN DỊCH LÝ & CHIẾN LƯỢC HÀNH ĐỘNG CỤ THỂ**:
   - Đưa ra lời khuyên thực tế, chiến lược hành động rõ ràng và tối ưu nhất cho người hỏi (nên làm gì ngay, nên tránh điều gì, thời điểm nào thích hợp nhất để hành động).

QUY TẮC QUAN TRỌNG: TUYỆT ĐỐI KHÔNG sử dụng bất kỳ chữ Hán, chữ Trung Quốc hay Hán tự nào (kể cả trong ngoặc đơn). Toàn bộ nội dung luận giải phải trình bày 100% bằng chữ quốc ngữ tiếng Việt thuần túy, diễn đạt chuẩn xác, uyên bác và dễ hiểu.`;
      } else {
        prompt = `Bạn là Đại sư Dự trắc Lục Hào Kinh Dịch (theo tông phái Dã Hạc Lão Nhân - Tăng San Bốc Dịch, Bốc Phệ Chính Tông và Thiệu Vĩ Hoa). Hãy luận đoán quẻ sau một cách sâu sắc, uyên bác, chi tiết và chuẩn xác:

${baguaContext ? `[BỐ CẢNH THỜI GIAN HIỆN TẠI (LỊCH BÁT QUÁI)]:\n${baguaContext}\n` : ""}
[THÔNG TIN THỜI GIAN GIEO QUẺ]:
- Can Chi 4 trụ: Năm ${analysis.yearName}, Tháng ${analysis.monthName} (${analysis.monthElement} Khí), Ngày ${analysis.dayName}, Giờ ${analysis.hourName}
- Tuần Không (Không Vong): ${analysis.tuanKhongChi.join(", ")}
- Chi bị Nguyệt Phá: ${analysis.monthChi ? (CHI_XUNG[analysis.monthChi] || "Không") : "Không"}

[QUẺ DỊCH VÀ ĐẶC TÍNH QUẺ]:
- Quẻ Chính: ${hexName} (Cung ${analysis.palaceName} - Ngũ hành ${analysis.palaceElement})
- Quẻ Biến: ${movingLines.size > 0 ? changedHexName : "Không có (Quẻ Tĩnh)"}
- Hào Động: ${movingStr}
- Đặc tính quẻ: ${analysis.hexClassificationTitle} (${analysis.hexClassificationDesc})
- Tương quan Thế - Ứng: Hào Thế (Hào ${analysis.theLine}, ${analysis.theLineInfo.lucThan} ${analysis.theLineInfo.chi} - ${analysis.theLineInfo.strengthLevel}), Hào Ứng (Hào ${analysis.ungLine}, ${analysis.ungLineInfo.lucThan} ${analysis.ungLineInfo.chi}). Quan hệ: ${analysis.theUngRelation} (${analysis.theUngEvaluation}).

[CHI TIẾT VƯỢNG SUY 6 HÀO VÀ TÁC ĐỘNG NHẬT NGUYỆT]:
${linesSummary}
${phucThanSummary}

CẤU TRÚC BÀI LUẬN GIẢI TỔNG QUAN THỜI VẬN (Trình bày mạch lạc bằng Markdown):
1. **Tổng Quan Quẻ & Đặc Tính Thời Vận**: Nêu ý nghĩa của Quẻ Chính, Quẻ Biến; giải thích rõ đặc tính quẻ (Quẻ Bát Thuần, Du Hồn, Quy Hồn, Lục Xung, Lục Hợp).
2. **Định Vị Bản Thân (Hào Thế) & Hoàn Cảnh (Hào Ứng)**: Luận giải nội lực hiện tại của bản thân và môi trường xung quanh hỗ trợ hay tạo áp lực.
3. **Các Phương Diện Trọng Điểm**:
   - *Công danh - Sự nghiệp* (Xem hào Quan Quỷ & Phụ Mẫu)
   - *Tài lộc - Tiền bạc* (Xem hào Thê Tài & Tử Tôn)
   - *Gia đạo - Tình cảm - Mối quan hệ* (Xem hào Thế, Ứng & Huynh Đệ)
   - *Sức khỏe - Bình an* (Xem hào Thế & Tử Tôn)
4. **Hào Động & Điểm Nhấn Biến Hóa** (nếu có hào động): Luận giải hào động tác động đến cát hung thời vận.
5. **Ứng Kỳ & Xu Hướng Tương Lai**: Mốc thời gian chuyển biến vận khí (ngày, tháng).
6. **Lời Khuyên Dịch Lý & Sách Lược Ứng Xử**: Lời khuyên chuẩn xác để đón lành tránh dữ.

QUY TẮC QUAN TRỌNG: TUYỆT ĐỐI KHÔNG sử dụng bất kỳ chữ Hán, chữ Trung Quốc hay Hán tự nào (kể cả trong ngoặc đơn). Toàn bộ nội dung luận giải phải trình bày 100% bằng chữ quốc ngữ tiếng Việt thuần túy, diễn đạt chuẩn xác, uyên bác và dễ hiểu.`;
      }

      const aiInstance = getAI();
      const stream = await aiInstance.models.generateContentStream({
        model: GEMINI_MODEL,
        contents: [{ role: "user", parts: [{ text: prompt }] }],
      });

      let fullText = "";
      for await (const chunk of stream) {
        const c = chunk as GenerateContentResponse;
        fullText += c.text || "";
        setGieoQueAnalysis(fullText);
      }
    } catch (error: any) {
      const errStr = handleAIError(error);
      if (error?.message !== "API_KEY_MISSING" && !errStr.toLowerCase().includes("api key") && !errStr.includes("MÃ API KEY")) {
        console.error("Gieo Que AI Analysis Error:", error);
      }
      if (
        errStr.toLowerCase().includes("api key") ||
        errStr.toLowerCase().includes("quota") ||
        error?.message === "API_KEY_MISSING"
      )
        setShowSettings(true);
      setGieoQueAnalysis(errStr);
    } finally {
      setIsAnalyzingGieoQue(false);
    }
  };

  const analyzeLich = async (
    lunarInfo: any,
    question: string | undefined,
    changedHexNameStr: string,
    pillarHexNameStr: string,
  ) => {
    setIsAnalyzingLich(true);
    setLichAiAnalysis("");
    try {
      const mainUpper =
        (customRemainder !== null ? customRemainder : (lunarInfo?.remainder || 0)) % 8;
      const mainLower =
        (customQuotient !== null ? customQuotient : (lunarInfo?.finalQuotient || 0)) %
        8;
      const hexName = HEXAGRAM_NAMES[`${mainUpper},${mainLower}`];

      const prompt = `Bạn là Đại sư Kinh Dịch theo pháp Thiệu Vĩ Hoa. Hãy luận đoán quẻ sau.

THÔNG TIN THỜI GIAN: ${lunarInfo?.lunarYearName || ""}, ${lunarInfo?.lunarMonthName || ""}, ${lunarInfo?.lunarDayName || ""}, ${lunarInfo?.lunarHourName || ""}
QUẺ CHÍNH: ${hexName} (${mainUpper}/${mainLower}), Hào động (Hệ Thống): ${lunarInfo?.changingLine || 1}
QUẺ BIẾN (Theo Hào Động / Click): ${changedHexNameStr}
QUẺ BIẾN (Theo Tứ Trụ): ${pillarHexNameStr}

${
  question
    ? `CÂU HỎI CỤ THỂ: "${question}"

YÊU CẦU:
1. TRẢ LỜI TRỰC TIẾP vào câu hỏi trên. Tuyệt đối không trả lời tổng quát rườm rà.
2. Phân tích dựa trên Tượng, Số, Hào súc tích, giá trị cao. Bạn phải giải thích dựa trên CHÍNH XÁC Quẻ Chính và Quẻ Biến đã được cung cấp ở trên, không được tự ý đổi tên quẻ.`
    : `YÊU CẦU LUẬN ĐOÁN:
1. Ý nghĩa quẻ chính (Thể, Dụng tương tác).
2. Ý nghĩa sự biến đổi từ Quẻ Chính sang Quẻ Biến đã được cung cấp ở trên.
3. Luận đoán cụ thể (Công việc, Tài lộc, Tình cảm, Sức khỏe).
4. Lời khuyên tối ưu dựa trên triết lý Kinh Dịch.`
}

QUY TẮC: 
1. TUYỆT ĐỐI KHÔNG lời chào, không lời dẫn rườm rà. 
2. Đi thẳng vào quẻ dịch, súc tích, bám sát Thiệu Vĩ Hoa. 
3. Markdown, ngắn gọn tối đa nhưng giá trị cao.`;

      const aiInstance = getAI();
      const stream = await aiInstance.models.generateContentStream({
        model: GEMINI_MODEL,
        contents: [{ role: "user", parts: [{ text: prompt }] }],
      });

      let fullText = "";
      for await (const chunk of stream) {
        const c = chunk as GenerateContentResponse;
        fullText += c.text || "";
        setLichAiAnalysis(fullText);
      }
    } catch (error: any) {
      const errStr = handleAIError(error);
      if (error?.message !== "API_KEY_MISSING" && !errStr.toLowerCase().includes("api key") && !errStr.includes("MÃ API KEY")) {
        console.error("Lich AI Analysis Error:", error);
      }
      if (
        errStr.toLowerCase().includes("api key") ||
        errStr.toLowerCase().includes("quota") ||
        error?.message === "API_KEY_MISSING"
      )
        setShowSettings(true);
      setLichAiAnalysis(errStr);
    } finally {
      setIsAnalyzingLich(false);
    }
  };

  const handleMaleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setMaleDate((prev) => ({
      ...prev,
      [name]: name === "name" ? value : value === "" ? "" : parseInt(value),
    }));
  };

  const handleFemaleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFemaleDate((prev) => ({
      ...prev,
      [name]: name === "name" ? value : value === "" ? "" : parseInt(value),
    }));
  };

  const mainUpper =
    (customRemainder !== null
      ? customRemainder
      : baguaLunarInfo?.remainder || 0) % 8;
  const mainLower =
    (customQuotient !== null
      ? customQuotient
      : baguaLunarInfo?.finalQuotient || 0) % 8;

  let changedUpper = mainUpper;
  let changedLower = mainLower;

  if (baguaLunarInfo) {
    const origUpperBin = [
      ...TRIGRAM_LINES[mainUpper as keyof typeof TRIGRAM_LINES].binary,
    ];
    const origLowerBin = [
      ...TRIGRAM_LINES[mainLower as keyof typeof TRIGRAM_LINES].binary,
    ];

    const activeLines = new Set([baguaLunarInfo.changingLine]);

    const newLowerBin = origLowerBin.map((val, idx) =>
      activeLines.has(idx + 1) ? (val === 1 ? 0 : 1) : val,
    );
    const newUpperBin = origUpperBin.map((val, idx) =>
      activeLines.has(idx + 4) ? (val === 1 ? 0 : 1) : val,
    );

    changedLower = getTrigramFromBinary(newLowerBin);
    changedUpper = getTrigramFromBinary(newUpperBin);
  }

  let secondChangedUpper = mainUpper;
  let secondChangedLower = mainLower;

  if (baguaLunarInfo) {
    const origUpperBin = [
      ...TRIGRAM_LINES[mainUpper as keyof typeof TRIGRAM_LINES].binary,
    ];
    const origLowerBin = [
      ...TRIGRAM_LINES[mainLower as keyof typeof TRIGRAM_LINES].binary,
    ];

    const pLines = baguaLunarInfo?.pillarLines
      ? new Set(baguaLunarInfo.pillarLines.map(Number))
      : new Set<number>();

    const newLowerBin = origLowerBin.map((val, idx) =>
      pLines.has(idx + 1) ? (val === 1 ? 0 : 1) : val,
    );
    const newUpperBin = origUpperBin.map((val, idx) =>
      pLines.has(idx + 4) ? (val === 1 ? 0 : 1) : val,
    );

    secondChangedLower = getTrigramFromBinary(newLowerBin);
    secondChangedUpper = getTrigramFromBinary(newUpperBin);
  }

  const solarMainUpper = baguaLunarInfo?.solarRemainder % 8 || 0;
  const solarMainLower = baguaLunarInfo?.solarFinalQuotient % 8 || 0;
  const solarChangingLine =
    (baguaLunarInfo?.solarSum || 0) % 6 === 0
      ? 6
      : (baguaLunarInfo?.solarSum || 0) % 6 || 1;
  let solarChangedUpper = solarMainUpper;
  let solarChangedLower = solarMainLower;

  if (baguaLunarInfo) {
    const origUpperBin = [
      ...TRIGRAM_LINES[solarMainUpper as keyof typeof TRIGRAM_LINES].binary,
    ];
    const origLowerBin = [
      ...TRIGRAM_LINES[solarMainLower as keyof typeof TRIGRAM_LINES].binary,
    ];

    const activeSolarLines = new Set([solarChangingLine]);

    const newSolarLowerBin = origLowerBin.map((val, idx) =>
      activeSolarLines.has(idx + 1) ? (val === 1 ? 0 : 1) : val,
    );
    const newSolarUpperBin = origUpperBin.map((val, idx) =>
      activeSolarLines.has(idx + 4) ? (val === 1 ? 0 : 1) : val,
    );

    solarChangedLower = getTrigramFromBinary(newSolarLowerBin);
    solarChangedUpper = getTrigramFromBinary(newSolarUpperBin);
  }

  let solarSecondChangedUpper = baguaLunarInfo?.solarRemainder % 8 || 0;
  let solarSecondChangedLower = baguaLunarInfo?.solarFinalQuotient % 8 || 0;

  if (baguaLunarInfo && baguaLunarInfo.solarPillarLines) {
    const origUpperBin = [
      ...TRIGRAM_LINES[solarSecondChangedUpper as keyof typeof TRIGRAM_LINES]
        .binary,
    ];
    const origLowerBin = [
      ...TRIGRAM_LINES[solarSecondChangedLower as keyof typeof TRIGRAM_LINES]
        .binary,
    ];

    // Solar pillar lines drive the change independently of toggled lines
    const pLines = new Set((baguaLunarInfo.solarPillarLines || []).map(Number));

    const newLowerBin = origLowerBin.map((val, idx) =>
      pLines.has(idx + 1) ? (val === 1 ? 0 : 1) : val,
    );
    const newUpperBin = origUpperBin.map((val, idx) =>
      pLines.has(idx + 4) ? (val === 1 ? 0 : 1) : val,
    );

    solarSecondChangedLower = getTrigramFromBinary(newLowerBin);
    solarSecondChangedUpper = getTrigramFromBinary(newUpperBin);
  }

  const handleManualDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setManualCastDate((prev) => ({
      ...prev,
      [name]: value === "" ? "" : parseInt(value),
    }));
  };

  useEffect(() => {
    try {
      const year = Number(manualCastDate.year);
      const month = Number(manualCastDate.month);
      const day = Number(manualCastDate.day);
      const hour = Number(manualCastDate.hour);

      if (
        !year ||
        year < 1 ||
        !month ||
        month < 1 ||
        month > 12 ||
        !day ||
        day < 1 ||
        day > 31 ||
        isNaN(hour) ||
        hour < 0 ||
        hour > 23
      ) {
        return;
      }

      const solarDate = Solar.fromYmdHms(year, month, day, hour || 0, 0, 0);
      const info = calculateLunarInfo(
        solarDate.getYear(),
        solarDate.getMonth(),
        solarDate.getDay(),
        hour,
        0,
        "male",
      );
      if (info) {
        setManualCastLunarInfo(info);
      }
    } catch (error) {
      console.error("Invalid manual date input", error);
    }
  }, [manualCastDate]);

  useEffect(() => {
    if (activeTab !== "lichBatQuai" || !baguaLunarInfo) return;

    const signature = `${mainUpper}-${mainLower}-${changedUpper}-${changedLower}-${baguaLunarInfo.lunarHourName}-${baguaLunarInfo.lunarDayName}`;

    if (signature !== lastAutoAnalyzedSignature) {
      setLastAutoAnalyzedSignature(signature);

      const autoAnalyze = async () => {
        if (!isAutoAnalyzing) {
          const now = Date.now();
          // Rate limit global auto-analysis to once every 3 minutes
          if (now - lastAutoAnalyzedTimeRef.current < 3 * 60 * 1000) return;

          setIsAutoAnalyzing(true);
          setAutoLichAnalysis("");
          try {
            const mName = HEXAGRAM_NAMES[`${mainUpper},${mainLower}`] || "Chưa xác định";
            const cName = HEXAGRAM_NAMES[`${changedUpper},${changedLower}`] || "Chưa xác định";

            const prompt = `Bạn là Đại SƯ Kinh Dịch. Hãy giải quẻ nhanh cho: Ngày ${baguaLunarInfo.lunarDayName}, Giờ ${baguaLunarInfo.lunarHourName}. Quẻ từ ${mName} sang ${cName}.
Yêu cầu: Viết CHỈ 2 CÂU. Câu 1: Ý nghĩa quẻ. Câu 2: Lời khuyên/Kết luận Cát Hung. Cực ngắn.`;

            const aiInstance = getAI();
            const stream = await aiInstance.models.generateContentStream({
              model: GEMINI_MODEL,
              contents: [{ role: "user", parts: [{ text: prompt }] }],
            });

            let fullText = "";
            for await (const chunk of stream) {
              const c = chunk as GenerateContentResponse;
              fullText += c.text || "";
              setAutoLichAnalysis(fullText.trim());
            }
            lastAutoAnalyzedTimeRef.current = Date.now();
          } catch (error: any) {
            const errStr = handleAIError(error);
            if (error?.message === "API_KEY_MISSING") {
              setAutoLichAnalysis("💡 Cài API Key để xem luận giải tự động.");
            } else {
              setAutoLichAnalysis("Luận giải tạm nghỉ. " + errStr);
            }
          } finally {
            setIsAutoAnalyzing(false);
          }
        }
      };

      const timer = setTimeout(() => {
        autoAnalyze();
      }, 3000); // 3s settle delay
      return () => clearTimeout(timer);
    }
  }, [
    baguaLunarInfo,
    activeTab,
    mainUpper,
    mainLower,
    changedUpper,
    changedLower,
    lastAutoAnalyzedSignature,
    isAutoAnalyzing
  ]);

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-[#F5F5ED] text-slate-900 font-sans flex flex-col selection:bg-amber-200 selection:text-black">
      <header className="px-3 sm:px-4 lg:px-6 py-1.5 lg:py-0.5 border-b border-[#E8E7DF] bg-[#F5F5ED]/90 backdrop-blur-xl flex justify-between items-center relative overflow-hidden h-[46px] sm:h-[48px] lg:h-[32px] shrink-0 z-[100]">
        {/* Subtle Decorative Elements */}
        <div className="absolute top-0 left-1/4 w-px h-full bg-gradient-to-b from-transparent via-slate-400/10 to-transparent"></div>
        <div className="absolute top-0 right-1/4 w-px h-full bg-gradient-to-b from-transparent via-slate-400/10 to-transparent"></div>
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-amber-200/20 blur-[80px] rounded-full pointer-events-none"></div>

        <div className="flex items-center gap-1.5 sm:gap-2 relative z-10 shrink-0">
          <h1 className="font-serif font-black tracking-tight text-slate-900 uppercase flex items-center gap-1.5 sm:gap-2 leading-none shrink-0">
            <div className="flex flex-row items-center gap-1 leading-none">
              <span className="bg-gradient-to-br from-slate-900 to-slate-700 bg-clip-text text-transparent whitespace-nowrap text-[13px] sm:text-[14px] lg:text-[11px] xl:text-[12px] font-black tracking-tight">
                THÁI ẤT THẦN KINH
              </span>
            </div>
            <span className="px-1.5 py-0.5 lg:px-1 lg:py-0.2 rounded bg-gradient-to-br from-amber-500 to-amber-600 text-white text-[10px] sm:text-[11px] lg:text-[8px] font-black border border-white/40 shadow-xs flex-shrink-0 tracking-wider">
              PRO
            </span>
          </h1>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 relative z-10">
          {lunarInfo?.jieQi && (
            <div
              onClick={() => setShowJieQiModal(true)}
              className="flex items-center gap-1 sm:gap-1.5 px-2 py-1 lg:px-1.5 lg:py-0.5 bg-white/70 backdrop-blur-md border border-white rounded-md shadow-xs hover:shadow-md transition-all cursor-pointer group/jieqi"
            >
              <div className="flex items-center gap-1">
                <span className="text-[9px] sm:text-[10px] lg:text-[7.5px] uppercase font-black text-slate-400 tracking-wider leading-none">
                  Tiết Khí:
                </span>
                <span className="text-[11px] sm:text-xs lg:text-[9.5px] font-serif font-black text-amber-700">
                  {JIE_QI_VIET[lunarInfo.jieQi] || lunarInfo.jieQi}
                </span>
              </div>
              <Calendar className="w-3.5 h-3.5 lg:w-2.5 lg:h-2.5 text-slate-400 group-hover/jieqi:text-amber-600 transition-colors" />
            </div>
          )}

          <button
            onClick={() => setShowSettings(true)}
            className="flex items-center gap-1 sm:gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 lg:px-1.5 lg:py-0.5 bg-slate-900 hover:bg-slate-800 text-amber-400 rounded-md transition-all shadow-xs border border-slate-700 group cursor-pointer"
          >
            <div className="relative">
              <Settings className="w-3.5 h-3.5 lg:w-2.5 lg:h-2.5 group-hover:rotate-180 transition-transform duration-700" />
              <div className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 lg:w-1 lg:h-1 bg-rose-500 rounded-full border border-slate-900"></div>
            </div>
            <span className="text-[10px] sm:text-xs lg:text-[8px] font-bold uppercase tracking-wider">
              API
            </span>
          </button>
        </div>
      </header>

      <div className="relative z-[90] order-last lg:order-none border-t lg:border-t-0 lg:border-b border-[#E8E7DF] bg-[#F4F4EC]/95 backdrop-blur-xl shadow-[0_-2px_8px_rgba(0,0,0,0.04)] lg:shadow-xs shrink-0 flex items-center pb-[max(env(safe-area-inset-bottom,0px),2px)] lg:pb-0">
        {/* Left scroll arrow button */}
        <button
          type="button"
          aria-label="Cuộn sang trái"
          onClick={() => scrollTabs("left")}
          className={`hidden sm:flex absolute left-0 z-20 h-full px-1 items-center justify-center bg-gradient-to-r from-[#F4F4EC] via-[#F4F4EC]/95 to-transparent transition-opacity duration-200 ${
            canScrollLeft ? "opacity-100 cursor-pointer" : "opacity-0 pointer-events-none"
          }`}
        >
          <div className="p-1 rounded-full bg-white shadow-xs border border-slate-200/80 text-slate-700 hover:text-amber-600 hover:bg-white transition-all active:scale-95">
            <ChevronLeft className="w-3 h-3" />
          </div>
        </button>

        <nav
          ref={navTabsRef}
          className="w-full overflow-x-auto scrollbar-none scroll-smooth px-2 sm:px-4 lg:px-6 py-1.5 lg:py-1.5"
          style={{ scrollbarWidth: "none" }}
        >
          <div className="w-full flex items-center snap-x gap-1 sm:gap-1.5 lg:gap-2">
            {[
              { id: "lichBatQuai", label: t("tab.lich_bat_quai") },
              { id: "xemNgay", label: t("tab.xem_ngay") },
              { id: "gieoQue", label: t("tab.gieo_que") },
              { id: "muoiHaiHao", label: t("tab.12_hao") },
              { id: "honNhan", label: t("tab.hon_nhan") },
              { id: "tuTru", label: t("tab.tu_tru") },
              { id: "tuVi", label: t("tab.tu_vi") },
              { id: "tuViHoi", label: t("tab.tu_vi_hoi") },
              { id: "thaiTo", label: t("tab.thai_to") },
              { id: "thaiAt", label: t("tab.thai_at") },
              { id: "kyMon", label: t("tab.ky_mon") },
              { id: "ptDonGiap", label: t("tab.pt_don_giap") },
              { id: "huyenKhong", label: t("tab.huyen_khong") },
              { id: "ptNha", label: t("tab.pt_nha") },
              { id: "thanSoHoc", label: t("tab.than_so_hoc") },
              { id: "chiTay", label: t("tab.chi_tay") },
              { id: "nhanTuong", label: t("tab.nhan_tuong_hoc") },
              { id: "tarot", label: t("tab.tarot") },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  data-tab-id={tab.id}
                  className={`flex-shrink-0 snap-start px-2.5 sm:px-3 lg:px-3 py-1.5 sm:py-2 lg:py-1.5 text-[11px] sm:text-xs lg:text-[14.5px] font-bold uppercase tracking-wide transition-all relative whitespace-nowrap flex items-center gap-1 cursor-pointer rounded-md select-none ${
                    isActive
                      ? "text-amber-800 font-black bg-amber-500/15 shadow-xs ring-1 ring-amber-500/20"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
                  }`}
                  onClick={() => setActiveTab(tab.id as any)}
                >
                  <span>{tab.label}</span>
                  {isActive && (
                    <div className="absolute top-0 lg:top-auto lg:bottom-0 left-1 right-1 h-0.5 bg-amber-600 rounded-b-full lg:rounded-b-none lg:rounded-t-full"></div>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Right scroll arrow button */}
        <button
          type="button"
          aria-label="Cuộn sang phải"
          onClick={() => scrollTabs("right")}
          className={`hidden sm:flex absolute right-0 z-20 h-full px-1 items-center justify-center bg-gradient-to-l from-[#F4F4EC] via-[#F4F4EC]/95 to-transparent transition-opacity duration-200 ${
            canScrollRight ? "opacity-100 cursor-pointer" : "opacity-0 pointer-events-none"
          }`}
        >
          <div className="p-1 rounded-full bg-white shadow-xs border border-slate-200/80 text-slate-700 hover:text-amber-600 hover:bg-white transition-all active:scale-95">
            <ChevronRight className="w-3 h-3" />
          </div>
        </button>
      </div>

      <div className="hidden"></div>

      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden p-6 relative">
            <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Settings className="w-5 h-5 text-amber-600" /> Cài Đặt Ứng Dụng
            </h3>

            <div className="space-y-4 mb-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                  AI API Key của bạn
                </label>
                <input
                  type="password"
                  value={userApiKey}
                  onChange={(e) => setUserApiKey(e.target.value)}
                  placeholder="Nhập API Key..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-200 bg-white"
                />
                <p className="text-[10px] text-slate-500 mt-1.5 leading-relaxed">
                  Khóa này chỉ lưu trên trình duyệt của bạn. Để lấy API Key miễn
                  phí, truy cập{" "}
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="text-amber-600 font-bold hover:underline"
                  >
                    Google AI Studio
                  </a>
                  . Nếu hết lượt, bạn có thể thiết lập{" "}
                  <a
                    href="https://aistudio.google.com/app/billing"
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-500 font-bold hover:underline"
                  >
                    thanh toán trên Google (Add billing)
                  </a>{" "}
                  để dùng bản trả phí.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                  Mã Truy Cập Hệ Thống (Nếu Có)
                </label>
                <input
                  type="text"
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value)}
                  placeholder="Nhập mã truy cập..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-200 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                  Chọn AI Engine (Model)
                </label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-200 bg-white"
                >
                  {RECOMMENDED_MODELS.map((m) => (
                    <option key={m} value={m}>
                      {MODEL_LABELS[m] || m}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-700">Cài đặt ứng dụng</div>
                  <div className="text-[10px] text-slate-400">Tải App về điện thoại hoặc máy tính</div>
                </div>
                <PWAInstallButton />
              </div>
            </div>

            <div className="flex gap-3 justify-end items-center">
              {user ? (
                <div
                  className="flex items-center gap-2 mr-auto"
                  title={user.email}
                >
                  {user.photoURL && (
                    <img
                      src={user.photoURL}
                      alt="Avatar"
                      className="w-6 h-6 rounded-full border border-slate-200"
                    />
                  )}
                  <span className="text-[10px] font-bold text-slate-400 truncate max-w-[80px]">
                    {user.displayName || user.email}
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    const res = await loginWithGoogle();
                    if (!res.success && res.popupBlocked) {
                      window.open(window.location.href, "_blank");
                    }
                  }}
                  className="mr-auto text-[10px] font-bold text-amber-600 hover:underline"
                >
                  Đăng nhập
                </button>
              )}
              <button
                onClick={saveSettings}
                className="px-6 py-2.5 bg-amber-600 text-white font-bold rounded-xl hover:bg-amber-700 shadow-lg shadow-amber-200 transition-all font-serif"
              >
                LƯU CẤU HÌNH
              </button>
            </div>
          </div>
        </div>
      )}

      {showProfileList && (
        <ProfileListModal
          onClose={() => setShowProfileList(false)}
          savedProfiles={savedProfiles}
          onLoadProfile={loadProfile}
          onDeleteProfile={deleteProfile}
          onImportProfiles={handleImportProfiles}
          isCloudSynced={!!user}
        />
      )}

      <main
        className={`${activeTab === "xemNgay" ? "flex" : "hidden"} flex-1 px-2 sm:px-4 py-2 max-w-6xl mx-auto w-full bg-[#FDFBF7] text-slate-900 overflow-auto pb-4`}
      >
        <TabSuspense>
          <XemNgayTab
              onSwitchToKyMon={() => setActiveTab("kyMon")}
              onRequireApiKey={() => setShowSettings(true)}
              baguaDateStr={
                (baguaDate.year && baguaDate.month && baguaDate.day)
                  ? `${baguaDate.year}-${String(baguaDate.month).padStart(2, '0')}-${String(baguaDate.day).padStart(2, '0')}`
                  : `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`
              }
              onDateChange={(newDateStr) => {
                const parts = newDateStr.split('-');
                if (parts.length === 3) {
                  const year = parseInt(parts[0]);
                  const month = parseInt(parts[1]);
                  const day = parseInt(parts[2]);
                  setBaguaDate((prev) => {
                    if (Number(prev.year) === year && Number(prev.month) === month && Number(prev.day) === day) {
                      return prev;
                    }
                    return { ...prev, year, month, day };
                  });
                }
              }}
            />
        </TabSuspense>
      </main>

      <main
        className={`${activeTab === "tuVi" ? "flex" : "hidden"} flex-1 p-2 sm:p-3 flex-col items-center justify-start max-w-7xl mx-auto w-full bg-[#FDFBF7] text-slate-900 overflow-auto pb-4`}
      >
        <TabSuspense>
          <TuViTab onRequireApiKey={() => setShowSettings(true)} />
        </TabSuspense>
      </main>

      <main
        className={`${activeTab === "tuViHoi" ? "flex" : "hidden"} flex-1 p-2 sm:p-3 flex-col items-center justify-start max-w-7xl mx-auto w-full bg-[#FDFBF7] text-slate-900 overflow-auto pb-4`}
      >
        <TabSuspense>
          <TuViHoiTab onRequireApiKey={() => setShowSettings(true)} />
        </TabSuspense>
      </main>

      <main
        className={`${activeTab === "kyMon" ? "flex" : "hidden"} flex-1 p-2 sm:p-3 flex-col items-center justify-start max-w-6xl mx-auto w-full bg-[#FDFBF7] text-slate-900 overflow-auto pb-4`}
      >
        <TabSuspense>
          <KyMonTab onRequireApiKey={() => setShowSettings(true)} />
        </TabSuspense>
      </main>

      <main
        className={`${activeTab === "ptDonGiap" ? "flex" : "hidden"} flex-1 p-1 sm:p-3 flex-col items-center justify-start max-w-6xl mx-auto w-full bg-[#FDFBF7] text-slate-900 overflow-y-auto overflow-x-hidden pb-4`}
      >
        <TabSuspense>
          <PTDonGiapTab />
        </TabSuspense>
      </main>

      <main
        className={`${activeTab === "huyenKhong" ? "flex" : "hidden"} flex-1 p-2 sm:p-3 flex-col items-center justify-start max-w-6xl mx-auto w-full bg-[#FDFBF7] text-slate-900 overflow-auto pb-4`}
      >
        <TabSuspense>
          <HuyenKhongTab onRequireApiKey={() => setShowSettings(true)} selectedModel={selectedModel} userApiKey={userApiKey} />
        </TabSuspense>
      </main>

      <main
        className={`${activeTab === "ptNha" ? "flex" : "hidden"} flex-1 p-1 sm:p-3 flex-col items-center justify-start max-w-6xl mx-auto w-full bg-[#FDFBF7] text-slate-900 overflow-y-auto overflow-x-hidden pb-4`}
      >
        <TabSuspense>
          <PTNhaTab
            date={baguaDate}
            lunarInfo={baguaLunarInfo}
            onRequireApiKey={() => setShowSettings(true)}
            selectedModel={selectedModel}
            userApiKey={userApiKey}
          />
        </TabSuspense>
      </main>

      <main
        className={`${activeTab === "thaiAt" ? "flex" : "hidden"} flex-1 px-1 py-1.5 sm:p-3 flex-col items-center justify-start max-w-full sm:max-w-6xl mx-auto w-full bg-[#FDFBF7] text-slate-900 overflow-auto pb-4`}
      >
        <TabSuspense>
          <ThaiAtTab
            date={baguaDate}
            lunarInfo={baguaLunarInfo}
            onRequireApiKey={() => setShowSettings(true)}
          />
        </TabSuspense>
      </main>

      <main
        className={`${activeTab === "thaiTo" ? "flex" : "hidden"} flex-1 p-2 sm:p-3 flex-col items-center justify-start max-w-7xl mx-auto w-full bg-[#FDFBF7] text-slate-900 overflow-auto pb-4`}
      >
        <TabSuspense>
          <ThaiToTab
              date={baguaDate}
              lunarInfo={baguaLunarInfo}
              manualYear={undefined}
              onChange={handleBaguaInputChange}
              onAutoUpdateChange={setIsBaguaAutoUpdate}
              isAutoUpdate={isBaguaAutoUpdate}
              renderColoredCanChi={renderColoredCanChi}
              onRequireApiKey={() => setShowSettings(true)}
            />
        </TabSuspense>
      </main>

      <main
        className={`${activeTab === "tuTru" ? "flex" : "hidden"} flex-1 p-2 sm:p-3 max-w-6xl mx-auto w-full bg-[#FDFBF7] text-slate-900 overflow-auto flex-col pb-6`}
      >
        {/* Local TuTru Form */}
        <div className="bg-[#EFECE5] rounded-[16px] p-2 sm:p-3 mb-4 shadow-sm w-full max-w-[400px] mx-auto border border-[#E0DED5]">
          <div className="flex flex-col gap-2">
             
             <input name="name" placeholder={t("form.name", "Họ tên")} value={tuTruForm.name} onChange={handleTuTruFormChange} aria-label={t("form.name", "Họ tên")} className="w-full px-3 py-2.5 rounded-[12px] border-none shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] bg-white text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-blue-500/20" />
             
             <div className="flex gap-2 w-full">
                 <div className="flex flex-1 justify-center bg-[#E6E4DD] rounded-[12px] p-0.5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.05)]">
                   <button onClick={() => setTuTruForm(p => ({...p, gender:"male"}))} className={`flex-1 py-1.5 rounded-[10px] text-[11px] font-black uppercase transition-all ${tuTruForm.gender === "male" ? "bg-white text-slate-600 shadow-sm" : "text-[#7B8A9E] hover:text-slate-600"}`}>Nam</button>
                   <button onClick={() => setTuTruForm(p => ({...p, gender:"female"}))} className={`flex-1 py-1.5 rounded-[10px] text-[11px] font-black uppercase transition-all ${tuTruForm.gender === "female" ? "bg-white text-pink-500 shadow-sm" : "text-[#7B8A9E] hover:text-slate-600"}`}>Nữ</button>
                 </div>
                 <div className="flex flex-1 justify-center bg-[#E6E4DD] rounded-[12px] p-0.5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.05)]">
                   <button onClick={() => setIsLunarInput(false)} className={`flex-1 py-1.5 rounded-[10px] text-[11px] font-black uppercase transition-all ${!isLunarInput ? "bg-white text-amber-600 shadow-sm" : "text-[#7B8A9E] hover:text-slate-600"}`}>DL</button>
                   <button onClick={() => setIsLunarInput(true)} className={`flex-1 py-1.5 rounded-[10px] text-[11px] font-black uppercase transition-all ${isLunarInput ? "bg-white text-slate-600 shadow-sm" : "text-[#7B8A9E] hover:text-slate-600"}`}>ÂL</button>
                 </div>
             </div>

             <div className="flex gap-1.5 w-full">
               <div className="flex-1 flex flex-col relative">
                 <span className="absolute top-1 left-0 right-0 text-center text-[8px] font-black text-slate-400 uppercase tracking-widest">{t("form.day", "Ngày")}</span>
                 <input type="number" name="day" value={tuTruForm.day} onChange={handleTuTruFormChange} aria-label={t("form.day", "Ngày")} className="w-full h-11 pt-4 pb-1 rounded-[12px] shadow-[inset_0_0_0_1px_#E2E8F0] bg-white text-sm font-black text-center outline-none focus:shadow-[inset_0_0_0_1.5px_#3B82F6] px-0 transition-all flex items-center justify-center" />
               </div>
               <div className="flex-1 flex flex-col relative">
                 <span className="absolute top-1 left-0 right-0 text-center text-[8px] font-black text-slate-400 uppercase tracking-widest">{t("form.month", "Tháng")}</span>
                 <input type="number" name="month" value={tuTruForm.month} onChange={handleTuTruFormChange} aria-label={t("form.month", "Tháng")} className="w-full h-11 pt-4 pb-1 rounded-[12px] shadow-[inset_0_0_0_1px_#E2E8F0] bg-white text-sm font-black text-center outline-none focus:shadow-[inset_0_0_0_1.5px_#3B82F6] px-0 transition-all flex items-center justify-center" />
               </div>
               <div className="flex-[1.2] flex flex-col relative">
                 <span className="absolute top-1 left-0 right-0 text-center text-[8px] font-black text-slate-400 uppercase tracking-widest">{t("form.year", "Năm")}</span>
                 <input type="number" name="year" value={tuTruForm.year} onChange={handleTuTruFormChange} aria-label={t("form.year", "Năm")} className="w-full h-11 pt-4 pb-1 rounded-[12px] shadow-[inset_0_0_0_1px_#E2E8F0] bg-white text-sm font-black text-center outline-none focus:shadow-[inset_0_0_0_1.5px_#3B82F6] px-0 transition-all flex items-center justify-center" />
               </div>
               <div className="flex-1 flex flex-col relative">
                 <span className="absolute top-1 left-0 right-0 text-center text-[8px] font-black text-amber-500 uppercase tracking-widest">{t("form.hour", "Giờ")}</span>
                 <input type="number" name="hour" value={tuTruForm.hour} onChange={handleTuTruFormChange} aria-label={t("form.hour", "Giờ")} className="w-full h-11 pt-4 pb-1 rounded-[12px] shadow-[inset_0_0_0_1px_#FDE68A] bg-[#FFFBEB] text-amber-600 text-sm font-black text-center outline-none focus:shadow-[inset_0_0_0_1.5px_#F59E0B] px-0 transition-all flex items-center justify-center" />
               </div>
             </div>

             <div className="flex gap-2 w-full">
                 <button onClick={() => setShowProfileList(true)} className="flex-[1.2] bg-white hover:bg-slate-50 text-slate-700 h-11 rounded-[12px] text-[10px] font-black uppercase shadow-sm border border-slate-200 flex items-center justify-center gap-1.5" title={t("label.list", "Danh Sách")}>
                   <Users className="w-3.5 h-3.5" /> DS
                 </button>
                 <button onClick={() => { handleGenerateTuTru(); setTimeout(saveCurrentProfile, 100); }} className="w-11 bg-[#EB6E00] hover:bg-[#D96500] text-white h-11 rounded-[12px] transition-all shadow-sm flex items-center justify-center shrink-0" title={t("label.saveProfile", "Lưu Lá Số")}>
                   <Save className="w-4 h-4" />
                 </button>
                 <button onClick={handleGenerateTuTru} className="flex-[3] bg-[#5252FF] hover:bg-[#4646E8] text-white font-black h-11 rounded-[12px] text-[12px] uppercase tracking-widest shadow-[0_4px_10px_rgba(82,82,255,0.3)] flex items-center justify-center gap-2 active:scale-[0.98]">
                    Lập Lá Số
                 </button>
             </div>
          </div>
        </div>

        {(() => {
            const renderChartContent = () => {
              if (!tuTruChartGenerated || !lunarInfo) {
                return (
                  <div className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 flex flex-col items-center justify-center text-center space-y-3 shadow-sm mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600">
                      <Globe className="w-7 h-7" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-800">Chưa lập lá số Bát Tự</h3>
                      <p className="text-xs text-slate-400 mt-1">
                        Nhập thông tin ngày tháng năm sinh ở trên rồi bấm "Lập Lá Số", hoặc bạn có thể tải ảnh / đặt câu hỏi cho AI ở bên dưới.
                      </p>
                    </div>
                  </div>
                );
              }

            const year = Number(date.year);
            const month = Number(date.month);
            const day = Number(date.day);
            const hour = Number(date.hour);

            const lunar = lunarInfo.lunar;
            if (!lunar) return null;

            const yearZhi = pillars[0].zhi;
            const monthZhi = pillars[1].zhi;
            const dayZhi = pillars[2].zhi;
            const hourZhi = pillars[3].zhi;

            // Luck Cycles (Đại Vận) - Precise calculation
            const eightChar = lunar.getEightChar(2);
            const isForward =
              (gender === "male" &&
                GAN_INFO[pillars[0].gan]?.polarity === "Yang") ||
              (gender === "female" &&
                GAN_INFO[pillars[0].gan]?.polarity === "Yin");

            const solarBirth = lunar.getSolar();
            const jieQi = isForward ? lunar.getNextJie() : lunar.getPrevJie();
            const jqSolar = jieQi.getSolar();

            // Total difference in minutes using Solar getters to avoid getCalendar error
            const jqDate = new Date(
              jqSolar.getYear(),
              jqSolar.getMonth() - 1,
              jqSolar.getDay(),
              jqSolar.getHour(),
              jqSolar.getMinute(),
              jqSolar.getSecond(),
            );
            const birthDate = new Date(
              solarBirth.getYear(),
              solarBirth.getMonth() - 1,
              solarBirth.getDay(),
              solarBirth.getHour(),
              solarBirth.getMinute(),
              solarBirth.getSecond(),
            );
            const diffMs = Math.abs(jqDate.getTime() - birthDate.getTime());
            const totalMinutes = Math.floor(diffMs / (1000 * 60));

            const diffDaysVal = Math.floor(totalMinutes / (24 * 60));
            const remainMinAfterDays = totalMinutes % (24 * 60);
            const diffHoursVal = Math.floor(remainMinAfterDays / 60);
            const diffMinsVal = remainMinAfterDays % 60;

            // User's formula: 3 days = 1 year, 1 day = 4 months, 1 hour = 5 days, 12 minutes = 1 day
            // Consistent rule: 12 minutes distance = 1 life day
            const totalLifeDays = Math.floor(totalMinutes / 12);

            const rawYearOffset = Math.floor(totalLifeDays / 360);
            const leftoverLifeDays = totalLifeDays % 360;
            const rawMonthOffset = Math.floor(leftoverLifeDays / 30);
            const sDayOffset = leftoverLifeDays % 30;

            // Normalize years/months
            const sYearOffset = rawYearOffset + Math.floor(rawMonthOffset / 12);
            const sMonthOffset = rawMonthOffset % 12;

            // Calculate precisely when the first Major Cycle starts
            const startSolarDate = new Date(birthDate.getTime());
            startSolarDate.setFullYear(
              startSolarDate.getFullYear() + sYearOffset,
            );
            startSolarDate.setMonth(startSolarDate.getMonth() + sMonthOffset);
            startSolarDate.setDate(startSolarDate.getDate() + sDayOffset);
            const startYear = startSolarDate.getFullYear();
            const startMonth = startSolarDate.getMonth() + 1;
            const startAgeLabelLunar = startYear - lunar.getYear() + 1;

            const yun = eightChar.getYun(gender === "male" ? 1 : 0);
            const rawDaYunList = yun.getDaYun();
            // Filter out the pre-yun (usually empty Ganzhi or starts before first real cycle)
            const daYunList = rawDaYunList.filter(
              (dy: any) => dy.getGanZhi().length > 0,
            );

            // Prepare shifted Minor Cycles (Mapping from birth year onwards for 100+ years)
            const shiftedXiaoYunMap: Record<
              number,
              { g: string; z: string; ttGan: string; ttZhi: string; cungTieuHan: string; age: number }
            > = {};

            const birthYear = solarBirth.getYear();
            const hGan = pillars[3]?.gan || "";
            const hourGanIdx = GANS.indexOf(hGan);
            const hourZhiIdx = ZHIS.indexOf(hourZhi);
            const xiaoYunDirection = isForward ? 1 : -1;

            const yZhiIdx = ZHIS.indexOf(yearZhi);
            let startTieuHanZhiIdx = 1; // Sửu
            if ([8, 0, 4].includes(yZhiIdx)) {
              startTieuHanZhiIdx = 10; // Tuất (Thân Tý Thìn)
            } else if ([2, 6, 10].includes(yZhiIdx)) {
              startTieuHanZhiIdx = 4; // Thìn (Dần Ngọ Tuất)
            } else if ([5, 9, 1].includes(yZhiIdx)) {
              startTieuHanZhiIdx = 7; // Mùi (Tỵ Dậu Sửu)
            } else {
              startTieuHanZhiIdx = 1; // Sửu (Hợi Mão Mùi)
            }
            const tieuHanDirection = gender === "male" ? 1 : -1;

            for (let i = 0; i < 100; i++) {
              const targetYear = birthYear + i;
              const age = i + 1; // Tuổi mụ (1 tuổi mụ tại năm sinh)
              const gIdx = ((hourGanIdx + xiaoYunDirection * age) % 10 + 10) % 10;
              const zIdx = ((hourZhiIdx + xiaoYunDirection * age) % 12 + 12) % 12;
              const g = GANS[gIdx] || "";
              const z = ZHIS[zIdx] || "";

              const hanZhiIdx =
                ((startTieuHanZhiIdx + tieuHanDirection * (age - 1)) % 12 + 12) % 12;
              const cungTieuHan = ZHIS[hanZhiIdx] || "";

              shiftedXiaoYunMap[targetYear] = {
                g,
                z,
                ttGan: getThapThan(dayGan, g),
                ttZhi: getThapThan(dayGan, TANG_DON[z]?.[0] || ""),
                cungTieuHan,
                age,
              };
            }

            const thaiNguyen = getThaiNguyen(pillars[1].gan, pillars[1].zhi);
            const nienKhong = getKhongVong(pillars[0].gan, pillars[0].zhi);
            const nhatKhong = getKhongVong(pillars[2].gan, pillars[2].zhi);
            const commonShenSha = getShenSha(
              dayGan,
              yearZhi,
              monthZhi,
              dayZhi,
              hourZhi,
              pillars[0].gan,
              pillars,
            );

            // New Thăng Long calculations
            const menhCung = getMenhCung(
              ZHIS.indexOf(pillars[1].zhi),
              ZHIS.indexOf(pillars[3].zhi),
              pillars[0].gan,
            );

            const nowYear = new Date().getFullYear();
            return (
              <div className="flex flex-col gap-3">

                <div className="flex flex-col border border-gray-200 rounded-xl overflow-hidden shadow-sm bg-white">
                  {/* Header Row from Thăng Long */}
                  <div className="p-3 sm:p-4 bg-slate-50/80 border-b border-slate-200 flex flex-wrap gap-x-6 gap-y-2 text-[10px] sm:text-xs">
                    <div className="flex gap-2">
                      <span className="font-bold text-slate-400 capitalize">
                        Dương / Âm lịch (GMT+7):
                      </span>
                      <span className="font-bold text-slate-800">
                        {day}/{month}/{year} - {lunar.getDay()}/
                        {Math.abs(lunar.getMonth())}/{lunar.getYear()} -{" "}
                        {JIE_QI_MAP[lunar.getJieQi()] || ""}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <span className="font-bold text-slate-400 capitalize">
                        Thai Nguyên:
                      </span>
                      <span className="font-bold text-slate-800">
                        {thaiNguyen}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <span className="font-bold text-slate-400 capitalize">
                        Cung mệnh:
                      </span>
                      <span className="font-bold text-slate-800">
                        {menhCung}
                      </span>
                    </div>
                  </div>

                  {/* Bazi Table Structure */}
                  <div className="w-full overflow-hidden">
                    <table className="w-full table-fixed border-collapse text-center text-[9px] sm:text-[10px] md:text-[11px]">
                      <thead>
                        <tr className="bg-slate-100/50 border-b border-slate-200">
                          <th className="p-1 sm:p-2 border-r border-slate-200 w-16 sm:w-24 text-[8px] sm:text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-tight">
                            Trụ
                          </th>
                          <th className="p-1 sm:p-2 border-r border-slate-200 font-black text-slate-600 leading-tight">
                            Năm sinh
                            <br />
                            <span className="text-[8px] sm:text-[9px] font-bold text-slate-400">
                              (Niên trụ)
                            </span>
                          </th>
                          <th className="p-1 sm:p-2 border-r border-slate-200 font-black text-slate-600 leading-tight">
                            Tháng sinh
                            <br />
                            <span className="text-[8px] sm:text-[9px] font-bold text-slate-400">
                              (Nguyệt trụ)
                            </span>
                          </th>
                          <th className="p-1 sm:p-2 border-r border-slate-200 font-black text-blue-700 bg-blue-50/30 leading-tight">
                            Ngày sinh
                            <br />
                            <span className="text-[8px] sm:text-[9px] font-bold text-blue-400">
                              (Nhật trụ)
                            </span>
                          </th>
                          <th className="p-1 sm:p-2 font-black text-slate-600 leading-tight">
                            Giờ sinh
                            <br />
                            <span className="text-[8px] sm:text-[9px] font-bold text-slate-400">
                              (Thời trụ)
                            </span>
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {/* DƯƠNG LỊCH */}
                        <tr>
                          <td className="p-1 sm:p-2 bg-slate-50 border-r border-slate-200 font-bold text-slate-400 uppercase text-[7px] sm:text-[8px] tracking-widest">
                            DƯƠNG LỊCH
                          </td>
                          <td className="p-1 sm:p-2 border-r border-slate-100 font-mono text-slate-500 font-bold text-[9px] sm:text-[11px]">
                            {year}
                          </td>
                          <td className="p-1 sm:p-2 border-r border-slate-100 font-mono text-slate-500 font-bold text-[9px] sm:text-[11px]">
                            {month}
                          </td>
                          <td className="p-1 sm:p-2 border-r border-slate-100 font-mono font-bold bg-blue-50/10 text-blue-900 text-[9px] sm:text-[11px]">
                            {day}
                          </td>
                          <td className="p-1 sm:p-2 font-mono text-slate-500 font-bold text-[9px] sm:text-[11px]">
                            {hour}:00
                          </td>
                        </tr>
                        {/* CHỦ TÌNH */}
                        <tr>
                          <td className="p-1 sm:p-2 bg-slate-50 border-r border-slate-200 font-bold text-slate-400 uppercase text-[7px] sm:text-[8px] tracking-widest">
                            CHỦ TÌNH
                          </td>
                          {pillars.map((p, i) => (
                            <td
                              key={i}
                              className={`p-1 sm:p-2 border-r border-slate-100 font-bold uppercase ${i === 2 ? "bg-blue-50/10" : ""}`}
                            >
                              {i === 2 ? (
                                <span className="text-amber-600">NHẬT CHỦ</span>
                              ) : (
                                <span className="text-slate-500">
                                  {getThapThan(dayGan, p.gan)}
                                </span>
                              )}
                            </td>
                          ))}
                        </tr>
                        {/* BÁT TỰ */}
                        <tr className="h-20 sm:h-28">
                          <td className="p-1 sm:p-2 bg-slate-50 border-r border-slate-200 font-bold text-slate-400 uppercase text-[7px] sm:text-[8px] tracking-widest">
                            BÁT TỰ
                          </td>
                          {pillars.map((p, i) => (
                            <td
                              key={i}
                              className={`p-1 sm:p-2 border-r border-slate-100 ${i === 2 ? "bg-blue-50/20" : ""}`}
                            >
                              <div className="flex flex-col items-center justify-center gap-1 sm:gap-2">
                                <div
                                  className="text-2xl sm:text-3xl font-black drop-shadow-sm"
                                  style={{
                                    color:
                                      ELEMENT_COLORS[GAN_INFO[p.gan]?.element],
                                  }}
                                >
                                  {p.gan}
                                </div>
                                <div
                                  className="text-2xl sm:text-3xl font-black drop-shadow-sm"
                                  style={{
                                    color:
                                      ELEMENT_COLORS[ZHI_INFO[p.zhi]?.element],
                                  }}
                                >
                                  {p.zhi}
                                </div>
                              </div>
                            </td>
                          ))}
                        </tr>
                        {/* CAN TÀNG */}
                        <tr>
                          <td className="p-1 sm:p-2 bg-slate-50 border-r border-slate-200 font-bold text-slate-400 uppercase text-[7px] sm:text-[8px] tracking-widest leading-tight">
                            CAN TÀNG
                          </td>
                          {pillars.map((p, i) => (
                            <td
                              key={i}
                              className={`p-1 sm:p-2 border-r border-slate-100 align-top ${i === 2 ? "bg-blue-50/10" : ""}`}
                            >
                              <div className="flex flex-col items-center py-0.5">
                                {(TANG_DON[p.zhi] || []).map((tg, idx) => (
                                  <div
                                    key={idx}
                                    className="flex flex-col items-center py-1 sm:py-1.5 w-full border-b border-slate-100 last:border-0"
                                  >
                                    <span
                                      className="font-black text-[12px] sm:text-[14px] leading-none mb-0.5"
                                      style={{
                                        color:
                                          ELEMENT_COLORS[GAN_INFO[tg]?.element],
                                      }}
                                    >
                                      {tg}
                                    </span>
                                    <div className="flex flex-col items-center -gap-0.5">
                                      <span className="text-[8px] sm:text-[9px] text-slate-700 font-black uppercase tracking-tighter leading-tight">
                                        {getThapThan(dayGan, tg)}
                                      </span>
                                      <span className="text-[6.5px] sm:text-[7.5px] text-slate-400 font-bold uppercase tracking-[0.1em] opacity-80 leading-tight">
                                        {getTruongSinh(tg, p.zhi)}
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </td>
                          ))}
                        </tr>
                        {/* NHẬT KIẾN */}
                        <tr>
                          <td className="p-1 sm:p-2 bg-slate-50 border-r border-slate-200 font-bold text-slate-400 uppercase text-[7px] sm:text-[8px] tracking-widest leading-tight">
                            NHẬT KIẾN
                          </td>
                          {pillars.map((p, i) => (
                            <td
                              key={i}
                              className={`p-1 sm:p-2 border-r border-slate-100 font-black uppercase text-slate-500 ${i === 2 ? "bg-blue-50/10" : ""}`}
                            >
                              {getTruongSinh(dayGan, p.zhi)}
                            </td>
                          ))}
                        </tr>
                        {/* NGUYỆT KIẾN */}
                        <tr>
                          <td className="p-1 sm:p-2 bg-slate-50 border-r border-slate-200 font-bold text-slate-400 uppercase text-[7px] sm:text-[8px] tracking-widest leading-tight">
                            NGUYỆT KIẾN
                          </td>
                          {pillars.map((p, i) => (
                            <td
                              key={i}
                              className={`p-1 sm:p-2 border-r border-slate-100 font-black uppercase text-slate-500 ${i === 2 ? "bg-blue-50/10" : ""}`}
                            >
                              {getTruongSinh(p.gan, pillars[1].zhi)}
                            </td>
                          ))}
                        </tr>
                        {/* TRỤ */}
                        <tr>
                          <td className="p-1 sm:p-2 bg-slate-50 border-r border-slate-200 font-bold text-slate-400 uppercase text-[7px] sm:text-[8px] tracking-widest leading-tight">
                            TRỤ
                          </td>
                          {pillars.map((p, i) => (
                            <td
                              key={i}
                              className={`p-1 sm:p-2 border-r border-slate-100 font-black uppercase text-slate-500 ${i === 2 ? "bg-blue-50/10" : ""}`}
                            >
                              {getTruongSinh(p.gan, p.zhi)}
                            </td>
                          ))}
                        </tr>
                        {/* THẦN SÁT */}
                        <tr>
                          <td className="p-1 sm:p-2 bg-slate-50 border-r border-slate-200 font-bold text-slate-400 uppercase text-[7px] sm:text-[8px] tracking-widest leading-tight">
                            THẦN SÁT
                          </td>
                          {pillars.map((p, i) => {
                            const key =
                              i === 0
                                ? "year"
                                : i === 1
                                  ? "month"
                                  : i === 2
                                    ? "day"
                                    : "hour";
                            return (
                              <td
                                key={i}
                                className={`p-1 sm:p-2 border-r border-slate-100 align-top ${i === 2 ? "bg-blue-50/10" : ""}`}
                              >
                                <div className="flex flex-wrap justify-center gap-x-1 gap-y-0.5 py-1">
                                  {(commonShenSha[key] || []).map((s, idx) => (
                                    <span
                                      key={idx}
                                      className="text-[7px] sm:text-[9px] font-bold text-slate-600 bg-slate-50 border border-slate-100 px-0.5 sm:px-1 rounded-sm whitespace-nowrap shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
                                    >
                                      {s}
                                    </span>
                                  ))}
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                        {/* NẠP ÂM */}
                        <tr>
                          <td className="p-1 sm:p-2 bg-slate-50 border-r border-slate-200 font-bold text-slate-400 uppercase text-[7px] sm:text-[8px] tracking-widest leading-tight">
                            NẠP ÂM
                          </td>
                          {pillars.map((p, i) => (
                            <td
                              key={i}
                              className={`p-1 sm:p-2 border-r border-slate-100 font-bold text-[8px] sm:text-[10px] text-slate-500 ${i === 2 ? "bg-blue-50/10" : ""}`}
                            >
                              {p.nayin}
                            </td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="p-2 sm:p-3 bg-slate-800 border-t border-slate-700 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-2 sm:gap-3">
                    <div className="text-[9px] sm:text-[10px] text-slate-300 font-bold uppercase tracking-wider leading-relaxed flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span>
                        Khởi đại vận:{" "}
                        <span className="text-amber-400 font-black">
                          {sYearOffset} tuổi {sMonthOffset} tháng {sDayOffset}{" "}
                          ngày (tức {startAgeLabelLunar} tuổi mụ)
                        </span>
                      </span>
                      <span className="text-slate-400 border-l border-slate-600 pl-3">
                        Bắt đầu:{" "}
                        <span className="text-emerald-400 font-black">
                          Tháng {startMonth}/{startYear} (Dương lịch)
                        </span>
                      </span>
                      <span className="text-slate-400 border-l border-slate-600 pl-3 text-[8px] sm:text-[9px] font-medium lowercase">
                        ({isForward ? "Thuận hành tới tiết" : "Nghịch hành về tiết"}{" "}
                        <span className="text-amber-300 font-bold uppercase">
                          {jieQi.getName()}
                        </span>{" "}
                        cách {diffDaysVal} ngày {diffHoursVal}h {diffMinsVal}p)
                      </span>
                    </div>
                    <div className="flex items-center gap-2 self-end lg:self-auto">
                      <span className="text-[8px] text-slate-400 uppercase font-black tracking-widest">
                        Bát tự đồ
                      </span>
                      <div className="h-px bg-slate-600 w-8"></div>
                    </div>
                  </div>
                </div>
                <div className="flex border-b border-slate-300 overflow-hidden bg-white">
                  <div className="flex flex-col items-center justify-center bg-[#2C3E50] text-white min-w-[44px] max-w-[44px] sm:min-w-[50px] sm:max-w-[50px] md:min-w-[56px] md:max-w-[56px] lg:min-w-[65px] lg:max-w-[65px] shrink-0 px-1 sticky left-0 z-20 shadow-[2px_0_5px_rgba(0,0,0,0.1)] py-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-center leading-tight">
                      ĐẠI
                      <br />
                      VẬN
                    </span>
                    <div className="w-5 h-[2px] bg-blue-500 my-2 rounded-full"></div>
                    <span className="text-[8px] font-medium opacity-60 text-center uppercase tracking-tighter">
                      10 Năm
                    </span>
                  </div>

                  <div
                    className="flex overflow-x-auto scroll-smooth select-none hide-scrollbar flex-1"
                    style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                  >
                    <div className="flex items-stretch w-full">
                      {daYunList.slice(0, 10).map((dy: any, i: number) => {
                        const gz = translateGanZhi(dy.getGanZhi());
                        const [g, z] = gz.split(" ");
                        const ttGan = getThapThan(dayGan, g);
                        const ttZhi = getThapThan(
                          dayGan,
                          TANG_DON[z]?.[0] || "",
                        );
                        const startYearLabel = startYear + i * 10;
                        const startAgeLabel = startYearLabel - lunar.getYear() + 1;
                        const isCurrentLuck =
                          nowYear >= startYearLabel &&
                          nowYear < startYearLabel + 10;
                        const elementGan = GAN_INFO[g]?.element || "Wood";
                        const elementZhi = ZHI_INFO[z]?.element || "Wood";
                        const bgClass = getInteractionBgClass(g, z, pillars);
                        const txtClass = getInteractionTextClass(g, z, pillars);

                        return (
                          <div
                            key={i}
                            className={`flex flex-col items-center justify-between border-r border-slate-200 min-w-[42px] sm:min-w-[51px] md:min-w-[61px] lg:min-w-[70px] flex-1 shrink-0 py-1.5 sm:py-3 transition-all ${
                              bgClass ||
                              (isCurrentLuck ? "bg-blue-50" : "bg-white")
                            } ${isCurrentLuck ? "ring-2 ring-inset ring-blue-400/30" : ""}`}
                          >
                            <div className="flex flex-col items-center w-full">
                              <span
                                className={`${txtClass} text-[7px] sm:text-[9px] font-black tracking-widest uppercase mb-0.5`}
                              >
                                {t(ttGan)}
                              </span>
                              <div
                                className="text-[9px] sm:text-[11px] md:text-[13px] lg:text-[15px] font-black tracking-tighter sm:tracking-normal leading-tight whitespace-nowrap text-center text-clip overflow-hidden w-full px-0.5"
                                style={{ color: ELEMENT_COLORS[elementGan] }}
                              >
                                {t(g)}
                              </div>
                              <div
                                className="text-[9px] sm:text-[11px] md:text-[13px] lg:text-[15px] font-black tracking-tighter sm:tracking-normal leading-tight whitespace-nowrap text-center text-clip overflow-hidden w-full px-0.5"
                                style={{ color: ELEMENT_COLORS[elementZhi] }}
                              >
                                {t(z)}
                              </div>
                              <span
                                className={`${txtClass} text-[7px] sm:text-[9px] font-black tracking-widest uppercase mt-0.5`}
                              >
                                {t(ttZhi)}
                              </span>
                            </div>

                            <div className="mt-2 text-center leading-none">
                              <div className="text-[10px] sm:text-xs font-black text-slate-800">
                                {startAgeLabel}t
                              </div>
                              <div className="text-[8px] sm:text-[9px] font-mono font-bold text-slate-400 mt-0.5 whitespace-nowrap">
                                T{startMonth}-{startYearLabel}
                              </div>
                            </div>

                            {isCurrentLuck && (
                              <div className="mt-1 bg-blue-600 text-[6px] px-1.5 py-0.5 rounded-full text-white font-bold uppercase tracking-tighter">
                                Hiện tại
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Minor Cycles (Tiểu Vận / Tiểu Hạn) */}
                <div className="flex border-b border-slate-300 overflow-hidden bg-white">
                  <div className="flex flex-col items-center justify-center bg-[#34495E] text-white min-w-[44px] max-w-[44px] sm:min-w-[50px] sm:max-w-[50px] md:min-w-[56px] md:max-w-[56px] lg:min-w-[65px] lg:max-w-[65px] shrink-0 px-1 sticky left-0 z-20 shadow-[2px_0_5px_rgba(0,0,0,0.1)] py-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-center leading-tight">
                      TIỂU
                      <br />
                      VẬN
                    </span>
                    <div className="w-5 h-[2px] bg-amber-500 my-1.5 rounded-full"></div>
                    <span className="text-[7px] font-medium opacity-70 text-center uppercase tracking-tighter leading-tight">
                      Tiểu Hạn
                    </span>
                  </div>

                  <div
                    ref={tieuVanRef}
                    className="flex overflow-x-auto scroll-smooth select-none hide-scrollbar flex-1"
                    style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                  >
                    <div className="flex items-stretch w-full">
                      {liuNianYears.map((item) => {
                        const currentYear = item.year;
                        const xy = shiftedXiaoYunMap[currentYear];
                        if (!xy)
                          return (
                            <div
                              key={currentYear}
                              className="w-[50px] sm:w-[65px] overflow-hidden border-r border-slate-200 flex items-center justify-center bg-slate-50 opacity-40"
                            >
                              <span className="text-[8px] font-mono font-bold text-slate-300">
                                {currentYear}
                              </span>
                            </div>
                          );

                        const { g, z, ttGan, ttZhi, cungTieuHan, age } = xy;
                        const isSelected = selectedLiuNian === currentYear;
                        const isNow = new Date().getFullYear() === currentYear;
                        const bgClass = getInteractionBgClass(g, z, pillars);
                        const txtClass = getInteractionTextClass(g, z, pillars);

                        return (
                          <div
                            key={currentYear}
                            data-year={currentYear}
                            onClick={() => {
                              setSelectedLiuNian(currentYear);
                              setSelectedMonthIdx(0);
                              setSelectedDayIdx(0);
                            }}
                            className={`flex flex-col items-center justify-between border-r border-slate-200 w-[8.333333%] shrink-0 py-1.5 sm:py-3 cursor-pointer transition-all ${
                              bgClass ||
                              (isSelected ? "bg-amber-50" : "bg-white")
                            } ${isSelected ? "ring-2 ring-inset ring-amber-400/40" : ""} hover:opacity-80`}
                            title={`Tiểu vận: ${g} ${z} (${ttGan} / ${ttZhi}) - Cung Tiểu Hạn: ${cungTieuHan} - Tuổi: ${age} tuổi mụ`}
                          >
                            <div className="flex flex-col items-center w-full">
                              <span
                                className={`${txtClass} text-[6px] sm:text-[7px] font-black uppercase tracking-tighter mb-0.5`}
                              >
                                {t(ttGan)}
                              </span>
                              <div
                                className="text-[9px] sm:text-[11px] md:text-[13px] lg:text-[15px] font-black tracking-tighter sm:tracking-normal leading-tight whitespace-nowrap text-center text-clip overflow-hidden w-full px-0.5"
                                style={{
                                   color: ELEMENT_COLORS[GAN_INFO[g]?.element],
                                }}
                              >
                                {t(g)}
                              </div>
                              <div
                                className="text-[9px] sm:text-[11px] md:text-[13px] lg:text-[15px] font-black tracking-tighter sm:tracking-normal leading-tight whitespace-nowrap text-center text-clip overflow-hidden w-full px-0.5"
                                style={{
                                  color: ELEMENT_COLORS[ZHI_INFO[z]?.element],
                                }}
                              >
                                {t(z)}
                              </div>
                              <span
                                className={`${txtClass} text-[6px] sm:text-[7px] font-black uppercase tracking-tighter mt-0.5`}
                              >
                                {t(ttZhi)}
                              </span>
                            </div>

                            <div className="mt-1 flex flex-col items-center leading-none">
                              <span
                                className={`text-[9px] sm:text-[10px] font-mono font-black ${isSelected ? "text-amber-800" : "text-slate-500"}`}
                              >
                                {currentYear}
                              </span>
                              <span className="text-[7px] text-slate-400 font-medium scale-90 mt-0.5">
                                {age}t · {cungTieuHan}
                              </span>
                              {isNow && (
                                <div className="mt-0.5 w-1.5 h-1.5 bg-red-500 rounded-full shadow-[0_0_5px_rgba(239,68,68,0.3)]"></div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Annual Cycles (Lưu Năm) */}
                <div className="flex border-b border-slate-300 overflow-hidden bg-white">
                  <div className="flex flex-col items-center justify-center bg-[#2980B9] text-white min-w-[44px] max-w-[44px] sm:min-w-[50px] sm:max-w-[50px] md:min-w-[56px] md:max-w-[56px] lg:min-w-[65px] lg:max-w-[65px] shrink-0 px-1 sticky left-0 z-20 shadow-[2px_0_5px_rgba(0,0,0,0.1)] py-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-center leading-tight">
                      LƯU
                      <br />
                      NĂM
                    </span>
                    <div className="w-5 h-[2px] bg-white my-2 rounded-full opacity-50"></div>
                  </div>

                  <div
                    ref={liuNianRef}
                    className="flex overflow-x-auto scroll-smooth select-none hide-scrollbar flex-1"
                    style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                  >
                    <div className="flex items-stretch w-full">
                      {liuNianYears.map((item, idx) => {
                        const currentYear = item.year;
                        const g = item.g;
                        const z = item.z;
                        const ttGan = item.ttGan;
                        const ttZhi = item.ttZhi;
                        const bgClass = getInteractionBgClass(g, z, pillars);
                        const txtClass = getInteractionTextClass(g, z, pillars);
                        const isSelected = selectedLiuNian === currentYear;
                        const isNow = new Date().getFullYear() === currentYear;

                        return (
                          <div
                            key={currentYear}
                            data-year={currentYear}
                            onClick={() => {
                              setSelectedLiuNian(currentYear);
                              setSelectedMonthIdx(0);
                              setSelectedDayIdx(0);
                            }}
                            className={`flex flex-col items-center justify-between border-r border-slate-200 w-[8.333333%] shrink-0 py-1.5 sm:py-3 cursor-pointer transition-all ${
                              bgClass ||
                              (isSelected ? "bg-blue-50" : "bg-white")
                            } ${isSelected ? "ring-2 ring-inset ring-blue-500/30" : ""} hover:opacity-80`}
                          >
                            <div className="flex flex-col items-center w-full">
                              <span
                                className={`text-[6px] sm:text-[7px] font-black tracking-tight mb-0.5 whitespace-nowrap text-center text-clip overflow-hidden w-full px-0.5 ${txtClass}`}
                              >
                                {t(ttGan)}
                              </span>
                              <div
                                className="text-[9px] sm:text-[11px] md:text-[13px] lg:text-[15px] font-black tracking-tighter sm:tracking-normal leading-tight whitespace-nowrap text-center text-clip overflow-hidden w-full px-0.5"
                                style={{
                                  color: ELEMENT_COLORS[GAN_INFO[g]?.element],
                                }}
                              >
                                {t(g)}
                              </div>
                              <div
                                className="text-[9px] sm:text-[11px] md:text-[13px] lg:text-[15px] font-black tracking-tighter sm:tracking-normal leading-tight whitespace-nowrap text-center text-clip overflow-hidden w-full px-0.5 mt-0.5"
                                style={{
                                  color: ELEMENT_COLORS[ZHI_INFO[z]?.element],
                                }}
                              >
                                {t(z)}
                              </div>
                              <span
                                className={`text-[6px] sm:text-[7px] font-black tracking-tight mt-0.5 whitespace-nowrap text-center text-clip overflow-hidden w-full px-0.5 ${txtClass}`}
                              >
                                {t(ttZhi)}
                              </span>
                            </div>
                            <div
                              className={`text-[9px] sm:text-[10px] font-mono mt-2 font-black ${isSelected ? "text-blue-800" : "text-slate-400"}`}
                            >
                              {currentYear}
                              {isNow && (
                                <div className="mt-0.5 w-1 h-1 bg-red-400 mx-auto rounded-full"></div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Monthly Cycles (Lưu Tháng) */}
                <div className="flex border-b border-slate-300 overflow-hidden bg-white">
                  <div className="flex flex-col items-center justify-center bg-[#D35400] text-white min-w-[44px] max-w-[44px] sm:min-w-[50px] sm:max-w-[50px] md:min-w-[56px] md:max-w-[56px] lg:min-w-[65px] lg:max-w-[65px] shrink-0 px-1 sticky left-0 z-20 shadow-[2px_0_5px_rgba(0,0,0,0.1)] py-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-center leading-tight">
                      LƯU
                      <br />
                      THÁNG
                    </span>
                    <div className="w-5 h-[2px] bg-white my-2 rounded-full opacity-50"></div>
                    <span className="text-[8px] font-bold opacity-70">
                      ({selectedLiuNian})
                    </span>
                  </div>

                  <div
                    ref={liuThangRef}
                    className="flex overflow-x-auto scroll-smooth select-none hide-scrollbar flex-1"
                    style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                  >
                    <div className="flex items-center w-full">
                      {baziMonths.map((item, i) => {
                        const monthGan = item.gan;
                        const monthZhi = item.zhi;
                        const ttGan = getThapThan(dayGan, monthGan);
                        const ttZhi = getThapThan(
                          dayGan,
                          TANG_DON[monthZhi]?.[0] || "",
                        );
                        const bgClass = getInteractionBgClass(
                          monthGan,
                          monthZhi,
                          pillars,
                        );
                        const txtClass = getInteractionTextClass(
                          monthGan,
                          monthZhi,
                          pillars,
                        );
                        const isSelectedMonth = selectedMonthIdx === i;

                        return (
                          <div
                            key={i}
                            onClick={() => {
                              setSelectedMonthIdx(i);
                              setSelectedDayIdx(0);
                            }}
                            className={`flex flex-col items-center justify-between border-r border-slate-200 w-[8.333333%] shrink-0 py-1.5 sm:py-3 cursor-pointer transition-all ${
                              bgClass ||
                              (isSelectedMonth ? "bg-amber-50" : "bg-white")
                            } ${isSelectedMonth ? "ring-2 ring-inset ring-amber-500/30" : ""} hover:opacity-80`}
                          >
                            <div className="flex flex-col items-center w-full">
                              <span
                                className={`text-[6px] sm:text-[7px] font-black tracking-tight mb-0.5 whitespace-nowrap text-center text-clip overflow-hidden w-full px-0.5 ${txtClass}`}
                              >
                                {t(ttGan)}
                              </span>
                              <div
                                className="text-[9px] sm:text-[11px] md:text-[13px] lg:text-[15px] font-black tracking-tighter sm:tracking-normal leading-tight whitespace-nowrap text-center text-clip overflow-hidden w-full px-0.5"
                                style={{
                                  color:
                                    ELEMENT_COLORS[GAN_INFO[monthGan]?.element],
                                }}
                              >
                                {t(monthGan)}
                              </div>
                              <div
                                className="text-[9px] sm:text-[11px] md:text-[13px] lg:text-[15px] font-black tracking-tighter sm:tracking-normal leading-tight whitespace-nowrap text-center text-clip overflow-hidden w-full px-0.5 mt-0.5"
                                style={{
                                  color:
                                    ELEMENT_COLORS[ZHI_INFO[monthZhi]?.element],
                                }}
                              >
                                {t(monthZhi)}
                              </div>
                              <span
                                className={`text-[6px] sm:text-[7px] font-black tracking-tight mt-0.5 whitespace-nowrap text-center text-clip overflow-hidden w-full px-0.5 ${txtClass}`}
                              >
                                {t(ttZhi)}
                              </span>
                            </div>
                            <div
                              className={`text-[8px] sm:text-[9px] font-mono font-black mt-2 tabular-nums uppercase ${isSelectedMonth ? "text-amber-800" : "text-slate-400"}`}
                            >
                              T.{i + 1}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Daily Cycles (Lưu Ngày) */}
                <div className="flex border-b border-slate-300 overflow-hidden bg-white">
                  <div className="flex flex-col items-center justify-center bg-[#8E44AD] text-white min-w-[44px] max-w-[44px] sm:min-w-[50px] sm:max-w-[50px] md:min-w-[56px] md:max-w-[56px] lg:min-w-[65px] lg:max-w-[65px] shrink-0 px-1 sticky left-0 z-20 shadow-[2px_0_5px_rgba(0,0,0,0.1)] py-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-center leading-tight">
                      LƯU
                      <br />
                      NGÀY
                    </span>
                    <div className="w-5 h-[2px] bg-white my-2 rounded-full opacity-50"></div>
                    <span className="text-[8px] font-bold opacity-70">
                      ({selectedMonthIdx + 1})
                    </span>
                  </div>

                  <div
                    ref={liuNgayRef}
                    className="flex overflow-x-auto scroll-smooth select-none hide-scrollbar flex-1"
                    style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                  >
                    <div className="flex items-center w-full">
                      {(() => {
                        const selectedMonthObj = baziMonths[selectedMonthIdx];
                        if (!selectedMonthObj) return null;

                        return selectedMonthObj.days.map((solarDay, idx) => {
                          const lDay = solarDay.getLunar();
                          const ec = lDay.getEightChar(2);
                          const dGanStr = translateGanZhi(ec.getDayGan());
                          const dZhiStr = translateGanZhi(ec.getDayZhi());

                          const tGan = getThapThan(dayGan, dGanStr);
                          const tZhi = getThapThan(
                            dayGan,
                            TANG_DON[dZhiStr]?.[0] || "",
                          );
                          const bgClassForDay = getInteractionBgClass(
                            dGanStr,
                            dZhiStr,
                            pillars,
                          );
                          const txtClassForDay = getInteractionTextClass(
                            dGanStr,
                            dZhiStr,
                            pillars,
                          );
                          const isSelectedDay = selectedDayIdx === idx;

                          return (
                            <div
                              key={idx}
                              onClick={() => setSelectedDayIdx(idx)}
                              className={`flex flex-col items-center justify-between border-r border-slate-200 w-[8.333333%] shrink-0 py-1.5 sm:py-3 cursor-pointer transition-all ${
                                bgClassForDay ||
                                (isSelectedDay ? "bg-purple-50" : "bg-white")
                              } ${isSelectedDay ? "ring-2 ring-inset ring-purple-500/30" : ""} hover:opacity-80`}
                            >
                              <div className="flex flex-col items-center w-full">
                                <span
                                  className={`text-[6px] sm:text-[7px] font-black tracking-tight mb-0.5 whitespace-nowrap text-center text-clip overflow-hidden w-full px-0.5 ${txtClassForDay}`}
                                >
                                  {t(tGan)}
                                </span>
                                <div
                                  className="text-[9px] sm:text-[11px] md:text-[13px] lg:text-[15px] font-black tracking-tighter sm:tracking-normal leading-tight whitespace-nowrap text-center text-clip overflow-hidden w-full px-0.5"
                                  style={{
                                    color:
                                      ELEMENT_COLORS[
                                        GAN_INFO[dGanStr]?.element
                                      ],
                                  }}
                                >
                                  {t(dGanStr)}
                                </div>
                                <div
                                  className="text-[9px] sm:text-[11px] md:text-[13px] lg:text-[15px] font-black tracking-tighter sm:tracking-normal leading-tight whitespace-nowrap text-center text-clip overflow-hidden w-full px-0.5 mt-0.5"
                                  style={{
                                    color:
                                      ELEMENT_COLORS[
                                        ZHI_INFO[dZhiStr]?.element
                                      ],
                                  }}
                                >
                                  {t(dZhiStr)}
                                </div>
                                <span
                                  className={`text-[6px] sm:text-[7px] font-black tracking-tight mt-0.5 whitespace-nowrap text-center text-clip overflow-hidden w-full px-0.5 ${txtClassForDay}`}
                                >
                                  {t(tZhi)}
                                </span>
                              </div>
                              <div
                                className={`text-[8px] sm:text-[9px] font-mono font-bold mt-2 tabular-nums text-center ${isSelectedDay ? "text-purple-800" : "text-slate-400"}`}
                              >
                                {solarDay.getDay()}/{solarDay.getMonth()}
                                <div className="text-[7.5px] font-black opacity-60">
                                  AL:{lDay.getDay()}
                                </div>
                              </div>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  </div>
                </div>

                {/* Hourly Cycles (Lưu Giờ) */}
                <div className="flex border-b border-slate-300 overflow-hidden bg-white">
                  <div className="flex flex-col items-center justify-center bg-[#16A085] text-white min-w-[44px] max-w-[44px] sm:min-w-[50px] sm:max-w-[50px] md:min-w-[56px] md:max-w-[56px] lg:min-w-[65px] lg:max-w-[65px] shrink-0 px-1 sticky left-0 z-20 shadow-[2px_0_5px_rgba(0,0,0,0.1)] py-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-center leading-tight">
                      LƯU
                      <br />
                      GIỜ
                    </span>
                    <div className="w-5 h-[2px] bg-white my-2 rounded-full opacity-50"></div>
                  </div>

                  <div
                    className="flex overflow-x-auto scroll-smooth select-none hide-scrollbar flex-1"
                    style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                  >
                    <div className="flex items-center w-full">
                      {(() => {
                        const selectedMonthObj = baziMonths[selectedMonthIdx];
                        if (!selectedMonthObj) return null;
                        const solarDay =
                          selectedMonthObj.days[selectedDayIdx] ||
                          selectedMonthObj.days[0];
                        if (!solarDay) return null;

                        const hours = [
                          { h: 0, name: "Tý", range: "23-1" },
                          { h: 2, name: "Sửu", range: "1-3" },
                          { h: 4, name: "Dần", range: "3-5" },
                          { h: 6, name: "Mão", range: "5-7" },
                          { h: 8, name: "Thìn", range: "7-9" },
                          { h: 10, name: "Tị", range: "9-11" },
                          { h: 12, name: "Ngọ", range: "11-13" },
                          { h: 14, name: "Mùi", range: "13-15" },
                          { h: 16, name: "Thân", range: "15-17" },
                          { h: 18, name: "Dậu", range: "17-19" },
                          { h: 20, name: "Tuất", range: "19-21" },
                          { h: 22, name: "Hợi", range: "21-23" },
                        ];

                        return hours.map((hourObj, idx) => {
                          const sHour = Solar.fromYmdHms(
                            solarDay.getYear(),
                            solarDay.getMonth(),
                            solarDay.getDay(),
                            hourObj.h,
                            0,
                            0,
                          );
                          const lDateForHour = sHour.getLunar();
                          const ec = lDateForHour.getEightChar(2);
                          const hGanStr = translateGanZhi(ec.getTimeGan());
                          const hZhiStr = translateGanZhi(ec.getTimeZhi());

                          const tGan = getThapThan(dayGan, hGanStr);
                          const tZhi = getThapThan(
                            dayGan,
                            TANG_DON[hZhiStr]?.[0] || "",
                          );
                          const bgClassForHour = getInteractionBgClass(
                            hGanStr,
                            hZhiStr,
                            pillars,
                          );
                          const txtClassForHour = getInteractionTextClass(
                            hGanStr,
                            hZhiStr,
                            pillars,
                          );
                          const isSelectedHour = selectedHourIdx === idx;

                          const currentLunar = sHour.getLunar();
                          const nextJie = currentLunar.getNextJieQi();
                          const nextJieSolar = nextJie.getSolar();
                          const isTransitionInHour =
                            nextJieSolar.getYear() === solarDay.getYear() &&
                            nextJieSolar.getMonth() === solarDay.getMonth() &&
                            nextJieSolar.getDay() === solarDay.getDay() &&
                            nextJieSolar.getHour() >= hourObj.h &&
                            nextJieSolar.getHour() < hourObj.h + 2;

                          return (
                            <div
                              key={idx}
                              onClick={() => setSelectedHourIdx(idx)}
                              className={`flex flex-col items-center justify-between border-r border-slate-200 w-[8.333333%] shrink-0 py-1.5 sm:py-3 cursor-pointer transition-all ${
                                bgClassForHour ||
                                (isSelectedHour ? "bg-teal-50" : "bg-white")
                              } ${isSelectedHour ? "ring-2 ring-inset ring-teal-500/30" : ""} hover:opacity-80 relative`}
                            >
                              <div className="flex flex-col items-center w-full">
                                <span
                                  className={`text-[6px] sm:text-[7px] font-black tracking-tight mb-0.5 whitespace-nowrap text-center text-clip overflow-hidden w-full px-0.5 ${txtClassForHour}`}
                                >
                                  {t(tGan)}
                                </span>
                                <div
                                  className="text-[9px] sm:text-[11px] md:text-[13px] lg:text-[15px] font-black tracking-tighter sm:tracking-normal leading-tight whitespace-nowrap text-center text-clip overflow-hidden w-full px-0.5"
                                  style={{
                                    color:
                                      ELEMENT_COLORS[
                                        GAN_INFO[hGanStr]?.element
                                      ],
                                  }}
                                >
                                  {t(hGanStr)}
                                </div>
                                <div
                                  className="text-[9px] sm:text-[11px] md:text-[13px] lg:text-[15px] font-black tracking-tighter sm:tracking-normal leading-tight whitespace-nowrap text-center text-clip overflow-hidden w-full px-0.5 mt-0.5"
                                  style={{
                                    color:
                                      ELEMENT_COLORS[
                                        ZHI_INFO[hZhiStr]?.element
                                      ],
                                  }}
                                >
                                  {t(hZhiStr)}
                                </div>
                                <span
                                  className={`text-[6px] sm:text-[7px] font-black tracking-tight mt-0.5 whitespace-nowrap text-center text-clip overflow-hidden w-full px-0.5 ${txtClassForHour}`}
                                >
                                  {t(tZhi)}
                                </span>
                              </div>
                              <div
                                className={`text-[8px] sm:text-[9px] font-mono font-black mt-2 tabular-nums uppercase flex flex-col items-center ${isSelectedHour ? "text-teal-800" : "text-slate-400"}`}
                              >
                                {t(hZhiStr)}
                                <div className="text-[5px] opacity-60 lowercase font-bold">
                                  {hourObj.range}
                                </div>
                              </div>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  </div>
                </div>

                {/* Footer Sections */}
                <div className="grid grid-cols-4">
                  <div className="col-span-1 border-r border-gray-300">
                    <div className="grid grid-cols-2 border-b border-gray-300">
                      <div className="p-2 bg-blue-50 font-bold text-[9px] text-blue-800 border-r border-gray-300">
                        {t("bazi.thaiNguyen")}
                      </div>
                      <div className="p-2 text-xs font-bold text-center">
                        {t(thaiNguyen)}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 border-b border-gray-300">
                      <div className="p-2 bg-blue-50 font-bold text-[9px] text-blue-800 border-r border-gray-300">
                        {t("bazi.nienKhong")}
                      </div>
                      <div className="p-2 text-xs font-bold text-center">
                        {t(nienKhong)}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 border-b border-gray-300">
                      <div className="p-2 bg-blue-50 font-bold text-[9px] text-blue-800 border-r border-gray-300">
                        {t("bazi.nhatKhong")}
                      </div>
                      <div className="p-2 text-xs font-bold text-center">
                        {t(nhatKhong)}
                      </div>
                    </div>
                  </div>
                  <div className="col-span-3">
                    <div className="p-2 bg-blue-50 font-bold text-[10px] text-blue-800 border-b border-gray-300 text-center">
                      {t("bazi.thanSatNguyenCuc")}
                    </div>
                    <div className="grid grid-cols-4 h-full">
                      {pillars.map((p, i) => {
                        const key =
                          i === 0
                            ? "year"
                            : i === 1
                              ? "month"
                              : i === 2
                                ? "day"
                                : "hour";
                        return (
                          <div
                            key={i}
                            className="p-2 border-r border-gray-300 flex flex-col items-center gap-1"
                          >
                            <div className="text-[9px] text-gray-400 uppercase">
                              {t(
                                `bazi.${i === 0 ? "nienThan" : i === 1 ? "nguyetThan" : i === 2 ? "nhatThan" : "thoiThan"}`,
                              )}
                            </div>
                            <div className="flex flex-col gap-1">
                              {(commonShenSha[key] || []).map((s, idx) => (
                                <span
                                  key={idx}
                                  className="text-[10px] font-bold text-gray-700"
                                >
                                  {t(s)}
                                </span>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Five Elements Chart */}
                <FiveElementsChart
                  pillars={pillars}
                  dayMasterElement={GAN_INFO[dayGan]?.element || ""}
                  gender={gender}
                />
              </div>
            );
          };

          const lunar = lunarInfo?.lunar;

          return (
            <div className="flex-1 min-w-0">
              {renderChartContent()}

              {/* 2 MỤC LUẬN GIẢI BÁT TỰ TỨ TRỤ RIÊNG BIỆT: TỬ BÌNH & MANH PHÁI */}
              <BaziAiSection
                pillars={pillars}
                lunar={lunar}
                gender={gender}
                personName={date.name || tuTruForm.name}
                tuBinhChat={baziTuBinhChat}
                onClearTuBinhChat={() => {
                  setBaziTuBinhChat([]);
                  setBaziChat([]);
                }}
                isAnalyzingTuBinh={isAnalyzingTuBinh}
                tuBinhPhaseText={tuBinhPhaseText}
                manhPhaiChat={baziManhPhaiChat}
                onClearManhPhaiChat={() => {
                  setBaziManhPhaiChat([]);
                  setBaziChat([]);
                }}
                isAnalyzingManhPhai={isAnalyzingManhPhai}
                manhPhaiPhaseText={manhPhaiPhaseText}
                onAnalyze={(school, question, image) =>
                  analyzeBazi(
                    pillars,
                    lunar,
                    gender,
                    date.name,
                    question,
                    image,
                    school
                  )
                }
                onOpenLightbox={(img) => setAppLightboxImage(img)}
                t={t}
              />
            </div>
          );
        })()}
      </main>
      <main
        className={`${activeTab === "lichBatQuai" ? "flex" : "hidden"} flex-1 px-1 py-1.5 sm:p-3 flex-col lg:flex-row gap-2 sm:gap-3 max-w-7xl mx-auto w-full bg-[#FDFBF7] text-slate-900 overflow-y-auto pb-6 items-start`}
      >
        <React.Fragment>
            {/* Left Panel: Date Table */}
            <div className="w-full lg:w-[42%] xl:w-[40%] flex flex-col gap-2 shrink-0">
              <div className="bg-[#F2F2EB] border border-slate-200/80 rounded-xl shadow-xs overflow-hidden flex flex-col">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-50/50 to-[#FAFAFA] border-b border-blue-100/50 p-2 shrink-0 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-1 h-6 bg-gradient-to-b from-blue-400 to-blue-600 rounded-full shadow-xs"></div>
                    <div className="flex flex-col">
                      <h2 className="font-serif text-[14px] font-extrabold text-slate-800 uppercase tracking-wide leading-none mb-0.5">
                        Bát Tự
                      </h2>
                      <div>
                        {isBaguaAutoUpdate ? (
                          <button
                            onClick={() => setIsBaguaAutoUpdate(false)}
                            className="inline-flex items-center px-2 py-0.5 rounded-full text-[8px] font-black bg-emerald-50 text-emerald-600 border border-emerald-200 shadow-xs cursor-pointer hover:bg-emerald-100 transition-all uppercase tracking-wider"
                            title="Đang tự động cập nhật (Nhấn để dừng)"
                          >
                            <div className="w-1 h-1 rounded-full bg-emerald-500 mr-1 animate-bounce"></div>
                            Auto
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              setIsBaguaAutoUpdate(true);
                            }}
                            className="inline-flex items-center px-2 py-0.5 rounded-full text-[8px] font-black bg-slate-50 text-slate-400 border border-slate-200 shadow-xs cursor-pointer hover:bg-emerald-50 hover:text-emerald-500 hover:border-emerald-100 transition-all uppercase tracking-wider"
                            title="Đã dừng tự động (Nhấn để bật)"
                          >
                            <div className="w-1 h-1 rounded-full bg-slate-300 mr-1"></div>
                            Manual
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-0.5">
                    <div className="text-[10px] font-medium text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      Tổng Âm:{" "}
                      <span className="text-sm font-black text-blue-600 bg-blue-50 px-1.5 py-0.2 rounded border border-blue-100/50 shrink-0 shadow-xs">
                        {baguaLunarInfo?.sum || 0}
                      </span>
                    </div>
                    <div className="text-[10px] font-medium text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      Tổng Dương:{" "}
                      <span className="text-sm font-black text-rose-600 bg-rose-50 px-1.5 py-0.2 rounded border border-rose-100/50 shadow-xs h-fit">
                        {baguaLunarInfo?.solarSum || 0}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Table Content */}
                <div className="p-0 flex-1 w-full border border-amber-200/50 rounded-xl shadow-xs bg-[#faf9f5] overflow-hidden focus-mode-compact-bagua-table">
                  <table className="w-full text-left border-collapse table-fixed">
                    <thead>
                      <tr className="bg-gradient-to-b from-[#f2e9d8] to-[#eee2cb] border-b border-amber-200/60 shadow-xs">
                        <th className="py-1 px-1 font-black text-[10px] sm:text-[11px] uppercase tracking-wider text-[#4a1d12] text-center w-[8%] leading-none border-r border-amber-100/50">
                          Trụ
                        </th>
                        <th className="py-1 px-1 font-black text-[10px] sm:text-[11px] uppercase tracking-wider text-[#4a1d12] text-center w-[13%] leading-none border-r border-amber-100/50">
                          Dương
                        </th>
                        <th className="py-1 px-1 font-black text-[10px] sm:text-[11px] uppercase tracking-wider text-[#4a1d12] text-center w-[7%] leading-none border-r border-amber-100/50">
                          Âm
                        </th>
                        <th className="py-1 px-1 font-black text-[10px] sm:text-[11px] uppercase tracking-wider text-[#4a1d12] text-center w-[24%] leading-none border-r border-amber-100/50">
                          Can Chi
                        </th>
                        <th className="py-1 px-1 font-black text-[10px] sm:text-[11px] uppercase tracking-wider text-[#4a1d12] text-center w-[12%] leading-none border-r border-amber-100/50">
                          Hóa
                        </th>
                        <th className="py-1 px-1 font-black text-[10px] sm:text-[11px] uppercase tracking-wider text-[#4a1d12] text-center w-[12%] leading-none border-r border-amber-100/50">
                          Mệnh
                        </th>
                        <th className="py-1 px-1 font-black text-[10px] sm:text-[11px] uppercase tracking-wider text-[#4a1d12] text-center w-[12%] leading-none border-r border-amber-100/50">
                          Phi
                        </th>
                        <th className="py-1 px-1 font-black text-[10px] sm:text-[11px] uppercase tracking-wider text-[#4a1d12] text-center w-[12%] leading-none">
                          Sinh
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-amber-100/50 bg-white">
                      {["year", "month", "day", "hour"].map((type) => {
                        const label =
                          type === "year"
                            ? "Năm"
                            : type === "month"
                              ? "Tháng"
                              : type === "day"
                                ? "Ngày"
                                : "Giờ";
                        const lunarVal =
                          type === "year"
                            ? baguaLunarInfo?.lunarYear
                            : type === "month"
                              ? baguaLunarInfo?.lunarMonth
                              : type === "day"
                                ? baguaLunarInfo?.lunarDay
                                : baguaLunarInfo?.lunarHourIndex;
                        const name =
                          type === "year"
                            ? baguaLunarInfo?.lunarYearName
                            : type === "month"
                              ? baguaLunarInfo?.lunarMonthName
                              : type === "day"
                                ? baguaLunarInfo?.lunarDayName
                                : baguaLunarInfo?.lunarHourName;
                        const mang =
                          type === "year"
                            ? baguaLunarInfo?.yearMang
                            : type === "month"
                              ? baguaLunarInfo?.monthMang
                              : type === "day"
                                ? baguaLunarInfo?.dayMang
                                : baguaLunarInfo?.hourMang;
                        const phi =
                          type === "year"
                            ? baguaLunarInfo?.yearPhiCung
                            : type === "month"
                              ? baguaLunarInfo?.monthPhiCung
                              : type === "day"
                                ? baguaLunarInfo?.dayPhiCung
                                : baguaLunarInfo?.hourPhiCung;
                        const sinh =
                          type === "year"
                            ? baguaLunarInfo?.yearSinhCung
                            : type === "month"
                              ? baguaLunarInfo?.monthSinhCung
                              : type === "day"
                                ? baguaLunarInfo?.daySinhCung
                                : baguaLunarInfo?.hourSinhCung;

                        return (
                           <tr
                            key={type}
                            className="hover:bg-[#fffdf8] transition-colors group"
                          >
                            <td className="py-1 px-1 text-center font-bold text-[11px] sm:text-[12px] border-r border-amber-50">
                              {label}
                            </td>
                            <td className="py-1 px-1 border-r border-amber-50">
                              {type === "hour" ? (
                                <div className="flex items-center gap-0 w-full justify-center">
                                  <input
                                    type="number"
                                    name="hour"
                                    min="0"
                                    max="23"
                                    value={baguaDate.hour}
                                    onChange={handleBaguaInputChange}
                                    className="w-[45%] bg-[#fffdf8] border border-amber-200/50 rounded-l text-[#4a1d12] text-[11px] sm:text-[12px] py-0.5 text-center px-0 flex-shrink-0 shadow-inner focus:outline-none focus:ring-1 focus:ring-amber-400"
                                  />
                                  <span className="text-amber-400 text-[10px] mx-0.5 font-bold">
                                    :
                                  </span>
                                  <input
                                    type="number"
                                    name="minute"
                                    min="0"
                                    max="59"
                                    value={baguaDate.minute}
                                    onChange={handleBaguaInputChange}
                                    className="w-[45%] bg-[#fffdf8] border border-amber-200/50 rounded-r text-[#4a1d12] text-[11px] sm:text-[12px] py-0.5 text-center px-0 flex-shrink-0 shadow-inner focus:outline-none focus:ring-1 focus:ring-amber-400"
                                  />
                                </div>
                              ) : (
                                <input
                                  type="number"
                                  name={type}
                                  value={(baguaDate as any)[type]}
                                  onChange={handleBaguaInputChange}
                                  className="w-[90%] mx-auto block bg-[#fffdf8] border border-amber-200/50 rounded text-[#4a1d12] text-[11px] sm:text-[12px] py-0.5 text-center px-0 shadow-inner focus:outline-none focus:ring-1 focus:ring-amber-400"
                                />
                              )}
                            </td>
                            <td className="py-1 px-1 text-center text-[11px] sm:text-[12px] font-mono font-bold text-amber-900 tabular-nums border-r border-amber-50 bg-[#fffdf8]">
                              {lunarVal}
                            </td>
                            <td className="py-1 px-1 text-center bg-amber-50/20 shadow-inner border-r border-amber-100/30">
                              <div className="flex flex-col items-center justify-center text-[11px] sm:text-[12px] font-bold">
                                {renderColoredCanChi(name)}
                              </div>
                            </td>
                            <td className="py-1 px-1 text-center text-[10px] sm:text-[11px] text-blue-700 font-black tracking-wider border-r border-amber-50">
                              {type === "hour"
                                ? "Lộc"
                                : type === "day"
                                  ? "Quyền"
                                  : type === "month"
                                    ? "Khoa"
                                    : "Kỵ"}
                            </td>
                            <td className="py-1 px-1 text-center text-[10px] sm:text-[11px] font-bold text-[#4a1d12] leading-[1.1] truncate border-r border-amber-50 bg-[#fffcf5]">
                              {mang}
                            </td>
                            <td className="py-1 px-1 text-center text-[10px] sm:text-[11px] font-bold text-indigo-700 border-r border-amber-50">
                              {phi}
                            </td>
                            <td className="py-1 px-1 text-center text-[10px] sm:text-[11px] font-bold text-emerald-700 bg-[#f4fcf6]">
                              {sinh}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Right Panel: Trigram Result */}
            <div className="w-full lg:w-[58%] xl:w-[60%] bg-[#F5F2EB] border border-[#EBE5D9] rounded-xl shadow-xs flex flex-col mt-1 lg:mt-0 min-w-0 flex-1">
              <div className="py-2 px-2.5 sm:py-2.5 sm:px-3.5 flex items-center justify-start gap-2 border-b border-[#EBE5D9]/60">
                <div className="w-[5px] h-[18px] bg-orange-500 rounded-sm shrink-0"></div>
                <h2 className="font-serif text-[15px] sm:text-[17px] md:text-[18px] font-black text-slate-800 uppercase tracking-wider leading-none drop-shadow-xs">
                  Bản Quẻ Lập
                </h2>
              </div>

              <div className="p-1 sm:p-3 flex flex-col items-center">
                <div className="w-full flex flex-col gap-3">
                  {/* Four Pillars */}
                  <div className="flex flex-row-reverse justify-center gap-1.5 sm:gap-2.5 w-full mb-1">
                    {[
                      { label: "Năm", value: baguaLunarInfo?.lunarYearName },
                      { label: "Tháng", value: baguaLunarInfo?.lunarMonthName },
                      { label: "Ngày", value: baguaLunarInfo?.lunarDayName },
                      { label: "Giờ", value: baguaLunarInfo?.lunarHourName },
                    ].map((pillar, idx) => (
                      <div key={idx} className="flex flex-col items-center bg-white border border-amber-200/80 rounded-xl overflow-hidden shadow-xs flex-1 max-w-[125px] isolate relative">
                        {pillar.label === "Giờ" && <div className="absolute inset-0 bg-blue-50/40 -z-10"></div>}
                        <div className={`w-full py-1 flex items-center justify-center text-[9.5px] sm:text-[11px] font-bold uppercase tracking-wider text-center ${pillar.label === 'Giờ' ? 'bg-amber-100/70 text-amber-900 border-b border-amber-200/60' : 'bg-slate-50 text-slate-600 border-b border-slate-100'}`}>
                          {pillar.label}
                        </div>
                        <div className="py-1.5 px-1 sm:py-2 flex flex-col items-center justify-center w-full">
                          <div className="text-[12.5px] sm:text-[14.5px] md:text-[16px] font-black text-center font-serif leading-tight">
                            {renderColoredCanChi(pillar.value?.split(" ")[0] + " " + pillar.value?.split(" ")[1]) || <span className="text-slate-300">--</span>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 1. Lập Tiên Thiên - Âm Lịch */}
                  <div className="w-full flex flex-col items-center pt-1">
                    <div className="text-[10.5px] sm:text-[12px] md:text-[13px] font-black uppercase tracking-wider text-[#1565C0] mb-2 bg-[#E3F2FD] border border-[#BBDEFB] px-4 py-1 rounded-full shadow-xs text-center">
                      Quẻ Lập Tiên Thiên - Âm Lịch (Tổng {baguaLunarInfo?.sum})
                    </div>
                    <div className="flex flex-row gap-1.5 sm:gap-3 justify-center items-stretch w-full overflow-x-auto pb-1.5 px-0 sm:px-1">
                      <HexagramDisplay
                        upper={mainUpper}
                        lower={mainLower}
                        title="Quẻ Chính"
                        dayChi={baguaLunarInfo?.lunarDayName?.split(" ")[1]}
                        changingLine={baguaLunarInfo?.changingLine}
                        showStems={true}
                      />
                      <HexagramDisplay
                        upper={changedUpper}
                        lower={changedLower}
                        title="Quẻ Biến"
                        isChangedView={true}
                        palaceUpper={getPalaceInfo(mainUpper, mainLower).palace}
                        palaceLower={getPalaceInfo(mainUpper, mainLower).palace}
                        forcedPalaceElement={
                          getPalaceInfo(mainUpper, mainLower).palaceElement
                        }
                        withLucThuSpace={!!baguaLunarInfo?.lunarDayName}
                        showStems={true}
                      />
                    </div>
                  </div>

                  {/* 2. Biến Quẻ Theo Từng Trụ (Âm) */}
                  <div className="w-full mt-1.5 pt-3 border-t border-[#EBE5D9] flex flex-col items-center">
                    <div className="text-[9.5px] sm:text-[11px] md:text-[12px] font-black uppercase tracking-wider text-slate-500 mb-2 text-center px-2 leading-tight">
                      Biến Quẻ Theo Từng Trụ (Số dư chia 6 của năm, tháng, ngày, giờ, tổng âm)
                    </div>
                    <div className="flex flex-row gap-1.5 sm:gap-3 justify-center items-stretch w-full overflow-x-auto pb-1.5 px-0 sm:px-1">
                      <HexagramDisplay
                        upper={mainUpper}
                        lower={mainLower}
                        title="Quẻ Chính"
                        dayChi={baguaLunarInfo?.lunarDayName?.split(" ")[1]}
                        movingLines={
                          baguaLunarInfo?.pillarLines
                            ? new Set(baguaLunarInfo.pillarLines)
                            : undefined
                        }
                        showStems={true}
                      />
                      <HexagramDisplay
                        upper={secondChangedUpper}
                        lower={secondChangedLower}
                        title="Quẻ Biến"
                        isChangedView={true}
                        palaceUpper={getPalaceInfo(mainUpper, mainLower).palace}
                        palaceLower={getPalaceInfo(mainUpper, mainLower).palace}
                        forcedPalaceElement={
                          getPalaceInfo(mainUpper, mainLower).palaceElement
                        }
                        withLucThuSpace={!!baguaLunarInfo?.lunarDayName}
                        showStems={true}
                      />
                    </div>
                  </div>

                  {/* 3. Lập Tiên Thiên - Dương Lịch */}
                  <div className="w-full mt-1.5 pt-3 border-t border-[#EBE5D9] flex flex-col items-center">
                    <div className="text-[10.5px] sm:text-[12px] md:text-[13px] font-black uppercase tracking-wider text-[#C62828] mb-2 bg-[#FFEBEE] border border-[#FFCDD2] px-4 py-1 rounded-full shadow-xs text-center">
                      Quẻ Lập Tiên Thiên - Dương Lịch (Tổng {baguaLunarInfo?.solarSum})
                    </div>
                    <div className="flex flex-row gap-1.5 sm:gap-3 justify-center items-stretch w-full overflow-x-auto pb-1.5 px-0 sm:px-1">
                      <HexagramDisplay
                        upper={solarMainUpper}
                        lower={solarMainLower}
                        title="Quẻ Chính"
                        dayChi={baguaLunarInfo?.lunarDayName?.split(" ")[1]}
                        changingLine={solarChangingLine}
                        showStems={true}
                      />
                      <HexagramDisplay
                        upper={solarChangedUpper}
                        lower={solarChangedLower}
                        title="Quẻ Biến"
                        isChangedView={true}
                        palaceUpper={
                          getPalaceInfo(solarMainUpper, solarMainLower).palace
                        }
                        palaceLower={
                          getPalaceInfo(solarMainUpper, solarMainLower).palace
                        }
                        forcedPalaceElement={
                          getPalaceInfo(solarMainUpper, solarMainLower)
                            .palaceElement
                        }
                        withLucThuSpace={!!baguaLunarInfo?.lunarDayName}
                        showStems={true}
                      />
                    </div>
                  </div>

                  {/* 4. Biến Quẻ Theo Từng Trụ Tiên Thiên (Dương) */}
                  <div className="w-full mt-1.5 pt-3 border-t border-[#EBE5D9] flex flex-col items-center">
                    <div className="text-[9.5px] sm:text-[11px] md:text-[12px] font-black uppercase tracking-wider text-slate-500 mb-2 text-center px-2 leading-tight">
                      Biến Quẻ Theo Từng Trụ Tiên Thiên (Số dư chia 6 của năm, tháng, ngày, giờ, phút, tổng dương)
                    </div>
                    <div className="flex flex-row gap-1.5 sm:gap-3 md:gap-4 justify-center items-stretch w-full overflow-x-auto pb-1.5 px-0 sm:px-1">
                      <HexagramDisplay
                        upper={solarMainUpper}
                        lower={solarMainLower}
                        title="Quẻ Chính"
                        dayChi={baguaLunarInfo?.lunarDayName?.split(" ")[1]}
                        movingLines={
                          baguaLunarInfo?.solarPillarLines
                            ? new Set(baguaLunarInfo.solarPillarLines)
                            : undefined
                        }
                        showStems={true}
                      />
                      <HexagramDisplay
                        upper={solarSecondChangedUpper}
                        lower={solarSecondChangedLower}
                        title="Quẻ Biến"
                        isChangedView={true}
                        palaceUpper={
                          getPalaceInfo(solarMainUpper, solarMainLower).palace
                        }
                        palaceLower={
                          getPalaceInfo(solarMainUpper, solarMainLower).palace
                        }
                        forcedPalaceElement={
                          getPalaceInfo(solarMainUpper, solarMainLower)
                            .palaceElement
                        }
                        withLucThuSpace={!!baguaLunarInfo?.lunarDayName}
                        showStems={true}
                      />
                    </div>
                  </div>

                  {/* Auto Analysis Block */}
                  {(isAutoAnalyzing || autoLichAnalysis) && (
                    <div className="w-full mt-4 p-4 border border-blue-100 bg-blue-50/50 rounded-xl">
                      <div className="flex items-center justify-between mb-2">
                        <div className="text-[10px] font-bold uppercase flex items-center gap-2 text-blue-800">
                          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></div>
                          Giờ Hiện Tại
                        </div>
                        <button
                          onClick={() => setAutoLichAnalysis("")}
                          disabled={isAutoAnalyzing}
                        >
                          <RefreshCw
                            className={`w-3 h-3 ${isAutoAnalyzing ? "animate-spin" : ""}`}
                          />
                        </button>
                      </div>
                      <div className="text-sm markdown-body">
                        <Markdown>
                          {autoLichAnalysis || "Đang phân tích..."}
                        </Markdown>
                      </div>
                    </div>
                  )}

                  {/* AI Analysis Section */}
                  <div className="mt-4 border border-amber-200 rounded-xl overflow-hidden bg-white shadow-sm">
                    <div className="p-4 bg-amber-50/50 border-b border-amber-100 flex flex-col gap-3">
                      <div className="flex justify-between items-center">
                        <h3 className="font-bold text-amber-900 text-sm flex items-center gap-2">
                          <Zap className="w-4 h-4" /> AI Luận Quẻ
                        </h3>
                        <div className="flex items-center gap-2">
                          {lichAiAnalysis && (
                            <button
                              onClick={() => {
                                setLichAiAnalysis("");
                                setLichQuestion("");
                              }}
                              disabled={isAnalyzingLich}
                              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-bold transition-all flex items-center gap-1 active:scale-95 border border-slate-200/50"
                            >
                              <RefreshCw size={12} className={isAnalyzingLich ? "animate-spin" : ""} /> Reset
                            </button>
                          )}
                          <button
                            onClick={() =>
                              analyzeLich(
                                baguaLunarInfo,
                                lichQuestion,
                                HEXAGRAM_NAMES[`${changedUpper},${changedLower}`],
                                HEXAGRAM_NAMES[
                                  `${secondChangedUpper},${secondChangedLower}`
                                ],
                              )
                            }
                            disabled={isAnalyzingLich}
                            className="px-4 py-1.5 bg-amber-600 text-white rounded-lg text-xs font-bold disabled:bg-slate-300"
                          >
                            {isAnalyzingLich ? "Đang luận..." : "Luận Quẻ"}
                          </button>
                        </div>
                      </div>
                      <textarea
                        className="w-full p-2 border border-amber-200 rounded-lg text-xs min-h-[60px] resize-none"
                        placeholder="Hỏi AI về quẻ này..."
                        value={lichQuestion}
                        onChange={(e) => setLichQuestion(e.target.value)}
                      />
                    </div>
                    <div className="p-4 min-h-[60px]">
                      {lichAiAnalysis ? (
                        <div className="markdown-body text-xs">
                          <CopyableMarkdown content={lichAiAnalysis} />
                        </div>
                      ) : (
                        <p className="text-slate-400 text-[10px] italic">
                          Chưa có kết quả luận
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </React.Fragment>
        
      </main>

      <main
        className={`${activeTab === "gieoQue" ? "flex" : "hidden"} flex-1 p-2 sm:p-3 flex-col md:flex-row items-stretch justify-start max-w-6xl mx-auto w-full gap-3 text-slate-900 my-1 pb-6 overflow-y-auto relative z-0`}
      >
        <React.Fragment>
            <div className="w-full md:w-[190px] lg:w-[210px] bg-white rounded-xl md:rounded-2xl p-2.5 md:p-3 shadow-md shadow-slate-200/50 border border-slate-100 flex flex-row md:flex-col gap-1.5 md:gap-2 flex-shrink-0 min-h-fit md:h-fit md:sticky md:top-2 overflow-x-auto scrollbar-hide z-20">
              <div className="hidden md:flex items-center gap-2 border-b border-slate-100 pb-2 mb-1">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-inner">
                  <Menu className="w-3.5 h-3.5 text-white" />
                </div>
                <h3 className="font-bold text-slate-800 uppercase tracking-wider text-xs">
                  Danh Mục
                </h3>
              </div>

              <button
                onClick={() => {
                  setGieoQueMode("thuCong");
                  setManualLines([true, true, true, true, true, true]);
                  setManualMovingLines(new Set());
                  setManualIsCast(false);
                  setGieoQueAnalysis("");
                  setGieoQueQuestion("");
                }}
                className={`flex-shrink-0 flex items-center justify-center md:justify-start gap-1.5 md:gap-2 px-2.5 py-1.5 md:px-3 md:py-2 rounded-lg md:rounded-xl font-bold text-xs md:text-sm transition-all group ${gieoQueMode === "thuCong" ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-sm shadow-amber-500/20 md:translate-x-0.5" : "bg-slate-50 text-slate-600 hover:bg-amber-50 hover:text-amber-700 md:hover:translate-x-0.5"}`}
              >
                <div
                  className={`hidden md:flex w-6 h-6 rounded-lg items-center justify-center transition-colors ${gieoQueMode === "thuCong" ? "bg-white/20" : "bg-white shadow-xs group-hover:bg-amber-100"}`}
                >
                  <Hand
                    className={`w-3.5 h-3.5 ${gieoQueMode === "thuCong" ? "text-white" : "text-slate-400 group-hover:text-amber-600"}`}
                  />
                </div>
                <Hand
                  className={`w-3.5 h-3.5 md:hidden ${gieoQueMode === "thuCong" ? "text-white" : "text-slate-500"}`}
                />
                Thủ Công
              </button>
              <button
                onClick={() => {
                  setGieoQueMode("linhUng");
                  setLinhUngLines([]);
                  setLinhUngDateInfo(null);
                  setLinhUngShowMain(false);
                  setLinhUngShowChanged(false);
                  setGieoQueAnalysis("");
                  setGieoQueQuestion("");
                }}
                className={`flex-shrink-0 flex items-center justify-center md:justify-start gap-1.5 md:gap-2 px-2.5 py-1.5 md:px-3 md:py-2 rounded-lg md:rounded-xl font-bold text-xs md:text-sm transition-all group ${gieoQueMode === "linhUng" ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-sm shadow-amber-500/20 md:translate-x-0.5" : "bg-slate-50 text-slate-600 hover:bg-amber-50 hover:text-amber-700 md:hover:translate-x-0.5"}`}
              >
                <div
                  className={`hidden md:flex w-6 h-6 rounded-lg items-center justify-center transition-colors ${gieoQueMode === "linhUng" ? "bg-white/20" : "bg-white shadow-xs group-hover:bg-amber-100"}`}
                >
                  <Sparkles
                    className={`w-3.5 h-3.5 ${gieoQueMode === "linhUng" ? "text-white" : "text-slate-400 group-hover:text-amber-600"}`}
                  />
                </div>
                <Sparkles
                  className={`w-3.5 h-3.5 md:hidden ${gieoQueMode === "linhUng" ? "text-white" : "text-slate-500"}`}
                />
                Linh Ứng
              </button>
              <button
                onClick={() => {
                  setGieoQueMode("yNghia");
                  setSelectedLookupHex(null);
                  setGieoQueAnalysis("");
                  setGieoQueQuestion("");
                }}
                className={`flex-shrink-0 flex items-center justify-center md:justify-start gap-1.5 md:gap-2 px-2.5 py-1.5 md:px-3 md:py-2 rounded-lg md:rounded-xl font-bold text-xs md:text-sm transition-all group ${gieoQueMode === "yNghia" ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-sm shadow-amber-500/20 md:translate-x-0.5" : "bg-slate-50 text-slate-600 hover:bg-amber-50 hover:text-amber-700 md:hover:translate-x-0.5"}`}
              >
                <div
                  className={`hidden md:flex w-6 h-6 rounded-lg items-center justify-center transition-colors ${gieoQueMode === "yNghia" ? "bg-white/20" : "bg-white shadow-xs group-hover:bg-amber-100"}`}
                >
                  <Book
                    className={`w-3.5 h-3.5 ${gieoQueMode === "yNghia" ? "text-white" : "text-slate-400 group-hover:text-amber-600"}`}
                  />
                </div>
                <Book
                  className={`w-3.5 h-3.5 md:hidden ${gieoQueMode === "yNghia" ? "text-white" : "text-slate-500"}`}
                />
                Ý Nghĩa Quẻ
              </button>
            </div>

            <div className="flex-1 w-full bg-white p-3 sm:p-5 md:p-6 rounded-xl md:rounded-2xl shadow-md shadow-slate-200/40 border border-slate-100 flex flex-col items-center justify-start min-h-0">
              {gieoQueMode === "thuCong" && (
                <>
                  <h2 className="text-base md:text-lg font-black text-slate-800 uppercase tracking-widest mb-1">
                    Gieo Quẻ Thủ Công
                  </h2>
                  <p className="text-xs text-slate-500 mb-4 text-center max-w-lg leading-relaxed">
                    Nhấp vào thanh hào để đổi Âm/Dương. Nhấp vào nút "Động" bên
                    cạnh để đánh dấu hào động (thành màu đỏ). Sau khi hoàn tất,
                    bấm "Lập Quẻ".
                  </p>

                  <div className="w-full mx-auto flex flex-col items-center">
                    {!manualIsCast && (
                      <div className="flex flex-col gap-2 w-full max-w-[280px] items-center justify-center min-h-[300px] bg-slate-50/50 rounded-xl p-4 sm:p-6 border border-slate-200">
                        {[5, 4, 3, 2, 1, 0].map((idx) => {
                          const lineNum = idx + 1;
                          const isYang = manualLines[idx];
                          const isMoving = manualMovingLines.has(lineNum);
                          return (
                            <div
                              key={lineNum}
                              className="flex items-center gap-3 w-full group"
                            >
                              <span className="text-xs font-bold text-slate-500 w-12 text-right uppercase tracking-widest">
                                Hào {lineNum}
                              </span>

                              <div
                                className="flex-1 h-2.5 md:h-3 flex items-center justify-center cursor-pointer transition-transform group-hover:scale-[1.02]"
                                onClick={() => {
                                  setManualLines((prev) => {
                                    const n = [...prev];
                                    n[idx] = !n[idx];
                                    return n;
                                  });
                                }}
                              >
                                {isYang ? (
                                  <div
                                    className={`h-full w-full shadow-sm transition-colors ${isMoving ? "bg-red-500" : "bg-slate-800"}`}
                                  ></div>
                                ) : (
                                  <div className="h-full w-full flex justify-between">
                                    <div
                                      className={`h-full w-[45%] shadow-sm transition-colors ${isMoving ? "bg-red-500" : "bg-slate-800"}`}
                                    ></div>
                                    <div
                                      className={`h-full w-[45%] shadow-sm transition-colors ${isMoving ? "bg-red-500" : "bg-slate-800"}`}
                                    ></div>
                                  </div>
                                )}
                              </div>

                              <button
                                onClick={() => {
                                  setManualMovingLines((prev) => {
                                    const n = new Set(prev);
                                    if (n.has(lineNum)) n.delete(lineNum);
                                    else n.add(lineNum);
                                    return n;
                                  });
                                }}
                                className={`w-14 h-6 rounded-md text-[10px] font-bold uppercase transition-colors shadow-sm cursor-pointer ${isMoving ? "bg-red-500 text-white" : "bg-slate-200 text-slate-500 hover:bg-slate-300"}`}
                              >
                                {isMoving ? "Động" : "Tĩnh"}
                              </button>
                            </div>
                          );
                        })}

                        <div className="flex gap-3 w-full mt-6">
                          <button
                            onClick={() => setManualIsCast(true)}
                            className="flex-1 py-3 bg-amber-600 text-white font-black uppercase text-sm rounded-xl shadow-lg hover:bg-amber-700 transition-all cursor-pointer"
                          >
                            Lập Quẻ
                          </button>
                          <button
                            onClick={() => {
                              setManualLines([
                                true,
                                true,
                                true,
                                true,
                                true,
                                true,
                              ]);
                              setManualMovingLines(new Set());
                            }}
                            className="px-4 py-3 bg-slate-200 text-slate-600 font-bold uppercase text-xs rounded-xl shadow-sm hover:bg-slate-300 transition-all cursor-pointer"
                          >
                            Làm Mới
                          </button>
                        </div>
                      </div>
                    )}

                    {manualIsCast &&
                      (() => {
                        const mainBinary = manualLines.map((v) => (v ? 1 : 0));
                        const currentMoving = manualMovingLines;
                        const changedBinary = manualLines.map((v, idx) => {
                          const isMoving = currentMoving.has(idx + 1);
                          if (isMoving) return v ? 0 : 1;
                          return v ? 1 : 0;
                        });

                        const qMainLower = getTrigramFromBinary(
                          mainBinary.slice(0, 3),
                        );
                        const qMainUpper = getTrigramFromBinary(
                          mainBinary.slice(3, 6),
                        );
                        const qChangedLower = getTrigramFromBinary(
                          changedBinary.slice(0, 3),
                        );
                        const qChangedUpper = getTrigramFromBinary(
                          changedBinary.slice(3, 6),
                        );

                        const mainPalaceInfo = getPalaceInfo(
                          qMainUpper,
                          qMainLower,
                        );

                        return (
                          <div className="flex flex-col w-full">
                            <div className="flex w-full justify-start mb-4">
                              <button
                                onClick={() => {
                                  setManualIsCast(false);
                                  setManualToggledLines(new Set());
                                }}
                                className="px-4 py-2 bg-slate-100 text-slate-600 font-bold text-xs rounded-full hover:bg-slate-200 transition-all flex items-center gap-2 cursor-pointer shadow-xs"
                              >
                                ← Biên tập lại quẻ
                              </button>
                            </div>

                            <div className="flex flex-col xl:flex-row gap-5 xl:gap-6 w-full items-start justify-center">
                              {/* Left Column: Date Inputs & Hexagrams */}
                              <div className="w-full xl:w-[480px] 2xl:w-[520px] shrink-0 flex flex-col items-center">
                                {/* Date Inputs & Can Chi Info */}
                                <div className="w-full bg-white border border-slate-200 rounded-2xl shadow-sm mb-4 overflow-hidden">
                                  <div className="bg-slate-50 border-b border-slate-100 px-4 py-2.5 flex items-center justify-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                                    <h3 className="text-xs font-bold uppercase tracking-widest text-slate-700">
                                      Thời Điểm Lập Quẻ
                                    </h3>
                                    <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                                  </div>
                                  <div className="p-3 sm:p-4">
                                    <div className="grid grid-cols-4 gap-2 sm:gap-3 w-full">
                                      {/* Giờ */}
                                      <div className="flex flex-col gap-1.5">
                                        <label className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase text-center w-full tracking-widest">
                                          Giờ
                                        </label>
                                        <input
                                          type="number"
                                          name="hour"
                                          value={manualCastDate.hour}
                                          onChange={handleManualDateChange}
                                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-1 py-1.5 sm:py-2 text-xs sm:text-sm text-center font-mono font-bold text-slate-700 hover:border-amber-300 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-all shadow-inner"
                                        />
                                        {manualCastLunarInfo ? (
                                          <div className="bg-amber-50/80 text-amber-800 text-[10px] sm:text-xs font-bold text-center py-1.5 px-1 rounded-xl border border-amber-200/50 min-h-[32px] flex items-center justify-center">
                                            {manualCastLunarInfo.lunarHourName}
                                          </div>
                                        ) : (
                                          <div className="h-[32px]"></div>
                                        )}
                                      </div>
                                      {/* Ngày */}
                                      <div className="flex flex-col gap-1.5">
                                        <label className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase text-center w-full tracking-widest">
                                          Ngày
                                        </label>
                                        <input
                                          type="number"
                                          name="day"
                                          value={manualCastDate.day}
                                          onChange={handleManualDateChange}
                                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-1 py-1.5 sm:py-2 text-xs sm:text-sm text-center font-mono font-bold text-slate-700 hover:border-amber-300 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-all shadow-inner"
                                        />
                                        {manualCastLunarInfo ? (
                                          <div className="bg-amber-50/80 text-amber-800 text-[10px] sm:text-xs font-bold text-center py-1.5 px-1 rounded-xl border border-amber-200/50 min-h-[32px] flex items-center justify-center">
                                            {manualCastLunarInfo.lunarDayName}
                                          </div>
                                        ) : (
                                          <div className="h-[32px]"></div>
                                        )}
                                      </div>
                                      {/* Tháng */}
                                      <div className="flex flex-col gap-1.5">
                                        <label className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase text-center w-full tracking-widest">
                                          Tháng
                                        </label>
                                        <input
                                          type="number"
                                          name="month"
                                          value={manualCastDate.month}
                                          onChange={handleManualDateChange}
                                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-1 py-1.5 sm:py-2 text-xs sm:text-sm text-center font-mono font-bold text-slate-700 hover:border-amber-300 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-all shadow-inner"
                                        />
                                        {manualCastLunarInfo ? (
                                          <div className="bg-amber-50/80 text-amber-800 text-[10px] sm:text-xs font-bold text-center py-1.5 px-1 rounded-xl border border-amber-200/50 min-h-[32px] flex items-center justify-center">
                                            {manualCastLunarInfo.lunarMonthName}
                                          </div>
                                        ) : (
                                          <div className="h-[32px]"></div>
                                        )}
                                      </div>
                                      {/* Năm */}
                                      <div className="flex flex-col gap-1.5">
                                        <label className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase text-center w-full tracking-widest">
                                          Năm
                                        </label>
                                        <input
                                          type="number"
                                          name="year"
                                          value={manualCastDate.year}
                                          onChange={handleManualDateChange}
                                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-1 py-1.5 sm:py-2 text-xs sm:text-sm text-center font-mono font-bold text-slate-700 hover:border-amber-300 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-all shadow-inner"
                                        />
                                        {manualCastLunarInfo ? (
                                          <div className="bg-amber-50/80 text-amber-800 text-[10px] sm:text-xs font-bold text-center py-1.5 px-1 rounded-xl border border-amber-200/50 min-h-[32px] flex items-center justify-center">
                                            {manualCastLunarInfo.lunarYearName}
                                          </div>
                                        ) : (
                                          <div className="h-[32px]"></div>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                <div className="flex flex-row justify-center items-stretch gap-2 sm:gap-4 w-full mb-4 overflow-x-auto pb-2 custom-scrollbar">
                                  <HexagramDisplay
                                    upper={qMainUpper}
                                    lower={qMainLower}
                                    title="Quẻ Chính"
                                    movingLines={currentMoving}
                                    interactive={true}
                                    onLineClick={(lineNum) => {
                                      setManualMovingLines((prev) => {
                                        const n = new Set(prev);
                                        if (n.has(lineNum)) n.delete(lineNum);
                                        else n.add(lineNum);
                                        return n;
                                      });
                                    }}
                                    dayChi={
                                      manualCastLunarInfo?.lunarDayName?.split(
                                        " ",
                                      )[1]
                                    }
                                    showStems={true}
                                    narrowWidth={false}
                                  />
                                  {currentMoving.size > 0 && (
                                    <HexagramDisplay
                                      upper={qChangedUpper}
                                      lower={qChangedLower}
                                      title="Quẻ Biến/Hỗ"
                                      movingLines={currentMoving}
                                      forcedPalaceElement={
                                        mainPalaceInfo.palaceElement
                                      }
                                      withLucThuSpace={!!manualCastLunarInfo}
                                      showStems={true}
                                      narrowWidth={false}
                                      isChangedView={true}
                                    />
                                  )}
                                </div>
                              </div>

                              {/* Right Column: AI Luận Giải */}
                              <div className="w-full xl:flex-1 flex flex-col min-w-0">
                                <div className="w-full bg-[#1e293b] rounded-2xl shadow-xl overflow-hidden">
                                  <div className="p-3.5 sm:p-5">
                                    <div className="flex justify-between items-center mb-3">
                                      <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 bg-gradient-to-tr from-amber-400 to-orange-500 rounded-lg flex items-center justify-center shadow-sm">
                                          ✨
                                        </div>
                                        <h3 className="font-bold text-white uppercase tracking-tight text-sm">
                                          AI Luận Giải Gieo Quẻ
                                        </h3>
                                      </div>
                                    </div>
                                    <div className="flex flex-col gap-2.5 w-full bg-slate-900/80 backdrop-blur-md p-3 sm:p-4 rounded-xl border border-slate-700 shadow-lg">
                                      <div className="relative w-full">
                                        <textarea
                                          rows={3}
                                          placeholder="Nhập điều bạn đang mong cầu hỏi quẻ (có thể nhập nhiều câu, câu hỏi dài)..."
                                          className="w-full px-4 py-3 rounded-lg text-sm md:text-base bg-slate-800 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 border border-slate-700 leading-relaxed resize-y min-h-[90px] max-h-[220px]"
                                          value={gieoQueQuestion + (interimGieoQueQuestion ? (gieoQueQuestion ? " " : "") + interimGieoQueQuestion : "")}
                                          onChange={(e) =>
                                            setGieoQueQuestion(e.target.value)
                                          }
                                        />
                                        {(gieoQueQuestion || interimGieoQueQuestion) && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setGieoQueQuestion("");
                                              setInterimGieoQueQuestion("");
                                            }}
                                            className="absolute top-2.5 right-2.5 text-slate-400 hover:text-white bg-slate-700/60 hover:bg-slate-700 px-2 py-0.5 rounded-md text-xs transition-colors cursor-pointer"
                                            title="Xóa câu hỏi"
                                          >
                                            Xóa
                                          </button>
                                        )}
                                      </div>
                                      <div className="flex items-center justify-between gap-2 w-full flex-wrap sm:flex-nowrap">
                                        <span className="text-[11px] text-slate-400">
                                          {gieoQueQuestion.length > 0
                                            ? `${gieoQueQuestion.length} ký tự`
                                            : "Gõ hoặc bấm micro để nói câu hỏi chi tiết"}
                                        </span>
                                        <div className="flex items-center gap-2 ml-auto">
                                          <VoiceInput
                                            onResult={(text, isFinal) => {
                                              if (isFinal) {
                                                setGieoQueQuestion((prev) => prev + (prev ? " " : "") + text);
                                                setInterimGieoQueQuestion("");
                                              } else {
                                                setInterimGieoQueQuestion(text);
                                              }
                                            }}
                                            className="p-2.5 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 transition-colors border border-slate-700 shadow-sm"
                                            iconSize={18}
                                          />
                                          <button
                                            onClick={() => {
                                              analyzeGieoQue(
                                                qMainUpper,
                                                qMainLower,
                                                qChangedUpper,
                                                qChangedLower,
                                                currentMoving,
                                                gieoQueQuestion,
                                                manualCastLunarInfo
                                              );
                                            }}
                                            disabled={isAnalyzingGieoQue}
                                            className={`px-5 py-2.5 whitespace-nowrap rounded-lg font-bold text-xs transition-all shadow-sm cursor-pointer ${
                                              isAnalyzingGieoQue
                                                ? "bg-amber-600 text-white animate-pulse cursor-wait shadow-amber-500/30"
                                                : "bg-amber-600 text-white hover:bg-amber-700 active:scale-95 hover:shadow-md"
                                            }`}
                                          >
                                            {isAnalyzingGieoQue
                                              ? "Đang luận đoán..."
                                              : "HỎI ĐẠI SƯ"}
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                  {gieoQueAnalysis && (
                                    <div className="w-full bg-[#f8fafc] p-4 sm:p-6 text-sm leading-relaxed text-slate-700 border-t border-slate-200">
                                      <div className="flex items-center justify-between border-b border-slate-200 pb-2.5 mb-3.5">
                                        <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 uppercase tracking-wider">
                                          <span>Luận giải của Đại sư</span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                          <button
                                            onClick={() => speakGieoQueResult(gieoQueAnalysis)}
                                            className={`p-2 rounded-lg border transition-all shadow-sm cursor-pointer ${
                                              speakingGieoQue
                                                ? "bg-rose-50 text-rose-600 border-rose-250 animate-pulse"
                                                : "bg-white text-slate-700 hover:text-slate-900 border-slate-200"
                                            }`}
                                            title={speakingGieoQue ? "Dừng đọc" : "Đọc luận giải"}
                                          >
                                            {speakingGieoQue ? (
                                              <Square className="w-3.5 h-3.5 fill-current" />
                                            ) : (
                                              <Volume2 className="w-3.5 h-3.5" />
                                            )}
                                          </button>
                                          <button
                                            onClick={() => {
                                              setGieoQueAnalysis("");
                                              setGieoQueQuestion("");
                                              setInterimGieoQueQuestion("");
                                            }}
                                            className="p-2 rounded-lg border bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-900 border-slate-200 transition-all shadow-sm flex items-center justify-center cursor-pointer"
                                            title="Xóa luận giải"
                                          >
                                            <RefreshCw className="w-3.5 h-3.5" />
                                          </button>
                                        </div>
                                      </div>
                                      <div className="markdown-body text-xs sm:text-sm bg-transparent text-justify select-text w-full">
                                        <Markdown remarkPlugins={[remarkGfm]}>
                                          {gieoQueAnalysis}
                                        </Markdown>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                  </div>
                </>
              )}

              {gieoQueMode === "linhUng" && (
                <div className="flex flex-col items-center w-full">
                  <h2 className="text-base md:text-lg font-black text-slate-800 uppercase tracking-widest mb-1">
                    Gieo Quẻ Linh Ứng
                  </h2>
                  <p className="text-xs text-slate-500 mb-3 text-center max-w-lg leading-relaxed">
                    Chỉ cần giữ tâm thanh tịnh, niệm câu hỏi trong đầu và bấm
                    nút một lần duy nhất. Đất trời sẽ cộng hưởng để lập ngay cho
                    bạn một Lục Hào Phệ khuyết thông qua trường năng lượng.
                  </p>

                  {linhUngLines.length === 0 ? (
                    <button
                      onClick={() => {
                        const lines = [];
                        for (let i = 0; i < 6; i++) {
                          const heads = [
                            Math.random() > 0.5,
                            Math.random() > 0.5,
                            Math.random() > 0.5,
                          ].filter((c) => c).length;
                          if (heads === 0) lines.push(9);
                          else if (heads === 1) lines.push(8);
                          else if (heads === 2) lines.push(7);
                          else lines.push(6);
                        }
                        setLinhUngLines(lines);

                        // Lấy ngày giờ hiện tại
                        const now = new Date();
                        const solarDate = Solar.fromYmdHms(
                            now.getFullYear(),
                            now.getMonth() + 1,
                            now.getDate(),
                            now.getHours() || 0,
                            0,
                            0,
                          );
                        const info = calculateLunarInfo(
                          solarDate.getYear(),
                          solarDate.getMonth(),
                          solarDate.getDay(),
                          now.getHours(),
                          0,
                          "male",
                        );
                        setLinhUngDateInfo(info);
                        setLinhUngShowMain(true);
                        setLinhUngShowChanged(true);
                        setLinhUngToggledLines(new Set());
                      }}
                      className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-amber-700 text-white font-black rounded-full shadow-lg hover:scale-105 active:scale-95 transition-transform text-xs sm:text-sm mb-4 uppercase tracking-wider cursor-pointer"
                    >
                      Thành Tâm Gieo Quẻ
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setLinhUngLines([]);
                        setLinhUngDateInfo(null);
                        setLinhUngShowMain(false);
                        setLinhUngShowChanged(false);
                        setGieoQueAnalysis("");
                        setGieoQueQuestion("");
                        setLinhUngToggledLines(new Set());
                      }}
                      className="px-5 py-1.5 bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm rounded-full hover:bg-slate-300 transition-all mb-3 shadow-xs cursor-pointer"
                    >
                      Xin Quẻ Mới
                    </button>
                  )}

                  <div className="w-full mx-auto flex flex-col items-center">
                    {linhUngLines.length === 6 &&
                      (() => {
                        const mainBinary = linhUngLines.map((v) =>
                          v === 9 || v === 7 ? 1 : 0,
                        );
                        const movingSet = new Set<number>();
                        linhUngLines.forEach((v, idx) => {
                          if (v === 6 || v === 9) movingSet.add(idx + 1);
                        });

                        const currentMoving = movingSet;

                        const changedBinary = mainBinary.map((v, idx) => {
                          const isMoving = currentMoving.has(idx + 1);
                          if (isMoving) return v ? 0 : 1;
                          return v;
                        });

                        const qMainLower = getTrigramFromBinary(
                          mainBinary.slice(0, 3),
                        );
                        const qMainUpper = getTrigramFromBinary(
                          mainBinary.slice(3, 6),
                        );
                        const qChangedLower = getTrigramFromBinary(
                          changedBinary.slice(0, 3),
                        );
                        const qChangedUpper = getTrigramFromBinary(
                          changedBinary.slice(3, 6),
                        );

                        const mainPalaceInfo = getPalaceInfo(
                          qMainUpper,
                          qMainLower,
                        );

                        return (
                          <div className="flex flex-col xl:flex-row gap-5 xl:gap-6 w-full items-start justify-center">
                            {/* Left Column: Thời Điểm & Hexagram Displays */}
                            <div className="w-full xl:w-[480px] 2xl:w-[520px] shrink-0 flex flex-col items-center">
                              {/* Date Info Block - ReadOnly */}
                              {linhUngDateInfo && (
                                <div className="w-full bg-white border border-slate-200 rounded-xl shadow-xs mb-3.5 overflow-hidden">
                                  <div className="bg-slate-50 border-b border-slate-100 px-3 py-1.5 flex items-center justify-center gap-1.5">
                                    <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                                    <h3 className="text-[11px] font-bold uppercase tracking-widest text-slate-700">
                                      Thời Điểm Linh Ứng
                                    </h3>
                                    <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                                  </div>
                                  <div className="p-2 sm:p-3">
                                    <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5 w-full">
                                      <div className="flex flex-col gap-1">
                                        <span className="text-[9px] font-bold text-slate-400 uppercase text-center w-full tracking-wider">
                                          Giờ
                                        </span>
                                        <div className="bg-amber-50/80 text-amber-800 text-[11px] sm:text-xs font-bold text-center py-1 sm:py-1.5 px-1 rounded-lg border border-amber-200/50 flex flex-col items-center justify-center shadow-inner">
                                          {linhUngDateInfo.lunarHourName}
                                        </div>
                                      </div>
                                      <div className="flex flex-col gap-1">
                                        <span className="text-[9px] font-bold text-slate-400 uppercase text-center w-full tracking-wider">
                                          Ngày
                                        </span>
                                        <div className="bg-amber-50/80 text-amber-800 text-[11px] sm:text-xs font-bold text-center py-1 sm:py-1.5 px-1 rounded-lg border border-amber-200/50 flex flex-col items-center justify-center shadow-inner">
                                          {linhUngDateInfo.lunarDayName}
                                        </div>
                                      </div>
                                      <div className="flex flex-col gap-1">
                                        <span className="text-[9px] font-bold text-slate-400 uppercase text-center w-full tracking-wider">
                                          Tháng
                                        </span>
                                        <div className="bg-amber-50/80 text-amber-800 text-[11px] sm:text-xs font-bold text-center py-1 sm:py-1.5 px-1 rounded-lg border border-amber-200/50 flex flex-col items-center justify-center shadow-inner">
                                          {linhUngDateInfo.lunarMonthName}
                                        </div>
                                      </div>
                                      <div className="flex flex-col gap-1">
                                        <span className="text-[9px] font-bold text-slate-400 uppercase text-center w-full tracking-wider">
                                          Năm
                                        </span>
                                        <div className="bg-amber-50/80 text-amber-800 text-[11px] sm:text-xs font-bold text-center py-1 sm:py-1.5 px-1 rounded-lg border border-amber-200/50 flex flex-col items-center justify-center shadow-inner">
                                          {linhUngDateInfo.lunarYearName}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              )}

                              <div className="flex flex-row justify-center items-stretch gap-1.5 sm:gap-3 w-full mb-4 overflow-x-auto pb-1">
                                {linhUngShowMain ? (
                                  <HexagramDisplay
                                    upper={qMainUpper}
                                    lower={qMainLower}
                                    title="Quẻ Chính"
                                    movingLines={currentMoving}
                                    interactive={true}
                                    onLineClick={(lineNum) => {
                                      const idx = lineNum - 1;
                                      setLinhUngLines((prev) => {
                                        const n = [...prev];
                                        const val = n[idx];
                                        if (val === 6) n[idx] = 8;
                                        else if (val === 8) n[idx] = 6;
                                        else if (val === 7) n[idx] = 9;
                                        else if (val === 9) n[idx] = 7;
                                        return n;
                                      });
                                    }}
                                    dayChi={
                                      linhUngDateInfo?.lunarDayName?.split(" ")[1]
                                    }
                                    showStems={true}
                                    narrowWidth={false}
                                  />
                                ) : (
                                  <div
                                    onClick={() => setLinhUngShowMain(true)}
                                    className="flex flex-col mt-1 min-h-[150px] sm:min-h-[200px] flex-grow flex-shrink basis-0 min-w-[155px] sm:max-w-[200px] md:max-w-[240px] lg:max-w-[280px] rounded-xl bg-gradient-to-br from-amber-50 to-amber-100 border-2 border-dashed border-amber-300 flex items-center justify-center cursor-pointer hover:border-amber-500 hover:shadow-lg transition-all h-full"
                                  >
                                    <span className="text-amber-700 font-bold uppercase tracking-widest text-xs sm:text-sm text-center px-2">
                                      Lật Quẻ
                                      <br />
                                      Chính
                                    </span>
                                  </div>
                                )}

                                {currentMoving.size > 0 &&
                                  (linhUngShowChanged ? (
                                    <HexagramDisplay
                                      upper={qChangedUpper}
                                      lower={qChangedLower}
                                      title="Quẻ Biến/Hỗ"
                                      movingLines={currentMoving}
                                      forcedPalaceElement={
                                        mainPalaceInfo.palaceElement
                                      }
                                      withLucThuSpace={!!linhUngDateInfo}
                                      showStems={true}
                                      narrowWidth={false}
                                      isChangedView={true}
                                    />
                                  ) : (
                                    <div
                                      onClick={() => setLinhUngShowChanged(true)}
                                      className="flex flex-col mt-1 min-h-[150px] sm:min-h-[200px] flex-grow flex-shrink basis-0 min-w-[155px] sm:max-w-[200px] md:max-w-[240px] lg:max-w-[280px] rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 border-2 border-dashed border-slate-300 flex items-center justify-center cursor-pointer hover:border-slate-500 hover:shadow-lg transition-all h-full"
                                    >
                                      <span className="text-slate-600 font-bold uppercase tracking-widest text-xs sm:text-sm text-center px-2">
                                        Lật Quẻ
                                        <br />
                                        Biến
                                      </span>
                                    </div>
                                  ))}
                              </div>
                            </div>

                            {/* Right Column: AI Luận Giải */}
                            <div className="w-full xl:flex-1 flex flex-col min-w-0">
                              {linhUngShowMain && (
                                <div className="w-full bg-[#1e293b] rounded-2xl shadow-xl overflow-hidden">
                                  <div className="p-3.5 sm:p-5">
                                    <div className="flex justify-between items-center mb-3">
                                      <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 bg-gradient-to-tr from-amber-400 to-orange-500 rounded-lg flex items-center justify-center shadow-sm">
                                          ✨
                                        </div>
                                        <h3 className="font-bold text-white uppercase tracking-tight text-sm">
                                          AI Luận Giải Gieo Quẻ Linh Ứng
                                        </h3>
                                      </div>
                                    </div>
                                    <div className="flex flex-col gap-2.5 w-full bg-slate-900/80 backdrop-blur-md p-3 sm:p-4 rounded-xl border border-slate-700 shadow-lg">
                                      <div className="relative w-full">
                                        <textarea
                                          rows={3}
                                          placeholder="Nhập điều bạn đang mong cầu hỏi quẻ (có thể nhập nhiều câu, câu hỏi dài)..."
                                          className="w-full px-4 py-3 rounded-lg text-sm md:text-base bg-slate-800 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 border border-slate-700 leading-relaxed resize-y min-h-[90px] max-h-[220px]"
                                          value={gieoQueQuestion + (interimGieoQueQuestion ? (gieoQueQuestion ? " " : "") + interimGieoQueQuestion : "")}
                                          onChange={(e) =>
                                            setGieoQueQuestion(e.target.value)
                                          }
                                        />
                                        {(gieoQueQuestion || interimGieoQueQuestion) && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setGieoQueQuestion("");
                                              setInterimGieoQueQuestion("");
                                            }}
                                            className="absolute top-2.5 right-2.5 text-slate-400 hover:text-white bg-slate-700/60 hover:bg-slate-700 px-2 py-0.5 rounded-md text-xs transition-colors cursor-pointer"
                                            title="Xóa câu hỏi"
                                          >
                                            Xóa
                                          </button>
                                        )}
                                      </div>
                                      <div className="flex items-center justify-between gap-2 w-full flex-wrap sm:flex-nowrap">
                                        <span className="text-[11px] text-slate-400">
                                          {gieoQueQuestion.length > 0
                                            ? `${gieoQueQuestion.length} ký tự`
                                            : "Gõ hoặc bấm micro để nói câu hỏi chi tiết"}
                                        </span>
                                        <div className="flex items-center gap-2 ml-auto">
                                          <VoiceInput
                                            onResult={(text, isFinal) => {
                                              if (isFinal) {
                                                setGieoQueQuestion((prev) => prev + (prev ? " " : "") + text);
                                                setInterimGieoQueQuestion("");
                                              } else {
                                                setInterimGieoQueQuestion(text);
                                              }
                                            }}
                                            className="p-2.5 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 transition-colors border border-slate-700 shadow-sm"
                                            iconSize={18}
                                          />
                                          <button
                                            onClick={() => {
                                              analyzeGieoQue(
                                                qMainUpper,
                                                qMainLower,
                                                qChangedUpper,
                                                qChangedLower,
                                                currentMoving,
                                                gieoQueQuestion,
                                                linhUngDateInfo
                                              );
                                            }}
                                            disabled={isAnalyzingGieoQue}
                                            className={`px-5 py-2.5 whitespace-nowrap rounded-lg font-bold text-xs transition-all shadow-sm cursor-pointer ${
                                              isAnalyzingGieoQue
                                                ? "bg-amber-600 text-white animate-pulse cursor-wait shadow-amber-500/30"
                                                : "bg-amber-600 text-white hover:bg-amber-700 active:scale-95 hover:shadow-md"
                                            }`}
                                          >
                                            {isAnalyzingGieoQue
                                              ? "Đang luận đoán..."
                                              : "HỎI ĐẠI SƯ"}
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                  {gieoQueAnalysis && (
                                    <div className="w-full bg-[#f8fafc] p-4 sm:p-6 text-sm leading-relaxed text-slate-700 border-t border-slate-200">
                                      <div className="flex items-center justify-between border-b border-slate-200 pb-2.5 mb-3.5">
                                        <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 uppercase tracking-wider">
                                          <span>Luận giải của Đại sư</span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                          <button
                                            onClick={() => speakGieoQueResult(gieoQueAnalysis)}
                                            className={`p-2 rounded-lg border transition-all shadow-sm cursor-pointer ${
                                              speakingGieoQue
                                                ? "bg-rose-50 text-rose-600 border-rose-250 animate-pulse"
                                                : "bg-white text-slate-700 hover:text-slate-900 border-slate-200"
                                            }`}
                                            title={speakingGieoQue ? "Dừng đọc" : "Đọc luận giải"}
                                          >
                                            {speakingGieoQue ? (
                                              <Square className="w-3.5 h-3.5 fill-current" />
                                            ) : (
                                              <Volume2 className="w-3.5 h-3.5" />
                                            )}
                                          </button>
                                          <button
                                            onClick={() => {
                                              setGieoQueAnalysis("");
                                              setGieoQueQuestion("");
                                              setInterimGieoQueQuestion("");
                                            }}
                                            className="p-2 rounded-lg border bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-900 border-slate-200 transition-all shadow-sm flex items-center justify-center cursor-pointer"
                                            title="Xóa luận giải"
                                          >
                                            <RefreshCw className="w-3.5 h-3.5" />
                                          </button>
                                        </div>
                                      </div>
                                      <div className="markdown-body text-xs sm:text-sm bg-transparent text-justify select-text w-full">
                                        <Markdown remarkPlugins={[remarkGfm]}>
                                          {gieoQueAnalysis}
                                        </Markdown>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })()}
                  </div>
                </div>
              )}

              {gieoQueMode === "yNghia" && (
                <div className="flex flex-col items-center w-full">
                  {!selectedLookupHex ? (
                    <>
                      <h2 className="text-lg md:text-xl font-black text-slate-800 uppercase tracking-widest mb-2 text-center">
                        Từ Điển 64 Quẻ Dịch
                      </h2>
                      <p className="text-xs md:text-sm text-slate-500 mb-6 text-center max-w-lg">
                        Tra cứu tóm tắt ý nghĩa và nguyên lý của 64 quẻ dịch.
                        Bấm vào mỗi quẻ để yêu cầu AI phân tích chi tiết các
                        khía cạnh.
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-2.5 w-full max-h-[75vh] overflow-y-auto px-1 pb-4 custom-scrollbar">
                        {Object.entries(HEXAGRAM_NAMES).map(([key, name]) => {
                          const [upStr, lowStr] = key.split(",");
                          const up = parseInt(upStr);
                          const low = parseInt(lowStr);
                          const trigramsNames = [
                            "Càn (Thiên)",
                            "Đoài (Trạch)",
                            "Ly (Hỏa)",
                            "Chấn (Lôi)",
                            "Tốn (Phong)",
                            "Khảm (Thủy)",
                            "Cấn (Sơn)",
                            "Khôn (Địa)",
                          ];
                          return (
                            <button
                              key={key}
                              onClick={() => {
                                setSelectedLookupHex({ upper: up, lower: low });
                                setGieoQueAnalysis("");
                                setGieoQueQuestion(
                                  "Phân tích tổng quan và ý nghĩa của quẻ này.",
                                );
                              }}
                              className="p-3 border border-slate-200 rounded-xl bg-slate-50/50 hover:bg-amber-50 hover:border-amber-200 transition-all text-center flex flex-col items-center group cursor-pointer shadow-sm"
                            >
                              <div className="text-[10px] text-slate-400 mb-1 group-hover:text-amber-600 transition-colors uppercase tracking-widest">
                                {trigramsNames[up].split(" ")[0]} +{" "}
                                {trigramsNames[low].split(" ")[0]}
                              </div>
                              <div className="font-black text-slate-700 text-sm xl:text-[15px] group-hover:text-amber-700 transition-colors">
                                {name}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col w-full">
                      <button
                        onClick={() => setSelectedLookupHex(null)}
                        className="mb-4 px-4 py-2 bg-slate-100 text-slate-600 font-bold text-xs rounded-full hover:bg-slate-200 transition-all self-start flex items-center gap-2 cursor-pointer shadow-xs"
                      >
                        ← Quay lại danh sách 64 quẻ
                      </button>

                      <div className="flex flex-col xl:flex-row gap-5 xl:gap-6 w-full items-start">
                        {/* Left Column: Quẻ HexagramDisplay & Cấu trúc Ngự Quái */}
                        <div className="w-full xl:w-[460px] 2xl:w-[500px] shrink-0 flex flex-col items-center gap-4">
                          <div className="flex justify-center w-full">
                            <HexagramDisplay
                              upper={selectedLookupHex.upper}
                              lower={selectedLookupHex.lower}
                              title={
                                HEXAGRAM_NAMES[
                                  `${selectedLookupHex.upper},${selectedLookupHex.lower}`
                                ]
                              }
                              showStems={true}
                              narrowWidth={true}
                            />
                          </div>

                          <div className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 shadow-sm">
                            <h4 className="text-xs font-bold text-amber-700 uppercase tracking-widest mb-3 flex items-center gap-2">
                              <div className="w-1.5 h-1.5 bg-amber-500 rounded-full"></div>
                              Cấu trúc Ngự Quái
                            </h4>
                            <div className="flex flex-col sm:flex-row gap-2.5">
                              <div className="flex-1 p-3 bg-white rounded-xl border border-slate-200/80 shadow-xs">
                                <div className="text-[10px] uppercase font-bold text-slate-400 mb-1">
                                  Ngoại Quái (Quẻ Thượng)
                                </div>
                                <div className="font-bold text-slate-800 text-sm mb-1">
                                  {TRIGRAM_NATURES[selectedLookupHex.upper].name}{" "}
                                  - Tượng:{" "}
                                  {
                                    TRIGRAM_NATURES[selectedLookupHex.upper]
                                      .nature
                                  }
                                </div>
                                <div className="text-[12px] text-slate-600">
                                  {
                                    TRIGRAM_NATURES[selectedLookupHex.upper]
                                      .meaning
                                  }
                                </div>
                              </div>
                              <div className="flex-1 p-3 bg-white rounded-xl border border-slate-200/80 shadow-xs">
                                <div className="text-[10px] uppercase font-bold text-slate-400 mb-1">
                                  Nội Quái (Quẻ Hạ)
                                </div>
                                <div className="font-bold text-slate-800 text-sm mb-1">
                                  {TRIGRAM_NATURES[selectedLookupHex.lower].name}{" "}
                                  - Tượng:{" "}
                                  {
                                    TRIGRAM_NATURES[selectedLookupHex.lower]
                                      .nature
                                  }
                                </div>
                                <div className="text-[12px] text-slate-600">
                                  {
                                    TRIGRAM_NATURES[selectedLookupHex.lower]
                                      .meaning
                                  }
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Right Column: Ý Nghĩa, Tượng Truyện & AI Luận Giải */}
                        <div className="w-full xl:flex-1 flex flex-col gap-4 min-w-0">
                          <div className="w-full bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm">
                            <div className="flex items-center gap-2 mb-3.5 border-b border-slate-100 pb-2.5">
                              <Book className="w-5 h-5 text-amber-600" />
                              <h3 className="font-bold text-slate-800 uppercase tracking-widest text-sm">
                                Từ Điển Luận Giải Dịch Lý
                              </h3>
                            </div>

                            <div className="mb-4">
                              <h4 className="text-xs font-bold text-amber-700 uppercase tracking-widest mb-1.5 flex items-center gap-2">
                                <div className="w-1.5 h-1.5 bg-amber-500 rounded-full"></div>
                                Ý nghĩa cốt lõi
                              </h4>
                              <p className="text-slate-700 text-sm leading-relaxed p-3 bg-slate-50 rounded-xl border border-slate-100">
                                {
                                  HEXAGRAM_MEANINGS[
                                    `${selectedLookupHex.upper},${selectedLookupHex.lower}`
                                  ]
                                }
                              </p>
                            </div>

                            <div>
                              <h4 className="text-xs font-bold text-amber-700 uppercase tracking-widest mb-1.5 flex items-center gap-2">
                                <div className="w-1.5 h-1.5 bg-amber-500 rounded-full"></div>
                                Tượng Truyện & Hàm Ý Sâu Sắc
                              </h4>
                              <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-100">
                                <p className="text-[13px] text-amber-900 leading-relaxed font-medium italic border-l-2 border-amber-400 pl-3 mb-2">
                                  "
                                  {
                                    HEXAGRAM_RELATIONS[
                                      `${selectedLookupHex.upper},${selectedLookupHex.lower}`
                                    ].connection
                                  }
                                  "
                                </p>
                                <p className="text-sm text-slate-800 leading-relaxed">
                                  {
                                    HEXAGRAM_RELATIONS[
                                      `${selectedLookupHex.upper},${selectedLookupHex.lower}`
                                    ].deepMeaning
                                  }
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="w-full bg-[#1e293b] rounded-2xl shadow-xl overflow-hidden">
                            <div className="p-3.5 sm:p-5">
                              <div className="flex justify-between items-center mb-3">
                                <div className="flex items-center gap-2">
                                  <div className="w-6 h-6 bg-gradient-to-tr from-amber-400 to-orange-500 rounded-lg flex items-center justify-center shadow-sm">
                                    ✨
                                  </div>
                                  <h3 className="font-bold text-white uppercase tracking-tight text-sm">
                                    Yêu Cầu AI Dịch Nghĩa
                                  </h3>
                                </div>
                              </div>
                              <div className="flex flex-col gap-2.5 w-full bg-slate-900/80 backdrop-blur-md p-3 sm:p-4 rounded-xl border border-slate-700 shadow-lg">
                                <div className="relative w-full">
                                  <textarea
                                    rows={3}
                                    placeholder="Bạn muốn hỏi AI khía cạnh rẽ nhánh nào (Sự nghiệp, tình duyên, tài lộc... có thể viết chi tiết nhiều dòng)?"
                                    className="w-full px-4 py-3 rounded-lg text-sm md:text-base bg-slate-800 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 border border-slate-700 leading-relaxed resize-y min-h-[90px] max-h-[220px]"
                                    value={gieoQueQuestion + (interimGieoQueQuestion ? (gieoQueQuestion ? " " : "") + interimGieoQueQuestion : "")}
                                    onChange={(e) => setGieoQueQuestion(e.target.value)}
                                  />
                                  {(gieoQueQuestion || interimGieoQueQuestion) && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setGieoQueQuestion("");
                                        setInterimGieoQueQuestion("");
                                      }}
                                      className="absolute top-2.5 right-2.5 text-slate-400 hover:text-white bg-slate-700/60 hover:bg-slate-700 px-2 py-0.5 rounded-md text-xs transition-colors cursor-pointer"
                                      title="Xóa câu hỏi"
                                    >
                                      Xóa
                                    </button>
                                  )}
                                </div>
                                <div className="flex items-center justify-between gap-2 w-full flex-wrap sm:flex-nowrap">
                                  <span className="text-[11px] text-slate-400">
                                    {gieoQueQuestion.length > 0
                                      ? `${gieoQueQuestion.length} ký tự`
                                      : "Gõ hoặc bấm micro để nói câu hỏi chi tiết"}
                                  </span>
                                  <div className="flex items-center gap-2 ml-auto">
                                    <VoiceInput
                                      onResult={(text, isFinal) => {
                                        if (isFinal) {
                                          setGieoQueQuestion((prev) => prev + (prev ? " " : "") + text);
                                          setInterimGieoQueQuestion("");
                                        } else {
                                          setInterimGieoQueQuestion(text);
                                        }
                                      }}
                                      className="p-2.5 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 transition-colors border border-slate-700 shadow-sm"
                                      iconSize={18}
                                    />
                                    <button
                                      onClick={() =>
                                        analyzeGieoQue(
                                          selectedLookupHex.upper,
                                          selectedLookupHex.lower,
                                          selectedLookupHex.upper,
                                          selectedLookupHex.lower,
                                          new Set(),
                                          gieoQueQuestion,
                                        )
                                      }
                                      disabled={isAnalyzingGieoQue}
                                      className={`px-5 py-2.5 whitespace-nowrap rounded-lg font-bold text-xs transition-all shadow-sm cursor-pointer ${
                                        isAnalyzingGieoQue
                                          ? "bg-emerald-600 text-white animate-pulse cursor-wait shadow-emerald-500/30"
                                          : "bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95 hover:shadow-md"
                                      }`}
                                    >
                                      {isAnalyzingGieoQue
                                        ? "Đang luận đoán..."
                                        : "PHÂN TÍCH QUẺ"}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                            {gieoQueAnalysis && (
                              <div className="w-full bg-[#f8fafc] p-4 sm:p-6 text-sm leading-relaxed text-slate-700 border-t border-slate-200">
                                <div className="flex items-center justify-between border-b border-slate-200 pb-2.5 mb-3.5">
                                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 uppercase tracking-wider">
                                    <span>Luận giải của Đại sư</span>
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      onClick={() => speakGieoQueResult(gieoQueAnalysis)}
                                      className={`p-2 rounded-lg border transition-all shadow-sm cursor-pointer ${
                                        speakingGieoQue
                                          ? "bg-rose-50 text-rose-600 border-rose-250 animate-pulse"
                                          : "bg-white text-slate-700 hover:text-slate-900 border-slate-200"
                                      }`}
                                      title={speakingGieoQue ? "Dừng đọc" : "Đọc luận giải"}
                                    >
                                      {speakingGieoQue ? (
                                        <Square className="w-3.5 h-3.5 fill-current" />
                                      ) : (
                                        <Volume2 className="w-3.5 h-3.5" />
                                      )}
                                    </button>
                                    <button
                                      onClick={() => {
                                        setGieoQueAnalysis("");
                                        setGieoQueQuestion("");
                                        setInterimGieoQueQuestion("");
                                      }}
                                      className="p-2 rounded-lg border bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-900 border-slate-200 transition-all shadow-sm flex items-center justify-center cursor-pointer"
                                      title="Xóa luận giải"
                                    >
                                      <RefreshCw className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                                <div className="markdown-body text-xs sm:text-sm bg-transparent text-justify select-text w-full">
                                  <Markdown remarkPlugins={[remarkGfm]}>
                                    {gieoQueAnalysis}
                                  </Markdown>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </React.Fragment>
        
      </main>

      <main
        className={`${activeTab === "honNhan" ? "flex" : "hidden"} flex-1 p-2 sm:p-3 flex-col items-start justify-start max-w-6xl mx-auto w-full gap-3 bg-[#FDFBF7] text-slate-900 overflow-auto pb-4`}
      >
        <React.Fragment>
            <div className="flex flex-col lg:flex-row gap-4 w-full">
              <MarriageDateTable
                title="Nam"
                date={maleDate}
                lunarInfo={maleLunarInfo}
                onChange={handleMaleInputChange}
              />
              <MarriageDateTable
                title="Nữ"
                date={femaleDate}
                lunarInfo={femaleLunarInfo}
                onChange={handleFemaleInputChange}
              />
            </div>

            {(() => {
              const comp = getCompatibilityScore(
                maleLunarInfo,
                femaleLunarInfo,
                maleDate,
                femaleDate,
              );
              if (!comp) return null;

              return (
                <div className="w-full space-y-4">
                  {/* Header Result Summary */}
                  <div className="bg-[#F2F2EB] border border-slate-200/60 rounded-3xl p-6 shadow-sm overflow-hidden relative group transition-all hover:shadow-md">
                    {/* Background Accent */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full -mr-32 -mt-32 transition-transform group-hover:scale-110 duration-700"></div>

                    <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
                      <div className="flex items-center gap-5">
                        <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-amber-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-amber-200/50">
                          <Heart size={32} fill="currentColor" />
                        </div>
                        <div className="flex flex-col">
                          <h2 className="text-2xl font-serif font-black text-slate-800 uppercase tracking-tight leading-none mb-2">
                            Kết Quả Hòa Hợp
                          </h2>
                          <div className="flex items-center gap-2">
                            <div className="h-0.5 w-8 bg-amber-500 rounded-full"></div>
                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em]">
                              Compatibility Result
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-center gap-8 lg:gap-12">
                        <div className="flex gap-8">
                          <div className="flex flex-col items-center group/item text-center">
                            <span className="text-[9px] text-slate-400 font-black uppercase tracking-[0.2em] mb-1 group-hover/item:text-blue-500 transition-colors">
                              Nam tốt
                            </span>
                            <span className="text-3xl font-black text-blue-600 tracking-tighter tabular-nums drop-shadow-sm">
                              {comp.maleGoodPercent}%
                            </span>
                            <div className="w-8 h-1 bg-blue-100 rounded-full mt-1.5 overflow-hidden">
                              <div
                                className="h-full bg-blue-500 rounded-full"
                                style={{ width: `${comp.maleGoodPercent}%` }}
                              ></div>
                            </div>
                          </div>
                          <div className="flex flex-col items-center group/item text-center">
                            <span className="text-[9px] text-slate-400 font-black uppercase tracking-[0.2em] mb-1 group-hover/item:text-pink-500 transition-colors">
                              Nữ tốt
                            </span>
                            <span className="text-3xl font-black text-pink-600 tracking-tighter tabular-nums drop-shadow-sm">
                              {comp.femaleGoodPercent}%
                            </span>
                            <div className="w-8 h-1 bg-pink-100 rounded-full mt-1.5 overflow-hidden">
                              <div
                                className="h-full bg-pink-500 rounded-full"
                                style={{ width: `${comp.femaleGoodPercent}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>

                        <div className="relative w-24 h-24 flex items-center justify-center">
                          <svg className="w-full h-full transform -rotate-90">
                            <circle
                              cx="48"
                              cy="48"
                              r="42"
                              stroke="currentColor"
                              strokeWidth="6"
                              fill="transparent"
                              className="text-slate-100"
                            />
                            <circle
                              cx="48"
                              cy="48"
                              r="42"
                              stroke="currentColor"
                              strokeWidth="6"
                              fill="transparent"
                              strokeDasharray={263.8}
                              strokeDashoffset={
                                263.8 - (263.8 * comp.totalScore) / 100
                              }
                              strokeLinecap="round"
                              className="text-amber-500 transition-all duration-1000 ease-out shadow-sm"
                            />
                          </svg>
                          <div className="absolute flex flex-col items-center">
                            <span className="text-2xl font-black text-slate-800 tracking-tighter">
                              {comp.totalScore}%
                            </span>
                            <span className="text-[7px] text-slate-400 font-bold uppercase tracking-widest whitespace-nowrap">
                              Hòa Hợp
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Detailed Analysis Section - Compact Version */}
                  <div className="w-full space-y-4">
                    <div className="flex items-center justify-between px-2">
                      <div className="flex flex-col gap-0.5">
                        <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-3">
                          <span className="w-6 h-[1.5px] bg-amber-500 rounded-full"></span>
                          Luận Giải Chi Tiết
                        </h3>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-[0.2em] ml-9">
                          Scientific Correlation
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:gap-4">
                      {comp.results.map((res: any, idx: number) => (
                        <div
                          key={idx}
                          className="bg-[#F2F2EB] border border-slate-200/50 rounded-xl sm:rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300"
                        >
                          {/* Ultra-Compact Pillar Header */}
                          <div className="bg-slate-50/50 px-3 py-1.5 border-b border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-5 h-5 bg-slate-900 rounded-md flex items-center justify-center text-amber-400">
                                <span className="text-[10px] font-black">
                                  {idx + 1}
                                </span>
                              </div>
                              <span className="font-serif font-black text-slate-800 uppercase tracking-widest text-[11px]">
                                {res.label}
                              </span>
                            </div>
                            <div className="text-[9px] font-black text-slate-300 uppercase tracking-widest">
                              {idx === 0
                                ? "Năm"
                                : idx === 1
                                  ? "Tháng"
                                  : idx === 2
                                    ? "Ngày"
                                    : "Giờ"}
                            </div>
                          </div>

                          {/* Ultra-Streamlined Criteria List */}
                          <div className="divide-y divide-slate-100/40 p-0.5">
                            {[
                              {
                                label: "Can",
                                male: res.can.male,
                                female: res.can.female,
                                desc: res.can.desc,
                                score: res.can.score,
                              },
                              {
                                label: "Chi",
                                male: res.chi.male,
                                female: res.chi.female,
                                desc: res.chi.desc,
                                score: res.chi.score,
                              },
                              {
                                label: "Mệnh",
                                male: res.mang.male,
                                female: res.mang.female,
                                desc: res.mang.desc,
                                score: res.mang.score,
                              },
                              {
                                label: "Cung",
                                male: res.phiCung.male,
                                female: res.phiCung.female,
                                desc: res.phiCung.desc,
                                score: res.phiCung.score,
                              },
                              {
                                label: "Sinh",
                                male: res.sinhCung.male,
                                female: res.sinhCung.female,
                                desc: res.sinhCung.desc,
                                score: res.sinhCung.score,
                              },
                            ].map((item, i) => (
                              <div
                                key={i}
                                className="flex items-center gap-1.5 p-1.5 px-2 hover:bg-slate-50/50 transition-colors"
                              >
                                {/* Criterion Label */}
                                <div className="w-6 shrink-0">
                                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">
                                    {item.label}
                                  </span>
                                </div>

                                {/* Values - Ultra Compact */}
                                <div className="flex-1 flex flex-col gap-0.5 min-w-0">
                                  <div className="flex items-center gap-1">
                                    <div className="w-1 h-3 bg-blue-400 rounded-full shrink-0"></div>
                                    <span className="text-[11px] font-bold text-slate-800 truncate leading-none">
                                      {item.male}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <div className="w-1 h-3 bg-pink-400 rounded-full shrink-0"></div>
                                    <span className="text-[11px] font-bold text-slate-800 truncate leading-none">
                                      {item.female}
                                    </span>
                                  </div>
                                </div>

                                {/* Simple Evaluation Badge */}
                                <div className="shrink-0 ml-auto">
                                  <span
                                    className={`text-[8px] font-black uppercase tracking-tighter px-1.5 py-0.5 rounded border ${item.score > 0 ? "text-emerald-600 bg-emerald-50 border-emerald-100" : item.score < 0 ? "text-rose-600 bg-rose-50 border-rose-100" : "text-slate-400 bg-slate-100 border-slate-200"}`}
                                  >
                                    {item.desc}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-8 p-6 bg-[#F2F2EB] border border-gray-200 rounded-xl shadow-sm flex items-start gap-4">
                    <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600 shrink-0">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
                        <path d="m9 12 2 2 4-4" />
                      </svg>
                    </div>
                    <div className="flex flex-col gap-1">
                      <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">
                        Tổng Kết Khoa Học
                      </h3>
                      <p className="text-sm text-gray-700 leading-relaxed font-medium">
                        {comp.totalScore >= 80
                          ? "Chỉ số tương hợp đạt mức tối ưu (Đại Cát). Sự kết hợp mang lại cộng hưởng năng lượng tích cực, hỗ trợ mạnh mẽ cho sự phát triển chung."
                          : comp.totalScore >= 60
                            ? "Chỉ số tương hợp ở mức khá (Cát). Hai cá thể có nhiều điểm tương đồng, dễ dàng thiết lập sự thấu hiểu và đồng thuận."
                            : comp.totalScore >= 40
                              ? "Chỉ số tương hợp ở mức trung bình. Cần chú trọng vào việc điều chỉnh hành vi và tăng cường giao tiếp để hóa giải các điểm dị biệt."
                              : "Chỉ số tương hợp ở mức thấp. Cần áp dụng các biện pháp hóa giải phong thủy và nỗ lực vượt bậc trong việc thấu hiểu để duy trì sự ổn định."}
                      </p>
                    </div>
                  </div>

                  {/* AI Analysis Section for Marriage */}
                  <div className="mt-8 border border-slate-200 rounded-3xl overflow-hidden shadow-lg bg-[#F2F2EB] w-full">
                    <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-5 flex flex-col sm:flex-row justify-between items-center gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-[#F2F2EB]/10 rounded-2xl flex items-center justify-center text-amber-400 border border-white/20 backdrop-blur-sm shadow-xl">
                          <Sparkles size={24} />
                        </div>
                        <div className="flex flex-col">
                          <h3 className="font-serif text-lg font-black text-white uppercase tracking-wider mb-0.5">
                            Đại Sư AI Luận Giải Hôn Nhân
                          </h3>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.3em]">
                            Scientific Marriage Analysis
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        {marriageAiAnalysis && (
                          <button
                            onClick={() => {
                              setMarriageAiAnalysis("");
                              setMarriageQuestion("");
                            }}
                            disabled={isAnalyzingMarriage}
                            title="Xóa luận giải cũ để luận giải mới"
                            className="px-5 py-3 rounded-2xl font-black text-xs uppercase tracking-widest bg-white/5 hover:bg-white/10 text-slate-400 border border-white/10 active:scale-95 transition-all flex items-center gap-1.5"
                          >
                            <RefreshCw size={12} className={isAnalyzingMarriage ? "animate-spin" : ""} /> Reset
                          </button>
                        )}
                        <button
                          onClick={() =>
                            analyzeMarriage(
                              maleLunarInfo,
                              femaleLunarInfo,
                              comp,
                              marriageQuestion,
                            )
                          }
                          disabled={isAnalyzingMarriage}
                          className={`group relative overflow-hidden px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${isAnalyzingMarriage ? "bg-slate-700 text-slate-500 cursor-not-allowed" : "bg-gradient-to-r from-amber-400 to-amber-600 text-white hover:from-amber-300 hover:to-amber-500 active:scale-95 shadow-[0_0_20px_rgba(245,158,11,0.3)]"}`}
                        >
                          {isAnalyzingMarriage ? (
                            <span className="flex items-center gap-2">
                              <svg
                                className="animate-spin h-4 w-4 text-slate-400"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                              >
                                <circle
                                  className="opacity-25"
                                  cx="12"
                                  cy="12"
                                  r="10"
                                  stroke="currentColor"
                                  strokeWidth="4"
                                ></circle>
                                <path
                                  className="opacity-75"
                                  fill="currentColor"
                                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                ></path>
                              </svg>
                              Đang phân tích...
                            </span>
                          ) : (
                            <>
                              <span className="relative z-10">
                                Phân tích hòa hợp
                              </span>
                              <div className="absolute inset-x-0 bottom-0 h-1 bg-black/10 transition-all group-hover:h-full group-active:bg-black/20"></div>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                    <div className="p-4 bg-[#F2F2EB] border-b border-slate-100 sticky bottom-0 z-50 backdrop-blur-md">
                      <div className="relative">
                        <textarea
                          onFocus={(e) => {
                            setTimeout(() => {
                              e.target.scrollIntoView({
                                behavior: "smooth",
                                block: "end",
                              });
                            }, 300);
                          }}
                          className="w-full p-4 bg-slate-50/90 border border-slate-200 rounded-2xl text-[16px] md:text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/50 transition-all min-h-[100px] resize-none font-medium placeholder:text-slate-400"
                          style={{ scrollMarginBottom: "120px" }}
                          placeholder="Nhập câu hỏi cụ thể về sự hòa hợp của hai bạn (ví dụ: Hai tuổi này có phạm TM không? Cách hóa giải xung khắc?)..."
                          value={marriageQuestion}
                          onChange={(e) => setMarriageQuestion(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="p-6 bg-slate-50/30 min-h-[200px]">
                      {isAnalyzingMarriage && !marriageAiAnalysis ? (
                        <div className="flex flex-col items-center justify-center py-12 gap-4">
                          <div className="flex gap-2">
                            <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                            <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                            <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce"></div>
                          </div>
                          <p className="text-sm text-amber-800 font-medium animate-pulse">
                            Đại Sư AI đang nghiên cứu sự hòa hợp của hai bạn...
                          </p>
                        </div>
                      ) : marriageAiAnalysis ? (
                        <div className="prose prose-amber max-w-none">
                          <div className="text-[13px] text-gray-800 font-medium markdown-body relative">
                            <CopyableMarkdown content={marriageAiAnalysis} />
                            {isAnalyzingMarriage && (
                              <div className="inline-block w-1.5 h-4 bg-amber-400 ml-1 animate-pulse align-middle"></div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center py-12 text-center">
                          <p className="text-gray-400 text-sm max-w-md">
                            Nhấn nút "Phân tích hòa hợp" để Đại Sư AI phân tích
                            chi tiết về sự tương hợp giữa hai người dựa trên Tứ
                            Trụ và Ngũ Hành.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })()}
          </React.Fragment>
        
      </main>

      <main
        className={`${activeTab === "thanSoHoc" ? "flex" : "hidden"} flex-1 p-2 sm:p-3 flex-col items-start justify-start max-w-6xl mx-auto w-full gap-3 bg-[#FDFBF7] text-slate-900 overflow-auto pb-4`}
      >
        <TabSuspense>
          <ThanSoHocTab t={t} />
        </TabSuspense>
      </main>

      <main
        className={`${activeTab === "chiTay" ? "flex" : "hidden"} flex-1 p-2 sm:p-3 flex-col items-start justify-start max-w-6xl mx-auto w-full gap-3 bg-[#FDFBF7] text-slate-900 overflow-auto pb-4`}
      >
        <TabSuspense>
          <ChiTayTab t={t} />
        </TabSuspense>
      </main>

      <main
        className={`${activeTab === "nhanTuong" ? "flex" : "hidden"} flex-1 p-2 sm:p-3 flex-col items-start justify-start max-w-6xl mx-auto w-full gap-3 bg-[#FDFBF7] text-slate-900 overflow-auto pb-4`}
      >
        <TabSuspense>
          <NhanTuongTab t={t} />
        </TabSuspense>
      </main>

      <main
        className={`${activeTab === "tarot" ? "flex" : "hidden"} flex-1 p-2 sm:p-3 flex-col items-start justify-start max-w-6xl mx-auto w-full gap-3 bg-[#FDFBF7] text-slate-900 overflow-auto pb-4`}
      >
        <TabSuspense>
          <TarotTab />
        </TabSuspense>
      </main>

      <main
        className={`${activeTab === "muoiHaiHao" ? "flex" : "hidden"} flex-1 p-2 sm:p-3 flex-col items-start justify-start max-w-6xl mx-auto w-full gap-3 bg-[#FDFBF7] text-slate-900 overflow-auto pb-4`}
      >
        <TabSuspense>
          <MuoiHaiHaoTab t={t} />
        </TabSuspense>
      </main>

      {showJieQiModal && typeof date.year === "number" && (
        <JieQiModal year={date.year} onClose={() => setShowJieQiModal(false)} />
      )}

      {appLightboxImage && (
        <ImageLightboxModal
          imageUrl={appLightboxImage}
          onClose={() => setAppLightboxImage(null)}
          title="Xem chi tiết ảnh"
        />
      )}
    </div>
  );
}
