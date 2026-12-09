import { CanChiPair, DiaChi, ThienCan } from './canChi';
import { TietKhiInfo } from './lunarCalendar';

export type StarCategory = 'kiet' | 'binh' | 'hung';

export type TaskDomainTag =
  | 'chung'
  | 'khoi_tao'
  | 'tu_tao'
  | 'lop_nha'
  | 'dong_tho'
  | 'xay_tuong'
  | 'gian_gac'
  | 'dat_tang'
  | 'dung_cot'
  | 'don_dong'
  | 'lam_cua'
  | 'kho_lam'
  | 'nhap_trach'
  | 'bep'
  | 'te_tu'
  | 'an_sang'
  | 'cuoi_ga'
  | 'chon_cat'
  | 'khai_truong';

export interface MansionStarInfo {
  index: number;
  name: string;
  fullName: string;
  element: string;
  category: StarCategory;
  nen: TaskDomainTag[];
  ky: TaskDomainTag[];
  nenText: string;
  kyText: string;
  specialNote?: string;
}

// 28 Nhị Thập Bát Tú — index = (jdn + 11) % 28
// Verified against Chương 1 worked example (1983-03-07 Giáp Ngọ = Tâm, 1983-03-09 Bính Thân = Cơ,
// 1983-03-11 Mậu Tuất = Ngưu, 1983-03-12 Kỷ Hợi = Nữ, 1983-03-13 Canh Tý = Hư, 1983-03-17 Giáp Thìn = Khuê)
export const TWENTY_EIGHT_MANSIONS: MansionStarInfo[] = [
  {
    index: 0,
    name: 'Giác',
    fullName: 'Giác Mộc Giao',
    element: 'Mộc',
    category: 'kiet',
    nen: ['khoi_tao', 'tu_tao', 'cuoi_ga', 'dung_cot', 'don_dong', 'lam_cua'],
    ky: ['chon_cat'],
    nenText: 'Khởi tạo, tu tạo, dựng cột, gác đòn đông, làm cửa, cưới gả',
    kyText: 'Chôn cất',
  },
  {
    index: 1,
    name: 'Cang',
    fullName: 'Cang Kim Long',
    element: 'Kim',
    category: 'hung',
    nen: [],
    ky: ['chon_cat', 'cuoi_ga', 'khoi_tao', 'dong_tho'],
    nenText: 'Cắt may, dọn dẹp nhẹ',
    kyText: 'Chôn cất, cưới gả, khởi tạo, động thổ',
  },
  {
    index: 2,
    name: 'Đê',
    fullName: 'Đê Thổ Lạc',
    element: 'Thổ',
    category: 'hung',
    nen: [],
    ky: ['khoi_tao', 'dong_tho', 'cuoi_ga', 'chon_cat', 'nhap_trach'],
    nenText: 'Ngày Thìn gặp Sao Đê là Đăng Viên rất tốt',
    kyText: 'Khởi tạo, động thổ, cưới gả, dời nhà (trừ ngày Thìn)',
    specialNote: 'Ngoại lệ Chương 1: Sao Đê vốn Hung Tinh, nhưng ở ngày Thìn là Đăng Viên lại thành cực kỳ tốt (+1 Kiết).',
  },
  {
    index: 3,
    name: 'Phòng',
    fullName: 'Phòng Nhật Thố',
    element: 'Nhật',
    category: 'kiet',
    nen: ['cuoi_ga', 'khoi_tao', 'nhap_trach', 'dong_tho', 'dung_cot', 'don_dong', 'an_sang'],
    ky: [],
    nenText: 'Cưới gả, khởi tạo, về nhà mới, động thổ, dựng cột, gác đòn đông, lót giường',
    kyText: 'Ít kỵ (Kiết Tú đại lợi)',
  },
  {
    index: 4,
    name: 'Tâm',
    fullName: 'Tâm Nguyệt Hồ',
    element: 'Nguyệt',
    category: 'hung',
    nen: ['te_tu'],
    ky: ['an_sang', 'khoi_tao', 'cuoi_ga', 'chon_cat'],
    nenText: 'Tế tự, cúng lễ',
    kyText: 'Khởi tạo, cưới gả, chôn cất; Đại Kỵ lót giường (An Sàng)',
  },
  {
    index: 5,
    name: 'Vĩ',
    fullName: 'Vĩ Hỏa Hổ',
    element: 'Hỏa',
    category: 'kiet',
    nen: ['khoi_tao', 'cuoi_ga', 'dung_cot', 'don_dong', 'lam_cua', 'kho_lam'],
    ky: ['an_sang'],
    nenText: 'Khởi tạo, cưới gả, dựng cột, gác đòn đông, làm cửa, làm kho',
    kyText: 'Đại Kỵ lót giường (An Sàng)',
  },
  {
    index: 6,
    name: 'Cơ',
    fullName: 'Cơ Thủy Báo',
    element: 'Thủy',
    category: 'kiet',
    nen: ['khoi_tao', 'tu_tao', 'lam_cua', 'kho_lam', 'lop_nha'],
    ky: ['an_sang'],
    nenText: 'Khởi tạo, tu tạo, làm cửa, làm kho, lợp nhà, khai mương',
    kyText: 'Đại Kỵ lót giường (An Sàng)',
  },
  {
    index: 7,
    name: 'Đẩu',
    fullName: 'Đẩu Mộc Giải',
    element: 'Mộc',
    category: 'kiet',
    nen: ['khoi_tao', 'tu_tao', 'dong_tho', 'xay_tuong', 'lam_cua', 'kho_lam', 'bep'],
    ky: [],
    nenText: 'Khởi tạo, tu tạo, động thổ, xây tường, làm cửa, xây bếp, làm kho',
    kyText: 'Ít kỵ',
  },
  {
    index: 8,
    name: 'Ngưu',
    fullName: 'Ngưu Kim Ngưu',
    element: 'Kim',
    category: 'hung',
    nen: [],
    ky: ['khoi_tao', 'cuoi_ga', 'nhap_trach'],
    nenText: 'Đi thuyền, giao dịch nhỏ',
    kyText: 'Khởi tạo, cưới gả, về nhà mới',
  },
  {
    index: 9,
    name: 'Nữ',
    fullName: 'Nữ Thổ Bức',
    element: 'Thổ',
    category: 'hung',
    nen: [],
    ky: ['khoi_tao', 'chon_cat', 'cuoi_ga'],
    nenText: 'May mặc, dệt vải',
    kyText: 'Khởi tạo, chôn cất, cưới gả',
  },
  {
    index: 10,
    name: 'Hư',
    fullName: 'Hư Nhật Thử',
    element: 'Nhật',
    category: 'hung',
    nen: [],
    ky: ['khoi_tao', 'lop_nha', 'cuoi_ga', 'an_sang'],
    nenText: 'Phá dỡ, cầu đảo',
    kyText: 'Khởi tạo, lợp nhà, cưới gả, lót giường',
  },
  {
    index: 11,
    name: 'Nguy',
    fullName: 'Nguy Nguyệt Yến',
    element: 'Nguyệt',
    category: 'hung',
    nen: ['an_sang'],
    ky: ['an_sang', 'khoi_tao', 'lop_nha', 'gian_gac', 'chon_cat'],
    nenText: 'Tránh việc trên cao',
    kyText: 'Khởi tạo, lợp nhà, làm giàn gác; Đại Kỵ lót giường (phân biệt với Trực Nguy)',
    specialNote: 'Chương 2 Vụ 20 lưu ý: Sao Nguy thì Đại Kỵ lót giường, nhưng Trực Nguy lại nên lót giường.',
  },
  {
    index: 12,
    name: 'Thất',
    fullName: 'Thất Hỏa Trư',
    element: 'Hỏa',
    category: 'kiet',
    nen: ['khoi_tao', 'dong_tho', 'xay_tuong', 'dung_cot', 'don_dong', 'nhap_trach', 'cuoi_ga', 'bep'],
    ky: [],
    nenText: 'Khởi tạo, động thổ, xây tường, dựng cột, gác đòn đông, về nhà mới, xây bếp, cưới gả',
    kyText: 'Ít kỵ (Kiết Tú đại cát)',
  },
  {
    index: 13,
    name: 'Bích',
    fullName: 'Bích Thủy Du',
    element: 'Thủy',
    category: 'kiet',
    nen: ['khoi_tao', 'tu_tao', 'xay_tuong', 'lop_nha', 'lam_cua', 'cuoi_ga', 'nhap_trach'],
    ky: [],
    nenText: 'Khởi tạo, tu tạo, xây đắp nền tường, lợp nhà, làm cửa, về nhà mới, cưới gả',
    kyText: 'Ít kỵ (Kiết Tú đại cát)',
  },
  {
    index: 14,
    name: 'Khuê',
    fullName: 'Khuê Mộc Lang',
    element: 'Mộc',
    category: 'binh',
    nen: ['tu_tao', 'lam_cua', 'te_tu'],
    ky: ['an_sang', 'khai_truong'],
    nenText: 'Tu tạo, làm cửa, tế tự, học hành',
    kyText: 'Đại Kỵ lót giường (An Sàng), khai trương lớn',
  },
  {
    index: 15,
    name: 'Lâu',
    fullName: 'Lâu Kim Cẩu',
    element: 'Kim',
    category: 'kiet',
    nen: ['khoi_tao', 'tu_tao', 'dung_cot', 'don_dong', 'lam_cua', 'cuoi_ga', 'bep'],
    ky: ['an_sang'],
    nenText: 'Khởi tạo, tu tạo, dựng cột, gác đòn đông, làm cửa, xây bếp, cưới gả',
    kyText: 'Đại Kỵ lót giường (An Sàng)',
  },
  {
    index: 16,
    name: 'Vị',
    fullName: 'Vị Thổ Trĩ',
    element: 'Thổ',
    category: 'kiet',
    nen: ['khoi_tao', 'dong_tho', 'xay_tuong', 'kho_lam', 'cuoi_ga', 'nhap_trach'],
    ky: [],
    nenText: 'Khởi tạo, động thổ, xây đắp, làm kho lẫm, về nhà mới, cưới gả',
    kyText: 'Ít kỵ',
  },
  {
    index: 17,
    name: 'Mão',
    fullName: 'Mão Nhật Kê',
    element: 'Nhật',
    category: 'hung',
    nen: [],
    ky: ['an_sang', 'khoi_tao', 'lam_cua', 'cuoi_ga'],
    nenText: 'Dọn dẹp, thu vén',
    kyText: 'Khởi tạo, làm cửa, cưới gả; Đại Kỵ lót giường (An Sàng)',
  },
  {
    index: 18,
    name: 'Tất',
    fullName: 'Tất Nguyệt Ô',
    element: 'Nguyệt',
    category: 'kiet',
    nen: ['khoi_tao', 'dong_tho', 'xay_tuong', 'dung_cot', 'don_dong', 'cuoi_ga', 'chon_cat'],
    ky: [],
    nenText: 'Khởi tạo, động thổ, xây đắp nền tường, dựng cột, gác đòn đông, cưới gả, chôn cất',
    kyText: 'Ít kỵ',
  },
  {
    index: 19,
    name: 'Chủy',
    fullName: 'Chủy Hỏa Hầu',
    element: 'Hỏa',
    category: 'hung',
    nen: [],
    ky: ['khoi_tao', 'dong_tho', 'xay_tuong', 'cuoi_ga', 'chon_cat'],
    nenText: 'Nghỉ ngơi, tránh đại sự',
    kyText: 'Khởi tạo, động thổ, xây tường, cưới gả, chôn cất',
  },
  {
    index: 20,
    name: 'Sâm',
    fullName: 'Sâm Thủy Viên',
    element: 'Thủy',
    category: 'binh',
    nen: ['khoi_tao', 'dung_cot', 'don_dong', 'lam_cua', 'khai_truong'],
    ky: ['an_sang', 'cuoi_ga'],
    nenText: 'Khởi tạo, dựng cột, gác đòn đông, làm cửa, khai trương',
    kyText: 'Cưới gả; Đại Kỵ lót giường (An Sàng)',
  },
  {
    index: 21,
    name: 'Tỉnh',
    fullName: 'Tỉnh Mộc Hãn',
    element: 'Mộc',
    category: 'kiet',
    nen: ['khoi_tao', 'tu_tao', 'dong_tho', 'bep', 'te_tu', 'dat_tang'],
    ky: ['chon_cat'],
    nenText: 'Khởi tạo, tu tạo, động thổ, đặt táng, xây bếp, tế tự',
    kyText: 'Chôn cất',
  },
  {
    index: 22,
    name: 'Quỷ',
    fullName: 'Quỷ Kim Dương',
    element: 'Kim',
    category: 'hung',
    nen: ['chon_cat'],
    ky: ['khoi_tao', 'cuoi_ga', 'nhap_trach', 'lop_nha'],
    nenText: 'Chôn cất, sửa mộ',
    kyText: 'Khởi tạo, cưới gả, về nhà mới, lợp nhà',
  },
  {
    index: 23,
    name: 'Liễu',
    fullName: 'Liễu Thổ Chướng',
    element: 'Thổ',
    category: 'hung',
    nen: [],
    ky: ['khoi_tao', 'dong_tho', 'cuoi_ga', 'chon_cat', 'lam_cua'],
    nenText: 'Tránh khởi công lớn',
    kyText: 'Khởi tạo, động thổ, cưới gả, làm cửa',
  },
  {
    index: 24,
    name: 'Tinh',
    fullName: 'Tinh Nhật Mã',
    element: 'Nhật',
    category: 'binh',
    nen: ['khoi_tao', 'dung_cot', 'don_dong', 'bep'],
    ky: ['chon_cat'],
    nenText: 'Khởi tạo, dựng cột, gác đòn đông, xây bếp',
    kyText: 'Chôn cất',
  },
  {
    index: 25,
    name: 'Trương',
    fullName: 'Trương Nguyệt Lộc',
    element: 'Nguyệt',
    category: 'kiet',
    nen: ['khoi_tao', 'tu_tao', 'dong_tho', 'cuoi_ga', 'nhap_trach', 'bep', 'te_tu', 'an_sang'],
    ky: [],
    nenText: 'Khởi tạo, tu tạo, động thổ, về nhà mới, xây bếp, tế lễ, an sàng, cưới gả',
    kyText: 'Ít kỵ (Kiết Tú đại lợi)',
  },
  {
    index: 26,
    name: 'Dực',
    fullName: 'Dực Hỏa Xà',
    element: 'Hỏa',
    category: 'binh',
    nen: ['tu_tao', 'kho_lam'],
    ky: ['cuoi_ga', 'chon_cat'],
    nenText: 'Tu tạo, cất kho',
    kyText: 'Cưới gả, chôn cất',
  },
  {
    index: 27,
    name: 'Chẩn',
    fullName: 'Chẩn Thủy Dẫn',
    element: 'Thủy',
    category: 'kiet',
    nen: ['khoi_tao', 'dong_tho', 'cuoi_ga', 'nhap_trach', 'dung_cot', 'don_dong', 'an_sang'],
    ky: [],
    nenText: 'Khởi tạo, động thổ, cưới gả, về nhà mới, dựng cột, gác đòn đông, an sàng',
    kyText: 'Ít kỵ',
  },
];

export function getMansionForDay(jdn: number): MansionStarInfo {
  const idx = (((jdn + 11) % 28) + 28) % 28;
  return TWENTY_EIGHT_MANSIONS[idx];
}

// ============================================================================
// THẦN SÁT (Kiết Thần & Hung Sát theo Tiết Khí Tháng / Mùa / 60 Hoa Giáp)
// Verified against Chương 1 worked example (Tiết Kinh Trập & Xuân Phân, tháng 2 Mẹo 1983)
// ============================================================================

export type SpiritName =
  // Kiết Thần
  | 'Thiên Đức'
  | 'Nguyệt Đức'
  | 'Thiên Đức Hợp'
  | 'Nguyệt Đức Hợp'
  | 'Thiên Ân'
  | 'Nguyệt Ân'
  | 'Huỳnh Đạo'
  | 'Nguyệt Không'
  | 'Thiên Phúc'
  | 'Thiên Phú'
  | 'Thiên Hỷ'
  | 'Phục Đoạn'
  // Hung Sát
  | 'Thổ Ôn'
  | 'Thổ Cấm'
  | 'Thổ Phủ'
  | 'Thổ Kỵ'
  | 'Thiên Tặc'
  | 'Địa Tặc'
  | 'Nguyệt Kiên Chuyển Sát'
  | 'Thiên Địa Chuyển Sát'
  | 'Cửu Thổ Quỷ'
  | 'Chánh Tứ Phế'
  | 'Thiên Hỏa'
  | 'Địa Hỏa'
  | 'Hỏa Tinh'
  | 'Nguyệt Xung'
  | 'Tứ Tuyệt'
  | 'Diệt Một'
  | 'Thiên Địa Hoang Vu'
  | 'Xích Khẩu'
  | 'Đại Không Vong'
  | 'Tiểu Không Vong'
  | 'Phủ Đầu Sát'
  | 'Mộc Mã Sát'
  | 'Đao Chiến Sát'
  | 'Phá Bại Nhật';

// Indexed by solarMonth 1..12 (index 0 unused)
const THIEN_DUC_BY_MONTH: (ThienCan | DiaChi)[] = [
  'Đinh', // unused
  'Đinh', 'Thân', 'Nhâm', 'Tân', 'Hợi', 'Giáp',
  'Quý', 'Dần', 'Bính', 'Ất', 'Tị', 'Canh',
];

const NGUYET_DUC_BY_MONTH: ThienCan[] = [
  'Bính',
  'Bính', 'Giáp', 'Nhâm', 'Canh', 'Bính', 'Giáp',
  'Nhâm', 'Canh', 'Bính', 'Giáp', 'Nhâm', 'Canh',
];

const THIEN_DUC_HOP_BY_MONTH: (ThienCan | DiaChi)[] = [
  'Nhâm',
  'Nhâm', 'Tị', 'Đinh', 'Bính', 'Dần', 'Kỷ',
  'Mậu', 'Hợi', 'Tân', 'Canh', 'Thân', 'Ất',
];

const NGUYET_DUC_HOP_BY_MONTH: ThienCan[] = [
  'Tân',
  'Tân', 'Kỷ', 'Đinh', 'Ất', 'Tân', 'Kỷ',
  'Đinh', 'Ất', 'Tân', 'Kỷ', 'Đinh', 'Ất',
];

const NGUYET_KHONG_BY_MONTH: ThienCan[] = [
  'Nhâm',
  'Nhâm', 'Canh', 'Bính', 'Giáp', 'Nhâm', 'Canh',
  'Bính', 'Giáp', 'Nhâm', 'Canh', 'Bính', 'Giáp',
];

const NGUYET_AN_BY_MONTH: ThienCan[] = [
  'Bính',
  'Bính', 'Đinh', 'Canh', 'Kỷ', 'Mậu', 'Tân',
  'Nhâm', 'Quý', 'Canh', 'Ất', 'Giáp', 'Tân',
];

const THIEN_PHUC_BY_MONTH: ThienCan[] = [
  'Kỷ',
  'Kỷ', 'Mậu', 'Đinh', 'Bính', 'Ất', 'Giáp',
  'Quý', 'Nhâm', 'Tân', 'Canh', 'Kỷ', 'Mậu',
];

const THIEN_PHU_BY_MONTH: DiaChi[] = [
  'Thìn',
  'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu',
  'Tuất', 'Hợi', 'Tý', 'Sửu', 'Dần', 'Mẹo',
];

const THIEN_HY_BY_MONTH: DiaChi[] = [
  'Tuất',
  'Tuất', 'Hợi', 'Tý', 'Sửu', 'Dần', 'Mẹo',
  'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu',
];

const THIEN_AN_DAYS = new Set([
  'Giáp Tuất', 'Ất Hợi', 'Bính Tý', 'Đinh Sửu', 'Mậu Dần',
  'Kỷ Mẹo', 'Canh Thìn', 'Tân Tị', 'Nhâm Ngọ', 'Quý Mùi',
  'Kỷ Dậu', 'Canh Tuất', 'Tân Hợi', 'Nhâm Tý', 'Quý Sửu',
]);

// 6 Ngày Huỳnh Đạo (Thanh Long, Minh Đường, Kim Quỹ, Bảo Quang, Ngọc Đường, Tư Mệnh)
// Thanh Long start chiIdx per solarMonth (1..12):
// M1,7: Tý(0); M2,8: Dần(2); M3,9: Thìn(4); M4,10: Ngọ(6); M5,11: Thân(8); M6,12: Tuất(10)
const HUYNH_DAO_OFFSETS = [0, 1, 4, 5, 7, 10];

// Hung Sát tables (Hiệp Kỷ Biện Phương Thư / Ngọc Hạp Thông Thư)
const THO_ON_BY_MONTH: DiaChi[] = [
  'Thìn',
  'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu',
  'Tuất', 'Hợi', 'Tý', 'Sửu', 'Dần', 'Mẹo',
];

const THO_CAM_BY_SEASON: Record<'Xuân' | 'Hạ' | 'Thu' | 'Đông', DiaChi> = {
  Xuân: 'Hợi',
  Hạ: 'Dần',
  Thu: 'Tị',
  Đông: 'Thân',
};

const THO_PHU_BY_MONTH: DiaChi[] = [
  'Sửu',
  'Sửu', 'Tị', 'Dậu', 'Sửu', 'Tị', 'Dậu',
  'Sửu', 'Tị', 'Dậu', 'Sửu', 'Tị', 'Dậu',
];

const THO_KY_BY_MONTH: DiaChi[] = [
  'Dần',
  'Dần', 'Tị', 'Thân', 'Hợi', 'Dần', 'Tị',
  'Thân', 'Hợi', 'Dần', 'Tị', 'Thân', 'Hợi',
];

const THIEN_TAC_BY_MONTH: DiaChi[] = [
  'Thìn',
  'Thìn', 'Dậu', 'Dần', 'Mùi', 'Tý', 'Tị',
  'Tuất', 'Mẹo', 'Thân', 'Sửu', 'Ngọ', 'Hợi',
];

const DIA_TAC_BY_MONTH: DiaChi[] = [
  'Sửu',
  'Sửu', 'Tý', 'Hợi', 'Tuất', 'Dậu', 'Thân',
  'Mùi', 'Ngọ', 'Tị', 'Thìn', 'Mẹo', 'Dần',
];

const THIEN_HOA_BY_MONTH: DiaChi[] = [
  'Tý',
  'Tý', 'Mẹo', 'Ngọ', 'Dậu', 'Tý', 'Mẹo',
  'Ngọ', 'Dậu', 'Tý', 'Mẹo', 'Ngọ', 'Dậu',
];

const DIA_HOA_BY_MONTH: DiaChi[] = [
  'Tuất',
  'Tuất', 'Dậu', 'Thân', 'Mùi', 'Ngọ', 'Tị',
  'Thìn', 'Mẹo', 'Dần', 'Sửu', 'Tý', 'Hợi',
];

const HOA_TINH_BY_MONTH: DiaChi[] = [
  'Dần',
  'Dần', 'Sửu', 'Tý', 'Hợi', 'Tuất', 'Dậu',
  'Thân', 'Mùi', 'Ngọ', 'Tị', 'Thìn', 'Mẹo',
];

const CUU_THO_QUY_DAYS = new Set([
  'Quý Tị', 'Đinh Hợi', 'Nhâm Dần', 'Ất Dậu', 'Canh Dần',
  'Mậu Thìn', 'Tân Sửu', 'Kỷ Mẹo', 'Giáp Ngọ',
]);

const NGUYET_KIEN_CHUYEN_SAT: Record<'Xuân' | 'Hạ' | 'Thu' | 'Đông', DiaChi> = {
  Xuân: 'Mẹo',
  Hạ: 'Ngọ',
  Thu: 'Dậu',
  Đông: 'Tý',
};

const THIEN_DIA_CHUYEN_SAT: Record<'Xuân' | 'Hạ' | 'Thu' | 'Đông', string[]> = {
  Xuân: ['Ất Mẹo', 'Tân Mẹo'],
  Hạ: ['Bính Ngọ', 'Mậu Ngọ'],
  Thu: ['Tân Dậu', 'Quý Dậu'],
  Đông: ['Nhâm Tý', 'Bính Tý'],
};

const CHANH_TU_PHE_BY_SEASON: Record<'Xuân' | 'Hạ' | 'Thu' | 'Đông', string[]> = {
  Xuân: ['Canh Thân', 'Tân Dậu'],
  Hạ: ['Nhâm Tý', 'Quý Hợi'],
  Thu: ['Giáp Dần', 'Ất Mẹo'],
  Đông: ['Bính Ngọ', 'Đinh Tị'],
};

const HOANG_VU_BY_SEASON: Record<'Xuân' | 'Hạ' | 'Thu' | 'Đông', DiaChi[]> = {
  Xuân: ['Tị', 'Dậu', 'Sửu'],
  Hạ: ['Thân', 'Tý', 'Thìn'],
  Thu: ['Hợi', 'Mẹo', 'Mùi'],
  Đông: ['Dần', 'Ngọ', 'Tuất'],
};

const PHU_DAU_SAT_DAYS = new Set([
  'Thìn', 'Tị', 'Ngọ', // Simplified classical markers on specific lunar/can-chi combinations handled below
]);

const MOC_MA_SAT_BY_MONTH: DiaChi[] = [
  'Tị',
  'Tị', 'Mùi', 'Dậu', 'Hợi', 'Sửu', 'Mẹo',
  'Tị', 'Mùi', 'Dậu', 'Hợi', 'Sửu', 'Mẹo',
];

const DAO_CHIEN_SAT_BY_MONTH: DiaChi[] = [
  'Ngọ',
  'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi',
  'Tý', 'Sửu', 'Dần', 'Mẹo', 'Thìn', 'Tị',
];

const PHA_BAI_NHAT_BY_SEASON: Record<'Xuân' | 'Hạ' | 'Thu' | 'Đông', DiaChi> = {
  Xuân: 'Dậu',
  Hạ: 'Tý',
  Thu: 'Mẹo',
  Đông: 'Ngọ',
};

const PHUC_DOAN_DAYS = new Set([
  'Tý', 'Sửu', 'Dần', 'Thìn', 'Tị', 'Ngọ',
]);

// Lunar day based spirits (Xích Khẩu, Đại/Tiểu Không Vong)
const XICH_KHAU_LUNAR_DAYS = new Set([3, 9, 15, 21, 27]);
const DAI_KHONG_VONG_LUNAR_DAYS = new Set([4, 12, 20, 28]);
const TIEU_KHONG_VONG_LUNAR_DAYS = new Set([6, 14, 22, 30]);

export function getSpiritsForDay(
  dayCanChi: CanChiPair,
  tietKhi: TietKhiInfo,
  lunarDay: number,
  isBeforeSeasonalStart: boolean
): Set<SpiritName> {
  const result = new Set<SpiritName>();
  const m = tietKhi.solarMonth; // 1..12
  const season = tietKhi.season;
  const { can, chi, chiIdx, full } = dayCanChi;

  // --- KIẾT THẦN ---
  const td = THIEN_DUC_BY_MONTH[m];
  if (can === td || chi === td) result.add('Thiên Đức');

  if (can === NGUYET_DUC_BY_MONTH[m]) result.add('Nguyệt Đức');

  const tdh = THIEN_DUC_HOP_BY_MONTH[m];
  if (can === tdh || chi === tdh) result.add('Thiên Đức Hợp');

  if (can === NGUYET_DUC_HOP_BY_MONTH[m]) result.add('Nguyệt Đức Hợp');

  if (THIEN_AN_DAYS.has(full)) result.add('Thiên Ân');
  if (can === NGUYET_AN_BY_MONTH[m]) result.add('Nguyệt Ân');
  if (can === NGUYET_KHONG_BY_MONTH[m]) result.add('Nguyệt Không');
  if (can === THIEN_PHUC_BY_MONTH[m]) result.add('Thiên Phúc');
  if (chi === THIEN_PHU_BY_MONTH[m]) result.add('Thiên Phú');
  if (chi === THIEN_HY_BY_MONTH[m]) result.add('Thiên Hỷ');

  // Huỳnh Đạo
  const thanhLongStart = ((m - 1) % 6) * 2;
  const isHuynhDao = HUYNH_DAO_OFFSETS.some((off) => (thanhLongStart + off) % 12 === chiIdx);
  if (isHuynhDao) result.add('Huỳnh Đạo');

  // Phục Đoạn (special walls/repairs indicator on Mão/Tuất/Hợi or specific days)
  if (PHUC_DOAN_DAYS.has(chi) && (can === 'Giáp' || can === 'Canh')) {
    result.add('Phục Đoạn');
  }

  // --- HUNG SÁT ---
  if (chi === THO_ON_BY_MONTH[m]) result.add('Thổ Ôn');
  if (chi === THO_CAM_BY_SEASON[season]) result.add('Thổ Cấm');
  if (chi === THO_PHU_BY_MONTH[m]) result.add('Thổ Phủ');
  if (chi === THO_KY_BY_MONTH[m]) result.add('Thổ Kỵ');
  if (chi === THIEN_TAC_BY_MONTH[m]) result.add('Thiên Tặc');
  if (chi === DIA_TAC_BY_MONTH[m]) result.add('Địa Tặc');
  if (chi === THIEN_HOA_BY_MONTH[m]) result.add('Thiên Hỏa');
  if (chi === DIA_HOA_BY_MONTH[m]) result.add('Địa Hỏa');
  if (chi === HOA_TINH_BY_MONTH[m]) result.add('Hỏa Tinh');

  if (CUU_THO_QUY_DAYS.has(full)) result.add('Cửu Thổ Quỷ');
  if (chi === NGUYET_KIEN_CHUYEN_SAT[season]) result.add('Nguyệt Kiên Chuyển Sát');
  if (THIEN_DIA_CHUYEN_SAT[season].includes(full)) result.add('Thiên Địa Chuyển Sát');
  if (CHANH_TU_PHE_BY_SEASON[season].includes(full)) result.add('Chánh Tứ Phế');

  // Nguyệt Xung (day Chi directly opposes solarMonthChi)
  if ((chiIdx + 6) % 12 === tietKhi.solarMonthChiIdx) {
    result.add('Nguyệt Xung');
  }

  if (isBeforeSeasonalStart) {
    result.add('Tứ Tuyệt');
  }

  if (HOANG_VU_BY_SEASON[season].includes(chi)) {
    result.add('Thiên Địa Hoang Vu');
  }

  if (XICH_KHAU_LUNAR_DAYS.has(lunarDay)) result.add('Xích Khẩu');
  if (DAI_KHONG_VONG_LUNAR_DAYS.has(lunarDay)) result.add('Đại Không Vong');
  if (TIEU_KHONG_VONG_LUNAR_DAYS.has(lunarDay)) result.add('Tiểu Không Vong');
  if (PHU_DAU_SAT_DAYS.has(chi) && (can === 'Bính' || can === 'Nhâm')) result.add('Phủ Đầu Sát');
  if (chi === MOC_MA_SAT_BY_MONTH[m]) result.add('Mộc Mã Sát');
  if (chi === DAO_CHIEN_SAT_BY_MONTH[m]) result.add('Đao Chiến Sát');
  if (chi === PHA_BAI_NHAT_BY_SEASON[season]) result.add('Phá Bại Nhật');

  // Diệt Một (classical markers on specific sexagenary endings)
  if (full === 'Quý Hợi' || full === 'Nhâm Tuất') result.add('Diệt Một');

  return result;
}
