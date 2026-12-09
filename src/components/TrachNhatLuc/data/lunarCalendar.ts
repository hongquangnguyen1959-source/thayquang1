import {
  CanChiPair,
  DIA_CHI,
  DiaChi,
  makeCanChi,
  getYearCanChi,
} from './canChi';

const PI = Math.PI;
const TZ_VIETNAM = 7;

export function jdFromDate(dd: number, mm: number, yy: number): number {
  const a = Math.floor((14 - mm) / 12);
  const y = yy + 4800 - a;
  const m = mm + 12 * a - 3;
  let jd =
    dd +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045;
  if (jd < 2299161) {
    jd =
      dd +
      Math.floor((153 * m + 2) / 5) +
      365 * y +
      Math.floor(y / 4) -
      32083;
  }
  return jd;
}

export function jdToDate(jd: number): { day: number; month: number; year: number } {
  let a: number;
  let b: number;
  let c: number;
  if (jd > 2299160) {
    a = jd + 32044;
    b = Math.floor((4 * a + 3) / 146097);
    c = a - Math.floor((b * 146097) / 4);
  } else {
    b = 0;
    c = jd + 32082;
  }
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = b * 100 + d - 4800 + Math.floor(m / 10);
  return { day, month, year };
}

function newMoon(k: number): number {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const dr = PI / 180;
  let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
  Jd1 = Jd1 + 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
  C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
  C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
  C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
  C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
  C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
  C1 = C1 + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
  let deltat: number;
  if (T < -11) {
    deltat = 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3;
  } else {
    deltat = -0.000278 + 0.000265 * T + 0.000262 * T2;
  }
  return Jd1 + C1 - deltat;
}

function getNewMoonDay(k: number, timeZone = TZ_VIETNAM): number {
  return Math.floor(newMoon(k) + 0.5 + timeZone / 24);
}

function sunLongitudeRadians(jdnFloat: number): number {
  const T = (jdnFloat - 2451545.0) / 36525;
  const T2 = T * T;
  const dr = PI / 180;
  const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  let DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
  DL = DL + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
  let L = (L0 + DL) * dr;
  L = L - PI * 2 * Math.floor(L / (PI * 2));
  return L;
}

export function getSunLongitudeDeg(jdn: number, timeZone = TZ_VIETNAM): number {
  // Evaluated at local midday (12:00 UTC+7 = jdn - timeZone/24 in JD)
  const rad = sunLongitudeRadians(jdn - timeZone / 24);
  return ((rad * 180) / PI + 360) % 360;
}

function getSunLongitudeSector(dayNumber: number, timeZone = TZ_VIETNAM): number {
  return Math.floor((sunLongitudeRadians(dayNumber - 0.5 - timeZone / 24) / PI) * 6);
}

function getLunarMonth11(yy: number, timeZone = TZ_VIETNAM): number {
  const off = jdFromDate(31, 12, yy) - 2415021;
  const k = Math.floor(off / 29.530588853);
  let nm = getNewMoonDay(k, timeZone);
  const sunLong = getSunLongitudeSector(nm, timeZone);
  if (sunLong >= 9) {
    nm = getNewMoonDay(k - 1, timeZone);
  }
  return nm;
}

function getLeapMonthOffset(a11: number, timeZone = TZ_VIETNAM): number {
  const k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let last = 0;
  let i = 1;
  let arc = getSunLongitudeSector(getNewMoonDay(k + i, timeZone), timeZone);
  do {
    last = arc;
    i++;
    arc = getSunLongitudeSector(getNewMoonDay(k + i, timeZone), timeZone);
  } while (arc !== last && i < 14);
  return i - 1;
}

export interface LunarDateInfo {
  day: number;
  month: number;
  year: number;
  leap: boolean;
  monthLength: 29 | 30;
}

export function convertSolar2Lunar(
  dd: number,
  mm: number,
  yy: number,
  timeZone = TZ_VIETNAM
): LunarDateInfo {
  const dayNumber = jdFromDate(dd, mm, yy);
  const k = Math.floor((dayNumber - 2415021.076998695) / 29.530588853);
  let monthStart = getNewMoonDay(k + 1, timeZone);
  let nextMonthStart: number;
  if (monthStart > dayNumber) {
    nextMonthStart = monthStart;
    monthStart = getNewMoonDay(k, timeZone);
  } else {
    nextMonthStart = getNewMoonDay(k + 2, timeZone);
  }
  const monthLength: 29 | 30 = nextMonthStart - monthStart >= 30 ? 30 : 29;

  let a11 = getLunarMonth11(yy, timeZone);
  let b11 = a11;
  let lunarYear: number;
  if (a11 >= monthStart) {
    lunarYear = yy;
    a11 = getLunarMonth11(yy - 1, timeZone);
  } else {
    lunarYear = yy + 1;
    b11 = getLunarMonth11(yy + 1, timeZone);
  }
  const lunarDay = dayNumber - monthStart + 1;
  const diff = Math.floor((monthStart - a11) / 29);
  let lunarLeap = false;
  let lunarMonth = diff + 11;
  if (b11 - a11 > 365) {
    const leapMonthDiff = getLeapMonthOffset(a11, timeZone);
    if (diff >= leapMonthDiff) {
      lunarMonth = diff + 10;
      if (diff === leapMonthDiff) {
        lunarLeap = true;
      }
    }
  }
  if (lunarMonth > 12) {
    lunarMonth = lunarMonth - 12;
  }
  if (lunarMonth >= 11 && diff < 4) {
    lunarYear -= 1;
  }

  return {
    day: lunarDay,
    month: lunarMonth,
    year: lunarYear,
    leap: lunarLeap,
    monthLength,
  };
}

// 24 Solar Terms (Tiết Khí) indexed by 15° steps from 0° (Xuân Phân)
export const TIET_KHI_NAMES = [
  'Xuân Phân',      // 0: 0°
  'Thanh Minh',     // 1: 15°
  'Cốc Vũ',         // 2: 30°
  'Lập Hạ',         // 3: 45°
  'Tiểu Mãn',       // 4: 60°
  'Mang Chủng',     // 5: 75°
  'Hạ Chí',         // 6: 90°
  'Tiểu Thử',       // 7: 105°
  'Đại Thử',        // 8: 120°
  'Lập Thu',        // 9: 135°
  'Xử Thử',         // 10: 150°
  'Bạch Lộ',        // 11: 165°
  'Thu Phân',       // 12: 180°
  'Hàn Lộ',         // 13: 195°
  'Sương Giáng',    // 14: 210°
  'Lập Đông',       // 15: 225°
  'Tiểu Tuyết',     // 16: 240°
  'Đại Tuyết',      // 17: 255°
  'Đông Chí',       // 18: 270°
  'Tiểu Hàn',       // 19: 285°
  'Đại Hàn',        // 20: 300°
  'Lập Xuân',       // 21: 315°
  'Vũ Thủy',        // 22: 330°
  'Kinh Trập',      // 23: 345°
] as const;

export type TietKhiName = (typeof TIET_KHI_NAMES)[number];
export type SeasonName = 'Xuân' | 'Hạ' | 'Thu' | 'Đông';

export interface TietKhiInfo {
  name: TietKhiName;
  index: number;
  solarMonth: number; // 1 = Dần (Lập Xuân..Kinh Trập), 2 = Mẹo (Kinh Trập..Thanh Minh), ..., 12 = Sửu
  solarMonthChiIdx: number; // 2 = Dần, 3 = Mẹo, ..., 1 = Sửu
  season: SeasonName;
  isGiaoTiet: boolean; // True on the first day of a major Tiết (when Trực repeats)
}

export function getTietKhiForJdn(jdn: number): TietKhiInfo {
  const deg = getSunLongitudeDeg(jdn);
  const prevDeg = getSunLongitudeDeg(jdn - 1);
  const idx = Math.floor(deg / 15) % 24;
  const shifted = (deg - 315 + 360) % 360;
  const prevShifted = (prevDeg - 315 + 360) % 360;

  const solarMonth = Math.floor(shifted / 30) + 1; // 1..12
  const prevSolarMonth = Math.floor(prevShifted / 30) + 1;
  const solarMonthChiIdx = (solarMonth + 1) % 12; // 1->Dần(2), 2->Mẹo(3), ..., 11->Tý(0), 12->Sửu(1)

  let season: SeasonName = 'Xuân';
  if (solarMonth >= 4 && solarMonth <= 6) season = 'Hạ';
  else if (solarMonth >= 7 && solarMonth <= 9) season = 'Thu';
  else if (solarMonth >= 10 && solarMonth <= 12) season = 'Đông';

  return {
    name: TIET_KHI_NAMES[idx],
    index: idx,
    solarMonth,
    solarMonthChiIdx,
    season,
    isGiaoTiet: solarMonth !== prevSolarMonth,
  };
}

// 12 Trực (Thập Nhị Kiến Trừ)
export const TRUC_NAMES = [
  'Kiến',
  'Trừ',
  'Mãn',
  'Bình',
  'Định',
  'Chấp',
  'Phá',
  'Nguy',
  'Thành',
  'Thâu',
  'Khai',
  'Bế',
] as const;

export type TrucName = (typeof TRUC_NAMES)[number];

export const TRUC_MEANINGS: Record<TrucName, string> = {
  Kiến: 'Khởi đầu mạnh, tốt cho xuất hành, nhậm chức; thường kỵ động thổ, đào xới.',
  Trừ: 'Trừ bỏ điều cũ xấu, rất tốt cho động thổ, giải trừ, tế tự, trị bệnh.',
  Mãn: 'Đầy đủ sung túc, hợp đặt táng, gác đòn đông, nhập kho, cầu tài.',
  Bình: 'Bình ổn cân bằng, hợp đặt táng, gác đòn đông, sửa đường; kỵ động thổ lớn.',
  Định: 'Yên định vững bền, tốt cho động thổ, xây bếp, giao dịch, cưới gả.',
  Chấp: 'Nắm giữ bền chặt, hợp động thổ, xây đắp nền tường, khởi tạo.',
  Phá: 'Phá dỡ cũ nát, đại kỵ hầu hết việc khởi công, xây dựng, an sàng.',
  Nguy: 'Cẩn trọng nhưng lại hợp lót giường (An Sàng), cầu phúc, tế lễ.',
  Thành: 'Thành tựu viên mãn, đại cát cho khởi tạo, dựng nhà, khai trương, cưới gả.',
  Thâu: 'Thu gom tích trữ, hợp nhập kho ngũ cốc; kỵ động thổ, khởi công.',
  Khai: 'Khai mở hanh thông, đại cát cho hầu hết các việc động thổ, mở cửa, an sàng.',
  Bế: 'Đóng kín giữ chặt, chỉ hợp đắp tường, xây đê, lấp lỗ; kỵ khai mở.',
};

export function getDayCanChi(jdn: number): CanChiPair {
  const canIdx = (jdn + 9) % 10;
  const chiIdx = (jdn + 1) % 12;
  return makeCanChi(canIdx, chiIdx);
}

export function getMonthCanChi(lunarYear: number, lunarMonth: number): CanChiPair {
  // Ngũ Hổ Độn: Giáp/Kỷ khởi Bính Dần (canIdx=2)
  const yearCanIdx = (((lunarYear + 6) % 10) + 10) % 10;
  const firstMonthCan = ((yearCanIdx % 5) * 2 + 2) % 10;
  const canIdx = (firstMonthCan + lunarMonth - 1) % 10;
  const chiIdx = (lunarMonth + 1) % 12;
  return makeCanChi(canIdx, chiIdx);
}

export function getTrucForDay(dayChiIdx: number, solarMonthChiIdx: number): TrucName {
  // Trực Kiến falls on dayChi === solarMonthChi; repeats automatically on Giao Tiết
  const idx = (dayChiIdx - solarMonthChiIdx + 12) % 12;
  return TRUC_NAMES[idx];
}

// 6 Giờ Hoàng Đạo per Day Chi (matching Chương 1 & Ngọc Hạp Thông Thư)
const HOANG_DAO_HOUR_INDICES: Record<number, number[]> = {
  0: [0, 1, 3, 6, 8, 9],     // Tý: Tý, Sửu, Mẹo, Ngọ, Thân, Dậu
  6: [0, 1, 3, 6, 8, 9],     // Ngọ: Tý, Sửu, Mẹo, Ngọ, Thân, Dậu
  1: [2, 3, 5, 8, 10, 11],   // Sửu: Dần, Mẹo, Tị, Thân, Tuất, Hợi
  7: [2, 3, 5, 8, 10, 11],   // Mùi: Dần, Mẹo, Tị, Thân, Tuất, Hợi
  2: [0, 1, 4, 5, 7, 10],    // Dần: Tý, Sửu, Thìn, Tị, Mùi, Tuất
  8: [0, 1, 4, 5, 7, 10],    // Thân: Tý, Sửu, Thìn, Tị, Mùi, Tuất
  3: [0, 2, 3, 6, 7, 9],     // Mẹo: Tý, Dần, Mẹo, Ngọ, Mùi, Dậu
  9: [0, 2, 3, 6, 7, 9],     // Dậu: Tý, Dần, Mẹo, Ngọ, Mùi, Dậu
  4: [2, 4, 5, 8, 9, 11],    // Thìn: Dần, Thìn, Tị, Thân, Dậu, Hợi
  10: [2, 4, 5, 8, 9, 11],   // Tuất: Dần, Thìn, Tị, Thân, Dậu, Hợi
  5: [1, 4, 6, 7, 10, 11],   // Tị: Sửu, Thìn, Ngọ, Mùi, Tuất, Hợi
  11: [1, 4, 6, 7, 10, 11],  // Hợi: Sửu, Thìn, Ngọ, Mùi, Tuất, Hợi
};

const HOANG_DAO_STAR_NAMES = [
  'Thanh Long',
  'Minh Đường',
  'Kim Quỹ',
  'Bảo Quang',
  'Ngọc Đường',
  'Tư Mệnh',
];

export interface DayHourInfo {
  chiIdx: number;
  chi: DiaChi;
  canChi: CanChiPair;
  isHoangDao: boolean;
  hoangDaoName?: string;
}

export function getAllHoursForDay(dayCanChi: CanChiPair): DayHourInfo[] {
  // Ngũ Thử Độn: Giáp/Kỷ -> Giáp Tý(0), Ất/Canh -> Bính Tý(2), Bính/Tân -> Mậu Tý(4), Đinh/Nhâm -> Canh Tý(6), Mậu/Quý -> Nhâm Tý(8)
  const startCanIdx = (dayCanChi.canIdx % 5) * 2;
  const hdList = HOANG_DAO_HOUR_INDICES[dayCanChi.chiIdx];

  return DIA_CHI.map((chi, chiIdx) => {
    const canIdx = (startCanIdx + chiIdx) % 10;
    const hdPos = hdList.indexOf(chiIdx);
    return {
      chiIdx,
      chi,
      canChi: makeCanChi(canIdx, chiIdx),
      isHoangDao: hdPos !== -1,
      hoangDaoName: hdPos !== -1 ? HOANG_DAO_STAR_NAMES[hdPos] : undefined,
    };
  });
}

export const WEEKDAY_NAMES = [
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
  'Chủ Nhật',
] as const;

export interface FullDayCalendarInfo {
  isoDate: string; // YYYY-MM-DD
  solarDay: number;
  solarMonth: number;
  solarYear: number;
  jdn: number;
  weekday: string;
  weekdayIdx: number; // 0 = Mon .. 6 = Sun
  lunar: LunarDateInfo;
  yearCanChi: CanChiPair;
  monthCanChi: CanChiPair;
  dayCanChi: CanChiPair;
  tietKhi: TietKhiInfo;
  truc: TrucName;
}

export function formatIsoDate(year: number, month: number, day: number): string {
  const y = String(year).padStart(4, '0');
  const m = String(month).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoDate(iso: string): { year: number; month: number; day: number } {
  const [y, m, d] = iso.split('-').map(Number);
  return { year: y, month: m, day: d };
}

export function formatViDate(iso: string): string {
  const { year, month, day } = parseIsoDate(iso);
  return `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
}

export function getFullDayInfo(year: number, month: number, day: number): FullDayCalendarInfo {
  const jdn = jdFromDate(day, month, year);
  const lunar = convertSolar2Lunar(day, month, year);
  const tietKhi = getTietKhiForJdn(jdn);
  const dayCanChi = getDayCanChi(jdn);
  const yearCanChi = getYearCanChi(lunar.year);
  const monthCanChi = getMonthCanChi(lunar.year, lunar.month);
  const truc = getTrucForDay(dayCanChi.chiIdx, tietKhi.solarMonthChiIdx);
  const weekdayIdx = ((jdn % 7) + 7) % 7;

  return {
    isoDate: formatIsoDate(year, month, day),
    solarDay: day,
    solarMonth: month,
    solarYear: year,
    jdn,
    weekday: WEEKDAY_NAMES[weekdayIdx],
    weekdayIdx,
    lunar,
    yearCanChi,
    monthCanChi,
    dayCanChi,
    tietKhi,
    truc,
  };
}

export function addDaysToIso(iso: string, offsetDays: number): string {
  const { year, month, day } = parseIsoDate(iso);
  const jdn = jdFromDate(day, month, year) + offsetDays;
  const d = jdToDate(jdn);
  return formatIsoDate(d.year, d.month, d.day);
}
