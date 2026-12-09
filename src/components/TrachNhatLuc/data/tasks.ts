import { DiaChi, normalizeCanChiName } from './canChi';
import { SeasonName, TrucName } from './lunarCalendar';
import { SpiritName, TaskDomainTag } from './starsAndSpirits';

export type TaskGroup =
  | 'Xây dựng & Động thổ'
  | 'Nhà cửa & Kho lẫm'
  | 'Nhà bếp & Tế lễ'
  | 'An sàng & Gia đạo';

export interface TaskDefinition {
  id: number;
  name: string;
  shortName: string;
  group: TaskGroup;
  domainTag: TaskDomainTag;
  description: string;
  // Standard list of Can Chi base auspicious days (each starts at 5 points)
  baseDays: string[];
  // Special matching modes from Chương 2
  specialRuleType?:
    | 'tu_tao_sequence'       // Vụ 3: 2 ngày hoặc 6 ngày liên tiếp
    | 'tu_tru_chi'            // Vụ 9: 4 chi Dần, Thân, Tị, Hợi (ưu tiên Bính Dần, Tân Tị, Kỷ Hợi, Mậu Thân)
    | 'lunar_day_door'        // Vụ 11: theo ngày âm lịch tháng đủ / tháng thiếu
    | 'seasonal_warehouse'    // Vụ 12: theo 4 mùa Xuân/Hạ/Thu/Đông
    | 'kitchen_month_chi'     // Vụ 17: 18 ngày căn bản HOẶC theo chi từng cặp tháng âm
    | 'an_sang_special';      // Vụ 20: Đại kỵ 8 sao + chế độ Giá Thú An Sàng
  priorityDays?: string[];    // e.g. Vụ 9 ưu tiên Bính Dần, Tân Tị, Kỷ Hợi, Mậu Thân
  seasonalBaseDays?: Record<SeasonName, string[]>;
  lunarDaysFullMonth?: number[];
  lunarDaysShortMonth?: number[];
  monthlyAltChis?: Record<number, DiaChi[]>;
  goodTrucs: TrucName[];
  badTrucs: TrucName[];
  goodSpirits: SpiritName[];
  badSpirits: SpiritName[];
  forbiddenDays?: string[];       // Đại kỵ Can Chi
  forbiddenMansions?: string[];   // Đại kỵ Nhị Thập Bát Tú (Vụ 20)
  notes: string[];
}

function list(raw: string[]): string[] {
  return raw.map(normalizeCanChiName);
}

export const DETAILED_TASKS: TaskDefinition[] = [
  {
    id: 1,
    name: 'Vụ 1: Đại Minh Nhật (Trăm việc đều tốt)',
    shortName: 'Đại Minh Nhật',
    group: 'Xây dựng & Động thổ',
    domainTag: 'chung',
    description:
      'Phàm muốn tạo ra một vật, xây dựng công trình, khởi động bất cứ việc chi đều nên chọn trong 21 ngày Đại Minh lúc Trời Đất khai thông, Thái Dương chiếu đến.',
    baseDays: list([
      'Tân Mùi', 'Nhâm Thân', 'Quý Dậu', 'Đinh Sửu', 'Kỷ Mẹo', 'Nhâm Ngọ',
      'Giáp Thân', 'Đinh Hợi', 'Nhâm Thìn', 'Ất Mùi', 'Nhâm Dần', 'Giáp Thìn',
      'Ất Tị', 'Bính Ngọ', 'Kỷ Dậu', 'Canh Tuất', 'Tân Hợi', 'Bính Thìn',
      'Kỷ Mùi', 'Canh Thân', 'Tân Dậu',
    ]),
    goodTrucs: ['Thành', 'Khai', 'Định'],
    badTrucs: ['Phá'],
    goodSpirits: ['Thiên Đức', 'Nguyệt Đức', 'Thiên Ân', 'Huỳnh Đạo'],
    badSpirits: ['Chánh Tứ Phế', 'Thiên Địa Chuyển Sát'],
    notes: [
      'Đại Minh là cái sáng rộng lớn lúc Trời Đất khai thông, trăm việc dùng ngày Đại Minh tất được sự tốt đến.',
    ],
  },
  {
    id: 2,
    name: 'Vụ 2: Khởi Tạo',
    shortName: 'Khởi Tạo',
    group: 'Xây dựng & Động thổ',
    domainTag: 'khoi_tao',
    description:
      'Khởi đầu chế tạo, xây đắp hay dựng nên một sự vật chi (cất nhà, đóng thuyền...) để thành công và thuận lợi về sau.',
    baseDays: list([
      'Kỷ Tị', 'Tân Mùi', 'Giáp Tuất', 'Ất Hợi', 'Ất Dậu',
      'Kỷ Dậu', 'Nhâm Tý', 'Ất Mẹo', 'Kỷ Mùi', 'Nhâm Thân',
    ]),
    goodTrucs: ['Thành', 'Khai'],
    badTrucs: ['Phá'],
    goodSpirits: ['Thiên Đức', 'Nguyệt Đức', 'Huỳnh Đạo'],
    badSpirits: ['Chánh Tứ Phế', 'Thiên Tặc', 'Địa Tặc'],
    notes: ['Nên chọn ngày gặp Trực Thành, Trực Khai thì rất tốt.'],
  },
  {
    id: 3,
    name: 'Vụ 3: Tu Tạo (8 ngày Đại Du Tu)',
    shortName: 'Tu Tạo',
    group: 'Xây dựng & Động thổ',
    domainTag: 'tu_tao',
    description:
      'Tu là sửa sang, sửa đổi, thêm bớt; Tạo là làm ra. Trong 8 ngày Đại Du Tu, các Hung Thần đều về chầu Thượng Đế, nhân đó nên sửa chữa không bị trở ngại.',
    baseDays: list([
      'Nhâm Tý', 'Quý Sửu', 'Bính Thìn', 'Đinh Tị',
      'Mậu Ngọ', 'Kỷ Mùi', 'Canh Thân', 'Tân Dậu',
    ]),
    specialRuleType: 'tu_tao_sequence',
    goodTrucs: ['Trừ', 'Định', 'Thành', 'Khai'],
    badTrucs: ['Phá'],
    goodSpirits: ['Thiên Đức', 'Nguyệt Đức', 'Huỳnh Đạo'],
    badSpirits: [],
    notes: [
      'Gồm chuỗi 2 ngày liên tiếp (Nhâm Tý – Quý Sửu) và chuỗi 6 ngày liên tiếp (Bính Thìn – Tân Dậu).',
      'Phải làm cho xong gọn trong 2 ngày hoặc 6 ngày liên tiếp đó, không nên để trễ lấn qua ngày khác.',
    ],
  },
  {
    id: 4,
    name: 'Vụ 4: Lợp Nhà, Che Mái, Làm Nóc',
    shortName: 'Lợp Nhà, Che Mái',
    group: 'Xây dựng & Động thổ',
    domainTag: 'lop_nha',
    description:
      'Lợp nhà, che hiên, che mái, làm mui ghe thuyền, làm các loại nóc để che mưa nắng gió.',
    baseDays: list([
      'Giáp Tý', 'Mậu Thìn', 'Quý Dậu', 'Mậu Dần', 'Kỷ Mẹo', 'Quý Mùi',
      'Giáp Thân', 'Ất Dậu', 'Mậu Tý', 'Kỷ Sửu', 'Canh Dần', 'Quý Tị',
      'Ất Mùi', 'Kỷ Hợi', 'Tân Sửu', 'Quý Mẹo', 'Giáp Thìn', 'Ất Tị',
      'Mậu Thân', 'Kỷ Dậu', 'Tân Hợi', 'Nhâm Tý', 'Giáp Dần',
    ]),
    goodTrucs: ['Thành', 'Khai', 'Định'],
    badTrucs: ['Phá', 'Nguy'],
    goodSpirits: ['Thiên Đức', 'Nguyệt Đức', 'Huỳnh Đạo'],
    badSpirits: ['Thiên Hỏa', 'Địa Hỏa', 'Thiên Tặc'],
    notes: ['Có 23 ngày tốt căn bản để lựa chọn lợp nhà, che mái, làm nóc.'],
  },
  {
    id: 5,
    name: 'Vụ 5: Động Đất Ban Nền (Động Thổ)',
    shortName: 'Động Đất Ban Nền',
    group: 'Xây dựng & Động thổ',
    domainTag: 'dong_tho',
    description:
      'Trước khi cất nhà hay xây dựng công trình phải dọn chỗ cuốc đào xới đất cho bằng phẳng để làm nền xây dựng.',
    baseDays: list([
      'Giáp Tý', 'Quý Dậu', 'Mậu Dần', 'Kỷ Mẹo', 'Canh Thìn', 'Tân Tị',
      'Giáp Thân', 'Bính Tuất', 'Giáp Ngọ', 'Bính Thân', 'Mậu Tuất',
      'Kỷ Hợi', 'Canh Tý', 'Giáp Thìn', 'Quý Sửu',
    ]),
    goodTrucs: ['Trừ', 'Định', 'Chấp', 'Thành', 'Khai'],
    badTrucs: ['Kiến', 'Phá', 'Bình', 'Thâu'],
    goodSpirits: ['Thiên Đức', 'Nguyệt Đức', 'Thiên Ân', 'Huỳnh Đạo', 'Nguyệt Không'],
    badSpirits: [
      'Thổ Ôn', 'Thổ Cấm', 'Thổ Phủ', 'Thổ Kỵ', 'Thiên Tặc',
      'Nguyệt Kiên Chuyển Sát', 'Thiên Địa Chuyển Sát', 'Cửu Thổ Quỷ',
    ],
    forbiddenDays: list(['Quý Mùi', 'Ất Mùi', 'Mậu Ngọ']),
    notes: [
      'Đây là vụ việc được dẫn làm thí dụ mẫu chi tiết trong Chương 1 (Tiết Kinh Trập & Xuân Phân 1983).',
      'Ngày Quý Mùi, Ất Mùi, Mậu Ngọ: Đại Kỵ Động Thổ.',
    ],
  },
  {
    id: 6,
    name: 'Vụ 6: Xây Đắp Nền, Tường',
    shortName: 'Xây Đắp Nền, Tường',
    group: 'Xây dựng & Động thổ',
    domainTag: 'xay_tuong',
    description:
      'Xây đắp nền nhà, dinh thự, chùa chiền hoặc xây đắp tường vách kiên cố.',
    baseDays: list([
      'Giáp Tý', 'Ất Sửu', 'Đinh Mẹo', 'Mậu Thìn', 'Canh Ngọ', 'Tân Mùi',
      'Kỷ Mẹo', 'Tân Tị', 'Giáp Thân', 'Ất Mùi', 'Đinh Dậu', 'Kỷ Hợi',
      'Bính Ngọ', 'Đinh Mùi', 'Nhâm Tý', 'Quý Sửu', 'Giáp Dần', 'Ất Mẹo',
      'Canh Thân', 'Tân Dậu',
    ]),
    goodTrucs: ['Trừ', 'Định', 'Chấp', 'Thành', 'Khai', 'Bế'],
    badTrucs: ['Kiến', 'Phá', 'Bình', 'Thâu'],
    goodSpirits: ['Thiên Đức', 'Nguyệt Đức', 'Nguyệt Không', 'Thiên Ân', 'Huỳnh Đạo', 'Phục Đoạn'],
    badSpirits: [
      'Thổ Ôn', 'Thổ Cấm', 'Thổ Phủ', 'Thổ Kỵ', 'Thiên Tặc',
      'Nguyệt Kiên Chuyển Sát', 'Thiên Địa Chuyển Sát', 'Cửu Thổ Quỷ',
    ],
    forbiddenDays: list(['Quý Mùi', 'Ất Mùi', 'Mậu Ngọ']),
    notes: [
      'Riêng vụ xây đắp tường vách rất nên gặp Phục Đoạn và Trực Bế.',
      'Kỵ làm vào 3 ngày: Quý Mùi, Ất Mùi, Mậu Ngọ (lưu ý Ất Mùi tuy có trong danh sách nhưng bị ghi kỵ ở cuối mục nên cần tránh).',
    ],
  },
  {
    id: 7,
    name: 'Vụ 7: Khởi Công Làm Giàn Gác',
    shortName: 'Làm Giàn Gác',
    group: 'Xây dựng & Động thổ',
    domainTag: 'gian_gac',
    description:
      'Làm giàn trò, giàn bếp, cất giàn xây dựng cao ốc, sàn gác, gác lửng, gác lầu.',
    baseDays: list([
      'Kỷ Tị', 'Tân Mùi', 'Giáp Tuất', 'Ất Hợi', 'Mậu Dần', 'Kỷ Mẹo',
      'Nhâm Ngọ', 'Giáp Thân', 'Ất Dậu', 'Mậu Tý', 'Canh Dần', 'Ất Mùi',
      'Kỷ Hợi', 'Nhâm Dần', 'Quý Mẹo', 'Bính Ngọ', 'Mậu Thân', 'Kỷ Dậu',
      'Nhâm Tý', 'Ất Mẹo', 'Kỷ Mùi', 'Canh Thân', 'Tân Dậu',
    ]),
    goodTrucs: ['Thành', 'Khai', 'Định'],
    badTrucs: ['Phá', 'Nguy'],
    goodSpirits: ['Thiên Đức', 'Nguyệt Đức', 'Nguyệt Không'],
    badSpirits: [
      'Chánh Tứ Phế', 'Thiên Tặc', 'Địa Tặc', 'Hỏa Tinh', 'Nguyệt Xung',
      'Tứ Tuyệt', 'Diệt Một', 'Thiên Địa Hoang Vu', 'Xích Khẩu',
      'Đại Không Vong', 'Tiểu Không Vong', 'Phủ Đầu Sát',
      'Mộc Mã Sát', 'Đao Chiến Sát', 'Phá Bại Nhật',
    ],
    notes: ['Cần đặc biệt tránh 15 Hung Sát được liệt kê trong Chương 2 Vụ 7.'],
  },
  {
    id: 8,
    name: 'Vụ 8: Đặt Táng',
    shortName: 'Đặt Táng',
    group: 'Xây dựng & Động thổ',
    domainTag: 'dat_tang',
    description: 'Ngày đặt đá táng để dựng cột, gắn cửa hoặc kê gác nền móng.',
    baseDays: list([
      'Giáp Tý', 'Ất Sửu', 'Bính Dần', 'Mậu Thìn', 'Kỷ Tị', 'Canh Ngọ',
      'Tân Mùi', 'Giáp Tuất', 'Ất Hợi', 'Mậu Dần', 'Kỷ Mẹo', 'Tân Tị',
      'Nhâm Ngọ', 'Quý Mùi', 'Giáp Thân', 'Đinh Hợi', 'Mậu Tý', 'Kỷ Sửu',
      'Canh Dần', 'Quý Tị', 'Ất Mùi', 'Đinh Dậu', 'Mậu Tuất', 'Kỷ Hợi',
      'Canh Tý', 'Nhâm Dần', 'Quý Mẹo', 'Bính Ngọ', 'Mậu Thân', 'Kỷ Dậu',
      'Nhâm Tý', 'Quý Sửu', 'Giáp Dần', 'Ất Mẹo', 'Bính Thìn', 'Đinh Tị',
      'Kỷ Mùi', 'Canh Thân', 'Tân Dậu',
    ]),
    goodTrucs: ['Mãn', 'Bình', 'Thành', 'Khai'],
    badTrucs: ['Phá'],
    goodSpirits: [
      'Thiên Đức', 'Nguyệt Đức', 'Thiên Đức Hợp', 'Nguyệt Đức Hợp',
      'Thiên Phúc', 'Thiên Phú', 'Thiên Hỷ', 'Thiên Ân', 'Nguyệt Ân',
    ],
    badSpirits: ['Chánh Tứ Phế', 'Thiên Tặc', 'Địa Tặc', 'Thiên Hỏa', 'Địa Hỏa'],
    notes: ['Gồm 39 ngày tốt căn bản, rất hợp 9 Kiết Thần và 4 Trực Mãn, Bình, Thành, Khai.'],
  },
  {
    id: 9,
    name: 'Vụ 9: Dựng Cột (Tứ Trụ)',
    shortName: 'Dựng Cột',
    group: 'Xây dựng & Động thổ',
    domainTag: 'dung_cot',
    description:
      'Đặt cột lên táng hoặc trồng cột. Chọn 4 ngày chi Tứ Trụ: Dần, Thân, Tị, Hợi; tốt nhất là Bính Dần, Tân Tị, Kỷ Hợi, Mậu Thân.',
    baseDays: [],
    specialRuleType: 'tu_tru_chi',
    priorityDays: list(['Bính Dần', 'Tân Tị', 'Kỷ Hợi', 'Mậu Thân']),
    goodTrucs: ['Mãn', 'Bình', 'Thành', 'Khai'],
    badTrucs: ['Phá'],
    goodSpirits: ['Thiên Đức', 'Nguyệt Đức', 'Huỳnh Đạo', 'Thiên Ân'],
    badSpirits: ['Chánh Tứ Phế', 'Thiên Hỏa', 'Địa Hỏa'],
    notes: [
      '4 ngày chi Dần, Thân, Tị, Hợi gọi là Tứ Trụ đều được tính ngày tốt căn bản (5 điểm).',
      'Riêng 4 ngày Bính Dần, Tân Tị, Kỷ Hợi, Mậu Thân được cộng thêm ưu tiên (+1 điểm Thượng Cát Tứ Trụ).',
      'Trong ngày dựng cột nếu kịp lúc gác đòn đông thì gác luôn, khỏi cần chọn ngày gác đòn đông riêng.',
    ],
  },
  {
    id: 10,
    name: 'Vụ 10: Gác Đòn Đông (Thượng Lương)',
    shortName: 'Gác Đòn Đông',
    group: 'Xây dựng & Động thổ',
    domainTag: 'don_dong',
    description:
      'Vụ hệ trọng nhất trong cất nhà vì Đòn Đông là rường nhà, chỗ cao thượng hơn hết của ngôi nhà giúp nhà ở yên ổn và thịnh tiến.',
    baseDays: list([
      'Giáp Tý', 'Ất Sửu', 'Đinh Mẹo', 'Mậu Thìn', 'Kỷ Tị', 'Canh Ngọ',
      'Tân Mùi', 'Nhâm Thân', 'Giáp Tuất', 'Bính Tý', 'Mậu Dần', 'Canh Thìn',
      'Nhâm Ngọ', 'Giáp Thân', 'Bính Tuất', 'Mậu Tý', 'Canh Dần', 'Giáp Ngọ',
      'Bính Thân', 'Đinh Dậu', 'Mậu Tuất', 'Kỷ Hợi', 'Canh Tý', 'Tân Sửu',
      'Nhâm Dần', 'Quý Mẹo', 'Ất Tị', 'Đinh Mùi', 'Kỷ Dậu', 'Tân Hợi',
      'Quý Sửu', 'Ất Mẹo', 'Đinh Tị', 'Kỷ Mùi', 'Tân Dậu', 'Quý Hợi',
    ]),
    goodTrucs: ['Mãn', 'Bình', 'Thành', 'Khai'],
    badTrucs: ['Phá'],
    goodSpirits: [
      'Thiên Đức', 'Nguyệt Đức', 'Thiên Đức Hợp', 'Nguyệt Đức Hợp',
      'Thiên Phúc', 'Thiên Phú', 'Thiên Hỷ', 'Thiên Ân', 'Nguyệt Ân',
    ],
    badSpirits: ['Chánh Tứ Phế', 'Thiên Tặc', 'Địa Tặc', 'Thiên Hỏa', 'Địa Hỏa'],
    notes: [
      'Gồm 36 ngày tốt căn bản.',
      'Chính xác gọi là Đòn Đông (trục ngang Đông–Tây của nhà tọa Nam hướng Bắc).',
      'Nếu dựng cột kịp gác đòn đông trong ngày dựng cột thì gác luôn vẫn tốt như thường.',
    ],
  },
  {
    id: 11,
    name: 'Vụ 11: Làm Cửa (Trổ Cửa, Gắn Cửa)',
    shortName: 'Làm Cửa',
    group: 'Nhà cửa & Kho lẫm',
    domainTag: 'lam_cua',
    description:
      'Làm cửa, trổ cửa, gắn cửa chọn theo ngày Âm lịch tùy tháng đủ (30 ngày) hay tháng thiếu (29 ngày).',
    baseDays: [],
    specialRuleType: 'lunar_day_door',
    lunarDaysFullMonth: [1, 2, 3, 7, 8, 12, 13, 14, 18, 19, 20, 24, 25, 29, 30],
    lunarDaysShortMonth: [1, 2, 6, 7, 11, 12, 13, 17, 18, 19, 23, 24, 28, 29],
    goodTrucs: ['Thành', 'Khai', 'Định'],
    badTrucs: ['Phá', 'Bế'],
    goodSpirits: ['Thiên Đức', 'Nguyệt Đức', 'Huỳnh Đạo'],
    badSpirits: ['Thiên Tặc', 'Địa Tặc'],
    forbiddenDays: list(['Canh Dần']),
    notes: [
      'Tháng đủ (30 ngày): chọn mùng 1, 2, 3, 7, 8, 12, 13, 14, 18, 19, 20, 24, 25, 29, 30 Âm lịch.',
      'Tháng thiếu (29 ngày): chọn mùng 1, 2, 6, 7, 11, 12, 13, 17, 18, 19, 23, 24, 28, 29 Âm lịch.',
      'Chú ý: Ngày Canh Dần chẳng nên làm cửa lớn.',
    ],
  },
  {
    id: 12,
    name: 'Vụ 12: Làm Kho Lẫm (Theo Mùa)',
    shortName: 'Làm Kho Lẫm',
    group: 'Nhà cửa & Kho lẫm',
    domainTag: 'kho_lam',
    description: 'Làm nhà kho để tàng trữ hàng hóa, vật phẩm — chọn ngày tốt tùy theo 4 mùa Xuân, Hạ, Thu, Đông.',
    baseDays: [],
    specialRuleType: 'seasonal_warehouse',
    seasonalBaseDays: {
      Xuân: list(['Kỷ Tị', 'Đinh Mùi', 'Đinh Tị']),
      Hạ: list(['Kỷ Tị', 'Giáp Ngọ']),
      Thu: list(['Ất Hợi', 'Nhâm Ngọ']),
      Đông: list(['Tân Mùi', 'Ất Hợi', 'Canh Dần', 'Nhâm Thìn', 'Ất Mùi', 'Bính Thìn']),
    },
    goodTrucs: ['Thành', 'Khai'],
    badTrucs: ['Phá'],
    goodSpirits: ['Thiên Đức', 'Nguyệt Đức', 'Thiên Phú'],
    badSpirits: ['Thiên Tặc', 'Địa Tặc'],
    notes: [
      'Xuân: Kỷ Tị, Đinh Mùi, Đinh Tị · Hạ: Kỷ Tị, Giáp Ngọ · Thu: Ất Hợi, Nhâm Ngọ · Đông: Tân Mùi, Ất Hợi, Canh Dần, Nhâm Thìn, Ất Mùi, Bính Thìn.',
      'Nên gặp ngày có Trực Thành, Trực Khai rất tốt cho việc làm kho vựa.',
    ],
  },
  {
    id: 13,
    name: 'Vụ 13: Sửa Chữa Kho Lẫm',
    shortName: 'Sửa Kho Lẫm',
    group: 'Nhà cửa & Kho lẫm',
    domainTag: 'kho_lam',
    description: 'Tu bổ lại kho, vựa chứa hàng hóa chỗ hư yếu cho kín đáo, bền chắc.',
    baseDays: list([
      'Giáp Tý', 'Ất Sửu', 'Bính Dần', 'Đinh Mẹo',
      'Nhâm Ngọ', 'Giáp Ngọ', 'Ất Mùi',
    ]),
    goodTrucs: ['Mãn'],
    badTrucs: ['Phá'],
    goodSpirits: ['Thiên Đức', 'Nguyệt Đức'],
    badSpirits: ['Thiên Tặc', 'Địa Tặc'],
    notes: ['Nên gặp ngày có Trực Mãn.'],
  },
  {
    id: 14,
    name: 'Vụ 14: Đem Ngũ Cốc Vào Kho',
    shortName: 'Nhập Kho Ngũ Cốc',
    group: 'Nhà cửa & Kho lẫm',
    domainTag: 'kho_lam',
    description: 'Mang gạo, nông sản, hàng hóa vào kho lẫm cất trữ cho yên ổn, khỏi bị khuấy phá hư hao.',
    baseDays: list([
      'Canh Ngọ', 'Kỷ Mẹo', 'Tân Tị', 'Nhâm Ngọ', 'Quý Mùi',
      'Ất Dậu', 'Kỷ Sửu', 'Canh Dần', 'Quý Mẹo',
    ]),
    goodTrucs: ['Mãn', 'Bình', 'Thâu'],
    badTrucs: ['Phá'],
    goodSpirits: ['Thiên Đức', 'Nguyệt Đức'],
    badSpirits: ['Thiên Tặc', 'Địa Tặc'],
    notes: ['Nên gặp Thiên Đức, Nguyệt Đức và các Trực Mãn, Bình, Thâu.'],
  },
  {
    id: 15,
    name: 'Vụ 15: Về Nhà Mới, Dời Chỗ Ở (Nhập Trạch)',
    shortName: 'Về Nhà Mới',
    group: 'Nhà cửa & Kho lẫm',
    domainTag: 'nhap_trach',
    description: 'Dọn vào nhà mới cất xong hoặc dời về chỗ ở mới (mới mua, mới sang, mới mướn).',
    baseDays: list([
      'Giáp Tý', 'Ất Sửu', 'Bính Dần', 'Mậu Thìn', 'Canh Ngọ', 'Đinh Sửu',
      'Mậu Dần', 'Ất Dậu', 'Canh Dần', 'Nhâm Thìn', 'Quý Tị', 'Ất Mùi',
      'Nhâm Dần', 'Quý Mẹo', 'Giáp Thìn', 'Bính Ngọ', 'Tân Hợi', 'Quý Sửu',
      'Bính Thìn', 'Đinh Tị', 'Nhâm Tuất',
    ]),
    goodTrucs: ['Thành', 'Khai', 'Định', 'Mãn'],
    badTrucs: ['Phá'],
    goodSpirits: ['Thiên Đức', 'Nguyệt Đức', 'Thiên Hỷ', 'Huỳnh Đạo', 'Thiên Ân'],
    badSpirits: ['Thiên Hỏa', 'Địa Hỏa', 'Thiên Tặc'],
    notes: ['Gồm 21 ngày tốt căn bản để dọn về nhà mới, dời chỗ ở.'],
  },
  {
    id: 16,
    name: 'Vụ 16: Làm Nhà Bếp hay Sửa Nhà Bếp',
    shortName: 'Làm / Sửa Nhà Bếp',
    group: 'Nhà bếp & Tế lễ',
    domainTag: 'bep',
    description: 'Xây dựng gian nhà Bếp hoặc sửa chữa nhà Bếp (khác với việc xây/đặt cái Bếp ở Vụ 17).',
    baseDays: list([
      'Bính Dần', 'Kỷ Tị', 'Tân Mùi', 'Mậu Dần', 'Kỷ Mẹo', 'Giáp Thân',
      'Ất Dậu', 'Nhâm Tý', 'Giáp Dần', 'Ất Mẹo', 'Kỷ Mùi', 'Canh Thân',
    ]),
    goodTrucs: ['Định', 'Thành', 'Khai'],
    badTrucs: ['Phá'],
    goodSpirits: ['Thiên Đức', 'Nguyệt Đức', 'Huỳnh Đạo'],
    badSpirits: ['Thiên Hỏa', 'Địa Hỏa', 'Hỏa Tinh'],
    notes: [
      'Nên gặp ngày có các Trực Định, Thành, Khai.',
      'Chú ý: Chớ lầm giữa Xây Nhà Bếp (Vụ 16) với Xây Bếp / Đặt Bếp (Vụ 17).',
    ],
  },
  {
    id: 17,
    name: 'Vụ 17: Xây Bếp, Đặt Bếp',
    shortName: 'Xây Bếp, Đặt Bếp',
    group: 'Nhà bếp & Tế lễ',
    domainTag: 'bep',
    description:
      'Xây bệ bếp, đặt bếp nấu ăn. Chọn trong 18 ngày tốt căn bản hoặc theo Địa Chi tương ứng từng cặp tháng Âm lịch.',
    baseDays: list([
      'Giáp Tý', 'Ất Sửu', 'Kỷ Tị', 'Canh Ngọ', 'Tân Mùi', 'Quý Dậu',
      'Giáp Tuất', 'Ất Hợi', 'Quý Mùi', 'Giáp Thân', 'Nhâm Thìn', 'Ất Mùi',
      'Tân Hợi', 'Quý Sửu', 'Giáp Dần', 'Ất Mẹo', 'Kỷ Mùi', 'Canh Thân',
    ]),
    specialRuleType: 'kitchen_month_chi',
    monthlyAltChis: {
      1: ['Tuất', 'Sửu'], 2: ['Tuất', 'Sửu'],
      3: ['Tý', 'Mẹo'], 4: ['Tý', 'Mẹo'],
      5: ['Dần', 'Tị'], 6: ['Dần', 'Tị'],
      7: ['Thìn', 'Mùi'], 8: ['Thìn', 'Mùi'],
      9: ['Ngọ', 'Dậu'], 10: ['Ngọ', 'Dậu'],
      11: ['Thân', 'Hợi'], 12: ['Thân', 'Hợi'],
    },
    goodTrucs: ['Định', 'Thành', 'Khai'],
    badTrucs: ['Phá'],
    goodSpirits: ['Thiên Đức', 'Nguyệt Đức', 'Huỳnh Đạo'],
    badSpirits: ['Thiên Hỏa', 'Địa Hỏa', 'Hỏa Tinh'],
    notes: [
      'Ngoài 18 ngày căn bản, còn có thể chọn theo tháng Âm: Tháng 1–2 (Tuất, Sửu), 3–4 (Tý, Mẹo), 5–6 (Dần, Tị), 7–8 (Thìn, Mùi), 9–10 (Ngọ, Dậu), 11–12 (Thân, Hợi).',
      'Về nâng cao: chọn ngày đặt bếp & giờ nhóm lửa còn căn cứ tuổi và Dụng Thần của nữ trạch chủ.',
    ],
  },
  {
    id: 18,
    name: 'Vụ 18: Thờ Phượng Táo Thần',
    shortName: 'Thờ Táo Thần',
    group: 'Nhà bếp & Tế lễ',
    domainTag: 'te_tu',
    description: 'Tế lễ ông Táo, lập trang thờ ông Táo trong gia đình.',
    baseDays: list([
      'Đinh Mẹo', 'Nhâm Thân', 'Quý Dậu', 'Giáp Tuất', 'Ất Hợi', 'Kỷ Mẹo',
      'Canh Thìn', 'Giáp Thân', 'Ất Dậu', 'Đinh Hợi', 'Kỷ Sửu', 'Đinh Dậu',
      'Quý Mẹo', 'Giáp Thìn', 'Bính Ngọ', 'Kỷ Dậu', 'Tân Hợi', 'Quý Sửu',
      'Ất Mẹo', 'Tân Dậu', 'Quý Hợi',
    ]),
    goodTrucs: ['Trừ', 'Thành', 'Khai'],
    badTrucs: ['Phá'],
    goodSpirits: ['Thiên Đức', 'Nguyệt Đức', 'Thiên Ân'],
    badSpirits: [],
    notes: ['Gồm 21 ngày tốt căn bản, nên gặp các Trực Trừ, Thành, Khai.'],
  },
  {
    id: 19,
    name: 'Vụ 19: Tạ Lễ Đất Đai (Tạ Thổ)',
    shortName: 'Tạ Lễ Đất Đai',
    group: 'Nhà bếp & Tế lễ',
    domainTag: 'te_tu',
    description: 'Tạ thổ, làm lễ cúng tạ đất đai sau khi xây dựng hoặc định kỳ.',
    baseDays: list([
      'Canh Ngọ', 'Đinh Sửu', 'Giáp Thân', 'Quý Tị',
      'Canh Tý', 'Đinh Mùi', 'Giáp Dần', 'Quý Hợi',
    ]),
    goodTrucs: ['Trừ', 'Thành', 'Khai', 'Định'],
    badTrucs: ['Phá'],
    goodSpirits: ['Thiên Đức', 'Nguyệt Đức', 'Thiên Ân'],
    badSpirits: ['Thổ Cấm', 'Thổ Kỵ'],
    notes: ['Gồm 8 ngày tốt căn bản chuyên cho lễ Tạ Thổ.'],
  },
  {
    id: 20,
    name: 'Vụ 20: Lót Giường (An Sàng & Giá Thú An Sàng)',
    shortName: 'Lót Giường (An Sàng)',
    group: 'An sàng & Gia đạo',
    domainTag: 'an_sang',
    description:
      'Đặt giường ngủ, đóng ráp giường, Giá Thú An Sàng (cưới gả), Thiên Cư Di Sàng (dời nhà), Lục Giáp An Sàng (thai sản), Cầu Tự Di Sàng.',
    baseDays: list([
      'Giáp Tý', 'Ất Sửu', 'Bính Dần', 'Đinh Mẹo', 'Kỷ Tị', 'Canh Ngọ',
      'Tân Mùi', 'Giáp Tuất', 'Bính Tý', 'Đinh Sửu', 'Canh Thìn', 'Tân Tị',
      'Ất Dậu', 'Bính Tuất', 'Đinh Hợi', 'Mậu Tý', 'Quý Tị', 'Đinh Dậu',
      'Mậu Tuất', 'Kỷ Hợi', 'Canh Tý', 'Nhâm Dần', 'Quý Mẹo', 'Giáp Thìn',
      'Ất Tị', 'Bính Ngọ', 'Giáp Dần', 'Ất Mẹo', 'Bính Thìn', 'Đinh Tị',
      'Mậu Ngọ', 'Kỷ Mùi', 'Tân Dậu', 'Nhâm Tuất',
    ]),
    specialRuleType: 'an_sang_special',
    goodTrucs: ['Khai', 'Nguy', 'Thành', 'Định'],
    badTrucs: ['Kiến', 'Phá', 'Bình', 'Thâu'],
    goodSpirits: [
      'Thiên Đức', 'Nguyệt Đức', 'Thiên Đức Hợp', 'Nguyệt Đức Hợp',
      'Thiên Hỷ', 'Huỳnh Đạo',
    ],
    badSpirits: [],
    forbiddenMansions: ['Tâm', 'Mão', 'Khuê', 'Lâu', 'Cơ', 'Vĩ', 'Sâm', 'Nguy'],
    notes: [
      'Rất hạp với Trực Khai, Trực Nguy (riêng Giá Thú An Sàng thêm Trực Thành, Định; tuyệt đối kỵ Trực Phá).',
      'ĐẠI KỴ 8 sao Nhị Thập Bát Tú: Tâm, Mão, Khuê, Lâu, Cơ, Vĩ, Sâm, Nguy (đặc biệt kỵ khi lót giường sinh đẻ).',
      'Đừng lầm Sao Nguy với Trực Nguy: Sao Nguy thì Kỵ lót giường, nhưng Trực Nguy thì Nên lót giường.',
      'Hỗ trợ bật chế độ Giá Thú An Sàng để luận Dụng Thần theo tuổi Chồng (Nguyên Thần Sinh Vượng, Quan Tinh, Ấn Thụ) & tuổi Vợ (Phu Tinh, Tử Tinh).',
    ],
  },
];

// Complete 83-item catalog from Chương 2 (verbatim index)
export interface CatalogItem {
  index: number;
  name: string;
  category: string;
  detailedTaskId?: number;
  note?: string;
}

export const FULL_83_CATALOG: CatalogItem[] = [
  { index: 1, name: 'Đại minh nhật', category: 'Xây dựng & Động thổ', detailedTaskId: 1 },
  { index: 2, name: 'Khởi tạo', category: 'Xây dựng & Động thổ', detailedTaskId: 2 },
  { index: 3, name: 'Tu tạo', category: 'Xây dựng & Động thổ', detailedTaskId: 3 },
  { index: 4, name: 'Lợp nhà, che mái, làm nóc', category: 'Xây dựng & Động thổ', detailedTaskId: 4 },
  { index: 5, name: 'Động thổ ban nền', category: 'Xây dựng & Động thổ', detailedTaskId: 5 },
  { index: 6, name: 'Xây đắp nền, tường', category: 'Xây dựng & Động thổ', detailedTaskId: 6 },
  { index: 7, name: 'Khởi công làm giàn gác', category: 'Xây dựng & Động thổ', detailedTaskId: 7 },
  { index: 8, name: 'Đặt táng', category: 'Xây dựng & Động thổ', detailedTaskId: 8 },
  { index: 9, name: 'Dựng cột', category: 'Xây dựng & Động thổ', detailedTaskId: 9 },
  { index: 10, name: 'Gác đòn đông', category: 'Xây dựng & Động thổ', detailedTaskId: 10 },
  { index: 11, name: 'Làm cửa', category: 'Nhà cửa & Kho lẫm', detailedTaskId: 11 },
  { index: 12, name: 'Làm kho lẫm', category: 'Nhà cửa & Kho lẫm', detailedTaskId: 12 },
  { index: 13, name: 'Sửa chữa kho lẫm', category: 'Nhà cửa & Kho lẫm', detailedTaskId: 13 },
  { index: 14, name: 'Đem ngũ cốc vào kho', category: 'Nhà cửa & Kho lẫm', detailedTaskId: 14 },
  { index: 15, name: 'Về nhà mới, dời chỗ ở', category: 'Nhà cửa & Kho lẫm', detailedTaskId: 15 },
  { index: 16, name: 'Làm nhà Bếp hay sửa nhà Bếp', category: 'Nhà bếp & Tế lễ', detailedTaskId: 16 },
  { index: 17, name: 'Xây Bếp', category: 'Nhà bếp & Tế lễ', detailedTaskId: 17 },
  { index: 18, name: 'Thờ phượng Táo Thần', category: 'Nhà bếp & Tế lễ', detailedTaskId: 18 },
  { index: 19, name: 'Tạ lễ đất đai', category: 'Nhà bếp & Tế lễ', detailedTaskId: 19 },
  { index: 20, name: 'Lót giường (An Sàng)', category: 'An sàng & Gia đạo', detailedTaskId: 20 },
  { index: 21, name: 'Nạp lễ cầu thân', category: 'Hôn nhân & Cưới gả' },
  { index: 22, name: 'Làm lễ hỏi, lễ cưới gả, lễ đưa rước dâu rể', category: 'Hôn nhân & Cưới gả' },
  { index: 23, name: 'Ngày Bất Tương nên cưới gả', category: 'Hôn nhân & Cưới gả' },
  { index: 24, name: 'Những tháng lợi hại cưới gả', category: 'Hôn nhân & Cưới gả' },
  { index: 25, name: 'Tháng sanh nam nữ kỵ cưới nhau', category: 'Hôn nhân & Cưới gả' },
  { index: 26, name: 'Tuổi con trai kỵ năm cưới vợ', category: 'Hôn nhân & Cưới gả' },
  { index: 27, name: 'Tuổi con gái kỵ năm lấy chồng', category: 'Hôn nhân & Cưới gả' },
  { index: 28, name: 'Chôn cất', category: 'Tang sự' },
  { index: 29, name: 'Xả tang', category: 'Tang sự' },
  { index: 30, name: 'Ngày Thần Trùng', category: 'Tang sự' },
  { index: 31, name: 'Xuất hành', category: 'Xuất hành & Sông nước' },
  { index: 32, name: 'Ngày tốt đi thuyền', category: 'Xuất hành & Sông nước' },
  { index: 33, name: 'Ngày kỵ đi thuyền', category: 'Xuất hành & Sông nước' },
  { index: 34, name: 'Đóng thuyền hay sửa chữa thuyền', category: 'Xuất hành & Sông nước' },
  { index: 35, name: 'Làm mui ghe thuyền', category: 'Xuất hành & Sông nước' },
  { index: 36, name: 'Hạ thủy thuyền mới', category: 'Xuất hành & Sông nước' },
  { index: 37, name: 'Khai trương, mở kho, nhập kho, lấy hay cất vật quý', category: 'Thương mại & Giao dịch' },
  { index: 38, name: 'Mua hàng bán hàng', category: 'Thương mại & Giao dịch' },
  { index: 39, name: 'Lập khế ước giao dịch', category: 'Thương mại & Giao dịch' },
  { index: 40, name: 'Đặt yên máy dệt', category: 'Thương mại & Giao dịch' },
  { index: 41, name: 'Đặt yên cối xay', category: 'Thương mại & Giao dịch' },
  { index: 42, name: 'Chia lãnh gia tài sản nghiệp', category: 'Thương mại & Giao dịch' },
  { index: 43, name: 'Mua ruộng đất, phòng nhà, sản vật', category: 'Thương mại & Giao dịch' },
  { index: 44, name: 'Cày ruộng, gieo giống', category: 'Nông nghiệp & Thủy lợi' },
  { index: 45, name: 'Ngâm thóc', category: 'Nông nghiệp & Thủy lợi' },
  { index: 46, name: 'Ương mạ', category: 'Nông nghiệp & Thủy lợi' },
  { index: 47, name: 'Trồng lúa', category: 'Nông nghiệp & Thủy lợi' },
  { index: 48, name: 'Gặt lúa', category: 'Nông nghiệp & Thủy lợi', note: 'Tác giả lưu ý tham khảo' },
  { index: 49, name: 'Đào giếng', category: 'Nông nghiệp & Thủy lợi' },
  { index: 50, name: 'Sửa giếng', category: 'Nông nghiệp & Thủy lợi' },
  { index: 51, name: 'Đào ao hồ', category: 'Nông nghiệp & Thủy lợi' },
  { index: 52, name: 'Khai thông hào rãnh', category: 'Nông nghiệp & Thủy lợi' },
  { index: 53, name: 'Làm cầu tiêu', category: 'Nông nghiệp & Thủy lợi' },
  { index: 54, name: 'Chặt cỏ phá đất', category: 'Nông nghiệp & Thủy lợi' },
  { index: 55, name: 'Vào núi đốn cây', category: 'Nông nghiệp & Thủy lợi', note: 'Tác giả lưu ý tham khảo' },
  { index: 56, name: 'Nạp nô tỳ', category: 'Đời sống & Công danh' },
  { index: 57, name: 'Kết màn may áo', category: 'Đời sống & Công danh' },
  { index: 58, name: 'Vẽ tượng, họa chân dung', category: 'Đời sống & Công danh' },
  { index: 59, name: 'Cạo tóc tiểu nhi', category: 'Đời sống & Công danh' },
  { index: 60, name: 'Nhập học', category: 'Đời sống & Công danh' },
  { index: 61, name: 'Lên quan lãnh chức', category: 'Đời sống & Công danh', note: 'Tác giả lưu ý tham khảo' },
  { index: 62, name: 'Thừa kế tước phong', category: 'Đời sống & Công danh' },
  { index: 63, name: 'Đi thi, ra ứng cử', category: 'Đời sống & Công danh' },
  { index: 64, name: 'Cho vay mượn', category: 'Đời sống & Công danh' },
  { index: 65, name: 'Thâu nợ', category: 'Đời sống & Công danh' },
  { index: 66, name: 'Làm tương', category: 'Đời sống & Công danh' },
  { index: 67, name: 'Làm rượu', category: 'Đời sống & Công danh' },
  { index: 68, name: 'Săn thú, lưới cá', category: 'Chăn nuôi & Y dược' },
  { index: 69, name: 'Nuôi tằm', category: 'Chăn nuôi & Y dược' },
  { index: 70, name: 'Mua lợn', category: 'Chăn nuôi & Y dược' },
  { index: 71, name: 'Làm chuồng lợn', category: 'Chăn nuôi & Y dược' },
  { index: 72, name: 'Sửa chuồng lợn', category: 'Chăn nuôi & Y dược' },
  { index: 73, name: 'Mua ngựa', category: 'Chăn nuôi & Y dược' },
  { index: 74, name: 'Làm chuồng ngựa', category: 'Chăn nuôi & Y dược' },
  { index: 75, name: 'Mua trâu', category: 'Chăn nuôi & Y dược' },
  { index: 76, name: 'Làm chuồng trâu', category: 'Chăn nuôi & Y dược' },
  { index: 77, name: 'Mua gà, ngỗng, vịt', category: 'Chăn nuôi & Y dược' },
  { index: 78, name: 'Làm chuồng gà, ngỗng, vịt', category: 'Chăn nuôi & Y dược' },
  { index: 79, name: 'Nạp chó', category: 'Chăn nuôi & Y dược' },
  { index: 80, name: 'Nạp mèo', category: 'Chăn nuôi & Y dược' },
  { index: 81, name: 'Cầu thầy trị bệnh', category: 'Chăn nuôi & Y dược' },
  { index: 82, name: 'Hốt thuốc', category: 'Chăn nuôi & Y dược', note: 'Tác giả lưu ý tham khảo' },
  { index: 83, name: 'Uống thuốc', category: 'Chăn nuôi & Y dược', note: 'Tác giả lưu ý tham khảo' },
];

export function getTaskById(id: number): TaskDefinition {
  return DETAILED_TASKS.find((t) => t.id === id) ?? DETAILED_TASKS[4];
}
