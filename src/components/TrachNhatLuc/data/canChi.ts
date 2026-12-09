export type NguHanh = 'Mộc' | 'Hỏa' | 'Thổ' | 'Kim' | 'Thủy';
export type AmDuong = 'Dương' | 'Âm';

export const THIEN_CAN = [
  'Giáp',
  'Ất',
  'Bính',
  'Đinh',
  'Mậu',
  'Kỷ',
  'Canh',
  'Tân',
  'Nhâm',
  'Quý',
] as const;

export type ThienCan = (typeof THIEN_CAN)[number];

export const DIA_CHI = [
  'Tý',
  'Sửu',
  'Dần',
  'Mẹo',
  'Thìn',
  'Tị',
  'Ngọ',
  'Mùi',
  'Thân',
  'Dậu',
  'Tuất',
  'Hợi',
] as const;

export type DiaChi = (typeof DIA_CHI)[number];

export const CHI_TIME_RANGES: Record<DiaChi, string> = {
  Tý: '23:00 – 01:00',
  Sửu: '01:00 – 03:00',
  Dần: '03:00 – 05:00',
  Mẹo: '05:00 – 07:00',
  Thìn: '07:00 – 09:00',
  Tị: '09:00 – 11:00',
  Ngọ: '11:00 – 13:00',
  Mùi: '13:00 – 15:00',
  Thân: '15:00 – 17:00',
  Dậu: '17:00 – 19:00',
  Tuất: '19:00 – 21:00',
  Hợi: '21:00 – 23:00',
};

export const CHI_DAYTIME_CONVENIENCE: Record<DiaChi, 'ban_ngay' | 'chieu_toi' | 'dem_khuya'> = {
  Tý: 'dem_khuya',
  Sửu: 'dem_khuya',
  Dần: 'dem_khuya',
  Mẹo: 'ban_ngay',
  Thìn: 'ban_ngay',
  Tị: 'ban_ngay',
  Ngọ: 'ban_ngay',
  Mùi: 'ban_ngay',
  Thân: 'ban_ngay',
  Dậu: 'chieu_toi',
  Tuất: 'chieu_toi',
  Hợi: 'dem_khuya',
};

export const CAN_NGU_HANH: Record<ThienCan, NguHanh> = {
  Giáp: 'Mộc',
  Ất: 'Mộc',
  Bính: 'Hỏa',
  Đinh: 'Hỏa',
  Mậu: 'Thổ',
  Kỷ: 'Thổ',
  Canh: 'Kim',
  Tân: 'Kim',
  Nhâm: 'Thủy',
  Quý: 'Thủy',
};

export const CAN_AM_DUONG: Record<ThienCan, AmDuong> = {
  Giáp: 'Dương',
  Ất: 'Âm',
  Bính: 'Dương',
  Đinh: 'Âm',
  Mậu: 'Dương',
  Kỷ: 'Âm',
  Canh: 'Dương',
  Tân: 'Âm',
  Nhâm: 'Dương',
  Quý: 'Âm',
};

export const CHI_NGU_HANH: Record<DiaChi, NguHanh> = {
  Tý: 'Thủy',
  Sửu: 'Thổ',
  Dần: 'Mộc',
  Mẹo: 'Mộc',
  Thìn: 'Thổ',
  Tị: 'Hỏa',
  Ngọ: 'Hỏa',
  Mùi: 'Thổ',
  Thân: 'Kim',
  Dậu: 'Kim',
  Tuất: 'Thổ',
  Hợi: 'Thủy',
};

export interface NapAmInfo {
  name: string;
  hanh: NguHanh;
}

// 30 pairs of 60 Hoa Giáp Nạp Âm (index = Math.floor(sexagenaryIndex / 2))
const NAP_AM_PAIRS: NapAmInfo[] = [
  { name: 'Hải Trung Kim', hanh: 'Kim' },      // 0: Giáp Tý, Ất Sửu
  { name: 'Lô Trung Hỏa', hanh: 'Hỏa' },       // 1: Bính Dần, Đinh Mẹo
  { name: 'Đại Lâm Mộc', hanh: 'Mộc' },        // 2: Mậu Thìn, Kỷ Tị
  { name: 'Lộ Bàng Thổ', hanh: 'Thổ' },        // 3: Canh Ngọ, Tân Mùi
  { name: 'Kiếm Phong Kim', hanh: 'Kim' },     // 4: Nhâm Thân, Quý Dậu
  { name: 'Sơn Đầu Hỏa', hanh: 'Hỏa' },        // 5: Giáp Tuất, Ất Hợi
  { name: 'Giản Hạ Thủy', hanh: 'Thủy' },      // 6: Bính Tý, Đinh Sửu
  { name: 'Thành Đầu Thổ', hanh: 'Thổ' },      // 7: Mậu Dần, Kỷ Mẹo
  { name: 'Bạch Lạp Kim', hanh: 'Kim' },       // 8: Canh Thìn, Tân Tị
  { name: 'Dương Liễu Mộc', hanh: 'Mộc' },     // 9: Nhâm Ngọ, Quý Mùi
  { name: 'Tuyền Trung Thủy', hanh: 'Thủy' },  // 10: Giáp Thân, Ất Dậu
  { name: 'Ốc Thượng Thổ', hanh: 'Thổ' },      // 11: Bính Tuất, Đinh Hợi
  { name: 'Tích Lịch Hỏa', hanh: 'Hỏa' },      // 12: Mậu Tý, Kỷ Sửu
  { name: 'Tùng Bách Mộc', hanh: 'Mộc' },      // 13: Canh Dần, Tân Mẹo
  { name: 'Trường Lưu Thủy', hanh: 'Thủy' },   // 14: Nhâm Thìn, Quý Tị
  { name: 'Sa Trung Kim', hanh: 'Kim' },       // 15: Giáp Ngọ, Ất Mùi
  { name: 'Sơn Hạ Hỏa', hanh: 'Hỏa' },         // 16: Bính Thân, Đinh Dậu
  { name: 'Bình Địa Mộc', hanh: 'Mộc' },       // 17: Mậu Tuất, Kỷ Hợi
  { name: 'Bích Thượng Thổ', hanh: 'Thổ' },    // 18: Canh Tý, Tân Sửu
  { name: 'Kim Bạch Kim', hanh: 'Kim' },       // 19: Nhâm Dần, Quý Mẹo
  { name: 'Phú Đăng Hỏa', hanh: 'Hỏa' },       // 20: Giáp Thìn, Ất Tị
  { name: 'Thiên Hà Thủy', hanh: 'Thủy' },     // 21: Bính Ngọ, Đinh Mùi
  { name: 'Đại Trạch Thổ', hanh: 'Thổ' },      // 22: Mậu Thân, Kỷ Dậu
  { name: 'Thoa Xuyến Kim', hanh: 'Kim' },     // 23: Canh Tuất, Tân Hợi
  { name: 'Tang Đố Mộc', hanh: 'Mộc' },        // 24: Nhâm Tý, Quý Sửu
  { name: 'Đại Khê Thủy', hanh: 'Thủy' },      // 25: Giáp Dần, Ất Mẹo
  { name: 'Sa Trung Thổ', hanh: 'Thổ' },       // 26: Bính Thìn, Đinh Tị
  { name: 'Thiên Thượng Hỏa', hanh: 'Hỏa' },   // 27: Mậu Ngọ, Kỷ Mùi
  { name: 'Thạch Lựu Mộc', hanh: 'Mộc' },      // 28: Canh Thân, Tân Dậu
  { name: 'Đại Hải Thủy', hanh: 'Thủy' },      // 29: Nhâm Tuất, Quý Hợi
];

export interface CanChiPair {
  can: ThienCan;
  chi: DiaChi;
  canIdx: number;
  chiIdx: number;
  full: string;
  sexagenaryIdx: number;
  napAm: NapAmInfo;
}

export function normalizeCanChiName(input: string): string {
  return input
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/Mão/g, 'Mẹo')
    .replace(/Tỵ/g, 'Tị');
}

export function getSexagenaryIndex(canIdx: number, chiIdx: number): number {
  const c = ((canIdx % 10) + 10) % 10;
  const z = ((chiIdx % 12) + 12) % 12;
  for (let i = 0; i < 60; i++) {
    if (i % 10 === c && i % 12 === z) return i;
  }
  return 0;
}

export function makeCanChi(canIdx: number, chiIdx: number): CanChiPair {
  const c = ((canIdx % 10) + 10) % 10;
  const z = ((chiIdx % 12) + 12) % 12;
  const sexagenaryIdx = getSexagenaryIndex(c, z);
  const can = THIEN_CAN[c];
  const chi = DIA_CHI[z];
  return {
    can,
    chi,
    canIdx: c,
    chiIdx: z,
    full: `${can} ${chi}`,
    sexagenaryIdx,
    napAm: NAP_AM_PAIRS[Math.floor(sexagenaryIdx / 2)],
  };
}

export function getYearCanChi(year: number): CanChiPair {
  const canIdx = (((year + 6) % 10) + 10) % 10;
  const chiIdx = (((year + 8) % 12) + 12) % 12;
  return makeCanChi(canIdx, chiIdx);
}

export function parseCanChi(name: string): CanChiPair | null {
  const normalized = normalizeCanChiName(name);
  const parts = normalized.split(' ');
  if (parts.length !== 2) return null;
  const canIdx = THIEN_CAN.indexOf(parts[0] as ThienCan);
  const chiIdx = DIA_CHI.indexOf(parts[1] as DiaChi);
  if (canIdx === -1 || chiIdx === -1) return null;
  return makeCanChi(canIdx, chiIdx);
}

// Ngũ Hành relations
const SINH_MAP: Record<NguHanh, NguHanh> = {
  Mộc: 'Hỏa',
  Hỏa: 'Thổ',
  Thổ: 'Kim',
  Kim: 'Thủy',
  Thủy: 'Mộc',
};

const KHAC_MAP: Record<NguHanh, NguHanh> = {
  Mộc: 'Thổ',
  Thổ: 'Thủy',
  Thủy: 'Hỏa',
  Hỏa: 'Kim',
  Kim: 'Mộc',
};

export function getNguHanhGenerating(target: NguHanh): NguHanh {
  return (Object.keys(SINH_MAP) as NguHanh[]).find((k) => SINH_MAP[k] === target)!;
}

export function getNguHanhControlling(target: NguHanh): NguHanh {
  return (Object.keys(KHAC_MAP) as NguHanh[]).find((k) => KHAC_MAP[k] === target)!;
}

export function getNguHanhGeneratedBy(source: NguHanh): NguHanh {
  return SINH_MAP[source];
}

export interface RelationResult {
  score: 1 | 0 | -1;
  label: string;
  detail: string;
}

// 1. Thiên Can comparison (Chương 1, mục 6 & 7)
export function compareThienCan(canA: ThienCan, canB: ThienCan): RelationResult {
  const a = THIEN_CAN.indexOf(canA);
  const b = THIEN_CAN.indexOf(canB);
  const diff = Math.abs(a - b);

  // Thiên Can Ngũ Hợp: Giáp-Kỷ, Ất-Canh, Bính-Tân, Đinh-Nhâm, Mậu-Quý (diff === 5)
  if (diff === 5) {
    return {
      score: 1,
      label: 'Thiên Can Ngũ Hợp',
      detail: `${canA} – ${canB} tương hợp hóa khí`,
    };
  }

  // Thiên Can Tương Phá / Xung: Giáp-Canh (0,6), Ất-Tân (1,7), Bính-Nhâm (2,8), Đinh-Quý (3,9)
  if (diff === 6) {
    return {
      score: -1,
      label: 'Thiên Can Tương Phá',
      detail: `${canA} (${CAN_NGU_HANH[canA]}) phá ${canB} (${CAN_NGU_HANH[canB]})`,
    };
  }

  return {
    score: 0,
    label: 'Thiên Can Bình Hòa',
    detail: `${canA} – ${canB} không hợp không phá`,
  };
}

// 2. Địa Chi comparison (Chương 1, mục 6 & 7)
const LUC_HOP: [DiaChi, DiaChi][] = [
  ['Tý', 'Sửu'],
  ['Dần', 'Hợi'],
  ['Mẹo', 'Tuất'],
  ['Thìn', 'Dậu'],
  ['Tị', 'Thân'],
  ['Ngọ', 'Mùi'],
];

const TAM_HOP: DiaChi[][] = [
  ['Thân', 'Tý', 'Thìn'],
  ['Dần', 'Ngọ', 'Tuất'],
  ['Tị', 'Dậu', 'Sửu'],
  ['Hợi', 'Mẹo', 'Mùi'],
];

const LUC_XUNG: [DiaChi, DiaChi][] = [
  ['Tý', 'Ngọ'],
  ['Sửu', 'Mùi'],
  ['Dần', 'Thân'],
  ['Mẹo', 'Dậu'],
  ['Thìn', 'Tuất'],
  ['Tị', 'Hợi'],
];

const TAM_HINH_PAIRS: [DiaChi, DiaChi][] = [
  ['Tý', 'Mẹo'],
  ['Dần', 'Tị'],
  ['Tị', 'Thân'],
  ['Dần', 'Thân'],
  ['Sửu', 'Tuất'],
  ['Tuất', 'Mùi'],
  ['Sửu', 'Mùi'],
];

const LUC_PHA: [DiaChi, DiaChi][] = [
  ['Tý', 'Dậu'],
  ['Mẹo', 'Ngọ'],
  ['Thìn', 'Sửu'],
  ['Tuất', 'Mùi'],
];

const LUC_HAI: [DiaChi, DiaChi][] = [
  ['Tý', 'Mùi'],
  ['Sửu', 'Ngọ'],
  ['Dần', 'Tị'],
  ['Mẹo', 'Thìn'],
  ['Thân', 'Hợi'],
  ['Dậu', 'Tuất'],
];

function matchPair(pairs: [DiaChi, DiaChi][], a: DiaChi, b: DiaChi): boolean {
  return pairs.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

export function compareDiaChi(chiA: DiaChi, chiB: DiaChi): RelationResult {
  if (chiA === chiB) {
    return {
      score: 0,
      label: 'Địa Chi Đồng Chi',
      detail: `${chiA} – ${chiB} đồng chi bình hòa`,
    };
  }

  // Lục Hợp
  if (matchPair(LUC_HOP, chiA, chiB)) {
    return {
      score: 1,
      label: 'Địa Chi Lục Hợp',
      detail: `${chiA} – ${chiB} Lục Hợp`,
    };
  }

  // Tam Hợp
  if (TAM_HOP.some((group) => group.includes(chiA) && group.includes(chiB))) {
    return {
      score: 1,
      label: 'Địa Chi Tam Hợp',
      detail: `${chiA} – ${chiB} Tam Hợp`,
    };
  }

  // Lục Xung (Trực Xung)
  if (matchPair(LUC_XUNG, chiA, chiB)) {
    return {
      score: -1,
      label: 'Địa Chi Lục Xung',
      detail: `${chiA} – ${chiB} Trực Xung`,
    };
  }

  // Tam Hình (e.g. Tý - Mẹo)
  if (matchPair(TAM_HINH_PAIRS, chiA, chiB)) {
    return {
      score: -1,
      label: 'Địa Chi Tam Hình',
      detail: `${chiA} – ${chiB} tương hình`,
    };
  }

  // Lục Phá (e.g. Tý - Dậu)
  if (matchPair(LUC_PHA, chiA, chiB)) {
    return {
      score: -1,
      label: 'Địa Chi Lục Phá',
      detail: `${chiA} – ${chiB} Lục Phá`,
    };
  }

  // Lục Hại
  if (matchPair(LUC_HAI, chiA, chiB)) {
    return {
      score: -1,
      label: 'Địa Chi Lục Hại',
      detail: `${chiA} – ${chiB} Lục Hại`,
    };
  }

  return {
    score: 0,
    label: 'Địa Chi Bình Hòa',
    detail: `${chiA} – ${chiB} không xung không hợp`,
  };
}

// 3. Nạp Âm Ngũ Hành comparison (Chương 1, mục 6 & 7)
export function compareNapAm(napAmA: NapAmInfo, napAmB: NapAmInfo): RelationResult {
  const hA = napAmA.hanh;
  const hB = napAmB.hanh;

  if (hA === hB) {
    return {
      score: 1,
      label: 'Nạp Âm Tỷ Hòa',
      detail: `${hA} với ${hB} tỷ hòa vượng khí`,
    };
  }

  if (SINH_MAP[hA] === hB) {
    return {
      score: 1,
      label: 'Nạp Âm Tương Sinh',
      detail: `${hA} (${napAmA.name}) sinh ${hB} (${napAmB.name})`,
    };
  }

  if (SINH_MAP[hB] === hA) {
    return {
      score: 1,
      label: 'Nạp Âm Tương Sinh',
      detail: `${hB} (${napAmB.name}) sinh ${hA} (${napAmA.name})`,
    };
  }

  if (KHAC_MAP[hA] === hB || KHAC_MAP[hB] === hA) {
    return {
      score: -1,
      label: 'Nạp Âm Tương Khắc',
      detail: `${hA} (${napAmA.name}) và ${hB} (${napAmB.name}) tương khắc`,
    };
  }

  return {
    score: 0,
    label: 'Nạp Âm Bình Hòa',
    detail: `${hA} – ${hB} bình hòa`,
  };
}

// Vòng Trường Sinh for Dương / Âm Thiên Can (for Vụ 20: Giá Thú An Sàng)
const TRUONG_SINH_START: Record<ThienCan, { chiIdx: number; direction: 1 | -1 }> = {
  Giáp: { chiIdx: 11, direction: 1 }, // Hợi -> Tý -> Sửu -> Dần -> Mẹo (Đế Vượng)
  Ất: { chiIdx: 6, direction: -1 },   // Ngọ
  Bính: { chiIdx: 2, direction: 1 },  // Dần
  Đinh: { chiIdx: 9, direction: -1 }, // Dậu
  Mậu: { chiIdx: 2, direction: 1 },   // Dần
  Kỷ: { chiIdx: 9, direction: -1 },   // Dậu
  Canh: { chiIdx: 5, direction: 1 },  // Tị
  Tân: { chiIdx: 0, direction: -1 },  // Tý
  Nhâm: { chiIdx: 8, direction: 1 },  // Thân
  Quý: { chiIdx: 3, direction: -1 },  // Mẹo
};

const TRUONG_SINH_STAGES = [
  'Trường Sinh',
  'Mộc Dục',
  'Quan Đới',
  'Lâm Quan',
  'Đế Vượng',
  'Suy',
  'Bệnh',
  'Tử',
  'Mộ',
  'Tuyệt',
  'Thai',
  'Dưỡng',
] as const;

export function getTruongSinhStage(can: ThienCan, chi: DiaChi): string {
  const { chiIdx: start, direction } = TRUONG_SINH_START[can];
  const target = DIA_CHI.indexOf(chi);
  const step = (((target - start) * direction) % 12 + 12) % 12;
  return TRUONG_SINH_STAGES[step];
}

export function getSinhVuongChis(can: ThienCan): { truongSinh: DiaChi; lamQuan: DiaChi; deVuong: DiaChi } {
  const { chiIdx: start, direction } = TRUONG_SINH_START[can];
  const at = (offset: number) => DIA_CHI[((start + offset * direction) % 12 + 12) % 12];
  return {
    truongSinh: at(0),
    lamQuan: at(3),
    deVuong: at(4),
  };
}

export function getCansOfNguHanh(hanh: NguHanh): ThienCan[] {
  return THIEN_CAN.filter((c) => CAN_NGU_HANH[c] === hanh);
}

export function getChisOfNguHanh(hanh: NguHanh): DiaChi[] {
  return DIA_CHI.filter((z) => CHI_NGU_HANH[z] === hanh);
}
