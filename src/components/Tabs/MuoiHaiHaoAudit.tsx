import React, { useState, useMemo } from "react";
import { 
  Filter, 
  AlertTriangle, 
  CheckCircle2, 
  ChevronLeft, 
  ChevronRight, 
  ShieldAlert, 
  Sparkles, 
  Copy, 
  Check, 
  Download,
  Info,
  Layers,
  ArrowRight,
  Flame,
  CheckCircle,
  XCircle
} from "lucide-react";

// Trigram and Branch mappings consistent with MuoiHaiHaoTab
const TIEN_THIEN = ["Càn", "Đoài", "Ly", "Chấn", "Tốn", "Khảm", "Cấn", "Khôn"];
const LIEN_SON_BAT_SAN = ["PV", "SK", "NQ", "PĐ", "LS", "HH", "TY", "TM"];

const TIEN_THIEN_OCTAL: Record<number, { name: string; alias: string; lines: [number, number, number] }> = {
  0: { name: "Càn", alias: "Thiên", lines: [1, 1, 1] },
  1: { name: "Đoài", alias: "Trạch", lines: [1, 1, 0] },
  2: { name: "Ly", alias: "Hỏa", lines: [1, 0, 1] },
  3: { name: "Chấn", alias: "Lôi", lines: [1, 0, 0] },
  4: { name: "Tốn", alias: "Phong", lines: [0, 1, 1] },
  5: { name: "Khảm", alias: "Thủy", lines: [0, 1, 0] },
  6: { name: "Cấn", alias: "Sơn", lines: [0, 0, 1] },
  7: { name: "Khôn", alias: "Địa", lines: [0, 0, 0] },
};

const HEXAGRAM_NAMES_LOCAL: Record<string, string> = {
  "0,0": "Thuần Càn", "0,1": "Thiên Trạch Lý", "0,2": "Thiên Hỏa Đồng Nhân", "0,3": "Thiên Lôi Vô Vọng",
  "0,4": "Thiên Phong Cấu", "0,5": "Thiên Thủy Tụng", "0,6": "Thiên Sơn Độn", "0,7": "Thiên Địa Bĩ",
  "1,0": "Trạch Thiên Quải", "1,1": "Thuần Đoài", "1,2": "Trạch Hỏa Cách", "1,3": "Trạch Lôi Tùy",
  "1,4": "Trạch Phong Đại Quá", "1,5": "Trạch Thủy Khốn", "1,6": "Trạch Sơn Hàm", "1,7": "Trạch Địa Tụy",
  "2,0": "Hỏa Thiên Đại Hữu", "2,1": "Hỏa Trạch Khuê", "2,2": "Thuần Ly", "2,3": "Hỏa Lôi Phệ Hạp",
  "2,4": "Hỏa Phong Đỉnh", "2,5": "Hỏa Thủy Vị Tế", "2,6": "Hỏa Sơn Lữ", "2,7": "Hỏa Địa Tấn",
  "3,0": "Lôi Thiên Đại Tráng", "3,1": "Lôi Trạch Quy Muội", "3,2": "Lôi Hỏa Phong", "3,3": "Thuần Chấn",
  "3,4": "Lôi Phong Hằng", "3,5": "Lôi Thủy Giải", "3,6": "Lôi Sơn Tiểu Quá", "3,7": "Lôi Địa Dự",
  "4,0": "Phong Thiên Tiểu Súc", "4,1": "Phong Trạch Trung Phu", "4,2": "Phong Hỏa Gia Nhân", "4,3": "Phong Lôi Ích",
  "4,4": "Thuần Tốn", "4,5": "Phong Thủy Hoán", "4,6": "Phong Sơn Tiệm", "4,7": "Phong Địa Quan",
  "5,0": "Thủy Thiên Nhu", "5,1": "Thủy Trạch Tiết", "5,2": "Thủy Hỏa Ký Tế", "5,3": "Thủy Lôi Truân",
  "5,4": "Thủy Phong Tỉnh", "5,5": "Thuần Khảm", "5,6": "Thủy Sơn Kiển", "5,7": "Thủy Địa Tỷ",
  "6,0": "Sơn Thiên Đại Súc", "6,1": "Sơn Trạch Tổn", "6,2": "Sơn Hỏa Bí", "6,3": "Sơn Lôi Di",
  "6,4": "Sơn Phong Cổ", "6,5": "Sơn Thủy Mông", "6,6": "Thuần Cấn", "6,7": "Sơn Địa Bác",
  "7,0": "Địa Thiên Thái", "7,1": "Địa Trạch Lâm", "7,2": "Địa Hỏa Minh Di", "7,3": "Địa Lôi Phục",
  "7,4": "Địa Phong Thăng", "7,5": "Địa Thủy Sư", "7,6": "Địa Sơn Khiêm", "7,7": "Thuần Khôn",
};

const PALACE_NAMES = ["Khôn", "Chấn", "Khảm", "Đoài", "Cấn", "Ly", "Tốn", "Càn"];

const NAME_TO_TRI: Record<string, number> = {
  "Khôn": 0, "Chấn": 1, "Khảm": 2, "Đoài": 3, "Cấn": 4, "Ly": 5, "Tốn": 6, "Càn": 7
};

const TRI_VAL_TO_NAME: Record<number, string> = {
  0: "Khôn", 1: "Chấn", 2: "Khảm", 3: "Đoài", 4: "Cấn", 5: "Ly", 6: "Tốn", 7: "Càn"
};

const BAT_SAN_TO_XOR: Record<string, number> = {
  "PV": 0, "SK": 4, "TM": 2, "NQ": 6, "HH": 1, "LS": 5, "TY": 3, "PĐ": 7
};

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

const TRI_TO_OCTAL: Record<number, number> = {
  7: 0, 3: 1, 5: 2, 1: 3, 6: 4, 2: 5, 4: 6, 0: 7
};

function getHexagramNameFromTri(topTri: number, botTri: number): string {
  const topOct = TRI_TO_OCTAL[topTri] ?? 0;
  const botOct = TRI_TO_OCTAL[botTri] ?? 0;
  return HEXAGRAM_NAMES_LOCAL[`${topOct},${botOct}`] || `${TRI_VAL_TO_NAME[topTri]}/${TRI_VAL_TO_NAME[botTri]}`;
}

function getAmBinVal(topTri: number, botTri: number): number {
  let val = 0;
  if ((botTri & 1) === 0) val += 32; // Hào 1 âm
  if ((botTri & 2) === 0) val += 16; // Hào 2 âm
  if ((botTri & 4) === 0) val += 8;  // Hào 3 âm
  if ((topTri & 1) === 0) val += 4;  // Hào 4 âm
  if ((topTri & 2) === 0) val += 2;  // Hào 5 âm
  if ((topTri & 4) === 0) val += 1;  // Hào 6 âm
  return val;
}

function getTbsCure(topTri: number, botTri: number): { cureTop: number; cureBot: number } {
  const topName = TRI_VAL_TO_NAME[topTri] || "";
  const botName = TRI_VAL_TO_NAME[botTri] || "";
  const key = `${topName}/${botName}`;
  const revKey = `${botName}/${topName}`;

  if (TAM_BAT_SAN_CURE[key]) {
    const [cTop, cBot] = TAM_BAT_SAN_CURE[key].split("/");
    return { cureTop: NAME_TO_TRI[cTop] ?? topTri, cureBot: NAME_TO_TRI[cBot] ?? botTri };
  } else if (TAM_BAT_SAN_CURE[revKey]) {
    const [cTop, cBot] = TAM_BAT_SAN_CURE[revKey].split("/");
    return { cureTop: NAME_TO_TRI[cBot] ?? topTri, cureBot: NAME_TO_TRI[cTop] ?? botTri };
  } else {
    return { cureTop: topTri ^ 7, cureBot: botTri ^ 7 };
  }
}

const HUNG_REMEDY_CONFIG = [
  { label: "NQ" as const, name: "Ngũ Quỷ", xor: 6, badgeColor: "bg-red-100 text-red-800 border-red-200" },
  { label: "TM" as const, name: "Tuyệt Mạng", xor: 2, badgeColor: "bg-rose-100 text-rose-800 border-rose-200" },
  { label: "LS" as const, name: "Lục Sát", xor: 5, badgeColor: "bg-orange-100 text-orange-800 border-orange-200" },
  { label: "HH" as const, name: "Họa Hại", xor: 1, badgeColor: "bg-amber-100 text-amber-800 border-amber-200" }
];

const renderMiniTrigramLines = (tri: number) => {
  const l1 = (tri & 1) > 0;
  const l2 = (tri & 2) > 0;
  const l3 = (tri & 4) > 0;
  return [l3, l2, l1].map((isY, idx) => (
    <div key={idx} className="w-6 sm:w-7 flex flex-col gap-[2px]">
      {isY ? (
        <div className="w-full h-1.5 bg-slate-800 rounded-[1.5px]"></div>
      ) : (
        <div className="w-full h-1.5 flex justify-between">
          <div className="w-[44%] h-full bg-slate-800 rounded-[1.5px]"></div>
          <div className="w-[44%] h-full bg-slate-800 rounded-[1.5px]"></div>
        </div>
      )}
    </div>
  ));
};

function AuditMiniHexagram({
  topTri,
  botTri,
  title,
  badge,
  badgeColor,
  showAmBin,
  amBinValue
}: {
  topTri: number;
  botTri: number;
  title?: string;
  badge?: string;
  badgeColor?: string;
  showAmBin?: boolean;
  amBinValue?: number;
}) {
  return (
    <div className={`flex flex-col items-center p-1.5 bg-amber-50/70 border border-amber-200/90 shadow-2xs shrink-0 w-[64px] sm:w-[74px] ${
      showAmBin ? "rounded-t-xl rounded-b-lg" : "rounded-xl"
    }`}>
      {badge && (
        <div className={`text-[8.5px] sm:text-[9.5px] font-black px-1.5 py-0.5 rounded text-center truncate max-w-full leading-tight mb-1 ${
          badgeColor || "bg-amber-100 text-amber-900 border border-amber-200"
        }`}>
          {badge}
        </div>
      )}
      <div className="flex flex-col gap-0.5 items-center my-0.5">
        <div className="flex flex-col gap-[2px]">{renderMiniTrigramLines(topTri)}</div>
        <div className="flex flex-col gap-[2px] mt-0.5">{renderMiniTrigramLines(botTri)}</div>
      </div>
      {title && (
        <div className="text-[9px] sm:text-[10px] font-black text-slate-800 text-center leading-tight truncate max-w-full mt-1 px-0.5">
          {title}
        </div>
      )}
      {showAmBin && (
        <div className="w-full bg-gradient-to-r from-amber-700 to-amber-800 text-amber-50 text-[10.5px] sm:text-[11.5px] font-mono font-black text-center py-0.5 rounded-b-lg mt-1.5 shadow-2xs">
          {amBinValue ?? 0}
        </div>
      )}
    </div>
  );
}

const XOR_TO_BAT_SAN: Record<number, string> = {
  0: "PV", 4: "SK", 2: "TM", 6: "NQ", 1: "HH", 5: "LS", 3: "TY", 7: "PĐ",
};

export const BAT_SAN_FULL: Record<string, { name: string; type: "cat" | "hung"; short: string; desc: string }> = {
  SK: { name: "Sinh Khí", type: "cat", short: "Đại Cát", desc: "Tốt nhất, chủ về sinh sôi, tài lộc, phát triển, trường thọ" },
  TY: { name: "Thiên Y", type: "cat", short: "Trung Cát", desc: "Tốt nhì, chủ về sức khỏe, bình an, tiêu trừ bệnh tật" },
  PV: { name: "Phục Vị", type: "cat", short: "Tiểu Cát", desc: "Tốt vừa, chủ về củng cố sức mạnh, bình yên, tái sinh" },
  PĐ: { name: "Phúc Đức", type: "cat", short: "Thứ Cát", desc: "Tốt thứ ba, chủ về êm ấm, thuận hòa, quý nhân trợ giúp" },
  TM: { name: "Tuyệt Mạng", type: "hung", short: "Đại Hung", desc: "Xấu nhất, chủ về họa lớn, bệnh nặng, tán tài bại sản" },
  NQ: { name: "Ngũ Quỷ", type: "hung", short: "Đại Hung", desc: "Xấu nhì, chủ về tranh chấp, tiểu nhân quấy phá, hỏa hoạn" },
  LS: { name: "Lục Sát", type: "hung", short: "Thứ Hung", desc: "Xấu vừa, chủ về thị phi, kiện tụng, trắc trở tình cảm" },
  HH: { name: "Họa Hại", type: "hung", short: "Tiểu Hung", desc: "Xấu nhẹ, chủ về hao hụt nhỏ, bất hòa vụn vặt" },
};

const NAP_GIAP_BOT = [
  ["Tý", "Dần", "Thìn"], // Càn (7)
  ["Tị", "Mão", "Sửu"], // Đoài (3)
  ["Mão", "Sửu", "Hợi"], // Ly (5)
  ["Tý", "Dần", "Thìn"], // Chấn (1)
  ["Sửu", "Hợi", "Dậu"], // Tốn (6)
  ["Dần", "Thìn", "Ngọ"], // Khảm (2)
  ["Thìn", "Ngọ", "Thân"], // Cấn (4)
  ["Mùi", "Tị", "Mão"], // Khôn (0)
];

const NAP_GIAP_TOP = [
  ["Ngọ", "Thân", "Tuất"], // Càn (7)
  ["Hợi", "Dậu", "Mùi"], // Đoài (3)
  ["Dậu", "Mùi", "Tị"], // Ly (5)
  ["Ngọ", "Thân", "Tuất"], // Chấn (1)
  ["Mùi", "Tị", "Mão"], // Tốn (6)
  ["Thân", "Tuất", "Tý"], // Khảm (2)
  ["Tuất", "Tý", "Dần"], // Cấn (4)
  ["Sửu", "Hợi", "Dậu"], // Khôn (0)
];

function getHex12Branches(lines12: number[]): string[] {
  if (lines12.length < 12) return Array(12).fill("");
  const lower6 = lines12.slice(0, 6);
  const upper6 = lines12.slice(6, 12);

  const lowerBotTri = (lower6[2] === 1 ? 4 : 0) | (lower6[1] === 1 ? 2 : 0) | (lower6[0] === 1 ? 1 : 0);
  const lowerTopTri = (lower6[5] === 1 ? 4 : 0) | (lower6[4] === 1 ? 2 : 0) | (lower6[3] === 1 ? 1 : 0);

  const upperBotTri = (upper6[2] === 1 ? 4 : 0) | (upper6[1] === 1 ? 2 : 0) | (upper6[0] === 1 ? 1 : 0);
  const upperTopTri = (upper6[5] === 1 ? 4 : 0) | (upper6[4] === 1 ? 2 : 0) | (upper6[3] === 1 ? 1 : 0);

  const b1 = NAP_GIAP_BOT[lowerBotTri] || ["", "", ""];
  const b2 = NAP_GIAP_TOP[lowerTopTri] || ["", "", ""];
  const b3 = NAP_GIAP_BOT[upperBotTri] || ["", "", ""];
  const b4 = NAP_GIAP_TOP[upperTopTri] || ["", "", ""];

  return [...b1, ...b2, ...b3, ...b4];
}

// Helpers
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

const findOctalIdx = (lines3: number[]): number => {
  for (let k = 0; k < 8; k++) {
    const q = TIEN_THIEN_OCTAL[k].lines;
    if (q[0] === lines3[0] && q[1] === lines3[1] && q[2] === lines3[2]) {
      return k;
    }
  }
  return 7;
};

export interface QueDonMutantDetail {
  qdIndex: number; // 1, 2, 3, 4
  qdTitle: string; // "Quẻ Đơn 1 (Hạ của Hạ)", "Quẻ Đơn 2 (Thượng của Hạ)", ...
  haoIndices: number[]; // [0,1,2] -> Hào 1,2,3
  haoDongList: number[]; // Các hào động trong quẻ đơn này (1-based: 1..12)
  origTriName: string; // Tên quẻ đơn gốc
  mutTriName: string; // Tên quẻ đơn MỚI biến ra
  lsLabel: string; // SK, TY, PV, PĐ, NQ, TM, LS, HH
  lsName: string; // Sinh Khí, Ngũ Quỷ...
  isHung: boolean; // true nếu NQ, TM, LS, HH
}

export interface HaoLsInfo {
  haoNum: number; // 1..12 (1 = dưới cùng, 12 = trên cùng)
  originalIdx: number; // 0..11
  branch: string; // Địa chi hào
  label: string; // SK, TY, PĐ, PV, NQ, TM, LS, HH
  name: string; // Sinh Khí, Thiên Y...
  isHung: boolean; // true if NQ, TM, LS, HH
  isDong: boolean; // true if this hào is dynamic
}

export interface Mutant12HaoItem {
  mask: number;
  dongCount: number;
  dongHaoList: number[]; // 1-based (Hào 1..12)
  upperHexName: string;
  upperFam: string;
  lowerHexName: string;
  lowerFam: string;
  ls12Hao: HaoLsInfo[]; // 12 hào tính từ Hào 1 (dưới) lên Hào 12 (trên)
  badQueDonList: QueDonMutantDetail[]; // Danh sách các QUẺ ĐƠN CÓ HÀO ĐỘNG biến ra Liên Sơn Dịch xấu
  badDongHaoList: number[]; // Các hào động thuộc quẻ đơn có Liên Sơn Dịch xấu
  hungLabels: string[]; // Danh sách các loại Hung xuất hiện: NQ, TM, LS, HH
  isBad: boolean; // true nếu có ít nhất 1 quẻ đơn có hào động biến ra Liên Sơn Dịch xấu
  mutant12Lines: number[];
}

export interface SingleHaoAnalysis {
  haoNum: number; // 1..12
  originalIdx: number; // 0..11
  branch: string;
  qdIndex: number; // 1..4
  qdName: string; // "Quẻ Đơn 1", ...
  origTriName: string; // Quẻ đơn gốc
  mutTriName: string; // Quẻ đơn MỚI biến ra khi hào này động
  lsLabel: string; // Ký hiệu Liên Sơn Dịch
  lsName: string; // Tên Liên Sơn Dịch
  isHung: boolean; // true nếu xấu
  hexUpperName: string;
  hexLowerName: string;
}

export interface TrigramBadStat {
  triName: string;
  total: number;
  NQ: number;
  TM: number;
  LS: number;
  HH: number;
}

export interface AuditStats {
  total: number;
  badCount: number; // Số biến có ít nhất 1 quẻ đơn có hào động biến ra Liên Sơn Dịch xấu
  goodCount: number; // Số biến mà tất cả quẻ đơn có hào động đều Cát (hoặc không xấu)
  nqCount: number; // Số biến có quẻ đơn động ra Ngũ Quỷ (NQ)
  tmCount: number; // Số biến có quẻ đơn động ra Tuyệt Mạng (TM)
  lsCount: number; // Số biến có quẻ đơn động ra Lục Sát (LS)
  hhCount: number; // Số biến có quẻ đơn động ra Họa Hại (HH)
  byDongCount: Record<number, number>; // Số biến xấu theo số lượng hào động (1..12)
  byHaoBadCount: Record<number, number>; // Số biến xấu có chứa hào k động
  singleBadCount: number; // Số hào đơn lẻ (trong 12 hào) động ra Liên Sơn Dịch xấu
  byTriBadStats: Record<string, TrigramBadStat>; // Thống kê số lần quẻ đơn biến ra NQ, TM, LS, HH theo từng quẻ
}

/**
 * Tính toán Liên Sơn Dịch cho 1 Quẻ Đơn cụ thể (1..4) trong quẻ 12 hào khi áp dụng các hào động.
 * Quẻ đơn 1: Hào 1..3 (Hạ quái Hạ quẻ kép)
 * Quẻ đơn 2: Hào 4..6 (Thượng quái Hạ quẻ kép)
 * Quẻ đơn 3: Hào 7..9 (Hạ quái Thượng quẻ kép)
 * Quẻ đơn 4: Hào 10..12 (Thượng quái Thượng quẻ kép)
 */
export function evaluateQueDonLienSon(
  base12Lines: number[],
  mutant12Lines: number[],
  dongMask: boolean[],
  qdIndex: number, // 1..4
  rootFam: string
): QueDonMutantDetail {
  const isUpperHalf = qdIndex >= 3;
  const halfStart = isUpperHalf ? 6 : 0;
  const halfIndices = [halfStart, halfStart + 1, halfStart + 2, halfStart + 3, halfStart + 4, halfStart + 5];

  // Các hào của quẻ đơn này
  let haoIndices: number[] = [];
  let isTopInHalf = false;
  let qdTitle = "";

  if (qdIndex === 1) {
    haoIndices = [0, 1, 2];
    isTopInHalf = false;
    qdTitle = "Quẻ Đơn 1 (Hạ quái Hạ)";
  } else if (qdIndex === 2) {
    haoIndices = [3, 4, 5];
    isTopInHalf = true;
    qdTitle = "Quẻ Đơn 2 (Thượng quái Hạ)";
  } else if (qdIndex === 3) {
    haoIndices = [6, 7, 8];
    isTopInHalf = false;
    qdTitle = "Quẻ Đơn 3 (Hạ quái Thượng)";
  } else {
    haoIndices = [9, 10, 11];
    isTopInHalf = true;
    qdTitle = "Quẻ Đơn 4 (Thượng quái Thượng)";
  }

  const haoDongList = haoIndices.filter(i => dongMask[i]).map(i => i + 1);

  // Quẻ đơn gốc
  const origTriVal = (base12Lines[haoIndices[2]] === 1 ? 4 : 0) |
                     (base12Lines[haoIndices[1]] === 1 ? 2 : 0) |
                     (base12Lines[haoIndices[0]] === 1 ? 1 : 0);
  const origTriName = PALACE_NAMES[origTriVal] || "";

  // Quẻ đơn MỚI sau khi động
  const mutTriVal = (mutant12Lines[haoIndices[2]] === 1 ? 4 : 0) |
                    (mutant12Lines[haoIndices[1]] === 1 ? 2 : 0) |
                    (mutant12Lines[haoIndices[0]] === 1 ? 1 : 0);
  const mutTriName = PALACE_NAMES[mutTriVal] || "";

  // Quẻ kép biến chứa quẻ đơn này
  const mutBotVal = (mutant12Lines[halfStart + 2] === 1 ? 4 : 0) |
                    (mutant12Lines[halfStart + 1] === 1 ? 2 : 0) |
                    (mutant12Lines[halfStart + 0] === 1 ? 1 : 0);

  const mutTopVal = (mutant12Lines[halfStart + 5] === 1 ? 4 : 0) |
                    (mutant12Lines[halfStart + 4] === 1 ? 2 : 0) |
                    (mutant12Lines[halfStart + 3] === 1 ? 1 : 0);

  const changedXor = mutTopVal ^ mutBotVal;
  const baseBatSan = XOR_TO_BAT_SAN[changedXor] || "PV";

  const startTriIdx = TIEN_THIEN.indexOf(rootFam);
  const startBsIdx = LIEN_SON_BAT_SAN.indexOf(baseBatSan);

  // Quái biến tương ứng với quẻ đơn đang xét
  const targetTriVal = isTopInHalf ? mutTopVal : mutBotVal;
  const targetTriName = PALACE_NAMES[targetTriVal] || "";
  const targetTriIdx = TIEN_THIEN.indexOf(targetTriName);

  let lsLabel = baseBatSan;
  if (startTriIdx !== -1 && startBsIdx !== -1 && targetTriIdx !== -1) {
    const dist = (targetTriIdx - startTriIdx + 8) % 8;
    lsLabel = LIEN_SON_BAT_SAN[(startBsIdx + dist) % 8];
  }

  const isHung = ["NQ", "TM", "LS", "HH"].includes(lsLabel);
  const lsName = BAT_SAN_FULL[lsLabel]?.name || lsLabel;

  return {
    qdIndex,
    qdTitle,
    haoIndices,
    haoDongList,
    origTriName,
    mutTriName,
    lsLabel,
    lsName,
    isHung
  };
}

/**
 * Phân tích 12 Hào Đơn Lẻ:
 * Khi động 1 trong 3 hào của từng quẻ đơn (tổng cộng 12 trường hợp đơn lẻ).
 * Biến ra quẻ đơn mới tương ứng và tính Liên Sơn Dịch của chính quẻ đơn đó.
 */
export function compute12SingleHaoAnalysis(
  base12Lines: number[],
  rootRedFam: string
): SingleHaoAnalysis[] {
  const branches = getHex12Branches(base12Lines);
  const results: SingleHaoAnalysis[] = [];

  for (let i = 0; i < 12; i++) {
    const qdIndex = i < 3 ? 1 : i < 6 ? 2 : i < 9 ? 3 : 4;
    const qdName = `Quẻ Đơn ${qdIndex}`;

    const singleDongMask = Array(12).fill(false);
    singleDongMask[i] = true;

    const mutantLines = base12Lines.map((v, idx) => (idx === i ? (v === 1 ? 0 : 1) : v));

    const qdDetail = evaluateQueDonLienSon(
      base12Lines,
      mutantLines,
      singleDongMask,
      qdIndex,
      rootRedFam
    );

    // Tính tên quẻ kép thượng / hạ khi động hào này
    const lower6 = mutantLines.slice(0, 6);
    const lowerBotOctal = findOctalIdx(lower6.slice(0, 3));
    const lowerTopOctal = findOctalIdx(lower6.slice(3, 6));
    const hexLowerName = HEXAGRAM_NAMES_LOCAL[`${lowerTopOctal},${lowerBotOctal}`] || "";

    const upper6 = mutantLines.slice(6, 12);
    const upperBotOctal = findOctalIdx(upper6.slice(0, 3));
    const upperTopOctal = findOctalIdx(upper6.slice(3, 6));
    const hexUpperName = HEXAGRAM_NAMES_LOCAL[`${upperTopOctal},${upperBotOctal}`] || "";

    results.push({
      haoNum: i + 1,
      originalIdx: i,
      branch: branches[i] || "",
      qdIndex,
      qdName,
      origTriName: qdDetail.origTriName,
      mutTriName: qdDetail.mutTriName,
      lsLabel: qdDetail.lsLabel,
      lsName: qdDetail.lsName,
      isHung: qdDetail.isHung,
      hexUpperName,
      hexLowerName
    });
  }

  return results;
}

/**
 * Quét toàn bộ 4.096 biến thể theo NGUYÊN TẮC:
 * Khi có hào động trong quẻ đơn nào, quẻ đơn đó biến ra quẻ đơn mới tương ứng.
 * CHỈ tính Liên Sơn Dịch của chính quẻ đơn có hào động đó thôi.
 * Nếu quẻ đơn có hào động đó biến ra Liên Sơn Dịch xấu (NQ, TM, LS, HH) thì ghi nhận quẻ đơn mới và Liên Sơn Dịch xấu.
 */
export const computeAll4096Mutations = (
  base12Lines: number[],
  rootRedFam: string
): {
  items: Mutant12HaoItem[];
  badItems: Mutant12HaoItem[];
  singleAnalysis: SingleHaoAnalysis[];
  stats: AuditStats;
} => {
  const singleAnalysis = compute12SingleHaoAnalysis(base12Lines, rootRedFam);
  const singleBadCount = singleAnalysis.filter(h => h.isHung).length;

  const items: Mutant12HaoItem[] = [];
  const badItems: Mutant12HaoItem[] = [];

  let nqCount = 0;
  let tmCount = 0;
  let lsCount = 0;
  let hhCount = 0;

  const byDongCount: Record<number, number> = {};
  const byHaoBadCount: Record<number, number> = {};
  const trigramList = ["Càn", "Đoài", "Ly", "Chấn", "Tốn", "Khảm", "Cấn", "Khôn"];
  const byTriBadStats: Record<string, TrigramBadStat> = {};

  trigramList.forEach(tri => {
    byTriBadStats[tri] = { triName: tri, total: 0, NQ: 0, TM: 0, LS: 0, HH: 0 };
  });

  for (let k = 0; k <= 12; k++) {
    byDongCount[k] = 0;
  }
  for (let h = 1; h <= 12; h++) {
    byHaoBadCount[h] = 0;
  }

  // Quét từ mask = 1 (bỏ mask = 0 tĩnh vì tĩnh không có hào động) đến mask = 4095
  for (let mask = 0; mask < 4096; mask++) {
    const mutant12Lines: number[] = [];
    const dongHaoList: number[] = [];
    const dongArray: boolean[] = [];
    let dongCount = 0;

    for (let i = 0; i < 12; i++) {
      const isDong = ((mask >> i) & 1) === 1;
      dongArray.push(isDong);
      if (isDong) {
        dongCount++;
        dongHaoList.push(i + 1);
        mutant12Lines.push(base12Lines[i] === 1 ? 0 : 1);
      } else {
        mutant12Lines.push(base12Lines[i]);
      }
    }

    // Lower 6 lines (0..5)
    const lower6 = mutant12Lines.slice(0, 6);
    const pTriLower = getTrigramDetailsLocal(lower6).palaceTri;
    const lowerFam = PALACE_NAMES[pTriLower] || "";
    const lowerBotOctal = findOctalIdx(lower6.slice(0, 3));
    const lowerTopOctal = findOctalIdx(lower6.slice(3, 6));
    const lowerHexName = HEXAGRAM_NAMES_LOCAL[`${lowerTopOctal},${lowerBotOctal}`] || "";

    // Upper 6 lines (6..11)
    const upper6 = mutant12Lines.slice(6, 12);
    const pTriUpper = getTrigramDetailsLocal(upper6).palaceTri;
    const upperFam = PALACE_NAMES[pTriUpper] || "";
    const upperBotOctal = findOctalIdx(upper6.slice(0, 3));
    const upperTopOctal = findOctalIdx(upper6.slice(3, 6));
    const upperHexName = HEXAGRAM_NAMES_LOCAL[`${upperTopOctal},${upperBotOctal}`] || "";

    // Lấy Địa Chi 12 hào
    const branches = getHex12Branches(mutant12Lines);

    // Tính Liên Sơn Dịch cho từng quẻ đơn trong 4 quẻ đơn
    const qd1 = evaluateQueDonLienSon(base12Lines, mutant12Lines, dongArray, 1, rootRedFam);
    const qd2 = evaluateQueDonLienSon(base12Lines, mutant12Lines, dongArray, 2, rootRedFam);
    const qd3 = evaluateQueDonLienSon(base12Lines, mutant12Lines, dongArray, 3, rootRedFam);
    const qd4 = evaluateQueDonLienSon(base12Lines, mutant12Lines, dongArray, 4, rootRedFam);

    const allQd = [qd1, qd2, qd3, qd4];

    // NGUYÊN TẮC: CHỈ xét các quẻ đơn CÓ HÀO ĐỘNG
    const dynamicQdList = allQd.filter(qd => qd.haoDongList.length > 0);

    // Lọc các quẻ đơn có hào động mà biến ra Liên Sơn Dịch XẤU
    const badQueDonList = dynamicQdList.filter(qd => qd.isHung);
    const isBad = badQueDonList.length > 0;

    const badDongHaoList: number[] = [];
    const hungLabelSet = new Set<string>();

    badQueDonList.forEach(qd => {
      hungLabelSet.add(qd.lsLabel);
      qd.haoDongList.forEach(h => {
        if (!badDongHaoList.includes(h)) {
          badDongHaoList.push(h);
        }
      });
    });

    // Dải 12 hào hiển thị
    const ls12Hao: HaoLsInfo[] = [];
    for (let i = 0; i < 12; i++) {
      const qdIdx = i < 3 ? 0 : i < 6 ? 1 : i < 9 ? 2 : 3;
      const qd = allQd[qdIdx];
      const isDong = dongArray[i];

      ls12Hao.push({
        haoNum: i + 1,
        originalIdx: i,
        branch: branches[i] || "",
        label: qd.lsLabel,
        name: qd.lsName,
        isHung: qd.isHung,
        isDong
      });
    }

    const hungLabels = Array.from(hungLabelSet);

    if (hungLabelSet.has("NQ")) nqCount++;
    if (hungLabelSet.has("TM")) tmCount++;
    if (hungLabelSet.has("LS")) lsCount++;
    if (hungLabelSet.has("HH")) hhCount++;

    const item: Mutant12HaoItem = {
      mask,
      dongCount,
      dongHaoList,
      upperHexName,
      upperFam,
      lowerHexName,
      lowerFam,
      ls12Hao,
      badQueDonList,
      badDongHaoList,
      hungLabels,
      isBad,
      mutant12Lines
    };

    items.push(item);
    if (isBad) {
      badItems.push(item);
      byDongCount[dongCount] = (byDongCount[dongCount] || 0) + 1;
      dongHaoList.forEach(h => {
        byHaoBadCount[h] = (byHaoBadCount[h] || 0) + 1;
      });

      badQueDonList.forEach(qd => {
        const tri = qd.mutTriName;
        const label = qd.lsLabel as "NQ" | "TM" | "LS" | "HH";
        if (byTriBadStats[tri]) {
          byTriBadStats[tri].total++;
          if (byTriBadStats[tri][label] !== undefined) {
            byTriBadStats[tri][label]++;
          }
        }
      });
    }
  }

  // Sắp xếp danh sách biến xấu tuần tự:
  // 1. Theo số lượng hào động: Động 1 hào -> Động 2 hào -> ... -> Động 12 hào
  // 2. Với cùng số lượng hào động: theo thứ tự hào từ nhỏ đến lớn (1,2 -> 1,3 -> 1,4 ... -> 2,3 -> 2,4 ...)
  badItems.sort((a, b) => {
    if (a.dongCount !== b.dongCount) {
      return a.dongCount - b.dongCount;
    }
    for (let i = 0; i < a.dongHaoList.length; i++) {
      if (a.dongHaoList[i] !== b.dongHaoList[i]) {
        return a.dongHaoList[i] - b.dongHaoList[i];
      }
    }
    return 0;
  });

  return {
    items,
    badItems,
    singleAnalysis,
    stats: {
      total: 4096,
      badCount: badItems.length,
      goodCount: 4096 - badItems.length,
      nqCount,
      tmCount,
      lsCount,
      hhCount,
      byDongCount,
      byHaoBadCount,
      singleBadCount,
      byTriBadStats
    }
  };
};

interface MuoiHaiHaoAuditProps {
  base12Lines: number[];
  rootRedFam: string;
  onApplyDong: (dongMask: boolean[]) => void;
  currentDong: boolean[];
  effectiveUpperHexName: string;
  effectiveLowerHexName: string;
}

export const MuoiHaiHaoAudit: React.FC<MuoiHaiHaoAuditProps> = ({
  base12Lines,
  rootRedFam,
  effectiveUpperHexName,
  effectiveLowerHexName
}) => {
  const [badFilter, setBadFilter] = useState<"all_bad" | "NQ" | "TM" | "LS" | "HH">("all_bad");
  const [dongCountFilter, setDongCountFilter] = useState<number | "all">("all");
  const [selectedMutTriFilter, setSelectedMutTriFilter] = useState<string | "all">("all");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(20);
  const [copiedNotification, setCopiedNotification] = useState<boolean>(false);

  // States cho Chế Hóa T.B.S
  const [showTbsRemedy, setShowTbsRemedy] = useState<boolean>(true);
  const [tbsSelectedTri, setTbsSelectedTri] = useState<string>("Càn");
  const [tbsSelectedHung, setTbsSelectedHung] = useState<"all" | "NQ" | "TM" | "LS" | "HH">("all");

  // Tính toán kiểm tra theo đúng nguyên tắc người dùng yêu cầu
  const auditData = useMemo(() => {
    return computeAll4096Mutations(base12Lines, rootRedFam);
  }, [base12Lines, rootRedFam]);

  const { stats, badItems } = auditData;

  // Tính toán danh sách Chế Hóa T.B.S cho các quẻ đơn
  const tbsRemedyList = useMemo(() => {
    const trigramsToProcess = tbsSelectedTri === "all" 
      ? ["Càn", "Đoài", "Ly", "Chấn", "Tốn", "Khảm", "Cấn", "Khôn"]
      : [tbsSelectedTri];

    const hungList = tbsSelectedHung === "all" 
      ? HUNG_REMEDY_CONFIG 
      : HUNG_REMEDY_CONFIG.filter(h => h.label === tbsSelectedHung);

    const items: Array<{
      triName: string;
      hungLabel: "NQ" | "TM" | "LS" | "HH";
      hungName: string;
      badgeColor: string;
      topTriVal: number;
      botTriVal: number;
      badHexName: string;
      cureTopVal: number;
      cureBotVal: number;
      cureHexName: string;
      amBinVal: number;
      count: number;
      itemTotalScore: number;
    }> = [];

    trigramsToProcess.forEach((tri) => {
      const topTriVal = NAME_TO_TRI[tri] ?? 7;
      hungList.forEach((h) => {
        const botTriVal = topTriVal ^ h.xor;
        const { cureTop, cureBot } = getTbsCure(topTriVal, botTriVal);
        const badHexName = getHexagramNameFromTri(topTriVal, botTriVal);
        const cureHexName = getHexagramNameFromTri(cureTop, cureBot);
        const amBinVal = getAmBinVal(cureTop, cureBot);
        const count = stats.byTriBadStats[tri]?.[h.label] || 0;
        const itemTotalScore = amBinVal * count;

        items.push({
          triName: tri,
          hungLabel: h.label,
          hungName: h.name,
          badgeColor: h.badgeColor,
          topTriVal,
          botTriVal,
          badHexName,
          cureTopVal: cureTop,
          cureBotVal: cureBot,
          cureHexName,
          amBinVal,
          count,
          itemTotalScore,
        });
      });
    });

    return items;
  }, [tbsSelectedTri, tbsSelectedHung, stats.byTriBadStats]);

  // Tổng điểm Âm Nhị Phân gốc của các quẻ giải đang lọc
  const totalTbsAmBin = useMemo(() => {
    return tbsRemedyList.reduce((acc, curr) => acc + curr.amBinVal, 0);
  }, [tbsRemedyList]);

  // Tổng Điểm Chế Hóa của danh sách đang xem: ∑(Âm Nhị Phân × Số Lần Biến)
  const currentTbsTotalScore = useMemo(() => {
    return tbsRemedyList.reduce((acc, curr) => acc + curr.itemTotalScore, 0);
  }, [tbsRemedyList]);

  // Tổng số lượt biến xấu đang xem
  const currentTbsTotalCount = useMemo(() => {
    return tbsRemedyList.reduce((acc, curr) => acc + curr.count, 0);
  }, [tbsRemedyList]);

  // Bảng tổng hợp điểm Chế Hóa của từng Quẻ Đơn (đủ cả 8 quẻ)
  const trigramRemedySummary = useMemo(() => {
    const list = ["Càn", "Đoài", "Ly", "Chấn", "Tốn", "Khảm", "Cấn", "Khôn"];
    const summaries: Record<string, {
      totalScore: number;
      totalCount: number;
      details: Array<{
        hungLabel: "NQ" | "TM" | "LS" | "HH";
        hungName: string;
        amBinVal: number;
        count: number;
        score: number;
      }>;
    }> = {};

    let grandScore = 0;
    let grandCount = 0;

    list.forEach(tri => {
      const topTriVal = NAME_TO_TRI[tri] ?? 7;
      let triScore = 0;
      let triCount = 0;
      const details: Array<{
        hungLabel: "NQ" | "TM" | "LS" | "HH";
        hungName: string;
        amBinVal: number;
        count: number;
        score: number;
      }> = [];

      HUNG_REMEDY_CONFIG.forEach(h => {
        const botTriVal = topTriVal ^ h.xor;
        const { cureTop, cureBot } = getTbsCure(topTriVal, botTriVal);
        const amBinVal = getAmBinVal(cureTop, cureBot);
        const count = stats.byTriBadStats[tri]?.[h.label] || 0;
        const score = amBinVal * count;
        triScore += score;
        triCount += count;
        details.push({
          hungLabel: h.label,
          hungName: h.name,
          amBinVal,
          count,
          score
        });
      });

      summaries[tri] = {
        totalScore: triScore,
        totalCount: triCount,
        details
      };
      grandScore += triScore;
      grandCount += triCount;
    });

    return { summaries, grandScore, grandCount };
  }, [stats.byTriBadStats]);

  // Lọc danh sách biến xấu (đã được sắp xếp từ động 1 hào đến động 12 hào)
  const filteredBadItems = useMemo(() => {
    let result = badItems;

    // 1. Filter theo loại Bát San Hung
    if (["NQ", "TM", "LS", "HH"].includes(badFilter)) {
      result = result.filter(item => item.hungLabels.includes(badFilter));
    }

    // 2. Filter theo số lượng hào động (1..12)
    if (dongCountFilter !== "all") {
      result = result.filter(item => item.dongCount === dongCountFilter);
    }

    // 3. Filter theo Quẻ Đơn Biến (Càn, Đoài, Ly, Chấn, Tốn, Khảm, Cấn, Khôn)
    if (selectedMutTriFilter !== "all") {
      result = result.filter(item => item.badQueDonList.some(qd => qd.mutTriName === selectedMutTriFilter));
    }

    return result;
  }, [badItems, badFilter, dongCountFilter, selectedMutTriFilter]);

  // Phân trang
  const totalPages = Math.ceil(filteredBadItems.length / pageSize) || 1;
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredBadItems.slice(start, start + pageSize);
  }, [filteredBadItems, currentPage, pageSize]);

  const handleExportText = () => {
    let content = `=== DANH SÁCH CÁC BIẾN CÓ LIÊN SƠN DỊCH XẤU (TRÌNH BÀY TỪ ĐỘNG 1 HÀO ĐẾN 12 HÀO) ===\n`;
    content += `Quẻ 12 Hào Gốc: ${effectiveUpperHexName} (Thượng) / ${effectiveLowerHexName} (Hạ) | Họ Chủ: ${rootRedFam}\n`;
    content += `Nguyên tắc: Khi động 1 trong 3 hào của 1 quẻ đơn, biến ra quẻ đơn mới tương ứng. Nếu ra Liên Sơn Dịch xấu (NQ, TM, LS, HH) thì ghi nhận, chỉ tính Liên Sơn Dịch của chính quẻ đơn đó theo họ chủ ${rootRedFam}.\n\n`;

    content += `Tổng cộng: ${filteredBadItems.length} biến xấu được lọc.\n\n`;

    filteredBadItems.forEach((item, idx) => {
      const dongText = `Động ${item.dongCount} hào (Hào: ${item.dongHaoList.join(", ")})`;
      const badListText = item.badQueDonList.map(qd => `${qd.origTriName} → ${qd.mutTriName} [${qd.lsLabel}]`).join("; ");
      content += `${idx + 1}. [${dongText}] => ${badListText}\n`;
    });

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `danh_sach_bien_lien_son_xau_${rootRedFam}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopySummary = () => {
    const summaryText = `Quẻ 12 Hào: ${effectiveUpperHexName}/${effectiveLowerHexName} (Họ Chủ ${rootRedFam}):\n- Tổng số biến có Quẻ Đơn động ra Liên Sơn Xấu: ${stats.badCount} biến.\n- Động 1 hào: ${stats.byDongCount[1] || 0} biến | Động 2 hào: ${stats.byDongCount[2] || 0} biến | Động 3 hào: ${stats.byDongCount[3] || 0} biến ... | Động 12 hào: ${stats.byDongCount[12] || 0} biến.\n- Bát san xấu: NQ: ${stats.nqCount}, TM: ${stats.tmCount}, LS: ${stats.lsCount}, HH: ${stats.hhCount}.`;
    navigator.clipboard.writeText(summaryText);
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 2500);
  };

  return (
    <div id="kiem-tra-4096-bien-section" className="w-full bg-white/95 border border-amber-300/80 rounded-2xl p-2.5 sm:p-5 shadow-md flex flex-col gap-3 sm:gap-4">
      {/* Header Section */}
      <div className="flex items-center justify-between gap-3 border-b border-amber-200/80 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 to-amber-700 text-white flex items-center justify-center shadow-xs shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-black text-amber-950 uppercase tracking-tight">
              Danh Sách Biến Quẻ Có Liên Sơn Dịch Xấu ({stats.badCount} biến)
            </h3>
          </div>
        </div>
      </div>

      {/* Overview Statistics Banner */}
      <div className="bg-gradient-to-r from-amber-50 via-rose-50/50 to-amber-50/80 p-2.5 sm:p-3 rounded-xl border border-amber-200 shadow-2xs flex flex-col gap-2">
        <div className="flex items-center justify-between pb-1.5 border-b border-amber-200/70">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="text-[10.5px] sm:text-xs font-black uppercase text-amber-950 tracking-wide">Tổng Biến Xấu:</span>
            <span className="text-sm sm:text-base font-black text-red-700 font-mono">{stats.badCount}</span>
            <span className="text-[10px] sm:text-[11px] text-slate-400 font-mono">/ 4096</span>
          </div>
          <span className="text-[9.5px] sm:text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-800 border border-red-200 font-mono">
            {((stats.badCount / 4096) * 100).toFixed(1)}% biến thể
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1.5 sm:gap-2 text-center">
          <div className="p-1.5 sm:p-2 rounded-lg bg-white/95 border border-red-200 shadow-2xs flex flex-col items-center">
            <span className="text-[10px] sm:text-[11px] text-red-700 font-black uppercase">NQ</span>
            <span className="text-xs sm:text-sm font-black text-red-950 font-mono mt-0.5">{stats.nqCount}</span>
            <span className="text-[8.5px] text-slate-500 font-medium">Ngũ Quỷ</span>
          </div>

          <div className="p-1.5 sm:p-2 rounded-lg bg-white/95 border border-rose-200 shadow-2xs flex flex-col items-center">
            <span className="text-[10px] sm:text-[11px] text-rose-700 font-black uppercase">TM</span>
            <span className="text-xs sm:text-sm font-black text-rose-950 font-mono mt-0.5">{stats.tmCount}</span>
            <span className="text-[8.5px] text-slate-500 font-medium">Tuyệt Mạng</span>
          </div>

          <div className="p-1.5 sm:p-2 rounded-lg bg-white/95 border border-orange-200 shadow-2xs flex flex-col items-center">
            <span className="text-[10px] sm:text-[11px] text-orange-700 font-black uppercase">LS</span>
            <span className="text-xs sm:text-sm font-black text-orange-950 font-mono mt-0.5">{stats.lsCount}</span>
            <span className="text-[8.5px] text-slate-500 font-medium">Lục Sát</span>
          </div>

          <div className="p-1.5 sm:p-2 rounded-lg bg-white/95 border border-amber-200 shadow-2xs flex flex-col items-center">
            <span className="text-[10px] sm:text-[11px] text-amber-800 font-black uppercase">HH</span>
            <span className="text-xs sm:text-sm font-black text-amber-950 font-mono mt-0.5">{stats.hhCount}</span>
            <span className="text-[8.5px] text-slate-500 font-medium">Họa Hại</span>
          </div>
        </div>
      </div>

      {/* Trigram Bad Stats Breakdown: Càn, Đoài, Ly, Chấn, Tốn, Khảm, Cấn, Khôn */}
      <div className="flex flex-col gap-2 p-3 bg-rose-50/50 rounded-xl border border-rose-200">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="text-[11px] font-black text-rose-950 uppercase flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-rose-700" />
            Thống Kê Quẻ Đơn Biến Có Liên Sơn Dịch Xấu (Theo Từng Quẻ Đơn):
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowTbsRemedy(prev => !prev)}
              className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs border ${
                showTbsRemedy 
                  ? "bg-rose-700 text-white border-rose-800 ring-2 ring-rose-300" 
                  : "bg-white text-rose-800 border-rose-300 hover:bg-rose-100"
              }`}
            >
              <Sparkles className={`w-3.5 h-3.5 ${showTbsRemedy ? "text-amber-300" : "text-rose-600"}`} />
              <span>Chế Hóa T.B.S {showTbsRemedy ? "(Đang Mở)" : "(Mở Xem)"}</span>
            </button>

            {selectedMutTriFilter !== "all" && (
              <button
                onClick={() => {
                  setSelectedMutTriFilter("all");
                  setCurrentPage(1);
                }}
                className="text-[10.5px] font-bold text-red-700 hover:underline cursor-pointer bg-white/80 px-2 py-0.5 rounded border border-rose-200"
              >
                Bỏ lọc quẻ đơn (Xem tất cả)
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {["Càn", "Đoài", "Ly", "Chấn", "Tốn", "Khảm", "Cấn", "Khôn"].map((tri) => {
            const data = stats.byTriBadStats?.[tri] || { total: 0, NQ: 0, TM: 0, LS: 0, HH: 0 };
            const isSelected = selectedMutTriFilter === tri;
            const isTbsSelected = tbsSelectedTri === tri && showTbsRemedy;

            return (
              <div
                key={tri}
                onClick={() => {
                  if (data.total > 0) {
                    setSelectedMutTriFilter(isSelected ? "all" : tri);
                    setTbsSelectedTri(tri);
                    setShowTbsRemedy(true);
                    setCurrentPage(1);
                  }
                }}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between shadow-2xs ${
                  isSelected
                    ? "bg-rose-100/90 border-red-500 ring-2 ring-red-400 shadow-xs"
                    : isTbsSelected
                    ? "bg-amber-50/90 border-amber-400 ring-2 ring-amber-300"
                    : data.total > 0
                    ? "bg-white border-rose-200/90 hover:border-rose-400 hover:shadow-xs hover:-translate-y-0.5"
                    : "bg-slate-50/80 border-slate-200 opacity-60 cursor-default"
                }`}
              >
                <div className="flex items-center justify-between border-b border-rose-100 pb-1.5 mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="font-black text-sm text-slate-900">{tri}</span>
                    {isTbsSelected && (
                      <span className="text-[8px] font-black text-amber-800 bg-amber-200/90 px-1 py-0.2 rounded font-mono">
                        T.B.S
                      </span>
                    )}
                  </div>
                  <span className={`text-[10.5px] font-mono font-black px-1.5 py-0.5 rounded-md shadow-2xs ${
                    data.total > 0 ? "bg-rose-600 text-white" : "bg-slate-200 text-slate-600"
                  }`}>
                    {data.total}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-1 text-[10px]">
                  <div 
                    onClick={(e) => {
                      e.stopPropagation();
                      setTbsSelectedTri(tri);
                      setTbsSelectedHung("NQ");
                      setShowTbsRemedy(true);
                    }}
                    className="flex items-center justify-between bg-red-50/80 border border-red-100/80 text-red-900 hover:bg-red-100 px-1.5 py-0.5 rounded-md cursor-pointer transition-colors"
                    title={`Xem Chế Hóa T.B.S cho ${tri} - Ngũ Quỷ`}
                  >
                    <span className="font-bold">NQ</span>
                    <span className="font-mono font-black">{data.NQ}</span>
                  </div>
                  <div 
                    onClick={(e) => {
                      e.stopPropagation();
                      setTbsSelectedTri(tri);
                      setTbsSelectedHung("TM");
                      setShowTbsRemedy(true);
                    }}
                    className="flex items-center justify-between bg-rose-50/80 border border-rose-100/80 text-rose-900 hover:bg-rose-100 px-1.5 py-0.5 rounded-md cursor-pointer transition-colors"
                    title={`Xem Chế Hóa T.B.S cho ${tri} - Tuyệt Mạng`}
                  >
                    <span className="font-bold">TM</span>
                    <span className="font-mono font-black">{data.TM}</span>
                  </div>
                  <div 
                    onClick={(e) => {
                      e.stopPropagation();
                      setTbsSelectedTri(tri);
                      setTbsSelectedHung("LS");
                      setShowTbsRemedy(true);
                    }}
                    className="flex items-center justify-between bg-orange-50/80 border border-orange-100/80 text-orange-900 hover:bg-orange-100 px-1.5 py-0.5 rounded-md cursor-pointer transition-colors"
                    title={`Xem Chế Hóa T.B.S cho ${tri} - Lục Sát`}
                  >
                    <span className="font-bold">LS</span>
                    <span className="font-mono font-black">{data.LS}</span>
                  </div>
                  <div 
                    onClick={(e) => {
                      e.stopPropagation();
                      setTbsSelectedTri(tri);
                      setTbsSelectedHung("HH");
                      setShowTbsRemedy(true);
                    }}
                    className="flex items-center justify-between bg-amber-50/80 border border-amber-100/80 text-amber-900 hover:bg-amber-100 px-1.5 py-0.5 rounded-md cursor-pointer transition-colors"
                    title={`Xem Chế Hóa T.B.S cho ${tri} - Họa Hại`}
                  >
                    <span className="font-bold">HH</span>
                    <span className="font-mono font-black">{data.HH}</span>
                  </div>
                </div>

                {/* Điểm tổng chế hóa của riêng quẻ đơn này */}
                {showTbsRemedy && (
                  <div className="mt-1.5 pt-1 border-t border-rose-100/90 flex items-center justify-between text-[9.5px]">
                    <span className="text-amber-800 font-bold">Điểm TBS:</span>
                    <span className="font-mono font-black text-rose-800 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200 shadow-2xs">
                      {trigramRemedySummary.summaries[tri]?.totalScore.toLocaleString("vi-VN") || 0}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* KHU VỰC CHẾ HÓA T.B.S (TAM BÁT SAN) */}
        {showTbsRemedy && (
          <div className="mt-3 pt-3 border-t border-rose-200/80 flex flex-col gap-3">
            {/* Thanh điều khiển Chế Hóa T.B.S */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 bg-white/95 rounded-xl border border-rose-200 shadow-2xs">
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-black text-rose-950 uppercase tracking-wide flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    Chế Hóa T.B.S Quẻ Đơn Bị Xấu
                  </span>
                  <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-1.5 py-0.2 rounded-full border border-amber-200">
                    Tam Bát San Dịch
                  </span>
                </div>
                <span className="text-[10px] text-slate-500 font-medium mt-0.5">
                  Quẻ đơn bị xấu làm Thượng Quái phối Hạ Quái tạo thành quẻ phạm, sau đó áp dụng phép Chế Hóa T.B.S
                </span>
              </div>

              {/* Bộ lọc chọn nhanh Quẻ Đơn */}
              <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
                <button
                  onClick={() => setTbsSelectedTri("all")}
                  className={`px-2 py-1 rounded-md text-[11px] font-bold transition-all shrink-0 cursor-pointer ${
                    tbsSelectedTri === "all"
                      ? "bg-rose-800 text-white shadow-2xs"
                      : "bg-rose-50 text-rose-800 hover:bg-rose-100 border border-rose-200"
                  }`}
                >
                  Tất cả (8 Quẻ)
                </button>
                {["Càn", "Đoài", "Ly", "Chấn", "Tốn", "Khảm", "Cấn", "Khôn"].map((tri) => (
                  <button
                    key={tri}
                    onClick={() => setTbsSelectedTri(tri)}
                    className={`px-2 py-1 rounded-md text-[11px] font-bold transition-all shrink-0 cursor-pointer ${
                      tbsSelectedTri === tri
                        ? "bg-rose-800 text-white shadow-2xs"
                        : "bg-white text-slate-700 hover:bg-rose-50 border border-rose-200"
                    }`}
                  >
                    {tri}
                  </button>
                ))}
              </div>
            </div>

            {/* Thanh lọc loại Hung */}
            <div className="flex items-center justify-between flex-wrap gap-2 px-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-bold text-slate-600">Loại Hung Sát:</span>
                <button
                  onClick={() => setTbsSelectedHung("all")}
                  className={`px-2 py-0.5 rounded text-[10.5px] font-bold transition-colors cursor-pointer ${
                    tbsSelectedHung === "all"
                      ? "bg-slate-800 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  Tất cả (4 Loại)
                </button>
                {HUNG_REMEDY_CONFIG.map((h) => (
                  <button
                    key={h.label}
                    onClick={() => setTbsSelectedHung(h.label)}
                    className={`px-2 py-0.5 rounded text-[10.5px] font-bold transition-colors cursor-pointer border ${
                      tbsSelectedHung === h.label
                        ? "bg-rose-700 text-white border-rose-800 shadow-2xs"
                        : `${h.badgeColor} hover:opacity-80`
                    }`}
                  >
                    {h.label} - {h.name}
                  </button>
                ))}
              </div>

              {/* Thống kê nhanh Cát Khúc & Tổng Điểm */}
              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 bg-amber-50 px-2 py-1 rounded-lg border border-amber-200">
                  <span className="text-[10.5px] font-bold text-slate-500 uppercase tracking-tight">
                    Cát Khúc ({tbsRemedyList.length} quẻ):
                  </span>
                  <span className="text-xs font-black font-mono text-amber-800">
                    {totalTbsAmBin}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 bg-gradient-to-r from-rose-50 to-amber-50 px-2.5 py-1 rounded-lg border border-rose-300 shadow-2xs">
                  <span className="text-[11px] font-black text-rose-950 uppercase tracking-tight">
                    Tổng Điểm Chế Hóa:
                  </span>
                  <span className="text-sm font-black font-mono text-rose-800 bg-white px-2 py-0.2 rounded border border-rose-200 shadow-2xs">
                    {currentTbsTotalScore.toLocaleString("vi-VN")}
                  </span>
                </div>
              </div>
            </div>

            {/* Danh sách các cặp thẻ Chế Hóa T.B.S */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {tbsRemedyList.map((item, idx) => (
                <div
                  key={`${item.triName}-${item.hungLabel}-${idx}`}
                  className="p-3 rounded-2xl bg-white border border-rose-200 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between relative group hover:border-rose-300"
                >
                  {/* Header thẻ */}
                  <div className="flex items-center justify-between border-b border-rose-100 pb-2 mb-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-black text-slate-900 bg-slate-100 px-1.5 py-0.5 rounded-md">
                        {item.triName}
                      </span>
                      <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-md border ${item.badgeColor}`}>
                        {item.hungLabel} - {item.hungName}
                      </span>
                    </div>
                    <span className="text-[10.5px] font-mono font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                      {item.count} biến
                    </span>
                  </div>

                  {/* Body thẻ: 2 Quẻ mini đối chiếu */}
                  <div className="flex items-center justify-between gap-1 py-1.5 px-0.5 bg-slate-50/50 rounded-xl border border-rose-100/60 my-1">
                    {/* Quẻ Phạm Sát */}
                    <div className="flex flex-col items-center flex-1">
                      <AuditMiniHexagram
                        topTri={item.topTriVal}
                        botTri={item.botTriVal}
                        badge={`${item.triName} · ${item.hungLabel}`}
                        badgeColor={item.badgeColor}
                        title={item.badHexName}
                      />
                      <span className="text-[9.5px] text-slate-500 font-bold text-center mt-1">
                        {item.triName}/{TRI_VAL_TO_NAME[item.botTriVal]}
                      </span>
                    </div>

                    {/* Mũi tên chế hóa */}
                    <div className="flex flex-col items-center gap-1 px-0.5 shrink-0">
                      <span className="text-[8px] font-black text-emerald-700 bg-emerald-100 border border-emerald-200 px-1.5 py-0.2 rounded-full uppercase tracking-tight">
                        Chế Hóa
                      </span>
                      <div className="p-1 rounded-full bg-rose-100 text-rose-600 shadow-2xs">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-[7.5px] font-black text-amber-800 font-mono">T.B.S</span>
                    </div>

                    {/* Quẻ Hóa Giải T.B.S */}
                    <div className="flex flex-col items-center flex-1">
                      <AuditMiniHexagram
                        topTri={item.cureTopVal}
                        botTri={item.cureBotVal}
                        badge="Quẻ Giải"
                        badgeColor="bg-emerald-100 text-emerald-900 border-emerald-200"
                        title={item.cureHexName}
                        showAmBin={true}
                        amBinValue={item.amBinVal}
                      />
                      <span className="text-[9.5px] text-emerald-700 font-bold text-center mt-1">
                        {TRI_VAL_TO_NAME[item.cureTopVal]}/{TRI_VAL_TO_NAME[item.cureBotVal]}
                      </span>
                    </div>
                  </div>

                  {/* Khối tính tổng chế hóa cho riêng thẻ này: Âm Nhị Phân x Số biến */}
                  <div className="mt-2 p-2 bg-gradient-to-r from-amber-50/90 via-rose-50/70 to-amber-50/90 rounded-xl border border-amber-200/90 shadow-2xs flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">
                        Tính Điểm Chế Hóa:
                      </span>
                      <span className="text-[10.5px] font-mono font-bold text-amber-900">
                        {item.amBinVal} × {item.count} biến
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs sm:text-sm font-black font-mono text-rose-800 bg-white px-2 py-0.5 rounded-lg border border-rose-300 shadow-2xs">
                        = {item.itemTotalScore.toLocaleString("vi-VN")}
                      </span>
                    </div>
                  </div>

                  {/* Footer thẻ: Nút lọc nhanh */}
                  <div className="mt-2.5 pt-2 border-t border-dashed border-rose-100 flex items-center justify-between">
                    <span className="text-[10px] text-slate-600 font-medium">
                      Âm Nhị Phân: <strong className="text-amber-800 font-mono font-black text-xs">{item.amBinVal}</strong>
                    </span>
                    <button
                      onClick={() => {
                        setSelectedMutTriFilter(item.triName);
                        setBadFilter(item.hungLabel);
                        setCurrentPage(1);
                      }}
                      className="text-[10px] font-bold text-rose-700 bg-rose-50 hover:bg-rose-600 hover:text-white px-2 py-1 rounded-lg border border-rose-200 transition-all cursor-pointer flex items-center gap-1"
                    >
                      <span>Xem {item.count} biến</span>
                      <ArrowRight className="w-2.5 h-2.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Khối tổng chỉ số Cát Khúc toàn diện & Phép tính cộng dồn kết quả cuối cùng */}
            <div className="p-3.5 bg-gradient-to-br from-rose-50 via-amber-50/90 to-rose-50 rounded-2xl border border-rose-200 flex flex-col gap-3 shadow-2xs">
              {/* Header Tổng Điểm */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-rose-200/80">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-gradient-to-br from-rose-600 to-amber-600 text-white shadow-xs">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm sm:text-base font-black text-rose-950 uppercase">
                        Kết Quả Chế Hóa Cuối Cùng ({tbsSelectedTri === "all" ? "Tất Cả 8 Quẻ Đơn" : `Quẻ ${tbsSelectedTri}`})
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200 font-mono">
                        {currentTbsTotalCount.toLocaleString("vi-VN")} lượt biến
                      </span>
                    </div>
                    <span className="text-[10.5px] text-slate-500 mt-0.5">
                      Công thức: Lấy từng chỉ số Âm Nhị Phân của quẻ chế hóa nhân với số lần xuất hiện tương ứng, sau đó cộng tổng lại với nhau.
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto bg-white px-3 py-1.5 rounded-xl border border-rose-300 shadow-xs">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tổng Điểm:</span>
                  <span className="text-xl sm:text-2xl font-black font-mono text-rose-700">
                    {currentTbsTotalScore.toLocaleString("vi-VN")}
                  </span>
                </div>
              </div>

              {/* Chi tiết phép cộng dồn nếu đang xem 1 quẻ cụ thể */}
              {tbsSelectedTri !== "all" && trigramRemedySummary.summaries[tbsSelectedTri] && (
                <div className="p-3 bg-white/90 rounded-xl border border-rose-100 flex flex-col gap-2">
                  <span className="text-[11px] font-black text-slate-700 uppercase tracking-tight">
                    Chi Tiết Phép Tính Cộng Dồn Quẻ {tbsSelectedTri}:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    {trigramRemedySummary.summaries[tbsSelectedTri].details.map((d) => (
                      <div key={d.hungLabel} className="p-2 rounded-lg bg-rose-50/60 border border-rose-200/80 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-800">{d.hungLabel}:</span>
                          <span className="font-mono text-slate-600">{d.amBinVal} × {d.count}</span>
                        </div>
                        <span className="font-mono font-black text-rose-800">
                          = {d.score.toLocaleString("vi-VN")}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-dashed border-rose-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-600 font-medium">
                      Tổng Quẻ {tbsSelectedTri} = {trigramRemedySummary.summaries[tbsSelectedTri].details.map(d => d.score.toLocaleString("vi-VN")).join(" + ")}
                    </span>
                    <span className="font-mono font-black text-sm text-rose-800 bg-rose-100 px-2 py-0.5 rounded-md">
                      = {trigramRemedySummary.summaries[tbsSelectedTri].totalScore.toLocaleString("vi-VN")} điểm
                    </span>
                  </div>
                </div>
              )}

              {/* Bảng tổng hợp đối chiếu toàn diện cả 8 Quẻ Đơn */}
              <div className="p-3 bg-white/95 rounded-xl border border-rose-200/90 flex flex-col gap-2 shadow-2xs">
                <div className="flex items-center justify-between flex-wrap gap-1">
                  <span className="text-[11px] font-black text-slate-800 uppercase flex items-center gap-1">
                    Bảng Thống Kê Tổng Kết Chế Hóa 8 Quẻ Đơn (Cộng Tổng Toàn Bộ):
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    (Nhấp vào từng quẻ để xem chi tiết quẻ đó)
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                  {["Càn", "Đoài", "Ly", "Chấn", "Tốn", "Khảm", "Cấn", "Khôn"].map((tri) => {
                    const sm = trigramRemedySummary.summaries[tri];
                    const isCur = tbsSelectedTri === tri;
                    return (
                      <div
                        key={tri}
                        onClick={() => setTbsSelectedTri(tri)}
                        className={`p-2 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                          isCur
                            ? "bg-rose-100/90 border-rose-500 ring-2 ring-rose-400 shadow-xs"
                            : "bg-slate-50/70 border-slate-200 hover:border-rose-300 hover:bg-rose-50/50"
                        }`}
                      >
                        <div className="flex items-center justify-between pb-1 border-b border-rose-100 mb-1">
                          <span className="text-xs font-black text-slate-900">{tri}</span>
                          <span className="text-[9.5px] font-mono text-slate-500">{sm?.totalCount} biến</span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-black font-mono text-rose-800">
                            {sm?.totalScore.toLocaleString("vi-VN")}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* DÒNG TỔNG CỘNG TOÀN BỘ KẾT QUẢ CUỐI CÙNG */}
                <div className="mt-1 p-2.5 bg-gradient-to-r from-rose-600 via-rose-700 to-amber-700 text-white rounded-xl shadow-xs flex flex-col sm:flex-row items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                    <span className="text-xs sm:text-sm font-black uppercase tracking-wide">
                      TỔNG KẾT QUẢ CUỐI CÙNG (CỘNG TẤT CẢ 8 QUẺ):
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-rose-200 font-mono">
                      ({trigramRemedySummary.grandCount.toLocaleString("vi-VN")} lượt biến xấu)
                    </span>
                    <span className="text-lg sm:text-2xl font-black font-mono bg-white text-rose-900 px-3 py-0.5 rounded-lg shadow-xs">
                      {trigramRemedySummary.grandScore.toLocaleString("vi-VN")} ĐIỂM
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quick Filter: Số Lượng Hào Động (1 -> 12 Hào) */}
      <div className="flex flex-col gap-2 p-2.5 sm:p-3 bg-amber-50/60 rounded-xl border border-amber-200/80 shadow-2xs">
        <div className="flex items-center justify-between pb-1 border-b border-amber-200/50">
          <span className="text-[11px] sm:text-xs font-black text-amber-950 uppercase flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-amber-700" />
            Lọc Theo Số Lượng Hào Động
          </span>
          <button
            type="button"
            onClick={() => {
              setDongCountFilter("all");
              setCurrentPage(1);
            }}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              dongCountFilter === "all"
                ? "bg-amber-900 text-white shadow-2xs ring-1 ring-amber-950"
                : "bg-white text-slate-700 hover:bg-amber-100 border border-amber-200"
            }`}
          >
            <span>Tất cả</span>
            <span className={`text-[10px] font-mono font-black px-1 py-0.2 rounded ${
              dongCountFilter === "all" ? "bg-amber-950 text-amber-100" : "bg-amber-100 text-amber-900"
            }`}>
              {stats.badCount}
            </span>
          </button>
        </div>

        {/* 12 Hào dạng lưới 4 cột đều tăm tắp trên điện thoại, 6 cột trên tablet, 12 cột trên PC */}
        <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 gap-1.5">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((num) => {
            const count = stats.byDongCount[num] || 0;
            const isSelected = dongCountFilter === num;

            return (
              <button
                key={num}
                type="button"
                onClick={() => {
                  setDongCountFilter(isSelected ? "all" : num);
                  setCurrentPage(1);
                }}
                className={`py-1.5 px-1 rounded-lg text-center transition-all cursor-pointer flex flex-col items-center justify-center border shadow-2xs ${
                  isSelected
                    ? "bg-red-700 text-white border-red-800 ring-2 ring-red-300"
                    : count > 0
                    ? "bg-white text-slate-800 hover:bg-red-50/80 border-slate-200 hover:border-red-300"
                    : "bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed"
                }`}
                disabled={count === 0}
              >
                <span className={`text-[10px] sm:text-[11px] font-bold ${isSelected ? "text-white" : "text-slate-600"}`}>
                  {num} Hào
                </span>
                <span className={`text-[10.5px] sm:text-xs font-black font-mono leading-tight mt-0.5 ${
                  isSelected ? "text-amber-200 font-extrabold" : "text-red-700"
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count & Pagination Header */}
      <div className="flex items-center justify-between text-xs text-slate-600 px-1">
        <span>
          Hiển thị <strong className="text-red-700 font-black">{filteredBadItems.length}</strong> biến xấu (Trang {currentPage} / {totalPages})
        </span>
        <div className="flex items-center gap-2">
          <span className="text-[11px]">Mỗi trang:</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="h-6 text-[11px] font-bold text-slate-800 bg-white border border-slate-200 rounded px-1 cursor-pointer"
          >
            <option value={20}>20</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
            <option value={200}>200</option>
          </select>
        </div>
      </div>

      {/* Unified Table */}
      {filteredBadItems.length === 0 ? (
        <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-xl text-slate-500 text-xs">
          Không tìm thấy biến xấu nào phù hợp với bộ lọc hiện tại.
        </div>
      ) : (
        <div className="border border-amber-200/90 rounded-xl overflow-hidden shadow-2xs bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-amber-100/70 border-b border-amber-200 text-amber-950 text-[10px] sm:text-[10.5px] font-black uppercase tracking-wider">
                  <th className="py-2 px-1.5 w-8 sm:w-12 text-center">STT</th>
                  <th className="py-2 px-1.5 sm:px-2 w-[82px] sm:w-[125px]">Hào Động</th>
                  <th className="py-2 px-2 sm:px-3 text-right">Quẻ Đơn Biến Xấu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-amber-100/70 text-slate-800">
                {paginatedItems.map((item, idx) => {
                  const absoluteIdx = (currentPage - 1) * pageSize + idx + 1;

                  return (
                    <tr 
                      key={item.mask} 
                      className="hover:bg-amber-50/50 transition-colors"
                    >
                      {/* STT */}
                      <td className="py-2 px-1 text-center text-slate-500 font-mono text-[10.5px] sm:text-[11px]">
                        {absoluteIdx}
                      </td>

                      {/* Hào Động */}
                      <td className="py-2 px-1.5 sm:px-2">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[9px] sm:text-[10px] font-black px-1.5 py-0.2 rounded-full bg-red-100 text-red-900 border border-red-200 w-fit whitespace-nowrap">
                            Động {item.dongCount} hào
                          </span>
                          <span className="text-[10px] sm:text-[11px] font-bold text-red-800 font-mono">
                            Hào: {item.dongHaoList.join(", ")}
                          </span>
                        </div>
                      </td>

                      {/* Quẻ Đơn Động Biến Ra Liên Sơn Xấu - Căn phải và đều kích thước */}
                      <td className="py-2 px-2 sm:px-3">
                        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-1 sm:gap-1.5 items-end justify-end">
                          {item.badQueDonList.map((qd) => (
                            <div
                              key={qd.qdIndex}
                              className="w-[136px] sm:w-[146px] px-2 py-0.5 sm:py-1 rounded-lg bg-rose-50/95 border border-rose-200 flex items-center justify-between text-[10.5px] sm:text-[11px] shadow-2xs shrink-0"
                            >
                              <div className="flex items-center gap-1">
                                <span className="w-8 text-left font-medium text-slate-700">{qd.origTriName}</span>
                                <ArrowRight className="w-2.5 h-2.5 text-slate-400 shrink-0" />
                                <strong className="w-9 text-left text-red-700 font-black">{qd.mutTriName}</strong>
                              </div>
                              <span className="w-6 text-center py-0.5 rounded bg-red-600 text-white font-black text-[9.5px] leading-none shrink-0 shadow-2xs">
                                {qd.lsLabel}
                              </span>
                            </div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          <div className="p-3 bg-amber-50/70 border-t border-amber-200 flex items-center justify-between text-xs">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-lg bg-white border border-amber-200 text-slate-700 font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-amber-100/60 transition-colors flex items-center gap-1 cursor-pointer shadow-2xs"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Trang trước</span>
            </button>

            <div className="flex items-center gap-1 font-mono text-[11px] text-slate-700">
              <span>Trang</span>
              <strong className="text-amber-950 font-black">{currentPage}</strong>
              <span>/ {totalPages}</span>
            </div>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded-lg bg-white border border-amber-200 text-slate-700 font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-amber-100/60 transition-colors flex items-center gap-1 cursor-pointer shadow-2xs"
            >
              <span>Trang sau</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
