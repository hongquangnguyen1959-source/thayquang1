import {
  CAN_AM_DUONG,
  CAN_NGU_HANH,
  CanChiPair,
  CHI_DAYTIME_CONVENIENCE,
  CHI_NGU_HANH,
  CHI_TIME_RANGES,
  compareDiaChi,
  compareNapAm,
  compareThienCan,
  getCansOfNguHanh,
  getChisOfNguHanh,
  getNguHanhControlling,
  getNguHanhGeneratedBy,
  getNguHanhGenerating,
  getSinhVuongChis,
  getTruongSinhStage,
  getYearCanChi,
  RelationResult,
} from '../data/canChi';
import {
  DayHourInfo,
  FullDayCalendarInfo,
  getAllHoursForDay,
  getFullDayInfo,
  getTietKhiForJdn,
  jdFromDate,
  jdToDate,
  parseIsoDate,
} from '../data/lunarCalendar';
import {
  getMansionForDay,
  getSpiritsForDay,
  MansionStarInfo,
  SpiritName,
} from '../data/starsAndSpirits';
import { TaskDefinition } from '../data/tasks';

export interface ScoreBreakdownItem {
  category: 'base' | 'mansion' | 'truc' | 'spirit' | 'age' | 'special';
  label: string;
  detail: string;
  delta: number;
}

export interface AgeComparisonDetail {
  userCanChi: CanChiPair;
  canRelation: RelationResult;
  chiRelation: RelationResult;
  napAmRelation: RelationResult;
  goodCount: number;
  badCount: number;
  netDelta: number;
}

export interface HourRankInfo {
  tier: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  tierName: string;
  verdict: string;
  tone: 'best' | 'good' | 'fair' | 'avoid';
}

export interface EvaluatedHour {
  hour: DayHourInfo;
  timeRange: string;
  convenience: 'ban_ngay' | 'chieu_toi' | 'dem_khuya';
  comparison: AgeComparisonDetail;
  rank: HourRankInfo;
}

export interface GiaThuAnSangAnalysis {
  husbandCanChi: CanChiPair;
  wifeCanChi: CanChiPair;
  dayStageForHusband: string;
  isNguyenThanSinhVuong: boolean;
  isQuanTinh: boolean;
  isAnThu: boolean;
  isPhuTinh: boolean;
  isTuTinh: boolean;
  husbandQuanSummary: string;
  husbandAnSummary: string;
  wifePhuSummary: string;
  wifeTuSummary: string;
  highlights: string[];
  bonusScore: number;
}

export interface EvaluatedDay {
  day: FullDayCalendarInfo;
  task: TaskDefinition;
  isBaseDay: boolean;
  baseMatchReason: string;
  isForbidden: boolean;
  forbiddenReasons: string[];
  mansion: MansionStarInfo;
  mansionEffectiveCategory: 'kiet' | 'binh' | 'hung';
  mansionScore: number;
  mansionNote: string;
  trucScore: number;
  trucStatus: 'hap' | 'ky' | 'binh';
  allSpirits: SpiritName[];
  matchedGoodSpirits: SpiritName[];
  matchedBadSpirits: SpiritName[];
  spiritsScore: number;
  baseScore: number;         // 5 if base day else 0
  tempScore: number;         // Điểm tạm chọn (chưa so tuổi)
  ageComparison: AgeComparisonDetail | null;
  finalScore: number;        // Điểm sau cùng (đã so tuổi)
  giaThuAnSang?: GiaThuAnSangAnalysis;
  breakdown: ScoreBreakdownItem[];
  verdict: 'Thượng Cát' | 'Tốt' | 'Khá' | 'Trung Bình' | 'Không Nên' | 'Đại Kỵ';
}

export function compareAgeWithCanChi(
  birthYear: number,
  targetCanChi: CanChiPair
): AgeComparisonDetail {
  const userCanChi = getYearCanChi(birthYear);
  const canRelation = compareThienCan(userCanChi.can, targetCanChi.can);
  const chiRelation = compareDiaChi(userCanChi.chi, targetCanChi.chi);
  const napAmRelation = compareNapAm(userCanChi.napAm, targetCanChi.napAm);

  const scores = [canRelation.score, chiRelation.score, napAmRelation.score];
  const goodCount = scores.filter((s) => s > 0).length;
  const badCount = scores.filter((s) => s < 0).length;
  const netDelta = goodCount - badCount;

  return {
    userCanChi,
    canRelation,
    chiRelation,
    napAmRelation,
    goodCount,
    badCount,
    netDelta,
  };
}

// 9-tier ranking directly from Chương 1, Mục 7 (lines 71-77)
export function getHourRank(goodCount: number, badCount: number): HourRankInfo {
  if (goodCount === 3 && badCount === 0) {
    return { tier: 1, tierName: 'Hạng Nhất', verdict: 'Rất nên dùng', tone: 'best' };
  }
  if (goodCount === 2 && badCount === 0) {
    return { tier: 2, tierName: 'Hạng Nhì', verdict: 'Nên dùng', tone: 'best' };
  }
  if (goodCount === 1 && badCount === 0) {
    return { tier: 3, tierName: 'Hạng Ba', verdict: 'Khá nên dùng', tone: 'good' };
  }
  if (goodCount === 2 && badCount === 1) {
    return { tier: 4, tierName: 'Hạng Tư', verdict: 'Khá nên dùng', tone: 'good' };
  }
  if ((goodCount === 1 && badCount === 1) || (goodCount === 0 && badCount === 0)) {
    return { tier: 5, tierName: 'Hạng Năm', verdict: 'Tạm dùng', tone: 'fair' };
  }
  if (goodCount === 0 && badCount === 1) {
    return { tier: 6, tierName: 'Hạng Sáu', verdict: 'Chẳng nên dùng', tone: 'avoid' };
  }
  if (goodCount === 1 && badCount === 2) {
    return { tier: 7, tierName: 'Hạng Bảy', verdict: 'Chẳng nên dùng', tone: 'avoid' };
  }
  if (goodCount === 0 && badCount === 2) {
    return { tier: 8, tierName: 'Hạng Tám', verdict: 'Quyết không nên dùng', tone: 'avoid' };
  }
  return { tier: 9, tierName: 'Hạng Chín', verdict: 'Tuyệt đối chẳng nên dùng', tone: 'avoid' };
}

export function evaluateHoursForDay(
  dayCanChi: CanChiPair,
  birthYear: number
): EvaluatedHour[] {
  const allHours = getAllHoursForDay(dayCanChi);
  return allHours.map((hour) => {
    const comparison = compareAgeWithCanChi(birthYear, hour.canChi);
    return {
      hour,
      timeRange: CHI_TIME_RANGES[hour.chi],
      convenience: CHI_DAYTIME_CONVENIENCE[hour.chi],
      comparison,
      rank: getHourRank(comparison.goodCount, comparison.badCount),
    };
  });
}

// Vụ 20 specialized mode: Giá Thú An Sàng (Dụng Thần theo tuổi Chồng & tuổi Vợ)
export function evaluateGiaThuAnSang(
  dayCanChi: CanChiPair,
  husbandYear: number,
  wifeYear: number
): GiaThuAnSangAnalysis {
  const husbandCanChi = getYearCanChi(husbandYear);
  const wifeCanChi = getYearCanChi(wifeYear);

  // 1. Nam Mệnh Nguyên Thần Sinh Vượng (vòng Trường Sinh)
  const dayStageForHusband = getTruongSinhStage(husbandCanChi.can, dayCanChi.chi);
  const sinhVuong = getSinhVuongChis(husbandCanChi.can);
  const isNguyenThanSinhVuong =
    dayCanChi.chi === sinhVuong.truongSinh ||
    dayCanChi.chi === sinhVuong.lamQuan ||
    dayCanChi.chi === sinhVuong.deVuong;

  // 2. Quan Tinh của Nam (hành khắc Can Nam)
  const husbandHanh = CAN_NGU_HANH[husbandCanChi.can];
  const quanHanh = getNguHanhControlling(husbandHanh);
  const quanCans = getCansOfNguHanh(quanHanh);
  const quanChis = getChisOfNguHanh(quanHanh);
  const isQuanTinh =
    CAN_NGU_HANH[dayCanChi.can] === quanHanh || CHI_NGU_HANH[dayCanChi.chi] === quanHanh;

  // 3. Ấn Thụ của Nam (hành sinh Can Nam)
  const anHanh = getNguHanhGenerating(husbandHanh);
  const anCans = getCansOfNguHanh(anHanh);
  const anChis = getChisOfNguHanh(anHanh);
  const isAnThu =
    CAN_NGU_HANH[dayCanChi.can] === anHanh || CHI_NGU_HANH[dayCanChi.chi] === anHanh;

  // 4. Phu Tinh của Nữ (hành khắc Can Nữ)
  const wifeHanh = CAN_NGU_HANH[wifeCanChi.can];
  const wifeAmDuong = CAN_AM_DUONG[wifeCanChi.can];
  const phuHanh = getNguHanhControlling(wifeHanh);
  const phuCans = getCansOfNguHanh(phuHanh);
  const phuChis = getChisOfNguHanh(phuHanh);
  const chanPhuCan = phuCans.find((c) => CAN_AM_DUONG[c] !== wifeAmDuong) ?? phuCans[0];
  const isPhuTinh =
    CAN_NGU_HANH[dayCanChi.can] === phuHanh || CHI_NGU_HANH[dayCanChi.chi] === phuHanh;

  // 5. Tử Tinh của Nữ (hành do Can Nữ sinh ra; Chân Tử Tinh cùng tính Âm Dương)
  const tuHanh = getNguHanhGeneratedBy(wifeHanh);
  const tuCans = getCansOfNguHanh(tuHanh);
  const tuChis = getChisOfNguHanh(tuHanh);
  const chanTuCan = tuCans.find((c) => CAN_AM_DUONG[c] === wifeAmDuong) ?? tuCans[0];
  const isTuTinh =
    CAN_NGU_HANH[dayCanChi.can] === tuHanh || CHI_NGU_HANH[dayCanChi.chi] === tuHanh;

  const highlights: string[] = [];
  let bonusScore = 0;

  if (isNguyenThanSinhVuong) {
    highlights.push(
      `Nguyên Thần Nam mệnh (${husbandCanChi.can}) đắc ${dayStageForHusband} tại ${dayCanChi.chi}`
    );
    bonusScore += 1;
  }
  if (isQuanTinh) {
    highlights.push(`Gặp Quan Tinh (${quanHanh}) của Nam mệnh`);
    bonusScore += 1;
  }
  if (isAnThu) {
    highlights.push(`Gặp Ấn Thụ (${anHanh}) sinh phù cho Nam mệnh`);
    bonusScore += 1;
  }
  if (isPhuTinh) {
    highlights.push(`Hợp Phu Tinh (${phuHanh}, Chân Phu Tinh: ${chanPhuCan}) của Nữ mệnh`);
    bonusScore += 1;
  }
  if (isTuTinh) {
    highlights.push(`Hợp Tử Tinh (${tuHanh}, Chân Tử Tinh: ${chanTuCan}) của Nữ mệnh`);
    bonusScore += 1;
  }

  return {
    husbandCanChi,
    wifeCanChi,
    dayStageForHusband,
    isNguyenThanSinhVuong,
    isQuanTinh,
    isAnThu,
    isPhuTinh,
    isTuTinh,
    husbandQuanSummary: `${quanCans.join(' · ')} / ${quanChis.join(' · ')} (${quanHanh})`,
    husbandAnSummary: `${anCans.join(' · ')} / ${anChis.join(' · ')} (${anHanh})`,
    wifePhuSummary: `${phuCans.join(' · ')} / ${phuChis.join(' · ')} (${phuHanh}, Chính: ${chanPhuCan})`,
    wifeTuSummary: `${tuCans.join(' · ')} / ${tuChis.join(' · ')} (${tuHanh}, Chân Tử Tinh: ${chanTuCan})`,
    highlights,
    bonusScore,
  };
}

export interface EvaluateOptions {
  birthYear: number | null;
  giaThuMode?: boolean;
  wifeBirthYear?: number | null;
}

export function evaluateDayForTask(
  day: FullDayCalendarInfo,
  task: TaskDefinition,
  options: EvaluateOptions
): EvaluatedDay {
  const { dayCanChi, tietKhi, lunar, truc } = day;
  const breakdown: ScoreBreakdownItem[] = [];
  const forbiddenReasons: string[] = [];

  // Check if day precedes Lập Xuân/Lập Hạ/Lập Thu/Lập Đông (Tứ Tuyệt)
  const tomorrowTiet = getTietKhiForJdn(day.jdn + 1);
  const isBeforeSeasonalStart =
    tomorrowTiet.isGiaoTiet &&
    (tomorrowTiet.solarMonth === 1 ||
      tomorrowTiet.solarMonth === 4 ||
      tomorrowTiet.solarMonth === 7 ||
      tomorrowTiet.solarMonth === 10);

  // 1. Determine if this is a Ngày Tốt Căn Bản for the task
  let isBaseDay = false;
  let baseMatchReason = '';
  let specialBonus = 0;

  if (task.specialRuleType === 'tu_tru_chi') {
    const tuTruChis = ['Dần', 'Thân', 'Tị', 'Hợi'];
    if (tuTruChis.includes(dayCanChi.chi)) {
      isBaseDay = true;
      baseMatchReason = `Ngày chi ${dayCanChi.chi} thuộc Tứ Trụ (Dần, Thân, Tị, Hợi)`;
      if (task.priorityDays?.includes(dayCanChi.full)) {
        specialBonus = 1;
        baseMatchReason = `Ngày ${dayCanChi.full} thuộc Tứ Trụ ưu tiên bậc nhất`;
      }
    }
  } else if (task.specialRuleType === 'lunar_day_door') {
    const allowed =
      lunar.monthLength === 30
        ? task.lunarDaysFullMonth ?? []
        : task.lunarDaysShortMonth ?? [];
    if (allowed.includes(lunar.day)) {
      isBaseDay = true;
      baseMatchReason = `Ngày ${lunar.day} Âm lịch hợp lệ cho tháng ${
        lunar.monthLength === 30 ? 'đủ (30 ngày)' : 'thiếu (29 ngày)'
      }`;
    }
  } else if (task.specialRuleType === 'seasonal_warehouse') {
    const seasonDays = task.seasonalBaseDays?.[tietKhi.season] ?? [];
    if (seasonDays.includes(dayCanChi.full)) {
      isBaseDay = true;
      baseMatchReason = `Ngày ${dayCanChi.full} hợp làm kho mùa ${tietKhi.season}`;
    }
  } else if (task.specialRuleType === 'kitchen_month_chi') {
    const inMain18 = task.baseDays.includes(dayCanChi.full);
    const altChis = task.monthlyAltChis?.[lunar.month] ?? [];
    const inAltMonth = altChis.includes(dayCanChi.chi);
    if (inMain18) {
      isBaseDay = true;
      baseMatchReason = `Nằm trong 18 ngày tốt căn bản Xây Bếp`;
    } else if (inAltMonth) {
      isBaseDay = true;
      baseMatchReason = `Ngày chi ${dayCanChi.chi} hợp Xây Bếp tháng ${lunar.month} Âm lịch`;
    }
  } else {
    if (task.baseDays.includes(dayCanChi.full)) {
      isBaseDay = true;
      baseMatchReason = `Nằm trong danh sách ngày tốt căn bản (${task.baseDays.length} ngày)`;
    }
  }

  const baseScore = isBaseDay ? 5 : 0;
  if (isBaseDay) {
    breakdown.push({
      category: 'base',
      label: 'Ngày tốt căn bản',
      detail: baseMatchReason,
      delta: 5,
    });
    if (specialBonus > 0) {
      breakdown.push({
        category: 'special',
        label: 'Ưu tiên Tứ Trụ',
        detail: `${dayCanChi.full} tốt hơn các ngày Tứ Trụ khác`,
        delta: specialBonus,
      });
    }
  }

  // Check Forbidden Can Chi days
  if (task.forbiddenDays?.includes(dayCanChi.full)) {
    forbiddenReasons.push(`Ngày ${dayCanChi.full} là ngày Đại Kỵ của ${task.shortName}`);
  }

  // 2. Nhị Thập Bát Tú (Chương 1, mục 4a)
  const mansion = getMansionForDay(day.jdn);
  let mansionEffectiveCategory = mansion.category;
  let mansionScore = 0;
  let mansionNote = '';

  // Special Exception from Chương 1: Sao Đê at ngày Thìn is Đăng Viên -> cực kỳ tốt!
  const isDeDangVien = mansion.name === 'Đê' && dayCanChi.chi === 'Thìn';
  if (isDeDangVien) {
    mansionEffectiveCategory = 'kiet';
    mansionScore = 1;
    mansionNote = 'Sao Đê gặp ngày Thìn là Đăng Viên — hóa Hung thành Kiết (+1)';
  } else if (task.forbiddenMansions?.includes(mansion.name)) {
    // Vụ 20: 8 Đại Kỵ Tú for An Sàng
    forbiddenReasons.push(`Phạm Sao ${mansion.name} — 1 trong 8 Tinh Tú Đại Kỵ lót giường`);
    mansionScore = mansion.category === 'hung' ? -2 : -1;
    mansionNote = `Sao ${mansion.name} (${mansion.fullName}) — Đại Kỵ Lót Giường`;
  } else {
    const taskMatchesNen = mansion.nen.includes(task.domainTag);
    const taskMatchesKy = mansion.ky.includes(task.domainTag);

    if (mansion.category === 'kiet') {
      mansionScore = 1 + (taskMatchesNen ? 1 : 0);
      mansionNote = taskMatchesNen
        ? `Kiết Tú (+1) và có ghi nên làm việc này (+1)`
        : `Kiết Tú (+1), không nêu riêng vụ này`;
    } else if (mansion.category === 'hung') {
      mansionScore = -1 - (taskMatchesKy ? 1 : 0);
      mansionNote = taskMatchesKy
        ? `Hung Tú (-1) và có ghi kỵ việc này (-1)`
        : `Hung Tú (-1), không nêu kỵ riêng vụ này`;
    } else {
      if (taskMatchesNen) {
        mansionScore = 1;
        mansionNote = `Bình Tú (0) nhưng hợp với việc này (+1)`;
      } else if (taskMatchesKy) {
        mansionScore = -1;
        mansionNote = `Bình Tú (0) nhưng kỵ việc này (-1)`;
      } else {
        mansionScore = 0;
        mansionNote = `Bình Tú — không cộng không trừ`;
      }
    }
  }

  breakdown.push({
    category: 'mansion',
    label: `Sao ${mansion.name} (${mansion.fullName})`,
    detail: mansionNote,
    delta: mansionScore,
  });

  // 3. Thập Nhị Trực (Chương 1, mục 4b)
  let trucScore = 0;
  let trucStatus: 'hap' | 'ky' | 'binh' = 'binh';
  const effectiveGoodTrucs =
    task.id === 20 && !options.giaThuMode
      ? (['Khai', 'Nguy'] as const)
      : task.goodTrucs;
  const effectiveBadTrucs =
    task.id === 20 && options.giaThuMode
      ? (['Kiến', 'Phá', 'Bình', 'Thâu', 'Bế'] as const)
      : task.badTrucs;

  if (effectiveGoodTrucs.includes(truc as never)) {
    trucScore = 1;
    trucStatus = 'hap';
  } else if (effectiveBadTrucs.includes(truc as never)) {
    trucScore = -1;
    trucStatus = 'ky';
    if (task.id === 20 && options.giaThuMode && truc === 'Phá') {
      forbiddenReasons.push('Giá Thú An Sàng tuyệt đối kỵ ngày có Trực Phá');
    }
  }

  breakdown.push({
    category: 'truc',
    label: `Trực ${truc}`,
    detail:
      trucStatus === 'hap'
        ? `Trực hạp với ${task.shortName}`
        : trucStatus === 'ky'
        ? `Trực kỵ với ${task.shortName}`
        : 'Trực trung tính với vụ việc này',
    delta: trucScore,
  });

  // 4. Thần Sát theo Tiết Khí (Chương 1, mục 4c)
  const spiritSet = getSpiritsForDay(dayCanChi, tietKhi, lunar.day, isBeforeSeasonalStart);
  const allSpirits = Array.from(spiritSet);
  const matchedGoodSpirits = task.goodSpirits.filter((s) => spiritSet.has(s));
  const matchedBadSpirits = task.badSpirits.filter((s) => spiritSet.has(s));

  matchedGoodSpirits.forEach((s) => {
    breakdown.push({
      category: 'spirit',
      label: `Kiết Thần: ${s}`,
      detail: `Thần cát hạp vụ ${task.shortName}`,
      delta: 1,
    });
  });

  matchedBadSpirits.forEach((s) => {
    breakdown.push({
      category: 'spirit',
      label: `Hung Sát: ${s}`,
      detail: `Hung sát kỵ vụ ${task.shortName}`,
      delta: -1,
    });
  });

  const spiritsScore = matchedGoodSpirits.length - matchedBadSpirits.length;

  // Điểm TẠM CHỌN (chưa xét tuổi)
  const tempScore = baseScore + specialBonus + mansionScore + trucScore + spiritsScore;

  // 5. So đối Tuổi Gia Chủ (Chương 1, mục 6)
  let ageComparison: AgeComparisonDetail | null = null;
  if (options.birthYear !== null) {
    ageComparison = compareAgeWithCanChi(options.birthYear, dayCanChi);
    if (ageComparison.canRelation.score !== 0) {
      breakdown.push({
        category: 'age',
        label: ageComparison.canRelation.label,
        detail: ageComparison.canRelation.detail,
        delta: ageComparison.canRelation.score,
      });
    }
    if (ageComparison.chiRelation.score !== 0) {
      breakdown.push({
        category: 'age',
        label: ageComparison.chiRelation.label,
        detail: ageComparison.chiRelation.detail,
        delta: ageComparison.chiRelation.score,
      });
    }
    if (ageComparison.napAmRelation.score !== 0) {
      breakdown.push({
        category: 'age',
        label: ageComparison.napAmRelation.label,
        detail: ageComparison.napAmRelation.detail,
        delta: ageComparison.napAmRelation.score,
      });
    }
  }

  // Optional Vụ 20 Giá Thú An Sàng Dụng Thần analysis
  let giaThuAnSang: GiaThuAnSangAnalysis | undefined;
  if (
    task.id === 20 &&
    options.giaThuMode &&
    options.birthYear !== null &&
    options.wifeBirthYear
  ) {
    giaThuAnSang = evaluateGiaThuAnSang(dayCanChi, options.birthYear, options.wifeBirthYear);
  }

  const finalScore = tempScore + (ageComparison ? ageComparison.netDelta : 0);
  const isForbidden = forbiddenReasons.length > 0;

  let verdict: EvaluatedDay['verdict'];
  if (isForbidden) {
    verdict = 'Đại Kỵ';
  } else if (!isBaseDay) {
    verdict = finalScore >= 3 ? 'Trung Bình' : 'Không Nên';
  } else if (finalScore >= 9) {
    verdict = 'Thượng Cát';
  } else if (finalScore >= 7) {
    verdict = 'Tốt';
  } else if (finalScore >= 5) {
    verdict = 'Khá';
  } else if (finalScore >= 3) {
    verdict = 'Trung Bình';
  } else {
    verdict = 'Không Nên';
  }

  return {
    day,
    task,
    isBaseDay,
    baseMatchReason,
    isForbidden,
    forbiddenReasons,
    mansion,
    mansionEffectiveCategory,
    mansionScore,
    mansionNote,
    trucScore,
    trucStatus,
    allSpirits,
    matchedGoodSpirits,
    matchedBadSpirits,
    spiritsScore,
    baseScore,
    tempScore,
    ageComparison,
    finalScore,
    giaThuAnSang,
    breakdown,
    verdict,
  };
}

export function evaluateDateRange(
  startIso: string,
  endIso: string,
  task: TaskDefinition,
  options: EvaluateOptions
): EvaluatedDay[] {
  const s = parseIsoDate(startIso);
  const e = parseIsoDate(endIso);
  const startJdn = jdFromDate(s.day, s.month, s.year);
  const endJdn = jdFromDate(e.day, e.month, e.year);

  if (endJdn < startJdn) return [];
  // Cap at 366 days for instant responsiveness
  const cappedEnd = Math.min(endJdn, startJdn + 365);

  const results: EvaluatedDay[] = [];
  for (let j = startJdn; j <= cappedEnd; j++) {
    const d = jdToDate(j);
    const fullDay = getFullDayInfo(d.year, d.month, d.day);
    results.push(evaluateDayForTask(fullDay, task, options));
  }
  return results;
}
