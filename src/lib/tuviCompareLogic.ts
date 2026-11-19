import { STEMS, ZODIACS, LUC_THAP_HOA_GIAP } from './tuviLogic';

export type ComparisonPurpose = 'marriage' | 'business' | 'friendship';

export interface ComparisonCriterion {
  name: string;
  category: 'element' | 'stem' | 'branch' | 'palace' | 'battrach';
  score: number;
  maxScore: number;
  status: 'good' | 'neutral' | 'bad';
  title: string;
  detail: string;
  highlight?: string;
}

export interface CompatibilityAnalysis {
  totalScore: number;
  grade: 'Đại Cát' | 'Cát' | 'Bình Hòa' | 'Cần Hóa Giải';
  gradeBadgeColor: string;
  summary: string;
  purpose: ComparisonPurpose;
  person1: {
    name: string;
    gender: 'M' | 'F';
    solarDate: string;
    lunarDate: string;
    lunarYearName: string;
    can: string;
    chi: string;
    menh: string;
    hanh: string;
    cuc: string;
    cungPhi: string;
    menhZodiac: string;
    menhChinhTinh: string[];
    phuTheZodiac: string;
    phuTheChinhTinh: string[];
    quanLocZodiac: string;
    quanLocChinhTinh: string[];
    noBocZodiac: string;
    noBocChinhTinh: string[];
  };
  person2: {
    name: string;
    gender: 'M' | 'F';
    solarDate: string;
    lunarDate: string;
    lunarYearName: string;
    can: string;
    chi: string;
    menh: string;
    hanh: string;
    cuc: string;
    cungPhi: string;
    menhZodiac: string;
    menhChinhTinh: string[];
    phuTheZodiac: string;
    phuTheChinhTinh: string[];
    quanLocZodiac: string;
    quanLocChinhTinh: string[];
    noBocZodiac: string;
    noBocChinhTinh: string[];
  };
  criteria: ComparisonCriterion[];
  strengths: string[];
  challenges: string[];
  advices: string[];
}

// Ngũ hành sinh khắc cơ bản
const HANH_SINH: Record<string, string> = {
  Kim: 'Thủy',
  Thủy: 'Mộc',
  Mộc: 'Hỏa',
  Hỏa: 'Thổ',
  Thổ: 'Kim',
};

const HANH_KHAC: Record<string, string> = {
  Kim: 'Mộc',
  Mộc: 'Thổ',
  Thổ: 'Thủy',
  Thủy: 'Hỏa',
  Hỏa: 'Kim',
};

// Thiên Can Ngũ Hợp
const CAN_HOP: Record<string, string> = {
  Giáp: 'Kỷ',
  Kỷ: 'Giáp',
  Ất: 'Canh',
  Canh: 'Ất',
  Bính: 'Tân',
  Tân: 'Bính',
  Đinh: 'Nhâm',
  Nhâm: 'Đinh',
  Mậu: 'Quý',
  Quý: 'Mậu',
};

// Thiên Can Xung Khắc
const CAN_XUNG_KHAC: Record<string, string[]> = {
  Giáp: ['Canh', 'Mậu'],
  Ất: ['Tân', 'Kỷ'],
  Bính: ['Nhâm', 'Canh'],
  Đinh: ['Quý', 'Tân'],
  Mậu: ['Giáp', 'Nhâm'],
  Kỷ: ['Ất', 'Quý'],
  Canh: ['Bính', 'Giáp'],
  Tân: ['Đinh', 'Ất'],
  Nhâm: ['Mậu', 'Bính'],
  Quý: ['Kỷ', 'Đinh'],
};

// Địa Chi Tam Hợp
const TAM_HOP_GROUPS = [
  ['Thân', 'Tý', 'Thìn'],
  ['Dần', 'Ngọ', 'Tuất'],
  ['Tỵ', 'Dậu', 'Sửu'],
  ['Hợi', 'Mão', 'Mùi'],
];

// Địa Chi Lục Hợp
const LUC_HOP_PAIRS: [string, string][] = [
  ['Tý', 'Sửu'],
  ['Dần', 'Hợi'],
  ['Mão', 'Tuất'],
  ['Thìn', 'Dậu'],
  ['Tỵ', 'Thân'],
  ['Ngọ', 'Mùi'],
];

// Địa Chi Lục Xung
const LUC_XUNG_PAIRS: [string, string][] = [
  ['Tý', 'Ngọ'],
  ['Sửu', 'Mùi'],
  ['Dần', 'Thân'],
  ['Mão', 'Dậu'],
  ['Thìn', 'Tuất'],
  ['Tỵ', 'Hợi'],
];

// Địa Chi Lục Hại
const LUC_HAI_PAIRS: [string, string][] = [
  ['Tý', 'Mùi'],
  ['Sửu', 'Ngọ'],
  ['Dần', 'Tỵ'],
  ['Mão', 'Thìn'],
  ['Thân', 'Hợi'],
  ['Dậu', 'Tuất'],
];

// Cung Phi Bát Trạch
const CUNG_PHI_NAMES = ['Khảm', 'Khôn', 'Chấn', 'Tốn', 'Càn', 'Đoài', 'Cấn', 'Ly'];

export function calculateCungPhi(lunarYear: number, gender: 'M' | 'F' | 'male' | 'female' | string): string {
  // Chu kỳ Bát Trạch Tam Nguyên (chuẩn cổ thư phong thủy):
  // 1: Khảm (Thủy), 2: Khôn (Thổ), 3: Chấn (Mộc), 4: Tốn (Mộc),
  // 5: Trung Cung (Nam quy Khôn 2, Nữ quy Cấn 8),
  // 6: Càn (Kim), 7: Đoài (Kim), 8: Cấn (Thổ), 9: Ly (Hỏa).
  //
  // Rút gọn tổng các chữ số của năm sinh âm lịch về 1..9 (bội số 9):
  const rem = ((lunarYear - 1) % 9) + 1; // Luôn từ 1 đến 9

  const isMale = gender === 'M' || gender === 'male' || gender === 'Nam' || gender === 'nam';

  let val = 0;
  if (isMale) {
    // Nam mạng: Khởi Cửu Tinh nghịch hành
    // Công thức kinh điển: (11 - rem) % 9 (nếu 0 thì là 9)
    val = (11 - rem) % 9;
    if (val === 0) val = 9;
    if (val === 5) return 'Khôn'; // Nam số 5 nhập Khôn Thổ
  } else {
    // Nữ mạng: Khởi Cửu Tinh thuận hành
    // Công thức kinh điển: (4 + rem) % 9 (nếu 0 thì là 9)
    val = (4 + rem) % 9;
    if (val === 0) val = 9;
    if (val === 5) return 'Cấn'; // Nữ số 5 nhập Cấn Thổ
  }

  const mapQuai: Record<number, string> = {
    1: 'Khảm',
    2: 'Khôn',
    3: 'Chấn',
    4: 'Tốn',
    6: 'Càn',
    7: 'Đoài',
    8: 'Cấn',
    9: 'Ly',
  };

  return mapQuai[val] || 'Khôn';
}

// Bảng phối Bát Trạch giữa 2 cung phi
const BAT_TRACH_RELATIONS: Record<string, Record<string, { type: string; isGood: boolean; desc: string }>> = {
  Càn: {
    Càn: { type: 'Phục Vị', isGood: true, desc: 'Tiểu Cát - Bình an, củng cố sức mạnh nội tâm' },
    Đoài: { type: 'Sinh Khí', isGood: true, desc: 'Đại Cát - Sinh sôi tài lộc, gia đạo hưng thịnh' },
    Cấn: { type: 'Thiên Y', isGood: true, desc: 'Đại Cát - Sức khỏe dồi dào, quý nhân phù trợ' },
    Khôn: { type: 'Diên Niên', isGood: true, desc: 'Thượng Cát - Tình cảm bền chặt, vạn sự thuận hòa' },
    Khảm: { type: 'Lục Sát', isGood: false, desc: 'Hung - Dễ sinh tranh chấp, bất hòa, thị phi' },
    Chấn: { type: 'Ngũ Quỷ', isGood: false, desc: 'Hung - Dễ gặp tổn hao tài chính, khắc khẩu' },
    Tốn: { type: 'Họa Hại', isGood: false, desc: 'Thứ Hung - Mưu sự khó thành, mâu thuẫn lặt vặt' },
    Ly: { type: 'Tuyệt Mệnh', isGood: false, desc: 'Đại Hung - Khắc mệnh nặng nề, cần tìm phương hóa giải' },
  },
  Khảm: {
    Khảm: { type: 'Phục Vị', isGood: true, desc: 'Tiểu Cát - Tương hòa ổn định, chung thủy bền chặt' },
    Ly: { type: 'Diên Niên', isGood: true, desc: 'Thượng Cát - Thủy Hỏa ký tế, tình cảm thăng hoa' },
    Chấn: { type: 'Thiên Y', isGood: true, desc: 'Đại Cát - Tương sinh đắc khí, gia đạo an vui' },
    Tốn: { type: 'Sinh Khí', isGood: true, desc: 'Đại Cát - Phúc lộc trọn vẹn, công danh hanh thông' },
    Càn: { type: 'Lục Sát', isGood: false, desc: 'Hung - Bất an tinh thần, dễ nghi ngờ lẫn nhau' },
    Khôn: { type: 'Tuyệt Mệnh', isGood: false, desc: 'Đại Hung - Tương xung triệt hạ, cần nhẫn nại tu tâm' },
    Cấn: { type: 'Ngũ Quỷ', isGood: false, desc: 'Hung - Hao tốn tiền của, lời qua tiếng lại' },
    Đoài: { type: 'Họa Hại', isGood: false, desc: 'Thứ Hung - Thiếu đồng thuận, hay trắc trở ngoài ý muốn' },
  },
  Cấn: {
    Cấn: { type: 'Phục Vị', isGood: true, desc: 'Tiểu Cát - Vững như bàn thạch, đồng lòng kiên định' },
    Khôn: { type: 'Sinh Khí', isGood: true, desc: 'Đại Cát - Vượng điền sản, con cái thành danh' },
    Càn: { type: 'Thiên Y', isGood: true, desc: 'Đại Cát - Hậu thuẫn kiên cường, trường thọ an khang' },
    Đoài: { type: 'Diên Niên', isGood: true, desc: 'Thượng Cát - Gia đạo mỹ mãn, tài vận dồi dào' },
    Chấn: { type: 'Lục Sát', isGood: false, desc: 'Hung - Bất hòa, tính cách khó dung hợp' },
    Tốn: { type: 'Tuyệt Mệnh', isGood: false, desc: 'Đại Hung - Khắc mộc thổ, cần chọn ngày giờ lành hóa giải' },
    Ly: { type: 'Họa Hại', isGood: false, desc: 'Thứ Hung - Gặp việc cản trở, dễ bất an' },
    Khảm: { type: 'Ngũ Quỷ', isGood: false, desc: 'Hung - Dễ tranh chấp tài chính và tình cảm' },
  },
  Chấn: {
    Chấn: { type: 'Phục Vị', isGood: true, desc: 'Tiểu Cát - Năng lượng xung khởi, đồng lòng đồng chí' },
    Tốn: { type: 'Diên Niên', isGood: true, desc: 'Thượng Cát - Phong Lôi hỗ trợ, phu thê tình thâm' },
    Khảm: { type: 'Thiên Y', isGood: true, desc: 'Đại Cát - Quý nhân phù trì, gia tài thịnh vượng' },
    Ly: { type: 'Sinh Khí', isGood: true, desc: 'Đại Cát - Quang minh sáng sủa, tài lộc vượng phát' },
    Cấn: { type: 'Lục Sát', isGood: false, desc: 'Hung - Trắc trở trong giao tiếp, dễ hiểu lầm' },
    Càn: { type: 'Ngũ Quỷ', isGood: false, desc: 'Hung - Kim khắc Mộc, áp lực gia tăng' },
    Đoài: { type: 'Tuyệt Mệnh', isGood: false, desc: 'Đại Hung - Khắc phạt khắc nghiệt, cần nhường nhịn tối đa' },
    Khôn: { type: 'Họa Hại', isGood: false, desc: 'Thứ Hung - Mưu sự hay lỡ dở, thiếu kiên nhẫn' },
  },
  Tốn: {
    Tốn: { type: 'Phục Vị', isGood: true, desc: 'Tiểu Cát - Nhẹ nhàng ôn hòa, thấu cảm bền lâu' },
    Chấn: { type: 'Diên Niên', isGood: true, desc: 'Thượng Cát - Gia hòa vạn sự hưng, kết hợp hài hòa' },
    Ly: { type: 'Thiên Y', isGood: true, desc: 'Đại Cát - Ấm cúng chan hòa, tiền của vượng tiến' },
    Khảm: { type: 'Sinh Khí', isGood: true, desc: 'Đại Cát - Thủy dưỡng Mộc xanh tươi, sinh con quý hiển' },
    Khôn: { type: 'Ngũ Quỷ', isGood: false, desc: 'Hung - Hao hụt năng lượng, mâu thuẫn quan điểm' },
    Đoài: { type: 'Lục Sát', isGood: false, desc: 'Hung - Khắc khẩu, dễ làm tổn thương nhau' },
    Càn: { type: 'Họa Hại', isGood: false, desc: 'Thứ Hung - Gặp điều thị phi, cản trở đường đời' },
    Cấn: { type: 'Tuyệt Mệnh', isGood: false, desc: 'Đại Hung - Trái ngược khí chất, cần bao dung lớn' },
  },
  Ly: {
    Ly: { type: 'Phục Vị', isGood: true, desc: 'Tiểu Cát - Nhiệt huyết nồng ấm, rực rỡ sáng soi' },
    Khảm: { type: 'Diên Niên', isGood: true, desc: 'Thượng Cát - Âm Dương điều hòa, bền chặt trọn đời' },
    Tốn: { type: 'Thiên Y', isGood: true, desc: 'Đại Cát - Hưng thịnh trường tồn, nhân hậu độ lượng' },
    Chấn: { type: 'Sinh Khí', isGood: true, desc: 'Đại Cát - Mộc hỏa tương sinh, phát tài phát lộc' },
    Cấn: { type: 'Họa Hại', isGood: false, desc: 'Thứ Hung - Dễ nóng giận bột phát, khẩu thiệt' },
    Khôn: { type: 'Lục Sát', isGood: false, desc: 'Hung - Rối rắm chuyện tình cảm hoặc tài lộc' },
    Đoài: { type: 'Ngũ Quỷ', isGood: false, desc: 'Hung - Khắc chế gắt gao, cần tiết chế cái tôi' },
    Càn: { type: 'Tuyệt Mệnh', isGood: false, desc: 'Đại Hung - Xung đột gay gắt, dễ chia rẽ nếu cố chấp' },
  },
  Khôn: {
    Khôn: { type: 'Phục Vị', isGood: true, desc: 'Tiểu Cát - Bao dung độ lượng, nâng đỡ vững chãi' },
    Cấn: { type: 'Sinh Khí', isGood: true, desc: 'Đại Cát - Phúc đức dồi dào, hậu vận vinh hiển' },
    Đoài: { type: 'Thiên Y', isGood: true, desc: 'Đại Cát - Tài lộc sung túc, vợ chồng hòa thuận' },
    Càn: { type: 'Diên Niên', isGood: true, desc: 'Thượng Cát - Thiên Địa phối hợp, gia đạo an khang' },
    Tốn: { type: 'Ngũ Quỷ', isGood: false, desc: 'Hung - Khắc Mộc Thổ, hao tài tốn của' },
    Ly: { type: 'Lục Sát', isGood: false, desc: 'Hung - Bất hòa tình cảm, khó thấu hiểu sâu' },
    Khảm: { type: 'Tuyệt Mệnh', isGood: false, desc: 'Đại Hung - Cực xung, cần nhẫn nhịn và tu dưỡng' },
    Chấn: { type: 'Họa Hại', isGood: false, desc: 'Thứ Hung - Dễ vướng chuyện thị phi bất ngờ' },
  },
  Đoài: {
    Đoài: { type: 'Phục Vị', isGood: true, desc: 'Tiểu Cát - Vui vẻ hòa ái, ngôn từ tương đắc' },
    Càn: { type: 'Sinh Khí', isGood: true, desc: 'Đại Cát - Vượng khí ngút ngàn, công danh phát đạt' },
    Khôn: { type: 'Thiên Y', isGood: true, desc: 'Đại Cát - Tương trợ ân nghĩa, vượng tài tích lộc' },
    Cấn: { type: 'Diên Niên', isGood: true, desc: 'Thượng Cát - Bền chặt sắt son, con cháu thảo hiền' },
    Khảm: { type: 'Họa Hại', isGood: false, desc: 'Thứ Hung - Khẩu thiệt, dễ bất đồng ý kiến' },
    Chấn: { type: 'Tuyệt Mệnh', isGood: false, desc: 'Đại Hung - Kim mộc tương tàn, cần kiềm chế tính khí' },
    Tốn: { type: 'Lục Sát', isGood: false, desc: 'Hung - Dễ sinh muộn phiền, nghi kỵ' },
    Ly: { type: 'Ngũ Quỷ', isGood: false, desc: 'Hung - Hỏa khắc Kim nung nấu, tổn hao sức lực' },
  },
};

export function compareTwoCharts(
  chart1: any,
  name1: string,
  chart2: any,
  name2: string,
  purpose: ComparisonPurpose = 'marriage'
): CompatibilityAnalysis {
  const criteria: ComparisonCriterion[] = [];
  const strengths: string[] = [];
  const challenges: string[] = [];
  const advices: string[] = [];

  // Parse basic info
  const can1 = chart1.lunarYearName ? chart1.lunarYearName.split(' ')[0] : 'Giáp';
  const chi1 = chart1.lunarYearName ? chart1.lunarYearName.split(' ')[1] : 'Tí';
  const can2 = chart2.lunarYearName ? chart2.lunarYearName.split(' ')[0] : 'Kỷ';
  const chi2 = chart2.lunarYearName ? chart2.lunarYearName.split(' ')[1] : 'Sửu';

  const napAmInfo1 = LUC_THAP_HOA_GIAP[`${can1} ${chi1}`] || { napAm: chart1.banMenh || 'Kim', hanh: 'Kim' };
  const napAmInfo2 = LUC_THAP_HOA_GIAP[`${can2} ${chi2}`] || { napAm: chart2.banMenh || 'Kim', hanh: 'Kim' };

  const hanh1 = napAmInfo1.hanh;
  const hanh2 = napAmInfo2.hanh;

  const rawGender1 = chart1.gender || (chart1.amDuongNamNu?.includes('Nữ') ? 'F' : 'M');
  const rawGender2 = chart2.gender || (chart2.amDuongNamNu?.includes('Nữ') ? 'F' : 'M');
  const gender1: 'M' | 'F' = (rawGender1 === 'F' || rawGender1 === 'female' || rawGender1 === 'Nữ') ? 'F' : 'M';
  const gender2: 'M' | 'F' = (rawGender2 === 'F' || rawGender2 === 'female' || rawGender2 === 'Nữ') ? 'F' : 'M';

  const cungPhi1 = calculateCungPhi(chart1.lunarYear || 1990, gender1);
  const cungPhi2 = calculateCungPhi(chart2.lunarYear || 1992, gender2);

  // Find palaces
  const menhCell1 = chart1.cells?.find((c: any) => c.cung === 'Mệnh') || {};
  const menhCell2 = chart2.cells?.find((c: any) => c.cung === 'Mệnh') || {};

  const phuTheCell1 = chart1.cells?.find((c: any) => c.cung === 'Phu Thê') || {};
  const phuTheCell2 = chart2.cells?.find((c: any) => c.cung === 'Phu Thê') || {};

  const quanLocCell1 = chart1.cells?.find((c: any) => c.cung === 'Quan Lộc' || c.cung === 'Quan') || {};
  const quanLocCell2 = chart2.cells?.find((c: any) => c.cung === 'Quan Lộc' || c.cung === 'Quan') || {};

  const noBocCell1 = chart1.cells?.find((c: any) => c.cung === 'Nô Bộc' || c.cung === 'Nô') || {};
  const noBocCell2 = chart2.cells?.find((c: any) => c.cung === 'Nô Bộc' || c.cung === 'Nô') || {};

  // 1. So sánh Bản Mệnh Ngũ Hành (Tối đa 25 điểm)
  let elementScore = 15;
  let elementStatus: 'good' | 'neutral' | 'bad' = 'neutral';
  let elementDetail = '';

  if (HANH_SINH[hanh1] === hanh2) {
    elementScore = 25;
    elementStatus = 'good';
    elementDetail = `${name1} (${napAmInfo1.napAm} - ${hanh1}) tương sinh bồi dưỡng cho ${name2} (${napAmInfo2.napAm} - ${hanh2}). Bản mệnh tương sinh đại cát!`;
    strengths.push(`Bản mệnh tương sinh: ${hanh1} dưỡng ${hanh2}, tạo nên sự nâng đỡ, che chở tự nhiên.`);
  } else if (HANH_SINH[hanh2] === hanh1) {
    elementScore = 25;
    elementStatus = 'good';
    elementDetail = `${name2} (${napAmInfo2.napAm} - ${hanh2}) tương sinh nâng đỡ cho ${name1} (${napAmInfo1.napAm} - ${hanh1}). Gia đạo hay hợp tác đều được vượng khí!`;
    strengths.push(`Bản mệnh tương sinh: ${hanh2} sinh ${hanh1}, người này luôn là hậu phương và chỗ dựa vững chắc cho người kia.`);
  } else if (hanh1 === hanh2) {
    elementScore = 18;
    elementStatus = 'good';
    elementDetail = `Cùng hành ${hanh1} (${napAmInfo1.napAm} & ${napAmInfo2.napAm}). Đồng thanh tương ứng, đồng khí tương cầu, bình hòa tương đắc.`;
    strengths.push(`Đồng hành ngũ hành (${hanh1}): Có chung tầng sóng năng lượng và sự thấu hiểu tương đồng.`);
  } else if (HANH_KHAC[hanh1] === hanh2) {
    elementScore = 8;
    elementStatus = 'bad';
    elementDetail = `${hanh1} (${napAmInfo1.napAm}) khắc ${hanh2} (${napAmInfo2.napAm}). ${name1} dễ lấn át hoặc gây áp lực lên ${name2}.`;
    challenges.push(`Bản mệnh tương khắc: ${hanh1} khắc ${hanh2}, ${name1} dễ vô tình lấn át hoặc đòi hỏi cao ở ${name2}.`);
    advices.push(`Hóa giải ngũ hành: Sử dụng hành trung gian để điều hòa (ví dụ Kim khắc Mộc thì dùng Thủy làm cầu nối trung hòa).`);
  } else {
    elementScore = 8;
    elementStatus = 'bad';
    elementDetail = `${hanh2} (${napAmInfo2.napAm}) khắc ${hanh1} (${napAmInfo1.napAm}). Cần sự bao dung và lắng nghe để tránh tổn thương nhau.`;
    challenges.push(`Bản mệnh tương khắc: ${hanh2} khắc ${hanh1}, ${name2} có xu hướng kiểm soát hoặc tạo áp lực lên ${name1}.`);
    advices.push(`Hóa giải ngũ hành: Tôn trọng không gian riêng, ứng dụng vật phẩm phong thủy hoặc màu sắc hành trung gian.`);
  }

  criteria.push({
    name: 'Bản Mệnh Ngũ Hành',
    category: 'element',
    score: elementScore,
    maxScore: 25,
    status: elementStatus,
    title: `${napAmInfo1.napAm} (${hanh1}) vs ${napAmInfo2.napAm} (${hanh2})`,
    detail: elementDetail,
    highlight: elementStatus === 'good' ? 'Tương Sinh Cát Lợi' : 'Tương Khắc Cần Điều Hòa',
  });

  // 2. So sánh Thiên Can (Tối đa 20 điểm)
  let stemScore = 12;
  let stemStatus: 'good' | 'neutral' | 'bad' = 'neutral';
  let stemDetail = '';

  if (CAN_HOP[can1] === can2) {
    stemScore = 20;
    stemStatus = 'good';
    stemDetail = `Thiên Can ${can1} gặp ${can2} đạt chuẩn NGŨ HỢP phong thủy (Thiên ý tác hợp). Tâm ý tương thông, dễ dàng tìm thấy tiếng nói chung.`;
    strengths.push(`Thiên Can Ngũ Hợp (${can1} - ${can2}): Sự phối hợp trời ban, mưu sự đại sự đồng lòng thuận buồm xuôi gió.`);
  } else if (CAN_XUNG_KHAC[can1]?.includes(can2) || CAN_XUNG_KHAC[can2]?.includes(can1)) {
    stemScore = 6;
    stemStatus = 'bad';
    stemDetail = `Thiên Can ${can1} và ${can2} có tính xung phá trực diện. Dễ gặp bất đồng trong các quyết định lớn nếu cả hai cùng nóng nảy.`;
    challenges.push(`Thiên Can xung khắc (${can1} - ${can2}): Dễ nảy sinh bất đồng quan điểm công việc hoặc chí hướng khi đối diện áp lực.`);
    advices.push(`Lời khuyên Can xung: Khi bàn việc lớn cần lập kế hoạch rõ ràng trên giấy tờ, tránh tranh luận khi cảm xúc đang cao trào.`);
  } else {
    stemScore = 14;
    stemStatus = 'neutral';
    stemDetail = `Thiên Can ${can1} và ${can2} bình hòa, không xung không khắc. Mối quan hệ phát triển dựa trên nỗ lực vun đắp thực tế.`;
  }

  criteria.push({
    name: 'Thiên Can Năm Sinh',
    category: 'stem',
    score: stemScore,
    maxScore: 20,
    status: stemStatus,
    title: `${can1} vs ${can2}`,
    detail: stemDetail,
    highlight: stemStatus === 'good' ? 'Thiên Can Tương Hợp' : stemStatus === 'bad' ? 'Thiên Can Xung Phá' : 'Bình Hòa Tương Đắc',
  });

  // 3. So sánh Địa Chi (Tối đa 20 điểm)
  let branchScore = 12;
  let branchStatus: 'good' | 'neutral' | 'bad' = 'neutral';
  let branchDetail = '';

  const normalizeChi = (c: string) => (c === 'Tí' ? 'Tý' : c === 'Tị' ? 'Tỵ' : c);
  const normChi1 = normalizeChi(chi1);
  const normChi2 = normalizeChi(chi2);
  const TU_HINH_CHI = ['Thìn', 'Ngọ', 'Dậu', 'Hợi'];

  const isSameChi = normChi1 === normChi2;
  const isTuHinh = isSameChi && TU_HINH_CHI.includes(normChi1);
  const isTamHop = !isSameChi && TAM_HOP_GROUPS.some(group => group.includes(normChi1) && group.includes(normChi2));
  const isLucHop = !isSameChi && LUC_HOP_PAIRS.some(([a, b]) => (a === normChi1 && b === normChi2) || (a === normChi2 && b === normChi1));
  const isLucXung = !isSameChi && LUC_XUNG_PAIRS.some(([a, b]) => (a === normChi1 && b === normChi2) || (a === normChi2 && b === normChi1));
  const isLucHai = !isSameChi && LUC_HAI_PAIRS.some(([a, b]) => (a === normChi1 && b === normChi2) || (a === normChi2 && b === normChi1));

  if (isTamHop) {
    branchScore = 20;
    branchStatus = 'good';
    branchDetail = `Địa Chi ${normChi1} và ${normChi2} nằm trong vòng TAM HỢP cục. Vận hành hài hòa, cùng chung chí hướng và lối sống hòa quyện.`;
    strengths.push(`Địa Chi Tam Hợp (${normChi1} - ${normChi2}): Gắn kết keo sơn, nền tảng sinh hoạt và lối ứng xử rất ăn ý.`);
  } else if (isLucHop) {
    branchScore = 20;
    branchStatus = 'good';
    branchDetail = `Địa Chi ${normChi1} và ${normChi2} đạt LỤC HỢP (Nhị hợp quý nhân). Gặp nhau như duyên định, hỗ trợ tài lộc và tình cảm bền chặt.`;
    strengths.push(`Địa Chi Lục Hợp (${normChi1} - ${normChi2}): Quý nhân tương trợ, gặp hung hóa cát.`);
  } else if (isLucXung) {
    branchScore = 5;
    branchStatus = 'bad';
    branchDetail = `Địa Chi ${normChi1} và ${normChi2} phạm LỤC XUNG (đối xung trực tiếp). Thói quen sinh hoạt và tính cách có nhiều nét trái ngược.`;
    challenges.push(`Địa Chi Lục Xung (${normChi1} - ${normChi2}): Khác biệt rõ rệt về thói quen, cách hành xử thường ngày, dễ va chạm chuyện nhỏ.`);
    advices.push(`Hóa giải Lục Xung: Học cách 'đồng sàng dị mộng' tích cực - tôn trọng sự khác biệt cá nhân thay vì ép đối phương giống mình.`);
  } else if (isLucHai) {
    branchScore = 7;
    branchStatus = 'bad';
    branchDetail = `Địa Chi ${normChi1} và ${normChi2} phạm LỤC HẠI. Dễ để bụng chuyện nhỏ nhặt hoặc nảy sinh nghi kỵ ngầm.`;
    challenges.push(`Địa Chi Lục Hại (${normChi1} - ${normChi2}): Cần cởi mở tâm sự thường xuyên để tránh tích tụ bất mãn ngầm.`);
    advices.push(`Lời khuyên Lục Hại: Luôn thẳng thắn, không giữ uẩn khúc trong lòng, định kỳ chia sẻ tâm tư.`);
  } else if (isTuHinh) {
    branchScore = 8;
    branchStatus = 'bad';
    branchDetail = `Địa Chi đồng ${normChi1} phạm TỰ HÌNH (${normChi1} gặp ${normChi2}). Cả hai có cái tôi tương đồng nên khi gặp áp lực dễ cùng căng thẳng, tự gây áp lực cho nhau.`;
    challenges.push(`Địa Chi Tự Hình (${normChi1} - ${normChi2}): Cần tránh cố chấp và học cách nhường nhịn khi tranh luận.`);
    advices.push(`Lời khuyên Tự Hình: Phân công vai trò rõ ràng và giữ bình tĩnh trước khi đưa ra quyết định chung.`);
  } else if (isSameChi) {
    branchScore = 15;
    branchStatus = 'good';
    branchDetail = `Đồng Địa Chi ${normChi1} (Bình Hòa đồng khí). Hai người dễ thấu hiểu tâm lý, nhịp sống và sở thích tương đồng.`;
  } else {
    branchScore = 13;
    branchStatus = 'neutral';
    branchDetail = `Địa Chi ${normChi1} và ${normChi2} không phạm xung hại, bình an tiến bước.`;
  }

  criteria.push({
    name: 'Địa Chi Năm Sinh',
    category: 'branch',
    score: branchScore,
    maxScore: 20,
    status: branchStatus,
    title: `${normChi1} vs ${normChi2}`,
    detail: branchDetail,
    highlight: isTamHop ? 'Tam Hợp Cát Lợi' : isLucHop ? 'Lục Hợp Quý Nhân' : isLucXung ? 'Lục Xung Trực Diện' : isLucHai ? 'Lục Hại Cần Lưu Tâm' : isTuHinh ? 'Tự Hình Cần Tiết Chế' : isSameChi ? 'Đồng Chi Bình Hòa' : 'Tự Nhiên Hòa Hợp',
  });

  // 4. So sánh Cung Phi Bát Trạch (Tối đa 15 điểm)
  let batTrachScore = 10;
  let batTrachStatus: 'good' | 'neutral' | 'bad' = 'neutral';
  let batTrachDetail = '';

  const batTrachRel = BAT_TRACH_RELATIONS[cungPhi1]?.[cungPhi2] || { type: 'Bình Hòa', isGood: true, desc: 'Bình ổn' };

  if (['Sinh Khí', 'Diên Niên', 'Thiên Y'].includes(batTrachRel.type)) {
    batTrachScore = 15;
    batTrachStatus = 'good';
    batTrachDetail = `Cung Phi ${cungPhi1} phối ${cungPhi2} được ${batTrachRel.type.toUpperCase()}: ${batTrachRel.desc}. Thượng cát cho gia đạo, hậu vận phú quý!`;
    strengths.push(`Bát Trạch phối cung cát: ${batTrachRel.type} (${cungPhi1} - ${cungPhi2}), kích hoạt phúc khí gia đình.`);
  } else if (batTrachRel.type === 'Phục Vị') {
    batTrachScore = 12;
    batTrachStatus = 'good';
    batTrachDetail = `Cung Phi ${cungPhi1} phối ${cungPhi2} được PHỤC VỊ: ${batTrachRel.desc}. Bình an, vững chắc dài lâu.`;
    strengths.push(`Bát Trạch Phục Vị: Tính ổn định cao, gắn bó thủy chung.`);
  } else if (['Tuyệt Mệnh', 'Ngũ Quỷ'].includes(batTrachRel.type)) {
    batTrachScore = 4;
    batTrachStatus = 'bad';
    batTrachDetail = `Cung Phi ${cungPhi1} phối ${cungPhi2} phạm ${batTrachRel.type.toUpperCase()}: ${batTrachRel.desc}. Cần chú trọng phong thủy hướng nhà, bếp và tu tâm tích đức.`;
    challenges.push(`Bát Trạch phạm ${batTrachRel.type}: Cần bố trí phong thủy nhà ở (hướng cửa, hướng bếp Sinh Khí) và làm việc thiện để hóa giải.`);
    advices.push(`Hóa giải Bát Trạch: Chọn hướng nhà hoặc phòng làm việc theo cung Phục Vị/Thiên Y của người chủ đạo; sinh con vào năm hợp tuổi.`);
  } else {
    batTrachScore = 7;
    batTrachStatus = 'bad';
    batTrachDetail = `Cung Phi ${cungPhi1} phối ${cungPhi2} gặp ${batTrachRel.type.toUpperCase()}: ${batTrachRel.desc}.`;
    challenges.push(`Bát Trạch gặp ${batTrachRel.type}: Đôi khi gặp trục trặc bất ngờ hoặc hao phí năng lượng.`);
  }

  criteria.push({
    name: 'Bát Trạch Cung Phi',
    category: 'battrach',
    score: batTrachScore,
    maxScore: 15,
    status: batTrachStatus,
    title: `${cungPhi1} phối ${cungPhi2} -> ${batTrachRel.type}`,
    detail: batTrachDetail,
    highlight: batTrachStatus === 'good' ? `Đắc Cát (${batTrachRel.type})` : `Hung Khí (${batTrachRel.type})`,
  });

  // 5. Cung Mệnh vs Cung Phu Thê / Nô Bộc (Tối đa 20 điểm)
  let palaceScore = 14;
  let palaceStatus: 'good' | 'neutral' | 'bad' = 'good';
  let palaceDetail = '';

  const starsM1 = menhCell1.chinhTinh || [];
  const starsM2 = menhCell2.chinhTinh || [];
  const starsPT1 = phuTheCell1.chinhTinh || [];
  const starsPT2 = phuTheCell2.chinhTinh || [];
  const starsQL1 = quanLocCell1.chinhTinh || [];
  const starsQL2 = quanLocCell2.chinhTinh || [];
  const starsNB1 = noBocCell1.chinhTinh || [];
  const starsNB2 = noBocCell2.chinhTinh || [];

  if (purpose === 'marriage') {
    // Check resonance between Menh and Phu The
    const hasOverlap1 = starsPT1.some((s: string) => starsM2.includes(s));
    const hasOverlap2 = starsPT2.some((s: string) => starsM1.includes(s));

    if (hasOverlap1 || hasOverlap2) {
      palaceScore = 20;
      palaceStatus = 'good';
      palaceDetail = `TƯƠNG TÍCH TINH DIỆU CAO: Chính tinh Cung Phu Thê của ${name1} trùng khớp hình mẫu cung Mệnh của ${name2} (hoặc ngược lại). Đây là dấu hiệu duyên tiền định sâu sắc trong Tử Vi Đẩu Số!`;
      strengths.push(`Duyên Phận Tiền Định: Tinh diệu Cung Phu Thê phản chiếu trực tiếp cung Mệnh người kia.`);
    } else {
      palaceScore = 15;
      palaceStatus = 'neutral';
      palaceDetail = `Cung Mệnh ${name1} (${starsM1.join(', ') || 'Vô Chính Diệu'}) và Cung Mệnh ${name2} (${starsM2.join(', ') || 'Vô Chính Diệu'}). Hai bên có cá tính riêng biệt, cần thời gian thấu cảm để bù trừ cho nhau.`;
    }
  } else {
    // Business purpose: Compare Menh & No Boc / Quan Loc
    palaceScore = 16;
    palaceStatus = 'good';
    palaceDetail = `Trong hợp tác kinh doanh, cung Mệnh ${name1} (${starsM1.join(', ') || 'Vô Chính Diệu'}) kết hợp cùng ${name2} (${starsM2.join(', ') || 'Vô Chính Diệu'}) tạo thế tương trợ công việc và phân chia vai trò rõ nét.`;
    strengths.push(`Bổ trợ kỹ năng: Một bên làm đầu tàu hoạch định, một bên thực thi đối ngoại chu toàn.`);
  }

  criteria.push({
    name: purpose === 'marriage' ? 'Tương Phối Mệnh - Phu Thê' : 'Tương Phối Mệnh - Đối Tác',
    category: 'palace',
    score: palaceScore,
    maxScore: 20,
    status: palaceStatus,
    title: `${starsM1.join(', ') || 'VCD'} & ${starsM2.join(', ') || 'VCD'}`,
    detail: palaceDetail,
    highlight: palaceScore >= 18 ? 'Duyên Tương Trợ Đắc Địa' : 'Hòa Hợp Bổ Khuyết',
  });

  // Calculate total score
  const totalScore = Math.min(100, criteria.reduce((sum, c) => sum + c.score, 0));

  let grade: 'Đại Cát' | 'Cát' | 'Bình Hòa' | 'Cần Hóa Giải' = 'Bình Hòa';
  let gradeBadgeColor = 'bg-amber-100 text-amber-800 border-amber-300';
  let summary = '';

  if (totalScore >= 82) {
    grade = 'Đại Cát';
    gradeBadgeColor = 'bg-emerald-100 text-emerald-800 border-emerald-300';
    summary = `Hai lá số có độ tương hợp rất cao (${totalScore}%). Ngũ hành, can chi và tinh diệu hỗ trợ đắc lực cho nhau. Dễ cùng nhau xây dựng sự nghiệp vững vàng và gia đạo êm ấm.`;
  } else if (totalScore >= 70) {
    grade = 'Cát';
    gradeBadgeColor = 'bg-blue-100 text-blue-800 border-blue-300';
    summary = `Mối quan hệ có nhiều điểm cộng tương sinh thuận hòa (${totalScore}%). Một số điểm khác biệt nhỏ về tính cách có thể dễ dàng dung hòa qua sự lắng nghe và sẻ chia.`;
  } else if (totalScore >= 55) {
    grade = 'Bình Hòa';
    gradeBadgeColor = 'bg-amber-100 text-amber-800 border-amber-300';
    summary = `Mức độ tương hợp ở mức trung bình khá (${totalScore}%). Cần chú trọng thấu hiểu lẫn nhau, nhường nhịn trong lời nói và tránh cố chấp khi đối diện bất đồng quan điểm.`;
  } else {
    grade = 'Cần Hóa Giải';
    gradeBadgeColor = 'bg-rose-100 text-rose-800 border-rose-300';
    summary = `Hai lá số có nhiều điểm xung khắc (${totalScore}%). Tuy nhiên trong Tử Vi, xung khắc là để rèn luyện bản tính và hoàn thiện nhau. Nếu biết áp dụng các phương pháp hóa giải và tu dưỡng đức hạnh thì vẫn gặt hái hạnh phúc dài lâu.`;
  }

  if (strengths.length === 0) {
    strengths.push('Cả hai đều có sự tự lập, khi kết hợp tạo động lực phấn đấu mạnh mẽ.');
  }
  if (challenges.length === 0) {
    challenges.push('Cần tránh chủ quan, luôn duy trì sự lãng mạn và tôn trọng lẫn nhau theo thời gian.');
  }
  if (advices.length === 0) {
    advices.push('Cùng nhau làm việc thiện, nuôi dưỡng lòng vị tha, lấy sự chân thành làm gốc của mọi sự hòa hợp.');
  }

  const getPalaceZodiac = (cell: any, fallback: string = ''): string => {
    if (cell?.zodiac) return cell.zodiac;
    if (cell?.canChi) {
      const parts = cell.canChi.trim().split(' ');
      if (parts.length >= 2) return parts[1];
      if (parts.length === 1) return parts[0];
    }
    return fallback;
  };

  return {
    totalScore,
    grade,
    gradeBadgeColor,
    summary,
    purpose,
    person1: {
      name: name1,
      gender: gender1,
      solarDate: chart1.solarDate || '',
      lunarDate: chart1.lunarDate || '',
      lunarYearName: `${can1} ${chi1}`,
      can: can1,
      chi: chi1,
      menh: napAmInfo1.napAm,
      hanh: hanh1,
      cuc: chart1.cuc || '',
      cungPhi: cungPhi1,
      menhZodiac: getPalaceZodiac(menhCell1, chart1.cungMenhIndex !== undefined ? ZODIACS[chart1.cungMenhIndex] : 'Mão'),
      menhChinhTinh: starsM1,
      phuTheZodiac: getPalaceZodiac(phuTheCell1),
      phuTheChinhTinh: starsPT1,
      quanLocZodiac: getPalaceZodiac(quanLocCell1),
      quanLocChinhTinh: starsQL1,
      noBocZodiac: getPalaceZodiac(noBocCell1),
      noBocChinhTinh: starsNB1,
    },
    person2: {
      name: name2,
      gender: gender2,
      solarDate: chart2.solarDate || '',
      lunarDate: chart2.lunarDate || '',
      lunarYearName: `${can2} ${chi2}`,
      can: can2,
      chi: chi2,
      menh: napAmInfo2.napAm,
      hanh: hanh2,
      cuc: chart2.cuc || '',
      cungPhi: cungPhi2,
      menhZodiac: getPalaceZodiac(menhCell2, chart2.cungMenhIndex !== undefined ? ZODIACS[chart2.cungMenhIndex] : 'Tị'),
      menhChinhTinh: starsM2,
      phuTheZodiac: getPalaceZodiac(phuTheCell2),
      phuTheChinhTinh: starsPT2,
      quanLocZodiac: getPalaceZodiac(quanLocCell2),
      quanLocChinhTinh: starsQL2,
      noBocZodiac: getPalaceZodiac(noBocCell2),
      noBocChinhTinh: starsNB2,
    },
    criteria,
    strengths,
    challenges,
    advices,
  };
}
