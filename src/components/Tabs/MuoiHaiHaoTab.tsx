import React, { useState, useEffect, useRef, useMemo } from "react";
import { 
  RotateCcw, 
  Dices, 
  Clock, 
  Sparkles, 
  Info, 
  Layers,
  ChevronDown,
  Calculator,
  ArrowRight,
  CheckCircle2,
  Calendar,
  X
} from "lucide-react";
import { Lunar, LunarYear } from "lunar-javascript";
import { MuoiHaiHaoAudit } from "./MuoiHaiHaoAudit";

// Trigram and Branch mappings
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

export interface Hexagram64Item {
  key: string;
  topIdx: number;
  botIdx: number;
  fullName: string;
  shortName: string;
  lines: [number, number, number, number, number, number];
  trigramDesc: string;
}

export const HEXAGRAMS_64_LIST: Hexagram64Item[] = Object.entries(HEXAGRAM_NAMES_LOCAL).map(([key, fullName]) => {
  const [topStr, botStr] = key.split(",");
  const topIdx = Number(topStr);
  const botIdx = Number(botStr);
  const topOctal = TIEN_THIEN_OCTAL[topIdx];
  const botOctal = TIEN_THIEN_OCTAL[botIdx];

  const lines: [number, number, number, number, number, number] = [
    botOctal.lines[0],
    botOctal.lines[1],
    botOctal.lines[2],
    topOctal.lines[0],
    topOctal.lines[1],
    topOctal.lines[2]
  ];

  let shortName = fullName;
  if (fullName.startsWith("Bát Thuần ")) {
    shortName = fullName.replace("Bát Thuần ", "");
  } else {
    const parts = fullName.split(" ");
    if (parts.length >= 3) {
      shortName = parts.slice(2).join(" ");
    }
  }

  const trigramDesc = `${topOctal.alias} ${botOctal.alias} (${topOctal.name}/${botOctal.name})`;

  return {
    key,
    topIdx,
    botIdx,
    fullName,
    shortName,
    lines,
    trigramDesc
  };
});

export function normalizeVietnamese(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]/g, "")
    .trim();
}

export function findHexagramMatch(query: string): Hexagram64Item | null {
  if (!query) return null;
  const qTrim = query.trim();
  if (!qTrim) return null;

  const qNorm = normalizeVietnamese(qTrim);
  if (!qNorm) return null;

  // 1. Exact match on shortName (e.g. "Ích", "Đoài", "Càn", "Vị Tế", "Tốn")
  const exactShort = HEXAGRAMS_64_LIST.find(
    (h) => h.shortName.toLowerCase() === qTrim.toLowerCase()
  );
  if (exactShort) return exactShort;

  // 2. Exact match on fullName (e.g. "Phong Lôi Ích", "Bát Thuần Đoài")
  const exactFull = HEXAGRAMS_64_LIST.find(
    (h) => h.fullName.toLowerCase() === qTrim.toLowerCase()
  );
  if (exactFull) return exactFull;

  // 3. Match "Thuần X", "Bát Thuần X", "Quẻ X"
  const pureMatch = HEXAGRAMS_64_LIST.find((h) => {
    if (!h.fullName.startsWith("Bát Thuần ")) return false;
    const pureName = h.shortName.toLowerCase();
    const qLower = qTrim.toLowerCase();
    return (
      qLower === `thuần ${pureName}` ||
      qLower === `thuan ${pureName}` ||
      qLower === `bát thuần ${pureName}` ||
      qLower === `bat thuan ${pureName}` ||
      qLower === `quẻ ${pureName}` ||
      qLower === `que ${pureName}`
    );
  });
  if (pureMatch) return pureMatch;

  // 4. Normalized match on shortName e.g. "ich" -> Ích, "doai" -> Đoài, "can" -> Càn, "vi te" -> Vị Tế
  const normShort = HEXAGRAMS_64_LIST.find(
    (h) => normalizeVietnamese(h.shortName) === qNorm
  );
  if (normShort) return normShort;

  // 5. Normalized match on fullName e.g. "phong loi ich" -> Phong Lôi Ích
  const normFull = HEXAGRAMS_64_LIST.find(
    (h) => normalizeVietnamese(h.fullName) === qNorm
  );
  if (normFull) return normFull;

  // 6. Check trigram alias/name e.g. "thien" -> Càn, "trach" -> Đoài, "hoa" -> Ly, "loi" -> Chấn, "phong" -> Tốn, "thuy" -> Khảm, "son" -> Cấn, "dia" -> Khôn
  const TRIGRAM_ALIASES: Record<string, string> = {
    thien: "Càn",
    trach: "Đoài",
    hoa: "Ly",
    loi: "Chấn",
    phong: "Tốn",
    thuy: "Khảm",
    son: "Cấn",
    dia: "Khôn"
  };
  if (TRIGRAM_ALIASES[qNorm]) {
    const targetTri = TRIGRAM_ALIASES[qNorm];
    const pure = HEXAGRAMS_64_LIST.find((h) => h.fullName === `Bát Thuần ${targetTri}`);
    if (pure) return pure;
  }

  // 7. Word-level exact match on shortName
  const wordMatch = HEXAGRAMS_64_LIST.find(
    (h) => normalizeVietnamese(h.shortName) === qNorm
  );
  if (wordMatch) return wordMatch;

  return null;
}

export function getHexagramSuggestions(query: string): Hexagram64Item[] {
  const qTrim = (query || "").trim();
  if (!qTrim) {
    // Show 8 Bát Thuần hexagrams when empty
    return HEXAGRAMS_64_LIST.filter(h => h.fullName.startsWith("Bát Thuần "));
  }

  const qLower = qTrim.toLowerCase();
  const qNorm = normalizeVietnamese(qTrim);

  const TRIGRAM_ALIAS_MAP: Record<string, string> = {
    thien: "Càn",
    trach: "Đoài",
    hoa: "Ly",
    loi: "Chấn",
    phong: "Tốn",
    thuy: "Khảm",
    son: "Cấn",
    dia: "Khôn"
  };
  const aliasTarget = TRIGRAM_ALIAS_MAP[qNorm];

  const scoredList: { hex: Hexagram64Item; score: number }[] = [];

  for (const h of HEXAGRAMS_64_LIST) {
    const shortLower = h.shortName.toLowerCase();
    const fullLower = h.fullName.toLowerCase();
    const shortNorm = normalizeVietnamese(h.shortName);
    const fullNorm = normalizeVietnamese(h.fullName);
    const fullWordsNorm = h.fullName.toLowerCase().split(/\s+/).map(normalizeVietnamese);

    let score = 0;

    // 1. Exact match shortName (e.g. "Ích" === "Ích", "ich" === "ich")
    if (shortLower === qLower) {
      score = 3000;
    } else if (shortNorm === qNorm) {
      score = 2800;
    }
    // 2. Exact match fullName (e.g. "Phong Lôi Ích", "Bát Thuần Đoài")
    else if (fullLower === qLower) {
      score = 2600;
    } else if (fullNorm === qNorm) {
      score = 2500;
    }
    // 3. Match pure alias (e.g. "Thiên" -> "Bát Thuần Càn")
    else if (aliasTarget && h.fullName === `Bát Thuần ${aliasTarget}`) {
      score = 2400;
    }
    // 4. shortName starts with query (e.g. "Đoà" -> "Đoài", "Vị" -> "Vị Tế")
    else if (shortLower.startsWith(qLower)) {
      score = 2000;
    } else if (shortNorm.startsWith(qNorm)) {
      score = 1900;
    }
    // 5. fullName starts with query (e.g. "Phong" -> "Phong Lôi Ích")
    else if (fullLower.startsWith(qLower)) {
      score = 1700;
    } else if (fullNorm.startsWith(qNorm)) {
      score = 1600;
    }
    // 6. One of words in fullName matches exactly (e.g. query "Ích" matches word "Ích" in "Phong Lôi Ích")
    else if (fullWordsNorm.includes(qNorm)) {
      score = 1500;
    }
    // 7. One of words in fullName starts with query (e.g. query "Lô" -> word "Lôi" in "Phong Lôi Ích")
    else if (fullWordsNorm.some(w => w.startsWith(qNorm))) {
      score = 1200;
    }
    // 8. shortName contains query
    else if (shortLower.includes(qLower)) {
      score = 800;
    } else if (shortNorm.includes(qNorm)) {
      score = 700;
    }
    // 9. fullName contains query
    else if (fullLower.includes(qLower)) {
      score = 500;
    } else if (fullNorm.includes(qNorm)) {
      score = 400;
    }

    if (score > 0) {
      scoredList.push({ hex: h, score });
    }
  }

  scoredList.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    return a.hex.fullName.length - b.hex.fullName.length;
  });

  return scoredList.map(item => item.hex);
}

const TRI_VAL_TO_NAME: Record<number, string> = {
  7: "Càn",
  3: "Đoài",
  5: "Ly",
  1: "Chấn",
  6: "Tốn",
  2: "Khảm",
  4: "Cấn",
  0: "Khôn"
};

const TRI_NAME_TO_VAL: Record<string, number> = {
  "Càn": 7,
  "Đoài": 3,
  "Ly": 5,
  "Chấn": 1,
  "Tốn": 6,
  "Khảm": 2,
  "Cấn": 4,
  "Khôn": 0
};

const XOR_TO_BAT_SAN: Record<number, string> = {
  0: "PV",
  4: "SK",
  2: "TM",
  6: "NQ",
  1: "HH",
  5: "LS",
  3: "TY",
  7: "PĐ"
};

function getLienSonDich2Ho(
  redFam: string,
  mutantUpper: string,
  mutantLower: string
): { labelUpper: string; labelLower: string; baseBatSan: string } {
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
}

function getLienSonDichHao(
  lines12: number[],
  originalIdx: number,
  rootFam: string,
  hex12Dong: boolean[]
): { label: string; name: string; type: "cat" | "hung" } {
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
}

const PALACE_NAMES = ["Khôn", "Chấn", "Khảm", "Đoài", "Cấn", "Ly", "Tốn", "Càn"];

const PALACE_TO_ELEMENT: Record<string, string> = {
  "Khôn": "Thổ",
  "Chấn": "Mộc",
  "Khảm": "Thủy",
  "Đoài": "Kim",
  "Cấn": "Thổ",
  "Ly": "Hỏa",
  "Tốn": "Mộc",
  "Càn": "Kim"
};

const BRANCH_TO_ELEMENT: Record<string, string> = {
  "Tý": "Thủy",
  "Sửu": "Thổ",
  "Dần": "Mộc",
  "Mão": "Mộc",
  "Thìn": "Thổ",
  "Tỵ": "Hỏa",
  "Ngọ": "Hỏa",
  "Mùi": "Thổ",
  "Thân": "Kim",
  "Dậu": "Kim",
  "Tuất": "Thổ",
  "Hợi": "Thủy"
};

const LUC_THAN_FULL: Record<string, string> = {
  "HĐ": "Huynh Đệ",
  "PM": "Phụ Mẫu",
  "Tử": "Tử Tôn",
  "QQ": "Quan Quỷ",
  "Tài": "Thê Tài"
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

const NAP_GIAP_BOT = [
  ["Mùi", "Tỵ", "Mão"], // 0: Khôn
  ["Tý", "Dần", "Thìn"], // 1: Chấn
  ["Dần", "Thìn", "Ngọ"], // 2: Khảm
  ["Tỵ", "Mão", "Sửu"], // 3: Đoài
  ["Thìn", "Ngọ", "Thân"], // 4: Cấn
  ["Mão", "Sửu", "Hợi"], // 5: Ly
  ["Sửu", "Hợi", "Dậu"], // 6: Tốn
  ["Tý", "Dần", "Thìn"]  // 7: Càn
];

const NAP_GIAP_TOP = [
  ["Sửu", "Hợi", "Dậu"], // 0: Khôn
  ["Ngọ", "Thân", "Tuất"], // 1: Chấn
  ["Thân", "Tuất", "Tý"], // 2: Khảm
  ["Hợi", "Dậu", "Mùi"], // 3: Đoài
  ["Tuất", "Tý", "Dần"], // 4: Cấn
  ["Dậu", "Mùi", "Tỵ"],  // 5: Ly
  ["Mùi", "Tỵ", "Mão"],  // 6: Tốn
  ["Ngọ", "Thân", "Tuất"] // 7: Càn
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
  const localIdx = isUpper ? originalIdx - 6 : originalIdx; // 0..5 (0 = hào 1, 5 = hào 6)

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

function getTrigramDetailsLocal(sixLines: number[]) {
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
}

/**
 * Kiểm tra cặp địa chi nằm ngang có bị Hình hoặc Tử Tuyệt:
 * - Tý Mão (Vô lễ chi hình)
 * - Tam hình: Dần Tị, Tị Thân, Dần Thân (Hình vô ân: Dần - Tỵ - Thân)
 * - Tam hình: Sửu Mùi, Mùi Tuất, Sửu Tuất (Hình cậy thế / Trì thế: Sửu - Tuất - Mùi)
 * - Tự hình: Thìn Thìn, Ngọ Ngọ, Dậu Dậu, Hợi Hợi
 * - Tử Tuyệt: Dần Dậu, Mão Thân, Hợi Ngọ, Tý Tị / Tỵ
 */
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

export const MuoiHaiHaoTab: React.FC<{ t?: (key: string) => string }> = () => {
  // 12-line hexagram state (Default lines matching Thái Tử Dịch sample)
  // Indices 0..11 correspond to Hào 1 (bottom) to Hào 12 (top)
  const [hex12Lines, setHex12Lines] = useState<number[]>([
    0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 1, 0
  ]);
  const [hex12Dong, setHex12Dong] = useState<boolean[]>(() => Array(12).fill(false));
  const [hex12LinesMutant, setHex12LinesMutant] = useState<number[]>([
    0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 1, 0
  ]);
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
  const [hex12Quas, setHex12Quas] = useState<string[]>(["Khôn", "Ly", "Càn"]);
  const [hex12QuasMutant, setHex12QuasMutant] = useState<string[]>(["Khôn", "Ly", "Càn"]);

  // 12 Địa Chi for Giờ (Tý=1, Sửu=2, ..., Hợi=12)
  const DIA_CHI_HOURS = [
    { val: 1, name: "Tý" },
    { val: 2, name: "Sửu" },
    { val: 3, name: "Dần" },
    { val: 4, name: "Mão" },
    { val: 5, name: "Thìn" },
    { val: 6, name: "Tỵ" },
    { val: 7, name: "Ngọ" },
    { val: 8, name: "Mùi" },
    { val: 9, name: "Thân" },
    { val: 10, name: "Dậu" },
    { val: 11, name: "Tuất" },
    { val: 12, name: "Hợi" }
  ];

  // States for Giờ (12 Địa Chi), Ngày, Tháng, Năm (Âm Lịch)
  const [gioChi, setGioChi] = useState<number>(() => {
    return Math.floor(((new Date().getHours() + 1) % 24) / 2) + 1;
  });
  const [ngay, setNgay] = useState<number | "">(() => {
    try {
      return Lunar.fromDate(new Date()).getDay();
    } catch {
      return new Date().getDate();
    }
  });
  const [thang, setThang] = useState<number | "">(() => {
    try {
      return Lunar.fromDate(new Date()).getMonth();
    } catch {
      return new Date().getMonth() + 1;
    }
  });
  const [nam, setNam] = useState<number | "">(() => {
    try {
      return Lunar.fromDate(new Date()).getYear();
    } catch {
      return new Date().getFullYear();
    }
  });
  const [soBatKy, setSoBatKy] = useState<number | "">("");
  const [showYearPickerModal, setShowYearPickerModal] = useState<boolean>(false);
  const [calcYear, setCalcYear] = useState<number>(() => new Date().getFullYear());
  const [selectedYearNote, setSelectedYearNote] = useState<string>("");

  // States for manual upper/lower hexagram input
  const [manualUpperText, setManualUpperText] = useState<string>("");
  const [manualLowerText, setManualLowerText] = useState<string>("");
  const [showUpperSuggestions, setShowUpperSuggestions] = useState<boolean>(false);
  const [showLowerSuggestions, setShowLowerSuggestions] = useState<boolean>(false);

  const CAN_NAMES = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
  const CHI_NAMES = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

  const getYearCanChi = (y: number): string => {
    const can = CAN_NAMES[((y - 4) % 10 + 10) % 10];
    const chi = CHI_NAMES[((y - 4) % 12 + 12) % 12];
    return `${can} ${chi}`;
  };

  const getDaysInLunarYear = (y: number): number => {
    try {
      const ly = LunarYear.fromYear(y);
      const count = ly ? ly.getDayCount() : 354;
      return count > 0 ? count : 354;
    } catch (err) {
      console.error("Error calculating lunar year days:", err);
      return 354;
    }
  };

  const handleSelectYearForSoBatKy = (yearInput: number) => {
    const days = getDaysInLunarYear(yearInput);
    const result = days * 12 + yearInput;
    setSoBatKy(result);
    setSelectedYearNote(`Năm ${yearInput} (${getYearCanChi(yearInput)}): ${days} ngày âm × 12 + ${yearInput} = ${result}`);
    setShowYearPickerModal(false);
  };

  const handleSetCurrentTime = () => {
    const d = new Date();
    try {
      const lunar = Lunar.fromDate(d);
      setGioChi(Math.floor(((d.getHours() + 1) % 24) / 2) + 1);
      setNgay(lunar.getDay());
      setThang(lunar.getMonth());
      setNam(lunar.getYear());
    } catch {
      setGioChi(Math.floor(((d.getHours() + 1) % 24) / 2) + 1);
      setNgay(d.getDate());
      setThang(d.getMonth() + 1);
      setNam(d.getFullYear());
    }
  };

  const valGio = gioChi;
  const currentChiName = DIA_CHI_HOURS.find(c => c.val === gioChi)?.name || "Tý";
  const valNgay = typeof ngay === "number" ? ngay : 0;
  const valThang = typeof thang === "number" ? thang : 0;
  const valNam = typeof nam === "number" ? nam : 0;
  const tongA = valGio + valNgay + valThang + valNam;

  const valSoBatKy = typeof soBatKy === "number" ? soBatKy : 0;
  const tongAAndSo = soBatKy !== "" ? tongA + valSoBatKy : tongA;

  const getQuaiFromNum = (n: number) => {
    return ((n % 8) + 8) % 8;
  };

  // Tính quẻ của Thương số bằng cách cộng các chữ số lại (ví dụ 1032 = 1+0+3+2 = 6 -> Cấn)
  // Quy tắc: Nếu tổng các chữ số của thương bằng 8 (mà 8 không có quẻ):
  // Lấy số dư hiện tại thêm 0 chia tiếp cho 8 (ví dụ dư 5 thêm 0 thành 50 chia 8 được 6 dư 2),
  // ghép số thương mới vào đến khi nào tổng thương không còn cộng lại bằng 8 nữa thì dừng.
  // Số dư cuối cùng sau khi chia tiếp (ở ví dụ trên là 2) sẽ là số dư chính thức để lập Thượng quái.
  const getDigitSumQuai = (
    num: number,
    remInitial: number = 0
  ): { quaiVal: number; quaiDisplayNum: number; formula: string; finalThuongDisplay: string; finalRem: number } => {
    if (num <= 0) return { quaiVal: 0, quaiDisplayNum: 0, formula: "0", finalThuongDisplay: "0", finalRem: 0 };

    const reduceDigits = (digits: number[]): { finalSum: number; steps: string[] } => {
      let currentSum = digits.reduce((a, b) => a + b, 0);
      const steps: string[] = [digits.join("+") + ` = ${currentSum}`];
      while (currentSum >= 10) {
        const nextDigits = String(currentSum).split("").map(Number);
        currentSum = nextDigits.reduce((a, b) => a + b, 0);
        steps.push(nextDigits.join("+") + ` = ${currentSum}`);
      }
      return { finalSum: currentSum, steps };
    };

    let currentDigits = String(num).split("").map(Number);
    let currentRem = remInitial;
    const decimalDigits: number[] = [];
    const stepsLog: string[] = [];

    let { finalSum, steps } = reduceDigits(currentDigits);
    stepsLog.push(steps.join(" → "));

    let count = 0;
    while (finalSum === 8 && count < 8) {
      count++;
      const oldRem = currentRem > 0 ? currentRem : 8;
      const remTimes10 = oldRem * 10;
      const nextDigit = Math.floor(remTimes10 / 8);
      const newRem = remTimes10 % 8;
      currentRem = newRem;
      decimalDigits.push(nextDigit);
      currentDigits.push(nextDigit);
      stepsLog.push(`(tổng=8: ${remTimes10}÷8=${nextDigit}, dư ${newRem})`);
      const reduced = reduceDigits(currentDigits);
      finalSum = reduced.finalSum;
      stepsLog.push(reduced.steps.join(" → "));
    }

    // Quy tắc: 0, 9 là Càn (0); 1 = Đoài (1); 2 = Ly (2); 3 = Chấn (3); 4 = Tốn (4); 5 = Khảm (5); 6 = Cấn (6); 7 = Khôn (7)
    // Nếu tổng các chữ số ra 8 (mà 8 không có quẻ): lấy số dư thêm 0 chia tiếp cho 8 đến khi nào tổng thương không còn bằng 8 nữa
    const quaiVal = (finalSum === 9 || finalSum === 0) ? 0 : finalSum;
    const quaiDisplayNum = finalSum;
    const finalThuongDisplay = decimalDigits.length > 0 ? `${num},${decimalDigits.join("")}` : `${num}`;
    const formula = stepsLog.join(" → ");
    return { quaiVal, quaiDisplayNum, formula, finalThuongDisplay, finalRem: currentRem };
  };

  const getRem6 = (val: number) => {
    if (val <= 0) return 6;
    const r = val % 6;
    return r === 0 ? 6 : r;
  };

  const calcResult = useMemo(() => {
    const totalS = tongAAndSo;
    // Lấy số đó chia 8, số dư làm thượng quái, thương làm hạ quái
    // 0 = Càn, 1 = Đoài, 2 = Ly, 3 = Chấn, 4 = Tốn, 5 = Khảm, 6 = Cấn, 7 = Khôn
    const soDuRaw = getQuaiFromNum(totalS);
    const thuongRaw = Math.floor(totalS / 8);
    // Thương số được tính bằng tổng các chữ số của thương: vd 1032 = 1+0+3+2 = 6 -> Cấn
    // Nếu tổng các chữ số ra 8 (mà 8 không có quẻ): lấy số dư thêm 0 chia tiếp cho 8 đến khi nào tổng thương không còn bằng 8 nữa
    // Số dư cuối cùng sau khi chia tiếp sẽ là số dư chính thức (ví dụ 50 chia 8 bằng 6 dư 2 thì số dư cuối cùng là 2)
    const thuongInfo = getDigitSumQuai(thuongRaw, soDuRaw);
    const thuong8 = thuongInfo.quaiVal;
    const thuongDisplayNum = thuongInfo.quaiDisplayNum;
    const thuongFormula = thuongInfo.formula;
    const finalThuongDisplay = thuongInfo.finalThuongDisplay;
    const soDu8 = thuongInfo.finalRem;

    const thuongQuai = TIEN_THIEN_OCTAL[soDu8] || TIEN_THIEN_OCTAL[0];
    const haQuai = TIEN_THIEN_OCTAL[thuong8] || TIEN_THIEN_OCTAL[0];

    // Quẻ chính (6 hào): Hạ quái ở dưới (index 0,1,2), Thượng quái ở trên (index 3,4,5)
    const queChinh6Lines: number[] = [...haQuai.lines, ...thuongQuai.lines];
    const queChinhName = HEXAGRAM_NAMES_LOCAL[`${soDu8},${thuong8}`] || `${thuongQuai.alias} ${haQuai.alias}`;

    // Các ô chia 6 tìm hào động:
    // - Khi ô số bất kỳ CÓ SỐ: tính bằng các ô giờ, ngày, tháng, năm, tổng A và tổng (A+ số)
    // - Khi ô số bất kỳ ĐỂ TRỐNG: tính bằng các ô giờ, ngày, tháng, năm và tổng A
    const oItems = [
      { id: "gio", label: "Giờ", detail: `${currentChiName} (${valGio})`, val: valGio, rem: getRem6(valGio) },
      { id: "ngay", label: "Ngày", detail: `${valNgay}`, val: valNgay, rem: getRem6(valNgay) },
      { id: "thang", label: "Tháng", detail: `${valThang}`, val: valThang, rem: getRem6(valThang) },
      { id: "nam", label: "Năm", detail: `${valNam}`, val: valNam, rem: getRem6(valNam) },
      { id: "tongA", label: "Tổng A", detail: `${tongA}`, val: tongA, rem: getRem6(tongA) },
    ];

    if (soBatKy !== "") {
      oItems.push({
        id: "tongASo",
        label: "Tổng (A+Số)",
        detail: `${tongAAndSo}`,
        val: tongAAndSo,
        rem: getRem6(tongAAndSo),
      });
    }

    // Đếm số lần xuất hiện của từng số dư
    const remCounts: Record<number, number> = {};
    oItems.forEach(item => {
      remCounts[item.rem] = (remCounts[item.rem] || 0) + 1;
    });

    // Nguyên tắc: Chỉ bỏ các cặp số dư giống nhau (2 số trùng thì triệt tiêu 1 cặp).
    // Nếu có 3 số dư giống nhau (ví dụ dư 1 xuất hiện 3 lần ở Giờ, Ngày, Năm), thì chỉ bỏ 2 số (1 cặp), 1 số còn lại vẫn giữ làm hào động.
    // - Số lần xuất hiện là số lẻ (1, 3, 5): hào đó ĐỘNG (còn lại 1 số dư lẻ sau khi bỏ các cặp).
    // - Số lần xuất hiện là số chẵn (2, 4, 6): triệt tiêu hết theo từng cặp, không còn hào động.
    const activeHaoNums = Object.keys(remCounts)
      .map(Number)
      .filter(r => (remCounts[r] % 2) === 1)
      .sort((a, b) => a - b);

    // Xác định trạng thái của từng ô theo thứ tự xuất hiện:
    // Với mỗi số dư r, có totalCount = remCounts[r] ô:
    // Số ô bị triệt tiêu theo cặp = Math.floor(totalCount / 2) * 2
    // Ô thứ idx < numCancelled: Triệt tiêu theo cặp (bỏ 2 số trùng nhau)
    // Ô thứ idx >= numCancelled: Hào r Động (số dư lẻ còn lại)
    const remSeenCount: Record<number, number> = {};
    const oItemsWithStatus = oItems.map(item => {
      const idx = remSeenCount[item.rem] || 0;
      remSeenCount[item.rem] = idx + 1;
      const totalCount = remCounts[item.rem] || 1;
      const numCancelled = Math.floor(totalCount / 2) * 2;
      const isTrietTieu = idx < numCancelled;
      const isOddRemaining = !isTrietTieu && totalCount > 1;
      return {
        ...item,
        isTrietTieu,
        isOddRemaining,
        totalCount,
        pairIndex: isTrietTieu ? Math.floor(idx / 2) + 1 : null
      };
    });

    // Các số dư còn lại làm hào động ở quẻ chính thành quẻ biến
    const queChinhDong = [false, false, false, false, false, false];
    activeHaoNums.forEach(hNum => {
      if (hNum >= 1 && hNum <= 6) {
        queChinhDong[hNum - 1] = true;
      }
    });

    const queBien6Lines = queChinh6Lines.map((line, idx) => {
      return queChinhDong[idx] ? (line === 1 ? 0 : 1) : line;
    });

    // Tìm tên quẻ biến (6 hào)
    const findQuaiIdx = (lines: number[]) => {
      for (let k = 0; k < 8; k++) {
        const qLines = TIEN_THIEN_OCTAL[k].lines;
        if (qLines[0] === lines[0] && qLines[1] === lines[1] && qLines[2] === lines[2]) {
          return k;
        }
      }
      return 7;
    };
    const bienHaIdx = findQuaiIdx(queBien6Lines.slice(0, 3));
    const bienThuongIdx = findQuaiIdx(queBien6Lines.slice(3, 6));
    const queBienName = HEXAGRAM_NAMES_LOCAL[`${bienThuongIdx},${bienHaIdx}`] || "";

    // Quẻ biến làm thượng và quẻ chính làm hạ (ghép thành quẻ 12 hào)
    // 6 hào hạ = quẻ chính (index 0..5)
    // 6 hào thượng = quẻ biến (index 6..11)
    const hex12CombinedLines = [...queChinh6Lines, ...queBien6Lines];
    // Hào động ở quẻ chính hạ chỉ dùng để tìm quẻ biến thượng chứ không làm động hào ở quẻ 12 hào
    // Do đó quẻ 12 hào không mang hào động sang quẻ biến (tất cả 12 hào đều là hào tĩnh):
    const hex12CombinedDong = Array(12).fill(false);

    return {
      totalS,
      soDu8,
      thuongRaw,
      finalThuongDisplay,
      thuong8,
      thuongDisplayNum,
      thuongFormula,
      thuongQuai,
      haQuai,
      queChinh6Lines,
      queChinhName,
      oItems: oItemsWithStatus,
      remCounts,
      activeHaoNums,
      queChinhDong,
      queBien6Lines,
      queBienName,
      hex12CombinedLines,
      hex12CombinedDong
    };
  }, [tongAAndSo, valGio, currentChiName, valNgay, valThang, valNam, tongA, soBatKy]);

  const matchedUpperHex = useMemo(() => findHexagramMatch(manualUpperText), [manualUpperText]);
  const matchedLowerHex = useMemo(() => findHexagramMatch(manualLowerText), [manualLowerText]);

  const isManualActive = Boolean(manualUpperText.trim() || manualLowerText.trim());

  const effectiveUpperHexName = matchedUpperHex
    ? matchedUpperHex.fullName
    : manualUpperText.trim()
    ? manualUpperText.trim()
    : calcResult.queBienName;

  const effectiveLowerHexName = matchedLowerHex
    ? matchedLowerHex.fullName
    : manualLowerText.trim()
    ? manualLowerText.trim()
    : calcResult.queChinhName;

  const effectiveUpper6Lines = useMemo(() => {
    if (matchedUpperHex) return matchedUpperHex.lines;
    return calcResult.queBien6Lines;
  }, [matchedUpperHex, calcResult.queBien6Lines]);

  const effectiveLower6Lines = useMemo(() => {
    if (matchedLowerHex) return matchedLowerHex.lines;
    return calcResult.queChinh6Lines;
  }, [matchedLowerHex, calcResult.queChinh6Lines]);

  const effective12Lines = useMemo(() => {
    if (!isManualActive) {
      return calcResult.hex12CombinedLines;
    }
    // 6 hào hạ = quẻ hạ (indices 0..5), 6 hào thượng = quẻ thượng (indices 6..11)
    return [...effectiveLower6Lines, ...effectiveUpper6Lines];
  }, [isManualActive, effectiveLower6Lines, effectiveUpper6Lines, calcResult.hex12CombinedLines]);

  // Tự động đồng bộ quẻ 12 hào ở bảng dưới ngay khi phép tính thay đổi (hoặc quẻ thủ công thay đổi)
  const calcSignature = isManualActive
    ? `manual_${manualUpperText}_${matchedUpperHex?.key}_${manualLowerText}_${matchedLowerHex?.key}`
    : `auto_${calcResult.totalS}_${calcResult.soDu8}_${calcResult.thuong8}_${calcResult.activeHaoNums.join("-")}`;

  useEffect(() => {
    setHex12Lines(effective12Lines);
    setHex12Dong(Array(12).fill(false));
  }, [calcSignature, effective12Lines]);

  const handleApplyCalculatedHex = () => {
    setHex12Lines(effective12Lines);
    setHex12Dong(Array(12).fill(false));
  };

  const handleClearManual = () => {
    setManualUpperText("");
    setManualLowerText("");
    setShowUpperSuggestions(false);
    setShowLowerSuggestions(false);
  };

  // Keep mutant lines updated automatically when hex12Lines or hex12Dong changes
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

  // Họ quẻ đỏ (chủ quẻ) hiện tại
  const currentRedFam = useMemo(() => {
    const sixLinesLower = [0, 1, 2, 3, 4, 5].map(idx => hex12Lines[idx]);
    const sixLinesUpper = [6, 7, 8, 9, 10, 11].map(idx => hex12Lines[idx]);
    const infoLower = getTrigramDetailsLocal(sixLinesLower);
    const infoUpper = getTrigramDetailsLocal(sixLinesUpper);
    const pTriLower = infoLower.palaceTri;
    const pTriUpper = infoUpper.palaceTri;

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
    const middleFamName = PALACE_NAMES[pTriMiddle] || "Càn";
    return hex12Quas[1] || middleFamName;
  }, [hex12Lines, hex12Quas]);

  // Handler helpers
  const handleRandomize = () => {
    const randomLines = Array(12).fill(0).map(() => (Math.random() > 0.5 ? 1 : 0));
    const randomDong = Array(12).fill(false);
    // Random 1 to 2 changing lines
    const dongCount = 1 + Math.floor(Math.random() * 2);
    for (let k = 0; k < dongCount; k++) {
      const idx = Math.floor(Math.random() * 12);
      randomDong[idx] = true;
    }
    setHex12Lines(randomLines);
    setHex12Dong(randomDong);
  };

  const handleClearDong = () => {
    setHex12Dong(Array(12).fill(false));
  };

  const handleInvertAll = () => {
    setHex12Lines(prev => prev.map(line => (line === 1 ? 0 : 1)));
  };

  const handleResetDefault = () => {
    setHex12Lines([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 1, 0]);
    setHex12Dong([false, false, false, false, false, false, false, false, false, true, false, false]);
    setMenhBranchIndex(null);
  };

  const handleGenerateFromCurrentTime = () => {
    const now = new Date();
    const h = now.getHours();
    const d = now.getDate();
    const m = now.getMonth() + 1;
    const y = now.getFullYear();
    
    // Traditional time-based hexagram generation
    const seed1 = (y + m + d + h) % 64;
    const seed2 = (d + m + h * 2) % 64;
    const lines: number[] = [];
    for (let i = 0; i < 12; i++) {
      const bit = ((seed1 ^ (seed2 << (i % 6))) >> (i % 6)) & 1;
      lines.push(bit);
    }
    const dong = Array(12).fill(false);
    const dongIdx = (h + d) % 12;
    dong[dongIdx] = true;
    setHex12Lines(lines);
    setHex12Dong(dong);
  };

  // Render 12-line widget
  return (
    <div className="w-full flex flex-col gap-5 py-2 px-2 sm:px-4 max-w-6xl mx-auto">
      {/* Top Section: Calculator Box + 12-Line Hexagram Board */}
      <div className="w-full flex flex-col items-center justify-center">
        {/* Main Box: Calculator Box + 12-Line Hexagram Board */}
        <div className="w-full max-w-[530px] flex flex-col items-center shrink-0">
        {/* Time and Number Calculator Box requested by user */}
        <div className="w-full mb-3 bg-white/95 border border-amber-200/90 rounded-2xl p-2.5 sm:p-3 shadow-xs flex flex-col gap-2.5">
        <div className="flex items-center justify-between border-b border-amber-200/80 pb-1.5 px-0.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <Calculator className="w-3.5 h-3.5 text-amber-700 shrink-0" />
            <span className="text-[10.5px] sm:text-[11.5px] font-black uppercase tracking-wider text-amber-950 truncate">
              Tính Giờ, Ngày, Tháng, Năm (Âm Lịch)
            </span>
          </div>
          <button
            type="button"
            onClick={handleSetCurrentTime}
            className="shrink-0 flex items-center gap-1 px-2 py-0.5 text-[9px] font-bold text-amber-900 bg-amber-100/70 hover:bg-amber-200/80 active:scale-95 rounded-full border border-amber-300/70 transition-all cursor-pointer whitespace-nowrap shadow-2xs"
            title="Lấy giờ ngày tháng năm âm lịch hiện tại"
          >
            <Clock className="w-2.5 h-2.5 text-amber-700" />
            <span>Hiện tại (ÂL)</span>
          </button>
        </div>

        {/* Row 1: Giờ, Ngày, Tháng, Năm và Tổng A */}
        <div className="grid grid-cols-5 gap-1 sm:gap-1.5 items-end">
          {/* 1. Giờ (12 Địa Chi: Tý=1, Sửu=2, Dần=3...) */}
          <div className="flex flex-col items-center gap-1 min-w-0">
            <label className="text-[8.5px] sm:text-[9.5px] font-black text-amber-900 tracking-tight uppercase text-center whitespace-nowrap">
              Giờ (Chi)
            </label>
            <div className="relative w-full">
              <select
                value={gioChi}
                onChange={(e) => setGioChi(Number(e.target.value))}
                className="w-full h-8 text-center appearance-none text-[10px] sm:text-xs font-black text-slate-800 bg-amber-50/50 hover:bg-amber-50/80 focus:bg-white border border-amber-200 rounded-lg focus:outline-none focus:ring-1.5 focus:ring-amber-500 transition-all cursor-pointer pl-1 pr-3"
                title={`Giờ ${currentChiName} tương đương số ${valGio}`}
              >
                {DIA_CHI_HOURS.map((chi) => (
                  <option key={chi.val} value={chi.val} className="text-slate-900 font-bold">
                    {chi.name} ({chi.val})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-2.5 h-2.5 text-amber-800/60 absolute right-0.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* 2. Ngày */}
          <div className="flex flex-col items-center gap-1 min-w-0">
            <label className="text-[8.5px] sm:text-[9.5px] font-black text-amber-900 tracking-tight uppercase text-center whitespace-nowrap">
              Ngày (ÂL)
            </label>
            <input
              type="number"
              value={ngay}
              onChange={(e) => setNgay(e.target.value === "" ? "" : Number(e.target.value))}
              placeholder="0"
              className="w-full h-8 text-center text-xs font-bold text-slate-800 bg-amber-50/40 hover:bg-amber-50/70 focus:bg-white border border-amber-200 rounded-lg focus:outline-none focus:ring-1.5 focus:ring-amber-500 transition-all"
            />
          </div>

          {/* 3. Tháng */}
          <div className="flex flex-col items-center gap-1 min-w-0">
            <label className="text-[8.5px] sm:text-[9.5px] font-black text-amber-900 tracking-tight uppercase text-center whitespace-nowrap">
              Tháng (ÂL)
            </label>
            <input
              type="number"
              value={thang}
              onChange={(e) => setThang(e.target.value === "" ? "" : Number(e.target.value))}
              placeholder="0"
              className="w-full h-8 text-center text-xs font-bold text-slate-800 bg-amber-50/40 hover:bg-amber-50/70 focus:bg-white border border-amber-200 rounded-lg focus:outline-none focus:ring-1.5 focus:ring-amber-500 transition-all"
            />
          </div>

          {/* 4. Năm */}
          <div className="flex flex-col items-center gap-1 min-w-0">
            <label className="text-[8.5px] sm:text-[9.5px] font-black text-amber-900 tracking-tight uppercase text-center whitespace-nowrap">
              Năm (ÂL)
            </label>
            <input
              type="number"
              value={nam}
              onChange={(e) => setNam(e.target.value === "" ? "" : Number(e.target.value))}
              placeholder="0"
              className="w-full h-8 text-center text-xs font-bold text-slate-800 bg-amber-50/40 hover:bg-amber-50/70 focus:bg-white border border-amber-200 rounded-lg focus:outline-none focus:ring-1.5 focus:ring-amber-500 transition-all"
            />
          </div>

          {/* 5. Tổng A */}
          <div className="flex flex-col items-center gap-1 min-w-0">
            <label className="text-[8.5px] sm:text-[9.5px] font-black text-amber-950 tracking-tight uppercase text-center whitespace-nowrap">
              Tổng (A)
            </label>
            <div
              className="w-full h-8 flex items-center justify-center text-xs font-black text-amber-950 bg-amber-200/90 border border-amber-400/90 rounded-lg shadow-2xs select-all font-mono"
              title={`A = Giờ ${currentChiName} (${valGio}) + Ngày (${valNgay}) + Tháng (${valThang}) + Năm (${valNam}) = ${tongA}`}
            >
              {tongA}
            </div>
          </div>
        </div>

        {/* Row 2: Ô số bất kỳ & Ô tổng (A + số bất kỳ) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-amber-100/70 items-start">
          {/* Ô số bất kỳ */}
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1.5 bg-slate-50/90 border border-slate-200/80 rounded-xl px-2.5 py-1 min-h-[36px]">
              <span 
                onClick={() => setShowYearPickerModal(true)}
                className="text-[10px] sm:text-[10.5px] font-black text-slate-700 uppercase shrink-0 cursor-pointer hover:text-amber-900 transition-colors whitespace-nowrap"
                title="Bấm để chọn năm cần xem (ví dụ năm 2026)"
              >
                Số bất kỳ:
              </span>
              <div className="relative flex-1 flex items-center">
                <input
                  type="number"
                  value={soBatKy}
                  onChange={(e) => {
                    setSoBatKy(e.target.value === "" ? "" : Number(e.target.value));
                    setSelectedYearNote("");
                  }}
                  placeholder="Để trống..."
                  className="w-full h-7 text-center text-xs font-black text-indigo-950 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1.5 focus:ring-indigo-400 transition-all placeholder:font-normal placeholder:text-slate-400 pr-12 font-mono"
                  title="Để trống hoặc điền số / bấm biểu tượng lịch để chọn năm"
                />
                <div className="absolute right-1 flex items-center gap-0.5">
                  {soBatKy !== "" && (
                    <button
                      type="button"
                      onClick={() => {
                        setSoBatKy("");
                        setSelectedYearNote("");
                      }}
                      className="p-0.5 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                      title="Xóa để trống ô số bất kỳ"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowYearPickerModal(true);
                    }}
                    className="p-0.5 text-slate-400 hover:text-amber-700 rounded transition-colors cursor-pointer"
                    title="Bấm để chọn năm cần xem (ví dụ năm 2026)"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
            {selectedYearNote && (
              <div className="text-[8.5px] font-bold text-amber-900/90 px-1 leading-tight flex items-center justify-between">
                <span className="truncate" title={selectedYearNote}>{selectedYearNote}</span>
                <button 
                  type="button" 
                  onClick={() => { setSelectedYearNote(""); setSoBatKy(""); }} 
                  className="text-slate-400 hover:text-red-600 ml-1 shrink-0 font-black cursor-pointer"
                  title="Xóa số bất kỳ"
                >
                  ×
                </button>
              </div>
            )}
          </div>

          {/* Ô Tổng (A + Số bất kỳ) */}
          <div className="flex items-center justify-between bg-emerald-50/90 border border-emerald-300/90 rounded-xl px-2.5 py-1 min-h-[36px]">
            <span className="text-[10px] sm:text-[10.5px] font-black text-emerald-950 uppercase shrink-0 whitespace-nowrap">
              Tổng (A + Số):
            </span>
            <div className="flex items-center gap-1.5">
              {soBatKy === "" ? (
                <span className="text-[9px] font-semibold text-emerald-700 italic whitespace-nowrap">
                  (= Tổng A)
                </span>
              ) : (
                <span className="text-[9px] font-semibold text-emerald-700 italic whitespace-nowrap">
                  ({tongA}+{valSoBatKy})
                </span>
              )}
              <span 
                className="text-xs sm:text-sm font-black text-emerald-950 px-2.5 py-0.5 bg-emerald-200/90 border border-emerald-400 rounded-md min-w-[48px] text-center shadow-2xs select-all font-mono"
                title={soBatKy !== "" ? `Tổng = ${tongA} + ${valSoBatKy} = ${tongAAndSo}` : `Ô số bất kỳ để trống -> Tổng (A + Số) = Tổng A = ${tongA}`}
              >
                {tongAAndSo}
              </span>
            </div>
          </div>
        </div>

        {/* Row 3: Phép tính Chia 8 & Chia 6 Triệt Tiêu Lập Quẻ 12 Hào */}
        <div className="flex flex-col gap-2 pt-2 border-t border-amber-200/60 bg-amber-50/40 -mx-2.5 -mb-2.5 p-2.5 rounded-b-2xl">
          {/* 1. Giải trình Chia 8 lấy Quẻ Chính */}
          <div className="flex flex-col gap-1 text-[10px] bg-white/90 p-2 rounded-xl border border-amber-200/70 shadow-2xs">
            <div className="flex items-center justify-between font-black text-amber-950 border-b border-amber-100 pb-1">
              <span className="flex items-center gap-1 text-[10.5px]">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-600 inline-block" />
                {soBatKy === "" ? "Chia 8 (Tổng A):" : "Chia 8 (Tổng A + Số):"} {calcResult.totalS} ÷ 8 = {calcResult.finalThuongDisplay} (dư {calcResult.soDu8})
              </span>
              <span className="text-amber-800 font-extrabold bg-amber-100/80 px-1.5 py-0.5 rounded text-[9.5px]">
                Quẻ Chính: <strong className="text-amber-950 underline">{calcResult.queChinhName}</strong>
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5 pt-0.5 text-[9.5px]">
              <div className="flex items-center gap-1 bg-amber-50/60 px-1.5 py-0.5 rounded border border-amber-200/40">
                <span className="text-slate-600">Thượng quái (số dư):</span>
                <strong className="text-amber-900 font-black">
                  {calcResult.thuongQuai.name} ({calcResult.soDu8})
                </strong>
              </div>
              <div 
                className="flex items-center gap-1 bg-amber-50/60 px-1.5 py-0.5 rounded border border-amber-200/40"
                title={`Thương số: ${calcResult.finalThuongDisplay} → Cộng chữ số: ${calcResult.thuongFormula} → Quẻ ${calcResult.haQuai.name} (${calcResult.thuongDisplayNum})`}
              >
                <span className="text-slate-600">Hạ quái ({calcResult.thuongFormula}):</span>
                <strong className="text-amber-900 font-black">
                  {calcResult.haQuai.name} ({calcResult.thuongDisplayNum})
                </strong>
              </div>
            </div>
          </div>

          {/* 2. Giải trình Chia 6 & Triệt Tiêu Số Dư Trùng */}
          <div className="flex flex-col gap-1.5 text-[10px] bg-white/90 p-2 rounded-xl border border-amber-200/70 shadow-2xs">
            <div className="flex items-center justify-between font-black text-amber-950 border-b border-amber-100 pb-1">
              <span className="flex items-center gap-1 text-[10.5px]">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-600 inline-block" />
                Chia 6 & Triệt Tiêu Cặp Trùng ({soBatKy !== "" ? "6 ô: Giờ, Ngày, Tháng, Năm, Tổng A, Tổng A+Số" : "5 ô: Giờ, Ngày, Tháng, Năm, Tổng A"}):
              </span>
              <span className="text-rose-900 font-extrabold bg-rose-50 px-1.5 py-0.5 rounded text-[9.5px] border border-rose-200/60">
                Quẻ Biến: <strong className="text-rose-950 underline">{calcResult.queBienName}</strong>
              </span>
            </div>

            {/* Các ô với số dư % 6 */}
            <div className={`grid ${soBatKy !== "" ? "grid-cols-3 sm:grid-cols-6" : "grid-cols-2 sm:grid-cols-5"} gap-1.5 pt-0.5`}>
              {calcResult.oItems.map((item) => {
                const isTrietTieu = item.isTrietTieu;
                return (
                  <div
                    key={item.id}
                    className={`flex flex-col items-center justify-center p-1.5 rounded-lg border text-center transition-all ${
                      isTrietTieu
                        ? "bg-slate-50/80 border-slate-200/80 text-slate-400 opacity-60 line-through"
                        : "bg-red-50/90 border-red-300/80 text-red-900 shadow-2xs ring-1 ring-red-400/30"
                    }`}
                    title={
                      isTrietTieu
                        ? `${item.label} (${item.val}): số dư ${item.rem} bị triệt tiêu theo cặp (có ${item.totalCount} số dư giống nhau -> bỏ cặp trùng)`
                        : item.isOddRemaining
                        ? `${item.label} (${item.val}): số dư ${item.rem} (có ${item.totalCount} số dư giống nhau -> bỏ 1 cặp, giữ lại 1 số làm Hào ${item.rem} ĐỘNG)`
                        : `${item.label} (${item.val}): số dư ${item.rem} độc nhất -> Hào ${item.rem} ĐỘNG!`
                    }
                  >
                    <span className="text-[8.5px] font-bold uppercase tracking-tight no-underline text-slate-600">
                      {item.label}
                    </span>
                    <span className="text-[10px] font-black leading-tight">
                      dư {item.rem}
                    </span>
                    <span className="text-[7.5px] font-extrabold no-underline uppercase leading-none mt-0.5">
                      {isTrietTieu ? "Triệt tiêu" : `Hào ${item.rem} Động`}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Ghi chú nguyên tắc bỏ cặp trùng */}
            <div className="text-[8.5px] text-slate-500 italic px-1 pt-0.5 border-t border-amber-100/60 flex items-center justify-between">
              <span>💡 Chỉ bỏ các cặp số dư giống nhau (3 số dư trùng thì bỏ 2, giữ 1 làm hào động)</span>
            </div>

            {/* Kết luận hào động */}
            <div className="flex items-center justify-between text-[9.5px] pt-1 px-1 bg-amber-50/40 rounded-lg">
              <span className="text-slate-700">
                Hào động còn lại:{" "}
                {calcResult.activeHaoNums.length > 0 ? (
                  <strong className="text-red-700 font-black">
                    Hào {calcResult.activeHaoNums.join(", ")}
                  </strong>
                ) : (
                  <span className="text-slate-500 italic">Không có (các số dư triệt tiêu hết - Quẻ Tĩnh)</span>
                )}
              </span>
              <span className="text-[9px] text-amber-900/80 italic font-semibold">
                (Thượng: Quẻ Biến | Hạ: Quẻ Chính)
              </span>
            </div>
          </div>

          {/* Thanh Nhập Quẻ Thượng / Hạ Thủ Công (Ưu tiên thay thế tính toán tự động) */}
          <div className="flex flex-col gap-2 p-2.5 rounded-xl bg-white/95 border border-amber-300 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${isManualActive ? "bg-emerald-600 animate-pulse" : "bg-amber-600"}`} />
                <span className="text-[10.5px] sm:text-[11px] font-black text-amber-950 uppercase tracking-wide">
                  Nhập Quẻ Thượng / Hạ Thủ Công
                </span>
                {isManualActive && (
                  <span className="text-[8.5px] font-black px-2 py-0.5 rounded-full bg-emerald-600 text-white shadow-2xs">
                    Thủ công đang bật
                  </span>
                )}
              </div>

              {isManualActive && (
                <button
                  type="button"
                  onClick={handleClearManual}
                  className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[9px] sm:text-[9.5px] font-black transition-colors cursor-pointer border border-rose-200 shadow-2xs"
                  title="Xóa quẻ thủ công để tính lại theo Giờ, Ngày, Tháng, Năm"
                >
                  <RotateCcw className="w-3 h-3 text-rose-600" />
                  <span>Xóa thủ công</span>
                </button>
              )}
            </div>

            {/* Hai ô nhập Quẻ Thượng & Quẻ Hạ */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {/* 1. Nhập Quẻ Thượng */}
              <div className="relative flex flex-col gap-1 bg-amber-50/50 p-2 rounded-xl border border-amber-200 shadow-2xs">
                <div className="flex items-center justify-between text-[10px] font-bold text-amber-950">
                  <label className="flex items-center gap-1 font-black uppercase text-amber-900 text-[10px]">
                    <span>Quẻ Thượng (6 hào trên)</span>
                  </label>
                  {matchedUpperHex && (
                    <span className="text-[9px] font-bold text-emerald-800 bg-emerald-100/70 border border-emerald-300/80 px-1.5 py-0.2 rounded">
                      {matchedUpperHex.trigramDesc}
                    </span>
                  )}
                </div>

                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={manualUpperText}
                    onFocus={() => setShowUpperSuggestions(true)}
                    onChange={(e) => {
                      setManualUpperText(e.target.value);
                      setShowUpperSuggestions(true);
                    }}
                    placeholder="VD: Đoài (Thuần Đoài), Ích, Càn, Tốn..."
                    className="w-full h-8 px-2.5 pr-8 text-xs font-bold text-slate-800 bg-white hover:bg-amber-50/50 focus:bg-white border border-amber-200 rounded-lg focus:outline-none focus:ring-1.5 focus:ring-amber-500 transition-all placeholder:font-normal placeholder:text-slate-400"
                  />
                  {manualUpperText && (
                    <button
                      type="button"
                      onClick={() => {
                        setManualUpperText("");
                        setShowUpperSuggestions(false);
                      }}
                      className="absolute right-2 p-0.5 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                      title="Xóa quẻ thượng"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Matched Preview */}
                {manualUpperText.trim() !== "" && (
                  <div className="flex items-center justify-between text-[9.5px] px-1 pt-0.5">
                    {matchedUpperHex ? (
                      <span className="text-emerald-800 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                        Nhận diện: <strong className="font-black text-emerald-950">{matchedUpperHex.fullName}</strong>
                      </span>
                    ) : (
                      <span className="text-amber-800/80 italic">
                        Chưa khớp, chọn gợi ý bên dưới
                      </span>
                    )}
                  </div>
                )}

                {/* Suggestions Dropdown */}
                {showUpperSuggestions && (
                  <div className="absolute top-[102%] left-0 right-0 z-50 bg-white border border-amber-300 rounded-xl shadow-xl max-h-56 overflow-y-auto p-1 flex flex-col gap-0.5">
                    <div className="flex items-center justify-between px-2 py-1 border-b border-amber-100 text-[9px] font-bold text-slate-500 sticky top-0 bg-white z-10">
                      <span>{manualUpperText.trim() ? "Quẻ khớp với từ khóa" : "Gợi ý 8 Quẻ Bát Thuần"}</span>
                      <button
                        type="button"
                        onClick={() => setShowUpperSuggestions(false)}
                        className="text-slate-400 hover:text-slate-600 cursor-pointer text-[10px]"
                      >
                        Đóng ✕
                      </button>
                    </div>
                    {(() => {
                      const list = getHexagramSuggestions(manualUpperText).slice(0, 8);

                      if (list.length === 0) {
                        return <div className="p-2 text-center text-[10.5px] text-slate-400">Không tìm thấy quẻ khớp &quot;{manualUpperText}&quot;</div>;
                      }

                      return list.map((h, idx) => (
                        <button
                          key={h.key}
                          type="button"
                          onClick={() => {
                            setManualUpperText(h.fullName);
                            setShowUpperSuggestions(false);
                          }}
                          className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-[11px] cursor-pointer transition-colors ${
                            idx === 0 && manualUpperText.trim() ? "bg-amber-100/90 text-amber-950 font-black border border-amber-300/80" : "hover:bg-amber-50 text-slate-800"
                          }`}
                        >
                          <div className="flex items-center gap-1.5 truncate">
                            {idx === 0 && manualUpperText.trim() && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            )}
                            <span className="font-bold">
                              {h.fullName}
                            </span>
                            {h.shortName !== h.fullName && (
                              <span className="text-[10px] text-amber-800/80 font-normal">
                                ({h.shortName})
                              </span>
                            )}
                          </div>
                          <span className="text-[9.5px] text-slate-500 shrink-0 ml-2 font-mono">{h.trigramDesc}</span>
                        </button>
                      ));
                    })()}
                  </div>
                )}
              </div>

              {/* 2. Nhập Quẻ Hạ */}
              <div className="relative flex flex-col gap-1 bg-amber-50/50 p-2 rounded-xl border border-amber-200 shadow-2xs">
                <div className="flex items-center justify-between text-[10px] font-bold text-amber-950">
                  <label className="flex items-center gap-1 font-black uppercase text-amber-900 text-[10px]">
                    <span>Quẻ Hạ (6 hào dưới)</span>
                  </label>
                  {matchedLowerHex && (
                    <span className="text-[9px] font-bold text-emerald-800 bg-emerald-100/70 border border-emerald-300/80 px-1.5 py-0.2 rounded">
                      {matchedLowerHex.trigramDesc}
                    </span>
                  )}
                </div>

                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={manualLowerText}
                    onFocus={() => setShowLowerSuggestions(true)}
                    onChange={(e) => {
                      setManualLowerText(e.target.value);
                      setShowLowerSuggestions(true);
                    }}
                    placeholder="VD: Vị Tế, Đoài, Ích, Càn, Khảm..."
                    className="w-full h-8 px-2.5 pr-8 text-xs font-bold text-slate-800 bg-white hover:bg-amber-50/50 focus:bg-white border border-amber-200 rounded-lg focus:outline-none focus:ring-1.5 focus:ring-amber-500 transition-all placeholder:font-normal placeholder:text-slate-400"
                  />
                  {manualLowerText && (
                    <button
                      type="button"
                      onClick={() => {
                        setManualLowerText("");
                        setShowLowerSuggestions(false);
                      }}
                      className="absolute right-2 p-0.5 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                      title="Xóa quẻ hạ"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Matched Preview */}
                {manualLowerText.trim() !== "" && (
                  <div className="flex items-center justify-between text-[9.5px] px-1 pt-0.5">
                    {matchedLowerHex ? (
                      <span className="text-emerald-800 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                        Nhận diện: <strong className="font-black text-emerald-950">{matchedLowerHex.fullName}</strong>
                      </span>
                    ) : (
                      <span className="text-amber-800/80 italic">
                        Chưa khớp, chọn gợi ý bên dưới
                      </span>
                    )}
                  </div>
                )}

                {/* Suggestions Dropdown */}
                {showLowerSuggestions && (
                  <div className="absolute top-[102%] left-0 right-0 z-50 bg-white border border-amber-300 rounded-xl shadow-xl max-h-56 overflow-y-auto p-1 flex flex-col gap-0.5">
                    <div className="flex items-center justify-between px-2 py-1 border-b border-amber-100 text-[9px] font-bold text-slate-500 sticky top-0 bg-white z-10">
                      <span>{manualLowerText.trim() ? "Quẻ khớp với từ khóa" : "Gợi ý 8 Quẻ Bát Thuần"}</span>
                      <button
                        type="button"
                        onClick={() => setShowLowerSuggestions(false)}
                        className="text-slate-400 hover:text-slate-600 cursor-pointer text-[10px]"
                      >
                        Đóng ✕
                      </button>
                    </div>
                    {(() => {
                      const list = getHexagramSuggestions(manualLowerText).slice(0, 8);

                      if (list.length === 0) {
                        return <div className="p-2 text-center text-[10.5px] text-slate-400">Không tìm thấy quẻ khớp &quot;{manualLowerText}&quot;</div>;
                      }

                      return list.map((h, idx) => (
                        <button
                          key={h.key}
                          type="button"
                          onClick={() => {
                            setManualLowerText(h.fullName);
                            setShowLowerSuggestions(false);
                          }}
                          className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-[11px] cursor-pointer transition-colors ${
                            idx === 0 && manualLowerText.trim() ? "bg-amber-100/90 text-amber-950 font-black border border-amber-300/80" : "hover:bg-amber-50 text-slate-800"
                          }`}
                        >
                          <div className="flex items-center gap-1.5 truncate">
                            {idx === 0 && manualLowerText.trim() && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            )}
                            <span className="font-bold">
                              {h.fullName}
                            </span>
                            {h.shortName !== h.fullName && (
                              <span className="text-[10px] text-amber-800/80 font-normal">
                                ({h.shortName})
                              </span>
                            )}
                          </div>
                          <span className="text-[9.5px] text-slate-500 shrink-0 ml-2 font-mono">{h.trigramDesc}</span>
                        </button>
                      ));
                    })()}
                  </div>
                )}
              </div>
            </div>

            {/* Trạng thái áp dụng khi có nhập thủ công */}
            {isManualActive && (
              <div className="flex items-center justify-between p-1.5 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-950 text-[9.5px] font-bold">
                <span className="flex items-center gap-1 truncate">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Đang dùng quẻ thủ công: <strong className="underline text-emerald-950">{effectiveUpperHexName}</strong> (Thượng) / <strong className="underline text-emerald-950">{effectiveLowerHexName}</strong> (Hạ)</span>
                </span>
                <span className="text-[8.5px] text-emerald-700 italic shrink-0 ml-1">
                  (Bỏ qua phép tính ngày giờ)
                </span>
              </div>
            )}
          </div>

          {/* Button Lập Quẻ 12 Hào */}
          <button
            onClick={handleApplyCalculatedHex}
            className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-amber-600 via-amber-700 to-amber-800 hover:from-amber-500 hover:to-amber-700 text-white font-black uppercase tracking-wider flex items-center justify-between shadow-sm hover:shadow active:scale-[0.99] transition-all cursor-pointer border border-amber-500/40"
            title={`Đặt Quẻ: Trên: ${effectiveUpperHexName} — Dưới: ${effectiveLowerHexName}`}
          >
            <Sparkles className="w-4 h-4 text-amber-200 animate-pulse shrink-0" />
            <div className="flex flex-col items-center justify-center flex-1 leading-tight text-center px-2">
              <span className="text-xs sm:text-[13px] text-amber-100 drop-shadow-xs font-black flex items-center justify-center gap-1">
                {effectiveUpperHexName} {isManualActive && <span className="text-[9px] font-normal text-amber-200">(Thủ công)</span>}
              </span>
              <span className="text-xs sm:text-[13px] text-white drop-shadow-xs font-black flex items-center justify-center gap-1">
                {effectiveLowerHexName} {isManualActive && <span className="text-[9px] font-normal text-amber-200">(Thủ công)</span>}
              </span>
            </div>
            <ArrowRight className="w-4 h-4 text-amber-200 shrink-0" />
          </button>
        </div>
      </div>

      {/* Main 12-line Hexagram Card (Directly identical to Thai To Tab) */}
      {(() => {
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

        const renderQueChinhPart = (originalIdx: number) => {
          const lineVal = hex12Lines[originalIdx];
          const branchName = mainBranches[originalIdx] || "";
          const palaceElement = PALACE_TO_ELEMENT[middleFamName] || "";
          const branchElement = BRANCH_TO_ELEMENT[branchName] || "";
          const lucThanVal = getLucThanLocal(palaceElement, branchElement);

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
                    title={`Hào ${originalIdx + 1} (${branchName}): Dương. Click để bật/tắt ĐỘNG`}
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
                    title={`Hào ${originalIdx + 1} (${branchName}): Âm. Click để bật/tắt ĐỘNG`}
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
                title={`Nhấp để đổi hào ${originalIdx + 1} (${branchName}) thành ${lineVal === 1 ? "Âm" : "Dương"}`}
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

        const renderDiaChi12HaoPart = (originalIdx: number) => {
          const chiName = CHI_NAMES[originalIdx] || "";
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
          <div className="w-full max-w-[570px] mx-auto bg-amber-50/50 border border-amber-200/80 rounded-2xl pb-4 pt-4 px-2 sm:px-4 shadow-sm backdrop-blur-xs flex flex-col gap-2.5 overflow-x-auto">
            <div className="w-fit mx-auto min-w-[520px] pl-2.5 pr-2 flex flex-col gap-2.5">
              {/* Header / Title */}
              <div className="flex flex-col items-center gap-1 border-b border-amber-200/65 pb-2 text-center w-full">
                <h3 className="text-[11px] font-black text-amber-900 tracking-tight uppercase leading-none flex items-center gap-1 justify-center">
                  <span>Quẻ 12 Hào: {effectiveUpperHexName} (Thượng) / {effectiveLowerHexName} (Hạ)</span>
                  {isManualActive && (
                    <span className="text-[8px] px-1.5 py-0.2 rounded bg-amber-600 text-white font-bold normal-case">
                      Thủ công
                    </span>
                  )}
                </h3>
                <div className="flex items-center gap-1.5 justify-center flex-wrap">
                  <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200/80 leading-none">
                    Quy ước: Hào 1 (dưới) → Hào 12 (trên)
                  </span>
                  <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 leading-none">
                    Chạm hào để Động / Tĩnh
                  </span>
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
      </div>
    </div>

      {/* Phần Kiểm Tra 4.096 Biến Quẻ 12 Hào (Liên Sơn Dịch) */}
      <div className="w-full">
        <MuoiHaiHaoAudit
          base12Lines={hex12Lines}
          rootRedFam={currentRedFam}
          onApplyDong={(dongMask) => setHex12Dong(dongMask)}
          currentDong={hex12Dong}
          effectiveUpperHexName={effectiveUpperHexName}
          effectiveLowerHexName={effectiveLowerHexName}
        />
      </div>

      {/* Modal Bảng Chọn Năm Cần Xem để Tính Số Bất Kỳ */}
      {showYearPickerModal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/45 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setShowYearPickerModal(false)}
        >
          <div 
            className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-amber-200 overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-4 py-3 bg-gradient-to-r from-amber-100/80 via-orange-50 to-amber-100/80 border-b border-amber-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-700 text-white flex items-center justify-center shadow-xs">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-amber-950 uppercase tracking-tight">
                    Chọn Năm Cần Xem
                  </h3>
                  <p className="text-[11px] font-bold text-amber-800/90">
                    Số bất kỳ = (Số ngày âm × 12) + Năm
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowYearPickerModal(false)}
                className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-black/5 transition-colors cursor-pointer"
                title="Đóng bảng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-4 flex flex-col gap-3.5 max-h-[75vh] overflow-y-auto">
              {/* Box Nhập / Điều chỉnh năm */}
              <div className="flex flex-col gap-2 p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black text-amber-900 uppercase">
                    Nhập năm cần xem:
                  </span>
                  <span className="text-[10px] text-amber-800 font-bold">
                    (Hoặc bấm nhanh danh sách bên dưới)
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCalcYear(prev => Math.max(1900, prev - 1))}
                    className="w-9 h-9 rounded-xl bg-white border border-amber-300 font-black text-amber-950 hover:bg-amber-100 flex items-center justify-center cursor-pointer shadow-2xs text-sm active:scale-95 transition-all"
                    title="Năm trước"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={calcYear}
                    onChange={(e) => setCalcYear(Number(e.target.value) || 2026)}
                    className="flex-1 h-9 text-center text-base font-black text-amber-950 bg-white border border-amber-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-2xs"
                  />
                  <button
                    type="button"
                    onClick={() => setCalcYear(prev => Math.min(2100, prev + 1))}
                    className="w-9 h-9 rounded-xl bg-white border border-amber-300 font-black text-amber-950 hover:bg-amber-100 flex items-center justify-center cursor-pointer shadow-2xs text-sm active:scale-95 transition-all"
                    title="Năm sau"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectYearForSoBatKy(calcYear)}
                    className="px-4 h-9 rounded-xl bg-amber-800 hover:bg-amber-900 text-white font-black text-xs uppercase tracking-wider cursor-pointer shadow-xs transition-all active:scale-95 shrink-0 flex items-center gap-1.5"
                  >
                    <span>Chọn Năm {calcYear}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Công thức tính cụ thể cho năm đang nhập */}
                {(() => {
                  const days = getDaysInLunarYear(calcYear);
                  const result = days * 12 + calcYear;
                  const canChi = getYearCanChi(calcYear);
                  return (
                    <div className="pt-2 border-t border-amber-200/70 flex flex-wrap items-center justify-between gap-1 text-[11px]">
                      <span className="text-amber-900 font-bold">
                        Năm {calcYear} ({canChi}): <span className="text-amber-700 font-extrabold">{days} ngày âm</span>
                      </span>
                      <span className="font-black text-emerald-900 bg-emerald-100/90 px-2 py-0.5 rounded-lg border border-emerald-300/80 shadow-2xs">
                        {days} × 12 + {calcYear} = <strong className="text-emerald-950 text-xs">{result}</strong>
                      </span>
                    </div>
                  );
                })()}
              </div>

              {/* Danh sách các năm bấm chọn nhanh */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-black text-slate-700 uppercase tracking-tight">
                  Bấm chọn trực tiếp năm:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[2024, 2025, 2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035].map((y) => {
                    const days = getDaysInLunarYear(y);
                    const result = days * 12 + y;
                    const canChi = getYearCanChi(y);
                    const isSelected = y === 2026;

                    return (
                      <button
                        key={y}
                        type="button"
                        onClick={() => handleSelectYearForSoBatKy(y)}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col gap-1 active:scale-95 shadow-2xs ${
                          isSelected
                            ? "bg-amber-100/90 border-amber-500 ring-1.5 ring-amber-400"
                            : "bg-white hover:bg-amber-50/80 border-slate-200 hover:border-amber-300"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-black text-xs text-amber-950">
                            Năm {y}
                          </span>
                          <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-1 py-0.5 rounded">
                            {canChi}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[10.5px] text-slate-600">
                          <span>{days} ngày âm</span>
                          <span className="font-black text-emerald-900 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 text-[11px]">
                            ➔ {result}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
              <span>Ví dụ: Năm 2026 có 354 ngày: <strong>354 × 12 + 2026 = 6274</strong></span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSoBatKy("");
                    setSelectedYearNote("");
                    setShowYearPickerModal(false);
                  }}
                  className="px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-lg border border-rose-200 shadow-2xs cursor-pointer text-[11px]"
                  title="Xóa để trống ô số bất kỳ"
                >
                  Để trống ô số
                </button>
                <button
                  type="button"
                  onClick={() => setShowYearPickerModal(false)}
                  className="px-3.5 py-1 bg-white hover:bg-slate-100 text-slate-700 font-bold rounded-lg border border-slate-200 shadow-2xs cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MuoiHaiHaoTab;
