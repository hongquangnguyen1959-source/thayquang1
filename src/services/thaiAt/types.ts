export interface ThaiAtInput {
  solarYear: number;
  solarMonth: number;
  solarDay: number;
  solarHour: number; // 0-23
  lunarYear: number;
  lunarMonth?: number;
  lunarDay?: number;
  isLeapMonth?: boolean;
  gender: 'nam' | 'nu';
  timezone?: number; // default +7
}

export interface ThaiAtStar {
  id: string;
  name: string;
  type: 'chinh' | 'phu' | 'du'; // Chính tinh / Phụ tinh / Du tinh
  palaceId: string; // ID của 1 trong 16 cung hoặc 'trung'
  state?: string; // Miếu, Vượng, Tướng, Hưu, Tù, Tử, Phế...
  description?: string;
}

export interface ThaiAtPalaceInfo {
  id: string;
  name: string;
  palaceNum?: number; // Biệt số Cửu Cung (1..9) nếu là Chính cung hoặc Trung cung
  stars: ThaiAtStar[];
  isMenh: boolean;
  isThan: boolean;
  batMon?: string; // Khai, Hưu, Sinh, Thương, Đỗ, Cảnh, Tử, Kinh
  cungPhu?: string; // Tên 12 cung vòng đời
  phiLocAges?: number[];
  phiMaAges?: number[];
  hanDuongCuu?: number[];
  hanBachLuc?: number[];
}

export interface ThaiAtPillarInfo {
  label: string; // Năm, Tháng, Ngày, Giờ
  can: string;
  chi: string;
  ganZhi: string;
  napAm: string;
  napAmElement: string;
  canScore: number;
  chiScore: number;
  napAmScore: number;
  totalScore: number;
}

export interface ThaiAtHexagramInfo {
  number: number; // 1-64
  name: string;
  upperTrigram: string;
  lowerTrigram: string;
  element: string;
  meaning: string;
  movingLine?: number; // Hào động (1-6) nếu có
  changedHexagramName?: string;
}

export interface ThaiAtToanAnalysis {
  chuToan: number;
  khachToan: number;
  dinhToan: number;
  chuNature: string; // Thuần Dương / Thuần Âm / Trùng Dương / Trùng Âm / Tạp Dương / Tạp Âm / Hòa / Vô Thiên / Vô Địa / Vô Nhân
  khachNature: string;
  dinhNature: string;
  chuHoa: boolean;
  khachHoa: boolean;
  tamTaiWarnings: string[];
  nguAmChu: string;
  nguAmKhach: string;
  winnerSummary: string;
}

export interface ThaiAtPhiLocMa {
  canTuoi: string;
  element: string;
  startNum: number;
  startChi: string;
  startPalaceId: string;
  locChu: string;
  locSchedule: { age: number; chi: string; palaceId: string }[];
  maSchedule: { age: number; chi: string; palaceId: string }[];
  locMaGiaoTriPalaceId?: string;
}

export interface ThaiAtHanPeriod {
  age: number;
  chi: string;
  palaceId: string;
}

export interface ThaiAtNguVanLucKhi {
  yearCanChi: string;
  trungVan: string; // Giáp Kỷ hóa Thổ...
  thaiThieu: string; // Thái Cung / Thiếu Thương...
  vanStatus: 'Thái Quá' | 'Bất Cập';
  tuThien: string;
  taiTuyen: string;
  vanKhiRelation: string; // Thuận Hóa / Tiểu Nghịch / Thiên Hình / Bất Hòa / Tương Đồng / Bình
  thienPhuType?: string; // Thiên Phù / Tuế Hội / Đồng Thiên Phù / Đồng Tuế Hội / Thái Ất Thiên Phù
}

export interface ThaiAtChart {
  // Thông số định danh & Tứ Trụ
  canchi: string;
  kyName: string;
  isClockwise: boolean; // Dương Nam, Âm Nữ đi thuận
  fourPillars: ThaiAtPillarInfo[];
  tichTrungCo: number;

  // Tuế Kể (Năm)
  tichTue: number;
  kyDu: number;
  nguyen: number; // 1..5
  cuc: number; // 1..72

  // Nguyệt Kể (Tháng)
  tichThang: number;
  nguyetKyDu: number;
  nguyenThang: number;
  cucThang: number;

  // Nhật Kể Nhân Mệnh (Ngày - Khối Dương)
  nhatKeKyDu: number;
  nguyenNgay: number;
  cucNgay: number;
  ngaySoGiapTySauDongChi: string;

  // Thời Kế (Giờ - Khối Dương/Âm theo Đông Chí/Hạ Chí)
  isYangTime: boolean;
  tichGio: number;
  cucGio: number;
  thoiKeThaiAtCung: string;

  // Tổng số & Toán
  ngayGioScore: number;
  tongSoKe: number;
  chuToan: number;
  khachToan: number;
  dinhToan: number;
  toanAnalysis: ThaiAtToanAnalysis;

  // Các sao chủ chốt (cung ID)
  thaiAtCung: string;
  thanKeCung: string;
  vanXuongCung: string;
  khachMucCung: string;
  keDinhCung: string;
  thaiTueCung: string;
  thanHopCung: string;
  thaiAmCung: string;
  phiPhuCung: string;

  // Cửa & Tướng Phát & 13 Thể thức
  batMonTrucSu: string;
  cuaDuTuongPhat: string[];
  cuuTinhTrucPhu: { star: string; palaceId: string; lucNghi: string }[];

  // Quẻ Dịch & Ngày Chịu Khí
  queDungNghiep: ThaiAtHexagramInfo;
  queLuuNien: ThaiAtHexagramInfo;
  ngayChiuKhi: string;
  soChiuKhi: number;

  // Phi Lộc - Phi Mã & Vận Hạn
  phiLoc: { age: number; chi: string; palaceId: string }[];
  phiMa: { age: number; chi: string; palaceId: string }[];
  locChu: string;
  phiLocMaInfo: ThaiAtPhiLocMa;
  hanDuongCuu: ThaiAtHanPeriod[];
  hanBachLuc: ThaiAtHanPeriod[];

  // Ngũ Vận Lục Khí
  nguVanLucKhi: ThaiAtNguVanLucKhi;

  // Các sao và cung
  stars: ThaiAtStar[];
  palaces: Record<string, ThaiAtPalaceInfo>;

  menhCung: string;
  thanCung: string;

  // Vận hạn
  daiVan: { startAge: number; endAge: number; palaceId: string; chi?: string }[];
  tieuVan: { year: number; age?: number; palaceId: string; chi?: string }[];

  // Thể thức và Luận Giải
  theThuc: string[];
  binhPhap: string;
}
