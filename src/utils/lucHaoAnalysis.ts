// Luc Hao (Six Lines) Advanced Divination Engine & Analysis Utility

export interface LucHaoLineAnalysis {
  lineNum: number;
  isYang: boolean;
  chi: string;
  element: string;
  lucThan: string;
  displayLucThan: string;
  lucThu: string;
  isThe: boolean;
  isUng: boolean;
  isMoving: boolean;
  
  // Changed line info (if moving)
  changedChi?: string;
  changedElement?: string;
  changedLucThan?: string;
  dongBienType?: string; // Hóa Sinh, Hóa Khắc, Hóa Tiến Thần, Hóa Thoái Thần, Hóa Mộ, Hóa Tuyệt, Hóa Không, etc.
  dongBienDesc?: string;

  // Nguyệt Lệnh (Tháng) Impact
  monthElementState: "Vượng" | "Tướng" | "Hưu" | "Tù" | "Tử";
  isNguyetPha: boolean;
  isNguyetHop: boolean;
  monthImpact: string;

  // Nhật Kiến (Ngày) Impact
  isTuanKhong: boolean;
  tuanKhongType?: "Chân Không" | "Giả Không";
  isNhatPha: boolean;
  isAmDong: boolean;
  isNhatHop: boolean;
  nhatHopType?: "Hợp Khởi" | "Hợp Ban";
  dayImpact: string;

  // Strength score & level
  strengthScore: number; // 0 to 100
  strengthLevel: "Đại Vượng" | "Vượng Tướng" | "Bình Hòa" | "Suy Yếu" | "Cực Nhược";
  strengthColor: string;
  summaryNote: string;
}

export interface LucHaoPhucThanInfo {
  lineNum: number;
  lucThan: string;
  chi: string;
  element: string;
  phiThanChi: string;
  phiThanElement: string;
  phiThanLucThan: string;
  relationType: "Phi Sinh Phục" | "Phi Khắc Phục" | "Phục Khắc Phi" | "Phục Sinh Phi" | "Tỷ Hòa";
  evaluation: string;
}

export interface LucHaoHexagramAnalysis {
  upper: number;
  lower: number;
  hexName: string;
  palaceIndex: number;
  palaceName: string;
  palaceElement: string;
  theLine: number;
  ungLine: number;
  
  // Hexagram Special Classification
  isBatThuan: boolean;
  isLucXung: boolean;
  isLucHop: boolean;
  isDuHon: boolean;
  isQuyHon: boolean;
  hexClassificationTitle: string;
  hexClassificationDesc: string;

  // Date & Time Context
  yearName: string;
  monthName: string;
  dayName: string;
  hourName: string;
  monthChi: string;
  monthElement: string;
  dayCan: string;
  dayChi: string;
  tuanKhongChi: [string, string];

  // The - Ung Analysis
  theLineInfo: LucHaoLineAnalysis;
  ungLineInfo: LucHaoLineAnalysis;
  theUngRelation: string;
  theUngEvaluation: string;

  // Lines Analysis (Line 1 to 6)
  lines: LucHaoLineAnalysis[];

  // Phuc Than (Hidden Spirits)
  phucThanList: LucHaoPhucThanInfo[];

  // Overall Summary
  dongHaoCount: number;
  dongHaoList: number[];
  generalVerdict: string;
}

// 12 Dia Chi & Ngu Hanh
export const CHI_ELEMENTS: Record<string, string> = {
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
  "Hợi": "Thủy",
};

// Luc Xung Dia Chi
export const CHI_XUNG: Record<string, string> = {
  "Tý": "Ngọ",
  "Ngọ": "Tý",
  "Sửu": "Mùi",
  "Mùi": "Sửu",
  "Dần": "Thân",
  "Thân": "Dần",
  "Mão": "Dậu",
  "Dậu": "Mão",
  "Thìn": "Tuất",
  "Tuất": "Thìn",
  "Tỵ": "Hợi",
  "Hợi": "Tỵ",
};

// Luc Hop Dia Chi
export const CHI_HOP: Record<string, string> = {
  "Tý": "Sửu",
  "Sửu": "Tý",
  "Dần": "Hợi",
  "Hợi": "Dần",
  "Mão": "Tuất",
  "Tuất": "Mão",
  "Thìn": "Dậu",
  "Dậu": "Thìn",
  "Tỵ": "Thân",
  "Thân": "Tỵ",
  "Ngọ": "Mùi",
  "Mùi": "Ngọ",
};

// Ngu Hanh Sinh Khac
export const NGU_HANH_SINH: Record<string, string> = {
  "Kim": "Thủy",
  "Thủy": "Mộc",
  "Mộc": "Hỏa",
  "Hỏa": "Thổ",
  "Thổ": "Kim",
};

export const NGU_HANH_KHAC: Record<string, string> = {
  "Kim": "Mộc",
  "Mộc": "Thổ",
  "Thổ": "Thủy",
  "Thủy": "Hỏa",
  "Hỏa": "Kim",
};

// 12 Cung Truong Sinh
export const TRUONG_SINH_TABLE: Record<string, Record<string, string>> = {
  "Mộc": {
    "Hợi": "Trường sinh", "Tý": "Mộc dục", "Sửu": "Quan đới", "Dần": "Lâm quan",
    "Mão": "Đế vượng", "Thìn": "Suy", "Tỵ": "Bệnh", "Ngọ": "Tử",
    "Mùi": "Mộ", "Thân": "Tuyệt", "Dậu": "Thai", "Tuất": "Dưỡng"
  },
  "Hỏa": {
    "Dần": "Trường sinh", "Mão": "Mộc dục", "Thìn": "Quan đới", "Tỵ": "Lâm quan",
    "Ngọ": "Đế vượng", "Mùi": "Suy", "Thân": "Bệnh", "Dậu": "Tử",
    "Tuất": "Mộ", "Hợi": "Tuyệt", "Tý": "Thai", "Sửu": "Dưỡng"
  },
  "Kim": {
    "Tỵ": "Trường sinh", "Ngọ": "Mộc dục", "Mùi": "Quan đới", "Thân": "Lâm quan",
    "Dậu": "Đế vượng", "Tuất": "Suy", "Hợi": "Bệnh", "Tý": "Tử",
    "Sửu": "Mộ", "Dần": "Tuyệt", "Mão": "Thai", "Thìn": "Dưỡng"
  },
  "Thủy": {
    "Thân": "Trường sinh", "Dậu": "Mộc dục", "Tuất": "Quan đới", "Hợi": "Lâm quan",
    "Tý": "Đế vượng", "Sửu": "Suy", "Dần": "Bệnh", "Mão": "Tử",
    "Thìn": "Mộ", "Tỵ": "Tuyệt", "Ngọ": "Thai", "Mùi": "Dưỡng"
  },
  "Thổ": {
    "Thân": "Trường sinh", "Dậu": "Mộc dục", "Tuất": "Quan đới", "Hợi": "Lâm quan",
    "Tý": "Đế vượng", "Sửu": "Suy", "Dần": "Bệnh", "Mão": "Tử",
    "Thìn": "Mộ", "Tỵ": "Tuyệt", "Ngọ": "Thai", "Mùi": "Dưỡng"
  }
};

// Calculate Tuan Khong from Can Chi of the day
export function getTuanKhong(dayCan: string, dayChi: string): [string, string] {
  const canList = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
  const chiList = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

  const canIdx = canList.indexOf(dayCan);
  const chiIdx = chiList.indexOf(dayChi);

  if (canIdx === -1 || chiIdx === -1) return ["Tuất", "Hợi"];

  // Difference between Chi index and Can index determines the start of the Giap cycle
  const diff = (chiIdx - canIdx + 12) % 12;
  // In Giap cycle:
  // diff 0 -> Giap Ty tuan (Tuat, Hoi khong)
  // diff 10 -> Giap Tuat tuan (Than, Dau khong)
  // diff 8 -> Giap Than tuan (Ngo, Mui khong)
  // diff 6 -> Giap Ngo tuan (Thin, Ty khong)
  // diff 4 -> Giap Thin tuan (Dan, Mao khong)
  // diff 2 -> Giap Dan tuan (Ty, Suu khong)
  switch (diff) {
    case 0: return ["Tuất", "Hợi"];
    case 10: return ["Thân", "Dậu"];
    case 8: return ["Ngọ", "Mùi"];
    case 6: return ["Thìn", "Tỵ"];
    case 4: return ["Dần", "Mão"];
    case 2: return ["Tý", "Sửu"];
    default: return ["Tuất", "Hợi"];
  }
}

// Check Tien Than / Thoai Than
export function checkTienThoaiThan(originChi: string, changedChi: string): { isTien: boolean; isThoai: boolean } {
  const pairsTien: Record<string, string> = {
    "Dần": "Mão",
    "Tỵ": "Ngọ",
    "Thân": "Dậu",
    "Hợi": "Tý",
    "Sửu": "Thìn",
    "Thìn": "Mùi",
    "Mùi": "Tuất",
    "Tuất": "Sửu",
  };

  const pairsThoai: Record<string, string> = {
    "Mão": "Dần",
    "Ngọ": "Tỵ",
    "Dậu": "Thân",
    "Tý": "Hợi",
    "Thìn": "Sửu",
    "Mùi": "Thìn",
    "Tuất": "Mùi",
    "Sửu": "Tuất",
  };

  return {
    isTien: pairsTien[originChi] === changedChi,
    isThoai: pairsThoai[originChi] === changedChi,
  };
}

// 8 Palaces Table
export const PALACES_DATA = [
  {
    palace: 0,
    name: "Càn",
    element: "Kim",
    hexagrams: [
      [0, 0], // Thuần Càn (Bản cung)
      [0, 4], // Thiên Phong Cấu (Hào 1)
      [0, 6], // Thiên Sơn Độn (Hào 2)
      [0, 7], // Thiên Địa Bĩ (Hào 3)
      [4, 7], // Phong Địa Quan (Hào 4)
      [6, 7], // Sơn Địa Bác (Hào 5)
      [2, 7], // Hỏa Địa Tấn (Du Hồn)
      [2, 0], // Hỏa Thiên Đại Hữu (Quy Hồn)
    ],
  },
  {
    palace: 1,
    name: "Đoài",
    element: "Kim",
    hexagrams: [
      [1, 1], // Thuần Đoài (Bản cung)
      [1, 5], // Trạch Thủy Khốn (Hào 1)
      [1, 7], // Trạch Địa Tụy (Hào 2)
      [1, 6], // Trạch Sơn Hàm (Hào 3)
      [5, 6], // Thủy Sơn Kiển (Hào 4)
      [7, 6], // Địa Sơn Khiêm (Hào 5)
      [3, 6], // Lôi Sơn Tiểu Quá (Du Hồn)
      [3, 1], // Lôi Trạch Quy Muội (Quy Hồn)
    ],
  },
  {
    palace: 2,
    name: "Ly",
    element: "Hỏa",
    hexagrams: [
      [2, 2], // Thuần Ly (Bản cung)
      [2, 6], // Hỏa Sơn Lữ (Hào 1)
      [2, 4], // Hỏa Phong Đỉnh (Hào 2)
      [2, 5], // Hỏa Thủy Vị Tế (Hào 3)
      [6, 5], // Sơn Thủy Mông (Hào 4)
      [4, 5], // Phong Thủy Hoán (Hào 5)
      [0, 5], // Thiên Thủy Tụng (Du Hồn)
      [0, 2], // Thiên Hỏa Đồng Nhân (Quy Hồn)
    ],
  },
  {
    palace: 3,
    name: "Chấn",
    element: "Mộc",
    hexagrams: [
      [3, 3], // Thuần Chấn (Bản cung)
      [3, 7], // Lôi Địa Dự (Hào 1)
      [3, 5], // Lôi Thủy Giải (Hào 2)
      [3, 4], // Lôi Phong Hằng (Hào 3)
      [7, 4], // Địa Phong Thăng (Hào 4)
      [5, 4], // Thủy Phong Tỉnh (Hào 5)
      [1, 4], // Trạch Phong Đại Quá (Du Hồn)
      [1, 3], // Trạch Lôi Tùy (Quy Hồn)
    ],
  },
  {
    palace: 4,
    name: "Tốn",
    element: "Mộc",
    hexagrams: [
      [4, 4], // Thuần Tốn (Bản cung)
      [4, 0], // Phong Thiên Tiểu Súc (Hào 1)
      [4, 2], // Phong Hỏa Gia Nhân (Hào 2)
      [4, 3], // Phong Lôi Ích (Hào 3)
      [0, 3], // Thiên Lôi Vô Vọng (Hào 4)
      [2, 3], // Hỏa Lôi Phệ Hạp (Hào 5)
      [6, 3], // Sơn Lôi Di (Du Hồn)
      [6, 4], // Sơn Phong Cổ (Quy Hồn)
    ],
  },
  {
    palace: 5,
    name: "Khảm",
    element: "Thủy",
    hexagrams: [
      [5, 5], // Thuần Khảm (Bản cung)
      [5, 1], // Thủy Trạch Tiết (Hào 1)
      [5, 3], // Thủy Lôi Truân (Hào 2)
      [5, 2], // Thủy Hỏa Ký Tế (Hào 3)
      [1, 2], // Trạch Hỏa Cách (Hào 4)
      [3, 2], // Lôi Hỏa Phong (Hào 5)
      [7, 2], // Địa Hỏa Minh Di (Du Hồn)
      [7, 5], // Địa Thủy Sư (Quy Hồn)
    ],
  },
  {
    palace: 6,
    name: "Cấn",
    element: "Thổ",
    hexagrams: [
      [6, 6], // Thuần Cấn (Bản cung)
      [6, 2], // Sơn Hỏa Bí (Hào 1)
      [6, 0], // Sơn Thiên Đại Súc (Hào 2)
      [6, 1], // Sơn Trạch Tổn (Hào 3)
      [2, 1], // Hỏa Trạch Khuê (Hào 4)
      [0, 1], // Thiên Trạch Lý (Hào 5)
      [4, 1], // Phong Trạch Trung Phu (Du Hồn)
      [4, 6], // Phong Sơn Tiệm (Quy Hồn)
    ],
  },
  {
    palace: 7,
    name: "Khôn",
    element: "Thổ",
    hexagrams: [
      [7, 7], // Thuần Khôn (Bản cung)
      [7, 3], // Địa Lôi Phục (Hào 1)
      [7, 1], // Địa Trạch Lâm (Hào 2)
      [7, 0], // Địa Thiên Thái (Hào 3)
      [3, 0], // Lôi Thiên Đại Tráng (Hào 4)
      [1, 0], // Trạch Thiên Quải (Hào 5)
      [5, 0], // Thủy Thiên Nhu (Du Hồn)
      [5, 7], // Thủy Địa Tỷ (Quy Hồn)
    ],
  },
];

// Trigram Lines (Na Giap)
export const TRIGRAM_NA_GIAP: Record<number, { lower: { chi: string; element: string }[]; upper: { chi: string; element: string }[]; binary: number[] }> = {
  0: { // Càn
    lower: [{ chi: "Tý", element: "Thủy" }, { chi: "Dần", element: "Mộc" }, { chi: "Thìn", element: "Thổ" }],
    upper: [{ chi: "Ngọ", element: "Hỏa" }, { chi: "Thân", element: "Kim" }, { chi: "Tuất", element: "Thổ" }],
    binary: [1, 1, 1],
  },
  1: { // Đoài
    lower: [{ chi: "Tỵ", element: "Hỏa" }, { chi: "Mão", element: "Mộc" }, { chi: "Sửu", element: "Thổ" }],
    upper: [{ chi: "Hợi", element: "Thủy" }, { chi: "Dậu", element: "Kim" }, { chi: "Mùi", element: "Thổ" }],
    binary: [1, 1, 0],
  },
  2: { // Ly
    lower: [{ chi: "Mão", element: "Mộc" }, { chi: "Sửu", element: "Thổ" }, { chi: "Hợi", element: "Thủy" }],
    upper: [{ chi: "Dậu", element: "Kim" }, { chi: "Mùi", element: "Thổ" }, { chi: "Tỵ", element: "Hỏa" }],
    binary: [1, 0, 1],
  },
  3: { // Chấn
    lower: [{ chi: "Tý", element: "Thủy" }, { chi: "Dần", element: "Mộc" }, { chi: "Thìn", element: "Thổ" }],
    upper: [{ chi: "Ngọ", element: "Hỏa" }, { chi: "Thân", element: "Kim" }, { chi: "Tuất", element: "Thổ" }],
    binary: [1, 0, 0],
  },
  4: { // Tốn
    lower: [{ chi: "Sửu", element: "Thổ" }, { chi: "Hợi", element: "Thủy" }, { chi: "Dậu", element: "Kim" }],
    upper: [{ chi: "Mùi", element: "Thổ" }, { chi: "Tỵ", element: "Hỏa" }, { chi: "Mão", element: "Mộc" }],
    binary: [0, 1, 1],
  },
  5: { // Khảm
    lower: [{ chi: "Dần", element: "Mộc" }, { chi: "Thìn", element: "Thổ" }, { chi: "Ngọ", element: "Hỏa" }],
    upper: [{ chi: "Thân", element: "Kim" }, { chi: "Tuất", element: "Thổ" }, { chi: "Tý", element: "Thủy" }],
    binary: [0, 1, 0],
  },
  6: { // Cấn
    lower: [{ chi: "Thìn", element: "Thổ" }, { chi: "Ngọ", element: "Hỏa" }, { chi: "Thân", element: "Kim" }],
    upper: [{ chi: "Tuất", element: "Thổ" }, { chi: "Tý", element: "Thủy" }, { chi: "Dần", element: "Mộc" }],
    binary: [0, 0, 1],
  },
  7: { // Khôn
    lower: [{ chi: "Mùi", element: "Thổ" }, { chi: "Tỵ", element: "Hỏa" }, { chi: "Mão", element: "Mộc" }],
    upper: [{ chi: "Sửu", element: "Thổ" }, { chi: "Hợi", element: "Thủy" }, { chi: "Dậu", element: "Kim" }],
    binary: [0, 0, 0],
  },
};

const THE_UNG_BY_INDEX = [
  { the: 6, ung: 3 }, // Bản cung
  { the: 1, ung: 4 }, // Hào 1
  { the: 2, ung: 5 }, // Hào 2
  { the: 3, ung: 6 }, // Hào 3
  { the: 4, ung: 1 }, // Hào 4
  { the: 5, ung: 2 }, // Hào 5
  { the: 4, ung: 1 }, // Du Hồn
  { the: 3, ung: 6 }, // Quy Hồn
];

// Luc Thu
export const LUC_THU_LIST = ["Thanh Long", "Chu Tước", "Câu Trần", "Đằng Xà", "Bạch Hổ", "Huyền Vũ"];

export function getLucThuStart(dayChi: string): number {
  switch (dayChi) {
    case "Dần":
    case "Mão":
      return 0; // Thanh Long
    case "Tỵ":
    case "Ngọ":
      return 1; // Chu Tuoc
    case "Thìn":
    case "Tuất":
      return 2; // Cau Tran
    case "Sửu":
    case "Mùi":
      return 3; // Đang Xa
    case "Thân":
    case "Dậu":
      return 4; // Bach Ho
    case "Hợi":
    case "Tý":
      return 5; // Huyen Vu
    default:
      return 0;
  }
}

// Luc Than Calculation (HĐ, PM, Tử, QQ, Tài)
export function calculateLucThan(lineElement: string, palaceElement: string): string {
  if (lineElement === palaceElement) return "Huynh Đệ";
  if (NGU_HANH_SINH[lineElement] === palaceElement) return "Phụ Mẫu";
  if (NGU_HANH_SINH[palaceElement] === lineElement) return "Tử Tôn";
  if (NGU_HANH_KHAC[lineElement] === palaceElement) return "Quan Quỷ";
  if (NGU_HANH_KHAC[palaceElement] === lineElement) return "Thê Tài";
  return "Huynh Đệ";
}

export function getShortLucThan(full: string): string {
  switch (full) {
    case "Huynh Đệ": return "HĐ";
    case "Phụ Mẫu": return "PM";
    case "Tử Tôn": return "Tử";
    case "Quan Quỷ": return "QQ";
    case "Thê Tài": return "Tài";
    default: return full;
  }
}

// Month Element Seasonality
export function getMonthSeasonElement(monthChi: string): { element: string; desc: string } {
  switch (monthChi) {
    case "Dần":
    case "Mão":
      return { element: "Mộc", desc: "Mùa Xuân (Mộc Vượng, Hỏa Tướng, Thủy Hưu, Kim Tù, Thổ Tử)" };
    case "Tỵ":
    case "Ngọ":
      return { element: "Hỏa", desc: "Mùa Hạ (Hỏa Vượng, Thổ Tướng, Mộc Hưu, Thủy Tù, Kim Tử)" };
    case "Thân":
    case "Dậu":
      return { element: "Kim", desc: "Mùa Thu (Kim Vượng, Thủy Tướng, Thổ Hưu, Hỏa Tù, Mộc Tử)" };
    case "Hợi":
    case "Tý":
      return { element: "Thủy", desc: "Mùa Đông (Thủy Vượng, Mộc Tướng, Kim Hưu, Thổ Tù, Hỏa Tử)" };
    case "Thìn":
    case "Tuất":
    case "Sửu":
    case "Mùi":
      return { element: "Thổ", desc: "Tứ Quý / Tháng Chuyển Mùa (Thổ Vượng, Kim Tướng, Hỏa Hưu, Mộc Tù, Thủy Tử)" };
    default:
      return { element: "Thổ", desc: "" };
  }
}

// Vuong Tuong Huu Tu Tu of a line given month element
export function getVuongSuyStage(lineElement: string, monthElement: string): "Vượng" | "Tướng" | "Hưu" | "Tù" | "Tử" {
  if (lineElement === monthElement) return "Vượng";
  if (NGU_HANH_SINH[monthElement] === lineElement) return "Tướng"; // Được tháng sinh
  if (NGU_HANH_SINH[lineElement] === monthElement) return "Hưu";   // Sinh ra tháng
  if (NGU_HANH_KHAC[lineElement] === monthElement) return "Tù";   // Khắc tháng
  if (NGU_HANH_KHAC[monthElement] === lineElement) return "Tử";   // Bị tháng khắc
  return "Hưu";
}

// 64 Hexagram Names dictionary
export const HEX_NAMES_DICT: Record<string, string> = {
  "0,0": "Bát Thuần Càn", "0,1": "Thiên Trạch Lý", "0,2": "Thiên Hỏa Đồng Nhân", "0,3": "Thiên Lôi Vô Vọng",
  "0,4": "Thiên Phong Cấu", "0,5": "Thiên Thủy Tụng", "0,6": "Thiên Sơn Độn", "0,7": "Thiên Địa Bĩ",
  "1,0": "Trạch Thiên Quải", "1,1": "Bát Thuần Đoài", "1,2": "Trạch Hỏa Cách", "1,3": "Trạch Lôi Tùy",
  "1,4": "Trạch Phong Đại Quá", "1,5": "Trạch Thủy Khốn", "1,6": "Trạch Sơn Hàm", "1,7": "Trạch Địa Tụy",
  "2,0": "Hỏa Thiên Đại Hữu", "2,1": "Hỏa Trạch Khuê", "2,2": "Bát Thuần Ly", "2,3": "Hỏa Lôi Phệ Hạp",
  "2,4": "Hỏa Phong Đỉnh", "2,5": "Hỏa Thủy Vị Tế", "2,6": "Hỏa Sơn Lữ", "2,7": "Hỏa Địa Tấn",
  "3,0": "Lôi Thiên Đại Tráng", "3,1": "Lôi Trạch Quy Muội", "3,2": "Lôi Hỏa Phong", "3,3": "Bát Thuần Chấn",
  "3,4": "Lôi Phong Hằng", "3,5": "Lôi Thủy Giải", "3,6": "Lôi Sơn Tiểu Quá", "3,7": "Lôi Địa Dự",
  "4,0": "Phong Thiên Tiểu Súc", "4,1": "Phong Trạch Trung Phu", "4,2": "Phong Hỏa Gia Nhân", "4,3": "Phong Lôi Ích",
  "4,4": "Bát Thuần Tốn", "4,5": "Phong Thủy Hoán", "4,6": "Phong Sơn Tiệm", "4,7": "Phong Địa Quan",
  "5,0": "Thủy Thiên Nhu", "5,1": "Thủy Trạch Tiết", "5,2": "Thủy Hỏa Ký Tế", "5,3": "Thủy Lôi Truân",
  "5,4": "Thủy Phong Tỉnh", "5,5": "Bát Thuần Khảm", "5,6": "Thủy Sơn Kiển", "5,7": "Thủy Địa Tỷ",
  "6,0": "Sơn Thiên Đại Súc", "6,1": "Sơn Trạch Tổn", "6,2": "Sơn Hỏa Bí", "6,3": "Sơn Lôi Di",
  "6,4": "Sơn Phong Cổ", "6,5": "Sơn Thủy Mông", "6,6": "Bát Thuần Cấn", "6,7": "Sơn Địa Bác",
  "7,0": "Địa Thiên Thái", "7,1": "Địa Trạch Lâm", "7,2": "Địa Hỏa Minh Di", "7,3": "Địa Lôi Phục",
  "7,4": "Địa Phong Thăng", "7,5": "Địa Thủy Sư", "7,6": "Địa Sơn Khiêm", "7,7": "Bát Thuần Khôn"
};

// Comprehensive Master Analysis Function for Luc Hao
export function performCompleteLucHaoAnalysis(params: {
  upper: number;
  lower: number;
  changedUpper?: number;
  changedLower?: number;
  movingLines?: Set<number>;
  lunarInfo?: {
    lunarYearName?: string;
    lunarMonthName?: string;
    lunarDayName?: string;
    lunarHourName?: string;
  };
}): LucHaoHexagramAnalysis {
  const { upper, lower, changedUpper, changedLower, movingLines = new Set(), lunarInfo } = params;

  // Extract Can Chi of Date & Time
  const yearName = lunarInfo?.lunarYearName || "Giáp Thìn";
  const monthName = lunarInfo?.lunarMonthName || "Bính Thân";
  const dayName = lunarInfo?.lunarDayName || "Mậu Tý";
  const hourName = lunarInfo?.lunarHourName || "Giáp Tý";

  const monthChi = monthName.split(" ")[1] || "Thân";
  const dayParts = dayName.split(" ");
  const dayCan = dayParts[0] || "Mậu";
  const dayChi = dayParts[1] || "Tý";

  const monthSeason = getMonthSeasonElement(monthChi);
  const monthElement = monthSeason.element;
  const tuanKhongChi = getTuanKhong(dayCan, dayChi);

  // Find Palace info
  let palaceIndex = 0;
  let palaceName = "Càn";
  let palaceElement = "Kim";
  let hexPosInPalace = 0; // 0 to 7

  for (const p of PALACES_DATA) {
    const idx = p.hexagrams.findIndex((h) => h[0] === upper && h[1] === lower);
    if (idx !== -1) {
      palaceIndex = p.palace;
      palaceName = p.name;
      palaceElement = p.element;
      hexPosInPalace = idx;
      break;
    }
  }

  const theLine = THE_UNG_BY_INDEX[hexPosInPalace].the;
  const ungLine = THE_UNG_BY_INDEX[hexPosInPalace].ung;

  // Hexagram Classifications
  const isBatThuan = upper === lower;
  const isDuHon = hexPosInPalace === 6;
  const isQuyHon = hexPosInPalace === 7;

  // Luc Xung Hexagrams: 8 Bat Thuan + Thien Loi Vo Vong (0,3) + Loi Thien Dai Trang (3,0)
  const isLucXung = isBatThuan || (upper === 0 && lower === 3) || (upper === 3 && lower === 0);

  // Luc Hop Hexagrams:
  // (7,0) Dia Thien Thai, (0,7) Thien Dia Bi, (7,3) Dia Loi Phuc, (5,1) Thuy Trach Tiet,
  // (5,2) Thuy Hoa Ky Te, (6,0) Son Thien Dai Suc, (3,7) Loi Dia Du, (3,4) Loi Phong Hang,
  // (1,3) Trach Loi Tuy, (2,6) Hoa Son Lu, (4,1) Phong Trach Trung Phu, (5,7) Thuy Dia Ty, (1,5) Trach Thuy Khon
  const lucHopKeys = new Set([
    "7,0", "0,7", "7,3", "5,1", "5,2", "6,0", "3,7", "3,4", "1,3", "2,6", "4,1", "5,7", "1,5"
  ]);
  const isLucHop = lucHopKeys.has(`${upper},${lower}`);

  let hexClassificationTitle = "Quẻ Biến Thông Thường";
  let hexClassificationDesc = "Quẻ vận hành tuần tự theo âm dương biến dịch.";

  if (isBatThuan) {
    hexClassificationTitle = "Bát Thuần Quẻ (Lục Xung)";
    hexClassificationDesc = "Cả nội quái và ngoại quái đồng nhất một thể, âm dương thuần nhất. Thuộc Lục Xung quẻ: Mọi việc biến động mau chóng, việc xấu dễ tán, việc tốt khó bền, cần đề phòng bất ngờ.";
  } else if (isDuHon) {
    hexClassificationTitle = "Quẻ Du Hồn";
    hexClassificationDesc = "Hào Thế ở hào 4. 'Du hồn hành lạc dã' - Chủ tâm tính dời đổi, lơ lửng bất định, tha hương viễn xứ, việc mưu tính dễ bị dao động khó yên, tinh thần hay phân tán.";
  } else if (isQuyHon) {
    hexClassificationTitle = "Quẻ Quy Hồn";
    hexClassificationDesc = "Hào Thế ở hào 3. 'Quy hồn phản bản dã' - Chủ quay trở về cội nguồn, quay lại chốn cũ việc cũ, người đi xa trở về, việc dở dang tiếp tục. Không nên mở rộng thêm mà nên an định giữ vững hiện tại.";
  } else if (isLucXung) {
    hexClassificationTitle = "Quẻ Lục Xung";
    hexClassificationDesc = "Các hào tương ứng đều xung nhau (1 xung 4, 2 xung 5, 3 xung 6). Sự việc xung tán, trở ngại nhanh, không có lợi cho sự bền vững lâu dài, việc cần giải quyết dứt điểm thì tốt.";
  } else if (isLucHop) {
    hexClassificationTitle = "Quẻ Lục Hợp";
    hexClassificationDesc = "Các hào tương ứng đều hợp nhau. Chủ hòa hợp, liên kết, mưu việc bền chặt, quý nhân tương trợ, tình duyên gắn kết, việc tốt thì cát khánh dài lâu.";
  }

  // Generate Base Lines (1 to 6)
  const lowerTrigram = TRIGRAM_NA_GIAP[lower];
  const upperTrigram = TRIGRAM_NA_GIAP[upper];

  const rawLines = [
    ...lowerTrigram.lower.map((l, i) => ({ ...l, isYang: lowerTrigram.binary[i] === 1, lineNum: i + 1 })),
    ...upperTrigram.upper.map((l, i) => ({ ...l, isYang: upperTrigram.binary[i] === 1, lineNum: i + 4 })),
  ];

  // Changed Lines (if moving lines exist)
  let rawChangedLines: typeof rawLines = [];
  if (changedUpper !== undefined && changedLower !== undefined) {
    const chLowerTrigram = TRIGRAM_NA_GIAP[changedLower];
    const chUpperTrigram = TRIGRAM_NA_GIAP[changedUpper];
    rawChangedLines = [
      ...chLowerTrigram.lower.map((l, i) => ({ ...l, isYang: chLowerTrigram.binary[i] === 1, lineNum: i + 1 })),
      ...chUpperTrigram.upper.map((l, i) => ({ ...l, isYang: chUpperTrigram.binary[i] === 1, lineNum: i + 4 })),
    ];
  }

  const lucThuStart = getLucThuStart(dayChi);

  // Detailed Analysis per line
  const lines: LucHaoLineAnalysis[] = rawLines.map((line) => {
    const fullLucThan = calculateLucThan(line.element, palaceElement);
    const displayLucThan = getShortLucThan(fullLucThan);
    const lucThu = LUC_THU_LIST[(lucThuStart + line.lineNum - 1) % 6];
    const isThe = line.lineNum === theLine;
    const isUng = line.lineNum === ungLine;
    const isMoving = movingLines.has(line.lineNum);

    // Month impacts
    const monthElementState = getVuongSuyStage(line.element, monthElement);
    const isNguyetPha = CHI_XUNG[line.chi] === monthChi;
    const isNguyetHop = CHI_HOP[line.chi] === monthChi;
    
    let monthImpact = "";
    if (isNguyetPha) {
      monthImpact = "Nguyệt Phá (Cực suy tổn, xung tán vô lực)";
    } else if (isNguyetHop) {
      monthImpact = "Nguyệt Hợp (Được che chở, liên kết bền vững)";
    } else if (line.chi === monthChi) {
      monthImpact = "Lâm Nguyệt Kiến (Đại Vượng, có quyền lệnh lớn)";
    } else if (monthElementState === "Vượng") {
      monthImpact = "Đồng khí Nguyệt Lệnh (Vượng tướng)";
    } else if (monthElementState === "Tướng") {
      monthImpact = "Được Nguyệt Lệnh sinh phù (Tướng khí đắc lực)";
    } else if (monthElementState === "Hưu") {
      monthImpact = "Sinh xuất Nguyệt Lệnh (Hưu khí, an tĩnh)";
    } else if (monthElementState === "Tù") {
      monthImpact = "Khắc Nguyệt Lệnh (Tù khí, hao lực)";
    } else if (monthElementState === "Tử") {
      monthImpact = "Bị Nguyệt Lệnh khắc chế (Tử khí, bị áp chế nặng)";
    }

    // Day impacts
    const isTuanKhong = tuanKhongChi.includes(line.chi);
    const isNhatPha = CHI_XUNG[line.chi] === dayChi;
    const isNhatHop = CHI_HOP[line.chi] === dayChi;
    const isLamNhatKien = line.chi === dayChi;

    // Am Dong vs Nhat Pha:
    // If quiet line is Vuong/Tuong and meets Day Xung -> Am Dong (Secretly active)
    // If quiet line is Huu/Tu/Tu and meets Day Xung -> Nhat Pha (Broken)
    const isSeasonStrong = monthElementState === "Vượng" || monthElementState === "Tướng" || line.chi === monthChi;
    const isAmDong = !isMoving && isNhatPha && isSeasonStrong;
    const isRealNhatPha = !isMoving && isNhatPha && !isSeasonStrong;

    let tuanKhongType: "Chân Không" | "Giả Không" | undefined = undefined;
    if (isTuanKhong) {
      // If Vuong/Tuong or Moving -> Gia Khong (can be fulfilled upon day/month change)
      if (isSeasonStrong || isMoving || isLamNhatKien) {
        tuanKhongType = "Giả Không";
      } else {
        tuanKhongType = "Chân Không";
      }
    }

    let nhatHopType: "Hợp Khởi" | "Hợp Ban" | undefined = undefined;
    if (isNhatHop) {
      nhatHopType = isMoving ? "Hợp Ban" : "Hợp Khởi";
    }

    let dayImpact = "";
    if (isTuanKhong) {
      dayImpact = `Lâm Tuần Không [${tuanKhongType}] (${tuanKhongType === "Giả Không" ? "Vượng/Động gặp Không, đợi xung Không/xuất Không là thành" : "Hưu tù vô khí lâm Không, rốt cuộc hư vô"})`;
    } else if (isAmDong) {
      dayImpact = "Ám Động (Vượng gặp Nhật xung, âm thầm phát động sinh/khắc cát hung)";
    } else if (isRealNhatPha) {
      dayImpact = "Nhật Phá (Suy gặp Nhật xung, bị xung tán tiêu điều)";
    } else if (isNhatHop) {
      dayImpact = `Nhật Hợp [${nhatHopType}] (${nhatHopType === "Hợp Ban" ? "Động bị Nhật trói buộc, tạm thời chưa phát tác" : "Tĩnh được Nhật nâng đỡ, khởi sắc"})`;
    } else if (isLamNhatKien) {
      dayImpact = "Lâm Nhật Kiến (Đắc lực hộ trì, việc ứng nhanh trong ngày)";
    } else if (NGU_HANH_SINH[CHI_ELEMENTS[dayChi]] === line.element) {
      dayImpact = "Được Nhật Kiến sinh phù (Thêm trợ lực mạnh)";
    } else if (NGU_HANH_KHAC[CHI_ELEMENTS[dayChi]] === line.element) {
      dayImpact = "Bị Nhật Kiến khắc chế (Chịu áp lực ngày)";
    } else if (CHI_ELEMENTS[dayChi] === line.element) {
      dayImpact = "Tỷ hòa Nhật Kiến (Đồng khí tương trợ)";
    } else {
      dayImpact = "Bình hòa với Nhật Kiến";
    }

    // Moving line interaction (Dong Bien)
    let changedChi: string | undefined = undefined;
    let changedElement: string | undefined = undefined;
    let changedLucThan: string | undefined = undefined;
    let dongBienType: string | undefined = undefined;
    let dongBienDesc: string | undefined = undefined;

    if (isMoving && rawChangedLines.length > 0) {
      const chLine = rawChangedLines[line.lineNum - 1];
      if (chLine) {
        changedChi = chLine.chi;
        changedElement = chLine.element;
        changedLucThan = getShortLucThan(calculateLucThan(changedElement, palaceElement));

        const tienThoai = checkTienThoaiThan(line.chi, changedChi);
        const isHoiDauSinh = NGU_HANH_SINH[changedElement] === line.element;
        const isHoiDauKhac = NGU_HANH_KHAC[changedElement] === line.element;
        const isHoaMo = (line.element === "Thủy" && changedChi === "Thìn") ||
                        (line.element === "Mộc" && changedChi === "Mùi") ||
                        (line.element === "Hỏa" && changedChi === "Tuất") ||
                        (line.element === "Kim" && changedChi === "Sửu") ||
                        (line.element === "Thổ" && changedChi === "Thìn");
        const isHoaTuyet = (line.element === "Mộc" && changedChi === "Thân") ||
                          (line.element === "Hỏa" && changedChi === "Hợi") ||
                          (line.element === "Kim" && changedChi === "Dần") ||
                          (line.element === "Thủy" && changedChi === "Tỵ") ||
                          (line.element === "Thổ" && changedChi === "Tỵ");
        const isHoaKhong = tuanKhongChi.includes(changedChi);

        if (tienThoai.isTien) {
          dongBienType = "Hóa Tiến Thần";
          dongBienDesc = "Biến ra chi cùng hành tiến tới. Sức mạnh gia tăng vượt trội, sự việc ngày càng thuận lợi tiến triển mạnh mẽ.";
        } else if (tienThoai.isThoai) {
          dongBienType = "Hóa Thoái Thần";
          dongBienDesc = "Biến ra chi cùng hành lùi lại. Khí thế giảm dần, nản chí thoái lui, việc mưu cầu khó giữ được lâu dài.";
        } else if (isHoiDauSinh) {
          dongBienType = "Hóa Hồi Đầu Sinh";
          dongBienDesc = "Hào biến quay lại sinh cho hào gốc. Đại cát đại lợi, nguồn lực vô tận, sự việc càng làm càng thịnh vượng.";
        } else if (isHoiDauKhac) {
          dongBienType = "Hóa Hồi Đầu Khắc";
          dongBienDesc = "Hào biến quay lại khắc hào gốc. Đại hung, tự chuốc lấy thất bại hoặc bị nội bộ làm phản gây hại.";
        } else if (isHoaMo) {
          dongBienType = "Hóa Mộ";
          dongBienDesc = "Hóa vào Mộ Khố. Bị chôn vùi, bế tắc, ý tưởng hoặc tiền của khó bề phát huy.";
        } else if (isHoaTuyet) {
          dongBienType = "Hóa Tuyệt";
          dongBienDesc = "Hóa vào Tuyệt địa. Khí lực cạn kiệt, hiểm nguy, thất bại triệt để.";
        } else if (isHoaKhong) {
          dongBienType = "Hóa Không";
          dongBienDesc = "Hào biến lâm Tuần Không. Sự việc mưu tính biến thành hư ảo, chưa thành tựu.";
        } else {
          dongBienType = "Động Biến Thường";
          dongBienDesc = `Biến sang ${changedChi} (${changedElement} - ${changedLucThan}).`;
        }
      }
    }

    // Comprehensive Strength Calculation (0 - 100)
    let score = 50;

    // Month influence (+/- 25)
    if (line.chi === monthChi) score += 25;
    else if (isNguyetPha) score -= 35;
    else if (monthElementState === "Vượng") score += 20;
    else if (monthElementState === "Tướng") score += 15;
    else if (monthElementState === "Hưu") score -= 5;
    else if (monthElementState === "Tù") score -= 10;
    else if (monthElementState === "Tử") score -= 20;

    if (isNguyetHop) score += 10;

    // Day influence (+/- 25)
    if (line.chi === dayChi) score += 20;
    else if (isRealNhatPha) score -= 25;
    else if (isAmDong) score += 15;
    else if (NGU_HANH_SINH[CHI_ELEMENTS[dayChi]] === line.element) score += 15;
    else if (NGU_HANH_KHAC[CHI_ELEMENTS[dayChi]] === line.element) score -= 15;
    else if (CHI_ELEMENTS[dayChi] === line.element) score += 10;

    if (isTuanKhong) {
      if (tuanKhongType === "Chân Không") score -= 30;
      else score -= 10; // Gia Khong temporarily holds back
    }

    // Moving line influence (+/- 25)
    if (isMoving) {
      score += 10; // Dong hao has active power
      if (dongBienType === "Hóa Hồi Đầu Sinh") score += 20;
      else if (dongBienType === "Hóa Tiến Thần") score += 20;
      else if (dongBienType === "Hóa Hồi Đầu Khắc") score -= 30;
      else if (dongBienType === "Hóa Thoái Thần") score -= 20;
      else if (dongBienType === "Hóa Tuyệt" || dongBienType === "Hóa Mộ") score -= 25;
    }

    score = Math.max(5, Math.min(98, score));

    let strengthLevel: "Đại Vượng" | "Vượng Tướng" | "Bình Hòa" | "Suy Yếu" | "Cực Nhược" = "Bình Hòa";
    let strengthColor = "#EAB308"; // yellow

    if (score >= 80) {
      strengthLevel = "Đại Vượng";
      strengthColor = "#16A34A"; // green-600
    } else if (score >= 65) {
      strengthLevel = "Vượng Tướng";
      strengthColor = "#22C55E"; // green-500
    } else if (score >= 45) {
      strengthLevel = "Bình Hòa";
      strengthColor = "#CA8A04"; // yellow-600
    } else if (score >= 30) {
      strengthLevel = "Suy Yếu";
      strengthColor = "#EA580C"; // orange-600
    } else {
      strengthLevel = "Cực Nhược";
      strengthColor = "#DC2626"; // red-600
    }

    let summaryNote = `${strengthLevel} (${score}%)`;
    if (isNguyetPha) summaryNote += " • Nguyệt Phá";
    if (isTuanKhong) summaryNote += ` • Tuần Không [${tuanKhongType}]`;
    if (isAmDong) summaryNote += " • Ám Động";
    if (dongBienType) summaryNote += ` • ${dongBienType}`;

    return {
      lineNum: line.lineNum,
      isYang: line.isYang,
      chi: line.chi,
      element: line.element,
      lucThan: fullLucThan,
      displayLucThan,
      lucThu,
      isThe,
      isUng,
      isMoving,
      changedChi,
      changedElement,
      changedLucThan,
      dongBienType,
      dongBienDesc,
      monthElementState,
      isNguyetPha,
      isNguyetHop,
      monthImpact,
      isTuanKhong,
      tuanKhongType,
      isNhatPha: isRealNhatPha,
      isAmDong,
      isNhatHop,
      nhatHopType,
      dayImpact,
      strengthScore: score,
      strengthLevel,
      strengthColor,
      summaryNote,
    };
  });

  // The - Ung Relation
  const theLineInfo = lines[theLine - 1] || lines[0];
  const ungLineInfo = lines[ungLine - 1] || lines[3];

  let theUngRelation = "Tỷ Hòa";
  let theUngEvaluation = "Thế và Ứng đồng khí, hợp tác bình đẳng.";

  if (NGU_HANH_SINH[ungLineInfo.element] === theLineInfo.element) {
    theUngRelation = "Ứng Sinh Thế";
    theUngEvaluation = "Đối phương hoặc hoàn cảnh chủ động sinh phù giúp đỡ Hào Thế (bản thân). Rất thuận lợi, có quý nhân phò trợ, việc dễ thành.";
  } else if (NGU_HANH_SINH[theLineInfo.element] === ungLineInfo.element) {
    theUngRelation = "Thế Sinh Ứng";
    theUngEvaluation = "Bản thân phải hao tổn tâm lực, tiền của để chiều lòng đối phương hoặc hoàn cảnh. Làm nhiều hưởng ít, cần cân nhắc kỹ.";
  } else if (NGU_HANH_KHAC[theLineInfo.element] === ungLineInfo.element) {
    theUngRelation = "Thế Khắc Ứng";
    theUngEvaluation = "Bản thân nắm quyền chủ động, chế ngự được đối phương và cục diện. Có thể điều hành, đạt được mưu cầu nếu Thế vượng.";
  } else if (NGU_HANH_KHAC[ungLineInfo.element] === theLineInfo.element) {
    theUngRelation = "Ứng Khắc Thế";
    theUngEvaluation = "Đối phương hoặc hoàn cảnh gây áp lực khắc chế nặng nề lên bản thân. Bất lợi, dễ gặp đối thủ mạnh, tiểu nhân hãm hại hoặc bệnh tật.";
  }

  // Phuc Than (Missing Luc Than)
  const presentLucThanSet = new Set(lines.map((l) => l.lucThan));
  const allLucThanList = ["Huynh Đệ", "Phụ Mẫu", "Tử Tôn", "Quan Quỷ", "Thê Tài"];
  const missingLucThan = allLucThanList.filter((lt) => !presentLucThanSet.has(lt));

  const phucThanList: LucHaoPhucThanInfo[] = [];

  if (missingLucThan.length > 0) {
    const basePalaceTrigram = TRIGRAM_NA_GIAP[palaceIndex];
    const baseLines = [
      ...basePalaceTrigram.lower.map((l, i) => ({ ...l, lineNum: i + 1 })),
      ...basePalaceTrigram.upper.map((l, i) => ({ ...l, lineNum: i + 4 })),
    ];

    for (const m of missingLucThan) {
      const foundBase = baseLines.find((l) => calculateLucThan(l.element, palaceElement) === m);
      if (foundBase) {
        const phiLine = lines[foundBase.lineNum - 1];
        let relationType: LucHaoPhucThanInfo["relationType"] = "Tỷ Hòa";
        let evalDesc = "";

        if (NGU_HANH_SINH[phiLine.element] === foundBase.element) {
          relationType = "Phi Sinh Phục";
          evalDesc = "Phi Thần sinh Phục Thần ('Được sinh'): Rất cát lợi, Phục Thần dễ dàng xuất đầu lộ diện khi đắc thời.";
        } else if (NGU_HANH_KHAC[phiLine.element] === foundBase.element) {
          relationType = "Phi Khắc Phục";
          evalDesc = "Phi Thần khắc Phục Thần ('Bị khắc áp'): Bị kiềm hãm nặng nề, khó xuất hiện, việc ẩn giấu bị phong tỏa.";
        } else if (NGU_HANH_KHAC[foundBase.element] === phiLine.element) {
          relationType = "Phục Khắc Phi";
          evalDesc = "Phục Thần khắc Phi Thần ('Xuất bạt'): Phục Thần có nội lực phá tung Phi Thần để lộ diện, việc tiềm ẩn sẽ bộc phát.";
        } else if (NGU_HANH_SINH[foundBase.element] === phiLine.element) {
          relationType = "Phục Sinh Phi";
          evalDesc = "Phục Thần sinh Phi Thần ('Tiết khí'): Nội lực bị hao tán do nuôi dưỡng Phi Thần bên trên.";
        } else {
          relationType = "Tỷ Hòa";
          evalDesc = "Phi Phục Tỷ Hòa: Được bạn bè trợ lực, bình ổn.";
        }

        phucThanList.push({
          lineNum: foundBase.lineNum,
          lucThan: m,
          chi: foundBase.chi,
          element: foundBase.element,
          phiThanChi: phiLine.chi,
          phiThanElement: phiLine.element,
          phiThanLucThan: phiLine.lucThan,
          relationType,
          evaluation: evalDesc,
        });
      }
    }
  }

  const dongHaoList = Array.from(movingLines).sort((a, b) => a - b);
  const dongHaoCount = dongHaoList.length;

  let generalVerdict = "";
  if (theLineInfo.strengthScore >= 65) {
    generalVerdict = `Hào Thế (${theLineInfo.lucThan} ${theLineInfo.chi}) vượng tướng (${theLineInfo.strengthLevel}), chủ thể vững vàng, mưu sự có căn bản vững chắc. `;
  } else {
    generalVerdict = `Hào Thế (${theLineInfo.lucThan} ${theLineInfo.chi}) suy yếu (${theLineInfo.strengthLevel}), bản thân chịu nhiều áp lực, cần cẩn trọng và chờ thời. `;
  }

  if (dongHaoCount === 0) {
    generalVerdict += "Quẻ Tĩnh (không hào động), việc duy trì trạng thái hiện tại, phụ thuộc vào khí thế của Nhật Nguyệt.";
  } else {
    generalVerdict += `Quẻ có ${dongHaoCount} hào động (${dongHaoList.map(h => `Hào ${h}`).join(", ")}), sự việc đang trong giai đoạn chuyển biến mạnh.`;
  }

  return {
    upper,
    lower,
    hexName: HEX_NAMES_DICT[`${upper},${lower}`] || "Quẻ Dịch",
    palaceIndex,
    palaceName,
    palaceElement,
    theLine,
    ungLine,
    isBatThuan,
    isLucXung,
    isLucHop,
    isDuHon,
    isQuyHon,
    hexClassificationTitle,
    hexClassificationDesc,
    yearName,
    monthName,
    dayName,
    hourName,
    monthChi,
    monthElement,
    dayCan,
    dayChi,
    tuanKhongChi,
    theLineInfo,
    ungLineInfo,
    theUngRelation,
    theUngEvaluation,
    lines,
    phucThanList,
    dongHaoCount,
    dongHaoList,
    generalVerdict,
  };
}
