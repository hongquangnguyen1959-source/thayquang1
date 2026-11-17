import React, { useState, useEffect, useRef } from 'react';
import { 
  Users, ArrowLeftRight, Heart, Briefcase, Sparkles, BrainCircuit, 
  RefreshCw, RotateCcw, FileDown, Copy, Check, Calendar, ChevronDown, ChevronUp,
  Award, ShieldAlert, Compass, Lightbulb, MessageSquareShare, Send, 
  Loader2, Maximize, Maximize2, X, ZoomIn, ZoomOut, CheckCircle2, AlertTriangle, Info,
  List, UserCheck, TableProperties, Settings, LayoutGrid
} from 'lucide-react';
import { calculateTuVi, ZODIACS } from '../lib/tuviLogic';
import { compareTwoCharts, CompatibilityAnalysis, ComparisonPurpose } from '../lib/tuviCompareLogic';
import { TuViCell } from './TuViCell';
import { Solar, Lunar } from 'lunar-javascript';
import { getAI } from '../services/aiService';
import { getGeminiModel, stripAiDisclaimer, AI_DISCLAIMER_HEADER } from '../constants/ai';
import { handleAIError } from '../utils/aiErrorHandler';
import { sanitizeApiContents } from '../utils/aiHelpers';
import { CopyableMarkdown } from './CopyableMarkdown';
import { exportAnalysisToPDF } from '../utils/pdfExport';

interface SavedChart {
  id: string;
  name: string;
  solarDate?: string;
  day?: number;
  month?: number;
  year?: number;
  hourStr: string;
  gender: 'M' | 'F';
  viewingYear?: number;
}

interface TuViCompareTabProps {
  savedCharts?: SavedChart[];
  onRequireApiKey?: () => void;
}

interface PersonFormState {
  name: string;
  calendarType: 'solar' | 'lunar';
  day: string;
  month: string;
  year: string;
  lDay: string;
  lMonth: string;
  lYear: string;
  lIsLeap: boolean;
  hourStr: string;
  gender: 'M' | 'F';
}

const defaultPerson1: PersonFormState = {
  name: 'Đương số 1 (Nam)',
  calendarType: 'solar',
  day: '15',
  month: '8',
  year: '1995',
  lDay: '20',
  lMonth: '7',
  lYear: '1995',
  lIsLeap: false,
  hourStr: '8',
  gender: 'M',
};

const defaultPerson2: PersonFormState = {
  name: 'Đương số 2 (Nữ)',
  calendarType: 'solar',
  day: '22',
  month: '11',
  year: '1997',
  lDay: '23',
  lMonth: '10',
  lYear: '1997',
  lIsLeap: false,
  hourStr: '14',
  gender: 'F',
};

export const TuViCompareTab: React.FC<TuViCompareTabProps> = ({ savedCharts = [], onRequireApiKey }) => {
  const [person1, setPerson1] = useState<PersonFormState>(defaultPerson1);
  const [person2, setPerson2] = useState<PersonFormState>(defaultPerson2);
  const [purpose, setPurpose] = useState<ComparisonPurpose>('marriage');

  const [chart1, setChart1] = useState<any | null>(null);
  const [chart2, setChart2] = useState<any | null>(null);
  const [comparison, setComparison] = useState<CompatibilityAnalysis | null>(null);

  // Quick select modal/popover states
  const [showSelectModal1, setShowSelectModal1] = useState(false);
  const [showSelectModal2, setShowSelectModal2] = useState(false);

  // Compact layout & section navigation
  const [isInputExpanded, setIsInputExpanded] = useState(false);
  const [activeResultTab, setActiveResultTab] = useState<'all' | 'table' | 'charts' | 'ai'>('all');
  const [activeInsightTab, setActiveInsightTab] = useState<'strengths' | 'challenges' | 'advices'>('strengths');
  const [compareViewMode, setCompareViewMode] = useState<'cards' | 'table'>('cards');

  // Chart view mode
  const [viewMode, setViewMode] = useState<'sideBySide' | 'chart1' | 'chart2'>('sideBySide');
  const [gridScale, setGridScale] = useState(0.42);
  const [isAutoFit, setIsAutoFit] = useState(true);
  const [fullscreenChart, setFullscreenChart] = useState<1 | 2 | null>(null);
  const [fullscreenScale, setFullscreenScale] = useState(0.5);
  const [fullscreenAutoFit, setFullscreenAutoFit] = useState(true);
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const aiSectionRef = useRef<HTMLDivElement>(null);

  // Auto-calculate optimal gridScale based on container width so charts never clip on mobile or desktop
  useEffect(() => {
    const calculateAutoFit = () => {
      if (!chartContainerRef.current) return;
      const containerWidth = chartContainerRef.current.clientWidth || chartContainerRef.current.offsetWidth;
      if (!containerWidth || containerWidth <= 0) return;

      // Available width inside padding (p-2 sm:p-4 md:p-6 gives ~16-48px padding)
      const padding = containerWidth < 640 ? 16 : 40;
      const available = Math.max(260, containerWidth - padding);

      let optimal = 0.5;
      if (viewMode === 'sideBySide') {
        // On large screen (>= 1024px), side-by-side: 2 charts
        if (containerWidth >= 1024) {
          const perChart = (available - 32) / 2;
          optimal = Math.min(0.85, Math.max(0.32, perChart / 800));
        } else {
          // On mobile & tablet (< 1024px), charts stack vertically in flex-col: each chart can take available width!
          optimal = Math.min(0.85, Math.max(0.32, available / 800));
        }
      } else {
        // Single chart view
        optimal = Math.min(0.95, Math.max(0.32, available / 800));
      }

      optimal = Math.round(optimal * 100) / 100;
      if (isAutoFit) {
        setGridScale(optimal);
      }
    };

    calculateAutoFit();
    const timer = setTimeout(calculateAutoFit, 150);
    window.addEventListener('resize', calculateAutoFit);
    return () => {
      window.removeEventListener('resize', calculateAutoFit);
      clearTimeout(timer);
    };
  }, [isAutoFit, viewMode, chart1, chart2]);

  // Also auto-fit fullscreen modal
  useEffect(() => {
    if (fullscreenChart && fullscreenAutoFit) {
      const availW = Math.max(280, window.innerWidth - 32);
      const availH = Math.max(380, window.innerHeight - 120);
      const scaleW = availW / 800;
      const scaleH = availH / 1100;
      const fit = Math.min(1.0, Math.max(0.32, Math.min(scaleW, scaleH)));
      setFullscreenScale(Math.round(fit * 100) / 100);
    }
  }, [fullscreenChart, fullscreenAutoFit]);

  // AI Analysis state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([]);
  const [userQuestion, setUserQuestion] = useState('');
  const [isAskingQuestion, setIsAskingQuestion] = useState(false);
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [copiedAnalysis, setCopiedAnalysis] = useState(false);

  // Helper to compute a single chart from form state
  const computeChart = (p: PersonFormState) => {
    let sDay = parseInt(p.day, 10);
    let sMonth = parseInt(p.month, 10);
    let sYear = parseInt(p.year, 10);
    const hour = parseInt(p.hourStr, 10) || 0;

    if (p.calendarType === 'lunar') {
      const ld = parseInt(p.lDay, 10) || 1;
      const lm = parseInt(p.lMonth, 10) || 1;
      const ly = parseInt(p.lYear, 10) || 1990;
      try {
        const lunar = Lunar.fromYmd(ly, p.lIsLeap ? -lm : lm, ld);
        const solar = lunar.getSolar();
        sDay = solar.getDay();
        sMonth = solar.getMonth();
        sYear = solar.getYear();
      } catch (err) {
        console.error('Error converting lunar to solar', err);
      }
    }

    if (!sDay || !sMonth || !sYear) return null;

    const chartRes: any = calculateTuVi({
      day: sDay,
      month: sMonth,
      year: sYear,
      hour,
      gender: p.gender,
      isLunar: false,
      viewingYear: new Date().getFullYear(),
    });
    if (chartRes) {
      chartRes.gender = p.gender;
    }
    return chartRes;
  };

  // Perform calculation
  const handlePerformComparison = React.useCallback(() => {
    const c1 = computeChart(person1);
    const c2 = computeChart(person2);

    if (c1 && c2) {
      setChart1(c1);
      setChart2(c2);
      const res = compareTwoCharts(c1, person1.name || 'Người thứ nhất', c2, person2.name || 'Người thứ hai', purpose);
      setComparison(res);
    }
  }, [person1, person2, purpose]);

  // Run initial comparison on mount
  useEffect(() => {
    handlePerformComparison();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update comparison when purpose changes
  useEffect(() => {
    if (chart1 && chart2) {
      const res = compareTwoCharts(chart1, person1.name || 'Người thứ nhất', chart2, person2.name || 'Người thứ hai', purpose);
      setComparison(res);
    }
  }, [purpose, chart1, chart2, person1.name, person2.name]);

  // Swap person 1 and person 2
  const handleSwap = () => {
    const newPerson1 = { ...person2 };
    const newPerson2 = { ...person1 };
    setPerson1(newPerson1);
    setPerson2(newPerson2);

    // Recompute immediately with new objects to avoid stale closures
    const c1 = computeChart(newPerson1);
    const c2 = computeChart(newPerson2);
    if (c1 && c2) {
      setChart1(c1);
      setChart2(c2);
      const res = compareTwoCharts(c1, newPerson1.name || 'Người thứ nhất', c2, newPerson2.name || 'Người thứ hai', purpose);
      setComparison(res);
    }
  };

  // Load from saved charts
  const handleSelectSaved = (target: 1 | 2, chart: SavedChart) => {
    let day = (chart.day || 1).toString();
    let month = (chart.month || 1).toString();
    let year = (chart.year || 1990).toString();

    if (chart.solarDate && !chart.day) {
      const parts = chart.solarDate.split('-');
      if (parts.length === 3) {
        year = parts[0];
        month = parseInt(parts[1], 10).toString();
        day = parseInt(parts[2], 10).toString();
      }
    }

    const updater = {
      name: chart.name,
      calendarType: 'solar' as const,
      day,
      month,
      year,
      lDay: '1',
      lMonth: '1',
      lYear: year,
      lIsLeap: false,
      hourStr: chart.hourStr || '0',
      gender: chart.gender || 'M',
    };

    if (target === 1) {
      setPerson1(updater);
      setShowSelectModal1(false);
    } else {
      setPerson2(updater);
      setShowSelectModal2(false);
    }
  };

  // AI Comparison Logic
  const handleStartAiAnalysis = async () => {
    if (!comparison || !chart1 || !chart2) return;
    setIsAnalyzing(true);
    setAiAnalysis('');
    setActiveResultTab('ai');

    // Smooth scroll to AI Section if needed
    setTimeout(() => {
      if (aiSectionRef.current) {
        aiSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);

    const purposeTitle = 
      purpose === 'marriage' ? 'HÔN NHÂN & TÌNH DUYÊN (HỢP HÔN PHU THÊ)' :
      purpose === 'business' ? 'HỢP TÁC LÀM ĂN & KINH DOANH (ĐỐI TÁC CỘNG SỰ)' :
      'BẠN BÈ, ĐỒNG NGHIỆP & GIA ĐẠO';

    const promptText = `Hãy phân tích chuyên sâu mối quan hệ tương hợp giữa 2 lá số Tử Vi Đẩu Số sau đây cho mục đích: **${purposeTitle}**.

THÔNG TIN ĐƯƠNG SỐ 1:
- Họ tên/Vai trò: ${comparison.person1.name} (${comparison.person1.gender === 'M' ? 'Nam Mệnh' : 'Nữ Mệnh'})
- Dương lịch: ${comparison.person1.solarDate}
- Âm lịch: ${comparison.person1.lunarDate} (Năm ${comparison.person1.lunarYearName})
- Bản Mệnh Ngũ Hành: ${comparison.person1.menh} (${comparison.person1.hanh})
- Cục Khí: ${comparison.person1.cuc}
- Bát Trạch Cung Phi: ${comparison.person1.cungPhi}
- Cung Mệnh (ĐÚNG TỌA TẠI ${comparison.person1.menhZodiac}): Chính tinh [${comparison.person1.menhChinhTinh.join(', ') || 'Vô Chính Diệu'}]
- Cung Phu Thê (Tọa tại ${comparison.person1.phuTheZodiac}): Chính tinh [${comparison.person1.phuTheChinhTinh.join(', ') || 'Vô Chính Diệu'}]
- Cung Quan Lộc - Xung chiếu Phu Thê (Tọa tại ${comparison.person1.quanLocZodiac}): Chính tinh [${comparison.person1.quanLocChinhTinh?.join(', ') || 'Vô Chính Diệu'}]
- Cung Nô Bộc - Nhân duyên xã hội (Tọa tại ${comparison.person1.noBocZodiac}): Chính tinh [${comparison.person1.noBocChinhTinh.join(', ') || 'Vô Chính Diệu'}]

THÔNG TIN ĐƯƠNG SỐ 2:
- Họ tên/Vai trò: ${comparison.person2.name} (${comparison.person2.gender === 'M' ? 'Nam Mệnh' : 'Nữ Mệnh'})
- Dương lịch: ${comparison.person2.solarDate}
- Âm lịch: ${comparison.person2.lunarDate} (Năm ${comparison.person2.lunarYearName})
- Bản Mệnh Ngũ Hành: ${comparison.person2.menh} (${comparison.person2.hanh})
- Cục Khí: ${comparison.person2.cuc}
- Bát Trạch Cung Phi: ${comparison.person2.cungPhi}
- Cung Mệnh (ĐÚNG TỌA TẠI ${comparison.person2.menhZodiac}): Chính tinh [${comparison.person2.menhChinhTinh.join(', ') || 'Vô Chính Diệu'}]
- Cung Phu Thê (Tọa tại ${comparison.person2.phuTheZodiac}): Chính tinh [${comparison.person2.phuTheChinhTinh.join(', ') || 'Vô Chính Diệu'}]
- Cung Quan Lộc - Xung chiếu Phu Thê (Tọa tại ${comparison.person2.quanLocZodiac}): Chính tinh [${comparison.person2.quanLocChinhTinh?.join(', ') || 'Vô Chính Diệu'}]
- Cung Nô Bộc - Nhân duyên xã hội (Tọa tại ${comparison.person2.noBocZodiac}): Chính tinh [${comparison.person2.noBocChinhTinh.join(', ') || 'Vô Chính Diệu'}]

LƯU Ý NGHIÊM NGẶT VỀ VỊ TRÍ CUNG MỆNH:
- Cung Mệnh của ${comparison.person1.name} nằm ĐÚNG tại cung **${comparison.person1.menhZodiac}** (${comparison.person1.menhChinhTinh.join(', ') || 'Vô Chính Diệu'}).
- Cung Mệnh của ${comparison.person2.name} nằm ĐÚNG tại cung **${comparison.person2.menhZodiac}** (${comparison.person2.menhChinhTinh.join(', ') || 'Vô Chính Diệu'}).
Khi luận giải, BẮT BUỘC ghi đúng Cung Mệnh của ${comparison.person1.name} tại ${comparison.person1.menhZodiac} và ${comparison.person2.name} tại ${comparison.person2.menhZodiac}, tuyệt đối không được ghi sai sang Tí hay các cung địa chi khác.

KẾT QUẢ ĐỐI SÁNH CỔ HỌC BAN ĐẦU:
- Điểm tương hợp tổng quan: ${comparison.totalScore}/100 (${comparison.grade})
- Ngũ hành: ${comparison.person1.hanh} vs ${comparison.person2.hanh}
- Thiên Can: ${comparison.person1.can} vs ${comparison.person2.can}
- Địa Chi: ${comparison.person1.chi} vs ${comparison.person2.chi}
- Bát Trạch: Cung ${comparison.person1.cungPhi} phối Cung ${comparison.person2.cungPhi}

YÊU CẦU BÀI LUẬN GIẢI CHUYÊN SÂU:
1. Đánh giá duyên nợ & tổng quan tương hợp (Tương sinh, tương khắc bản mệnh nạp âm, can chi).
2. So sánh tính cách & nhân sinh quan (Đối chiếu Cung Mệnh và Cung Thân của cả hai: điểm đồng điệu, điểm bù khuyết, điểm dễ gây xung đột).
3. KHẢO SÁT BỘ BA CUNG HÔN NHÂN / PHU THÊ (PHU THÊ - QUAN LỘC - NÔ BỘC) & ĐỐI CHIẾU CUNG ỨNG HỢP:
   - Trong lý thuyết Tử Vi Đẩu Số so sánh 2 lá số, người bạn đời / duyên nợ của mỗi đương số được phản chiếu qua bộ 3 cung liên quan: Cung Phu Thê (bạn đời trực tiếp), Cung Quan Lộc (xung chiếu Phu Thê - phản chiếu hình bóng sự nghiệp/người bạn đời cùng gánh vác), và Cung Nô Bộc (mối quan hệ bạn bè, tri kỷ & xã hội).
   - ĐẶC BIỆT chú trọng: Hãy xem xét kỹ 3 cung này của người NAM (hoặc Đương số 1). Phân tích xem trong 3 cung (Phu Thê, Quan Lộc, Nô Bộc) đó, cung nào mang tinh diệu, hành khí hoặc phong thái ỨNG VỚI LÁ SỐ CỦA NGƯỜI NỮ (hoặc Đương số 2) nhất?
   - Luận giải rõ ý nghĩa của việc ứng cung:
     * Nếu ứng **Cung Phu Thê**: Mối nhân duyên trực chính, đúng hình mẫu bạn đời tiền định.
     * Nếu ứng **Cung Quan Lộc**: Người nữ là đối tác đắc lực, "vượng phu ích tử", hỗ trợ sự nghiệp và danh vị cho nam mệnh.
     * Nếu ứng **Cung Nô Bộc**: Nhân duyên thấu hiểu khởi đầu từ tình bạn, sự gắn kết của hai người đồng hành như tri kỷ.
   - Tương tự, đối chiếu 3 cung hôn nhân (Thê - Quan - Nô) của người NỮ ứng với lá số người NAM.
4. Tài lộc & Sự nghiệp chung: Khi kết hợp cùng nhau, tài vận và gia đạo phát triển theo xu hướng nào? Ai là người nắm vai trò quản lý tài chính tốt hơn?
5. Các thử thách tiềm ẩn & Phương pháp hóa giải triệt để: Nêu rõ các góc xung đột (nếu có) và hướng dẫn cách cư xử, dung hòa tâm lý, đạo đức và phong thủy nhà cửa/con cái để chuyển hung thành cát.
6. Lời kết & Lời khuyên định hướng vàng.`;

    const systemInstruction = `Bạn là một Bậc Thầy Tử Vi Đẩu Số và Dịch Học Cổ Truyền uyên thâm, thấu tỏ ngũ hành sinh khắc, tinh diệu 12 cung, vòng Tràng Sinh và nhân duyên nghiệp báo.
Hãy luận giải với văn phong trang trọng, khách quan, sâu sắc, mang tính xây dựng và hướng thiện cao. Phân tích rõ ràng từng luận điểm với định dạng Markdown chuyên nghiệp (sử dụng tiêu đề ###, bullet points, in đậm các từ khóa quan trọng).
BẮT BUỘC có mục riêng: "### 3. Phân Tích Bộ Ba Cung Hôn Nhân (Phu Thê - Quan Lộc - Nô Bộc) & Xác Định Cung Ứng Hợp" để luận giải chi tiết 3 cung thê đó, chỉ rõ cung nào của nam mệnh ứng với lá số nữ mệnh còn lại và ngược lại. Tránh phán xét tiêu cực cực đoan; luôn đưa ra hướng hóa giải và bài học hoàn thiện bản thân cho đương số.
TUYỆT ĐỐI KHÔNG xuất bất kỳ câu cảnh báo, lưu ý kỹ thuật hay tuyên bố miễn trừ trách nhiệm nào (như "Ứng dụng là công cụ kỹ thuật...", "không thay thế góc nhìn chuyên môn...", "Nhà phát triển không chịu trách nhiệm..."). Luận giải sắc bén, trực tiếp.`;

    try {
      const aiInstance = getAI();
      const stream = await aiInstance.models.generateContentStream({
        model: getGeminiModel(),
        contents: [{ role: 'user', parts: [{ text: promptText }] }],
        config: {
          systemInstruction,
          maxOutputTokens: 32768,
          thinkingConfig: { thinkingBudget: 1024 },
        } as any,
      });

      let fullText = '';
      let lastSync = 0;
      for await (const chunk of stream) {
        fullText += chunk.text || '';
        const now = Date.now();
        if (now - lastSync >= 50) {
          setAiAnalysis(stripAiDisclaimer(fullText));
          lastSync = now;
        }
      }
      setAiAnalysis(stripAiDisclaimer(fullText));

      setChatMessages([
        { role: 'user', text: `Luận giải chi tiết tương hợp 2 lá số (${purposeTitle})` },
        { role: 'model', text: stripAiDisclaimer(fullText) },
      ]);
    } catch (err: any) {
      if (err?.message !== 'API_KEY_MISSING') {
        console.error('Error generating AI comparison', err);
      }
      const errorMsg = handleAIError(err, onRequireApiKey);
      setAiAnalysis(errorMsg);
      setChatMessages([
        { role: 'user', text: `Luận giải chi tiết tương hợp 2 lá số (${purposeTitle})` },
        { role: 'model', text: errorMsg },
      ]);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Follow-up question
  const handleAskQuestion = async () => {
    if (!userQuestion.trim() || isAskingQuestion || !comparison) return;
    const q = userQuestion.trim();
    setUserQuestion('');
    setIsAskingQuestion(true);

    const newHistory = [...chatMessages, { role: 'user' as const, text: q }];
    setChatMessages(newHistory);

    try {
      const apiContents = newHistory.map(m => ({
        role: m.role,
        parts: [{ text: m.text }],
      }));

      const aiInstance = getAI();
      const stream = await aiInstance.models.generateContentStream({
        model: getGeminiModel(),
        contents: apiContents as any[],
        config: {
          systemInstruction: `Bạn là bậc thầy Tử Vi Đẩu Số giải đáp thắc mắc về mối quan hệ giữa ${comparison.person1.name} và ${comparison.person2.name}. Trả lời thấu đáo, chuẩn lý số Tử Vi và thực tế cuộc sống. TUYỆT ĐỐI KHÔNG xuất bất kỳ lời tuyên bố miễn trừ trách nhiệm nào.`,
          maxOutputTokens: 16384,
          thinkingConfig: { thinkingBudget: 512 },
        } as any,
      });

      let responseText = '';
      let lastSync = 0;
      for await (const chunk of stream) {
        responseText += chunk.text || '';
        const now = Date.now();
        if (now - lastSync >= 50) {
          setChatMessages([...newHistory, { role: 'model', text: stripAiDisclaimer(responseText) }]);
          lastSync = now;
        }
      }
      setChatMessages([...newHistory, { role: 'model', text: stripAiDisclaimer(responseText) }]);
    } catch (err: any) {
      if (err?.message !== 'API_KEY_MISSING') {
        console.error('Error asking follow up question', err);
      }
      const errorMsg = handleAIError(err, onRequireApiKey);
      setChatMessages([...newHistory, { role: 'model', text: errorMsg }]);
    } finally {
      setIsAskingQuestion(false);
    }
  };

  // Export to PDF
  const handleExportPDF = async () => {
    if (!aiAnalysis || !comparison) return;
    setIsExportingPDF(true);
    try {
      await exportAnalysisToPDF({
        title: `SO SÁNH 2 LÁ SỐ TỬ VI: ${comparison.person1.name} & ${comparison.person2.name}`,
        category: `Tử Vi Tương Hợp • ${purpose === 'marriage' ? 'Hôn Nhân' : purpose === 'business' ? 'Đối Tác' : 'Hòa Hợp'}`,
        subtitle: `Điểm hòa hợp: ${comparison.totalScore}/100 (${comparison.grade}) • Lập ngày ${new Date().toLocaleDateString('vi-VN')}`,
        metadata: [
          { label: 'Đương số 1', value: `${comparison.person1.name} (${comparison.person1.lunarYearName} - ${comparison.person1.menh})` },
          { label: 'Đương số 2', value: `${comparison.person2.name} (${comparison.person2.lunarYearName} - ${comparison.person2.menh})` },
          { label: 'Mục đích', value: purpose === 'marriage' ? 'Hôn nhân & Phu thê' : purpose === 'business' ? 'Hợp tác kinh doanh' : 'Bình hòa gia đạo' },
          { label: 'Đánh giá', value: `${comparison.grade} (${comparison.totalScore}%)` },
        ],
        contentMarkdown: aiAnalysis,
        fileName: `SoSanh_TuVi_${comparison.person1.name}_${comparison.person2.name}.pdf`.replace(/\s+/g, '_'),
      });
    } catch (err) {
      console.error('PDF export failed', err);
    } finally {
      setIsExportingPDF(false);
    }
  };

  // Copy analysis text
  const handleCopyAnalysis = () => {
    if (!aiAnalysis) return;
    navigator.clipboard.writeText(aiAnalysis);
    setCopiedAnalysis(true);
    setTimeout(() => setCopiedAnalysis(false), 2000);
  };

  // Mini Chart Grid Renderer
  const renderMiniChart = (chart: any, name: string, highlightCungs: string[] = ['Mệnh', 'Phu Thê']) => {
    if (!chart || !chart.cells) return null;

    const getCell = (idx: number) => {
      const cell = chart.cells[idx];
      const isHighlighted = highlightCungs.includes(cell.cung);
      return (
        <div key={idx} className={`relative h-full w-full min-h-0 min-w-0 ${isHighlighted ? 'ring-2 ring-rose-500 z-10' : ''}`}>
          <TuViCell
            index={idx}
            label={cell.cung}
            isThan={cell.isThan}
            zodiac={ZODIACS[idx]}
            canChi={cell.canChi}
            daiHan={cell.daiHan}
            tieuHanChi={cell.tieuHanChi}
            nguyetHan={cell.nguyetHan}
            luuDaiHanAges={cell.luuDaiHanAges}
            viewingAge={chart.viewingAge}
            trangSinh={cell.trangSinh}
            chinhTinh={cell.chinhTinh}
            phuTinh={cell.phuTinh}
            tuanTriet={cell.tuanTriet}
            options={{
              showPhuTinh: true,
              showThienHinh: true,
              showLuuTieuVan: false,
              showLuuNienKhac: false,
              showCungTieuVan: false,
              showLuuTuHoa: false,
              showLuuDaiVan: false,
              showCungDaiVan: false,
            }}
          />
        </div>
      );
    };

    return (
      <div className="w-[800px] h-[1100px] bg-[#fcfbf7] p-3 rounded-xl border border-amber-300/80 shadow-md flex flex-col">
        <div 
          style={{ gridTemplateRows: 'repeat(4, 25%)', minHeight: '1070px', height: '1074px' }}
          className="grid grid-cols-4 grid-rows-4 gap-px bg-slate-400/50 border border-slate-400/80 p-px rounded-sm overflow-hidden w-full h-full"
        >
          {getCell(5)} {getCell(6)} {getCell(7)} {getCell(8)}
          {getCell(4)}
          <div className="col-span-2 row-span-2 bg-amber-50/95 flex flex-col p-4 items-center justify-center text-center relative border border-amber-200/50 m-[1px]">
            <h3 className="text-xl font-black text-rose-800 uppercase font-serif tracking-wider">{name}</h3>
            <p className="text-xs font-bold text-amber-900 mt-1">{chart.amDuongNamNu || (chart.gender === 'M' ? 'Nam Mệnh' : 'Nữ Mệnh')}</p>
            <div className="mt-3 flex flex-col gap-1 text-[13px] text-slate-700 font-serif w-full px-4">
              <div className="flex justify-between border-b border-dashed border-amber-300 pb-0.5">
                <span className="text-slate-400 font-bold">Dương Lịch:</span>
                <span className="font-bold">{chart.solarDate} ({chart.gioSinh || `${chart.hourNum}h`})</span>
              </div>
              <div className="flex justify-between border-b border-dashed border-amber-300 pb-0.5">
                <span className="text-slate-400 font-bold">Âm Lịch:</span>
                <span className="font-bold text-amber-900">{chart.lunarDate} ({chart.lunarYearName})</span>
              </div>
              <div className="flex justify-between border-b border-dashed border-amber-300 pb-0.5">
                <span className="text-slate-400 font-bold">Bản Mệnh:</span>
                <span className="font-black text-rose-700">{chart.banMenh}</span>
              </div>
              <div className="flex justify-between border-b border-dashed border-amber-300 pb-0.5">
                <span className="text-slate-400 font-bold">Cục Khí:</span>
                <span className="font-bold text-amber-900">{chart.cuc}</span>
              </div>
              <div className="flex justify-between border-b border-dashed border-amber-300 pb-0.5">
                <span className="text-slate-400 font-bold">Mệnh / Thân:</span>
                <span className="font-bold text-indigo-900">{chart.cungMenh} • {chart.thanCuStr}</span>
              </div>
            </div>
          </div>
          {getCell(9)}
          {getCell(3)}
          {getCell(10)}
          {getCell(2)} {getCell(1)} {getCell(0)} {getCell(11)}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-6xl flex flex-col items-center gap-3.5 px-2 md:px-0 animate-in fade-in duration-300">
      
      {/* Header Banner - Ultra-Compact & Elegant */}
      <div className="w-full bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950 text-white rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 shadow-xs border border-amber-900/30 relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 z-10 w-full sm:w-auto">
          <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br from-amber-500 to-amber-600 rounded-lg flex items-center justify-center text-white shadow-xs shrink-0">
            <Users className="w-4 h-4" />
          </div>
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <h2 className="text-xs sm:text-sm font-black uppercase tracking-wider font-serif text-white">So Sánh 2 Lá Số</h2>
            <span className="text-[10px] text-amber-200/70 hidden md:inline">• Hợp hôn, đối tác & tương phối Mệnh - Phu Thê</span>
          </div>
        </div>

        {/* Purpose Selector - Compact Pill Group */}
        <div className="flex items-center gap-1 bg-black/40 backdrop-blur-md p-0.5 rounded-lg border border-white/10 z-10 w-full sm:w-auto justify-center">
          <button
            onClick={() => setPurpose('marriage')}
            className={`flex-1 sm:flex-none px-2.5 py-1 rounded-md text-[11px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
              purpose === 'marriage' 
                ? 'bg-amber-600 text-white shadow-xs' 
                : 'text-slate-300 hover:text-white hover:bg-white/10'
            }`}
          >
            <Heart className="w-3 h-3" />
            <span>Hôn Nhân</span>
          </button>
          <button
            onClick={() => setPurpose('business')}
            className={`flex-1 sm:flex-none px-2.5 py-1 rounded-md text-[11px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
              purpose === 'business' 
                ? 'bg-amber-600 text-white shadow-xs' 
                : 'text-slate-300 hover:text-white hover:bg-white/10'
            }`}
          >
            <Briefcase className="w-3 h-3" />
            <span>Đối Tác</span>
          </button>
          <button
            onClick={() => setPurpose('friendship')}
            className={`flex-1 sm:flex-none px-2.5 py-1 rounded-md text-[11px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
              purpose === 'friendship' 
                ? 'bg-amber-600 text-white shadow-xs' 
                : 'text-slate-300 hover:text-white hover:bg-white/10'
            }`}
          >
            <Users className="w-3 h-3" />
            <span>Bạn Bè</span>
          </button>
        </div>
      </div>

      {/* Input Summary Strip (Compact & High Information Density) */}
      <div className="w-full bg-white rounded-xl p-2 sm:px-3 sm:py-2 shadow-xs border border-slate-200/80 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2 flex-1 min-w-0 flex-wrap sm:flex-nowrap">
          {/* Person 1 Tag */}
          <div className="flex-1 min-w-[140px] flex items-center gap-1.5 bg-amber-50/90 border border-amber-200/80 px-2.5 py-1 rounded-lg text-xs font-bold text-amber-950">
            <span className="w-4 h-4 rounded-full bg-amber-600 text-white text-[10px] flex items-center justify-center font-black shrink-0">1</span>
            <span className="truncate max-w-[110px] sm:max-w-[140px]">{person1.name || 'Lá số 1'}</span>
            <span className="text-[10px] px-1 py-0.2 rounded bg-amber-200/70 text-amber-900 font-bold shrink-0">{person1.gender === 'M' ? 'Nam' : 'Nữ'}</span>
            <span className="text-[10px] text-amber-800/80 font-mono shrink-0 hidden sm:inline">
              ({person1.calendarType === 'lunar' ? `${person1.lDay}/${person1.lMonth}/${person1.lYear} AL` : `${person1.day}/${person1.month}/${person1.year}`} • {person1.hourStr}h)
            </span>
            {comparison?.person1?.cungPhi && (
              <span className="text-[10px] text-amber-900 font-black ml-auto shrink-0 bg-amber-200/50 px-1 rounded">
                {comparison.person1.cungPhi}
              </span>
            )}
          </div>

          {/* Swap Button */}
          <button
            type="button"
            onClick={handleSwap}
            className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-amber-700 transition-colors cursor-pointer shrink-0 border border-transparent hover:border-slate-200"
            title="Đổi vị trí 2 lá số"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
          </button>

          {/* Person 2 Tag */}
          <div className="flex-1 min-w-[140px] flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-lg text-xs font-bold text-slate-900">
            <span className="w-4 h-4 rounded-full bg-slate-700 text-white text-[10px] flex items-center justify-center font-black shrink-0">2</span>
            <span className="truncate max-w-[110px] sm:max-w-[140px]">{person2.name || 'Lá số 2'}</span>
            <span className="text-[10px] px-1 py-0.2 rounded bg-slate-200 text-slate-800 font-bold shrink-0">{person2.gender === 'M' ? 'Nam' : 'Nữ'}</span>
            <span className="text-[10px] text-slate-600 font-mono shrink-0 hidden sm:inline">
              ({person2.calendarType === 'lunar' ? `${person2.lDay}/${person2.lMonth}/${person2.lYear} AL` : `${person2.day}/${person2.month}/${person2.year}`} • {person2.hourStr}h)
            </span>
            {comparison?.person2?.cungPhi && (
              <span className="text-[10px] text-slate-800 font-black ml-auto shrink-0 bg-slate-200/60 px-1 rounded">
                {comparison.person2.cungPhi}
              </span>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 shrink-0 justify-end">
          <button
            type="button"
            onClick={() => {
              handlePerformComparison();
            }}
            className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg shadow-2xs transition-all flex items-center gap-1 cursor-pointer active:scale-95"
            title="Tính toán lại đối sánh"
          >
            <Compass className="w-3 h-3" />
            <span>So Sánh Lại</span>
          </button>
          <button
            type="button"
            onClick={() => setIsInputExpanded(!isInputExpanded)}
            className="px-2.5 py-1 bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-900 border border-slate-200 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer"
          >
            {isInputExpanded ? (
              <>
                <ChevronUp className="w-3.5 h-3.5 text-amber-700" />
                <span>Thu gọn</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5 text-amber-700" />
                <span>Sửa ngày giờ</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Input Form: 2 People Side-by-Side */}
      {isInputExpanded && (
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch bg-slate-50/70 p-2.5 sm:p-3 rounded-2xl border border-slate-200 animate-in fade-in zoom-in-98 duration-200">
          
          {/* Person 1 Card */}
          <div className="lg:col-span-5 bg-white p-3 rounded-xl shadow-xs border border-slate-200 flex flex-col justify-between">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 gap-2">
              <div className="flex items-center gap-1.5 flex-1 min-w-0">
                <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-800 border border-amber-200/80 font-black text-[11px] flex items-center justify-center shrink-0">1</span>
                <input
                  type="text"
                  value={person1.name}
                  onChange={e => setPerson1({ ...person1, name: e.target.value })}
                  placeholder="Tên lá số 1..."
                  className="font-bold text-slate-800 text-xs sm:text-sm border-b border-transparent focus:border-amber-500 focus:outline-none px-1 flex-1 min-w-0"
                />
              </div>

              {/* Gender radio */}
              <div className="flex items-center gap-2 shrink-0">
                <label className="flex items-center gap-1 text-xs font-bold cursor-pointer text-slate-700">
                  <input
                    type="radio"
                    name="gender1"
                    className="accent-amber-600"
                    checked={person1.gender === 'M'}
                    onChange={() => setPerson1({ ...person1, gender: 'M' })}
                  />
                  <span>Nam</span>
                </label>
                <label className="flex items-center gap-1 text-xs font-bold cursor-pointer text-slate-700">
                  <input
                    type="radio"
                    name="gender1"
                    className="accent-amber-600"
                    checked={person1.gender === 'F'}
                    onChange={() => setPerson1({ ...person1, gender: 'F' })}
                  />
                  <span>Nữ</span>
                </label>
              </div>

              {savedCharts.length > 0 && (
                <div className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowSelectModal1(!showSelectModal1)}
                    className="p-1 text-[11px] font-bold bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-800 rounded-lg border border-slate-200 flex items-center gap-1 transition-all"
                    title="Chọn từ danh sách lá số đã lưu"
                  >
                    <List className="w-3 h-3" />
                  </button>
                  {showSelectModal1 && (
                    <div className="absolute right-0 top-7 z-30 w-60 max-h-52 overflow-y-auto bg-white rounded-xl shadow-xl border border-slate-200 p-1 flex flex-col gap-1">
                      <div className="text-[10px] font-bold text-slate-400 uppercase px-2 py-0.5">Lá số đã lưu</div>
                      {savedCharts.map(c => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleSelectSaved(1, c)}
                          className="w-full text-left p-1.5 rounded-lg hover:bg-amber-50 flex flex-col text-xs transition-colors"
                        >
                          <span className="font-bold text-slate-800 truncate">{c.name}</span>
                          <span className="text-[10px] text-slate-400">{c.day ? `${c.day}/${c.month}/${c.year}` : c.solarDate} ({c.hourStr}h)</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Calendar Type */}
            <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 mb-2">
              <button
                type="button"
                onClick={() => setPerson1({ ...person1, calendarType: 'solar' })}
                className={`flex-1 py-0.5 rounded text-[11px] font-bold uppercase transition-all cursor-pointer ${
                  person1.calendarType === 'solar' ? 'bg-white text-amber-700 shadow-xs' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Dương Lịch
              </button>
              <button
                type="button"
                onClick={() => setPerson1({ ...person1, calendarType: 'lunar' })}
                className={`flex-1 py-0.5 rounded text-[11px] font-bold uppercase transition-all cursor-pointer ${
                  person1.calendarType === 'lunar' ? 'bg-white text-amber-700 shadow-xs' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Âm Lịch
              </button>
            </div>

            {/* Date inputs */}
            <div className="grid grid-cols-4 gap-1.5">
              {person1.calendarType === 'solar' ? (
                <>
                  <label className="flex flex-col text-center">
                    <span className="text-[9px] font-bold text-slate-400">NGÀY</span>
                    <input
                      type="number"
                      min="1"
                      max="31"
                      value={person1.day}
                      onChange={e => setPerson1({ ...person1, day: e.target.value })}
                      className="w-full text-center py-1 font-bold rounded-lg border border-slate-200 focus:border-amber-400 text-xs bg-slate-50"
                    />
                  </label>
                  <label className="flex flex-col text-center">
                    <span className="text-[9px] font-bold text-slate-400">THÁNG</span>
                    <input
                      type="number"
                      min="1"
                      max="12"
                      value={person1.month}
                      onChange={e => setPerson1({ ...person1, month: e.target.value })}
                      className="w-full text-center py-1 font-bold rounded-lg border border-slate-200 focus:border-amber-400 text-xs bg-slate-50"
                    />
                  </label>
                  <label className="flex flex-col text-center">
                    <span className="text-[9px] font-bold text-slate-400">NĂM</span>
                    <input
                      type="number"
                      min="1900"
                      max="2100"
                      value={person1.year}
                      onChange={e => setPerson1({ ...person1, year: e.target.value })}
                      className="w-full text-center py-1 font-bold rounded-lg border border-slate-200 focus:border-amber-400 text-xs bg-slate-50"
                    />
                  </label>
                </>
              ) : (
                <>
                  <label className="flex flex-col text-center">
                    <span className="text-[9px] font-bold text-slate-400">NGÀY(AL)</span>
                    <input
                      type="number"
                      min="1"
                      max="30"
                      value={person1.lDay}
                      onChange={e => setPerson1({ ...person1, lDay: e.target.value })}
                      className="w-full text-center py-1 font-bold rounded-lg border border-slate-200 focus:border-amber-400 text-xs bg-slate-50"
                    />
                  </label>
                  <label className="flex flex-col text-center">
                    <span className="text-[9px] font-bold text-slate-400">THÁNG(AL)</span>
                    <input
                      type="number"
                      min="1"
                      max="12"
                      value={person1.lMonth}
                      onChange={e => setPerson1({ ...person1, lMonth: e.target.value })}
                      className="w-full text-center py-1 font-bold rounded-lg border border-slate-200 focus:border-amber-400 text-xs bg-slate-50"
                    />
                  </label>
                  <label className="flex flex-col text-center">
                    <span className="text-[9px] font-bold text-slate-400">NĂM(AL)</span>
                    <input
                      type="number"
                      min="1900"
                      max="2100"
                      value={person1.lYear}
                      onChange={e => setPerson1({ ...person1, lYear: e.target.value })}
                      className="w-full text-center py-1 font-bold rounded-lg border border-slate-200 focus:border-amber-400 text-xs bg-slate-50"
                    />
                  </label>
                </>
              )}
              <label className="flex flex-col text-center">
                <span className="text-[9px] font-bold text-amber-600">GIỜ (0-23)</span>
                <input
                  type="number"
                  min="0"
                  max="23"
                  value={person1.hourStr}
                  onChange={e => setPerson1({ ...person1, hourStr: e.target.value })}
                  className="w-full text-center py-1 font-bold rounded-lg border border-amber-300 focus:border-amber-500 text-xs bg-amber-50 text-amber-900"
                />
              </label>
            </div>
          </div>

          {/* Center Actions (Swap & Compare) */}
          <div className="lg:col-span-2 flex lg:flex-col items-center justify-center gap-2 py-1">
            <button
              type="button"
              onClick={handleSwap}
              className="flex-1 lg:flex-none p-2 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 shadow-2xs hover:shadow text-slate-600 hover:text-amber-600 flex items-center justify-center gap-1 active:scale-95 cursor-pointer"
              title="Đổi vị trí Lá số 1 và Lá số 2"
            >
              <ArrowLeftRight className="w-4 h-4" />
              <span className="text-[11px] font-bold">Đổi Vị Trí</span>
            </button>

            <button
              type="button"
              onClick={() => {
                handlePerformComparison();
                setIsInputExpanded(false);
              }}
              className="flex-1 lg:flex-none lg:w-full py-2.5 px-3 bg-amber-600 hover:bg-amber-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-xs active:scale-95 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>So Sánh</span>
            </button>
          </div>

          {/* Person 2 Card */}
          <div className="lg:col-span-5 bg-white p-3 rounded-xl shadow-xs border border-slate-200 flex flex-col justify-between">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 gap-2">
              <div className="flex items-center gap-1.5 flex-1 min-w-0">
                <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-800 border border-slate-300 font-black text-[11px] flex items-center justify-center shrink-0">2</span>
                <input
                  type="text"
                  value={person2.name}
                  onChange={e => setPerson2({ ...person2, name: e.target.value })}
                  placeholder="Tên lá số 2..."
                  className="font-bold text-slate-800 text-xs sm:text-sm border-b border-transparent focus:border-amber-500 focus:outline-none px-1 flex-1 min-w-0"
                />
              </div>

              {/* Gender radio */}
              <div className="flex items-center gap-2 shrink-0">
                <label className="flex items-center gap-1 text-xs font-bold cursor-pointer text-slate-700">
                  <input
                    type="radio"
                    name="gender2"
                    className="accent-amber-600"
                    checked={person2.gender === 'M'}
                    onChange={() => setPerson2({ ...person2, gender: 'M' })}
                  />
                  <span>Nam</span>
                </label>
                <label className="flex items-center gap-1 text-xs font-bold cursor-pointer text-slate-700">
                  <input
                    type="radio"
                    name="gender2"
                    className="accent-amber-600"
                    checked={person2.gender === 'F'}
                    onChange={() => setPerson2({ ...person2, gender: 'F' })}
                  />
                  <span>Nữ</span>
                </label>
              </div>

              {savedCharts.length > 0 && (
                <div className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowSelectModal2(!showSelectModal2)}
                    className="p-1 text-[11px] font-bold bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-800 rounded-lg border border-slate-200 flex items-center gap-1 transition-all"
                    title="Chọn từ danh sách lá số đã lưu"
                  >
                    <List className="w-3 h-3" />
                  </button>
                  {showSelectModal2 && (
                    <div className="absolute right-0 top-7 z-30 w-60 max-h-52 overflow-y-auto bg-white rounded-xl shadow-xl border border-slate-200 p-1 flex flex-col gap-1">
                      <div className="text-[10px] font-bold text-slate-400 uppercase px-2 py-0.5">Lá số đã lưu</div>
                      {savedCharts.map(c => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleSelectSaved(2, c)}
                          className="w-full text-left p-1.5 rounded-lg hover:bg-amber-50 flex flex-col text-xs transition-colors"
                        >
                          <span className="font-bold text-slate-800 truncate">{c.name}</span>
                          <span className="text-[10px] text-slate-400">{c.day ? `${c.day}/${c.month}/${c.year}` : c.solarDate} ({c.hourStr}h)</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Calendar Type */}
            <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 mb-2">
              <button
                type="button"
                onClick={() => setPerson2({ ...person2, calendarType: 'solar' })}
                className={`flex-1 py-0.5 rounded text-[11px] font-bold uppercase transition-all cursor-pointer ${
                  person2.calendarType === 'solar' ? 'bg-white text-amber-700 shadow-xs' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Dương Lịch
              </button>
              <button
                type="button"
                onClick={() => setPerson2({ ...person2, calendarType: 'lunar' })}
                className={`flex-1 py-0.5 rounded text-[11px] font-bold uppercase transition-all cursor-pointer ${
                  person2.calendarType === 'lunar' ? 'bg-white text-amber-700 shadow-xs' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Âm Lịch
              </button>
            </div>

            {/* Date inputs */}
            <div className="grid grid-cols-4 gap-1.5">
              {person2.calendarType === 'solar' ? (
                <>
                  <label className="flex flex-col text-center">
                    <span className="text-[9px] font-bold text-slate-400">NGÀY</span>
                    <input
                      type="number"
                      min="1"
                      max="31"
                      value={person2.day}
                      onChange={e => setPerson2({ ...person2, day: e.target.value })}
                      className="w-full text-center py-1 font-bold rounded-lg border border-slate-200 focus:border-amber-400 text-xs bg-slate-50"
                    />
                  </label>
                  <label className="flex flex-col text-center">
                    <span className="text-[9px] font-bold text-slate-400">THÁNG</span>
                    <input
                      type="number"
                      min="1"
                      max="12"
                      value={person2.month}
                      onChange={e => setPerson2({ ...person2, month: e.target.value })}
                      className="w-full text-center py-1 font-bold rounded-lg border border-slate-200 focus:border-amber-400 text-xs bg-slate-50"
                    />
                  </label>
                  <label className="flex flex-col text-center">
                    <span className="text-[9px] font-bold text-slate-400">NĂM</span>
                    <input
                      type="number"
                      min="1900"
                      max="2100"
                      value={person2.year}
                      onChange={e => setPerson2({ ...person2, year: e.target.value })}
                      className="w-full text-center py-1 font-bold rounded-lg border border-slate-200 focus:border-amber-400 text-xs bg-slate-50"
                    />
                  </label>
                </>
              ) : (
                <>
                  <label className="flex flex-col text-center">
                    <span className="text-[9px] font-bold text-slate-400">NGÀY(AL)</span>
                    <input
                      type="number"
                      min="1"
                      max="30"
                      value={person2.lDay}
                      onChange={e => setPerson2({ ...person2, lDay: e.target.value })}
                      className="w-full text-center py-1 font-bold rounded-lg border border-slate-200 focus:border-amber-400 text-xs bg-slate-50"
                    />
                  </label>
                  <label className="flex flex-col text-center">
                    <span className="text-[9px] font-bold text-slate-400">THÁNG(AL)</span>
                    <input
                      type="number"
                      min="1"
                      max="12"
                      value={person2.lMonth}
                      onChange={e => setPerson2({ ...person2, lMonth: e.target.value })}
                      className="w-full text-center py-1 font-bold rounded-lg border border-slate-200 focus:border-amber-400 text-xs bg-slate-50"
                    />
                  </label>
                  <label className="flex flex-col text-center">
                    <span className="text-[9px] font-bold text-slate-400">NĂM(AL)</span>
                    <input
                      type="number"
                      min="1900"
                      max="2100"
                      value={person2.lYear}
                      onChange={e => setPerson2({ ...person2, lYear: e.target.value })}
                      className="w-full text-center py-1 font-bold rounded-lg border border-slate-200 focus:border-amber-400 text-xs bg-slate-50"
                    />
                  </label>
                </>
              )}
              <label className="flex flex-col text-center">
                <span className="text-[9px] font-bold text-amber-600">GIỜ (0-23)</span>
                <input
                  type="number"
                  min="0"
                  max="23"
                  value={person2.hourStr}
                  onChange={e => setPerson2({ ...person2, hourStr: e.target.value })}
                  className="w-full text-center py-1 font-bold rounded-lg border border-amber-300 focus:border-amber-500 text-xs bg-amber-50 text-amber-900"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Comparison Results Card */}
      {comparison && (
        <div className="w-full flex flex-col gap-3.5">
          
          {/* Main Score Hero Card - Ultra Compact & Balanced */}
          <div className="w-full bg-white rounded-xl p-3 sm:p-4 shadow-xs border border-slate-200/80 relative overflow-hidden">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
              
              {/* Score Dial & Titles */}
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="relative w-16 h-16 sm:w-18 sm:h-18 flex items-center justify-center shrink-0">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="42" className="text-slate-100" strokeWidth="9" stroke="currentColor" fill="transparent" />
                    <circle 
                      cx="50" 
                      cy="50" 
                      r="42" 
                      className={
                        comparison.totalScore >= 80 ? "text-emerald-500" :
                        comparison.totalScore >= 65 ? "text-blue-500" :
                        comparison.totalScore >= 50 ? "text-amber-500" : "text-rose-500"
                      }
                      strokeWidth="9" 
                      strokeDasharray={264} 
                      strokeDashoffset={264 - (264 * comparison.totalScore) / 100} 
                      strokeLinecap="round" 
                      stroke="currentColor" 
                      fill="transparent" 
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-base sm:text-lg font-black text-slate-800 tabular-nums tracking-tighter">
                      {comparison.totalScore}%
                    </span>
                    <span className="text-[7.5px] font-black uppercase text-slate-400 tracking-wider">Hòa Hợp</span>
                  </div>
                </div>

                <div className="flex flex-col flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${comparison.gradeBadgeColor}`}>
                      {comparison.grade}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      {purpose === 'marriage' ? 'Hôn nhân' : purpose === 'business' ? 'Đối tác' : 'Bằng hữu'}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 mt-0.5 font-serif truncate">
                    Tương Hợp: {comparison.person1.name} & {comparison.person2.name}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 leading-snug line-clamp-2">
                    {comparison.summary}
                  </p>
                </div>
              </div>

              {/* Action: Trigger AI Analysis */}
              <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-end">
                <button
                  onClick={handleStartAiAnalysis}
                  disabled={isAnalyzing}
                  className={`w-full sm:w-auto px-3.5 py-2 rounded-xl font-black text-xs uppercase tracking-wider shadow-2xs flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer ${
                    isAnalyzing
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      : 'bg-slate-900 hover:bg-slate-800 text-amber-300 border border-slate-700 shadow-slate-900/10'
                  }`}
                >
                  {isAnalyzing ? <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" /> : <Sparkles className="w-3.5 h-3.5 text-amber-300" />}
                  <span>{isAnalyzing ? 'Đang Luận Giải AI...' : 'Luận Giải Chi Tiết AI'}</span>
                </button>
              </div>
            </div>

            {/* Criteria Progress Bars - Streamlined Grid */}
            <div className="mt-2.5 pt-2.5 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              {comparison.criteria.map((c, i) => (
                <div key={i} className="bg-slate-50/70 p-2 rounded-lg border border-slate-100 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="font-bold text-slate-700 truncate">{c.name}</span>
                      <span className="font-mono font-bold text-amber-700 shrink-0 text-[10px]">{c.score}/{c.maxScore}</span>
                    </div>
                    <div className="w-full bg-slate-200/80 h-1 rounded-full overflow-hidden mb-1">
                      <div 
                        className={`h-full rounded-full ${
                          c.status === 'good' ? 'bg-emerald-500' : c.status === 'neutral' ? 'bg-amber-500' : 'bg-rose-500'
                        }`}
                        style={{ width: `${(c.score / c.maxScore) * 100}%` }}
                      />
                    </div>
                    <p className="text-[9.5px] font-medium text-slate-500 truncate" title={c.title}>
                      {c.title}
                    </p>
                  </div>
                  <span className={`mt-1 inline-block text-[8.5px] font-bold px-1.5 py-0.5 rounded text-center truncate ${
                    c.status === 'good' ? 'bg-emerald-100/80 text-emerald-700' :
                    c.status === 'neutral' ? 'bg-amber-100/80 text-amber-800' : 'bg-rose-100/80 text-rose-700'
                  }`}>
                    {c.highlight}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Section Navigation Tabs - Streamlined & Compact (4 equal columns, no clipping) */}
          <div className="w-full bg-slate-100/90 p-1 rounded-xl border border-slate-200 grid grid-cols-4 gap-1">
            <button
              type="button"
              onClick={() => setActiveResultTab('all')}
              className={`py-1.5 px-1 rounded-lg text-[11px] sm:text-xs font-bold transition-all text-center cursor-pointer truncate ${
                activeResultTab === 'all'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white'
              }`}
            >
              Tất Cả
            </button>
            <button
              type="button"
              onClick={() => setActiveResultTab('table')}
              className={`py-1.5 px-1 rounded-lg text-[11px] sm:text-xs font-bold transition-all text-center cursor-pointer truncate flex items-center justify-center gap-1 ${
                activeResultTab === 'table'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white'
              }`}
            >
              <TableProperties className="w-3.5 h-3.5 shrink-0 hidden sm:inline" />
              <span>Đối Chiếu</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveResultTab('charts')}
              className={`py-1.5 px-1 rounded-lg text-[11px] sm:text-xs font-bold transition-all text-center cursor-pointer truncate flex items-center justify-center gap-1 ${
                activeResultTab === 'charts'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white'
              }`}
            >
              <Compass className="w-3.5 h-3.5 shrink-0 hidden sm:inline" />
              <span>Bàn Cờ (2)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveResultTab('ai')}
              className={`py-1.5 px-1 rounded-lg text-[11px] sm:text-xs font-bold transition-all text-center cursor-pointer truncate flex items-center justify-center gap-1 ${
                activeResultTab === 'ai'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0 text-amber-300 hidden sm:inline" />
              <span>Luận Giải AI</span>
            </button>
          </div>

          {/* Head-to-Head Comparison Section */}
          {(activeResultTab === 'all' || activeResultTab === 'table') && (
            (() => {
              const elementCrit = comparison.criteria.find(c => c.category === 'element');
              const stemCrit = comparison.criteria.find(c => c.category === 'stem');
              const branchCrit = comparison.criteria.find(c => c.category === 'branch');
              const battrachCrit = comparison.criteria.find(c => c.category === 'battrach');
              const palaceCrit = comparison.criteria.find(c => c.category === 'palace');

              const compareRows = [
                {
                  id: 'can-chi',
                  label: 'Năm Sinh Can Chi',
                  badge: branchCrit?.highlight || stemCrit?.highlight || 'Bình Hòa',
                  badgeStatus: (branchCrit?.status === 'bad' || stemCrit?.status === 'bad') ? 'bad' : (branchCrit?.status === 'good' || stemCrit?.status === 'good') ? 'good' : 'neutral',
                  v1: `${comparison.person1.lunarYearName} (${comparison.person1.lunarDate})`,
                  v2: `${comparison.person2.lunarYearName} (${comparison.person2.lunarDate})`,
                  sub1: `Dương lịch: ${comparison.person1.solarDate}`,
                  sub2: `Dương lịch: ${comparison.person2.solarDate}`,
                  note: stemCrit && branchCrit ? `${stemCrit.title} • ${branchCrit.title}` : undefined,
                },
                {
                  id: 'menh-element',
                  label: 'Bản Mệnh & Ngũ Hành',
                  badge: elementCrit?.highlight || 'Ngũ Hành',
                  badgeStatus: elementCrit?.status || 'neutral',
                  v1: `${comparison.person1.menh} (${comparison.person1.hanh})`,
                  v2: `${comparison.person2.menh} (${comparison.person2.hanh})`,
                  note: elementCrit?.detail,
                },
                {
                  id: 'cung-phi',
                  label: 'Cung Phi Bát Trạch',
                  badge: battrachCrit?.highlight || 'Bát Trạch',
                  badgeStatus: battrachCrit?.status || 'neutral',
                  v1: `Cung ${comparison.person1.cungPhi} (${comparison.person1.gender === 'M' ? 'Nam Mạng' : 'Nữ Mạng'})`,
                  v2: `Cung ${comparison.person2.cungPhi} (${comparison.person2.gender === 'M' ? 'Nam Mạng' : 'Nữ Mạng'})`,
                  note: battrachCrit?.detail,
                },
                {
                  id: 'cuc-khi',
                  label: 'Cục Khí Mệnh Bàn',
                  badge: `${comparison.person1.cuc} • ${comparison.person2.cuc}`,
                  badgeStatus: 'neutral',
                  v1: comparison.person1.cuc,
                  v2: comparison.person2.cuc,
                },
                {
                  id: 'cung-menh',
                  label: 'Cung Mệnh (Chính Tinh)',
                  badge: `Tọa ${comparison.person1.menhZodiac} & ${comparison.person2.menhZodiac}`,
                  badgeStatus: 'neutral',
                  v1: `Tọa ${comparison.person1.menhZodiac}: ${comparison.person1.menhChinhTinh.join(', ') || 'Vô Chính Diệu'}`,
                  v2: `Tọa ${comparison.person2.menhZodiac}: ${comparison.person2.menhChinhTinh.join(', ') || 'Vô Chính Diệu'}`,
                },
                {
                  id: 'cung-phu-the',
                  label: 'Cung Phu Thê (Bạn Đời Direct)',
                  badge: palaceCrit?.highlight || 'Phu Thê',
                  badgeStatus: palaceCrit?.status || 'neutral',
                  v1: `${comparison.person1.phuTheZodiac ? `Tọa ${comparison.person1.phuTheZodiac}: ` : ''}${comparison.person1.phuTheChinhTinh.join(', ') || 'Vô Chính Diệu'}`,
                  v2: `${comparison.person2.phuTheZodiac ? `Tọa ${comparison.person2.phuTheZodiac}: ` : ''}${comparison.person2.phuTheChinhTinh.join(', ') || 'Vô Chính Diệu'}`,
                  note: palaceCrit?.detail,
                },
                {
                  id: 'cung-quan-loc',
                  label: 'Cung Quan Lộc (Xung Chiếu Phu Thê)',
                  badge: 'Bộ Ba Cung Thê',
                  badgeStatus: 'neutral',
                  v1: `${comparison.person1.quanLocZodiac ? `Tọa ${comparison.person1.quanLocZodiac}: ` : ''}${comparison.person1.quanLocChinhTinh?.join(', ') || 'Vô Chính Diệu'}`,
                  v2: `${comparison.person2.quanLocZodiac ? `Tọa ${comparison.person2.quanLocZodiac}: ` : ''}${comparison.person2.quanLocChinhTinh?.join(', ') || 'Vô Chính Diệu'}`,
                },
                {
                  id: 'cung-no-boc',
                  label: 'Cung Nô Bộc (Tri Kỷ & Nhân Duyên)',
                  badge: 'Bộ Ba Cung Thê',
                  badgeStatus: 'neutral',
                  v1: `${comparison.person1.noBocZodiac ? `Tọa ${comparison.person1.noBocZodiac}: ` : ''}${comparison.person1.noBocChinhTinh.join(', ') || 'Vô Chính Diệu'}`,
                  v2: `${comparison.person2.noBocZodiac ? `Tọa ${comparison.person2.noBocZodiac}: ` : ''}${comparison.person2.noBocChinhTinh.join(', ') || 'Vô Chính Diệu'}`,
                },
              ];

              return (
                <div className="w-full bg-white rounded-xl p-3 sm:p-4 shadow-xs border border-slate-200/80 flex flex-col gap-2.5">
                  {/* Header & View Mode Switch */}
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 gap-2 flex-wrap">
                    <h3 className="text-xs sm:text-sm font-black text-slate-800 uppercase tracking-wider font-serif flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-amber-600" />
                      <span>Bảng Đối Chiếu Song Song</span>
                    </h3>

                    <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setCompareViewMode('cards')}
                        className={`px-2 py-0.5 rounded-md font-bold transition-all flex items-center gap-1 cursor-pointer ${
                          compareViewMode === 'cards' ? 'bg-white text-amber-800 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        <LayoutGrid className="w-3 h-3" />
                        <span>Thẻ Gọn</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setCompareViewMode('table')}
                        className={`px-2 py-0.5 rounded-md font-bold transition-all flex items-center gap-1 cursor-pointer ${
                          compareViewMode === 'table' ? 'bg-white text-amber-800 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        <TableProperties className="w-3 h-3" />
                        <span>Dạng Bảng</span>
                      </button>
                    </div>
                  </div>

                  {/* 1. CARDS VIEW (Clean, Highly Readable, Mobile Optimized) */}
                  {compareViewMode === 'cards' ? (
                    <div className="flex flex-col gap-2">
                      {/* Person Profile Header Strip */}
                      <div className="grid grid-cols-2 gap-2 bg-slate-50/80 p-1.5 rounded-lg border border-slate-200/60">
                        <div className="flex items-center gap-1.5 bg-white px-2 py-1 rounded-md border border-amber-200/80 shadow-2xs">
                          <span className="w-4 h-4 rounded-full bg-amber-600 text-white font-black text-[10px] flex items-center justify-center shrink-0">1</span>
                          <div className="min-w-0 flex-1">
                            <p className="font-bold text-xs text-amber-950 truncate">{comparison.person1.name}</p>
                            <p className="text-[9.5px] text-amber-700/80 font-medium truncate">
                              {comparison.person1.gender === 'M' ? 'Nam' : 'Nữ'} • {comparison.person1.lunarYearName}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 bg-white px-2 py-1 rounded-md border border-slate-200 shadow-2xs">
                          <span className="w-4 h-4 rounded-full bg-slate-700 text-white font-black text-[10px] flex items-center justify-center shrink-0">2</span>
                          <div className="min-w-0 flex-1">
                            <p className="font-bold text-xs text-slate-900 truncate">{comparison.person2.name}</p>
                            <p className="text-[9.5px] text-slate-500 font-medium truncate">
                              {comparison.person2.gender === 'M' ? 'Nam' : 'Nữ'} • {comparison.person2.lunarYearName}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Comparative Items Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {compareRows.map(row => {
                          const badgeColor = 
                            row.badgeStatus === 'good' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                            row.badgeStatus === 'bad' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                            'bg-amber-50 text-amber-800 border-amber-200/80';

                          return (
                            <div key={row.id} className="bg-slate-50/60 hover:bg-slate-50 rounded-lg p-2 border border-slate-200/70 flex flex-col justify-between transition-colors">
                              <div>
                                <div className="flex items-center justify-between gap-1.5 mb-1.5">
                                  <span className="text-[10.5px] font-black uppercase tracking-wider text-slate-600 flex items-center gap-1 truncate">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                                    <span>{row.label}</span>
                                  </span>
                                  {row.badge && (
                                    <span className={`text-[9.5px] font-bold px-1.5 py-0.2 rounded-full border shrink-0 ${badgeColor}`}>
                                      {row.badge}
                                    </span>
                                  )}
                                </div>

                                <div className="grid grid-cols-2 gap-1.5 text-xs">
                                  <div className="bg-amber-50/70 border border-amber-100 rounded-md p-1.5 flex flex-col justify-center">
                                    <span className="text-[10px] font-bold text-amber-950 leading-tight">
                                      {row.v1}
                                    </span>
                                    {row.sub1 && (
                                      <span className="text-[9px] text-amber-700/70 mt-0.5 truncate">{row.sub1}</span>
                                    )}
                                  </div>

                                  <div className="bg-white border border-slate-200 rounded-md p-1.5 flex flex-col justify-center">
                                    <span className="text-[10px] font-bold text-slate-800 leading-tight">
                                      {row.v2}
                                    </span>
                                    {row.sub2 && (
                                      <span className="text-[9px] text-slate-400 mt-0.5 truncate">{row.sub2}</span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {row.note && (
                                <p className="text-[9.5px] text-slate-500 italic mt-1.5 pl-0.5 leading-snug line-clamp-2" title={row.note}>
                                  {row.note}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    /* 2. TABLE VIEW (Refined, Well-Proportioned) */
                    <div className="overflow-x-auto rounded-lg border border-slate-200/80">
                      <table className="w-full text-xs text-left">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-bold uppercase text-[9.5px] tracking-wider">
                            <th className="py-2 px-3 w-[28%]">Hạng Mục</th>
                            <th className="py-2 px-3 text-amber-900 bg-amber-50/50 font-black w-[36%] border-l border-slate-200/60">
                              <span className="flex items-center gap-1">
                                <span className="w-3.5 h-3.5 rounded-full bg-amber-600 text-white text-[8.5px] flex items-center justify-center font-black">1</span>
                                <span className="truncate">{comparison.person1.name}</span>
                              </span>
                            </th>
                            <th className="py-2 px-3 text-slate-900 bg-slate-50 font-black w-[36%] border-l border-slate-200/60">
                              <span className="flex items-center gap-1">
                                <span className="w-3.5 h-3.5 rounded-full bg-slate-700 text-white text-[8.5px] flex items-center justify-center font-black">2</span>
                                <span className="truncate">{comparison.person2.name}</span>
                              </span>
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-700">
                          {compareRows.map(row => (
                            <tr key={row.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="py-1.5 px-3 font-bold text-slate-600 bg-slate-50/30">
                                <div>{row.label}</div>
                                {row.badge && (
                                  <div className="text-[9px] font-semibold text-amber-700 mt-0.5">{row.badge}</div>
                                )}
                              </td>
                              <td className="py-1.5 px-3 font-bold text-amber-950 bg-amber-50/20 border-l border-slate-100">
                                <div>{row.v1}</div>
                                {row.sub1 && <div className="text-[9.5px] text-amber-700/70 font-normal">{row.sub1}</div>}
                              </td>
                              <td className="py-1.5 px-3 font-bold text-slate-800 border-l border-slate-100">
                                <div>{row.v2}</div>
                                {row.sub2 && <div className="text-[9.5px] text-slate-400 font-normal">{row.sub2}</div>}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Insights Block (Strengths, Challenges, Advices) */}
                  <div className="mt-1 pt-3 border-t border-slate-100 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-black uppercase text-slate-700 font-serif flex items-center gap-1.5">
                        <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                        <span>Tổng Kết Nhận Định & Hóa Giải</span>
                      </span>

                      {/* Mobile Insight Tabs Switcher */}
                      <div className="flex md:hidden bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-[11px] w-full sm:w-auto">
                        <button
                          type="button"
                          onClick={() => setActiveInsightTab('strengths')}
                          className={`flex-1 sm:flex-none py-1 px-2 rounded-md font-bold transition-all text-center cursor-pointer ${
                            activeInsightTab === 'strengths' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-emerald-700'
                          }`}
                        >
                          Điểm Mạnh ({comparison.strengths.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveInsightTab('challenges')}
                          className={`flex-1 sm:flex-none py-1 px-2 rounded-md font-bold transition-all text-center cursor-pointer ${
                            activeInsightTab === 'challenges' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600 hover:text-amber-700'
                          }`}
                        >
                          Thử Thách ({comparison.challenges.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveInsightTab('advices')}
                          className={`flex-1 sm:flex-none py-1 px-2 rounded-md font-bold transition-all text-center cursor-pointer ${
                            activeInsightTab === 'advices' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-indigo-700'
                          }`}
                        >
                          Lời Khuyên ({comparison.advices.length})
                        </button>
                      </div>
                    </div>

                    {/* Mobile active insight container */}
                    <div className="block md:hidden">
                      {activeInsightTab === 'strengths' && (
                        <div className="p-3 bg-emerald-50/80 rounded-xl border border-emerald-200/80 flex flex-col gap-2 animate-in fade-in duration-150">
                          <div className="flex items-center gap-1.5 text-emerald-900 font-bold text-xs uppercase">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span>Điểm Mạnh Tương Sinh ({comparison.strengths.length})</span>
                          </div>
                          <div className="space-y-1.5">
                            {comparison.strengths.map((s, idx) => (
                              <div key={idx} className="flex items-start gap-2 text-xs text-slate-800 bg-white/90 p-2 rounded-lg border border-emerald-100 shadow-2xs">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                                <span className="leading-relaxed font-medium">{s}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {activeInsightTab === 'challenges' && (
                        <div className="p-3 bg-amber-50/80 rounded-xl border border-amber-200/80 flex flex-col gap-2 animate-in fade-in duration-150">
                          <div className="flex items-center gap-1.5 text-amber-900 font-bold text-xs uppercase">
                            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                            <span>Thử Thách Cần Lưu Tâm ({comparison.challenges.length})</span>
                          </div>
                          <div className="space-y-1.5">
                            {comparison.challenges.map((c, idx) => (
                              <div key={idx} className="flex items-start gap-2 text-xs text-slate-800 bg-white/90 p-2 rounded-lg border border-amber-100 shadow-2xs">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                                <span className="leading-relaxed font-medium">{c}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {activeInsightTab === 'advices' && (
                        <div className="p-3 bg-indigo-50/80 rounded-xl border border-indigo-200/80 flex flex-col gap-2 animate-in fade-in duration-150">
                          <div className="flex items-center gap-1.5 text-indigo-900 font-bold text-xs uppercase">
                            <Lightbulb className="w-4 h-4 text-indigo-600 shrink-0" />
                            <span>Lời Khuyên & Hóa Giải ({comparison.advices.length})</span>
                          </div>
                          <div className="space-y-1.5">
                            {comparison.advices.map((a, idx) => (
                              <div key={idx} className="flex items-start gap-2 text-xs text-slate-800 bg-white/90 p-2 rounded-lg border border-indigo-100 shadow-2xs">
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                                <span className="leading-relaxed font-medium">{a}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Desktop 3 Columns (>= md) */}
                    <div className="hidden md:grid md:grid-cols-3 gap-2.5">
                      <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-100 flex flex-col gap-2">
                        <div className="flex items-center gap-1.5 text-emerald-900 font-bold text-xs uppercase">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>Điểm Mạnh Tương Sinh</span>
                        </div>
                        <div className="space-y-1.5">
                          {comparison.strengths.map((s, idx) => (
                            <div key={idx} className="flex items-start gap-1.5 text-xs text-slate-700 bg-white/80 p-2 rounded-lg border border-emerald-100/60">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                              <span className="leading-relaxed">{s}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200/70 flex flex-col gap-2">
                        <div className="flex items-center gap-1.5 text-amber-900 font-bold text-xs uppercase">
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                          <span>Thử Thách Cần Lưu Tâm</span>
                        </div>
                        <div className="space-y-1.5">
                          {comparison.challenges.map((c, idx) => (
                            <div key={idx} className="flex items-start gap-1.5 text-xs text-slate-700 bg-white/80 p-2 rounded-lg border border-amber-100/60">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                              <span className="leading-relaxed">{c}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-200/70 flex flex-col gap-2">
                        <div className="flex items-center gap-1.5 text-indigo-900 font-bold text-xs uppercase">
                          <Lightbulb className="w-4 h-4 text-indigo-600 shrink-0" />
                          <span>Lời Khuyên & Hóa Giải</span>
                        </div>
                        <div className="space-y-1.5">
                          {comparison.advices.map((a, idx) => (
                            <div key={idx} className="flex items-start gap-1.5 text-xs text-slate-700 bg-white/80 p-2 rounded-lg border border-indigo-100/60">
                              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                              <span className="leading-relaxed">{a}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()
          )}

          {/* Dual Chart Viewer Section */}
          {(activeResultTab === 'all' || activeResultTab === 'charts') && (
            <div className="w-full bg-white rounded-2xl p-3 sm:p-4 shadow-xs border border-slate-200/80 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                <div className="flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-amber-600" />
                  <h3 className="text-xs sm:text-sm font-black text-slate-800 uppercase tracking-wider font-serif">
                    Xem 2 Lá Số Tử Vi
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 ml-auto">
                  {/* View switcher */}
                  <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setViewMode('sideBySide')}
                      className={`px-2 py-1 rounded transition-all cursor-pointer ${
                        viewMode === 'sideBySide' ? 'bg-white text-amber-800 shadow-xs' : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      Song Song
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('chart1')}
                      className={`px-2 py-1 rounded transition-all cursor-pointer ${
                        viewMode === 'chart1' ? 'bg-white text-amber-800 shadow-xs' : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      Lá Số 1
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('chart2')}
                      className={`px-2 py-1 rounded transition-all cursor-pointer ${
                        viewMode === 'chart2' ? 'bg-white text-amber-800 shadow-xs' : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      Lá Số 2
                    </button>
                  </div>

                  {/* Scale & Controls */}
                  <div className="flex items-center gap-0.5 bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAutoFit(true);
                        if (chartContainerRef.current) {
                          const cw = chartContainerRef.current.clientWidth || chartContainerRef.current.offsetWidth;
                          const avail = Math.max(260, cw - (cw < 640 ? 16 : 32));
                          const opt = viewMode === 'sideBySide' && cw >= 1024 
                            ? Math.min(0.85, Math.max(0.32, (avail - 32) / 1600))
                            : Math.min(0.85, Math.max(0.32, avail / 800));
                          setGridScale(Math.round(opt * 100) / 100);
                        }
                      }}
                      className={`px-1.5 py-0.5 text-[10px] rounded transition-all cursor-pointer ${
                        isAutoFit ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600 hover:bg-white'
                      }`}
                      title="Vừa màn hình"
                    >
                      Vừa khung
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAutoFit(false);
                        setGridScale(prev => Math.max(0.30, Math.round((prev - 0.05) * 100) / 100));
                      }}
                      className="p-1 hover:bg-white rounded text-slate-600 cursor-pointer"
                      title="Thu nhỏ"
                    >
                      <ZoomOut className="w-3 h-3" />
                    </button>
                    <span className="text-[10px] font-mono px-1 text-slate-700">{Math.round(gridScale * 100)}%</span>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAutoFit(false);
                        setGridScale(prev => Math.min(1.0, Math.round((prev + 0.05) * 100) / 100));
                      }}
                      className="p-1 hover:bg-white rounded text-slate-600 cursor-pointer"
                      title="Phóng to"
                    >
                      <ZoomIn className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Display Grids with measured responsive container */}
              <div 
                ref={chartContainerRef}
                className="w-full bg-slate-100/60 p-1.5 sm:p-3 rounded-xl overflow-x-auto flex justify-start lg:justify-center border border-slate-200/60 shadow-inner"
              >
                {viewMode === 'sideBySide' ? (
                  <div className="flex flex-col lg:flex-row items-center gap-4 lg:gap-6 py-1 mx-auto">
                    {/* Chart 1 */}
                    <div className="flex flex-col items-center flex-shrink-0">
                      <div 
                        className="flex items-center justify-between mb-1.5 px-1 w-full"
                        style={{ width: `${Math.round(800 * gridScale)}px`, maxWidth: '100%' }}
                      >
                        <span className="text-[11px] font-black text-amber-900 uppercase px-2 py-0.5 bg-amber-50 border border-amber-200/80 rounded-full truncate max-w-[180px] sm:max-w-[260px]">
                          Lá Số 1: {comparison.person1.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => setFullscreenChart(1)}
                          className="flex items-center gap-1 text-[10px] font-bold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-1.5 py-0.5 rounded transition-colors shadow-2xs cursor-pointer shrink-0"
                          title="Phóng to Lá số 1"
                        >
                          <Maximize2 className="w-3 h-3 text-amber-600" />
                          <span>Xem lớn</span>
                        </button>
                      </div>
                      <div 
                        className="relative overflow-hidden rounded-xl border border-amber-300/80 shadow-xs bg-amber-50/40"
                        style={{ 
                          width: `${Math.round(800 * gridScale)}px`, 
                          height: `${Math.round(1100 * gridScale)}px`,
                          maxWidth: '100vw',
                        }}
                      >
                        <div 
                          className="absolute top-0 left-0 transition-transform duration-200"
                          style={{ 
                            width: '800px', 
                            height: '1100px', 
                            transform: `scale(${gridScale})`,
                            transformOrigin: '0 0',
                          }}
                        >
                          {renderMiniChart(chart1, comparison.person1.name)}
                        </div>
                      </div>
                    </div>

                    {/* Chart 2 */}
                    <div className="flex flex-col items-center flex-shrink-0">
                      <div 
                        className="flex items-center justify-between mb-1.5 px-1 w-full"
                        style={{ width: `${Math.round(800 * gridScale)}px`, maxWidth: '100%' }}
                      >
                        <span className="text-[11px] font-black text-slate-800 uppercase px-2 py-0.5 bg-slate-100 border border-slate-200 rounded-full truncate max-w-[180px] sm:max-w-[260px]">
                          Lá Số 2: {comparison.person2.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => setFullscreenChart(2)}
                          className="flex items-center gap-1 text-[10px] font-bold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-1.5 py-0.5 rounded transition-colors shadow-2xs cursor-pointer shrink-0"
                          title="Phóng to Lá số 2"
                        >
                          <Maximize2 className="w-3 h-3 text-amber-600" />
                          <span>Xem lớn</span>
                        </button>
                      </div>
                      <div 
                        className="relative overflow-hidden rounded-xl border border-amber-300/80 shadow-xs bg-amber-50/40"
                        style={{ 
                          width: `${Math.round(800 * gridScale)}px`, 
                          height: `${Math.round(1100 * gridScale)}px`,
                          maxWidth: '100vw',
                        }}
                      >
                        <div 
                          className="absolute top-0 left-0 transition-transform duration-200"
                          style={{ 
                            width: '800px', 
                            height: '1100px', 
                            transform: `scale(${gridScale})`,
                            transformOrigin: '0 0',
                          }}
                        >
                          {renderMiniChart(chart2, comparison.person2.name)}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : viewMode === 'chart1' ? (
                  <div className="flex flex-col items-center py-1 flex-shrink-0 mx-auto">
                    <div 
                      className="flex items-center justify-between mb-1.5 px-1 w-full"
                      style={{ width: `${Math.round(800 * gridScale)}px`, maxWidth: '100%' }}
                    >
                      <span className="text-[11px] font-black text-amber-900 uppercase px-2 py-0.5 bg-amber-50 border border-amber-200/80 rounded-full truncate max-w-[200px] sm:max-w-[320px]">
                        Lá Số 1: {comparison.person1.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => setFullscreenChart(1)}
                        className="flex items-center gap-1 text-[10px] font-bold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-1.5 py-0.5 rounded transition-colors shadow-2xs cursor-pointer shrink-0"
                        title="Phóng to Lá số 1"
                      >
                        <Maximize2 className="w-3 h-3 text-amber-600" />
                        <span>Toàn màn hình</span>
                      </button>
                    </div>
                    <div 
                      className="relative overflow-hidden rounded-xl border border-amber-300/80 shadow-xs bg-amber-50/40"
                      style={{ 
                        width: `${Math.round(800 * gridScale)}px`, 
                        height: `${Math.round(1100 * gridScale)}px`,
                        maxWidth: '100vw',
                      }}
                    >
                      <div 
                        className="absolute top-0 left-0 transition-transform duration-200"
                        style={{ 
                          width: '800px', 
                          height: '1100px', 
                          transform: `scale(${gridScale})`,
                          transformOrigin: '0 0',
                        }}
                      >
                        {renderMiniChart(chart1, comparison.person1.name)}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center py-1 flex-shrink-0 mx-auto">
                    <div 
                      className="flex items-center justify-between mb-1.5 px-1 w-full"
                      style={{ width: `${Math.round(800 * gridScale)}px`, maxWidth: '100%' }}
                    >
                      <span className="text-[11px] font-black text-slate-800 uppercase px-2 py-0.5 bg-slate-100 border border-slate-200 rounded-full truncate max-w-[200px] sm:max-w-[320px]">
                        Lá Số 2: {comparison.person2.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => setFullscreenChart(2)}
                        className="flex items-center gap-1 text-[10px] font-bold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-1.5 py-0.5 rounded transition-colors shadow-2xs cursor-pointer shrink-0"
                        title="Phóng to Lá số 2"
                      >
                        <Maximize2 className="w-3 h-3 text-amber-600" />
                        <span>Toàn màn hình</span>
                      </button>
                    </div>
                    <div 
                      className="relative overflow-hidden rounded-xl border border-amber-300/80 shadow-xs bg-amber-50/40"
                      style={{ 
                        width: `${Math.round(800 * gridScale)}px`, 
                        height: `${Math.round(1100 * gridScale)}px`,
                        maxWidth: '100vw',
                      }}
                    >
                      <div 
                        className="absolute top-0 left-0 transition-transform duration-200"
                        style={{ 
                          width: '800px', 
                          height: '1100px', 
                          transform: `scale(${gridScale})`,
                          transformOrigin: '0 0',
                        }}
                      >
                        {renderMiniChart(chart2, comparison.person2.name)}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* AI Analysis Section */}
          {(activeResultTab === 'all' || activeResultTab === 'ai') && (
            <div ref={aiSectionRef} className="w-full bg-white rounded-2xl p-3.5 sm:p-5 shadow-sm border border-slate-200/80 flex flex-col relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600" />
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-amber-50 rounded-xl text-amber-600 border border-amber-200/60 shrink-0">
                    <BrainCircuit className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-black text-slate-800 uppercase tracking-tight font-serif">
                      Luận Giải Chi Tiết AI (Gemini)
                    </h3>
                    <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1 mt-0.5">
                      <Sparkles className="w-3 h-3 text-amber-500" />
                      <span>Đối chiếu số mệnh & hợp hôn Tử Vi</span>
                    </p>
                  </div>
                </div>

                {aiAnalysis && (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      onClick={handleCopyAnalysis}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-all flex items-center gap-1 active:scale-95 cursor-pointer"
                    >
                      {copiedAnalysis ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedAnalysis ? 'Đã chép' : 'Sao chép'}</span>
                    </button>
                    <button
                      onClick={handleExportPDF}
                      disabled={isExportingPDF}
                      className="px-3 py-1 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg transition-all shadow-2xs flex items-center gap-1 active:scale-95 disabled:opacity-50 cursor-pointer"
                    >
                      {isExportingPDF ? <Loader2 className="w-3 h-3 animate-spin" /> : <FileDown className="w-3 h-3" />}
                      <span>Xuất PDF</span>
                    </button>
                    <button
                      onClick={handleStartAiAnalysis}
                      disabled={isAnalyzing}
                      className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-all border border-slate-200 flex items-center gap-1 active:scale-95 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Luận giải lại</span>
                    </button>
                  </div>
                )}
              </div>

              {/* AI Content Area */}
              {isAnalyzing ? (
                <div className="p-6 sm:p-8 bg-amber-50/40 rounded-xl border border-amber-200/80 text-center flex flex-col items-center justify-center gap-3 animate-in fade-in duration-200">
                  <div className="relative flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full border-4 border-amber-200 border-t-amber-600 animate-spin" />
                    <Sparkles className="w-5 h-5 text-amber-600 absolute animate-pulse" />
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <h4 className="font-black text-amber-950 text-sm sm:text-base font-serif">
                      Đang Khởi Tạo Luận Giải AI Chuyên Sâu...
                    </h4>
                    <p className="text-xs text-amber-800/80 max-w-md font-medium">
                      Hệ thống đang tổng hợp 12 cung diệu, can chi ngũ hành và Bát Trạch của 2 lá số ({comparison.person1.name} & {comparison.person2.name}). Quá trình phân tích có thể mất vài giây.
                    </p>
                  </div>
                </div>
              ) : aiAnalysis ? (
                <div className="w-full flex flex-col gap-4">
                  <div className="p-3.5 sm:p-5 bg-amber-50/30 rounded-xl border border-amber-100/80 leading-relaxed text-slate-800 text-xs sm:text-sm font-serif">
                    <CopyableMarkdown content={aiAnalysis} />
                    {(aiAnalysis.includes('⚠️') || aiAnalysis.includes('gián đoạn') || aiAnalysis.includes('quá tải') || aiAnalysis.includes('thử lại') || aiAnalysis.includes('AI_QUOTA_EXHAUSTED')) && (
                      <div className="mt-3 pt-3 border-t border-amber-200/60 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleStartAiAnalysis()}
                          className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Thử Lại Luận Giải Ngay</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Follow up conversation */}
                  <div className="pt-3 border-t border-slate-100 flex flex-col gap-3">
                    <h4 className="text-[11px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                      <MessageSquareShare className="w-3.5 h-3.5 text-amber-600" />
                      <span>Hỏi Đáp Thêm Về Mối Quan Hệ Này</span>
                    </h4>

                    {chatMessages.slice(2).map((msg, i) => (
                      <div 
                        key={i} 
                        className={`p-3 rounded-xl text-xs sm:text-sm ${
                          msg.role === 'user' 
                            ? 'bg-slate-100 text-slate-800 ml-4 self-end max-w-2xl font-sans font-medium' 
                            : 'bg-amber-50/40 border border-amber-200/60 text-slate-800 mr-4 self-start max-w-3xl font-serif'
                        }`}
                      >
                        <CopyableMarkdown content={msg.text} />
                      </div>
                    ))}

                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        placeholder="Đặt câu hỏi: Ví dụ: Năm nào kết hôn tốt? Cách hóa giải bất đồng tài chính?..."
                        value={userQuestion}
                        onChange={e => setUserQuestion(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleAskQuestion()}
                        disabled={isAskingQuestion}
                        className="flex-1 px-3 py-2 rounded-xl border border-slate-200 focus:border-amber-400 text-xs bg-slate-50 font-medium outline-none"
                      />
                      <button
                        onClick={handleAskQuestion}
                        disabled={isAskingQuestion || !userQuestion.trim()}
                        className="px-4 py-2 bg-slate-900 hover:bg-amber-600 text-white rounded-xl font-bold text-xs uppercase transition-all disabled:opacity-50 active:scale-95 flex items-center gap-1 cursor-pointer"
                      >
                        {isAskingQuestion ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                        <span>Gửi</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-5 sm:p-6 bg-slate-50/60 rounded-xl border border-dashed border-slate-200 text-center flex flex-col items-center gap-2">
                  <BrainCircuit className="w-8 h-8 text-slate-300" />
                  <h4 className="font-bold text-slate-700 text-xs sm:text-sm">
                    Chưa có bài luận giải chi tiết AI cho 2 lá số này
                  </h4>
                  <p className="text-[11px] text-slate-400 max-w-md">
                    Bấm nút <b>"Luận Giải Chi Tiết AI"</b> phía trên để AI đối chiếu tinh diệu 12 cung, xem duyên nợ tiền định, tài lộc sự nghiệp và lời khuyên hóa giải cụ thể cho 2 người.
                  </p>
                  <button
                    onClick={handleStartAiAnalysis}
                    disabled={isAnalyzing}
                    className="mt-1 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-xs active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                    <span>Bắt Đầu Luận Giải Ngay</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Fullscreen Chart Modal */}
      {fullscreenChart !== null && (
        <div 
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-2 sm:p-4 overflow-y-auto"
          onClick={() => setFullscreenChart(null)}
        >
          <div 
            className="bg-white rounded-2xl max-w-5xl w-full max-h-[96vh] flex flex-col overflow-hidden shadow-2xl border border-amber-200 animate-in fade-in zoom-in-95 duration-200"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950 text-white shadow-md border-b border-amber-500/30">
              <div className="flex items-center gap-3">
                <Compass className="w-5 h-5 text-amber-300" />
                <h3 className="font-bold text-sm sm:text-base font-serif uppercase tracking-wider">
                  {fullscreenChart === 1 ? `Lá Số 1: ${comparison?.person1?.name || person1.name}` : `Lá Số 2: ${comparison?.person2?.name || person2.name}`}
                </h3>
              </div>
              <div className="flex items-center gap-2 flex-wrap justify-end">
                {/* Scale buttons in modal */}
                <div className="flex items-center gap-1 bg-black/25 p-0.5 rounded-lg border border-white/20 text-xs font-bold text-white">
                  <button
                    type="button"
                    onClick={() => {
                      setFullscreenAutoFit(true);
                      const availW = Math.max(280, window.innerWidth - 32);
                      const availH = Math.max(380, window.innerHeight - 120);
                      const fit = Math.min(1.0, Math.max(0.32, Math.min(availW / 800, availH / 1100)));
                      setFullscreenScale(Math.round(fit * 100) / 100);
                    }}
                    className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${fullscreenAutoFit ? 'bg-white text-slate-900 shadow' : 'text-white/80 hover:text-white'}`}
                    title="Vừa màn hình"
                  >
                    Vừa khung
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFullscreenAutoFit(false);
                      setFullscreenScale(1.0);
                    }}
                    className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${!fullscreenAutoFit && fullscreenScale === 1.0 ? 'bg-white text-slate-900 shadow' : 'text-white/80 hover:text-white'}`}
                    title="Kích thước gốc 100%"
                  >
                    100%
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFullscreenAutoFit(false);
                      setFullscreenScale(prev => Math.max(0.30, Math.round((prev - 0.05) * 100) / 100));
                    }}
                    className="p-1 hover:bg-white/20 rounded text-white cursor-pointer"
                    title="Thu nhỏ"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-[10px] font-mono px-1">{Math.round(fullscreenScale * 100)}%</span>
                  <button
                    type="button"
                    onClick={() => {
                      setFullscreenAutoFit(false);
                      setFullscreenScale(prev => Math.min(1.2, Math.round((prev + 0.05) * 100) / 100));
                    }}
                    className="p-1 hover:bg-white/20 rounded text-white cursor-pointer"
                    title="Phóng to"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex bg-black/25 p-0.5 rounded-lg text-xs font-bold border border-white/20">
                  <button
                    type="button"
                    onClick={() => setFullscreenChart(1)}
                    className={`px-3 py-1 rounded transition-colors cursor-pointer ${fullscreenChart === 1 ? 'bg-amber-600 text-white shadow' : 'text-white/80 hover:text-white'}`}
                  >
                    Lá Số 1
                  </button>
                  <button
                    type="button"
                    onClick={() => setFullscreenChart(2)}
                    className={`px-3 py-1 rounded transition-colors cursor-pointer ${fullscreenChart === 2 ? 'bg-amber-600 text-white shadow' : 'text-white/80 hover:text-white'}`}
                  >
                    Lá Số 2
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setFullscreenChart(null)}
                  className="p-1.5 hover:bg-white/20 rounded-lg transition-colors text-white cursor-pointer"
                  title="Đóng (Esc)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Scrollable body with safely scaled chart */}
            <div className="flex-1 overflow-auto p-2 sm:p-4 flex justify-start sm:justify-center bg-slate-100/90">
              <div 
                className="relative overflow-hidden rounded-xl border border-amber-300/80 shadow-xl bg-[#fcfbf7] mx-auto my-auto shrink-0"
                style={{
                  width: `${Math.round(800 * fullscreenScale)}px`,
                  height: `${Math.round(1100 * fullscreenScale)}px`,
                  maxWidth: '100vw',
                }}
              >
                <div
                  style={{
                    width: '800px',
                    height: '1100px',
                    transform: `scale(${fullscreenScale})`,
                    transformOrigin: '0 0',
                  }}
                >
                  {fullscreenChart === 1 && chart1 && renderMiniChart(chart1, comparison?.person1?.name || person1.name)}
                  {fullscreenChart === 2 && chart2 && renderMiniChart(chart2, comparison?.person2?.name || person2.name)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
