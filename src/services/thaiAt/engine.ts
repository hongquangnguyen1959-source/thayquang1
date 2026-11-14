import { Solar } from 'lunar-javascript';
import {
  ThaiAtChart,
  ThaiAtHanPeriod,
  ThaiAtHexagramInfo,
  ThaiAtInput,
  ThaiAtNguVanLucKhi,
  ThaiAtPalaceInfo,
  ThaiAtPhiLocMa,
  ThaiAtPillarInfo,
  ThaiAtStar,
  ThaiAtToanAnalysis,
} from './types';
import {
  AM_CUNG_NUMS,
  BAT_MON,
  BRANCHES_12,
  CAN_LOC_MA_START,
  CAN_NAP_GIAP_SCORES,
  CHI_NAP_GIAP_SCORES,
  CHI_PALACES_12,
  CHI_TO_PALACE,
  CUU_TINH_TRUC_PHU,
  DUONG_CUNG_NUMS,
  ELEMENT_SCORES,
  FOUR_CORNER_GROUPS,
  HEXAGRAMS_64,
  LUC_HOP_CHI,
  NAP_AM_30_PAIRS,
  NGOAI_CUNG_TRO_KHACH,
  NGUYEN_NAMES,
  NGU_HOA_HAN_START,
  NOI_CUNG_TRO_CHU,
  PALACES_RING_CLOCKWISE,
  PALACE_TO_BIET_SO,
  PALACE_TO_CHI,
  SIXTY_JIAZI,
  STAR_NAMES,
  STEMS_10,
  THAI_AT_16_PALACES,
  THAI_AT_TO_16_PALACES,
  getPhiPhuPalace,
} from './constants';

const CAN_MAP: Record<string, string> = {
  '甲': 'Giáp', '乙': 'Ất', '丙': 'Bính', '丁': 'Đinh', '戊': 'Mậu',
  '己': 'Kỷ', '庚': 'Canh', '辛': 'Tân', '壬': 'Nhâm', '癸': 'Quý',
};

const CHI_MAP: Record<string, string> = {
  '子': 'Tý', '丑': 'Sửu', '寅': 'Dần', '卯': 'Mão', '辰': 'Thìn', '巳': 'Tỵ',
  '午': 'Ngọ', '未': 'Mùi', '申': 'Thân', '酉': 'Dậu', '戌': 'Tuất', '亥': 'Hợi',
};

const translateCan = (c: string): string => CAN_MAP[c] || c;
const translateChi = (c: string): string => CHI_MAP[c] || c;
const translateGanZhi = (gz: string): string => {
  if (!gz) return '';
  const chars = gz.trim().split('');
  if (chars.length >= 2) {
    return `${translateCan(chars[0])} ${translateChi(chars[1])}`;
  }
  return gz;
};

const toUtcMs = (y: number, m: number, d: number): number => Date.UTC(y, m - 1, d);
const DAY_MS = 86400000;

const STEM_ELEMENTS: Record<string, 'Kim' | 'Mộc' | 'Thủy' | 'Hỏa' | 'Thổ'> = {
  'Giáp': 'Mộc', 'Ất': 'Mộc',
  'Bính': 'Hỏa', 'Đinh': 'Hỏa',
  'Mậu': 'Thổ', 'Kỷ': 'Thổ',
  'Canh': 'Kim', 'Tân': 'Kim',
  'Nhâm': 'Thủy', 'Quý': 'Thủy',
};

const CHI_ELEMENTS: Record<string, 'Kim' | 'Mộc' | 'Thủy' | 'Hỏa' | 'Thổ'> = {
  'Hợi': 'Thủy', 'Tý': 'Thủy',
  'Dần': 'Mộc', 'Mão': 'Mộc',
  'Tỵ': 'Hỏa', 'Ngọ': 'Hỏa',
  'Thân': 'Kim', 'Dậu': 'Kim',
  'Sửu': 'Thổ', 'Thìn': 'Thổ', 'Mùi': 'Thổ', 'Tuất': 'Thổ',
};

const GENERATES: Record<string, string> = {
  'Mộc': 'Hỏa', 'Hỏa': 'Thổ', 'Thổ': 'Kim', 'Kim': 'Thủy', 'Thủy': 'Mộc',
};

const CONTROLS: Record<string, string> = {
  'Mộc': 'Thổ', 'Thổ': 'Thủy', 'Thủy': 'Hỏa', 'Hỏa': 'Kim', 'Kim': 'Mộc',
};

export class ThaiAtEngine {
  /**
   * Di chuyển theo vòng 16 cung Thái Ất
   */
  static movePalace(startCungId: string, steps: number, isClockwise: boolean = true): string {
    const idx = PALACES_RING_CLOCKWISE.indexOf(startCungId);
    if (idx === -1) return startCungId;
    const dir = isClockwise ? 1 : -1;
    const newIdx = ((idx + steps * dir) % 16 + 16) % 16;
    return PALACES_RING_CLOCKWISE[newIdx];
  }

  /**
   * Di chuyển theo vòng 12 Địa Chi
   */
  static moveChiPalace(startCungId: string, steps: number, isClockwise: boolean = true): string {
    const idx = CHI_PALACES_12.indexOf(startCungId);
    if (idx === -1) return startCungId;
    const dir = isClockwise ? 1 : -1;
    const newIdx = ((idx + steps * dir) % 12 + 12) % 12;
    return CHI_PALACES_12[newIdx];
  }

  /**
   * Cung đối diện trên vòng 16 cung (cách 8 bước)
   */
  static getOppositePalace(cungId: string): string {
    return this.movePalace(cungId, 8, true);
  }

  /**
   * Khoảng cách thuận chiều kim đồng hồ trên vòng 16 cung (0..15)
   */
  static getClockwiseSteps16(fromCungId: string, toCungId: string): number {
    const fromIdx = PALACES_RING_CLOCKWISE.indexOf(fromCungId);
    const toIdx = PALACES_RING_CLOCKWISE.indexOf(toCungId);
    if (fromIdx === -1 || toIdx === -1) return 0;
    return (toIdx - fromIdx + 16) % 16;
  }

  /**
   * 1. Tuế Kể (Năm) - Thái Ất Thần Kinh trang 50-55
   */
  static calcTueKe(lunarYear: number) {
    const tichTue = 10155916 + (lunarYear - 1999);
    const kyDu = ((tichTue - 1) % 360 + 360) % 360 + 1;
    const nguyen = Math.floor((kyDu - 1) / 72) + 1; // 1..5
    const cuc = ((kyDu - 1) % 72) + 1; // 1..72
    const tichTrungCo = lunarYear + 12607;
    return { tichTue, kyDu, nguyen, cuc, tichTrungCo };
  }

  /**
   * 2. Nguyệt Kể (Tháng) - Thái Ất Thần Kinh trang 67
   * Lấy Kỷ Dư của NĂM TRƯỚC * 12 + 2 + Tháng hiện tại
   */
  static calcNguyetKe(tueKeKyDu: number, lunarMonth: number) {
    const prevYearKyDu = ((tueKeKyDu - 2) % 360 + 360) % 360 + 1;
    const tichThang = prevYearKyDu * 12 + 2 + Math.abs(lunarMonth);
    const nguyetKyDu = ((tichThang - 1) % 360 + 360) % 360 + 1;
    const nguyenThang = Math.floor((nguyetKyDu - 1) / 72) + 1;
    const cucThang = ((nguyetKyDu - 1) % 72) + 1;
    return { tichThang, nguyetKyDu, nguyenThang, cucThang };
  }

  /**
   * Tìm ngày Tiết Đông Chí (tháng 12 DL) hoặc Hạ Chí (tháng 6 DL) chuẩn theo lunar-javascript
   */
  static findSolsticeSolar(year: number, type: 'dong_chi' | 'ha_chi'): { year: number; month: number; day: number; utc: number } {
    const targetJieQi = type === 'dong_chi' ? '冬至' : '夏至';
    const month = type === 'dong_chi' ? 12 : 6;
    for (let d = 19; d <= 24; d++) {
      const s = Solar.fromYmd(year, month, d);
      if (s.getLunar().getJieQi() === targetJieQi) {
        return { year, month, day: d, utc: toUtcMs(year, month, d) };
      }
    }
    const fallbackDay = type === 'dong_chi' ? 21 : 21;
    return { year, month, day: fallbackDay, utc: toUtcMs(year, month, fallbackDay) };
  }

  /**
   * Tìm ngày Giáp Tý (hoặc Giáp Tý / Giáp Ngọ) đầu tiên trên hoặc sau ngày Tiết khí
   */
  static findFirstStemBranchOnOrAfter(
    solsticeUtc: number,
    targets: string[],
  ): { solar: Solar; utc: number; ganZhiVi: string } {
    for (let offset = 0; offset < 60; offset++) {
      const dt = new Date(solsticeUtc + offset * DAY_MS);
      const s = Solar.fromYmd(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
      const gz = s.getLunar().getDayInGanZhi();
      if (targets.includes(gz)) {
        return {
          solar: s,
          utc: solsticeUtc + offset * DAY_MS,
          ganZhiVi: translateGanZhi(gz),
        };
      }
    }
    const dt = new Date(solsticeUtc);
    const s = Solar.fromYmd(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
    return { solar: s, utc: solsticeUtc, ganZhiVi: translateGanZhi(s.getLunar().getDayInGanZhi()) };
  }

  /**
   * 3. Nhật Kể Nhân Mệnh (trang 212-214 - Luôn dùng Khối Dương)
   * & 4. Thời Kế (trang 68-69 - Khối Dương sau Đông Chí, Khối Âm sau Hạ Chí)
   */
  static calcNhatKeVaThoiKe(solarYear: number, solarMonth: number, solarDay: number, timeChi: string) {
    const birthUtc = toUtcMs(solarYear, solarMonth, solarDay);

    // Nhật Kể: quét Đông Chí của các năm solarYear, solarYear-1, solarYear-2 để chọn ngày Giáp Tý gần nhất <= ngày sinh
    const dongChis = [
      this.findSolsticeSolar(solarYear, 'dong_chi'),
      this.findSolsticeSolar(solarYear - 1, 'dong_chi'),
      this.findSolsticeSolar(solarYear - 2, 'dong_chi'),
    ];
    let bestGiapTy: { solar: Solar; utc: number; ganZhiVi: string } | null = null;
    for (const dc of dongChis) {
      const gt = this.findFirstStemBranchOnOrAfter(dc.utc, ['甲子']);
      if (gt.utc <= birthUtc) {
        if (!bestGiapTy || gt.utc > bestGiapTy.utc) {
          bestGiapTy = gt;
        }
      }
    }
    if (!bestGiapTy) {
      bestGiapTy = this.findFirstStemBranchOnOrAfter(dongChis[2].utc, ['甲子']);
    }

    const nhatKeKyDu = Math.floor((birthUtc - bestGiapTy.utc) / DAY_MS) + 1;
    const nguyenNgay = Math.floor((((nhatKeKyDu - 1) % 360) + 360) % 360 / 72) + 1;
    const cucNgay = ((nhatKeKyDu - 1) % 72) + 1;
    const ngaySoGiapTySauDongChi = `${bestGiapTy.solar.getDay()}/${bestGiapTy.solar.getMonth()}/${bestGiapTy.solar.getYear()} (${bestGiapTy.ganZhiVi})`;

    // Thời Kế: xét Đông Chí và Hạ Chí gần nhất <= birthUtc
    const allSolstices = [
      { ...this.findSolsticeSolar(solarYear, 'dong_chi'), isYang: true },
      { ...this.findSolsticeSolar(solarYear, 'ha_chi'), isYang: false },
      { ...this.findSolsticeSolar(solarYear - 1, 'dong_chi'), isYang: true },
      { ...this.findSolsticeSolar(solarYear - 1, 'ha_chi'), isYang: false },
      { ...this.findSolsticeSolar(solarYear - 2, 'dong_chi'), isYang: true },
    ]
      .filter((s) => s.utc <= birthUtc)
      .sort((a, b) => b.utc - a.utc);

    const activeSolstice = allSolstices[0] || { ...this.findSolsticeSolar(solarYear - 1, 'dong_chi'), isYang: true };
    const isYangTime = activeSolstice.isYang;

    let timeRef = this.findFirstStemBranchOnOrAfter(activeSolstice.utc, ['甲子', '甲午']);
    if (timeRef.utc > birthUtc) {
      const prevSol = allSolstices[1] || this.findSolsticeSolar(solarYear - 1, isYangTime ? 'ha_chi' : 'dong_chi');
      timeRef = this.findFirstStemBranchOnOrAfter(prevSol.utc, ['甲子', '甲午']);
    }

    const daysFromTimeRef = Math.floor((birthUtc - timeRef.utc) / DAY_MS) + 1;
    const hourOrder = Math.max(1, BRANCHES_12.indexOf(timeChi) + 1); // 1..12 (Tý=1..Hợi=12)
    const tichGio = (daysFromTimeRef - 1) * 12 + hourOrder;
    const cucGio = ((tichGio - 1) % 72 + 72) % 72 + 1;

    return {
      nhatKeKyDu,
      nguyenNgay,
      cucNgay,
      ngaySoGiapTySauDongChi,
      isYangTime,
      tichGio,
      cucGio,
    };
  }

  /**
   * An Thái Ất (chu kỳ 24, mỗi cung 3)
   */
  static anThaiAt(kyOrCuc: number, isYang: boolean): string {
    const rem24 = ((kyOrCuc - 1) % 24 + 24) % 24 + 1;
    const idx = Math.floor((rem24 - 1) / 3); // 0..7
    const seq = isYang ? [1, 2, 3, 4, 6, 7, 8, 9] : [9, 8, 7, 6, 4, 3, 2, 1];
    const palaceNum = seq[idx];
    return THAI_AT_TO_16_PALACES[palaceNum];
  }

  /**
   * An Thần Kể (Kể Thần) - trang 70-71 (12 Địa Chi đi nghịch trên vòng 16 cung)
   */
  static anThanKe(ky: number, isYang: boolean): string {
    const rem12 = ((ky - 1) % 12 + 12) % 12; // 0..11
    const yangRing = ['t4', 't2', 't1', 't16', 't14', 't13', 't12', 't10', 't9', 't8', 't6', 't5'];
    const yinRing = ['t12', 't10', 't9', 't8', 't6', 't5', 't4', 't2', 't1', 't16', 't14', 't13'];
    return isYang ? yangRing[rem12] : yinRing[rem12];
  }

  /**
   * An Văn Xương (Thiên Mục) - trang 71-72 (vòng 18 bước, lưu 2 ở Càn/Khôn hoặc Tốn/Cấn)
   */
  static anVanXuong(ky: number, isYang: boolean): string {
    const rem18 = ((ky - 1) % 18 + 18) % 18; // 0..17
    const yangRing = [
      't12', 't13', 't14', 't15', 't15', 't16', 't1', 't2', 't3',
      't4', 't5', 't6', 't7', 't8', 't9', 't10', 't11', 't11',
    ];
    const yinRing = [
      't4', 't5', 't6', 't7', 't7', 't8', 't9', 't10', 't11',
      't12', 't13', 't14', 't15', 't16', 't1', 't2', 't3', 't3',
    ];
    return isYang ? yangRing[rem18] : yinRing[rem18];
  }

  /**
   * An Thủy Kích (Khách Mục) - trang 72-73
   * Đếm từ Thần Kể thuận tới Văn Xương được bao nhiêu cung, từ Cấn (Dương) / Khôn (Âm) đếm thuận bấy nhiêu cung
   */
  static anThuyKich(thanKeCung: string, vanXuongCung: string, isYang: boolean): string {
    const stepsInclusive = this.getClockwiseSteps16(thanKeCung, vanXuongCung) + 1;
    const baseCung = isYang ? 't3' : 't11'; // Cấn (Dương) / Khôn (Âm)
    return this.movePalace(baseCung, stepsInclusive - 1, true);
  }

  /**
   * An Kể Định - trang 80, 244
   * Đếm từ Thần Hợp thuận tới Văn Xương bao nhiêu bước, từ Thái Tuế tiến bấy nhiêu bước
   */
  static anKeDinh(thanHopCung: string, vanXuongCung: string, thaiTueCung: string): string {
    const dist = this.getClockwiseSteps16(thanHopCung, vanXuongCung);
    return this.movePalace(thaiTueCung, dist, true);
  }

  /**
   * Tính Toán (Chủ Toán / Khách Toán / Định Toán) - trang 73-74
   */
  static calcToan(startCung: string, thaiAtCung: string): number {
    if (startCung === thaiAtCung) {
      return PALACE_TO_BIET_SO[startCung] || 1;
    }
    const startIdx = PALACES_RING_CLOCKWISE.indexOf(startCung);
    const taIdx = PALACES_RING_CLOCKWISE.indexOf(thaiAtCung);
    if (startIdx === -1 || taIdx === -1) return 1;

    let sum = 0;
    let idx = startIdx;
    while (idx !== taIdx) {
      const pId = PALACES_RING_CLOCKWISE[idx];
      sum += PALACE_TO_BIET_SO[pId] || 0;
      idx = (idx + 1) % 16;
    }
    return sum > 0 ? sum : 1;
  }

  /**
   * Tính cung Đại Tướng và Tham Tướng từ Toán số
   */
  static getDaiThamFromToan(toan: number): { daiNum: number; daiCung: string; thamNum: number; thamCung: string } {
    const unit = toan % 10;
    // Trang 74: Nếu số toán là 10, 20, 30, 40 thì lấy 1, 2, 3, 4 để an Đại Tướng; nếu 5, 15, 25, 35 thì lấy 5 (Trung cung)
    const baseNum = unit === 0 ? (Math.floor(toan / 10) % 10 || 5) : unit;
    const daiNum = baseNum === 0 || baseNum === 5 ? 5 : baseNum;
    const thamRaw = (daiNum * 3) % 10;
    const thamNum = thamRaw === 0 || thamRaw === 5 ? 5 : thamRaw;
    return {
      daiNum,
      daiCung: THAI_AT_TO_16_PALACES[daiNum] || 'trung',
      thamNum,
      thamCung: THAI_AT_TO_16_PALACES[thamNum] || 'trung',
    };
  }

  static describeToanNature(toan: number): { nature: string; isHoa: boolean; tamTai: string[]; nguAm: string } {
    const tamTai: string[] = [];
    const khuyetTags: string[] = [];
    let baseNature = '';
    let isHoa = false;

    const tens = Math.floor(toan / 10);
    const units = toan % 10;

    // Tam Tài của Toán (Trang 132-138 & 244):
    // - Vô Thiên (Không Trời): Toán từ 1..9 (chưa có hàng chục >= 10)
    // - Vô Địa (Không Đất): Hàng đơn vị từ 1..4 (1..4, 11..14, 21..24, 31..34 - chưa tới số 5)
    // - Vô Nhân (Không Người): Toán 10, 20, 30, 40 (hàng đơn vị bằng 0, chưa qua số 1)
    if (toan < 10) {
      khuyetTags.push('Vô Thiên');
      tamTai.push(`Toán ${toan} (từ 1 đến 9): Vô Thiên (Không Trời - thiếu thiên thời trợ lực).`);
    }
    if (units >= 1 && units <= 4) {
      khuyetTags.push('Vô Địa');
      tamTai.push(`Toán ${toan} (lẻ đơn vị 1..4 chưa tới 5): Vô Địa (Không Đất - nền tảng địa lợi chưa vững).`);
    }
    if (toan >= 10 && units === 0) {
      khuyetTags.push('Vô Nhân');
      tamTai.push(`Toán ${toan} (chẵn chục 10, 20, 30, 40): Vô Nhân (Không Người - thiếu nhân hòa trợ lực).`);
    }

    if (toan < 10) {
      baseNature = toan % 2 === 1 ? 'Dương Đơn' : 'Âm Đơn';
    } else if (units === 0) {
      baseNature = tens % 2 === 1 ? 'Dương Chẵn Chục' : 'Âm Chẵn Chục';
    } else if (tens % 2 === 1 && units % 2 === 1) {
      baseNature = 'Thuần Dương';
      tamTai.push(`Toán ${toan} Thuần Dương (Trùng Dương): khí cương mạnh, nên lấy nhu hòa chế ngự.`);
    } else if (tens % 2 === 0 && units % 2 === 0) {
      baseNature = 'Dương Tạp';
      isHoa = true;
    } else {
      baseNature = 'Âm Dương Hòa';
      isHoa = true;
    }

    const nature = khuyetTags.length > 0 ? `${baseNature} (${khuyetTags.join(', ')})` : `${baseNature} (Tam Tài Đủ)`;

    // Ngũ Âm của Toán (Trang 108, 204-206): 1,2 Cung (Thổ); 3,4 Chủy (Hỏa); 5,6 Vũ (Thủy); 7,8 Thương (Kim); 9,0 Giốc (Mộc)
    const nguAmByUnit: Record<number, string> = {
      1: 'Cung (Thổ)',
      2: 'Cung (Thổ)',
      3: 'Chủy (Hỏa)',
      4: 'Chủy (Hỏa)',
      5: 'Vũ (Thủy)',
      6: 'Vũ (Thủy)',
      7: 'Thương (Kim)',
      8: 'Thương (Kim)',
      9: 'Giốc (Mộc)',
      0: 'Giốc (Mộc)',
    };
    return { nature, isHoa, tamTai, nguAm: nguAmByUnit[units] || 'Cung (Thổ)' };
  }

  static analyzeToan(
    chuToan: number,
    khachToan: number,
    dinhToan: number,
    thaiAtCung: string,
    vanXuongCung: string,
    khachMucCung: string,
    keDinhCung: string,
  ): ThaiAtToanAnalysis {
    const chuDesc = this.describeToanNature(chuToan);
    const khachDesc = this.describeToanNature(khachToan);
    const dinhDesc = this.describeToanNature(dinhToan);

    const warnings = [...chuDesc.tamTai, ...khachDesc.tamTai];
    if (vanXuongCung === thaiAtCung) {
      warnings.push('Văn Xương đồng cung Thái Ất (Yểm / Tù Chủ): lực Chủ Toán bị kiềm tỏa tại chỗ.');
    }
    if (khachMucCung === thaiAtCung) {
      const bietSo = PALACE_TO_BIET_SO[thaiAtCung] || 0;
      warnings.push(`Thủy Kích đồng cung Thái Ất (Yểm / Tù Khách): Khách Toán cơ sở là ${khachToan} (một số bảng Lập Thành cộng 10 thành ${bietSo + 10}, cùng hàng đơn vị ${bietSo}).`);
    }
    if (keDinhCung === thaiAtCung) {
      warnings.push('Kể Định đồng cung Thái Ất: định số quy tụ trực tiếp về gốc Thái Ất.');
    }

    const chuBiKhac = !chuDesc.isHoa && khachDesc.isHoa;
    const khachBiKhac = chuDesc.isHoa && !khachDesc.isHoa;
    let winnerSummary = '';
    if (chuToan > khachToan && chuDesc.isHoa) {
      winnerSummary = 'Chủ thắng Khách: Chủ Toán đắc Hòa và số lớn hơn, nội lực vững vàng, nên giữ thế chủ động thủ chính.';
    } else if (khachBiKhac) {
      winnerSummary = 'Chủ đắc Hòa, Khách bất hòa: Người biết giữ chính đạo và kỷ cương sẽ thắng thế dài lâu.';
    } else if (chuBiKhac || khachToan > chuToan) {
      winnerSummary = 'Khách vượng hơn Chủ: Hoàn cảnh bên ngoài biến động mạnh, cần mềm dẻo thích nghi và tránh đối đầu trực diện.';
    } else if (chuToan === khachToan) {
      winnerSummary = 'Chủ Khách ngang tài ngang sức: Cục diện cân bằng, thành bại quyết định bởi thời điểm và nhân hòa.';
    } else {
      winnerSummary = 'Chủ Khách đều có khuyết điểm (Bất Hòa): Cần tu dưỡng nội công, chờ thời vận chuyển dịch rồi hãy mưu đại sự.';
    }

    return {
      chuToan,
      khachToan,
      dinhToan,
      chuNature: chuDesc.nature,
      khachNature: khachDesc.nature,
      dinhNature: dinhDesc.nature,
      chuHoa: chuDesc.isHoa,
      khachHoa: khachDesc.isHoa,
      tamTaiWarnings: warnings,
      nguAmChu: chuDesc.nguAm,
      nguAmKhach: khachDesc.nguAm,
      winnerSummary,
    };
  }

  /**
   * An Bộ Tứ Thần (Tứ Thần, Trực Phù, Địa Ất, Thiên Ất) - chu kỳ 36 (3 bước/cung)
   */
  static anTuThanBo(ky: number): { tuThan: string; trucPhuTuThan: string; diaAt: string; thienAt: string } {
    const ring12 = ['t15', 't9', 't3', 't5', 'trung', 't13', 't11', 't1', 't7', 't8', 't12', 't4'];
    const rem36 = ((ky - 1) % 36 + 36) % 36;
    const slot = Math.floor(rem36 / 3); // 0..11
    return {
      tuThan: ring12[slot],
      trucPhuTuThan: ring12[(slot + 4) % 12],
      diaAt: ring12[(slot + 8) % 12],
      thienAt: ring12[(slot + 5) % 12],
    };
  }

  /**
   * An Thần Cơ (3 ngày/1 cung, khởi Ngọ đi thuận), Dân Cơ (1 ngày/1 cung, khởi Tuất đi thuận),
   * Quân Cơ (30 ngày/1 cung, khởi Ngọ đi thuận), Ngũ Phúc, Đại Du, Tiểu Du
   */
  static anDuTinhVaCo(ky: number, tichTrungCo: number) {
    const ringChiFromNgo = ['t9', 't10', 't12', 't13', 't14', 't16', 't1', 't2', 't4', 't5', 't6', 't8'];
    const ringChiFromTuat = ['t14', 't16', 't1', 't2', 't4', 't5', 't6', 't8', 't9', 't10', 't12', 't13'];

    const rem36 = ((ky - 1) % 36 + 36) % 36;
    const thanCoCung = ringChiFromNgo[Math.floor(rem36 / 3)];
    const danCoCung = ringChiFromTuat[((ky - 1) % 12 + 12) % 12];
    const quanCoCung = ringChiFromNgo[Math.floor((((ky - 1) % 360 + 360) % 360) / 30)];

    // Ngũ Phúc (Trang 75-76, chu kỳ 225, 45/cung): 1 Kiền ('t15') -> 2 Cấn ('t3') -> 3 Tốn ('t7') -> 4 Khôn ('t11') -> 5 Giữa ('trung')
    const nguPhucSeq = ['t15', 't3', 't7', 't11', 'trung'];
    const rem225 = ((tichTrungCo - 1) % 225 + 225) % 225;
    const nguPhucCung = nguPhucSeq[Math.floor(rem225 / 45)];

    // Đại Du (Trang 100 & 103, chu kỳ 288, 36/cung qua 8 cung chính khởi từ Khôn 7 -> Khảm 8 -> Tốn 9 -> Kiền 1 -> Ly 2 -> Cấn 3 -> Chấn 4 -> Đoài 6)
    const chinhRing = ['t11', 't1', 't7', 't15', 't9', 't3', 't5', 't13'];
    const rem288 = ((tichTrungCo - 1) % 288 + 288) % 288;
    const daiDuCung = chinhRing[Math.floor(rem288 / 36)];

    // Tiểu Du (chu kỳ 24, 3/cung qua 8 chính cung từ Tốn thuận)
    const tieuDuRing = ['t7', 't9', 't11', 't13', 't15', 't1', 't3', 't5'];
    const rem24 = ((ky - 1) % 24 + 24) % 24;
    const tieuDuCung = tieuDuRing[Math.floor(rem24 / 3)];

    return {
      thanCoCung,
      danCoCung,
      quanCoCung,
      nguPhucCung,
      daiDuCung,
      tieuDuCung,
    };
  }

  /**
   * An Bát Môn Trực Sử (trang 92-96)
   */
  static anBatMon(tichTue: number): { trucSuMon: string; batMonMap: Record<string, string> } {
    const rem240 = ((tichTue - 1) % 240 + 240) % 240;
    const cuaIdx = Math.floor(rem240 / 30); // 0..7
    const trucSuMon = BAT_MON[cuaIdx] || 'Khai';
    const cungCua = ['t15', 't1', 't3', 't5', 't7', 't9', 't11', 't13'];
    const batMonMap: Record<string, string> = {};
    for (let i = 0; i < 8; i++) {
      batMonMap[cungCua[i]] = BAT_MON[(cuaIdx + i) % 8];
    }
    return { trucSuMon, batMonMap };
  }

  /**
   * An Cửu Tinh Trực Phù (Phép Tôn - trang 81-85)
   */
  static calcCuuTinhTrucPhu(nhatKeKyDu: number, dayCan: string): { star: string; palaceId: string; lucNghi: string }[] {
    const shift = Math.floor((((nhatKeKyDu - 1) % 90 + 90) % 90) / 10); // 0..8
    const canOffset = Math.max(0, STEMS_10.indexOf(dayCan));
    return CUU_TINH_TRUC_PHU.map((item, idx) => {
      const targetIdx = (idx + shift + canOffset) % CUU_TINH_TRUC_PHU.length;
      return {
        star: item.star,
        palaceId: CUU_TINH_TRUC_PHU[targetIdx].palaceId,
        lucNghi: item.lucNghi,
      };
    });
  }

  /**
   * Lấy thông tin Trụ & Điểm Nạp Giáp + Nạp Âm (trang 209-211)
   */
  static buildPillarInfo(label: string, rawGanZhi: string): ThaiAtPillarInfo {
    const gz = translateGanZhi(rawGanZhi);
    const [can, chi] = gz.split(' ');
    const jiaziIdx = SIXTY_JIAZI.indexOf(gz);
    const napAmPair = jiaziIdx >= 0 ? NAP_AM_30_PAIRS[Math.floor(jiaziIdx / 2)] : { name: 'Hải Trung Kim', element: 'Kim' as const };
    const canScore = CAN_NAP_GIAP_SCORES[can] || 11;
    const chiScore = CHI_NAP_GIAP_SCORES[chi] || 11;
    const napAmScore = ELEMENT_SCORES[napAmPair.element] || 11;
    return {
      label,
      can,
      chi,
      ganZhi: gz,
      napAm: napAmPair.name,
      napAmElement: napAmPair.element,
      canScore,
      chiScore,
      napAmScore,
      totalScore: canScore + chiScore + napAmScore,
    };
  }

  /**
   * Tính Quẻ Dựng Nghiệp, Quẻ Lưu Niên & Ngày Chịu Khí (trang 218-236)
   */
  static calcHexagramsAndChiuKhi(
    tongSoKe: number,
    dayScore: number,
    hourScore: number,
    dayGanZhi: string,
    agePassed: number,
  ): {
    queDungNghiep: ThaiAtHexagramInfo;
    queLuuNien: ThaiAtHexagramInfo;
    ngayChiuKhi: string;
    soChiuKhi: number;
  } {
    const soChiuKhi = ((dayScore + hourScore + 55 - 1) % 60 + 60) % 60 + 1;
    const dayIdx = SIXTY_JIAZI.indexOf(dayGanZhi);
    const chiuKhiIdx = dayIdx >= 0 ? ((dayIdx - (soChiuKhi - 1)) % 60 + 60) % 60 : 0;
    const ngayChiuKhi = SIXTY_JIAZI[chiuKhiIdx];

    const dungNghiepNum = ((tongSoKe + 55 - 1) % 64 + 64) % 64 + 1;
    const luuNienNum = ((dungNghiepNum + Math.max(1, agePassed) - 2) % 64 + 64) % 64 + 1;

    const dungDef = HEXAGRAMS_64[dungNghiepNum - 1] || HEXAGRAMS_64[0];
    const luuDef = HEXAGRAMS_64[luuNienNum - 1] || HEXAGRAMS_64[0];

    return {
      queDungNghiep: { ...dungDef },
      queLuuNien: { ...luuDef },
      ngayChiuKhi,
      soChiuKhi,
    };
  }

  /**
   * Tính Phi Lộc - Phi Mã (trang 237-240)
   */
  static calcPhiLocMa(yearCan: string): ThaiAtPhiLocMa {
    const base = CAN_LOC_MA_START[yearCan] || CAN_LOC_MA_START['Giáp'];
    const locSchedule: { age: number; chi: string; palaceId: string }[] = [];
    const maSchedule: { age: number; chi: string; palaceId: string }[] = [];

    for (let k = 0; k < 9; k++) {
      const age = base.startNum + k * 10;
      const locPalace = this.moveChiPalace(base.startPalaceId, k, true);
      const maPalace = this.moveChiPalace(base.startPalaceId, k, false);
      locSchedule.push({ age, chi: PALACE_TO_CHI[locPalace] || '', palaceId: locPalace });
      maSchedule.push({ age, chi: PALACE_TO_CHI[maPalace] || '', palaceId: maPalace });
    }

    const giaoTri = locSchedule.find((l, i) => maSchedule[i] && l.palaceId === maSchedule[i].palaceId && i > 0);
    return {
      canTuoi: yearCan,
      element: base.element,
      startNum: base.startNum,
      startChi: base.startChi,
      startPalaceId: base.startPalaceId,
      locChu: base.locChu,
      locSchedule,
      maSchedule,
      locMaGiaoTriPalaceId: giaoTri?.palaceId || base.startPalaceId,
    };
  }

  /**
   * Tính Hạn Dương Cửu (Can Ngày) & Hạn Bách Lục (Can Ngày Chịu Khí) - trang 217-219
   */
  static calcNguHoaHan(can: string, isClockwise: boolean): ThaiAtHanPeriod[] {
    const start = NGU_HOA_HAN_START[can] || NGU_HOA_HAN_START['Giáp'];
    const startPalace = CHI_TO_PALACE[start.startChi] || 't9';
    const periods: ThaiAtHanPeriod[] = [];
    let currentAge = start.startAge;
    periods.push({ age: currentAge, chi: start.startChi, palaceId: startPalace });

    // Bước đầu sang cung kế tiếp (+10 tuổi hoặc từ mốc tuổi khởi sang hàng chục tiếp theo)
    let firstJump = 10 - (currentAge % 10) + currentAge;
    if (firstJump === currentAge) firstJump += 10;
    // Theo ví dụ trang 218-219 & 244: mốc đầu là startAge (1..5), cung kế tiếp là mốc +10 (hoặc bước 10 năm)
    for (let k = 1; k <= 8; k++) {
      const pId = this.moveChiPalace(startPalace, k, isClockwise);
      periods.push({
        age: k === 1 ? start.startAge + 10 : start.startAge + k * 10,
        chi: PALACE_TO_CHI[pId] || '',
        palaceId: pId,
      });
    }
    return periods;
  }

  /**
   * Kiểm tra 2 cung có thuộc cùng 1 Góc Thông Thần hoặc đối xung 16 cung không
   */
  static isCornerConnected(c1: string, c2: string): boolean {
    if (c1 === c2) return true;
    return FOUR_CORNER_GROUPS.some((g) => g.includes(c1) && g.includes(c2));
  }

  /**
   * Thể thức Biến & Cửa Đủ / Tướng Phát (trang 142-162)
   */
  static calcTheThucAndCuaDu(
    thaiAtCung: string,
    vanXuongCung: string,
    khachMucCung: string,
    keDinhCung: string,
    daiChuCung: string,
    thamChuCung: string,
    daiKhachCung: string,
    thamKhachCung: string,
    menhCung: string,
    thanCung: string,
    duStars: { thanCoCung: string; danCoCung: string; quanCoCung: string; daiDuCung: string; tieuDuCung: string },
    toanAnalysis: ThaiAtToanAnalysis,
  ): { theThuc: string[]; cuaDuTuongPhat: string[]; binhPhap: string } {
    const theThuc: string[] = [];
    const cuaDuTuongPhat: string[] = [];

    const checkPos = (label: string, pos: string) => {
      if (pos === thaiAtCung) {
        theThuc.push(`Yểm / Kích (${label}): ${label} đồng cung Thái Ất, khí bị kiềm tỏa tại chỗ.`);
      } else if (this.getOppositePalace(pos) === thaiAtCung) {
        theThuc.push(`Đối / Cách (${label}): ${label} đối diện trực xung Thái Ất, biến động mạnh.`);
      } else if (this.movePalace(pos, 1, true) === thaiAtCung || this.movePalace(pos, 1, false) === thaiAtCung) {
        theThuc.push(`Bách / Bức (${label}): ${label} áp sát kề bên Thái Ất, chủ áp lực gấp gáp.`);
      }
    };

    checkPos('Văn Xương', vanXuongCung);
    checkPos('Thủy Kích', khachMucCung);
    checkPos('Kể Định', keDinhCung);

    // Xét Tù và Chặn/Ngăn của Đại/Tham Tướng (Trang 118-123 & 245)
    const checkGeneral = (label: string, pos: string) => {
      if (pos === thaiAtCung) {
        theThuc.push(`${label} Tù: ${label} đồng cung Thái Ất (bị Tù tại bản cung Thái Ất).`);
      }
      if (pos === vanXuongCung) {
        theThuc.push(`${label} Ngăn (Chặn): ${label} đồng cung Văn Xương, chủ sự việc bị kiềm giữ hoặc tranh đoạt quyền bính.`);
      }
      if (pos === khachMucCung && pos !== thaiAtCung) {
        theThuc.push(`${label} Chặn Thủy Kích: ${label} đồng cung Thủy Kích, cần đề phòng va chạm ngoại cảnh.`);
      }
    };
    checkGeneral('Đại Chủ', daiChuCung);
    checkGeneral('Tham Chủ', thamChuCung);
    checkGeneral('Đại Khách', daiKhachCung);
    checkGeneral('Tham Khách', thamKhachCung);

    if (vanXuongCung === khachMucCung) {
      theThuc.push('Nhị Mục Đồng Cung (Đấu): Văn Xương hội Thủy Kích, Chủ Khách giao tranh trực diện tại một điểm.');
    }

    const leftOfThaiAt = this.movePalace(thaiAtCung, 1, false);
    const rightOfThaiAt = this.movePalace(thaiAtCung, 1, true);
    if (
      (vanXuongCung === leftOfThaiAt && khachMucCung === rightOfThaiAt) ||
      (vanXuongCung === rightOfThaiAt && khachMucCung === leftOfThaiAt)
    ) {
      theThuc.push('Cắp (Thiên Địa Hiệp): Văn Xương và Thủy Kích kẹp hai bên Thái Ất.');
    }

    if (this.isCornerConnected(menhCung, thaiAtCung)) {
      theThuc.push('Mệnh Thông Thái Ất: Cung Mệnh tiếp khí trực tiếp hoặc thông góc với Thái Ất.');
    }
    if (thanCung === khachMucCung || duStars.daiDuCung === menhCung || duStars.tieuDuCung === menhCung) {
      theThuc.push('Du Tinh Động Mệnh Thân: Đại/Tiểu Du hoặc Thủy Kích chạm Mệnh Thân, chủ dịch chuyển và biến đổi lớn.');
    }

    // Kiểm tra Cửa Đủ & Tướng Phát
    const chuNoi = NOI_CUNG_TRO_CHU.includes(daiChuCung) && NOI_CUNG_TRO_CHU.includes(thamChuCung);
    const khachNgoai = NGOAI_CUNG_TRO_KHACH.includes(daiKhachCung) && NGOAI_CUNG_TRO_KHACH.includes(thamKhachCung);
    if (daiChuCung !== thaiAtCung && thamChuCung !== thaiAtCung && daiChuCung !== vanXuongCung && thamChuCung !== vanXuongCung) {
      cuaDuTuongPhat.push(chuNoi ? 'Chủ Cửa Đủ Trợ Nội (Đại Chủ & Tham Chủ đắc thế Nội cung).' : 'Chủ Tướng Phát (Đại Chủ & Tham Chủ thông thoáng, không bị Tù/Ngăn).');
    } else {
      if (daiChuCung === thaiAtCung || thamChuCung === thaiAtCung) {
        cuaDuTuongPhat.push('Chủ Tướng Tù (Đại hoặc Tham Chủ đồng cung Thái Ất).');
      }
      if (daiChuCung === vanXuongCung || thamChuCung === vanXuongCung) {
        cuaDuTuongPhat.push('Chủ Tướng Ngăn/Chặn (Đại hoặc Tham Chủ đồng cung Văn Xương).');
      }
    }

    if (daiKhachCung !== thaiAtCung && thamKhachCung !== thaiAtCung && daiKhachCung !== khachMucCung && thamKhachCung !== khachMucCung) {
      cuaDuTuongPhat.push(khachNgoai ? 'Khách Cửa Đủ Trợ Ngoại (Đại Khách & Tham Khách đắc thế Ngoại cung).' : 'Khách Tướng Phát (Đại Khách & Tham Khách thông thoáng, không bị Tù/Ngăn).');
    } else {
      if (daiKhachCung === thaiAtCung || thamKhachCung === thaiAtCung) {
        cuaDuTuongPhat.push('Khách Tướng Tù (Đại hoặc Tham Khách đồng cung Thái Ất).');
      }
      if (daiKhachCung === khachMucCung || thamKhachCung === khachMucCung) {
        cuaDuTuongPhat.push('Khách Tướng Ngăn/Chặn (Đại hoặc Tham Khách đồng cung Thủy Kích).');
      }
    }

    if (cuaDuTuongPhat.length === 0) {
      cuaDuTuongPhat.push('Tam Tướng phân tán (cần xét thêm Tứ Thần, Quân Cơ, Thần Cơ trợ lực).');
    }

    if (theThuc.length === 0) {
      theThuc.push('Bình hòa: Không phạm các thế Yểm, Bách, Đối xung, Tù, Ngăn trực tiếp.');
    }

    const binhPhap = `${toanAnalysis.winnerSummary} ${cuaDuTuongPhat.join(' ')}`;
    return { theThuc, cuaDuTuongPhat, binhPhap };
  }

  /**
   * Tính Ngũ Vận Lục Khí theo Can Chi Năm (thống nhất Đông Y & Thái Ất)
   */
  static calcNguVanLucKhi(yearCan: string, yearChi: string, thaiAtCung: string): ThaiAtNguVanLucKhi {
    const trungVanMap: Record<string, { trungVan: string; thaiThieu: string; element: string; vanStatus: 'Thái Quá' | 'Bất Cập' }> = {
      'Giáp': { trungVan: 'Giáp Kỷ hóa Thổ', thaiThieu: 'Thái Cung', element: 'Thổ', vanStatus: 'Thái Quá' },
      'Kỷ': { trungVan: 'Giáp Kỷ hóa Thổ', thaiThieu: 'Thiếu Cung', element: 'Thổ', vanStatus: 'Bất Cập' },
      'Ất': { trungVan: 'Ất Canh hóa Kim', thaiThieu: 'Thiếu Thương', element: 'Kim', vanStatus: 'Bất Cập' },
      'Canh': { trungVan: 'Ất Canh hóa Kim', thaiThieu: 'Thái Thương', element: 'Kim', vanStatus: 'Thái Quá' },
      'Bính': { trungVan: 'Bính Tân hóa Thủy', thaiThieu: 'Thái Vũ', element: 'Thủy', vanStatus: 'Thái Quá' },
      'Tân': { trungVan: 'Bính Tân hóa Thủy', thaiThieu: 'Thiếu Vũ', element: 'Thủy', vanStatus: 'Bất Cập' },
      'Đinh': { trungVan: 'Đinh Nhâm hóa Mộc', thaiThieu: 'Thiếu Giác', element: 'Mộc', vanStatus: 'Bất Cập' },
      'Nhâm': { trungVan: 'Đinh Nhâm hóa Mộc', thaiThieu: 'Thái Giác', element: 'Mộc', vanStatus: 'Thái Quá' },
      'Mậu': { trungVan: 'Mậu Quý hóa Hỏa', thaiThieu: 'Thái Chủy', element: 'Hỏa', vanStatus: 'Thái Quá' },
      'Quý': { trungVan: 'Mậu Quý hóa Hỏa', thaiThieu: 'Thiếu Chủy', element: 'Hỏa', vanStatus: 'Bất Cập' },
    };

    const lucKhiMap: Record<string, { tuThien: string; taiTuyen: string; khiEl: string }> = {
      'Tý': { tuThien: 'Thiếu Âm Quân Hỏa', taiTuyen: 'Dương Minh Táo Kim', khiEl: 'Hỏa' },
      'Ngọ': { tuThien: 'Thiếu Âm Quân Hỏa', taiTuyen: 'Dương Minh Táo Kim', khiEl: 'Hỏa' },
      'Sửu': { tuThien: 'Thái Âm Thấp Thổ', taiTuyen: 'Thái Dương Hàn Thủy', khiEl: 'Thổ' },
      'Mùi': { tuThien: 'Thái Âm Thấp Thổ', taiTuyen: 'Thái Dương Hàn Thủy', khiEl: 'Thổ' },
      'Dần': { tuThien: 'Thiếu Dương Tướng Hỏa', taiTuyen: 'Quyết Âm Phong Mộc', khiEl: 'Hỏa' },
      'Thân': { tuThien: 'Thiếu Dương Tướng Hỏa', taiTuyen: 'Quyết Âm Phong Mộc', khiEl: 'Hỏa' },
      'Mão': { tuThien: 'Dương Minh Táo Kim', taiTuyen: 'Thiếu Âm Quân Hỏa', khiEl: 'Kim' },
      'Dậu': { tuThien: 'Dương Minh Táo Kim', taiTuyen: 'Thiếu Âm Quân Hỏa', khiEl: 'Kim' },
      'Thìn': { tuThien: 'Thái Dương Hàn Thủy', taiTuyen: 'Thái Âm Thấp Thổ', khiEl: 'Thủy' },
      'Tuất': { tuThien: 'Thái Dương Hàn Thủy', taiTuyen: 'Thái Âm Thấp Thổ', khiEl: 'Thủy' },
      'Tỵ': { tuThien: 'Quyết Âm Phong Mộc', taiTuyen: 'Thiếu Dương Tướng Hỏa', khiEl: 'Mộc' },
      'Hợi': { tuThien: 'Quyết Âm Phong Mộc', taiTuyen: 'Thiếu Dương Tướng Hỏa', khiEl: 'Mộc' },
    };

    const van = trungVanMap[yearCan] || trungVanMap['Giáp'];
    const khi = lucKhiMap[yearChi] || lucKhiMap['Tý'];

    let vanKhiRelation = 'Bình';
    if (van.element === khi.khiEl) {
      vanKhiRelation = 'Tương Đồng (Thiên Phù)';
    } else if (GENERATES[khi.khiEl] === van.element) {
      vanKhiRelation = 'Thuận Hóa (Khí sinh Vận - Cát)';
    } else if (GENERATES[van.element] === khi.khiEl) {
      vanKhiRelation = 'Tiểu Nghịch (Vận sinh Khí)';
    } else if (CONTROLS[khi.khiEl] === van.element) {
      vanKhiRelation = 'Thiên Hình (Khí khắc Vận - Hung)';
    } else if (CONTROLS[van.element] === khi.khiEl) {
      vanKhiRelation = 'Bất Hòa (Vận khắc Khí)';
    }

    const chiEl = CHI_ELEMENTS[yearChi] || 'Thổ';
    const isThienPhu = van.element === khi.khiEl;
    const isTueHoi = van.element === chiEl;
    let thienPhuType: string | undefined;
    if (isThienPhu && isTueHoi) thienPhuType = 'Thái Ất Thiên Phù';
    else if (isThienPhu) thienPhuType = van.vanStatus === 'Thái Quá' ? 'Thiên Phù' : 'Đồng Thiên Phù';
    else if (isTueHoi) thienPhuType = van.vanStatus === 'Thái Quá' ? 'Tuế Hội' : 'Đồng Tuế Hội';
    else if (DUONG_CUNG_NUMS.includes(PALACE_TO_BIET_SO[thaiAtCung] || 0) && van.vanStatus === 'Thái Quá') {
      thienPhuType = 'Dương Vượng Tọa Dương Cung';
    } else if (AM_CUNG_NUMS.includes(PALACE_TO_BIET_SO[thaiAtCung] || 0) && van.vanStatus === 'Bất Cập') {
      thienPhuType = 'Âm Tĩnh Tọa Âm Cung';
    }

    return {
      yearCanChi: `${yearCan} ${yearChi}`,
      trungVan: van.trungVan,
      thaiThieu: van.thaiThieu,
      vanStatus: van.vanStatus,
      tuThien: khi.tuThien,
      taiTuyen: khi.taiTuyen,
      vanKhiRelation,
      thienPhuType,
    };
  }

  /**
   * Hàm chính lập lá số Thái Ất Thần Kinh (chuẩn Nhân Mệnh Kể Ngày + Tứ Kể)
   */
  static calculateChart(input: ThaiAtInput): ThaiAtChart {
    const solar = Solar.fromYmdHms(input.solarYear, input.solarMonth, input.solarDay, input.solarHour, 0, 0);
    const lunar = solar.getLunar();

    const lunarYear = input.lunarYear || lunar.getYear();
    const lunarMonth = Math.abs(input.lunarMonth || lunar.getMonth());

    // Tứ Trụ & Nạp Giáp (theo Năm/Tháng Âm lịch chuẩn Ngũ Hổ Độn - trang 66, 203, 215)
    const yearPillar = this.buildPillarInfo('Năm', lunar.getYearInGanZhi());
    const yearCanIdx = Math.max(0, STEMS_10.indexOf(yearPillar.can));
    const firstMonthStemIdx = ((yearCanIdx % 5) * 2 + 2) % 10; // Giáp Kỷ khởi Bính Dần(2), Ất Canh khởi Mậu Dần(4)...
    const monthStem = STEMS_10[(firstMonthStemIdx + (lunarMonth - 1)) % 10];
    const monthBranch = BRANCHES_12[(lunarMonth + 1) % 12]; // Tháng 1=Dần, Tháng 2=Mão, ..., Tháng 12=Sửu
    const monthPillar = this.buildPillarInfo('Tháng', `${monthStem} ${monthBranch}`);
    const dayPillar = this.buildPillarInfo('Ngày', lunar.getDayInGanZhi());
    const hourPillar = this.buildPillarInfo('Giờ', lunar.getTimeInGanZhi());
    const fourPillars = [yearPillar, monthPillar, dayPillar, hourPillar];

    const canchi = `${yearPillar.ganZhi} / ${monthPillar.ganZhi} / ${dayPillar.ganZhi} / ${hourPillar.ganZhi}`;
    const tongSoKe = yearPillar.totalScore + monthPillar.totalScore + dayPillar.totalScore + hourPillar.totalScore;
    const ngayGioScore = dayPillar.totalScore + hourPillar.totalScore;

    // 1. Tứ Kể
    const { tichTue, kyDu, nguyen, cuc, tichTrungCo } = this.calcTueKe(lunarYear);
    const { tichThang, nguyetKyDu, nguyenThang, cucThang } = this.calcNguyetKe(kyDu, lunarMonth);
    const {
      nhatKeKyDu,
      nguyenNgay,
      cucNgay,
      ngaySoGiapTySauDongChi,
      isYangTime,
      tichGio,
      cucGio,
    } = this.calcNhatKeVaThoiKe(input.solarYear, input.solarMonth, input.solarDay, hourPillar.chi);

    const kyName = NGUYEN_NAMES[nguyen] || `Nguyên ${nguyen}`;
    const thoiKeThaiAtCung = this.anThaiAt(cucGio, isYangTime);

    // 2. Xác định Dương Nam / Âm Nữ (thuận) hay Âm Nam / Dương Nữ (nghịch)
    const isYangYear = ['Giáp', 'Bính', 'Mậu', 'Canh', 'Nhâm'].includes(yearPillar.can);
    const isMale = input.gender === 'nam';
    const isClockwise = (isYangYear && isMale) || (!isYangYear && !isMale);

    // 3. Khởi tạo 16 cung + Trung cung
    const palaces: Record<string, ThaiAtPalaceInfo> = {};
    THAI_AT_16_PALACES.forEach((p) => {
      palaces[p.id] = {
        id: p.id,
        name: p.name,
        palaceNum: p.bietSo,
        stars: [],
        isMenh: false,
        isThan: false,
      };
    });
    palaces['trung'] = {
      id: 'trung',
      name: 'Trung',
      palaceNum: 5,
      stars: [],
      isMenh: false,
      isThan: false,
    };

    // 4. An Mệnh, Thân & 12 Cung Phụ (trang 215-217)
    // Khởi từ Chi Năm, tính khoảng cách từ Chi Tháng (tháng 1=Dần..12=Sửu) đến Chi Giờ, thuận/nghịch theo âm dương nam nữ
    const yearChiIdx = BRANCHES_12.indexOf(yearPillar.chi);
    const monthChiIdx = (lunarMonth + 1) % 12; // Tháng 1=Dần(2), Tháng 2=Mão(3)...
    const hourChiIdx = BRANCHES_12.indexOf(hourPillar.chi);
    const hourStepsFromMonth = (hourChiIdx - monthChiIdx + 12) % 12;
    const menhChiIdx = ((yearChiIdx + (isClockwise ? hourStepsFromMonth : -hourStepsFromMonth)) % 12 + 12) % 12;
    const menhCung = CHI_TO_PALACE[BRANCHES_12[menhChiIdx]] || 't1';
    const thanCung = CHI_TO_PALACE[dayPillar.chi] || 't1'; // Thân đóng ở Chi Ngày (trang 217)

    if (palaces[menhCung]) palaces[menhCung].isMenh = true;
    if (palaces[thanCung]) palaces[thanCung].isThan = true;

    const cungPhuNames = [
      'Mệnh', 'Huynh Đệ', input.gender === 'nam' ? 'Thê Thiếp' : 'Phu Quân', 'Tử Tức',
      'Tài Bạch', 'Điền Trạch', 'Quan Lộc', 'Nô Bộc',
      'Tật Ách', 'Phúc Đức', 'Tướng Mạo', 'Phụ Mẫu',
    ];
    cungPhuNames.forEach((name, i) => {
      const pId = this.moveChiPalace(menhCung, i, isClockwise);
      if (palaces[pId]) palaces[pId].cungPhu = name;
    });

    // 5. An Các Sao Chính Tinh Nhân Mệnh (theo Nhật Kể Khối Dương, nhatKeKyDu)
    const stars: ThaiAtStar[] = [];
    const pushStar = (star: ThaiAtStar) => {
      stars.push(star);
      if (palaces[star.palaceId]) palaces[star.palaceId].stars.push(star);
    };

    const thaiAtCung = this.anThaiAt(nhatKeKyDu, true);
    const thanKeCung = this.anThanKe(nhatKeKyDu, true);
    const vanXuongCung = this.anVanXuong(nhatKeKyDu, true);
    const khachMucCung = this.anThuyKich(thanKeCung, vanXuongCung, true);

    const thaiTueCung = CHI_TO_PALACE[dayPillar.chi] || 't1';
    const thanHopCung = CHI_TO_PALACE[LUC_HOP_CHI[dayPillar.chi] || 'Sửu'] || 't2';
    const dayChiIdx = BRANCHES_12.indexOf(dayPillar.chi);
    const thaiAmCung = CHI_TO_PALACE[BRANCHES_12[(dayChiIdx - 2 + 12) % 12]] || 't11';
    const keDinhCung = this.anKeDinh(thanHopCung, vanXuongCung, thaiTueCung);

    pushStar({ id: 'thai_at', name: STAR_NAMES.THAI_AT, type: 'chinh', palaceId: thaiAtCung });
    pushStar({ id: 'than_ke', name: STAR_NAMES.THAN_KE, type: 'chinh', palaceId: thanKeCung });
    pushStar({ id: 'van_xuong', name: STAR_NAMES.THIEN_MUC, type: 'chinh', palaceId: vanXuongCung });
    pushStar({ id: 'khach_muc', name: STAR_NAMES.KHACH_MUC, type: 'chinh', palaceId: khachMucCung });
    pushStar({ id: 'ke_dinh', name: STAR_NAMES.KE_DINH, type: 'chinh', palaceId: keDinhCung });

    // 6. Toán Chủ / Toán Khách / Toán Định & Đại/Tham Tướng
    const chuToan = this.calcToan(vanXuongCung, thaiAtCung);
    const khachToan = this.calcToan(khachMucCung, thaiAtCung);
    const dinhToan = this.calcToan(keDinhCung, thaiAtCung);

    const toanAnalysis = this.analyzeToan(
      chuToan, khachToan, dinhToan,
      thaiAtCung, vanXuongCung, khachMucCung, keDinhCung,
    );

    const chuGenerals = this.getDaiThamFromToan(chuToan);
    const khachGenerals = this.getDaiThamFromToan(khachToan);
    const dinhGenerals = this.getDaiThamFromToan(dinhToan);

    pushStar({ id: 'dai_tuong', name: STAR_NAMES.DAI_TUONG, type: 'chinh', palaceId: chuGenerals.daiCung });
    pushStar({ id: 'tieu_tuong', name: STAR_NAMES.TIEU_TUONG, type: 'chinh', palaceId: chuGenerals.thamCung });
    pushStar({ id: 'khach_dai_tuong', name: STAR_NAMES.KHACH_DAI_TUONG, type: 'chinh', palaceId: khachGenerals.daiCung });
    pushStar({ id: 'khach_tieu_tuong', name: STAR_NAMES.KHACH_TIEU_TUONG, type: 'chinh', palaceId: khachGenerals.thamCung });
    pushStar({ id: 'dinh_dai', name: STAR_NAMES.DINH_DAI, type: 'phu', palaceId: dinhGenerals.daiCung });
    pushStar({ id: 'dinh_tham', name: STAR_NAMES.DINH_THAM, type: 'phu', palaceId: dinhGenerals.thamCung });

    // 7. Tứ Thần, Du Tinh & Cơ Tinh
    const tuThanBo = this.anTuThanBo(nhatKeKyDu);
    const duCo = this.anDuTinhVaCo(nhatKeKyDu, tichTrungCo);
    const phiPhuCung = getPhiPhuPalace(cucNgay);

    pushStar({ id: 'tu_than', name: STAR_NAMES.TU_THAN, type: 'phu', palaceId: tuThanBo.tuThan });
    pushStar({ id: 'truc_phu_tu_than', name: STAR_NAMES.TRUC_PHU, type: 'phu', palaceId: tuThanBo.trucPhuTuThan });
    pushStar({ id: 'dia_at', name: STAR_NAMES.DIA_AT, type: 'phu', palaceId: tuThanBo.diaAt });
    pushStar({ id: 'thien_at', name: STAR_NAMES.THIEN_AT, type: 'phu', palaceId: tuThanBo.thienAt });

    pushStar({ id: 'than_co', name: STAR_NAMES.THAN_CO, type: 'du', palaceId: duCo.thanCoCung });
    pushStar({ id: 'dan_co', name: STAR_NAMES.DAN_CO, type: 'du', palaceId: duCo.danCoCung });
    pushStar({ id: 'quan_co', name: STAR_NAMES.QUAN_CO, type: 'du', palaceId: duCo.quanCoCung });
    pushStar({ id: 'ngu_phuc', name: STAR_NAMES.NGU_PHUC, type: 'du', palaceId: duCo.nguPhucCung });
    pushStar({ id: 'dai_du', name: STAR_NAMES.DAI_DU, type: 'du', palaceId: duCo.daiDuCung });
    pushStar({ id: 'tieu_du', name: STAR_NAMES.TIEU_DU, type: 'du', palaceId: duCo.tieuDuCung });

    pushStar({ id: 'thai_tue', name: STAR_NAMES.THAI_TUE, type: 'phu', palaceId: thaiTueCung });
    pushStar({ id: 'than_hop', name: STAR_NAMES.THAN_HOP, type: 'phu', palaceId: thanHopCung });
    pushStar({ id: 'thai_am', name: STAR_NAMES.THAI_AM, type: 'phu', palaceId: thaiAmCung });
    pushStar({ id: 'phi_phu', name: STAR_NAMES.PHI_PHU, type: 'phu', palaceId: phiPhuCung });

    // 8. Bát Môn & Cửu Tinh Trực Phù
    const { trucSuMon, batMonMap } = this.anBatMon(tichTue);
    Object.entries(batMonMap).forEach(([cId, mon]) => {
      if (palaces[cId]) palaces[cId].batMon = mon;
    });
    const cuuTinhTrucPhu = this.calcCuuTinhTrucPhu(nhatKeKyDu, dayPillar.can);

    // 9. Quẻ Dịch & Ngày Chịu Khí (theo tuổi hiện tại so với năm sinh âm lịch)
    const nowYear = new Date().getFullYear();
    const agePassed = Math.max(1, nowYear - input.solarYear + 1);
    const { queDungNghiep, queLuuNien, ngayChiuKhi, soChiuKhi } = this.calcHexagramsAndChiuKhi(
      tongSoKe,
      dayPillar.totalScore,
      hourPillar.totalScore,
      dayPillar.ganZhi,
      agePassed,
    );

    // 10. Phi Lộc - Phi Mã & Hạn Dương Cửu / Bách Lục (Trang 218-219: Trai đi thuận, Gái đi nghịch)
    const phiLocMaInfo = this.calcPhiLocMa(yearPillar.can);
    const ngayChiuKhiCan = ngayChiuKhi.split(' ')[0] || dayPillar.can;
    const hanDuongCuu = this.calcNguHoaHan(dayPillar.can, isMale);
    const hanBachLuc = this.calcNguHoaHan(ngayChiuKhiCan, isMale);

    phiLocMaInfo.locSchedule.forEach((item) => {
      if (palaces[item.palaceId]) {
        palaces[item.palaceId].phiLocAges = [...(palaces[item.palaceId].phiLocAges || []), item.age];
      }
    });
    phiLocMaInfo.maSchedule.forEach((item) => {
      if (palaces[item.palaceId]) {
        palaces[item.palaceId].phiMaAges = [...(palaces[item.palaceId].phiMaAges || []), item.age];
      }
    });
    hanDuongCuu.forEach((h) => {
      if (palaces[h.palaceId]) {
        palaces[h.palaceId].hanDuongCuu = [...(palaces[h.palaceId].hanDuongCuu || []), h.age];
      }
    });
    hanBachLuc.forEach((h) => {
      if (palaces[h.palaceId]) {
        palaces[h.palaceId].hanBachLuc = [...(palaces[h.palaceId].hanBachLuc || []), h.age];
      }
    });

    // 11. Đại Hạn (5 năm tại Chi Tháng, sau đó mỗi năm 1 cung theo chiều thuận/nghịch - trang 240)
    const monthChi = BRANCHES_12[monthChiIdx];
    const monthChiPalace = CHI_TO_PALACE[monthChi] || menhCung;
    const daiVan: { startAge: number; endAge: number; palaceId: string; chi?: string }[] = [
      { startAge: 1, endAge: 5, palaceId: monthChiPalace, chi: monthChi },
    ];
    for (let age = 6; age <= 85; age++) {
      const pId = this.moveChiPalace(monthChiPalace, age - 5, isClockwise);
      daiVan.push({ startAge: age, endAge: age, palaceId: pId, chi: PALACE_TO_CHI[pId] });
    }

    // Tiểu Vận 12 năm từ hiện tại
    const tieuVan: { year: number; age?: number; palaceId: string; chi?: string }[] = [];
    for (let offset = 0; offset < 12; offset++) {
      const yr = nowYear + offset;
      const a = Math.max(1, yr - input.solarYear + 1);
      const pId = this.moveChiPalace(CHI_TO_PALACE[yearPillar.chi] || 't1', a - 1, isClockwise);
      tieuVan.push({ year: yr, age: a, palaceId: pId, chi: PALACE_TO_CHI[pId] });
    }

    // 12. Thể Thức Biến & Ngũ Vận Lục Khí
    const { theThuc, cuaDuTuongPhat, binhPhap } = this.calcTheThucAndCuaDu(
      thaiAtCung, vanXuongCung, khachMucCung, keDinhCung,
      chuGenerals.daiCung, chuGenerals.thamCung,
      khachGenerals.daiCung, khachGenerals.thamCung,
      menhCung, thanCung,
      duCo,
      toanAnalysis,
    );
    const nguVanLucKhi = this.calcNguVanLucKhi(yearPillar.can, yearPillar.chi, thaiAtCung);

    return {
      canchi,
      kyName,
      isClockwise,
      fourPillars,
      tichTrungCo,
      tichTue,
      kyDu,
      nguyen,
      cuc,
      tichThang,
      nguyetKyDu,
      nguyenThang,
      cucThang,
      nhatKeKyDu,
      nguyenNgay,
      cucNgay,
      ngaySoGiapTySauDongChi,
      isYangTime,
      tichGio,
      cucGio,
      thoiKeThaiAtCung,
      ngayGioScore,
      tongSoKe,
      chuToan,
      khachToan,
      dinhToan,
      toanAnalysis,
      thaiAtCung,
      thanKeCung,
      vanXuongCung,
      khachMucCung,
      keDinhCung,
      thaiTueCung,
      thanHopCung,
      thaiAmCung,
      phiPhuCung,
      batMonTrucSu: trucSuMon,
      cuaDuTuongPhat,
      cuuTinhTrucPhu,
      queDungNghiep,
      queLuuNien,
      ngayChiuKhi,
      soChiuKhi,
      phiLoc: phiLocMaInfo.locSchedule,
      phiMa: phiLocMaInfo.maSchedule,
      locChu: phiLocMaInfo.locChu,
      phiLocMaInfo,
      hanDuongCuu,
      hanBachLuc,
      nguVanLucKhi,
      stars,
      palaces,
      menhCung,
      thanCung,
      daiVan,
      tieuVan,
      theThuc,
      binhPhap,
    };
  }
}
