import React, { useState, useMemo, useEffect } from 'react';

// Giờ Can Chi: Tý=1, Sửu=2, Dần=3, Mão=4, Thìn=5, Tỵ=6, Ngọ=7, Mùi=8, Thân=9, Dậu=10, Tuất=11, Hợi=12
const CHI_HOURS = [
  { val: 0, chiNum: 1, name: "Tý (23-1h)", standardHour: 0 },
  { val: 2, chiNum: 2, name: "Sửu (1-3h)", standardHour: 2 },
  { val: 4, chiNum: 3, name: "Dần (3-5h)", standardHour: 4 },
  { val: 6, chiNum: 4, name: "Mão (5-7h)", standardHour: 6 },
  { val: 8, chiNum: 5, name: "Thìn (7-9h)", standardHour: 8 },
  { val: 10, chiNum: 6, name: "Tỵ (9-11h)", standardHour: 10 },
  { val: 12, chiNum: 7, name: "Ngọ (11-13h)", standardHour: 12 },
  { val: 14, chiNum: 8, name: "Mùi (13-15h)", standardHour: 14 },
  { val: 16, chiNum: 9, name: "Thân (15-17h)", standardHour: 16 },
  { val: 18, chiNum: 10, name: "Dậu (17-19h)", standardHour: 18 },
  { val: 20, chiNum: 11, name: "Tuất (19-21h)", standardHour: 20 },
  { val: 22, chiNum: 12, name: "Hợi (21-23h)", standardHour: 22 },
];

// Tiên Thiên Bát Quái: Càn 1, Đoài 2, Ly 3, Chấn 4, Tốn 5, Khảm 6, Cấn 7, Khôn 8
const TIEN_THIEN_QUE: Record<number, { name: string; symbol: string }> = {
  1: { name: "Càn", symbol: "☰" },
  2: { name: "Đoài", symbol: "☱" },
  3: { name: "Ly", symbol: "☲" },
  4: { name: "Chấn", symbol: "☳" },
  5: { name: "Tốn", symbol: "☴" },
  6: { name: "Khảm", symbol: "☵" },
  7: { name: "Cấn", symbol: "☶" },
  8: { name: "Khôn", symbol: "☷" },
};

function getTienThienQue(val: number) {
  if (val <= 0) return { rem: 0, name: "-", symbol: "" };
  const mod = val % 8;
  const rem = mod === 0 ? 8 : mod;
  return {
    rem,
    name: TIEN_THIEN_QUE[rem]?.name || "-",
    symbol: TIEN_THIEN_QUE[rem]?.symbol || ""
  };
}

// 3 hào của từng quẻ từ dưới lên trên (hào 1, 2, 3)
const TRIGRAM_3_LINES: Record<string, [number, number, number]> = {
  "Càn": [1, 1, 1],
  "Đoài": [1, 1, 0],
  "Ly": [1, 0, 1],
  "Chấn": [1, 0, 0],
  "Tốn": [0, 1, 1],
  "Khảm": [0, 1, 0],
  "Cấn": [0, 0, 1],
  "Khôn": [0, 0, 0],
};

// Vẽ quẻ nhỏ (từ trên xuống dưới)
const TRIGRAM_BARS_DRAW: Record<string, number[]> = {
  "Càn": [1, 1, 1],
  "Đoài": [0, 1, 1],
  "Ly": [1, 0, 1],
  "Chấn": [0, 0, 1],
  "Tốn": [1, 1, 0],
  "Khảm": [0, 1, 0],
  "Cấn": [1, 0, 0],
  "Khôn": [0, 0, 0],
};

const PALACE_NAMES = ["Khôn", "Chấn", "Khảm", "Đoài", "Cấn", "Ly", "Tốn", "Càn"];

const TIEN_THIEN = ["Càn", "Đoài", "Ly", "Chấn", "Tốn", "Khảm", "Cấn", "Khôn"];
const LIEN_SON_BAT_SAN = ["PV", "SK", "NQ", "PĐ", "LS", "HH", "TY", "TM"];

const TRI_NAME_TO_VAL: Record<string, number> = {
  "Càn": 7,
  "Tốn": 6,
  "Ly": 5,
  "Cấn": 4,
  "Đoài": 3,
  "Khảm": 2,
  "Chấn": 1,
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

function getLienSonDich2Ho(
  redFam: string,
  mutantUpper: string,
  mutantLower: string
): { labelUpper: string; labelLower: string; baseBatSan: string } {
  if (!redFam || !mutantUpper || !mutantLower) {
    return { labelUpper: "", labelLower: "", baseBatSan: "" };
  }

  const valUpper = TRI_NAME_TO_VAL[mutantUpper] ?? 0;
  const valLower = TRI_NAME_TO_VAL[mutantLower] ?? 0;
  const changedXor = valUpper ^ valLower;
  const baseBatSan = XOR_TO_BAT_SAN[changedXor] || "PV";

  const startTriIdx = TIEN_THIEN.indexOf(redFam);
  const startBsIdx = LIEN_SON_BAT_SAN.indexOf(baseBatSan);

  if (startTriIdx === -1 || startBsIdx === -1) {
    return { labelUpper: "", labelLower: "", baseBatSan };
  }

  const targetUpperIdx = TIEN_THIEN.indexOf(mutantUpper);
  let labelUpper = "";
  if (targetUpperIdx !== -1) {
    const distUpper = (targetUpperIdx - startTriIdx + 8) % 8;
    labelUpper = LIEN_SON_BAT_SAN[(startBsIdx + distUpper) % 8];
  }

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

  const halfIndices = [halfStart, halfStart + 1, halfStart + 2, halfStart + 3, halfStart + 4, halfStart + 5];
  const topIndices = [halfStart + 3, halfStart + 4, halfStart + 5];

  const hasAnyDong = halfIndices.some((i) => hex12Dong[i]);

  const mutatedHalfLines = halfIndices.map((i) => {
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

  const changedXor = mutTopVal ^ mutBotVal;
  const baseBatSan = XOR_TO_BAT_SAN[changedXor] || "PV";

  const startTriIdx = TIEN_THIEN.indexOf(rootFam);
  const startBsIdx = LIEN_SON_BAT_SAN.indexOf(baseBatSan);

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
  const lowerLines = lines12.slice(0, 6);
  const lowerBotTri = (lowerLines[2] === 1 ? 4 : 0) | (lowerLines[1] === 1 ? 2 : 0) | (lowerLines[0] === 1 ? 1 : 0);
  const lowerTopTri = (lowerLines[5] === 1 ? 4 : 0) | (lowerLines[4] === 1 ? 2 : 0) | (lowerLines[3] === 1 ? 1 : 0);

  for (let i = 0; i < 6; i++) {
    const branchArray = i < 3 ? NAP_GIAP_BOT[lowerBotTri] : NAP_GIAP_TOP[lowerTopTri];
    const branch = i < 3 ? branchArray[i] : branchArray[i - 3];
    branches.push(branch || "");
  }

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

function getHaoBienInfo(lines12: number[], originalIdx: number, middleFamName: string) {
  const isUpper = originalIdx >= 6;
  const sixLines = isUpper ? lines12.slice(6, 12) : lines12.slice(0, 6);
  const localIdx = isUpper ? originalIdx - 6 : originalIdx;
  const mutatedSixLines = sixLines.map((val, idx) => (idx === localIdx ? (val === 1 ? 0 : 1) : val));

  const botTri =
    (mutatedSixLines[2] === 1 ? 4 : 0) |
    (mutatedSixLines[1] === 1 ? 2 : 0) |
    (mutatedSixLines[0] === 1 ? 1 : 0);
  const topTri =
    (mutatedSixLines[5] === 1 ? 4 : 0) |
    (mutatedSixLines[4] === 1 ? 2 : 0) |
    (mutatedSixLines[3] === 1 ? 1 : 0);

  const branchArray = localIdx < 3 ? NAP_GIAP_BOT[botTri] : NAP_GIAP_TOP[topTri];
  const mutantBranch = (localIdx < 3 ? branchArray[localIdx] : branchArray[localIdx - 3]) || "";

  const palaceElement = PALACE_TO_ELEMENT[middleFamName] || "";
  const mutantBranchElement = BRANCH_TO_ELEMENT[mutantBranch] || "";
  const mutantLucThan = getLucThanLocal(palaceElement, mutantBranchElement);

  return { mutantBranch, mutantLucThan, botTri, topTri };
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

  switch (xor) {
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

function isHinhTuTuyet(b1: string, b2: string): boolean {
  if (!b1 || !b2) return false;
  const n1 = b1.trim().replace("Tị", "Tỵ");
  const n2 = b2.trim().replace("Tị", "Tỵ");
  const match = (x: string, y: string) =>
    (n1 === x && n2 === y) || (n1 === y && n2 === x);

  return (
    match("Tý", "Mão") ||
    match("Dần", "Tỵ") ||
    match("Tỵ", "Thân") ||
    match("Dần", "Thân") ||
    match("Sửu", "Mùi") ||
    match("Mùi", "Tuất") ||
    match("Sửu", "Tuất") ||
    match("Thìn", "Thìn") ||
    match("Ngọ", "Ngọ") ||
    match("Dậu", "Dậu") ||
    match("Hợi", "Hợi") ||
    match("Dần", "Dậu") ||
    match("Mão", "Thân") ||
    match("Hợi", "Ngọ") ||
    match("Tý", "Tỵ")
  );
}

export function TuViHoiTab(_props?: { onRequireApiKey?: () => void }) {
  // Trạng thái Người Nam: Giờ, Ngày, Tháng, Năm (dạng chuỗi để xóa trắng và gõ tự do)
  const [maleHour, setMaleHour] = useState<number>(10);
  const [maleDay, setMaleDay] = useState<string>("15");
  const [maleMonth, setMaleMonth] = useState<string>("8");
  const [maleYear, setMaleYear] = useState<string>("1990");

  // Trạng thái Người Nữ: Giờ, Ngày, Tháng, Năm
  const [femaleHour, setFemaleHour] = useState<number>(14);
  const [femaleDay, setFemaleDay] = useState<string>("20");
  const [femaleMonth, setFemaleMonth] = useState<string>("10");
  const [femaleYear, setFemaleYear] = useState<string>("1992");

  // Xử lý nhập ngày
  const handleDayChange = (raw: string, setter: (val: string) => void) => {
    const digits = raw.replace(/\D/g, '');
    if (digits === '') {
      setter('');
      return;
    }
    const num = parseInt(digits, 10);
    setter(num > 31 ? '31' : digits);
  };

  // Xử lý nhập tháng
  const handleMonthChange = (raw: string, setter: (val: string) => void) => {
    const digits = raw.replace(/\D/g, '');
    if (digits === '') {
      setter('');
      return;
    }
    const num = parseInt(digits, 10);
    setter(num > 12 ? '12' : digits);
  };

  // Xử lý nhập năm
  const handleYearChange = (raw: string, setter: (val: string) => void) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    setter(digits);
  };

  // Tính toán hàng Tổng:
  const maleChiObj = CHI_HOURS.find((h) => h.standardHour === maleHour);
  const femaleChiObj = CHI_HOURS.find((h) => h.standardHour === femaleHour);
  const maleChiNum = maleChiObj ? maleChiObj.chiNum : 1;
  const femaleChiNum = femaleChiObj ? femaleChiObj.chiNum : 1;
  const totalHour = maleChiNum + femaleChiNum;

  const totalDay = (parseInt(maleDay, 10) || 0) + (parseInt(femaleDay, 10) || 0);
  const totalMonth = (parseInt(maleMonth, 10) || 0) + (parseInt(femaleMonth, 10) || 0);
  const totalYear = (parseInt(maleYear, 10) || 0) + (parseInt(femaleYear, 10) || 0);

  // Tính toán hàng "Chia 8" theo Tiên Thiên Bát Quái
  const hourQue = getTienThienQue(totalHour);
  const dayQue = getTienThienQue(totalDay);
  const monthQue = getTienThienQue(totalMonth);
  const yearQue = getTienThienQue(totalYear);

  // ==========================================
  // LẬP QUẺ 12 HÀO GHÉP THEO GIỜ / NĂM / NGÀY / THÁNG
  // ==========================================
  // Thượng quái: Quẻ Giờ (hào 10-12), Quẻ Năm (hào 7-9)
  // Hạ quái: Quẻ Ngày (hào 4-6), Quẻ Tháng (hào 1-3)
  const initialCalculatedLines = useMemo(() => {
    const gLines = TRIGRAM_3_LINES[hourQue.name] || [0, 1, 0];
    const yLines = TRIGRAM_3_LINES[yearQue.name] || [0, 1, 0];
    const dLines = TRIGRAM_3_LINES[dayQue.name] || [1, 0, 1];
    const mLines = TRIGRAM_3_LINES[monthQue.name] || [1, 1, 0];

    return [
      mLines[0], mLines[1], mLines[2], // Hào 1, 2, 3: Quẻ Tháng
      dLines[0], dLines[1], dLines[2], // Hào 4, 5, 6: Quẻ Ngày
      yLines[0], yLines[1], yLines[2], // Hào 7, 8, 9: Quẻ Năm
      gLines[0], gLines[1], gLines[2], // Hào 10, 11, 12: Quẻ Giờ
    ];
  }, [hourQue.name, yearQue.name, dayQue.name, monthQue.name]);

  const [hex12Lines, setHex12Lines] = useState<number[]>(initialCalculatedLines);
  const [hex12Dong, setHex12Dong] = useState<boolean[]>(Array(12).fill(false));
  const [customCungList1, setCustomCungList1] = useState<string[]>(Array(12).fill(""));
  const [customCungList2, setCustomCungList2] = useState<string[]>(Array(12).fill(""));

  // Tự động cập nhật các hào khi 4 quẻ thay đổi
  useEffect(() => {
    setHex12Lines(initialCalculatedLines);
  }, [initialCalculatedLines]);

  // An 12 Cung (Mệnh, Phụ, Phúc...) từ hào được chọn
  const an12CungFrom = (startIdx: number, colIndex: 1 | 2 = 1) => {
    const PALACES_12 = ["Mệnh", "Phụ", "Phúc", "Điền", "Quan", "Nô", "Di", "Ách", "Tài", "Tử", "Thê", "Bào"];
    const targetList = colIndex === 1 ? customCungList1 : customCungList2;
    const currentVal = targetList[startIdx];
    const isCurrentMenh = currentVal?.trim().toLowerCase() === "mệnh" || currentVal?.trim().toLowerCase() === "menh";

    if (isCurrentMenh) {
      if (colIndex === 1) setCustomCungList1(Array(12).fill(""));
      else setCustomCungList2(Array(12).fill(""));
      return;
    }

    const next = Array(12).fill("");
    for (let i = 0; i < 12; i++) {
      const palaceIdx = (i - startIdx + 12) % 12;
      next[i] = PALACES_12[palaceIdx];
    }
    if (colIndex === 1) {
      setCustomCungList1(next);
    } else {
      setCustomCungList2(next);
    }
  };

  // Tính Họ Quẻ (Thượng, Trung, Hạ)
  const sixLinesLower = [0, 1, 2, 3, 4, 5].map((idx) => hex12Lines[idx]);
  const sixLinesUpper = [6, 7, 8, 9, 10, 11].map((idx) => hex12Lines[idx]);
  const infoLower = getTrigramDetailsLocal(sixLinesLower);
  const infoUpper = getTrigramDetailsLocal(sixLinesUpper);

  const pTriLower = infoLower.palaceTri;
  const pTriUpper = infoUpper.palaceTri;
  const upperFamName = PALACE_NAMES[pTriUpper] || "";
  const lowerFamName = PALACE_NAMES[pTriLower] || "";

  const xorMiddle = pTriUpper ^ pTriLower;
  let pTriMiddle = pTriLower;
  switch (xorMiddle) {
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

  const mainBranches = getHex12Branches(hex12Lines);

  // Quẻ Biến và Liên Sơn Dịch
  const hex12LinesMutant = useMemo(() => {
    return hex12Lines.map((line, idx) => (hex12Dong[idx] ? (line === 1 ? 0 : 1) : line));
  }, [hex12Lines, hex12Dong]);

  const sixLinesLowerMutant = [0, 1, 2, 3, 4, 5].map((idx) => hex12LinesMutant[idx]);
  const sixLinesUpperMutant = [6, 7, 8, 9, 10, 11].map((idx) => hex12LinesMutant[idx]);
  const infoLowerMutant = getTrigramDetailsLocal(sixLinesLowerMutant);
  const infoUpperMutant = getTrigramDetailsLocal(sixLinesUpperMutant);
  const upperFamNameMutant = PALACE_NAMES[infoUpperMutant.palaceTri] || "";
  const lowerFamNameMutant = PALACE_NAMES[infoLowerMutant.palaceTri] || "";

  const redFam = middleFamName;
  const lienSonResult = getLienSonDich2Ho(redFam, upperFamNameMutant, lowerFamNameMutant);
  const mutantBranches = getHex12Branches(hex12LinesMutant);

  // Vẽ 3 họ quẻ nhỏ bên trái (như trong hình)
  const drawMiniTrigram = (famName: string, isRed: boolean) => {
    const bars = TRIGRAM_BARS_DRAW[famName] || [1, 1, 1];
    return (
      <div className="flex flex-col gap-1 items-center w-full py-0.5 justify-center">
        {bars.map((bit, idx) => (
          bit === 1 ? (
            <div
              key={idx}
              className={`w-[44px] h-[5px] rounded-[1.5px] ${isRed ? "bg-red-600" : "bg-neutral-950"}`}
            />
          ) : (
            <div key={idx} className="w-[44px] h-[5px] flex justify-between">
              <div className={`w-[41%] rounded-[1.5px] ${isRed ? "bg-red-600" : "bg-neutral-950"}`} />
              <div className="w-[18%]" />
              <div className={`w-[41%] rounded-[1.5px] ${isRed ? "bg-red-600" : "bg-neutral-950"}`} />
            </div>
          )
        ))}
      </div>
    );
  };

  // Render từng hàng của Quẻ Chính (Cột 2)
  const renderQueChinhPart = (originalIdx: number) => {
    const lineVal = hex12Lines[originalIdx];
    const branchName = mainBranches[originalIdx] || "";
    const palaceElement = PALACE_TO_ELEMENT[middleFamName] || "";
    const branchElement = BRANCH_TO_ELEMENT[branchName] || "";
    const lucThanVal = getLucThanLocal(palaceElement, branchElement);
    const { mutantBranch } = getHaoBienInfo(hex12Lines, originalIdx, middleFamName);
    const isPairHinhTuyet = isHinhTuTuyet(branchName, mutantBranch);
    const isDong = hex12Dong[originalIdx];

    return (
      <div key={originalIdx} className="h-5 w-[124px] shrink-0 flex items-center gap-1 justify-start">
        {/* 1. Vạch Hào Chính (Bấm vào để Động/Tĩnh) */}
        <div className="w-[48px] shrink-0">
          {lineVal === 1 ? (
            <button
              type="button"
              onClick={() => {
                const next = [...hex12Dong];
                next[originalIdx] = !next[originalIdx];
                setHex12Dong(next);
              }}
              className={`w-full h-3 rounded-[2px] border transition-all flex items-center justify-center cursor-pointer relative shadow-xs ${
                isDong
                  ? "bg-red-600 border-red-700/30 hover:bg-red-500 shadow-[0_0_5px_rgba(220,38,38,0.35)]"
                  : "bg-neutral-950 border-neutral-950/20 hover:bg-neutral-900"
              }`}
              title={`Hào ${originalIdx + 1} (${branchName}): Dương. Bấm để bật/tắt ĐỘNG`}
            >
              <span className="absolute inset-0 bg-white/5 hover:bg-white/0 rounded-[2px]" />
              {isDong && <span className="absolute w-1 h-1 rounded-full bg-white animate-pulse" />}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                const next = [...hex12Dong];
                next[originalIdx] = !next[originalIdx];
                setHex12Dong(next);
              }}
              className="w-full h-3 bg-transparent border-none flex justify-between gap-0.5 items-stretch cursor-pointer relative group"
              title={`Hào ${originalIdx + 1} (${branchName}): Âm. Bấm để bật/tắt ĐỘNG`}
            >
              <div
                className={`w-[42%] rounded-[2px] border transition-all ${
                  isDong
                    ? "bg-red-600 border-red-700/30 hover:bg-red-500"
                    : "bg-neutral-950 border-neutral-950/20 hover:bg-neutral-900"
                }`}
              />
              <div className="w-[16%] flex items-center justify-center">
                {isDong && <span className="w-1 h-1 rounded-full bg-red-600 animate-pulse" />}
              </div>
              <div
                className={`w-[42%] rounded-[2px] border transition-all ${
                  isDong
                    ? "bg-red-600 border-red-700/30 hover:bg-red-500"
                    : "bg-neutral-950 border-neutral-950/20 hover:bg-neutral-900"
                }`}
              />
            </button>
          )}
        </div>

        {/* 2. Biểu tượng Âm Dương ☯ */}
        <button
          type="button"
          onClick={() => {
            const next = [...hex12Lines];
            next[originalIdx] = next[originalIdx] === 1 ? 0 : 1;
            setHex12Lines(next);
          }}
          className={`w-[18px] h-[18px] flex items-center justify-center rounded-full hover:bg-neutral-100 active:scale-95 transition-all text-[9.5px] font-black cursor-pointer select-none border border-neutral-200/50 bg-white shadow-xs ${
            lineVal === 1 ? "text-neutral-900" : "text-neutral-400"
          }`}
          title={`Bấm để đổi hào ${originalIdx + 1} thành ${lineVal === 1 ? "Âm" : "Dương"}`}
        >
          ☯
        </button>

        {/* 3. Địa Chi Hào (Màu vàng nếu cặp ngang bị Hình/Tuyệt) */}
        {isPairHinhTuyet ? (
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
        )}

        {/* 4. Lục Thân */}
        <span
          className="text-[10.5px] font-extrabold text-rose-700/95 leading-none select-none text-center w-[20px] shrink-0 cursor-help"
          title={LUC_THAN_FULL[lucThanVal] ? `${LUC_THAN_FULL[lucThanVal]} (${lucThanVal})` : ""}
        >
          {lucThanVal}
        </span>
      </div>
    );
  };

  // Render cột Hào Biến / Hào Động (Cột 3) kèm Lục Thân kế bên
  const renderHaoBienPart = (originalIdx: number) => {
    const { mutantBranch, mutantLucThan } = getHaoBienInfo(hex12Lines, originalIdx, middleFamName);
    const branchName = mainBranches[originalIdx] || "";
    const isPairHinhTuyet = isHinhTuTuyet(branchName, mutantBranch);

    return (
      <div key={originalIdx} className="h-5 w-[56px] shrink-0 flex items-center justify-between gap-1">
        {/* Địa Chi Hào Động / Biến */}
        <button
          type="button"
          onClick={() => an12CungFrom(originalIdx)}
          className={`w-[28px] h-5 rounded-[4px] font-black text-[11px] flex items-center justify-center cursor-pointer shadow-2xs select-none transition-all active:scale-95 shrink-0 ${
            isPairHinhTuyet
              ? "border border-yellow-500/90 bg-yellow-300 hover:bg-yellow-400 text-yellow-950 ring-1 ring-yellow-400/80 shadow-xs"
              : "border border-amber-200/80 bg-white hover:bg-amber-50 text-amber-900 font-bold"
          }`}
          title={`Hào ${originalIdx + 1} (${branchName}) biến ra: ${mutantBranch} (${mutantLucThan}). Nhấp để an 12 Cung`}
        >
          {mutantBranch}
        </button>

        {/* Lục Thân kế bên Hào Động / Hào Biến */}
        <span
          className="text-[10.5px] font-extrabold text-rose-700/95 leading-none select-none text-center w-[22px] shrink-0 cursor-help"
          title={LUC_THAN_FULL[mutantLucThan] ? `${LUC_THAN_FULL[mutantLucThan]} (${mutantLucThan})` : ""}
        >
          {mutantLucThan}
        </span>
      </div>
    );
  };

  // Render cột Liên Sơn Hào (12 nhãn cát/hung)
  const renderLienSonHaoPart = (originalIdx: number) => {
    const ls = getLienSonDichHao(hex12Lines, originalIdx, redFam, hex12Dong);
    const isDong = hex12Dong[originalIdx];
    const isCat = ["SK", "PĐ", "PV", "TY"].includes(ls.label);

    return (
      <div key={originalIdx} className="h-5 w-[34px] shrink-0 flex items-center justify-center select-none">
        <button
          type="button"
          onClick={() => {
            const next = [...hex12Dong];
            next[originalIdx] = !next[originalIdx];
            setHex12Dong(next);
          }}
          className={`w-[30px] h-5 rounded-[4px] flex items-center justify-center border text-[9.5px] font-black cursor-pointer transition-all active:scale-95 shadow-2xs ${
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

  // Render cột Quẻ Biến (12 hào: vạch + địa chi + lục thân)
  const renderQueBienPart = (originalIdx: number) => {
    const lineValMutant = hex12LinesMutant[originalIdx];
    const branchNameMutant = mutantBranches[originalIdx] || "";
    const palaceElement = PALACE_TO_ELEMENT[middleFamName] || "";
    const branchElementMutant = BRANCH_TO_ELEMENT[branchNameMutant] || "";
    const lucThanValMutant = getLucThanLocal(palaceElement, branchElementMutant);

    return (
      <div key={originalIdx} className="h-5 w-[96px] shrink-0 flex items-center gap-1 justify-start">
        {/* Vạch Quẻ Biến */}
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

        {/* Địa Chi Hào Biến */}
        <span className="text-[11px] font-bold text-amber-900/85 leading-none select-none text-center w-[24px] shrink-0">
          {branchNameMutant}
        </span>

        {/* Lục Thân Hào Biến */}
        <span
          className="text-[10.5px] font-extrabold text-rose-700/95 select-none text-center w-[20px] shrink-0 hover:text-rose-600 transition-colors cursor-help"
          title={LUC_THAN_FULL[lucThanValMutant] ? `${LUC_THAN_FULL[lucThanValMutant]} (${lucThanValMutant})` : ""}
        >
          {lucThanValMutant}
        </span>
      </div>
    );
  };

  // Render cột Ô An Cung (Cột 4 & Cột 5 - Ô nét đứt)
  const renderCungPart = (originalIdx: number, colIndex: 1 | 2 = 1) => {
    const cungVal = (colIndex === 1 ? customCungList1 : customCungList2)[originalIdx] || "";
    const isMenh = cungVal.trim().toLowerCase() === "mệnh" || cungVal.trim().toLowerCase() === "menh";

    return (
      <div key={`${colIndex}-${originalIdx}`} className="h-5 w-[44px] shrink-0 flex items-center justify-center select-none">
        <button
          type="button"
          onClick={() => an12CungFrom(originalIdx, colIndex)}
          className={`w-[44px] h-5 text-[10px] font-black text-center rounded-[4px] px-0.5 transition-all select-none flex items-center justify-center shrink-0 cursor-pointer active:scale-95 ${
            isMenh
              ? "bg-amber-800 border border-amber-950 text-white shadow-xs"
              : cungVal
              ? "bg-white text-amber-950 border border-amber-300/85 hover:bg-amber-50 hover:border-amber-400"
              : "bg-white/70 hover:bg-amber-100/60 text-amber-900/40 border border-dashed border-amber-300/70 hover:border-amber-400"
          }`}
          title={
            isMenh
              ? `Cung Mệnh (Cột ${colIndex}) - Bấm lại để xóa hoặc bấm hào khác để chuyển Mệnh`
              : cungVal
              ? `Cung ${cungVal} (Cột ${colIndex}) - Bấm để chuyển Mệnh vào đây`
              : `Bấm để an 12 Cung (Mệnh) vào Cột ${colIndex} từ hào này`
          }
        >
          {cungVal}
        </button>
      </div>
    );
  };

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col gap-3 font-sans text-slate-900 p-2.5 sm:p-4 bg-white rounded-2xl border border-amber-200 shadow-xs animate-in fade-in duration-200">
      <div className="border-b border-amber-200/80 pb-2">
        <h2 className="text-lg sm:text-xl font-black font-serif text-amber-950">
          Tử Vi Hội
        </h2>
        <p className="text-[11px] text-slate-500">
          Nhập giờ, ngày, tháng, năm sinh cho Nam và Nữ
        </p>
      </div>

      {/* Bảng nhập Nam, Nữ, Tổng và Chia 8 thẳng hàng với nhau */}
      <div className="w-full flex flex-col gap-2">
        {/* Tiêu đề các cột thẳng hàng */}
        <div className="grid grid-cols-[46px_1fr_42px_42px_56px] sm:grid-cols-[56px_1fr_52px_52px_70px] gap-1 sm:gap-1.5 px-2 py-1.5 bg-amber-100/80 rounded-xl text-[11px] sm:text-xs font-black text-amber-950 uppercase tracking-tight text-center items-center">
          <span className="text-center">Người</span>
          <span>Giờ sinh</span>
          <span>Ngày</span>
          <span>Tháng</span>
          <span>Năm</span>
        </div>

        {/* HÀNG 1: NAM */}
        <div className="grid grid-cols-[46px_1fr_42px_42px_56px] sm:grid-cols-[56px_1fr_52px_52px_70px] gap-1 sm:gap-1.5 items-center p-1.5 sm:p-2 rounded-xl bg-blue-50/70 border border-blue-200 shadow-2xs">
          <div className="flex items-center justify-center gap-0.5 text-xs sm:text-sm font-black text-blue-900">
            <span className="text-blue-600 font-bold">♂</span>
            <span>Nam</span>
          </div>

          <select
            value={maleHour}
            onChange={(e) => setMaleHour(parseInt(e.target.value, 10) || 0)}
            className="w-full px-1 py-1.5 sm:px-2 rounded-lg border border-blue-300 bg-white font-bold text-blue-950 text-[11px] sm:text-xs outline-none cursor-pointer focus:border-blue-500"
          >
            {CHI_HOURS.map((h) => (
              <option key={h.val} value={h.standardHour}>
                {h.name}
              </option>
            ))}
          </select>

          <input
            type="text"
            inputMode="numeric"
            value={maleDay}
            onChange={(e) => handleDayChange(e.target.value, setMaleDay)}
            onBlur={() => {
              if (!maleDay || parseInt(maleDay, 10) < 1) setMaleDay('1');
            }}
            className="w-full px-0.5 py-1.5 text-center rounded-lg border border-blue-300 bg-white font-black text-blue-950 text-xs sm:text-sm outline-none focus:border-blue-500"
            placeholder="Ngày"
          />

          <input
            type="text"
            inputMode="numeric"
            value={maleMonth}
            onChange={(e) => handleMonthChange(e.target.value, setMaleMonth)}
            onBlur={() => {
              if (!maleMonth || parseInt(maleMonth, 10) < 1) setMaleMonth('1');
            }}
            className="w-full px-0.5 py-1.5 text-center rounded-lg border border-blue-300 bg-white font-black text-blue-950 text-xs sm:text-sm outline-none focus:border-blue-500"
            placeholder="Tháng"
          />

          <input
            type="text"
            inputMode="numeric"
            value={maleYear}
            onChange={(e) => handleYearChange(e.target.value, setMaleYear)}
            onBlur={() => {
              if (!maleYear || parseInt(maleYear, 10) < 1900) setMaleYear('1990');
            }}
            className="w-full px-0.5 py-1.5 text-center rounded-lg border border-blue-300 bg-white font-black text-blue-950 text-xs sm:text-sm outline-none focus:border-blue-500"
            placeholder="Năm"
          />
        </div>

        {/* HÀNG 2: NỮ (thẳng hàng tuyệt đối với Hàng 1) */}
        <div className="grid grid-cols-[46px_1fr_42px_42px_56px] sm:grid-cols-[56px_1fr_52px_52px_70px] gap-1 sm:gap-1.5 items-center p-1.5 sm:p-2 rounded-xl bg-rose-50/70 border border-rose-200 shadow-2xs">
          <div className="flex items-center justify-center gap-0.5 text-xs sm:text-sm font-black text-rose-900">
            <span className="text-rose-600 font-bold">♀</span>
            <span>Nữ</span>
          </div>

          <select
            value={femaleHour}
            onChange={(e) => setFemaleHour(parseInt(e.target.value, 10) || 0)}
            className="w-full px-1 py-1.5 sm:px-2 rounded-lg border border-rose-300 bg-white font-bold text-rose-950 text-[11px] sm:text-xs outline-none cursor-pointer focus:border-rose-500"
          >
            {CHI_HOURS.map((h) => (
              <option key={h.val} value={h.standardHour}>
                {h.name}
              </option>
            ))}
          </select>

          <input
            type="text"
            inputMode="numeric"
            value={femaleDay}
            onChange={(e) => handleDayChange(e.target.value, setFemaleDay)}
            onBlur={() => {
              if (!femaleDay || parseInt(femaleDay, 10) < 1) setFemaleDay('1');
            }}
            className="w-full px-0.5 py-1.5 text-center rounded-lg border border-rose-300 bg-white font-black text-rose-950 text-xs sm:text-sm outline-none focus:border-rose-500"
            placeholder="Ngày"
          />

          <input
            type="text"
            inputMode="numeric"
            value={femaleMonth}
            onChange={(e) => handleMonthChange(e.target.value, setFemaleMonth)}
            onBlur={() => {
              if (!femaleMonth || parseInt(femaleMonth, 10) < 1) setFemaleMonth('1');
            }}
            className="w-full px-0.5 py-1.5 text-center rounded-lg border border-rose-300 bg-white font-black text-rose-950 text-xs sm:text-sm outline-none focus:border-rose-500"
            placeholder="Tháng"
          />

          <input
            type="text"
            inputMode="numeric"
            value={femaleYear}
            onChange={(e) => handleYearChange(e.target.value, setFemaleYear)}
            onBlur={() => {
              if (!femaleYear || parseInt(femaleYear, 10) < 1900) setFemaleYear('1992');
            }}
            className="w-full px-0.5 py-1.5 text-center rounded-lg border border-rose-300 bg-white font-black text-rose-950 text-xs sm:text-sm outline-none focus:border-rose-500"
            placeholder="Năm"
          />
        </div>

        {/* HÀNG 3: TỔNG (màu xám nhẹ đồng bộ) */}
        <div className="grid grid-cols-[46px_1fr_42px_42px_56px] sm:grid-cols-[56px_1fr_52px_52px_70px] gap-1 sm:gap-1.5 items-center p-1.5 sm:p-2 rounded-xl bg-slate-100/90 border border-slate-300 shadow-2xs">
          <div className="flex items-center justify-center gap-0.5 text-xs sm:text-sm font-black text-slate-800">
            <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-[10px] font-black">
              ∑
            </span>
            <span className="text-[11px] sm:text-xs">Tổng</span>
          </div>

          <div 
            className="w-full px-1 py-1.5 sm:px-2 rounded-lg bg-white border border-slate-300 text-center font-black text-slate-900 text-xs sm:text-sm shadow-2xs"
            title={`${maleChiObj?.name || ''} (${maleChiNum}) + ${femaleChiObj?.name || ''} (${femaleChiNum}) = ${totalHour}`}
          >
            {totalHour}
          </div>

          <div 
            className="w-full px-0.5 py-1.5 text-center rounded-lg bg-white border border-slate-300 font-black text-slate-900 text-xs sm:text-sm shadow-2xs"
            title={`${maleDay} + ${femaleDay} = ${totalDay}`}
          >
            {totalDay}
          </div>

          <div 
            className="w-full px-0.5 py-1.5 text-center rounded-lg bg-white border border-slate-300 font-black text-slate-900 text-xs sm:text-sm shadow-2xs"
            title={`${maleMonth} + ${femaleMonth} = ${totalMonth}`}
          >
            {totalMonth}
          </div>

          <div 
            className="w-full px-0.5 py-1.5 text-center rounded-lg bg-white border border-slate-300 font-black text-slate-900 text-xs sm:text-sm shadow-2xs"
            title={`${maleYear} + ${femaleYear} = ${totalYear}`}
          >
            {totalYear}
          </div>
        </div>

        {/* HÀNG 4: CHIA 8 (màu xám nhẹ đồng bộ với Hàng 3) */}
        <div className="grid grid-cols-[46px_1fr_42px_42px_56px] sm:grid-cols-[56px_1fr_52px_52px_70px] gap-1 sm:gap-1.5 items-center p-1.5 sm:p-2 rounded-xl bg-slate-100/90 border border-slate-300 shadow-2xs">
          <div className="flex items-center justify-center gap-0.5 text-xs sm:text-sm font-black text-slate-800">
            <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-[10px] font-black">
              ÷
            </span>
            <span className="text-[10px] sm:text-xs">Chia 8</span>
          </div>

          <div
            className="w-full py-1 text-center rounded-lg bg-white border border-slate-300 text-slate-900 shadow-2xs flex flex-col items-center justify-center leading-tight"
            title={`Giờ: ${totalHour} : 8 = dư ${hourQue.rem} ➔ Quẻ ${hourQue.name}`}
          >
            <span className="text-xs sm:text-sm font-black text-slate-900">{hourQue.name}</span>
            <span className="text-[9px] sm:text-[10px] text-slate-500 font-bold">dư {hourQue.rem}</span>
          </div>

          <div
            className="w-full py-1 text-center rounded-lg bg-white border border-slate-300 text-slate-900 shadow-2xs flex flex-col items-center justify-center leading-tight"
            title={`Ngày: ${totalDay} : 8 = dư ${dayQue.rem} ➔ Quẻ ${dayQue.name}`}
          >
            <span className="text-xs sm:text-sm font-black text-slate-900">{dayQue.name}</span>
            <span className="text-[9px] sm:text-[10px] text-slate-500 font-bold">dư {dayQue.rem}</span>
          </div>

          <div
            className="w-full py-1 text-center rounded-lg bg-white border border-slate-300 text-slate-900 shadow-2xs flex flex-col items-center justify-center leading-tight"
            title={`Tháng: ${totalMonth} : 8 = dư ${monthQue.rem} ➔ Quẻ ${monthQue.name}`}
          >
            <span className="text-xs sm:text-sm font-black text-slate-900">{monthQue.name}</span>
            <span className="text-[9px] sm:text-[10px] text-slate-500 font-bold">dư {monthQue.rem}</span>
          </div>

          <div
            className="w-full py-1 text-center rounded-lg bg-white border border-slate-300 text-slate-900 shadow-2xs flex flex-col items-center justify-center leading-tight"
            title={`Năm: ${totalYear} : 8 = dư ${yearQue.rem} ➔ Quẻ ${yearQue.name}`}
          >
            <span className="text-xs sm:text-sm font-black text-slate-900">{yearQue.name}</span>
            <span className="text-[9px] sm:text-[10px] text-slate-500 font-bold">dư {yearQue.rem}</span>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 5. BẢNG QUẺ 12 HÀO (Chính xác như hình, không thêm cột khác) */}
      {/* ======================================================== */}
      <div className="w-full mt-2 pt-3 border-t border-amber-200/70">
        <div className="w-full bg-amber-50/50 border border-amber-200/90 rounded-2xl p-2.5 sm:p-4 shadow-sm flex flex-col">
          {/* Header nhỏ */}
          <div className="w-full flex items-center justify-between text-[11px] font-black text-amber-950 border-b border-amber-200/70 pb-2 mb-2 px-1">
            <span>Bảng Quẻ 12 Hào (Giờ / Năm / Ngày / Tháng)</span>
            <span className="text-[10px] text-amber-800 font-bold bg-amber-100/90 px-2 py-0.5 rounded-full border border-amber-300/60 shrink-0 ml-2">
              {hourQue.name} • {yearQue.name} • {dayQue.name} • {monthQue.name}
            </span>
          </div>

          {/* Khung cuộn ngang độc lập cho riêng Bảng 12 Hào */}
          <div className="w-full overflow-x-auto pb-2 pt-1">
            <div className="w-max mx-auto flex flex-col items-start select-none px-1">
              {/* Hàng Tiêu Đề Cột: Nam và Nữ phía trên 2 cột nhập mệnh */}
              <div className="flex gap-2 items-center mb-1.5 text-[10px] font-black select-none w-full justify-start">
                <div className="w-[46px] shrink-0" />
                <div className="w-[124px] shrink-0 text-center text-[10px] font-bold text-amber-900/60 uppercase">Quẻ chính</div>
                <div className="w-[56px] shrink-0" />
                <div className="w-[44px] shrink-0 text-center text-[11px] font-black text-blue-800 bg-blue-100/80 rounded-[4px] py-0.5 border border-blue-300 shadow-2xs">
                  Nam
                </div>
                <div className="w-[44px] shrink-0 text-center text-[11px] font-black text-rose-800 bg-rose-100/80 rounded-[4px] py-0.5 border border-rose-300 shadow-2xs">
                  Nữ
                </div>
                <div className="w-[34px] shrink-0 text-center text-[9px] font-bold text-slate-500 uppercase">L.Sơn</div>
                <div className="w-[96px] shrink-0 text-center text-[10px] font-bold text-amber-900/60 uppercase">Quẻ biến</div>
                <div className="w-[46px] shrink-0" />
              </div>

              <div className="flex gap-2 items-stretch select-none">
                {/* Cột 1: 3 Họ Quẻ (Thượng, Trung màu đỏ, Hạ) */}
                <div className="w-[46px] shrink-0 flex flex-col justify-between items-center py-1 relative">
                  {/* Họ Quẻ Thượng (hào 7-12) */}
                  <div className="h-[140px] flex items-center justify-center" title={`Họ Quẻ Thượng: ${upperFamName}`}>
                    {drawMiniTrigram(upperFamName, false)}
                  </div>

                  {/* Họ Quẻ Trung (màu đỏ) ở giữa */}
                  <div className="flex items-center justify-center my-auto" title={`Họ Quẻ Trung: ${middleFamName}`}>
                    {drawMiniTrigram(middleFamName, true)}
                  </div>

                  {/* Họ Quẻ Hạ (hào 1-6) */}
                  <div className="h-[140px] flex items-center justify-center" title={`Họ Quẻ Hạ: ${lowerFamName}`}>
                    {drawMiniTrigram(lowerFamName, false)}
                  </div>
                </div>

                {/* Cột 2: Quẻ Chính (12 hào với vạch, ☯, Địa Chi, Lục Thân) */}
                <div className="w-[124px] shrink-0 flex flex-col gap-1.5">
                  {[11, 10, 9, 8, 7, 6].map(renderQueChinhPart)}
                  {/* Dấu chấm ngăn cách giữa hào 6 và 7 */}
                  <div className="h-[8px] flex items-center justify-start px-0.5">
                    <div className="w-[48px] shrink-0 flex items-center justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-700/80 shadow-[0_0_4px_rgba(180,83,9,0.3)]" />
                    </div>
                  </div>
                  {[5, 4, 3, 2, 1, 0].map(renderQueChinhPart)}
                </div>

                {/* Cột 3: Hào Biến (Địa Chi hào biến + Lục Thân kế bên hào động/biến) */}
                <div className="w-[56px] shrink-0 flex flex-col gap-1.5">
                  {[11, 10, 9, 8, 7, 6].map(renderHaoBienPart)}
                  <div className="h-[8px]" />
                  {[5, 4, 3, 2, 1, 0].map(renderHaoBienPart)}
                </div>

                {/* Cột 4: Ô An Cung 1 (Cột ô nhập Mệnh Nam) */}
                <div className="w-[44px] shrink-0 flex flex-col gap-1.5">
                  {[11, 10, 9, 8, 7, 6].map((idx) => renderCungPart(idx, 1))}
                  <div className="h-[8px]" />
                  {[5, 4, 3, 2, 1, 0].map((idx) => renderCungPart(idx, 1))}
                </div>

                {/* Cột 5: Ô An Cung 2 (Cột ô nhập Mệnh Nữ kế bên) */}
                <div className="w-[44px] shrink-0 flex flex-col gap-1.5">
                  {[11, 10, 9, 8, 7, 6].map((idx) => renderCungPart(idx, 2))}
                  <div className="h-[8px]" />
                  {[5, 4, 3, 2, 1, 0].map((idx) => renderCungPart(idx, 2))}
                </div>

                {/* Cột 6: Liên Sơn Dịch 12 Hào (Cát / Hung) */}
                <div className="w-[34px] shrink-0 flex flex-col gap-1.5 items-center">
                  {[11, 10, 9, 8, 7, 6].map(renderLienSonHaoPart)}
                  <div className="h-[8px] flex items-center justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-700/80 shadow-[0_0_4px_rgba(180,83,9,0.3)]" />
                  </div>
                  {[5, 4, 3, 2, 1, 0].map(renderLienSonHaoPart)}
                </div>

                {/* Cột 7: Quẻ Biến (12 hào: vạch + địa chi + lục thân) */}
                <div className="w-[96px] shrink-0 flex flex-col gap-1.5">
                  {[11, 10, 9, 8, 7, 6].map(renderQueBienPart)}
                  <div className="h-[8px] flex items-center justify-start">
                    <div className="w-[48px] shrink-0 flex items-center justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-700/80 shadow-[0_0_4px_rgba(180,83,9,0.3)]" />
                    </div>
                  </div>
                  {[5, 4, 3, 2, 1, 0].map(renderQueBienPart)}
                </div>

                {/* Cột 8: Họ Quẻ Biến & 2 Circle Badges Liên Sơn (như trong hình) */}
                <div className="w-[46px] shrink-0 flex flex-col justify-between items-center py-1 relative">
                  {/* Khối Thượng (hào 7-12) */}
                  <div className="h-[140px] flex flex-col items-center justify-center gap-2" title={`Họ Quẻ Biến Thượng: ${upperFamNameMutant}`}>
                    {drawMiniTrigram(upperFamNameMutant, false)}
                    {lienSonResult.labelUpper && (
                      <div
                        className={`w-[24px] h-[24px] rounded-full flex items-center justify-center border shadow-xs select-none text-center leading-none text-[9.5px] font-black ${
                          ["SK", "PĐ", "PV", "TY"].includes(lienSonResult.labelUpper)
                            ? "bg-emerald-50 text-emerald-800 border-emerald-300 ring-1 ring-emerald-400/30"
                            : "bg-rose-50 text-rose-800 border-rose-300 ring-1 ring-rose-400/30"
                        }`}
                        title={`Liên Sơn Họ Thượng Biến: ${lienSonResult.labelUpper} - ${BAT_SAN_FULL[lienSonResult.labelUpper]?.name || ""}`}
                      >
                        {lienSonResult.labelUpper}
                      </div>
                    )}
                  </div>

                  {/* Họ Quẻ Trung (màu đỏ) ở giữa */}
                  <div className="flex items-center justify-center my-auto" title={`Họ Quẻ Trung: ${middleFamName}`}>
                    {drawMiniTrigram(middleFamName, true)}
                  </div>

                  {/* Khối Hạ (hào 1-6) */}
                  <div className="h-[140px] flex flex-col items-center justify-center gap-2" title={`Họ Quẻ Biến Hạ: ${lowerFamNameMutant}`}>
                    {lienSonResult.labelLower && (
                      <div
                        className={`w-[24px] h-[24px] rounded-full flex items-center justify-center border shadow-xs select-none text-center leading-none text-[9.5px] font-black ${
                          ["SK", "PĐ", "PV", "TY"].includes(lienSonResult.labelLower)
                            ? "bg-emerald-50 text-emerald-800 border-emerald-300 ring-1 ring-emerald-400/30"
                            : "bg-rose-50 text-rose-800 border-rose-300 ring-1 ring-rose-400/30"
                        }`}
                        title={`Liên Sơn Họ Hạ Biến: ${lienSonResult.labelLower} - ${BAT_SAN_FULL[lienSonResult.labelLower]?.name || ""}`}
                      >
                        {lienSonResult.labelLower}
                      </div>
                    )}
                    {drawMiniTrigram(lowerFamNameMutant, false)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TuViHoiTab;
