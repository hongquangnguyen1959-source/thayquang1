import React, { useState, useMemo } from "react";
import { Compass, Sparkles, RefreshCw, Send, ShieldAlert, Award, Home, Info, Layers, Zap } from "lucide-react";
import { Solar } from "lunar-javascript";
import { CopyableMarkdown } from "../CopyableMarkdown";
import { ensureAiDisclaimer, stripAiDisclaimer, AI_DISCLAIMER_HEADER } from "../../constants/ai";
import { getApiUrl } from "../../utils/apiConfig";
import { handleAIError } from "../../utils/aiErrorHandler";

interface HuyenKhongTabProps {
  onRequireApiKey?: () => void;
  selectedModel?: string;
  userApiKey?: string;
}

// 24 Sơn Hướng (24 Mountains) Definition
export interface Mountain {
  id: number;
  name: string;
  palaceId: number; // 1..9
  palaceName: string;
  yuan: "Địa" | "Thiên" | "Nhân";
  polarity: "+" | "-";
  degreeCenter: number;
  degreeStart: number;
  degreeEnd: number;
}

export const MOUNTAINS_24: Mountain[] = [
  // Bắc (Khảm - 1)
  { id: 0, name: "Nhâm", palaceId: 1, palaceName: "Bắc (Khảm)", yuan: "Địa", polarity: "+", degreeCenter: 345, degreeStart: 337.5, degreeEnd: 352.5 },
  { id: 1, name: "Tý", palaceId: 1, palaceName: "Bắc (Khảm)", yuan: "Thiên", polarity: "-", degreeCenter: 0, degreeStart: 352.5, degreeEnd: 7.5 },
  { id: 2, name: "Quý", palaceId: 1, palaceName: "Bắc (Khảm)", yuan: "Nhân", polarity: "-", degreeCenter: 15, degreeStart: 7.5, degreeEnd: 22.5 },
  // Đông Bắc (Cấn - 8)
  { id: 3, name: "Sửu", palaceId: 8, palaceName: "Đông Bắc (Cấn)", yuan: "Địa", polarity: "-", degreeCenter: 30, degreeStart: 22.5, degreeEnd: 37.5 },
  { id: 4, name: "Cấn", palaceId: 8, palaceName: "Đông Bắc (Cấn)", yuan: "Thiên", polarity: "+", degreeCenter: 45, degreeStart: 37.5, degreeEnd: 52.5 },
  { id: 5, name: "Dần", palaceId: 8, palaceName: "Đông Bắc (Cấn)", yuan: "Nhân", polarity: "+", degreeCenter: 60, degreeStart: 52.5, degreeEnd: 67.5 },
  // Đông (Chấn - 3)
  { id: 6, name: "Giáp", palaceId: 3, palaceName: "Đông (Chấn)", yuan: "Địa", polarity: "+", degreeCenter: 75, degreeStart: 67.5, degreeEnd: 82.5 },
  { id: 7, name: "Mão", palaceId: 3, palaceName: "Đông (Chấn)", yuan: "Thiên", polarity: "-", degreeCenter: 90, degreeStart: 82.5, degreeEnd: 97.5 },
  { id: 8, name: "Ất", palaceId: 3, palaceName: "Đông (Chấn)", yuan: "Nhân", polarity: "-", degreeCenter: 105, degreeStart: 97.5, degreeEnd: 112.5 },
  // Đông Nam (Tốn - 4)
  { id: 9, name: "Thìn", palaceId: 4, palaceName: "Đông Nam (Tốn)", yuan: "Địa", polarity: "-", degreeCenter: 120, degreeStart: 112.5, degreeEnd: 127.5 },
  { id: 10, name: "Tốn", palaceId: 4, palaceName: "Đông Nam (Tốn)", yuan: "Thiên", polarity: "+", degreeCenter: 135, degreeStart: 127.5, degreeEnd: 142.5 },
  { id: 11, name: "Tị", palaceId: 4, palaceName: "Đông Nam (Tốn)", yuan: "Nhân", polarity: "+", degreeCenter: 150, degreeStart: 142.5, degreeEnd: 157.5 },
  // Nam (Ly - 9)
  { id: 12, name: "Bính", palaceId: 9, palaceName: "Nam (Ly)", yuan: "Địa", polarity: "+", degreeCenter: 165, degreeStart: 157.5, degreeEnd: 172.5 },
  { id: 13, name: "Ngọ", palaceId: 9, palaceName: "Nam (Ly)", yuan: "Thiên", polarity: "-", degreeCenter: 180, degreeStart: 172.5, degreeEnd: 187.5 },
  { id: 14, name: "Đinh", palaceId: 9, palaceName: "Nam (Ly)", yuan: "Nhân", polarity: "-", degreeCenter: 195, degreeStart: 187.5, degreeEnd: 202.5 },
  // Tây Nam (Khôn - 2)
  { id: 15, name: "Mùi", palaceId: 2, palaceName: "Tây Nam (Khôn)", yuan: "Địa", polarity: "-", degreeCenter: 210, degreeStart: 202.5, degreeEnd: 217.5 },
  { id: 16, name: "Khôn", palaceId: 2, palaceName: "Tây Nam (Khôn)", yuan: "Thiên", polarity: "+", degreeCenter: 225, degreeStart: 217.5, degreeEnd: 232.5 },
  { id: 17, name: "Thân", palaceId: 2, palaceName: "Tây Nam (Khôn)", yuan: "Nhân", polarity: "+", degreeCenter: 240, degreeStart: 232.5, degreeEnd: 247.5 },
  // Tây (Đoài - 7)
  { id: 18, name: "Canh", palaceId: 7, palaceName: "Tây (Đoài)", yuan: "Địa", polarity: "+", degreeCenter: 255, degreeStart: 247.5, degreeEnd: 262.5 },
  { id: 19, name: "Dậu", palaceId: 7, palaceName: "Tây (Đoài)", yuan: "Thiên", polarity: "-", degreeCenter: 270, degreeStart: 262.5, degreeEnd: 277.5 },
  { id: 20, name: "Tân", palaceId: 7, palaceName: "Tây (Đoài)", yuan: "Nhân", polarity: "-", degreeCenter: 285, degreeStart: 277.5, degreeEnd: 292.5 },
  // Tây Bắc (Càn - 6)
  { id: 21, name: "Tuất", palaceId: 6, palaceName: "Tây Bắc (Càn)", yuan: "Địa", polarity: "-", degreeCenter: 300, degreeStart: 292.5, degreeEnd: 307.5 },
  { id: 22, name: "Càn", palaceId: 6, palaceName: "Tây Bắc (Càn)", yuan: "Thiên", polarity: "+", degreeCenter: 315, degreeStart: 307.5, degreeEnd: 322.5 },
  { id: 23, name: "Hợi", palaceId: 6, palaceName: "Tây Bắc (Càn)", yuan: "Nhân", polarity: "+", degreeCenter: 330, degreeStart: 322.5, degreeEnd: 337.5 },
];

// Flying order path in Lo Shu (Center -> NW -> W -> NE -> S -> N -> SW -> E -> SE)
export const LO_SHU_PATH = [5, 6, 7, 8, 9, 1, 2, 3, 4];

// Info on 9 Stars
export const STARS_INFO: Record<number, { name: string; element: string; nature: "Cát" | "Hung" | "Đại Hung"; color: string; desc: string }> = {
  1: { name: "Nhất Bạch Tham Lang", element: "Thủy", nature: "Cát", color: "text-blue-600 dark:text-blue-400", desc: "Vượng tài lộc, đào hoa, nhân duyên, danh vọng" },
  2: { name: "Nhị Hắc Cự Môn", element: "Thổ", nature: "Hung", color: "text-amber-800 dark:text-amber-500", desc: "Bệnh tật, ốm đau, suy thoái, tổn đinh" },
  3: { name: "Tam Bích Lộc Tồn", element: "Mộc", nature: "Hung", color: "text-emerald-700 dark:text-emerald-500", desc: "Tranh chấp, thị phi, cãi vã, kiện tụng" },
  4: { name: "Tứ Lục Văn Xương", element: "Mộc", nature: "Cát", color: "text-teal-600 dark:text-teal-400", desc: "Học hành, đỗ đạt, thi cử, nghệ thuật" },
  5: { name: "Ngũ Hoàng Liêm Trinh", element: "Thổ", nature: "Đại Hung", color: "text-red-600 dark:text-red-500 font-black", desc: "Đại tai họa, rủi ro, xui xẻo, bệnh nặng" },
  6: { name: "Lục Bạch Vũ Khúc", element: "Kim", nature: "Cát", color: "text-slate-600 dark:text-slate-300", desc: "Quyền lực, quan lộc, thiên tài, lãnh đạo" },
  7: { name: "Thất Xích Phá Quân", element: "Kim", nature: "Hung", color: "text-orange-600 dark:text-orange-400", desc: "Thất thoát, trộm cắp, hỏa tai, mổ xẻ" },
  8: { name: "Bát Bạch Tả Phù", element: "Thổ", nature: "Cát", color: "text-yellow-600 dark:text-yellow-400", desc: "Vượng tài lộc, điền sản, bình an (Vượng Vận 8)" },
  9: { name: "Cửu Tử Hữu Bật", element: "Hỏa", nature: "Cát", color: "text-purple-600 dark:text-purple-400", desc: "Hỷ sự, danh tiếng, phát tài (Đương Vận 9)" },
};

export const PALACE_NAMES: Record<number, { name: string; code: string; element: string }> = {
  1: { name: "Bắc", code: "Khảm", element: "Thủy" },
  2: { name: "Tây Nam", code: "Khôn", element: "Thổ" },
  3: { name: "Đông", code: "Chấn", element: "Mộc" },
  4: { name: "Đông Nam", code: "Tốn", element: "Mộc" },
  5: { name: "Trung Cung", code: "Trung", element: "Thổ" },
  6: { name: "Tây Bắc", code: "Càn", element: "Kim" },
  7: { name: "Tây", code: "Đoài", element: "Kim" },
  8: { name: "Đông Bắc", code: "Cấn", element: "Thổ" },
  9: { name: "Nam", code: "Ly", element: "Hỏa" },
};

// Calculate 9 Palace Chart for Period, Mountain, Facing, Annual, and Monthly
export function calculateFlyingStarChart(
  period: number,
  facingMountainId: number,
  year: number = 2026,
  month: number = 6
) {
  const facingMountain = MOUNTAINS_24[facingMountainId];
  const sittingMountainId = (facingMountainId + 12) % 24;
  const sittingMountain = MOUNTAINS_24[sittingMountainId];

  // 1. Period Stars (Vận Tinh)
  const periodChart: Record<number, number> = {};
  LO_SHU_PATH.forEach((palace, index) => {
    let star = (period + index - 1) % 9 + 1;
    periodChart[palace] = star;
  });

  // Base Mountain & Facing Stars in Center
  const mountainBaseStar = periodChart[sittingMountain.palaceId];
  const facingBaseStar = periodChart[facingMountain.palaceId];

  // Determine Mountain Star Fly Polarity
  const getStarPolarity = (baseStar: number, yuan: "Địa" | "Thiên" | "Nhân") => {
    let targetPalaceId = baseStar;
    // If base star is 5 (Trung Cung), in Period 9 or other periods, 5 matches current period or sitting palace
    if (baseStar === 5) {
      targetPalaceId = period >= 6 ? 8 : 2; // In Vận 6-9, 5 uses Cấn (8); in Vận 1-5 uses Khôn (2)
    }
    // Find mountain in target Palace with matching Yuan
    const matchMountain = MOUNTAINS_24.find(m => m.palaceId === targetPalaceId && m.yuan === yuan);
    return matchMountain ? matchMountain.polarity : "+";
  };

  const mountainPolarity = getStarPolarity(mountainBaseStar, facingMountain.yuan);
  const facingPolarity = getStarPolarity(facingBaseStar, facingMountain.yuan);

  // Helper to fly stars in 9 palaces (1..9)
  const flyStar = (baseStar: number, index: number, polarity: "+" | "-") => {
    const step = polarity === "+" ? index : -index;
    const mod = (baseStar - 1 + step) % 9;
    return mod < 0 ? mod + 10 : mod + 1;
  };

  // 2. Mountain Stars (Sơn Tinh Bàn)
  const mountainChart: Record<number, number> = {};
  LO_SHU_PATH.forEach((palace, index) => {
    mountainChart[palace] = flyStar(mountainBaseStar, index, mountainPolarity);
  });

  // 3. Facing Stars (Hướng Tinh Bàn)
  const facingChart: Record<number, number> = {};
  LO_SHU_PATH.forEach((palace, index) => {
    facingChart[palace] = flyStar(facingBaseStar, index, facingPolarity);
  });

  // 4a. Annual Stars (Niên Tinh Bàn & Niên Sơn / Hướng Tinh)
  const annualCenterStar = ((11 - (year % 9) - 1) % 9) + 1;
  const annualChart: Record<number, number> = {};
  LO_SHU_PATH.forEach((palace, index) => {
    let star = (annualCenterStar + index - 1) % 9 + 1;
    annualChart[palace] = star;
  });

  // Annual Mountain & Facing Stars based on Annual Chart's Sitting & Facing palaces
  const annualMountainBaseStar = annualChart[sittingMountain.palaceId];
  const annualFacingBaseStar = annualChart[facingMountain.palaceId];

  const annualMountainPolarity = getStarPolarity(annualMountainBaseStar, sittingMountain.yuan);
  const annualFacingPolarity = getStarPolarity(annualFacingBaseStar, facingMountain.yuan);

  const annualMountainChart: Record<number, number> = {};
  LO_SHU_PATH.forEach((palace, index) => {
    annualMountainChart[palace] = flyStar(annualMountainBaseStar, index, annualMountainPolarity);
  });

  const annualFacingChart: Record<number, number> = {};
  LO_SHU_PATH.forEach((palace, index) => {
    annualFacingChart[palace] = flyStar(annualFacingBaseStar, index, annualFacingPolarity);
  });

  // 4b. Monthly Stars (Nguyệt Tinh Bàn & Nguyệt Sơn / Hướng Tinh)
  const yearBranch = ((year - 4) % 12 + 12) % 12; // 0: Tý, 1: Sửu, 2: Dần, ...
  let month1BaseStar = 2; // Default Tứ Sinh (Dần, Thân, Tị, Hợi)
  if ([0, 3, 6, 9].includes(yearBranch)) {
    month1BaseStar = 8; // Tứ Chánh (Tý, Ngọ, Mão, Dậu)
  } else if ([1, 4, 7, 10].includes(yearBranch)) {
    month1BaseStar = 5; // Tứ Mộ (Thìn, Tuất, Sửu, Mùi)
  }

  // Monthly Center Star moves backwards each month (Cửu tinh nghịch hành)
  const monthlyCenterStar = ((month1BaseStar - (month - 1) - 1) % 9 + 9) % 9 + 1;
  const monthlyChart: Record<number, number> = {};
  LO_SHU_PATH.forEach((palace, index) => {
    let star = (monthlyCenterStar + index - 1) % 9 + 1;
    monthlyChart[palace] = star;
  });

  const monthlyMountainBaseStar = monthlyChart[sittingMountain.palaceId];
  const monthlyFacingBaseStar = monthlyChart[facingMountain.palaceId];

  const monthlyMountainPolarity = getStarPolarity(monthlyMountainBaseStar, sittingMountain.yuan);
  const monthlyFacingPolarity = getStarPolarity(monthlyFacingBaseStar, facingMountain.yuan);

  const monthlyMountainChart: Record<number, number> = {};
  LO_SHU_PATH.forEach((palace, index) => {
    monthlyMountainChart[palace] = flyStar(monthlyMountainBaseStar, index, monthlyMountainPolarity);
  });

  const monthlyFacingChart: Record<number, number> = {};
  LO_SHU_PATH.forEach((palace, index) => {
    monthlyFacingChart[palace] = flyStar(monthlyFacingBaseStar, index, monthlyFacingPolarity);
  });

  // 5. Determine House Type (Thế Bàn)
  const sitMountainStarAtSit = mountainChart[sittingMountain.palaceId];
  const faceFacingStarAtFace = facingChart[facingMountain.palaceId];

  let houseType = "Bình Thường";
  let houseTypeDesc = "Cần phân tích kỹ phối hợp tinh bàn cụ thể cho từng cung phòng.";

  if (sitMountainStarAtSit === period && faceFacingStarAtFace === period) {
    houseType = "Vượng Sơn Vượng Hướng (Châu Ngô Hoàn Không)";
    houseTypeDesc = "Đinh Tài Lưỡng Vượng! Tốt cả về sức khỏe, gia đạo (nhân đinh) lẫn tài lộc, sự nghiệp.";
  } else if (mountainChart[facingMountain.palaceId] === period && facingChart[facingMountain.palaceId] === period) {
    houseType = "Song Tinh Đáo Hướng";
    houseTypeDesc = "Vượng Tài Tốn Đinh! Rất tốt cho kinh doanh làm ăn, phát tài lộc, nhưng cần chú ý sức khỏe gia đạo.";
  } else if (mountainChart[sittingMountain.palaceId] === period && facingChart[sittingMountain.palaceId] === period) {
    houseType = "Song Tinh Đáo Sơn";
    houseTypeDesc = "Vượng Đinh Tốn Tài! Rất tốt cho sức khỏe, con cái, nhân đinh, nhưng cần kích hoạt Thủy để vượng tài.";
  } else if (mountainChart[facingMountain.palaceId] === period && facingChart[sittingMountain.palaceId] === period) {
    houseType = "Thượng Sơn Hạ Thủy";
    houseTypeDesc = "Tổn Đinh Thất Tài! Cần điều chỉnh phong thủy, bố trí không gian hợp lý để cải tạo thế đất.";
  }

  return {
    period,
    facingMountain,
    sittingMountain,
    year,
    month,
    annualCenterStar,
    monthlyCenterStar,
    periodChart,
    mountainChart,
    facingChart,
    annualChart,
    annualMountainChart,
    annualFacingChart,
    monthlyChart,
    monthlyMountainChart,
    monthlyFacingChart,
    houseType,
    houseTypeDesc,
    mountainPolarity,
    facingPolarity,
    annualMountainPolarity,
    annualFacingPolarity,
    monthlyMountainPolarity,
    monthlyFacingPolarity,
  };
}

export function HuyenKhongTab({ onRequireApiKey, selectedModel = "gemini-3.8-flash", userApiKey = "" }: HuyenKhongTabProps) {
  const [period, setPeriod] = useState<number>(9); // Default Vận 9 (2024-2043)
  const [facingMountainId, setFacingMountainId] = useState<number>(13); // Default Ngọ (Nam)
  const [inputDegree, setInputDegree] = useState<string>("180");
  const [analysisYear, setAnalysisYear] = useState<number>(() => {
    try {
      return Solar.fromDate(new Date()).getLunar().getYear();
    } catch {
      return 2026;
    }
  });
  const [analysisMonth, setAnalysisMonth] = useState<number>(() => {
    try {
      return Math.abs(Solar.fromDate(new Date()).getLunar().getMonth());
    } catch {
      return 6;
    }
  });
  // Chart display mode state: "trach_ban" (Trạch Bàn Sơn Hướng), "nien_tinh" (Cửu Cung Niên Tinh Năm), "nguyet_tinh" (Cửu Cung Nguyệt Tinh Tháng)
  const [chartViewMode, setChartViewMode] = useState<"trach_ban" | "nien_tinh" | "nguyet_tinh">("trach_ban");
  const [selectedPalace, setSelectedPalace] = useState<number | null>(null);

  // AI Chat & Stream states
  const [aiAnalysis, setAiAnalysis] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [userQuestion, setUserQuestion] = useState<string>("");

  // Handle Degree Change
  const handleDegreeChange = (degStr: string) => {
    setInputDegree(degStr);
    const deg = parseFloat(degStr);
    if (!isNaN(deg)) {
      const normalized = ((deg % 360) + 360) % 360;
      const match = MOUNTAINS_24.find(m => {
        if (m.degreeStart > m.degreeEnd) {
          // Crosses 0 degree (Nhâm/Tý)
          return normalized >= m.degreeStart || normalized < m.degreeEnd;
        }
        return normalized >= m.degreeStart && normalized < m.degreeEnd;
      });
      if (match) {
        setFacingMountainId(match.id);
      }
    }
  };

  const handleMountainSelect = (mId: number) => {
    setFacingMountainId(mId);
    setInputDegree(MOUNTAINS_24[mId].degreeCenter.toString());
  };

  // Compute Flying Star Chart
  const chartData = useMemo(() => {
    return calculateFlyingStarChart(period, facingMountainId, analysisYear, analysisMonth);
  }, [period, facingMountainId, analysisYear, analysisMonth]);

  // Handle AI Analysis Stream
  const handleAnalyze = async (customPrompt?: string, forceReset = false) => {
    const questionText = userQuestion.trim();
    const isFollowUp = !forceReset && Boolean(aiAnalysis.trim()) && Boolean(questionText);

    setIsAnalyzing(true);

    let prefixText = "";
    let promptText = customPrompt;

    if (isFollowUp) {
      prefixText = aiAnalysis + `\n\n---\n### 💬 Hỏi Đáp Tiếp Theo:\n**Gia chủ hỏi:** "${questionText}"\n\n`;
      setAiAnalysis(prefixText);
      setUserQuestion("");

      promptText = `Bạn là một đại sư cao cấp về Phong Thủy Huyền Không Phi Tinh. Dưới đây là toàn bộ lịch sử phân tích và trao đổi trước đó với gia chủ:

${aiAnalysis}

---
GIA CHỦ VỪA ĐẶT THÊM CÂU HỎI TIẾP THEO:
"${questionText}"

YÊU CẦU BẮT BUỘC:
1. Hãy trả lời TRỰC TIẾP, CHÍNH XÁC VÀ ĐÚNG VÀO TRỌNG TÂM câu hỏi tiếp theo ở trên.
2. Giữ văn phong đĩnh đạc, chuẩn phong thủy Huyền Không Phi Tinh, trích dẫn cổ thư nếu cần thiết.
3. Tuyệt đối KHÔNG lặp lại những nội dung đã trả lời ở phần trên. Đi thẳng vào giải đáp chi tiết cho câu hỏi mới để nối tiếp bài luận.`;
    } else if (!promptText) {
      if (forceReset) {
        setAiAnalysis("");
      } else if (!aiAnalysis) {
        setAiAnalysis("");
      }
      setUserQuestion("");

      const baseContext = `Bạn là một đại sư cao cấp về Phong Thủy Huyền Không Phi Tinh (Xuan Kong Fei Xing), tinh thông các bộ cổ thư kinh điển như:
- **Thẩm Thị Huyền Không Học** (沈氏玄空學 - Thẩm Trúc Nhu)
- **Huyền Không Bí Chỉ** (玄空秘旨)
- **Tử Bách Phú** (紫白賦) & **Trúc Tế Phú** (竹節賦)
- **Huyền Không Bản Nghĩa** & **Thành Môn Quyết**

Dữ liệu Tinh Bàn Huyền Không cho ngôi nhà:
- **Vận**: Vận ${chartData.period} (2024 - 2043 - Tam Nguyên Cửu Vận)
- **Hướng Nhà (Facing)**: Sơn ${chartData.facingMountain.name} (${chartData.facingMountain.palaceName}, góc ${inputDegree}°, Nguyên Sơn: ${chartData.facingMountain.yuan}, Hướng tinh bay: ${chartData.facingPolarity === '+' ? 'Thuận' : 'Nghịch'})
- **Tọa Nhà (Sitting)**: Sơn ${chartData.sittingMountain.name} (${chartData.sittingMountain.palaceName})
- **Năm Luận Giải**: Năm ${chartData.year} (Niên Tinh Trung Cung: Sao số ${chartData.annualCenterStar})
- **Tháng Luận Giải**: Tháng ${chartData.month} Âm Lịch (Tiết Khí) năm ${chartData.year} (Nguyệt Tinh Trung Cung: Sao số ${chartData.monthlyCenterStar})
- **Thế Bàn Tinh Bàn**: ${chartData.houseType} (${chartData.houseTypeDesc})

### Thông tin Cửu Cung Tinh Bàn:
${[4, 9, 2, 3, 5, 7, 8, 1, 6].map(pId => {
  const p = PALACE_NAMES[pId];
  const sStar = chartData.mountainChart[pId];
  const fStar = chartData.facingChart[pId];
  const pStar = chartData.periodChart[pId];
  const aStar = chartData.annualChart[pId];
  const mStar = chartData.monthlyChart[pId];
  const mSStar = chartData.monthlyMountainChart[pId];
  const mFStar = chartData.monthlyFacingChart[pId];
  return `- **Cung ${p.name} (${p.code})**: Sơn Tinh ${sStar} (${STARS_INFO[sStar].name}), Hướng Tinh ${fStar} (${STARS_INFO[fStar].name}), Vận Tinh ${pStar} | Niên Tinh năm ${chartData.year}: ${aStar} | Nguyệt Tinh tháng ${chartData.month}: ${mStar} (Nguyệt Sơn: ${mSStar}, Nguyệt Hướng: ${mFStar})`;
}).join("\n")}`;

      if (questionText) {
        promptText = `${baseContext}

### CÂU HỎI CỦA GIA CHỦ:
"${questionText}"

### YÊU CẦU TRẢ LỜI BẮT BUỘC:
1. Hãy trả lời TRỰC TIẾP, CHÍNH XÁC VÀ ĐÚNG VÀO TRỌNG TÂM ý của câu hỏi trên.
2. Tuyệt đối KHÔNG trả lời thêm, không phân tích các phòng hay các vấn đề ngoài phạm vi câu hỏi của gia chủ.
3. Sử dụng dữ liệu Cửu Cung Tinh Bàn và nguyên lý/khẩu quyết cổ thư liên quan trực tiếp đến nội dung hỏi để đưa ra câu trả lời rõ ràng, cô đọng và dễ hiểu.`;
      } else {
        promptText = `${baseContext}

### Yêu cầu luận giải chuyên sâu chuẩn Cổ Thư (dùng Markdown đẹp mắt):
YÊU CẦU QUAN TRỌNG: Hãy luận giải mạch lạc, khoa học, trích dẫn các khẩu quyết cổ thư phù hợp (Huyền Không Bí Chỉ, Tử Bách Phú...), đi thẳng vào trọng tâm và viết ĐẦY ĐỦ từ mục 1 đến mục 4 cùng Lời Kết:
1. **Tổng Quan Thế Bàn & Cát Hung cổ thư**: Đánh giá cục đất (${chartData.houseType}), lý thuyết "Sơn quản nhân đinh, Thủy quản tài lộc" theo Thẩm Thị Huyền Không Học.
2. **Luận Giải Cửu Cung & Bố Trí Phong Thủy**:
   - **Cửa Chính (Hướng Tinh & Cung Khí)**: Luận kết hợp Sơn - Hướng - Vận tinh tại hướng cửa, trích dẫn khẩu quyết cổ thư (nếu có) & phương pháp chiêu tài.
   - **Phòng Ngủ Master & Tọa Sơn (Sơn Tinh)**: Luận về nhân đinh, sức khỏe, gia đạo theo cổ thư.
   - **Phòng Bếp, Ban Thờ & Bàn Làm Việc**: Đánh giá vị trí cát kỵ theo sinh khắc Ngũ Hành Cửu Tinh.
3. **Ảnh Hưởng Niên Tinh Năm ${chartData.year}**: Tác động của Ngũ Hoàng (5), Nhị Hắc (2), Tam Bích (3) xông chiếu các cung và phương pháp an vị hóa giải (An Nhẫn Thủy, Chuông Gió Đồng, Hồ Lô...).
4. **Vật Phẩm & Ngũ Hành Cải Vận Cổ Truyền**: Ứng dụng Sinh - Khắc - Tỵ - Hòa Ngũ Hành hóa giải sát khí, trợ vượng sinh khí toàn gia.`;
      }
    }

    try {
      const apiKeyToUse = userApiKey || (typeof localStorage !== "undefined" ? localStorage.getItem("user_gemini_key") || "" : "");
      const response = await fetch(getApiUrl("/api/ai/stream"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey: apiKeyToUse,
          model: selectedModel || "gemini-4-hydrogen",
          contents: [{ role: "user", parts: [{ text: promptText }] }],
          config: { maxOutputTokens: 8192 }
        }),
      });

      if (!response.ok) {
        if (response.status === 401 && onRequireApiKey) {
          onRequireApiKey();
        }
        throw new Error(`HTTP ${response.status}: API stream error`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder("utf-8");
      let fullText = stripAiDisclaimer(prefixText);
      let buffer = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          let isDoneSignal = false;
          for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith("data: ")) {
              const dataStr = trimmed.slice(6).trim();
              if (dataStr === "[DONE]") {
                isDoneSignal = true;
                break;
              }
              if (dataStr) {
                try {
                  const data = JSON.parse(dataStr);
                  if (data.text) {
                    fullText += data.text;
                    setAiAnalysis(fullText);
                  } else if (data.error) {
                    console.error("Stream error payload:", data.error);
                  }
                } catch {
                  // Ignore partial JSON parse errors
                }
              }
            }
          }

          if (isDoneSignal) break;
        }

        // Parse any leftover line in buffer after stream ends
        if (buffer.trim().startsWith("data: ")) {
          const dataStr = buffer.trim().slice(6).trim();
          if (dataStr !== "[DONE]") {
            try {
              const data = JSON.parse(dataStr);
              if (data.text) {
                fullText += data.text;
                setAiAnalysis(fullText);
              }
            } catch {}
          }
        }
      }
    } catch (err) {
      console.error("AI analysis failed:", err);
      if (!prefixText) {
        setAiAnalysis(handleAIError(err));
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Continue generating if interrupted
  const handleContinueAnalyze = async () => {
    if (!aiAnalysis || isAnalyzing) return;
    setIsAnalyzing(true);

    const continuePrompt = `Đây là nội dung phân tích phong thủy Huyền Không đang viết dở dang:

${aiAnalysis}

---
YÊU CẦU: Hãy TIẾP TỤC viết nối tiếp ngay lập tức từ câu/dòng đang dở dang trên, hoàn thành đầy đủ tất cả các mục còn lại (mục 3, 4 và Lời kết) đến hết bài luận. Tuyệt đối KHÔNG lặp lại nội dung đã viết ở trên, chỉ viết tiếp đoạn nối liền.`;

    try {
      const apiKeyToUse = userApiKey || (typeof localStorage !== "undefined" ? localStorage.getItem("user_gemini_key") || "" : "");
      const response = await fetch(getApiUrl("/api/ai/stream"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey: apiKeyToUse,
          model: selectedModel || "gemini-4-hydrogen",
          contents: [{ role: "user", parts: [{ text: continuePrompt }] }],
          config: { maxOutputTokens: 8192 }
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: API stream error`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder("utf-8");
      let fullText = aiAnalysis + "\n\n";
      let buffer = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          let isDoneSignal = false;
          for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith("data: ")) {
              const dataStr = trimmed.slice(6).trim();
              if (dataStr === "[DONE]") {
                isDoneSignal = true;
                break;
              }
              if (dataStr) {
                try {
                  const data = JSON.parse(dataStr);
                  if (data.text) {
                    fullText += data.text;
                    setAiAnalysis(fullText);
                  }
                } catch {}
              }
            }
          }
          if (isDoneSignal) break;
        }
      }
    } catch (err) {
      console.error("AI continuation failed:", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 9 Grid Layout Positions for display
  // Top: 4 (Đông Nam), 9 (Nam), 2 (Tây Nam)
  // Mid: 3 (Đông), 5 (Trung Cung), 7 (Tây)
  // Bot: 8 (Đông Bắc), 1 (Bắc), 6 (Tây Bắc)
  const gridPalaces = [4, 9, 2, 3, 5, 7, 8, 1, 6];

  return (
    <div className="flex flex-col w-full max-w-7xl mx-auto gap-4 sm:gap-6 animate-in fade-in duration-500 pb-16">
      {/* Banner / Header */}
      <div className="bg-[#faf6ee] dark:bg-slate-900 rounded-3xl p-4 sm:p-6 shadow-md border-2 border-amber-800/15 dark:border-amber-500/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-amber-800/10 dark:bg-amber-500/10 border-2 border-amber-800/20 dark:border-amber-500/30 flex items-center justify-center shrink-0 shadow-inner">
            <Compass className="w-7 h-7 text-amber-800 dark:text-amber-400 animate-spin-slow" style={{ animationDuration: '30s' }} />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-amber-950 dark:text-amber-200 tracking-tight leading-tight uppercase font-serif flex items-center gap-2">
              Huyền Không Phi Tinh
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-800 dark:text-amber-300 font-bold font-sans">
                Cửu Cung Phong Thủy
              </span>
            </h2>
            <p className="text-amber-800/70 dark:text-amber-400/80 text-xs sm:text-sm mt-0.5 font-medium">
              Lập Tinh Bàn 24 Sơn Hướng, Luận Giải Vượng Đinh Vượng Tài & Hóa Giải Hung Tinh
            </p>
          </div>
        </div>
      </div>

      {/* Control Inputs Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        {/* Left Settings Panel */}
        <div className="lg:col-span-5 flex flex-col gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 sm:p-5 shadow-sm">
          <h3 className="text-sm font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <Layers className="w-4 h-4 text-amber-600" />
            <span>Thông Số Lập Tinh Bàn</span>
          </h3>

          {/* Vận Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">
              Chọn Vận (Tam Nguyên Cửu Vận)
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-3 gap-1.5">
              {[
                { v: 1, label: "Vận 1 (1864-1883)" },
                { v: 2, label: "Vận 2 (1884-1903)" },
                { v: 3, label: "Vận 3 (1904-1923)" },
                { v: 4, label: "Vận 4 (1924-1943)" },
                { v: 5, label: "Vận 5 (1944-1963)" },
                { v: 6, label: "Vận 6 (1964-1983)" },
                { v: 7, label: "Vận 7 (1984-2003)" },
                { v: 8, label: "Vận 8 (2004-2023)" },
                { v: 9, label: "Vận 9 (2024-2043) ★" },
              ].map((item) => (
                <button
                  key={item.v}
                  onClick={() => setPeriod(item.v)}
                  className={`py-2 px-2 text-center rounded-xl text-xs font-bold transition-all border ${
                    period === item.v
                      ? "bg-amber-600 text-white border-amber-600 shadow-md font-extrabold"
                      : "bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-amber-50 dark:hover:bg-amber-900/30"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Facing Mountain, Degree, Year & Month */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">
                Nhập Độ Hướng Nhà (0° - 360°)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="360"
                  step="0.5"
                  value={inputDegree}
                  onChange={(e) => handleDegreeChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-black text-sm text-amber-900 dark:text-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  placeholder="Ví dụ: 180"
                />
                <span className="absolute right-3 top-2.5 text-xs font-bold text-slate-400">độ</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">
                  Năm Niên Tinh
                </label>
                <select
                  value={analysisYear}
                  onChange={(e) => setAnalysisYear(parseInt(e.target.value))}
                  className="w-full px-2.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-black text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  {[2024, 2025, 2026, 2027, 2028, 2029, 2030].map(y => (
                    <option key={y} value={y}>Năm {y}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">
                  Tháng Nguyệt Tinh (Âm Lịch)
                </label>
                <select
                  value={analysisMonth}
                  onChange={(e) => setAnalysisMonth(parseInt(e.target.value))}
                  className="w-full px-2 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-black text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  {[
                    { m: 1, label: "Tháng 1 Âm (Giêng - Dần / Lập Xuân)" },
                    { m: 2, label: "Tháng 2 Âm (Mão / Kinh Trập)" },
                    { m: 3, label: "Tháng 3 Âm (Thìn / Thanh Minh)" },
                    { m: 4, label: "Tháng 4 Âm (Tị / Lập Hạ)" },
                    { m: 5, label: "Tháng 5 Âm (Ngọ / Mang Chủng)" },
                    { m: 6, label: "Tháng 6 Âm (Mùi / Tiểu Thử)" },
                    { m: 7, label: "Tháng 7 Âm (Thân / Lập Thu)" },
                    { m: 8, label: "Tháng 8 Âm (Dậu / Bạch Lộ)" },
                    { m: 9, label: "Tháng 9 Âm (Tuất / Hàn Lộ)" },
                    { m: 10, label: "Tháng 10 Âm (Hợi / Lập Đông)" },
                    { m: 11, label: "Tháng 11 Âm (Tý / Đại Tuyết)" },
                    { m: 12, label: "Tháng 12 Âm (Chạp - Sửu / Tiểu Hàn)" },
                  ].map((item) => (
                    <option key={item.m} value={item.m}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Quick 24 Sơn Hướng Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">
              Chọn Nhanh Sơn Hướng (24 Sơn)
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-1 max-h-48 overflow-y-auto custom-scrollbar p-1 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800">
              {MOUNTAINS_24.map((m) => (
                <button
                  key={m.id}
                  onClick={() => handleMountainSelect(m.id)}
                  className={`py-1.5 px-1 text-center rounded-lg text-[11px] font-bold transition-all border ${
                    facingMountainId === m.id
                      ? "bg-amber-800 text-white border-amber-800 shadow-sm font-black"
                      : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-400"
                  }`}
                >
                  <div className="truncate">{m.name}</div>
                  <div className="text-[9px] opacity-75 font-normal">{m.degreeCenter}°</div>
                </button>
              ))}
            </div>
          </div>

          {/* Current Selection Details Box */}
          <div className="bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/40 rounded-2xl p-3.5 space-y-2 text-xs">
            <div className="flex justify-between items-center">
              <span className="font-bold text-slate-600 dark:text-slate-400">Hướng Nhà (Facing):</span>
              <span className="font-black text-amber-900 dark:text-amber-300">
                Sơn {chartData.facingMountain.name} ({chartData.facingMountain.palaceName}) - {inputDegree}°
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="font-bold text-slate-600 dark:text-slate-400">Tọa Nhà (Sitting):</span>
              <span className="font-black text-slate-800 dark:text-slate-200">
                Sơn {chartData.sittingMountain.name} ({chartData.sittingMountain.palaceName})
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="font-bold text-slate-600 dark:text-slate-400">Nguyên Sơn / Tính Chất:</span>
              <span className="font-black text-slate-700 dark:text-slate-300">
                {chartData.facingMountain.yuan} Nguyên Sơn ({chartData.facingMountain.polarity === '+' ? 'Dương - Phi Thuận' : 'Âm - Phi Nghịch'})
              </span>
            </div>
          </div>
        </div>

        {/* Right Cửu Cung Matrix Visualization */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* House Type Summary Header */}
          <div className="bg-slate-900 text-white rounded-3xl p-4 sm:p-5 shadow-lg border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-amber-400 text-xs font-black uppercase tracking-wider mb-1">
                <Award className="w-4 h-4" />
                <span>Thế Bàn Tinh Bàn</span>
              </div>
              <h4 className="text-base sm:text-lg font-black text-amber-100">
                {chartData.houseType}
              </h4>
              <p className="text-slate-300 text-xs mt-0.5 leading-relaxed">
                {chartData.houseTypeDesc}
              </p>
            </div>
            <div className="shrink-0 flex items-center gap-2">
              <div className="bg-slate-800/80 border border-slate-700 px-3 py-1.5 rounded-2xl text-center">
                <div className="text-[10px] text-slate-400 uppercase font-bold">Niên Tinh {analysisYear}</div>
                <div className="text-base font-black text-amber-400">Sao {chartData.annualCenterStar}</div>
              </div>
              <div className="bg-slate-800/80 border border-slate-700 px-3 py-1.5 rounded-2xl text-center">
                <div className="text-[10px] text-slate-400 uppercase font-bold">Nguyệt Tinh T{analysisMonth} Âm</div>
                <div className="text-base font-black text-amber-300">Sao {chartData.monthlyCenterStar}</div>
              </div>
            </div>
          </div>

          {/* 3x3 Cửu Cung Grid Panel with View Mode Switcher */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-3 sm:p-4 shadow-sm flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-amber-600" />
                <span className="text-xs sm:text-sm font-black uppercase text-slate-800 dark:text-slate-200">
                  {chartViewMode === "trach_ban" && "Cửu Cung Trạch Bàn (Sơn - Hướng)"}
                  {chartViewMode === "nien_tinh" && `Cửu Cung Tinh Bàn Niên Tinh Năm ${analysisYear}`}
                  {chartViewMode === "nguyet_tinh" && `Cửu Cung Tinh Bàn Nguyệt Tinh Tháng ${analysisMonth} Âm Lịch (${analysisYear})`}
                </span>
              </div>

              {/* View Switcher Tabs */}
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-[11px] font-bold w-full sm:w-auto justify-stretch">
                <button
                  onClick={() => setChartViewMode("trach_ban")}
                  className={`flex-1 sm:flex-none px-2.5 py-1 rounded-lg transition-all ${
                    chartViewMode === "trach_ban"
                      ? "bg-amber-800 text-white shadow-xs font-black"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                  }`}
                >
                  Trạch Bàn
                </button>
                <button
                  onClick={() => setChartViewMode("nien_tinh")}
                  className={`flex-1 sm:flex-none px-2.5 py-1 rounded-lg transition-all ${
                    chartViewMode === "nien_tinh"
                      ? "bg-amber-800 text-white shadow-xs font-black"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                  }`}
                >
                  Niên Tinh {analysisYear}
                </button>
                <button
                  onClick={() => setChartViewMode("nguyet_tinh")}
                  className={`flex-1 sm:flex-none px-2.5 py-1 rounded-lg transition-all ${
                    chartViewMode === "nguyet_tinh"
                      ? "bg-amber-800 text-white shadow-xs font-black"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                  }`}
                >
                  Nguyệt Tinh T{analysisMonth} Âm
                </button>
              </div>
            </div>

            {/* Instruction Legend */}
            <div className="text-[10px] text-amber-700 dark:text-amber-400 font-medium px-1">
              {chartViewMode === "trach_ban" && "[Góc trái: Sơn Tinh | Góc phải: Hướng Tinh | Góc dưới: Niên Tinh nhỏ]"}
              {chartViewMode === "nien_tinh" && `[Bàn Niên Tinh Phi Thuận Năm ${analysisYear} - Sao Niên Tinh chiếu các cung]`}
              {chartViewMode === "nguyet_tinh" && `[Bàn Nguyệt Tinh An Theo Tháng Âm Lịch (Tiết Khí) Năm ${analysisYear} - Sao Nguyệt Tinh chiếu các cung]`}
            </div>

            {/* View Mode 1: Trạch Bàn Only */}
            {chartViewMode === "trach_ban" && (
              <div className="flex flex-col gap-2">
                <div className="grid grid-cols-3 gap-2 sm:gap-3 aspect-square max-w-xl mx-auto w-full p-1">
                  {gridPalaces.map((pId) => {
                    const palaceInfo = PALACE_NAMES[pId];
                    const sStar = chartData.mountainChart[pId];
                    const fStar = chartData.facingChart[pId];
                    const pStar = chartData.periodChart[pId];
                    const aStar = chartData.annualChart[pId];

                    const sInfo = STARS_INFO[sStar];
                    const fInfo = STARS_INFO[fStar];
                    const isSelected = selectedPalace === pId;
                    const isFacingPalace = pId === chartData.facingMountain.palaceId;
                    const isSittingPalace = pId === chartData.sittingMountain.palaceId;

                    return (
                      <button
                        key={pId}
                        onClick={() => setSelectedPalace(pId)}
                        className={`relative flex flex-col justify-between p-2.5 sm:p-3.5 rounded-2xl transition-all border text-left cursor-pointer group active:scale-95 ${
                          isSelected
                            ? "bg-amber-100/90 dark:bg-amber-950/60 border-amber-500 ring-2 ring-amber-500/40 shadow-md"
                            : isFacingPalace
                            ? "bg-amber-50/70 dark:bg-amber-900/20 border-amber-400/80 shadow-xs"
                            : isSittingPalace
                            ? "bg-blue-50/70 dark:bg-blue-900/20 border-blue-400/80 shadow-xs"
                            : "bg-slate-50/90 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/80 hover:bg-slate-100 dark:hover:bg-slate-800"
                        }`}
                      >
                        {/* Top Row: Mountain Star (Left) & Facing Star (Right) */}
                        <div className="flex justify-between items-center w-full font-black text-lg sm:text-xl">
                          <span title={`Sơn Tinh: ${sInfo.name}`} className={sInfo.color}>
                            {sStar}
                          </span>
                          <span title={`Hướng Tinh: ${fInfo.name}`} className={fInfo.color}>
                            {fStar}
                          </span>
                        </div>

                        {/* Center: Period Star & Palace Name */}
                        <div className="flex flex-col items-center justify-center my-1 text-center">
                          <span className="text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tighter leading-none">
                            {pStar}
                          </span>
                          <span className="text-[10px] sm:text-xs font-black text-slate-600 dark:text-slate-400 uppercase tracking-wider mt-1">
                            {palaceInfo.name} ({palaceInfo.code})
                          </span>
                          {isFacingPalace && (
                            <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-amber-500 text-white mt-0.5">
                              HƯỚNG
                            </span>
                          )}
                          {isSittingPalace && (
                            <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-blue-600 text-white mt-0.5">
                              TỌA
                            </span>
                          )}
                        </div>

                        {/* Bottom Row: Annual Star */}
                        <div className="flex justify-between items-end w-full text-[10px] sm:text-xs text-slate-400 dark:text-slate-500">
                          <span>Năm:</span>
                          <span className="font-bold text-amber-700 dark:text-amber-400 text-xs">
                            {aStar}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* View Mode 2: Niên Tinh Only */}
            {chartViewMode === "nien_tinh" && (
              <div className="flex flex-col gap-2">
                <div className="grid grid-cols-3 gap-2 sm:gap-3 aspect-square max-w-xl mx-auto w-full p-1">
                  {gridPalaces.map((pId) => {
                    const palaceInfo = PALACE_NAMES[pId];
                    const sStar = chartData.annualMountainChart[pId];
                    const fStar = chartData.annualFacingChart[pId];
                    const aStar = chartData.annualChart[pId];

                    const sInfo = STARS_INFO[sStar];
                    const fInfo = STARS_INFO[fStar];
                    const aInfo = STARS_INFO[aStar];
                    const isSelected = selectedPalace === pId;
                    const isFacingPalace = pId === chartData.facingMountain.palaceId;
                    const isSittingPalace = pId === chartData.sittingMountain.palaceId;

                    return (
                      <button
                        key={`nien-${pId}`}
                        onClick={() => setSelectedPalace(pId)}
                        className={`relative flex flex-col justify-between p-2 sm:p-3 rounded-2xl transition-all border text-left cursor-pointer group active:scale-95 ${
                          isSelected
                            ? "bg-amber-100/90 dark:bg-amber-950/60 border-amber-500 ring-2 ring-amber-500/40 shadow-md"
                            : aStar === 5
                            ? "bg-red-50/90 dark:bg-red-950/40 border-red-300/90 dark:border-red-800/80 shadow-xs"
                            : aStar === 2 || aStar === 3 || aStar === 7
                            ? "bg-amber-50/60 dark:bg-amber-950/30 border-amber-300/70 dark:border-amber-800/60"
                            : "bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-300/70 dark:border-emerald-800/60"
                        }`}
                      >
                        {/* Top Row: Mountain Star (Left) & Facing Star (Right) */}
                        <div className="flex justify-between items-center w-full">
                          <span title={`Sơn Tinh: ${sInfo.name}`} className={`font-black text-xs sm:text-sm ${sInfo.color}`}>
                            Sơn: {sStar}
                          </span>
                          <span title={`Hướng Tinh: ${fInfo.name}`} className={`font-black text-xs sm:text-sm ${fInfo.color}`}>
                            Hướng: {fStar}
                          </span>
                        </div>

                        {/* Center: Big Annual Star Number & Palace Info */}
                        <div className="flex flex-col items-center justify-center my-1 text-center">
                          <div className="flex items-center gap-1">
                            <span className={`text-2xl sm:text-3xl font-black ${aInfo.color} tracking-tighter leading-none`}>
                              {aStar}
                            </span>
                          </div>
                          <span className="text-[10px] sm:text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-tight mt-1 truncate max-w-full">
                            {palaceInfo.name} ({palaceInfo.code})
                          </span>
                          {isFacingPalace && (
                            <span className="text-[8px] font-black px-1.5 py-0.2 rounded bg-amber-600 text-white mt-0.5">
                              HƯỚNG
                            </span>
                          )}
                          {isSittingPalace && (
                            <span className="text-[8px] font-black px-1.5 py-0.2 rounded bg-blue-600 text-white mt-0.5">
                              TỌA
                            </span>
                          )}
                        </div>

                        {/* Bottom Row: Annual Star Full Name */}
                        <div className="w-full text-[9px] sm:text-[10px] font-bold text-slate-500 dark:text-slate-400 truncate text-center">
                          {aInfo.name}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* View Mode 3: Nguyệt Tinh Only */}
            {chartViewMode === "nguyet_tinh" && (
              <div className="flex flex-col gap-2">
                <div className="grid grid-cols-3 gap-2 sm:gap-3 aspect-square max-w-xl mx-auto w-full p-1">
                  {gridPalaces.map((pId) => {
                    const palaceInfo = PALACE_NAMES[pId];
                    const sStar = chartData.monthlyMountainChart[pId];
                    const fStar = chartData.monthlyFacingChart[pId];
                    const mStar = chartData.monthlyChart[pId];

                    const sInfo = STARS_INFO[sStar];
                    const fInfo = STARS_INFO[fStar];
                    const mInfo = STARS_INFO[mStar];
                    const isSelected = selectedPalace === pId;
                    const isFacingPalace = pId === chartData.facingMountain.palaceId;
                    const isSittingPalace = pId === chartData.sittingMountain.palaceId;

                    return (
                      <button
                        key={`nguyet-${pId}`}
                        onClick={() => setSelectedPalace(pId)}
                        className={`relative flex flex-col justify-between p-2 sm:p-3 rounded-2xl transition-all border text-left cursor-pointer group active:scale-95 ${
                          isSelected
                            ? "bg-amber-100/90 dark:bg-amber-950/60 border-amber-500 ring-2 ring-amber-500/40 shadow-md"
                            : mStar === 5
                            ? "bg-red-50/90 dark:bg-red-950/40 border-red-300/90 dark:border-red-800/80 shadow-xs"
                            : mStar === 2 || mStar === 3 || mStar === 7
                            ? "bg-amber-50/60 dark:bg-amber-950/30 border-amber-300/70 dark:border-amber-800/60"
                            : "bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-300/70 dark:border-emerald-800/60"
                        }`}
                      >
                        {/* Top Row: Mountain Star (Left) & Facing Star (Right) */}
                        <div className="flex justify-between items-center w-full">
                          <span title={`Nguyệt Sơn Tinh: ${sInfo.name}`} className={`font-black text-xs sm:text-sm ${sInfo.color}`}>
                            Sơn: {sStar}
                          </span>
                          <span title={`Nguyệt Hướng Tinh: ${fInfo.name}`} className={`font-black text-xs sm:text-sm ${fInfo.color}`}>
                            Hướng: {fStar}
                          </span>
                        </div>

                        {/* Center: Big Monthly Star Number & Palace Info */}
                        <div className="flex flex-col items-center justify-center my-1 text-center">
                          <div className="flex items-center gap-1">
                            <span className={`text-2xl sm:text-3xl font-black ${mInfo.color} tracking-tighter leading-none`}>
                              {mStar}
                            </span>
                          </div>
                          <span className="text-[10px] sm:text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-tight mt-1 truncate max-w-full">
                            {palaceInfo.name} ({palaceInfo.code})
                          </span>
                          {isFacingPalace && (
                            <span className="text-[8px] font-black px-1.5 py-0.2 rounded bg-amber-600 text-white mt-0.5">
                              HƯỚNG
                            </span>
                          )}
                          {isSittingPalace && (
                            <span className="text-[8px] font-black px-1.5 py-0.2 rounded bg-blue-600 text-white mt-0.5">
                              TỌA
                            </span>
                          )}
                        </div>

                        {/* Bottom Row: Monthly Star Full Name */}
                        <div className="w-full text-[9px] sm:text-[10px] font-bold text-slate-500 dark:text-slate-400 truncate text-center">
                          Tháng {analysisMonth}: {mInfo.name}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Selected Palace Details Modal/Drawer */}
            {selectedPalace && (
              <div className="mt-2 p-3 sm:p-4 bg-amber-50/80 dark:bg-slate-800/80 rounded-2xl border border-amber-200 dark:border-slate-700 animate-in fade-in duration-300">
                <div className="flex justify-between items-center mb-2">
                  <h5 className="font-black text-sm text-amber-950 dark:text-amber-200 uppercase flex items-center gap-2">
                    <Home className="w-4 h-4 text-amber-600" />
                    <span>Chi Tiết Cung {PALACE_NAMES[selectedPalace].name} ({PALACE_NAMES[selectedPalace].code} - {PALACE_NAMES[selectedPalace].element})</span>
                  </h5>
                  <button
                    onClick={() => setSelectedPalace(null)}
                    className="text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    Đóng [X]
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
                  <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
                    <div className="font-bold text-slate-500">Sơn Tinh (Trạch Bàn):</div>
                    <div className={`font-black ${STARS_INFO[chartData.mountainChart[selectedPalace]].color}`}>
                      Sao {chartData.mountainChart[selectedPalace]} - {STARS_INFO[chartData.mountainChart[selectedPalace]].name}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                      {STARS_INFO[chartData.mountainChart[selectedPalace]].desc}
                    </div>
                  </div>
                  <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
                    <div className="font-bold text-slate-500">Hướng Tinh (Trạch Bàn):</div>
                    <div className={`font-black ${STARS_INFO[chartData.facingChart[selectedPalace]].color}`}>
                      Sao {chartData.facingChart[selectedPalace]} - {STARS_INFO[chartData.facingChart[selectedPalace]].name}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                      {STARS_INFO[chartData.facingChart[selectedPalace]].desc}
                    </div>
                  </div>
                  <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
                    <div className="font-bold text-slate-500">Niên Tinh (Năm {analysisYear}):</div>
                    <div className={`font-black ${STARS_INFO[chartData.annualChart[selectedPalace]].color}`}>
                      Sao {chartData.annualChart[selectedPalace]} - {STARS_INFO[chartData.annualChart[selectedPalace]].name}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                      Sơn: {chartData.annualMountainChart[selectedPalace]} | Hướng: {chartData.annualFacingChart[selectedPalace]}
                    </div>
                  </div>
                  <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
                    <div className="font-bold text-slate-500">Nguyệt Tinh (Tháng {analysisMonth}/{analysisYear}):</div>
                    <div className={`font-black ${STARS_INFO[chartData.monthlyChart[selectedPalace]].color}`}>
                      Sao {chartData.monthlyChart[selectedPalace]} - {STARS_INFO[chartData.monthlyChart[selectedPalace]].name}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                      Sơn: {chartData.monthlyMountainChart[selectedPalace]} | Hướng: {chartData.monthlyFacingChart[selectedPalace]}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* User Prompt Input & AI Analysis Section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 sm:p-6 shadow-sm flex flex-col gap-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-black uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <span>Hỏi Đáp & Luận Giải Tinh Bàn AI</span>
          </h3>
          {aiAnalysis && (
            <button
              onClick={() => handleAnalyze(undefined, true)}
              disabled={isAnalyzing}
              className="text-xs font-bold text-amber-700 dark:text-amber-400 hover:underline flex items-center gap-1"
              title="Làm mới và luận giải lại từ đầu"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Luận Lại Từ Đầu
            </button>
          )}
        </div>

        {/* AI Output Display (Rendered BEFORE input) */}
        {aiAnalysis ? (
          <div className="flex flex-col gap-3">
            <div className="p-4 sm:p-6 bg-[#faf6ee]/70 dark:bg-slate-950/60 rounded-2xl border border-amber-200/60 dark:border-slate-800 select-text font-sans text-sm font-medium text-slate-800 dark:text-slate-100">
              <CopyableMarkdown
                content={ensureAiDisclaimer(aiAnalysis)}
                showCopyAll={true}
                className="font-sans text-sm font-medium text-slate-800 dark:text-slate-100 [&_p]:text-sm [&_p]:font-medium [&_p]:text-slate-800 dark:[&_p]:text-slate-100 [&_li]:text-sm [&_li]:font-medium [&_li]:text-slate-800 dark:[&_li]:text-slate-100 [&_h1]:text-base [&_h1]:font-bold [&_h1]:text-slate-900 dark:[&_h1]:text-slate-100 [&_h2]:text-sm [&_h2]:font-bold [&_h2]:text-amber-900 dark:[&_h2]:text-amber-300 [&_h3]:text-sm [&_h3]:font-bold [&_h3]:text-slate-800 dark:[&_h3]:text-slate-200 [&_strong]:font-bold [&_strong]:text-slate-900 dark:[&_strong]:text-slate-100"
              />
            </div>
            
            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                onClick={handleContinueAnalyze}
                disabled={isAnalyzing}
                className="px-4 py-2 bg-amber-100 hover:bg-amber-200 dark:bg-amber-950/50 dark:hover:bg-amber-900/60 text-amber-900 dark:text-amber-200 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-sm active:scale-95 disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>{isAnalyzing ? "Đang viết..." : "Viết Tiếp (Nếu Dở Dang)"}</span>
              </button>

              <button
                onClick={() => handleAnalyze(undefined, true)}
                disabled={isAnalyzing}
                className="px-3 py-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 text-xs font-bold flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Luận Lại Từ Đầu
              </button>
            </div>
          </div>
        ) : (
          <div className="py-6 text-center text-slate-400 text-sm flex flex-col items-center justify-center gap-2">
            <Zap className="w-8 h-8 text-amber-400 opacity-60 animate-bounce" />
            <p>Nhập câu hỏi và nhấn <strong>"Gửi Yêu Cầu"</strong> để nhận báo cáo phong thủy chi tiết chuẩn Huyền Không Phi Tinh!</p>
          </div>
        )}

        {/* Input Question Box AT THE VERY BOTTOM */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
          {aiAnalysis && (
            <div className="text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Hỏi tiếp Đại Sư AI (Câu trả lời sẽ nối tiếp vào bài luận ở trên):</span>
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={userQuestion}
              onChange={(e) => setUserQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !isAnalyzing) {
                  e.preventDefault();
                  handleAnalyze();
                }
              }}
              placeholder={
                aiAnalysis
                  ? "Nhập câu hỏi tiếp theo (ví dụ: Vậy làm sao để hóa giải hướng Mùi năm nay?)..."
                  : "Nhập câu hỏi thêm (ví dụ: Bố trí phòng ngủ cho con trai ở hướng Đông Nam có tốt không?)..."
              }
              className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500 text-slate-800 dark:text-slate-100"
            />
            <button
              onClick={() => handleAnalyze()}
              disabled={isAnalyzing}
              className="px-5 py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-2xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 shrink-0 transition-all shadow-md active:scale-95 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{isAnalyzing ? "Đang gửi..." : "Gửi Yêu Cầu"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HuyenKhongTab;
