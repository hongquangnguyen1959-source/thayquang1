export type LinhPhuongTemplateId =
  | "ram-2027"
  | "ong-tao-2026"
  | "giao-thua-2027"
  | "tac-phuc-2027";

export type HexagramBars = [boolean, boolean, boolean, boolean, boolean, boolean];

export interface RadialArmState {
  id: string;
  label: string;
  angle: number;
  inner: HexagramBars;
  outer: HexagramBars;
}

export interface CornerHexState {
  id: "tl" | "tr" | "bl" | "br";
  label: string;
  cx: number;
  width: number;
  hasDot: boolean;
  upperBottomRowY: number;
  lowerStartY: number;
  dotY: number | null;
  upperBars: boolean[];
  lowerBars: boolean[];
}

export interface LinhPhuongTemplatePreset {
  id: LinhPhuongTemplateId;
  shortName: string;
  subtitle: string;
  baseImageUrl: string;
  previewImageUrl: string;
  defaultTitle: string;
  titleY: number;
  radialCx: number;
  radialCy: number;
  createDefaultRadials: () => RadialArmState[];
  createDefaultCorners: () => CornerHexState[];
}

export const LINH_PHUONG_TEMPLATES: LinhPhuongTemplatePreset[] = [
  {
    id: "ram-2027",
    shortName: "Rằm Tháng Giêng",
    subtitle: "Trăng Rằm & Trúc Xanh 2027",
    baseImageUrl: "/assets/linh-phuong-base-v5.png",
    previewImageUrl: "/assets/aistudio/lp_r_m_th_ng_gi_ng_2027_90636610.jpg",
    defaultTitle: "LINH PHƯƠNG RẰM THÁNG GIÊNG 2027",
    titleY: 248,
    radialCx: 815,
    radialCy: 1190,
    createDefaultRadials: () => [
      {
        id: "top",
        label: "Bắc / Chính Thượng (12h)",
        angle: 0,
        inner: [false, false, false, false, false, false],
        outer: [true, true, true, false, false, false],
      },
      {
        id: "ne",
        label: "Đông Bắc (1h30)",
        angle: 45,
        inner: [false, true, true, false, false, true],
        outer: [true, false, false, false, false, true],
      },
      {
        id: "right",
        label: "Đông / Hữu (3h)",
        angle: 90,
        inner: [true, false, false, true, false, false],
        outer: [true, true, false, true, false, false],
      },
      {
        id: "se",
        label: "Đông Nam (4h30)",
        angle: 135,
        inner: [false, false, true, false, true, false],
        outer: [false, false, true, false, true, false],
      },
      {
        id: "bottom",
        label: "Nam / Chính Hạ (6h)",
        angle: 180,
        inner: [false, true, false, true, true, true],
        outer: [false, true, true, true, true, true],
      },
      {
        id: "sw",
        label: "Tây Nam (7h30)",
        angle: 225,
        inner: [true, false, false, false, false, false],
        outer: [false, false, false, false, false, false],
      },
      {
        id: "left",
        label: "Tây / Tả (9h)",
        angle: 270,
        inner: [true, true, false, true, false, true],
        outer: [true, false, true, true, false, true],
      },
      {
        id: "nw",
        label: "Tây Bắc (10h30)",
        angle: 315,
        inner: [true, false, true, false, true, true],
        outer: [false, true, false, false, true, true],
      },
    ],
    createDefaultCorners: () => [
      {
        id: "tl",
        label: "Quẻ Góc Trên Trái (▲)",
        cx: 271,
        width: 120,
        hasDot: false,
        upperBottomRowY: 509,
        lowerStartY: 542,
        dotY: null,
        upperBars: [true, true, true],
        lowerBars: [false, true, false],
      },
      {
        id: "tr",
        label: "Quẻ Góc Trên Phải (▲)",
        cx: 1363,
        width: 120,
        hasDot: false,
        upperBottomRowY: 509,
        lowerStartY: 542,
        dotY: null,
        upperBars: [true, true, true],
        lowerBars: [false, true, false],
      },
      {
        id: "bl",
        label: "Quẻ Góc Dưới Trái (▼)",
        cx: 269,
        width: 120,
        hasDot: true,
        upperBottomRowY: 1796,
        lowerStartY: 1852,
        dotY: 1830,
        upperBars: [false, true, true],
        lowerBars: [false, true, false],
      },
      {
        id: "br",
        label: "Quẻ Góc Dưới Phải (▼)",
        cx: 1363,
        width: 120,
        hasDot: true,
        upperBottomRowY: 1796,
        lowerStartY: 1852,
        dotY: 1830,
        upperBars: [false, true, true],
        lowerBars: [false, true, false],
      },
    ],
  },
  {
    id: "ong-tao-2026",
    shortName: "Ông Công Ông Táo",
    subtitle: "Cá Chép & Gà Trống 2026",
    baseImageUrl: "/assets/templates/ong-tao-2026.png",
    previewImageUrl: "/assets/aistudio/LP__ng_T_o_2026_bff56a66.jpg",
    defaultTitle: "LINH PHƯƠNG CÚNG ÔNG CÔNG ÔNG TÁO 2026",
    titleY: 238,
    radialCx: 807,
    radialCy: 1176,
    createDefaultRadials: () => [
      {
        id: "top",
        label: "Bắc / Chính Thượng (12h)",
        angle: 0,
        inner: [false, false, true, true, true, false],
        outer: [false, false, false, false, false, false],
      },
      {
        id: "ne",
        label: "Đông Bắc (1h30)",
        angle: 45,
        inner: [false, false, true, true, true, false],
        outer: [true, false, true, false, false, true],
      },
      {
        id: "right",
        label: "Đông / Hữu (3h)",
        angle: 90,
        inner: [true, false, false, false, false, true],
        outer: [true, true, false, true, false, false],
      },
      {
        id: "se",
        label: "Đông Nam (4h30)",
        angle: 135,
        inner: [false, true, false, true, false, false],
        outer: [true, false, false, false, true, false],
      },
      {
        id: "bottom",
        label: "Nam / Chính Hạ (6h)",
        angle: 180,
        inner: [true, true, true, false, true, false],
        outer: [false, true, false, true, true, true],
      },
      {
        id: "sw",
        label: "Tây Nam (7h30)",
        angle: 225,
        inner: [false, false, false, true, true, true],
        outer: [false, false, true, false, false, false],
      },
      {
        id: "left",
        label: "Tây / Tả (9h)",
        angle: 270,
        inner: [true, false, true, false, true, true],
        outer: [true, false, false, true, false, true],
      },
      {
        id: "nw",
        label: "Tây Bắc (10h30)",
        angle: 315,
        inner: [false, true, true, false, false, false],
        outer: [false, true, true, false, true, true],
      },
    ],
    createDefaultCorners: () => [
      {
        id: "tl",
        label: "Quẻ Góc Trên Trái (▲)",
        cx: 264,
        width: 120,
        hasDot: false,
        upperBottomRowY: 495,
        lowerStartY: 528,
        dotY: null,
        upperBars: [false, false, false],
        lowerBars: [true, true, false],
      },
      {
        id: "tr",
        label: "Quẻ Góc Trên Phải (▲)",
        cx: 1355,
        width: 120,
        hasDot: false,
        upperBottomRowY: 495,
        lowerStartY: 528,
        dotY: null,
        upperBars: [false, false, false],
        lowerBars: [true, true, false],
      },
      {
        id: "bl",
        label: "Quẻ Góc Dưới Trái (▼)",
        cx: 261,
        width: 120,
        hasDot: true,
        upperBottomRowY: 1776,
        lowerStartY: 1834,
        dotY: 1814,
        upperBars: [true, true, false],
        lowerBars: [false, true, true],
      },
      {
        id: "br",
        label: "Quẻ Góc Dưới Phải (▼)",
        cx: 1355,
        width: 120,
        hasDot: true,
        upperBottomRowY: 1776,
        lowerStartY: 1834,
        dotY: 1813,
        upperBars: [true, true, false],
        lowerBars: [false, true, true],
      },
    ],
  },
  {
    id: "giao-thua-2027",
    shortName: "Cúng Giao Thừa",
    subtitle: "Hoa Mai Vàng Đón Tết 2027",
    baseImageUrl: "/assets/templates/giao-thua-2027.png",
    previewImageUrl: "/assets/aistudio/LP_giao_th_a_2027_6beb24b0.jpg",
    defaultTitle: "LINH PHƯƠNG CÚNG GIAO THỪA 2027",
    titleY: 234,
    radialCx: 811,
    radialCy: 1193,
    createDefaultRadials: () => [
      {
        id: "top",
        label: "Bắc / Chính Thượng (12h)",
        angle: 0,
        inner: [false, false, false, true, false, false],
        outer: [false, false, false, true, false, false],
      },
      {
        id: "ne",
        label: "Đông Bắc (1h30)",
        angle: 45,
        inner: [true, true, false, false, true, false],
        outer: [true, true, false, true, true, true],
      },
      {
        id: "right",
        label: "Đông / Hữu (3h)",
        angle: 90,
        inner: [true, false, true, false, false, false],
        outer: [true, false, true, false, true, false],
      },
      {
        id: "se",
        label: "Đông Nam (4h30)",
        angle: 135,
        inner: [true, false, false, true, true, true],
        outer: [true, false, false, false, false, false],
      },
      {
        id: "bottom",
        label: "Nam / Chính Hạ (6h)",
        angle: 180,
        inner: [false, false, true, true, true, false],
        outer: [false, false, false, false, true, true],
      },
      {
        id: "sw",
        label: "Tây Nam (7h30)",
        angle: 225,
        inner: [false, true, false, true, false, false],
        outer: [false, true, false, true, false, true],
      },
      {
        id: "left",
        label: "Tây / Tả (9h)",
        angle: 270,
        inner: [false, false, false, false, true, true],
        outer: [false, false, false, true, false, false],
      },
      {
        id: "nw",
        label: "Tây Bắc (10h30)",
        angle: 315,
        inner: [true, true, true, false, false, true],
        outer: [true, true, true, true, true, false],
      },
    ],
    createDefaultCorners: () => [
      {
        id: "tl",
        label: "Quẻ Góc Trên Trái (▲)",
        cx: 267,
        width: 120,
        hasDot: false,
        upperBottomRowY: 512,
        lowerStartY: 545,
        dotY: null,
        upperBars: [false, false, false],
        lowerBars: [true, true, true],
      },
      {
        id: "tr",
        label: "Quẻ Góc Trên Phải (▲)",
        cx: 1359,
        width: 120,
        hasDot: false,
        upperBottomRowY: 512,
        lowerStartY: 545,
        dotY: null,
        upperBars: [false, false, false],
        lowerBars: [true, true, true],
      },
      {
        id: "bl",
        label: "Quẻ Góc Dưới Trái (▼)",
        cx: 264,
        width: 120,
        hasDot: true,
        upperBottomRowY: 1793,
        lowerStartY: 1850,
        dotY: 1830,
        upperBars: [true, true, true],
        lowerBars: [true, false, false, false, false],
      },
      {
        id: "br",
        label: "Quẻ Góc Dưới Phải (▼)",
        cx: 1359,
        width: 120,
        hasDot: true,
        upperBottomRowY: 1793,
        lowerStartY: 1850,
        dotY: 1830,
        upperBars: [true, true, true],
        lowerBars: [true, false, false, false, false],
      },
    ],
  },
  {
    id: "tac-phuc-2027",
    shortName: "Tác Phúc 2027",
    subtitle: "Chùa Một Cột Cổ Kính 2027",
    baseImageUrl: "/assets/templates/tac-phuc-2027.png",
    previewImageUrl: "/assets/aistudio/lp_T_C_PH_C_2027_f71592bd.jpg",
    defaultTitle: "LINH PHƯƠNG TÁC PHÚC NĂM 2027",
    titleY: 224,
    radialCx: 832,
    radialCy: 1163,
    createDefaultRadials: () => [
      {
        id: "top",
        label: "Bắc / Chính Thượng (12h)",
        angle: 0,
        inner: [false, false, false, false, false, false],
        outer: [true, false, false, false, true, false],
      },
      {
        id: "ne",
        label: "Đông Bắc (1h30)",
        angle: 45,
        inner: [false, true, false, false, true, false],
        outer: [false, true, true, true, false, false],
      },
      {
        id: "right",
        label: "Đông / Hữu (3h)",
        angle: 90,
        inner: [false, false, true, false, false, true],
        outer: [false, false, true, true, true, false],
      },
      {
        id: "se",
        label: "Đông Nam (4h30)",
        angle: 135,
        inner: [true, false, false, true, false, false],
        outer: [false, false, false, true, false, true],
      },
      {
        id: "bottom",
        label: "Nam / Chính Hạ (6h)",
        angle: 180,
        inner: [true, false, true, true, false, true],
        outer: [true, true, true, false, false, false],
      },
      {
        id: "sw",
        label: "Tây Nam (7h30)",
        angle: 225,
        inner: [true, true, false, true, true, false],
        outer: [true, true, false, false, true, true],
      },
      {
        id: "left",
        label: "Tây / Tả (9h)",
        angle: 270,
        inner: [false, false, false, false, false, false],
        outer: [true, false, false, true, false, false],
      },
      {
        id: "nw",
        label: "Tây Bắc (10h30)",
        angle: 315,
        inner: [true, true, true, true, true, true],
        outer: [true, false, true, false, false, true],
      },
    ],
    createDefaultCorners: () => [
      {
        id: "tl",
        label: "Quẻ Góc Trên Trái (▲)",
        cx: 289,
        width: 120,
        hasDot: false,
        upperBottomRowY: 482,
        lowerStartY: 515,
        dotY: null,
        upperBars: [true, true, true],
        lowerBars: [true, false, false],
      },
      {
        id: "tr",
        label: "Quẻ Góc Trên Phải (▲)",
        cx: 1380,
        width: 120,
        hasDot: false,
        upperBottomRowY: 482,
        lowerStartY: 515,
        dotY: null,
        upperBars: [true, true, true],
        lowerBars: [true, false, false],
      },
      {
        id: "bl",
        label: "Quẻ Góc Dưới Trái (▼)",
        cx: 286,
        width: 120,
        hasDot: true,
        upperBottomRowY: 1783,
        lowerStartY: 1836,
        dotY: 1819,
        upperBars: [true, false, true, true],
        lowerBars: [true, false, true, false],
      },
      {
        id: "br",
        label: "Quẻ Góc Dưới Phải (▼)",
        cx: 1380,
        width: 120,
        hasDot: true,
        upperBottomRowY: 1784,
        lowerStartY: 1836,
        dotY: 1819,
        upperBars: [true, false, true, true],
        lowerBars: [true, false, true, false],
      },
    ],
  },
];

export const getTemplatePreset = (id: string): LinhPhuongTemplatePreset =>
  LINH_PHUONG_TEMPLATES.find((t) => t.id === id) || LINH_PHUONG_TEMPLATES[0];
