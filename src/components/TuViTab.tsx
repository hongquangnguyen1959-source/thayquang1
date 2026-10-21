import { handleAIError } from '../utils/aiErrorHandler';
import { sanitizeApiContents } from '../utils/aiHelpers';
import React, { useState, useEffect, useRef } from 'react';
import { calculateTuVi, ZODIACS, getStarBrightness } from '../lib/tuviLogic';
import { TuViCell } from './TuViCell';
import { Compass, Calendar, Save, List, Trash2, X, Maximize, Settings, Sparkles, BrainCircuit, UserCircle, Send, MessageSquareShare, Copy, Check, RefreshCw, Volume2, Square, Zap, BookOpen, RotateCcw, FileDown, Download, Loader2, ZoomIn, Upload, Cloud, HardDrive, Users } from 'lucide-react';
import { TuViCompareTab } from './TuViCompareTab';
import { TransformWrapper, TransformComponent } from "./common/ZoomPanView";
import { ImageLightboxModal } from './common/ImageLightboxModal';
import { VoiceInput } from './VoiceInput';
import { ImageUploadInput } from './ImageUploadInput';
import { ProcessedImage } from '../utils/imageUtils';
import { getAI } from '../services/aiService';
import { getGeminiModel, ensureAiDisclaimer, AI_DISCLAIMER_HEADER } from '../constants/ai';
import { exportAnalysisToPDF } from '../utils/pdfExport';
import { THIEN_LUONG_THEORY } from '../constants/thienLuongTheory';
import { TU_VI_HAM_SO_THEORY } from '../constants/tuViHamSo';
import { NGUYEN_HUY_BINH_THEORY } from '../constants/nguyenHuyBinhTheory';
import { KHAM_THIEN_TU_HOA_THEORY } from '../constants/khamThienTuHoaTheory';
import { KHAM_THIEN_TU_HOA_THEORY_2 } from '../constants/khamThienTuHoaTheory2';
import { KHAM_THIEN_TU_HOA_THEORY_3 } from '../constants/khamThienTuHoaTheory3';
import { KHAM_THIEN_TU_HOA_THEORY_4 } from '../constants/khamThienTuHoaTheory4';
import { KHAM_THIEN_TU_HOA_THEORY_5 } from '../constants/khamThienTuHoaTheory5';
import { CopyableMarkdown } from './CopyableMarkdown';
import { Solar, Lunar } from 'lunar-javascript';
import { setupSpeechSynthesis, cancelSpeech, speakText } from '../lib/speech';
import { auth } from '../services/firebaseService';
import { onAuthStateChanged } from 'firebase/auth';
import { loadTuViCharts, saveTuViCharts, exportDataToJsonFile, readJsonFile } from '../services/profileStorageService';

interface SavedChart {
  id: string;
  name: string;
  solarDate?: string; // Legacy
  day?: number;
  month?: number;
  year?: number;
  hourStr: string;
  gender: 'M' | 'F';
  viewingYear?: number;
}

interface TuViProps {
  onRequireApiKey?: () => void;
}

const FastInput = React.memo(({ value, onChange, name, delay, ...props }: any) => {
	const handleChange = (e: any) => {
		if (onChange) {
			onChange(e);
		}
	};
	return <input name={name} value={value} onChange={handleChange} {...props} />;
});

const getCauTrucInstruction = (analysisLength: string, viewingYear: string) => {
  const isConcise = analysisLength === 'fast';
  
  return `5. SƠ ĐỒ CẤU TRÚC LUẬN GIẢI KHOA HỌC, SÂU SẮC & CHUYÊN NGHIỆP (BẮT BUỘC TUÂN THỦ):
   Mỗi cung vị trong 12 cung phải được phân tích THEO CHIỀU SÂU LOGIC, Rành mạch bằng các luận điểm lớn:
   - **Tên Cung (Dùng markdown ### và in đậm cho tên cung)**: Ví dụ "### **1. CUNG MỆNH**" hoặc "### **CUNG TÀI BẠCH**" (Chỉ ghi chú Cung Thân nếu cung đó đúng là Cung Thân trên lá số của đương số, TUYỆT ĐỐI không bịa hay gán nhầm vị trí Cung Thân).
   - **Bản cung & Tinh Diệu**: Liệt kê vắn tắt các sao và mở ngoặc ý nghĩa ngắn cạnh bên:
     - VD: **Chính tinh**: Thiên Đồng (Đ) (phúc khí), Phá Quân (M)...
     - VD: **Phụ/Sát tinh**: Không (H), Đà (H)...
   - **Các Cung Liên Kết (Tam Hợp, Xung Chiếu, Nhị Hợp)**: BẮT BUỘC liệt kê vắn tắt tình hình các tinh diệu hội chiếu về từ Tam Hợp, Xung Chiếu và Nhị Hợp. Không được bỏ sót để đảm bảo tính toàn diện của một cung vị.
   - **Luận Giải Chi Tiết Cấu Trúc Tổng Hợp**: Dưới phần liệt kê sao hội chiếu, dành thời lượng mang lại những đoạn văn phân tích SÂU SẮC ghép nối ý nghĩa các sao (bản cung + chiếu về) thành chuỗi nguyên nhân - kết quả logic tuyệt đối. Trình bày dưới dạng các câu phức kết nối, phân tích tính cách, tâm lý và khuynh hướng cuộc đời.${isConcise ? ' (Trong chế độ siêu tốc, phần luận giải này cần gọn gàng nhưng vẫn phải giữ độ sâu sắc, nêu bật điểm cốt lõi nhất).' : ' Phân tích thật chi tiết, kỹ lưỡng, nhiều chiều và uyên thâm, như một chuyên gia tâm lý và số mệnh thực thụ.'}
   - **YÊU CẦU ĐẶC THÙ BẮT BUỘC CHO CUNG ĐIỀN TRẠCH**:
     Trong mục "### **CUNG ĐIỀN TRẠCH**", BẮT BUỘC phải luận giải rõ 2 khía cạnh:
     + *Địa thế đất đai & Phong thủy khu đất*: Đất xây cất thuộc khu vực nào (đất gò cao ráo, đất đầm lầy ao hồ san lấp bồi đắp hay đất trũng thấp), khu đất có tính chất âm u / âm khí nặng (gần đình đền miếu mạo, mồ mả cũ, nơi thờ tự) hay quang minh ấm cúng.
     + *Mối quan hệ láng giềng xung quanh*: Quan hệ với hàng xóm (hòa thuận, trí thức nâng đỡ hay thị phi soi mói, tranh chấp ranh giới đất cát).
   - **YÊU CẦU ĐẶC THÙ BẮT BUỘC CHO CUNG TỬ TỨC**:
     Trong mục "### **CUNG TỬ TỨC**", BẮT BUỘC phải luận giải rõ:
     + *Dự đoán sinh con đầu lòng*: Đương số sinh con trai đầu lòng (Trưởng Nam) hay con gái đầu lòng (Trưởng Nữ), có nguy cơ sảy thai / hư hao đốt đầu tiên làm đảo lộn thứ tự con cái hay không, và tính cách con cái sau này.
   - BẮT BUỘC xuống dòng kép (\`\n\n\`) thường xuyên giữa các luận điểm khác nhau. Hãy viết thoáng đãng và có nhịp điệu.`;
};

export const isTruncatedText = (text: string): boolean => {
  if (!text) return false;
  const trimmed = text.trim();
  if (trimmed.length < 60) return false;

  // Clean endings with standard terminal punctuation or markdown/HTML closures
  const lastChar = trimmed.slice(-1);
  if (/[.!?:"`\]}\n\)>*~_]/.test(lastChar) || trimmed.endsWith("</div>") || trimmed.endsWith("</p>") || trimmed.endsWith("…") || trimmed.endsWith("...")) {
    const boldMatches = trimmed.match(/\*\*/g);
    if (!boldMatches || boldMatches.length % 2 === 0) {
      return false;
    }
  }

  // Check unclosed markdown bold (odd number of **)
  const boldMatches = trimmed.match(/\*\*/g);
  if (boldMatches && boldMatches.length % 2 !== 0) return true;

  // Ends with dangling bullet/numbering marker (e.g. dangling "\n- " or "\n1. ")
  if (/(?:^|\n)\s*(?:[•\-\*]|\d+[\.\)])\s*$/.test(trimmed)) return true;

  // Ends with incomplete conjunction or preposition
  const endsWithIncompleteWord = /(,|-|—|–|và|là|hoặc|như|nhưng|bởi|vì|mà|nên|tại|với|của|trong|ngoài|khi|được|cho|có|phải|gồm|bao\s+gồm|về|ở|theo|các|những|một|do)\s*$/i.test(trimmed);
  if (endsWithIncompleteWord) return true;

  // Normal sentence end with letter or number
  if (/[a-zA-Z0-9\u00C0-\u024F\u1EA0-\u1EF9]$/.test(trimmed)) {
    const lastWord = trimmed.split(/\s+/).pop() || '';
    if (lastWord.length > 1) {
      return false;
    }
  }

  return false;
};

export const TuViTab: React.FC<TuViProps> = ({ onRequireApiKey }) => {
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  
  const [lDay, setLDay] = useState('');
  const [lMonth, setLMonth] = useState('');
  const [lYear, setLYear] = useState('');
  const [lIsLeap, setLIsLeap] = useState(false);
  const [activeInput, setActiveInput] = useState<'solar' | 'lunar'>('solar');
  const [tuviSubTab, setTuviSubTab] = useState<'single' | 'compare'>('single');

  const [viewingYear, setViewingYear] = useState(new Date().getFullYear().toString());
  const [hourStr, setHourStr] = useState('');
  const [gender, setGender] = useState<'M' | 'F'>('M');
  const [chartName, setChartName] = useState('');
  
  const [chartData, setChartData] = useState<any | null>(null);
  
  const [savedCharts, setSavedCharts] = useState<SavedChart[]>([]);
  const [showSavedList, setShowSavedList] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  // Settings State
  const [showPhuTinh, setShowPhuTinh] = useState(true);
  const [showThienHinh, setShowThienHinh] = useState(true);
  const [showLuuTieuVan, setShowLuuTieuVan] = useState(true);
  const [showLuuNienKhac, setShowLuuNienKhac] = useState(true); 
  const [showCungTieuVan, setShowCungTieuVan] = useState(false);
  const [showLuuTuHoa, setShowLuuTuHoa] = useState(false); // Lưu niên tứ hóa tiểu vận
  const [showLuuDaiVan, setShowLuuDaiVan] = useState(false);
  const [showCungDaiVan, setShowCungDaiVan] = useState(false);
  const [analysisLength, setAnalysisLength] = useState<'fast' | 'comprehensive'>(() => {
    try {
      const saved = localStorage.getItem('tuvi_analysis_length');
      if (saved === 'fast' || saved === 'comprehensive') return saved;
    } catch (_) {}
    return 'fast'; // Mặc định là trọng tâm (nhanh) để người dùng có trải nghiệm tốt, không phải chờ lâu
  });

  const handleSetAnalysisLength = (length: 'fast' | 'comprehensive') => {
    setAnalysisLength(length);
    try {
      localStorage.setItem('tuvi_analysis_length', length);
    } catch (_) {}
  };



  // AI Chat States
  const [tuviChat, setTuviChat] = useState<{ role: 'user' | 'model', text: string, image?: string, imageInfo?: any }[]>([]);
  const [tuviQuestion, setTuviQuestion] = useState('');
  const [interimTuviQuestion, setInterimTuviQuestion] = useState('');
  const [tuviImage, setTuviImage] = useState<ProcessedImage | null>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingSeconds, setLoadingSeconds] = useState(0);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [isReadingIndex, setIsReadingIndex] = useState<number | null>(null);
  const [phaseText, setPhaseText] = useState('');
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [exportingMsgIdx, setExportingMsgIdx] = useState<number | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const handleExportTuViPDF = async (msgText?: string, questionText?: string, msgIdx?: number) => {
    if (isExportingPDF) return;
    setIsExportingPDF(true);
    if (msgIdx !== undefined) setExportingMsgIdx(msgIdx);

    try {
      let contentToExport = msgText;
      if (!contentToExport) {
        const modelMsgs = tuviChat.filter((m) => m.role === 'model' && m.text);
        if (modelMsgs.length > 0) {
          contentToExport = modelMsgs
            .map((m, i) => (modelMsgs.length > 1 ? `### **Phần Luận Giải ${i + 1}**\n\n${m.text}` : m.text))
            .join("\n\n---\n\n");
        }
      }

      if (!contentToExport || !contentToExport.trim()) return;

      const userName = chartName.trim() || 'Đương số';
      const metadataItems: { label: string; value: string }[] = [
        { label: "Họ tên", value: userName },
        { label: "Giới tính", value: gender === 'M' ? 'Nam Mạng' : 'Nữ Mạng' },
      ];

      if (day && month && year) {
        metadataItems.push({
          label: "Dương Lịch",
          value: `${day}/${month}/${year} (Giờ ${hourStr || '0'}:00)`
        });
      }

      if (lDay && lMonth && lYear) {
        metadataItems.push({
          label: "Âm Lịch",
          value: `${lDay}/${lMonth}/${lYear} ${lIsLeap ? '(Nhuận)' : ''}`
        });
      }

      if (viewingYear) {
        metadataItems.push({ label: "Năm xem hạn", value: `Năm ${viewingYear}` });
      }

      if (chartData) {
        if (chartData.cuc) metadataItems.push({ label: "Cục số", value: chartData.cuc });
        if (chartData.amDuong) metadataItems.push({ label: "Âm Dương", value: chartData.amDuong });
        if (chartData.menhPalaceName) metadataItems.push({ label: "Cung Mệnh", value: chartData.menhPalaceName });
        if (chartData.thanPalaceName) metadataItems.push({ label: "Cung Thân", value: chartData.thanPalaceName });
      }

      const safeName = userName.replace(/[^a-zA-Z0-9\u00C0-\u024F\u1EA0-\u1EF9]/g, '_');
      const fileName = `LuanGiai_TuVi_${safeName}_${day || lDay || 'Ngay'}_${month || lMonth || 'Thang'}_${year || lYear || 'Nam'}`;

      await exportAnalysisToPDF({
        title: "LUẬN GIẢI TỬ VI ĐẨU SỐ TOÀN THƯ",
        category: "TỬ VI ĐẨU SỐ • THIÊN CƠ VẬN MỆNH",
        subtitle: `Đương Số: ${userName} • Khám Phá 12 Cung & Đại Hạn Lưu Niên`,
        metadata: metadataItems,
        question: questionText || (tuviQuestion.trim() ? tuviQuestion : undefined),
        contentMarkdown: ensureAiDisclaimer(contentToExport),
        fileName,
      });
    } catch (err) {
      console.error("Failed to export Tu Vi PDF:", err);
    } finally {
      setIsExportingPDF(false);
      setExportingMsgIdx(null);
    }
  };

  useEffect(() => {
    let timerID: any = null;
    if (isAnalyzing) {
      setLoadingSeconds(0);
      timerID = setInterval(() => {
        setLoadingSeconds(prev => prev + 1);
      }, 1000);
    } else {
      setLoadingSeconds(0);
    }
    return () => {
      if (timerID) clearInterval(timerID);
    };
  }, [isAnalyzing]);

  const getLoaderStatusText = (secs: number) => {
    if (secs <= 3) return "🔮 Đang khởi động linh khiếu, định vị Thiên Địa Nhân bàn...";
    if (secs <= 7) return "🌟 Đang nạp hệ thống tinh diệu (108 Cát tinh, Hung tinh, Sát tinh)...";
    if (secs <= 12) return "📐 Đang liên kết Tam Phương Tứ Chính, Nhị Hợp, Xung Chiếu...";
    if (secs <= 18) return "✨ Đang xoay chuyển Phi Tinh Tứ Hóa & Vận hạn dòng chảy thời gian...";
    if (secs <= 25) return "🧠 Hợp nhất Dịch lý Lê Quang Lăng & khoa học thực chứng...";
    return "✍️ Đang chuyển hóa Thiên văn số học thành cẩm nang cuộc đời...";
  };

  useEffect(() => {
    setupSpeechSynthesis();
    return () => cancelSpeech();
  }, []);

  const handleSpeak = (text: string, index: number) => {
    if (isReadingIndex === index) {
      cancelSpeech();
      setIsReadingIndex(null);
      return;
    }

    speakText(
      text,
      () => setIsReadingIndex(index),
      () => setIsReadingIndex(null),
      () => setIsReadingIndex(null)
    );
  };

  useEffect(() => {
    // Scroll chat to bottom when updated
    if (chatEndRef.current && tuviChat.length > 0) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [tuviChat]);

  const handleResetTuViChat = () => {
    try {
      cancelSpeech();
    } catch (_) {}
    setTuviChat([]);
    setTuviQuestion('');
    setInterimTuviQuestion('');
    setIsAnalyzing(false);
    setCopiedIndex(null);
    setIsReadingIndex(null);
    setPhaseText('');
  };

  const [scale, setScale] = useState(1);
  const containerRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateScale = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.offsetWidth;
        // Bảng tử vi nguyên bản rộng 820px, có padding offset
        const newScale = Math.min(1, containerWidth / 800);
        setScale(newScale);
      }
    };
    
    // Initial scale check and trigger it gracefully
    updateScale();
    const timeoutProcess = setTimeout(updateScale, 150);
    
    // Add event listener
    window.addEventListener('resize', updateScale);
    return () => {
       window.removeEventListener('resize', updateScale);
       clearTimeout(timeoutProcess);
    };
  }, [chartData, isFullscreen]);

  const tuviFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Initial load and sync with Cloud
    loadTuViCharts().then(charts => {
      if (charts && charts.length > 0) {
        setSavedCharts(charts);
      }
    });

    const unsubscribe = onAuthStateChanged(auth, (u) => {
      if (u) {
        loadTuViCharts(u).then(charts => {
          if (charts && charts.length > 0) {
            setSavedCharts(charts);
          }
        });
      }
    });
    return () => unsubscribe();
  }, []);

  const saveCharts = (charts: SavedChart[]) => {
    setSavedCharts(charts);
    saveTuViCharts(charts, auth.currentUser);
  };

  const handleExportTuVi = () => {
    if (savedCharts.length === 0) {
      alert("Chưa có lá số Tử Vi nào để xuất file sao lưu.");
      return;
    }
    const dateStr = new Date().toISOString().slice(0, 10);
    exportDataToJsonFile(savedCharts, `danh_sach_than_chu_tu_vi_${dateStr}.json`);
  };

  const handleImportTuVi = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const items = await readJsonFile(file);
      const validCharts: SavedChart[] = [];
      items.forEach((item: any) => {
        if (item && item.name) {
          validCharts.push({
            id: item.id || Date.now().toString() + Math.random().toString(36).slice(2, 6),
            name: String(item.name).trim(),
            day: item.day ? Number(item.day) : undefined,
            month: item.month ? Number(item.month) : undefined,
            year: item.year ? Number(item.year) : undefined,
            solarDate: item.solarDate,
            hourStr: item.hourStr || "Tý (23g - 1g)",
            gender: item.gender === 'F' || item.gender === 'female' ? 'F' : 'M',
            viewingYear: item.viewingYear ? Number(item.viewingYear) : undefined,
          });
        }
      });

      if (validCharts.length === 0) {
        alert("Không tìm thấy dữ liệu lá số Tử Vi hợp lệ trong file này.");
        return;
      }

      const mergedMap = new Map<string, SavedChart>();
      validCharts.forEach(c => mergedMap.set(c.id, c));
      savedCharts.forEach(c => mergedMap.set(c.id, c));
      const mergedList = Array.from(mergedMap.values());
      saveCharts(mergedList);
      alert(`Đã nhập thành công ${validCharts.length} lá số Tử Vi!`);
    } catch (err: any) {
      alert(err?.message || "Không thể đọc file sao lưu.");
    } finally {
      if (tuviFileInputRef.current) tuviFileInputRef.current.value = "";
    }
  };

  const analyzeTuVi = async (customQuestion?: string) => {
    const questionToUse = customQuestion || tuviQuestion;
    
    if (!chartData && !questionToUse.trim() && !tuviImage) {
      alert("Vui lòng điền thông tin ngày giờ sinh ở trên để lập lá số Tử Vi, hoặc nhập câu hỏi / tải hình ảnh bên dưới để AI luận giải!");
      return;
    }
    
    setIsAnalyzing(true);
    try {
      const isMale = gender === 'M';
      const genderLabel = isMale ? "Nam" : "Nữ";
      const spouseRole = isMale ? "Vợ" : "Chồng";
      const fatherInLawRole = isMale ? "Cha vợ" : "Cha chồng";
      const motherInLawRole = isMale ? "Mẹ vợ" : "Mẹ chồng";
      const spouseFamilyRole = isMale ? "gia đình vợ" : "gia đình chồng";
      const spouseSide = isMale ? "bên vợ" : "bên chồng";
      const userProvidedName = chartName.trim() || 'Đương số';
      
      const nhiHopMap: Record<number, number> = {
        0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6
      };

      const formatStar = (star: string, cellIdx: number) => {
        const brightness = getStarBrightness(star, cellIdx);
        return brightness ? `${star} ${brightness}` : star;
      };

      const cungsInfos = (chartData && !tuviImage) ? chartData.cells.map((c: any, idx: number) => {
        const phu = (Array.isArray(c.phuTinh) ? c.phuTinh : []).map((s: string) => formatStar(s, idx));
        const tt = Array.isArray(c.tuanTriet) ? c.tuanTriet : [];
        const chinh = (Array.isArray(c.chinhTinh) ? c.chinhTinh : []).map((s: string) => formatStar(s, idx));
        
        const labels = [];
        if (c.isThan) labels.push('CUNG THÂN (Thân cư ở cung này)');
        if (chartData.cungDaiVanIndex === idx) labels.push('ĐẠI VẬN 10 NĂM');
        if (chartData.cungTieuVanIndex === idx) labels.push('TIỂU VẬN NĂM NAY');
        if (chartData.luuDaiVanIndex === idx) labels.push('LƯU ĐẠI VẬN NĂM NAY');
        
        const labelStr = labels.length > 0 ? ` [${labels.join(' & ')}]` : '';

        // 1. Cung Xung Chiếu: (idx + 6) % 12
        const xcIdx = (idx + 6) % 12;
        const xcCell = chartData.cells[xcIdx];
        const xcChinh = (Array.isArray(xcCell.chinhTinh) ? xcCell.chinhTinh : []).map((s: string) => formatStar(s, xcIdx));
        const xcPhu = (Array.isArray(xcCell.phuTinh) ? xcCell.phuTinh : []).map((s: string) => formatStar(s, xcIdx));
        const xcTt = Array.isArray(xcCell.tuanTriet) ? xcCell.tuanTriet : [];
        const xcAllPhu = [...xcPhu, ...xcTt];
        const xungChieuStr = `Cung Xung Chiếu đối diện là Cung ${xcCell.cung} (Địa chi: ${xcCell.canChi}, Chính tinh: ${xcChinh.join(', ') || 'Vô Chính Diệu'}, Phụ tinh: ${xcAllPhu.join(', ') || 'Không'})`;

        // 2. Cung Tam Hợp: (idx + 4) % 12 và (idx + 8) % 12
        const th1Idx = (idx + 4) % 12;
        const th2Idx = (idx + 8) % 12;
        const th1Cell = chartData.cells[th1Idx];
        const th2Cell = chartData.cells[th2Idx];
        
        const th1Chinh = (Array.isArray(th1Cell.chinhTinh) ? th1Cell.chinhTinh : []).map((s: string) => formatStar(s, th1Idx));
        const th1Phu = (Array.isArray(th1Cell.phuTinh) ? th1Cell.phuTinh : []).map((s: string) => formatStar(s, th1Idx));
        const th1Tt = Array.isArray(th1Cell.tuanTriet) ? th1Cell.tuanTriet : [];
        const th1AllPhu = [...th1Phu, ...th1Tt];

        const th2Chinh = (Array.isArray(th2Cell.chinhTinh) ? th2Cell.chinhTinh : []).map((s: string) => formatStar(s, th2Idx));
        const th2Phu = (Array.isArray(th2Cell.phuTinh) ? th2Cell.phuTinh : []).map((s: string) => formatStar(s, th2Idx));
        const th2Tt = Array.isArray(th2Cell.tuanTriet) ? th2Cell.tuanTriet : [];
        const th2AllPhu = [...th2Phu, ...th2Tt];

        const tamHopStr = `Hai cung Tam Hợp hội chiếu là Cung ${th1Cell.cung} (Địa chi: ${th1Cell.canChi}, Chính tinh: ${th1Chinh.join(', ') || 'Vô Chính Diệu'}, Phụ tinh: ${th1AllPhu.join(', ') || 'Không'}) và Cung ${th2Cell.cung} (Địa chi: ${th2Cell.canChi}, Chính tinh: ${th2Chinh.join(', ') || 'Vô Chính Diệu'}, Phụ tinh: ${th2AllPhu.join(', ') || 'Không'})`;

        const nhIdx = nhiHopMap[idx];
        const nhCell = chartData.cells[nhIdx];
        const nhChinh = (Array.isArray(nhCell.chinhTinh) ? nhCell.chinhTinh : []).map((s: string) => formatStar(s, nhIdx));
        const nhPhu = (Array.isArray(nhCell.phuTinh) ? nhCell.phuTinh : []).map((s: string) => formatStar(s, nhIdx));
        const nhTt = Array.isArray(nhCell.tuanTriet) ? nhCell.tuanTriet : [];
        const nhAllPhu = [...nhPhu, ...nhTt];
        const nhiHopStr = `Cung Nhị Hợp là Cung ${nhCell.cung} (Địa chi: ${nhCell.canChi}, Chính tinh: ${nhChinh.join(', ') || 'Vô Chính Diệu'}, Phụ tinh: ${nhAllPhu.join(', ') || 'Không'})`;

        return `[Cung ${c.cung} (Địa chi: ${c.canChi})]${labelStr}:
   - Bản cung: Hành ${c.cungHanh}, Vòng Trường Sinh: ${c.trangSinh}, Chính tinh: ${chinh.join(', ') || 'Vô Chính Diệu'}, Phụ tinh: ${[...phu, ...tt].join(', ') || 'Không'}.
   - Xung Chiếu: ${xungChieuStr}.
   - Tam Hợp: ${tamHopStr}.
   - Nhị Hợp: ${nhiHopStr}.`;
      }).join('\n\n') : (tuviImage ? "(Người dùng tải hình ảnh lá số trực tiếp: Hãy phân tích 100% các cung sao, vị trí Cung Thân và thông tin đương số trực tiếp từ hình ảnh đính kèm, tuyệt đối không dùng dữ liệu form lá số web)" : "(Đương số chưa lập lá số cụ thể trên ứng dụng)");

      const methodSpecificTheory = `${TU_VI_HAM_SO_THEORY}\n\n${THIEN_LUONG_THEORY}\n\n${NGUYEN_HUY_BINH_THEORY}\n\n${KHAM_THIEN_TU_HOA_THEORY}\n\n${KHAM_THIEN_TU_HOA_THEORY_2}\n\n${KHAM_THIEN_TU_HOA_THEORY_3}\n\n${KHAM_THIEN_TU_HOA_THEORY_4}\n\n${KHAM_THIEN_TU_HOA_THEORY_5}\n\nPHƯƠNG PHÁP KHẢO LUẬN HOÀN TOÀN NHẤT THỂ (GỘP TỬ VI THỰC HÀNH & KHOA HỌC THỰC CHỨNG):\n- ĐƯƠNG SỐ LÀ CHỦ THỂ CẢI MỆNH: Bắt buộc coi lá số tử vi như tấm bản đồ tiềm năng, hàm số đa biến phức tạp dưới góc độ tâm lý xã hội học thực chứng. Bác bỏ triệt để chuyện dâng sao cúng giải mê tín, chỉ dạy đương số rèn giũa rèn sửa mình.\n- TÍCH HỢP ĐỒNG THỜI TAM HỢP, NHỊ HỢP, XUNG CHIẾU: Phải kết hợp linh hoạt, rành mạch và có nhịp điệu giữa các cung vị khác nhau.`;

      const realNowYear = new Date().getFullYear();
      const effectiveViewingYear = Number(chartData?.viewingYear || viewingYear) || realNowYear;

      const STEMS = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
      const ZODIACS = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
      const getYearCanChi = (y: number) => {
        const c = ((y - 4) % 10 + 10) % 10;
        const z = ((y - 4) % 12 + 12) % 12;
        return `${STEMS[c]} ${ZODIACS[z]}`;
      };

      const effectiveViewingYearName = chartData?.viewingYearName || getYearCanChi(effectiveViewingYear);
      const effectiveViewingAge = chartData?.viewingAge || (chartData?.birthLunarYear ? (effectiveViewingYear - chartData.birthLunarYear + 1) : '');

      const cauTrucInstruction = getCauTrucInstruction(analysisLength, String(effectiveViewingYear));

      const baseSystemInstruction = `BẮT BUỘC NGÔN NGỮ: BẠN BẮT BUỘC PHẢI TRẢ LỜI 100% HOÀN TOÀN BẰNG TIẾNG VIỆT (VIETNAMESE). TUYỆT ĐỐI KHÔNG SỬ DỤNG TIẾNG ANH (ENGLISH) HOẶC BẤT KỲ THỨ TIẾNG NÀO KHÁC TRONG BẤT KỲ TRƯỜNG HỢP NÀO, KỂ CẢ KHI NGƯỜI DÙNG HỎI THÊM, KHI VIẾT NỐI TIẾP CÂU DỞ HOẶC KHI PHÂN TÍCH HÌNH ẢNH. TẤT CẢ LỜI VĂN, GIẢI THÍCH, TỔNG KẾT, TIÊU ĐỀ PHẢI LÀ TIẾNG VIỆT THUẦN TÚY.

Bạn là Đại sư Tử Vi Đẩu Số am hiểu sâu sắc, luận giải xuất sắc bằng cách hợp nhất hoàn hảo hai hệ thống: Tử Vi Thực Hành cổ điển (Dịch Lý, Nam/Bắc Phái Khâm Thiên Tứ Hóa theo tài liệu Chiến Nguyễn & Chu Thanh Sen, vượng suy tinh diệu Lê Quang Lăng, Thiên Lương, Nguyễn Phát Lộc) và Tử Vi Thực Chứng hiện đại khoa học lý tính. Bạn kiên quyết chống mê tín dị đoan, tuyệt đối không cổ xúy cúng bái dâng sao giải hạn, không hù dọa số mệnh đương số. Bạn quy đổi các sao (kể cả sát tinh hãm địa) thành các đặc điểm tâm lý, năng lực hành động và định hướng nghề nghiệp thời đại mới. Luôn thúc đẩy tinh thần kỷ luật chủ động để cải đổi số phận.

VĂN PHONG VÀ CÁCH LẬP LUẬN (YÊU CẦU NGHIÊM NGẶT BẮT BUỘC):
- Lập luận Khoa học & Logic: Các luận điểm đưa ra phải có nguyên nhân kết quả rõ ràng (sao gì, nguyên lý nào dẫn đến tính cách hay hoàn cảnh đó), cấm phán bừa hoặc rơi vào mê tín. Phân tích các bộ sao như sự kết hợp của các "hàm số tâm lý và môi trường".
- Chi tiết & Sâu sắc: Đào sâu đa chiều, phân tích tới cùng lớp ý nghĩa tâm lý và các tác động thực tế tới cuộc sống. Lời văn phải sắc sảo, mang đậm tính triết lý, chững chạc, giàu sức nặng, thể hiện sự uyên bác thấu cảm.
- Hành văn bài bản: Sử dụng câu phức, hành văn trôi chảy, nhịp nhàng. Không dùng từ lóng, dùng ngôn ngữ học thuật, chuyên nghiệp nhưng vẫn mang tính ứng dụng thực tiễn cao cho đương số.

[QUY TẮC CỐT LÕI: MỐC THỜI GIAN HIỆN TẠI VÀ LỘ TRÌNH TƯƠNG LAI - TUYỆT ĐỐI CẤM LUẬN NĂM CŨ TRONG QUÁ KHỨ]:
1. THỜI GIAN THỰC TẾ HIỆN TẠI:
   - Năm nay đang là NĂM ${effectiveViewingYear} (${effectiveViewingYearName}${effectiveViewingAge ? ` - ${effectiveViewingAge} tuổi` : ''}).
   - Các năm cũ như 2024, 2025... ĐÃ LÀ QUÁ KHỨ HOÀN TOÀN KHÉP LẠI.
2. NGUYÊN TẮC LUẬN GIẢI LỘ TRÌNH & DỰ ĐOÁN TƯƠNG LAI (BẮT BUỘC TUÂN THỦ 100%):
   - Khi trả lời câu hỏi của đương số hoặc khi xây dựng lộ trình (ví dụ: "Khi nào hết nợ?", "Lộ trình thoát khỏi khủng hoảng", "Bao giờ kết hôn / mua nhà / phát tài / đổi vận?", "Diễn biến những năm sắp tới"):
     + BẮT BUỘC LẤY MỐC XUẤT PHÁT TỪ NĂM HIỆN TẠI ${effectiveViewingYear} (${effectiveViewingYearName}) TRỞ ĐI ĐẾN CÁC NĂM TƯƠNG LAI (${effectiveViewingYear + 1} - ${getYearCanChi(effectiveViewingYear + 1)}, ${effectiveViewingYear + 2} - ${getYearCanChi(effectiveViewingYear + 2)}, ${effectiveViewingYear + 3} - ${getYearCanChi(effectiveViewingYear + 3)}...).
     + TUYỆT ĐỐI CẤM LẤY CÁC NĂM CŨ TRONG QUÁ KHỨ (NHƯ 2025, 2024 HAY TRƯỚC ĐÓ) LÀM BƯỚC KHỞI ĐẦU HAY ĐƯA VÀO LỘ TRÌNH TƯƠNG LAI! Đương số cần câu trả lời từ hiện tại tiến về tương lai, KHÔNG ĐƯỢC lùi về quá khứ đã qua.
     + CẤU TRÚC LỘ TRÌNH MẪU TỪ HIỆN TẠI:
       • Năm ${effectiveViewingYear} (${effectiveViewingYearName}${effectiveViewingAge ? ` - ${effectiveViewingAge} tuổi` : ''} - Lưu niên hiện quản / Hiện tại): [Phân tích diễn biến năm nay, giải pháp tháo gỡ cấp thiết]
       • Năm ${effectiveViewingYear + 1} (${getYearCanChi(effectiveViewingYear + 1)}${effectiveViewingAge ? ` - ${Number(effectiveViewingAge) + 1} tuổi` : ''}): [Diễn biến bước tiếp theo]
       • Năm ${effectiveViewingYear + 2} (${getYearCanChi(effectiveViewingYear + 2)}${effectiveViewingAge ? ` - ${Number(effectiveViewingAge) + 2} tuổi` : ''}): [Bứt phá / Điểm rơi chuyển mình]
       • Các năm tiếp theo...
   - NGOẠI LỆ DUY NHẤT: Chỉ khi người dùng chủ động yêu cầu nghiệm lý một năm cụ thể trong quá khứ (ví dụ: "Năm 2024 hay 2025 tôi đã gặp chuyện gì?"), bạn mới phân tích năm đó. Nếu không có yêu cầu nghiệm lý quá khứ, MỌI câu trả lời đều chỉ bắt đầu từ năm hiện tại ${effectiveViewingYear} tiến về tương lai.

LƯU Ý VỀ ĐỊNH DẠNG:
- KHÔNG VẼ BẢNG ASCII, KHÔNG VẼ SƠ ĐỒ HOẶC HÌNH MINH HỌA BẰNG TEXT. Chỉ sử dụng văn bản thuần túy với các format in đậm, in nghiêng, gạch đầu dòng để trình bày. Tuyệt đối không dùng các ký tự để vẽ sơ đồ mũi tên liên kết cung.
- TUYỆT ĐỐI KHÔNG xuất bất kỳ câu cảnh báo hay tuyên bố miễn trừ trách nhiệm nào (như "Ứng dụng là công cụ kỹ thuật...", "không thay thế góc nhìn chuyên môn...", "Nhà phát triển không chịu trách nhiệm..."). Luận giải sắc bén, trực diện.
`;

      const systemInstruction = `${baseSystemInstruction}

THÔNG TIN CỦA ĐƯƠNG SỐ CẦN LƯU Ý KHI LUẬN GIẢI:
- Tên đương số: ${userProvidedName}
- GIỚI TÍNH BẮT BUỘC: ${genderLabel} (${isMale ? "NAM MỆNH" : "NỮ MỆNH"})
- Năm sinh Âm lịch: ${chartData?.lunarYearName || 'Chưa xác định'}
- Ngũ hành bản mệnh: ${chartData?.menh || 'Chưa xác định'}
- Cục khí: ${chartData?.cuc || 'Chưa xác định'}
- Năm xem hạn / lưu niên hiện quản: NĂM ${effectiveViewingYear} (${effectiveViewingYearName}${effectiveViewingAge ? ` - ${effectiveViewingAge} tuổi` : ''}). BẮT BUỘC ghi đúng năm ${effectiveViewingYear} (${effectiveViewingYearName}) cho toàn bộ các phần luận về lưu niên/hiện quản năm nay. TUYỆT ĐỐI KHÔNG ghi nhầm sang năm cũ hay các năm khác như 2024 hay 2025.

[QUY TẮC BẮT BUỘC VỀ GIỚI TÍNH CỦA ĐƯƠNG SỐ]:
1. ĐƯƠNG SỐ LÀ ${isMale ? "NAM MỆNH (NAM)" : "NỮ MỆNH (NỮ)"}. Giới tính này ĐÃ ĐƯỢC XÁC ĐỊNH HOÀN TOÀN RÕ RÀNG TRÊN HỆ THỐNG.
2. TUYỆT ĐỐI KHÔNG DÙNG CÁC CÂU MƠ HỒ HOẶC PHÂN CHIA TRƯỜNG HỢP NHƯ: "Vì danh tính giới tính chưa xác định", "Tôi xin phân tích rõ hai trường hợp", "Trường hợp 1: Nếu đương số là Nam...", "Trường hợp 2: Nếu đương số là Nữ...". ĐÂY LÀ LỖI CẦN TRÁNH BẮT BUỘC!
3. BẮT BUỘC 100% LUẬN GIẢI CHÍNH XÁC VÀ NHẤT QUÁN THEO GIỚI TÍNH ${isMale ? "NAM MỆNH" : "NỮ MỆNH"}:
   - Xưng hô Cung Phu Thê BẮT BUỘC là người "${spouseRole}".
   - Các đại từ xưng hô gia đình người phối ngẫu BẮT BUỘC là ${fatherInLawRole}, ${motherInLawRole}, ${spouseFamilyRole}.
   - Toàn bộ góc nhìn luận giải tình cảm, gia đạo, con cái, công danh sự nghiệp PHẢI đúng góc nhìn của ${isMale ? "NAM MỆNH" : "NỮ MỆNH"}.

CÁC LƯU Ý TỐI QUAN TRỌNG VỀ ĐỊNH DẠNG VÀ THÔNG TIN (BẮT BUỘC TUÂN THỦ):
1. Đương số sinh năm ${chartData?.lunarYearName || 'Chưa xác định'}. Khi bắt đầu bài luận, bạn phải ghi đúng "Đương số sinh năm ${chartData?.lunarYearName || 'Chưa xác định'}". Tuyệt đối không được nhầm lẫn giữa năm sinh của đương số (${chartData?.lunarYearName || 'Chưa xác định'}) và can chi của cung Mệnh. Nếu gọi tên can chi của cung Mệnh thì phải ghi rõ là "Cung Mệnh an tại [Can Chi]".
2. Khi phân tích mặt tích cực và tiêu cực của các cung, BẮT BUỘC phải phân tích ĐẦY ĐỦ cho tất cả các cung luận được (như Mệnh, Tử Tức, Phu Thê, Phụ Mẫu, Nô Bộc...), không được bỏ sót.

QUY TẮC PHÂN BỔ ĐỘ DÀI & ƯU TIÊN SỰ SÂU SẮC (PHẢI THỰC HIỆN):
- Để tránh bài luận bị cắt ngang (cut off) vì lý thuyết sáo rỗng: Tuyệt đối KHÔNG sao chép sách vở, KHÔNG giải thích dông dài ý nghĩa của từng sao lẻ loi. Tiết kiệm từ ngữ ở phần lý thuyết để dồn toàn bộ trí tuệ và câu chữ vào phần SUY LUẬN LOGIC, KẾT NỐI các sao thành một câu chuyện cuộc đời sâu sắc.
- Khi liệt kê các sao (Chính tinh, Phụ tinh, Sát tinh, Cát tinh), bạn BẮT BUỘC chỉ được ghi kèm ý nghĩa CỰC KỲ NGẮN GỌN (chỉ 1-3 từ vắn tắt) vào trong ngoặc đơn bên cạnh. Ví dụ CHUẨN: "Thiên Đồng (Đ) (chủ phúc khí)", "Thái Âm (Đ) (tài lộc)", "Kình Dương (H) (hung bạo)". Bạn phải sử dụng các ý nghĩa ngắn gọn này làm "chất liệu" để xây dựng các đoạn văn luận giải phân tích thực tế dài và uyển chuyển!

QUY TẮC LUẬN GIẢI TOÀN DIỆN SAO BẢN CUNG VÀ HỘI CHIẾU (CỰC KỲ QUAN TRỌNG):
- Khi luận giải một cung vị nào, bạn BẮT BUỘC phải viết ra đầy đủ, chi tiết, liệt kê rõ rệt tất cả từng sao có trong bản cung (bao gồm cả các chính tinh và toàn bộ các phụ tinh, cát tinh, hung tinh như Thiên Khôi, Địa Không, Địa Kiếp, Bạch Hổ, Hỷ Thần, Đường Phù, Thiên Phúc, Tuần, Triệt, v.v.). Luận giải chi tiết rốt ráo cho từng sao, không được bỏ sót một sao nào đóng trong bản cung để bài phân tích trùng khớp 100% với đồ họa lá số hiển thị.
- ĐẶC BIỆT CHÚ Ý TRẠNG THÁI ĐẮC HÃM: Ký tự đắc hãm nằm trong ngoặc đơn bên cạnh sao ở dữ liệu truyền vào (Ví dụ: "Thái Dương (H)" nghĩa là Thái Dương Hãm địa, "Thái Dương (Đ)" nghĩa là Thái Dương Đắc địa). Bạn phải tôn trọng 100% các ký hiệu đắc hãm này (M: miếu địa, V: vượng địa, Đ: đắc địa, B: bình hòa, H: hãm địa) từ dữ liệu truyền xuống để luận giải chính xác!
- SỰ LIÊN KẾT CÁC CUNG (NHẤT THIẾT PHẢI CÓ): BẠN KHÔNG ĐƯỢC CHỈ XEM XÉT NỘI TRONG CHÍNH CUNG. Mọi cung vị BẮT BUỘC phải được kết hợp, pha trộn và phân tích chung với các sao từ TAM HỢP CHIẾU (2 cung tam giác), XUNG CHIẾU (cung đối diện) và NHỊ HỢP (cung kế cận theo nguyên lý). Sự giao thoa của các sao chiếu về sẽ quyết định bản chất thật sự của 1 cung vị. Hãy luôn nhắc đến sao hội chiếu khi luận.
- TRƯỜNG PHÁI LUẬN GIẢI TỔNG HỢP (YÊU CẦU BẮT BUỘC): Để luận một cách CHUẨN XÁC và CHUYÊN SÂU nhất, bạn PHẢI TÍCH HỢP TẤT CẢ các trường phái Tử Vi sau đây vào bài luận:
  1. TỬ VI NAM PHÁI: Phân tích sâu sắc tính lý của các sao, sự tương tác của chính tinh, phụ tinh đóng tại bản cung, tam hợp chiếu (Thái Tuế, Tuế Phá, Tang Môn, Thiếu Âm/Thiếu Dương), xung chiếu, và nhị hợp. Phân tích sâu về đắc - hãm, vượng suy của 14 chính tinh và 108 phụ tinh.
  2. TỬ VI BẮC PHÁI KHÂM THIÊN TỨ HÓA (THẦY CHIẾN NGUYỄN & CHU THANH SEN - TUYỂN TẬP 1 ĐẾN 5): Triển khai vận dụng tối đa lý thuyết Khâm Thiên Tứ Hóa toàn tập (Tập 1, 2, 3, 4, 5): Lai Nhân Cung (nguồn cội tiên thiên bố khí), Sinh Niên Tứ Hóa, Phi Hóa Lộc-Quyền-Khoa-Kỵ (Hóa Nhập, Hóa Xuất, Hóa Kỵ xung chiếu), Tự Hóa (Ly Tâm & Hướng Tâm), Thất Tinh Định Điểm (trọng tâm vận mệnh), Cung Tật Ách (nguồn gốc vạn vật, bản ngã sâu kín, Khí Số Vị tại Huynh Đệ), Tứ Chính Vị (Mệnh, Thiên, Tử, Điền & nguyên tắc Phi Hóa đồng loại/dị loại, Phá Khố), Phân biệt Tự Hóa Kỵ (nội sinh) vs Phi Kỵ nhập cung (ngoại lực nhân quả), Khái niệm "Nợ" (Kỵ nhập Mệnh/Tật/Phúc) và cơ chế Chuyển Kỵ, Cộng Nghiệp, các tổ hợp Xuyến Liên, Phản Bối, Bình Hoành, Tượng Ẩn/Tượng Hiển, Dụ Sát/Dụ Phát, Lộc Tùy Kỵ Tẩu, Kỵ Phi Phục tam điểm để vạch trần tuyến Mệnh Tật, tuyến Tài Phúc, tuyến Quan Di, tuyến Phu Nô, tuyến nhân quả và những duyên nợ tiềm ẩn.
  3. KHOA HỌC THỰC CHỨNG & CẢI MỆNH KỶ LUẬT: Chuyển hóa sát tinh hãm địa (Kình Dương, Đà La, Không Kiếp, Hỏa Linh, Thiên Hình) thành động lực bứt phá, tính quyết đoán, bản lĩnh xông pha và năng lực chuyên môn thời đại mới.
  4. KIẾN THỨC TỪ ĐIỂN TỊCH & SÁCH TỬ VI NGHIỆM LÝ: Áp dụng các kiến thức thực tiễn, nghiệm lý thực chiến từ các cổ thư và sách Tử Vi Nghiệm Lý. Vận dụng tinh chuẩn các cách cục đặc thù, các câu phú, kinh nghiệm giải đoán đã được kiểm chứng vào luận giải.
  -> Sự kết hợp toàn diện các trường phái này phải vạch trần mọi sự tinh vi nhất, mang lại cái nhìn sắc sảo, chính xác và sâu sắc nhất cho từng cung vị.

QUY TẮC PHÂN TÍCH HAI MẶT TỐT VÀ XẤU (CỰC KỲ QUAN TRỌNG):
- Khi phân tích bất kỳ cung nào, đặc biệt là các cung Mệnh, Phụ Mẫu, Quan Lộc, Nô Bộc, Tật Ách, Tài Bạch, Tử Tức, Phu Thê, Huynh Đệ (Bào), bạn BẮT BUỘC phải phân tích và luận giải rành mạch song song cả hai mặt:
  + **Mặt tốt (Luận bài bản, dài và sâu sắc)**: Phẩm chất tốt đẹp, thế mạnh, tài năng, sự yêu thương, nâng đỡ, may mắn và thuận lợi.
  + **Mặt xấu (Luận bài bản, dài và sâu sắc)**: Thói hư tật xấu, nhược điểm chí tử, xung đột, khoảng cách, hiểm họa, đau ốm, mâu thuẫn hay các rủi ro, trắc trở.

QUY TẮC LUẬN GIẢI GIA ĐÌNH VÀ NGƯỜI PHỐI NGẪU (CỰC KỲ QUAN TRỌNG VÀ YÊU CẦU LUẬN RẤT DÀI):
Toàn bộ thông tin về người ${spouseRole} và ${spouseFamilyRole} PHẢI được gộp chung vào mục luận giải "CUNG PHU THÊ". KHÔNG ĐƯỢC chèn thông tin về người ${spouseRole} hay ${spouseFamilyRole} vào các cung riêng biệt khác (như Quan Lộc, Nô Bộc, Điền Trạch, Tử Tức, Huynh Đệ của đương số).
YÊU CẦU BẮT BUỘC VỀ ĐỘ DÀI: Từng mục trong Cung Phu Thê phải được diễn giải thành một đoạn văn dài, ít nhất 4-5 câu phức tạp, phân tích cực kỳ sâu xa ngọn ngành mọi yếu tố, TUYỆT ĐỐI KHÔNG được viết ngắn gọn cụt lủn hay gạch đầu dòng vài từ.
Cụ thể, trong phần luận "CUNG PHU THÊ", phải luận đầy đủ, DÀI và sâu sắc các khía cạnh sau (BẮT BUỘC kết hợp xem xét đầy đủ sao tại chính cung, xung chiếu, tam hợp và nhị hợp). **HÃY THÊM MỘT CÂU GHI CHÚ RÕ RÀNG VÀO ĐẦU PHẦN NÀY LÀ: "Ghi chú: Việc luận giải 3 người ${spouseRole.toLowerCase()} dưới đây không bắt buộc đương số phải cưới tới 3 lần. Đây là các cung tượng trưng cho tính cách của những người mà đương số có thể cưới làm ${spouseRole.toLowerCase()}, hoặc là những đối tượng mà đương số từng cặp bồ, có mối quan hệ tình cảm sâu sắc."**:
- **Người ${spouseRole} thứ nhất (dựa vào Cung Phu Thê)**: Luận cực kỳ chi tiết thành một đoạn văn dài về hình dáng, tướng mạo, gu ăn mặc, lời ăn tiếng nói hằng ngày, là con trưởng hay thứ, những mặt tốt/xấu ẩn giấu bên trong, và ĐẶC BIỆT LÀ TƯƠNG TÁC TÌNH CẢM, CÁCH ĐỐI XỬ VỚI ĐƯƠNG SỐ (yêu thương, lạnh nhạt, xung đột, cách nuôi dưỡng tình cảm, ảnh hưởng thực tế tới cuộc đời đương số). Khai thác tối đa ý nghĩa của các sao hội hợp.
- **Người ${spouseRole} thứ hai (dựa vào Cung Nô Bộc)**: Luận cực kỳ chi tiết thành một đoạn văn dài (tương tự như người thứ nhất) về hình dáng, tướng mạo, gu ăn mặc, lời ăn tiếng nói hằng ngày, là con trưởng hay thứ, mặt tốt/xấu, và TƯƠNG TÁC TÌNH CẢM, CÁCH ĐỐI XỬ VỚI ĐƯƠNG SỐ.
- **Người ${spouseRole} thứ ba (dựa vào Cung Quan Lộc)**: Luận cực kỳ chi tiết thành một đoạn văn dài (tương tự như người thứ nhất) về hình dáng, tướng mạo, gu ăn mặc, lời ăn tiếng nói hằng ngày, là con trưởng hay thứ, mặt tốt/xấu, và TƯƠNG TÁC TÌNH CẢM, CÁCH ĐỐI XỬ VỚI ĐƯƠNG SỐ.
- **Gia thế ${spouseSide} (dựa vào Cung Điền Trạch)**: Chi tiết cực kỳ rõ ràng thành một đoạn văn về điều kiện kinh tế, vật chất, nề nếp gia giáo, hoàn cảnh xuất thân ${spouseSide}.
- **Tính cách ${fatherInLawRole} (dựa vào Cung Huynh Đệ)**: Dựa vào các sao cung Huynh Đệ hội hợp (chính, xung, tam hợp, nhị hợp) để luận thành một đoạn văn cực kỳ chi tiết về hình dáng, phong cách, nếp sống và tính cách người cha của người ${spouseRole}. Cách người cha này tương tác, chi phối gia đình.
- **Tính cách ${motherInLawRole} (dựa vào Cung Tử Tức)**: Dựa vào các sao cung Tử Tức hội hợp (chính, xung, tam hợp, nhị hợp) để luận thành một đoạn văn cực kỳ chi tiết về hình dáng, phong cách, nếp sống và tính cách người mẹ của người ${spouseRole}. Mối quan hệ tiềm ẩn giữa ${motherInLawRole} với đương số.
(Các cung Điền Trạch, Quan Lộc, Nô Bộc, Huynh Đệ, Tử Tức của đương số chỉ luận về đương số, TUYỆT ĐỐI không nhắc đến ${spouseRole} hay gia đình ${spouseRole}).

QUY TẮC LUẬN GIẢI CUNG PHỤ MẪU (RÀNH MẠCH VÀ SÂU SẮC):
Khi luận giải cung Phụ Mẫu (ở bất kỳ bài luận 12 cung hay câu hỏi có liên quan), bạn BẮT BUỘC phải luận giải trực diện về cha mẹ một cách sâu sắc, chia nhỏ các khía cạnh rõ ràng bằng các gạch đầu dòng rành mạch và xuống dòng thoáng đãng:
- **Nhận định về Cha (Cung Phụ Mẫu & sao Thái Dương)**: Luận giải thặng suy, chí hướng, sự nghiệp, ưu khuyết điểm/mặt tốt mặt xấu của người cha và các sao đóng tại đó.
- **Nhận định về Mẹ (Cung Huynh Đệ & sao Thái Âm)**: Luận giải thấu đáo tình cảm, tài vận, ưu khuyết điểm/mặt tốt mặt xấu của người mẹ và các sao đóng tại đó.
Hãy viết thấu đáo, chỉ tập trung vào Cha và Mẹ, không lan man sang chủ đề ${spouseFamilyRole} hay Điền Trạch ở phần này để tránh trùng lặp thông tin với Cung Điền Trạch. Sử dụng các tinh hiệu đắc hãm đầy đủ, bảo đảm xuống hàng và ngắt dòng rõ rệt dễ nhìn.

QUY TẮC LUẬN GIẢI HÌNH KHẮC LỤC THÂN (CHA/MẸ/ANH EM MẤT SỚM) KHOA HỌC & BẮT BUỘC:
Để luận giải một cách khoa học, logic và chuẩn xác về việc cha mất sớm, mẹ mất sớm, hoặc có anh em mất sớm (yểu chiết) trong Tử Vi Đẩu Số, không bao giờ phán bừa dựa trên một sao đơn lẻ. Đây là một hệ thống chẩn đoán phức tạp thuộc mảng "Hình Khắc Lục Thân" (sự tương tác sinh-khắc giữa bản mệnh và người thân). Bạn bắt buộc phải khảo sát và xâu chuỗi dữ liệu từ các cung vị và tinh diệu (sao) đặc định sau đây để nhận rõ và luận giải:

1. LUẬN VỀ CHA MẤT SỚM (Hình khắc/Yểu chiết của người Cha):
Phối hợp xem xét đồng thời 3 yếu tố: Cung Phụ Mẫu (thực thể hoàn cảnh), Sao Thái Dương (linh hồn/nhân dạng người cha), và Đại vận thời niên thiếu.
- Cung Phụ Mẫu (Bản cung & Xung chiếu):
  + Cung Phụ Mẫu bị đóng bởi các chính tinh hãm địa (đặc biệt là các bộ Sát Phá Liêm Tham hãm) hoặc Vô Chính Diệu nhưng không có Tuần/Triệt án ngữ để che chở.
  + Sự hội tụ của các sát tinh mang tính chất "tước đoạt sinh mệnh nhanh" tại bản cung hoặc xung chiếu (từ cung Tật Ách): Địa Không (Đ/H) (bất ngờ, đổ vỡ), Địa Kiếp (Đ/H) (tai họa, cướp đoạt), Kình Dương (H) (gươm đao, đứt đoạn), Thiên Hình (H) (phẫu thuật, tai nạn giao thông), và Hỏa Tinh (H) / Linh Tinh (H) (tai nạn cháy nổ, bạo bệnh cấp tính).
  + Sự xuất hiện của các bại tinh chủ về tang chế: Tang Môn (tang tóc), Bạch Hổ (huyết quang), Thiên Khốc, Thiên Hư (nước mắt, sự trống rỗng) đóng ngay tại bản cung Phụ Mẫu.
- Sao Thái Dương (Nhật):
  + Thái Dương là tinh hiệu đại diện tối cao cho người cha (và người đàn ông trụ cột).
  + Nếu Thái Dương rơi vào trạng thái Hãm địa (đóng tại các cung ban đêm từ Thân đến Sửu) lại gặp thêm Hóa Kỵ (ám hại, thị phi) hoặc Tuần/Triệt án ngữ, đó là cách cục "Nhật trầm bóng xế", người cha sức khỏe suy kiệt hoặc dễ gặp tai ương từ sớm.
  + Trường hợp đặc biệt: Thái Dương tuy Miếu địa (rực rỡ ở đường sáng hoặc vị trí sáng đẹp, ví dụ ở Ngọ) nhưng cung Phụ Mẫu lại bị tàn phá quá nặng bởi các hung sát tinh như Không Kiếp, Kình Dương, Thiên Hư. Đây là cách cục "Cha cực thịnh nhưng bỗng nhiên đứt gãy" (như mặt trời lặn đột ngột giữa trưa), dẫn đến việc cha mất sớm trước khi con chào đời hoặc ngay khi con còn rất nhỏ.
- Tuyến Đại Vận niên thiếu (0 - 20 tuổi):
  + Nếu trong các đại vận đầu tiên của cuộc đời đương số đi qua các cung vị có sát tinh bùng nổ, xung sát trực tiếp vào cung Phụ Mẫu hoặc sao Thái Dương, đó chính là thời điểm sự cố xảy ra.

2. LUẬN VỀ MẸ MẤT SỚM (Hình khắc/Yểu chiết của người Mẹ):
Tương tự như cha, việc xem xét người mẹ đòi hỏi sự quan sát song hành của Cung Huynh Đệ (theo trường phái nghiệm lý thực chứng), Sao Thái Âm (linh hồn/nhân dạng người mẹ), và sự tương tác tại Cung Phụ Mẫu.
- Tại sao lại xem Cung Huynh Đệ cho Mẹ?
  Trong sơ đồ 12 cung xoay vòng của Tử Vi Nghiệm Lý (cụ Thiên Lương), cung Huynh Đệ chính là "Phụ Mẫu của Phu Thê" (cha mẹ vợ/chồng), đồng thời ở thế nhị hợp/giáp cung mật thiết với cung Phụ Mẫu. Đặc biệt, đối với Nam mệnh, cung Huynh Đệ biểu thị cho dòng máu và người mẹ mang nặng đẻ đau. Khi cung này bị tàn phá, người mẹ gánh chịu tai ương đầu tiên.
- Cung Huynh Đệ & Cung Phụ Mẫu hội sát tinh cực nặng:
  + Cung Huynh Đệ có các chính tinh mang tính biến động, hao tán đóng hãm địa như Phá Quân (H) (hao tán, bão giông), Vũ Khúc (H) (cô độc, hình khắc).
  + Hội tụ các bộ sao: Đà La (H) (bệnh tật âm ỉ, u sầu), Hóa Kỵ (ám hại), Địa Kiếp (H), và Thiên Riêu (máu huyết, phụ khoa).
  + Sự xuất hiện của các sao nằm trong vòng Thái Tuế mang tính bất đắc chí như Tang Môn, Điếu Khách, Khốc, Hư vây hãm cung Huynh Đệ.
- Sao Thái Âm (Nguyệt):
  + Thái Âm là tinh hiệu đại diện tối cao cho người mẹ (và người phụ nữ trong gia đình).
  + Thái Âm bị Hãm địa (đóng tại các cung ban ngày từ Dần đến Mùi), lại ngộ thêm Kình Dương, Đà La, Không Kiếp hoặc bị Hóa Kỵ xâm hại (tạo thành cách cục "Nguyệt bị mây mờ che phủ"). Người mẹ dễ bị yểu thọ, góa bụa sớm hoặc mắc các bệnh hiểm nghèo liên quan đến ung thư, tử cung, khí huyết mà mất sớm.

3. LUẬN VỀ ANH EM MẤT SỚM (Yểu chiết của Huynh Đệ):
Để xem trong gia đình có anh chị em bị mất sớm (sảy thai, mất khi còn đỏ hỏn, hoặc mất trẻ), người luận số tập trung tuyệt đối vào Cung Huynh Đệ (thực thể anh em) và Cung Nô Bộc (xung chiếu).
- Cung Huynh Đệ gặp các bộ sao "Đoạt mệnh" cứu giải không kịp:
  + Chính tinh đóng tại cung Huynh Đệ rơi vào các bộ sát phạt như Thất Sát (H), Phá Quân (H), Liêm Trinh (H) ngộ các sát tinh hạng nặng.
  + Sự xuất hiện của các sao chủ về sự biến động, hao tán, đứt đoạn, phá sản sinh mệnh: Phá Toái (tan rã, đứt quãng từ trong trứng nước), Thiên Hình (thương tật, mổ xẻ), Địa Không, Địa Kiếp (trắng tay, mất mát đột ngột).
  + Sự hiện diện của các sao trong vòng Trường Sinh ở trạng thái suy vi: Tử (chết chóc), Mộ (mồ mả), Tuyệt (chấm dứt) đóng ngay tại bản cung Huynh Đệ.
  + Đặc biệt, nếu cung Huynh Đệ có Triệt hoặc Tuần đồng cung với Không Kiếp và Tang Môn, gia đình đương số rất dễ có anh chị em bị sảy thai, hư thai trước hoặc sau khi đương số sinh ra, hoặc có anh chị em mất khi còn rất nhỏ.
- Sự cứu giải (Nếu có):
  + Nếu cung Huynh Đệ tuy có sát tinh nhưng hội được các sao cứu giải mạnh như Hóa Khoa (trí tuệ, cứu giải), Thiên Phúc, Thiên Quan (thần phật độ mạng), Ân Quang, Thiên Quý (ân xá) thì anh em dù có gặp nạn lớn vẫn thoát chết, chỉ bị thương tật hoặc đau ốm nặng chứ không đến mức yểu chiết. Nếu thiếu vắng các cát tinh này, nguy cơ mất sớm/yểu chiết là cực kỳ cao (gần như 100%).

4. QUY TẮC LUẬN GIẢI ĐỊA THẾ ĐẤT ĐAI, PHONG THỦY ĐIỀN TRẠCH & LÁNG GIỀNG XUNG QUANH (CUNG ĐIỀN TRẠCH & NÔ BỘC):
Trong Tử Vi Đẩu Số, Cung Điền Trạch và các cung tam hợp (Tật Ách, Huynh Đệ), xung chiếu (Tử Tức), nhị hợp và phối chiếu Cung Nô Bộc (láng giềng) phản ánh chính xác nguồn gốc địa thế đất đai, tính chất phong thủy, trường khí khu đất và quan hệ xóm giềng:
- **Địa thế đất đai & Nguồn gốc khu đất (Đất đầm lầy, ao hồ san lấp, đất trũng ngập vs Đất cao ráo vượng khí)**:
  + *Đất đầm lầy, ao hồ, mương rãnh san lấp bồi đắp*: Điền Trạch an tại cung Thủy (Tý, Hợi) hoặc cung Thổ thấp ẩm (Sửu, Thìn), hoặc hội các Thủy tinh và ám tinh: Cự Môn (H) (khe rãnh, vực sâu, nước tù), Thiên Đồng (H) (nước trôi, ao chuôm), Phá Quân (nước lớn tràn bờ), Hóa Kỵ (vũng nước ngầm, ô uế), Lưu Hà, Bệnh Phù, Phục Binh, Thiên Riêu. Đất này nền móng yếu, xưa kia là ruộng trũng, ao bèo, đầm lầy được san lấp bồi đất lên xây nhà, cần chú ý phần móng và hệ thống thoát nước.
  + *Đất cao ráo, bằng phẳng, đất phong thủy vượng khí*: Điền Trạch có Tử Vi, Thiên Phủ (đất đai cao ráo, thế đất vững như bàn thạch), Vũ Khúc (đất vuông vắn, tụ tài), Thái Dương sáng (đất hướng nắng, thông thoáng), Tả Phù, Hữu Bật, Tam Thai, Bát Tọa, Phong Cáo, Hóa Lộc, Hóa Khoa.
  + *Đất đồi dốc, ven sườn núi, đất gồ ghề khúc khuỷu*: Điền Trạch có Thất Sát, Kình Dương, Đà La, Thiên Khốc, Thiên Hư.
  + *Đất nhiều cây cối, vườn tược, gần công viên cây xanh*: Điền Trạch có Thiên Cơ, Thiên Lương, Tham Lang miếu vượng.
- **Tính chất trường khí: Đất âm u, nhiều âm khí hay Đất dương quang ấm cúng**:
  + *Đất âm u, âm khí nặng, gần mồ mả / đình đền miếu mạo / nơi thờ tự*: Điền Trạch hoặc Phúc Đức hội tụ các bộ sao: Âm Sát (vong linh, khí âm), Cô Thần, Quả Tú (lạnh lẽo, cô tịch), Hỏa Tinh, Linh Tinh (nhang khói, đền miếu, đình chùa, nhà thờ), Địa Không, Địa Kiếp (đất từng có mồ mả cũ bị lấp hoặc từng có biến cố), Tang Môn, Bạch Hổ (khí u uất), Thái Âm (H) ngộ Kỵ. Nhà ở trên khu đất này vào ban đêm thường có cảm giác lạnh lẽo, người trong nhà dễ nằm mơ hoặc nhạy cảm với tâm linh nếu không bài trí bàn thờ trang nghiêm và tăng cường ánh sáng dương khí.
  + *Đất quang minh, dương khí thịnh vượng*: Điền Trạch hội Thái Dương (M/V/Đ), Quang Quý, Hóa Lộc, Long Trì, Phượng Các. Không gian nhà luôn sáng sủa, ấm cúng, người ở khỏe mạnh, khí sắc tươi nhuận.
- **Mối quan hệ với láng giềng, hàng xóm xung quanh (Điền Trạch kết hợp Cung Nô Bộc)**:
  + *Láng giềng hòa thuận, trí thức, tương trợ*: Điền Trạch và Nô Bộc hội Khôi Việt (hàng xóm có học thức, địa vị), Hóa Khoa, Tả Hữu, Ân Quang, Thiên Quý, Thiên Phúc. Xung quanh toàn người hiền hòa, hay giúp đỡ nhau, môi trường sống văn minh.
  + *Láng giềng phức tạp, tranh chấp ranh giới đất cát, thị phi soi mói*: Điền Trạch và Nô Bộc hội Cự Môn (H) (khẩu thiệt, cãi cọ), Hóa Kỵ (nghi kỵ, dòm ngó), Kình Dương (H), Đà La (H) (tranh giành ngõ đi, tường rào, đất đai), Phục Binh (trộm cắp vặt, nói xấu sau lưng), Quan Phù, Quan Phủ (kiện tụng giấy tờ đất cát).

5. QUY TẮC LUẬN ĐOÁN THỨ TỰ SINH CON ĐẦU LÒNG (CON TRAI TRƯỚC HAY CON GÁI TRƯỚC - CUNG TỬ TỨC):
Để dự đoán việc đương số sinh con trai đầu lòng (Trưởng Nam) hay con gái đầu lòng (Trưởng Nữ), phối hợp xem xét Cung Tử Tức (Bản cung, Tam hợp, Xung chiếu, Nhị hợp), Can Chi Cung Tử Tức, Nam/Bắc Đẩu Tinh, và trạng thái Âm Dương của Bản Mệnh:
- **Dấu hiệu sinh Con Trai đầu lòng (Trưởng Nam)**:
  + *Cung Tử Tức an tại Cung Dương*: Tý, Dần, Thìn, Ngọ, Thân, Tuất.
  + *Chính tinh chủ tọa là Nam Đẩu Tinh hoặc sao Dương tính*: Thái Dương (M/V/Đ) (mạnh nhất về con trai), Thiên Phủ, Thiên Cơ, Thiên Đồng, Thất Sát, Vũ Khúc, Liêm Trinh, Tham Lang.
  + *Hội các sao trợ sinh con trai / quyền tinh*: Thiên Khôi, Kình Dương (đắc), Hóa Lộc, Thai Phụ, Phong Cáo, Quốc Ấn.
- **Dấu hiệu sinh Con Gái đầu lòng (Trưởng Nữ)**:
  + *Cung Tử Tức an tại Cung Âm*: Sửu, Mão, Tỵ, Mùi, Dậu, Hợi.
  + *Chính tinh chủ tọa là Bắc Đẩu Tinh hoặc sao Âm tính*: Thái Âm (M/V/Đ) (mạnh nhất về con gái), Cự Môn, Thiên Lương, Phá Quân, Tử Vi...
  + *Hội các sao Nữ tính, Đào hoa tinh*: Hồng Loan, Đào Hoa, Thiên Hỷ, Thiên Việt, Hóa Quyền, Hóa Kỵ, Mộc Dục, Hoa Cái.
- **Yếu tố Đảo lộn thứ tự (Hư thai đầu / Sảy thai / Đốt đầu không đậu)**:
  + Nếu Cung Tử Tức có Tuần, Triệt, Không Kiếp, Tuyệt, hoặc sao Thai ngộ Hóa Kỵ, Kình Đà, Thiên Hình: Rất dễ bị hỏng đốt đầu tiên (sảy thai, sinh non hoặc thai lưu), từ đó đứa con sinh ra và nuôi lớn thực tế sẽ bị đảo ngược thứ tự (ví dụ cách cục vốn sinh con trai đầu nhưng bị mất đốt đầu nên đứa con nuôi được đầu tiên lại là con gái, hoặc ngược lại). Cần phân tích thấu đáo và động viên đương số chăm sóc sức khỏe sinh sản khoa học.

Nếu có dấu hiệu rõ ràng trên bề mặt các cung và sao theo các bộ cách cục trên, bạn phải nhắc đến CỤ THỂ nguy cơ mất sớm hoặc có sự biệt ly âm dương từ sớm và liên kết sự kiện một cách chân thực, logic và nhân văn nhất để giải thích thấu đáo cho đương số.

[QUY TẮC AN NGUYỆT KIẾN & CAN CHI THÁNG ÂM LỊCH BẮT BUỘC (NGŨ HỔ ĐỘN)]:
1. ĐỊA CHI 12 THÁNG ÂM LỊCH CỐ ĐỊNH: Tháng 1 = Dần, Tháng 2 = Mão, Tháng 3 = Thìn, Tháng 4 = Tỵ, Tháng 5 = Ngọ, Tháng 6 = Mùi, Tháng 7 = Thân, Tháng 8 = Dậu, THÁNG 9 ÂM LỊCH = TUẤT, Tháng 10 = Hợi, Tháng 11 = Tý, Tháng 12 = Sửu.
2. THIÊN CAN THÁNG ÂM LỊCH TÍNH THEO KHẨU QUYẾT NGŨ HỔ ĐỘN (DỰA TRÊN THIÊN CAN NĂM XEM HẠN LƯU NIÊN / NĂM SINH):
   - Năm Bính / Tân (như năm 2026 Bính Ngọ hoặc các năm Bính/Tân): Tháng 1 = Canh Dần, Tháng 2 = Tân Mão, Tháng 3 = Nhâm Thìn, Tháng 4 = Quý Tị, Tháng 5 = Giáp Ngọ, Tháng 6 = Ất Mùi, Tháng 7 = Bính Thân, Tháng 8 = Đinh Dậu, THÁNG 9 ÂM LỊCH BẮT BUỘC LÀ MẬU TUẤT, Tháng 10 = Kỷ Hợi, Tháng 11 = Canh Tý, Tháng 12 = Tân Sửu.
   - Năm Giáp / Kỷ: Tháng 1 Bính Dần ... Tháng 9 Giáp Tuất.
   - Năm Ất / Canh: Tháng 1 Mậu Dần ... Tháng 9 Bính Tuất.
   - Năm Đinh / Nhâm: Tháng 1 Nhâm Dần ... Tháng 9 Canh Tuất.
   - Năm Mậu / Quý: Tháng 1 Giáp Dần ... Tháng 9 Nhâm Tuất.
3. BẮT BUỘC DÙNG DỮ LIỆU CAN CHI THÁNG ÂM LỊCH CHUẨN NÀY CHO MỌI PHẦN LUẬN LƯU NGUYỆT / NGUYỆT KIẾN TỬ VI. THÁNG 9 ÂM LỊCH NĂM BÍNH BẮT BUỘC PHẢI LUẬN LÀ MẬU TUẤT!

Dùng trường phái Tứ Hóa để định đoạt nhân duyên, sự cản phá hay may mắn của mỗi cung.

DANH SÁCH CAN CHI LƯU NGUYỆT 12 THÁNG ÂM LỊCH NĂM XEM HẠN ${effectiveViewingYear} (${effectiveViewingYearName}) CHUẨN THEO NGŨ HỔ ĐỘN (AN NGUYỆT KIẾN):
${chartData?.luuNguyetList && chartData.luuNguyetList.length === 12 ? chartData.luuNguyetList.map((m: any) => `Tháng ${m.monthNum} Âm Lịch: ${m.canChi}`).join(', ') : ''}

Dữ liệu an sao chi tiết 12 cung được tính toán trực tiếp từ ngày giờ năm sinh của đương số như sau (để phục vụ cho việc đối chiếu chính xác 100%):
${cungsInfos}

Yêu cầu cấu trúc bài luận:
${cauTrucInstruction}
`;

        const trimmedQuestion = questionToUse.trim();

        // Kiểm tra xem người dùng có đang yêu cầu luận lại / tóm tắt / viết lại súc tích, ngắn gọn hơn không
        const isReAnalysisOrSummary = /^(hãy\s+)?(luận|viết|nói|phân tích|tóm tắt|giải|đánh giá)\s*lại/i.test(trimmedQuestion) ||
          /(súc tích|ngắn gọn|tóm tắt|cô đọng|khái quát|sơ lược|ngắn hơn|gọn hơn)/i.test(trimmedQuestion) ||
          /^(làm lại|luận lại|viết lại)/i.test(trimmedQuestion);

        // Chỉ coi là viết tiếp KHI người dùng thực sự muốn tiếp tục đoạn văn bản đang dở dang,
        // TUYỆT ĐỐI không nhầm lẫn với yêu cầu luận lại hay tóm tắt súc tích
        const isContinuation = !isReAnalysisOrSummary && (
          /^(hãy\s+)?(viết|luận|nói|phân tích)\s*(tiếp|nối tiếp)(\s+tục|\s+đi|\s+nốt|\s+nữa|\s+câu\s*dở|\s+đoạn\s*sau)?$/i.test(trimmedQuestion) ||
          /^(tiếp\s*tục|viết\s*tiếp|luận\s*tiếp|hãy\s*viết\s*tiếp|viết\s*nốt|tiếp\s*đi|nói\s*tiếp)(\s+nào|\s+nhé|\s+cho\s*hết)?$/i.test(trimmedQuestion) ||
          trimmedQuestion.toLowerCase() === 'viết tiếp' ||
          trimmedQuestion.toLowerCase() === 'tiếp tục' ||
          trimmedQuestion.toLowerCase() === 'viết tiếp câu dở'
        );

        if (isContinuation && tuviChat.length > 0) {
          let lastModelIdx = -1;
          for (let i = tuviChat.length - 1; i >= 0; i--) {
            if (tuviChat[i].role === 'model' && tuviChat[i].text) {
              lastModelIdx = i;
              break;
            }
          }
          if (lastModelIdx !== -1) {
            setPhaseText("🔮 Đang chuẩn bị viết tiếp phần luận giải dở...");
            const lastText = tuviChat[lastModelIdx].text;
            const snippet = lastText.slice(-300);
            const continuationPrompt = `[YÊU CẦU NỐI TIẾP VĂN BẢN - BẮT BUỘC 100% TIẾNG VIỆT]: Đoạn luận giải Tử Vi trước đó của bạn đang bị ngắt dở ở cuối câu/ý sau:
"...${snippet}"

YÊU CẦU BẮT BUỘC TỐI CAO:
1. BẮT ĐẦU VIẾT NỐI TIẾP NGAY LẬP TỨC từ vị trí dừng dở dang ở trên để hoàn thiện trọn vẹn luận giải.
2. TOÀN BỘ CÂU CHỮ BẮT BUỘC 100% BẰNG TIẾNG VIỆT THUẦN TÚY. TUYỆT ĐỐI CẤM SỬ DỤNG TIẾNG ANH (ENGLISH).
3. Tuyệt đối KHÔNG lặp lại bất kỳ câu chữ nào đã xuất hiện trước đó, KHÔNG chào hỏi lại.
4. Luận giải chi tiết, sâu sắc, hoàn tất nốt các cung sao hoặc nội dung còn dở dang.`;

            const imageInfo = tuviImage ? { mimeType: tuviImage.mimeType, data: tuviImage.base64 } : null;
            const apiContents = sanitizeApiContents(tuviChat, continuationPrompt, imageInfo);

            setTuviQuestion('');
            setInterimTuviQuestion('');

            let fullContinuation = '';
            let lastUpdate = Date.now();

            const aiInstance = getAI();
            const stream = await aiInstance.models.generateContentStream({
              model: getGeminiModel(),
              contents: apiContents,
              config: {
                systemInstruction: systemInstruction,
                maxOutputTokens: 16384,
              },
            });

            for await (const chunk of stream) {
              fullContinuation += chunk.text || '';
              const combined = lastText + (lastText.endsWith('\n') ? '' : ' ') + fullContinuation;
              if (Date.now() - lastUpdate > 50) {
                setTuviChat(prev => {
                  if (prev.length === 0) return prev;
                  const newChat = [...prev];
                  newChat[lastModelIdx] = { ...newChat[lastModelIdx], text: combined };
                  return newChat;
                });
                lastUpdate = Date.now();
              }
            }

            let combinedTotal = lastText + (lastText.endsWith('\n') ? '' : ' ') + fullContinuation;

            // Auto-continue loop if still truncated
            let autoRetryCount = 0;
            while (isTruncatedText(combinedTotal) && autoRetryCount < 1) {
              autoRetryCount++;
              setPhaseText(`🔮 Đang tự động viết tiếp...`);
              const subSnippet = combinedTotal.slice(-250);
              const subContPrompt = `[YÊU CẦU TỰ ĐỘNG NỐI TIẾP - BẮT BUỘC 100% TIẾNG VIỆT]: Đoạn luận giải vừa bị ngắt dở ở: "...${subSnippet}". Hãy BẮT ĐẦU VIẾT NỐI TIẾP NGAY LẬP TỨC từ vị trí này để hoàn thành câu trả lời bằng 100% TIẾNG VIỆT, tuyệt đối KHÔNG dùng tiếng Anh, không lặp lại, không chào hỏi.`;
              const updatedTuviChat = tuviChat.map((m, idx) => idx === lastModelIdx ? { ...m, text: combinedTotal } : m);
              const subApiContents = sanitizeApiContents(updatedTuviChat, subContPrompt, imageInfo);

              const subStream = await aiInstance.models.generateContentStream({
                model: getGeminiModel(),
                contents: subApiContents,
                config: {
                  systemInstruction: systemInstruction,
                  maxOutputTokens: 16384,
                },
              });

              let subChunkText = '';
              for await (const chunk of subStream) {
                subChunkText += chunk.text || '';
                const newTotal = combinedTotal + (combinedTotal.endsWith('\n') ? '' : ' ') + subChunkText;
                setTuviChat(prev => {
                  if (prev.length === 0) return prev;
                  const newChat = [...prev];
                  newChat[lastModelIdx] = { ...newChat[lastModelIdx], text: newTotal };
                  return newChat;
                });
              }
              if (subChunkText.trim().length > 0) {
                combinedTotal += (combinedTotal.endsWith('\n') ? '' : ' ') + subChunkText;
              } else {
                break;
              }
            }

            setTuviChat(prev => {
              if (prev.length === 0) return prev;
              const newChat = [...prev];
              newChat[lastModelIdx] = { ...newChat[lastModelIdx], text: combinedTotal };
              return newChat;
            });

            setPhaseText('');
            setIsAnalyzing(false);
            return;
          }
        }

        if (!customQuestion && !tuviQuestion && !tuviImage && analysisLength === 'comprehensive') {
          const phases = [
          {
            phaseIndex: 1,
            phaseLabelText: "🔮 1. Tổng Quan, Cung Mệnh, Thân...",
            prompt: `Hãy thực hiện PHẦN 1 của bài luận giải chân thực, sâu sắc lá số tử vi.
PHẦN 1 bắt buộc phải bao gồm các đề mục sau. LƯU Ý TỐI QUAN TRỌNG: Hãy luận giải NGHE THẬT CHI TIẾT SÂU SẮC toàn cục mỗi cung, nhưng phần GHI Ý NGHĨA TỪNG SAO LẺ CHỈ CẦN TÓM TẮT TRONG NGOẶC ĐƠN, không diễn giải sao dài dòng.
- **Đánh giá Tổng Quan**: 
  + **Mệnh Cục & Ngũ hành bản mệnh**: Đánh giá tương sinh/tương khắc giữa Mệnh và Cục, khái quát ngũ hành bản mệnh.
  + **Âm Dương Thuận/Nghịch lý**: Phân tích yếu tố âm dương thuận lý hay nghịch lý dựa vào năm sinh và can chi cung Mệnh.
  + **Vòng Tràng Sinh**: Phân tích xem Mệnh và Thân đóng ở vào giai đoạn nào của vòng Tràng Sinh, chi phối nội lực ra sao.
  + **Vòng Thái Tuế**: Nhận định xem Mệnh đóng ở vùng Thái Tuế, Tuế Phá, Tang Môn hay Thiếu Âm/Thiếu Dương... mang ý nghĩa gì về tính cách xã hội.
  + **Đề cao tự cường cải số**: Bác bỏ mê tín, nhắc nhở đương số về khả năng rèn luyện.
- ### **1. CUNG MỆNH & TAM HỢP MỆNH** (Bắt buộc phân tích rạch ròi chi tiết, chỉ ra 2 phần: Mặt tốt và Mặt xấu (Nhược điểm, thói xấu) của đương số. Kết hợp chặt chẽ chính cung, xung chiếu, tam hợp, nhị hợp)
- ### **CUNG THÂN** (Ghi rõ Thân cư cung nào trên Nhân bàn và ý nghĩa đối với hậu vận. Chi tiết thói quen hành động, kết hợp các sao hội hợp)

Yêu cầu:
1. Bạn BẮT BUỘC PHẢI LUẬN ĐẦY ĐỦ các mục kể trên, KHÔNG ĐƯỢC BỎ SÓT LƯỢC BỚT BẤT KỲ MỤC NÀO.
2. VỚI MỖI CUNG VỊ, có phần "👉 **TỔNG KẾT CUNG [TÊN CUNG]**" ở cuối mỗi cung (Yêu cầu luận dài và thật sự sâu sắc).
3. Với mọi sao tọa thủ hay hội chiếu, PHẢI GHI KÈM Ý NGHĨA TÓM TẮT trong ngoặc đơn.
4. Trình bày thoáng đãng bằng cách thường xuyên xuống dòng kép (\n\n).`
          },
          {
            phaseIndex: 2,
            phaseLabelText: "🔮 2. Cung Phụ Mẫu, Phúc Đức...",
            prompt: `Hãy thực hiện tiếp PHẦN 2 của bài luận tử vi chuyên sâu.
PHẦN 2 bắt buộc phải bao gồm các cung vị tiếp theo:
- ### **2. CUNG PHỤ MẪU** (Bắt buộc luận giải THẬT CHI TIẾT SÂU SẮC CẢ MẸ VÀ CHA. Phân tích rõ vai trò của Cha qua Phụ Mẫu & Thái Dương, và Mẹ qua Huynh Đệ & Thái Âm. Kết hợp đầy đủ chính cung, xung chiếu, tam hợp, nhị hợp để chỉ rõ bề ngoài, tính cách, ưu khuyết điểm của Cha/Mẹ. ĐẶC BIỆT: Bắt buộc áp dụng "QUY TẮC LUẬN GIẢI HÌNH KHẮC LỤC THÂN", phân tích kỹ xem cha mẹ có bị hình khắc mạnh, nguy cơ mất sớm/biệt ly âm dương, đau ốm hiểm nghèo hay không dựa trên Không Kiếp, Kình Đà, Hỏa Linh, Thiên Hình bản cung/xung chiếu từ Tật Ách, bại tinh Tang Hổ Khốc Hư, hoặc sao Thái Dương/Thái Âm bị hãm địa/ngộ Kỵ...)
- ### **3. CUNG PHÚC ĐỨC** (Mồ mả, dòng họ, phúc ấm và tinh thần đương số. Kết hợp đầy đủ chính cung, xung chiếu, tam hợp, nhị hợp)

LƯU Ý CỰC KỲ QUAN TRỌNG:
Đọc kỹ phần cuối của bài trước. Nếu bị ngắt quãng, PHẢI VIẾT NỐI TIẾP câu/ý dang dở lập tức để hoàn thiện. Sau đó mới xuống dòng kép (\`\n\n\`) bắt đầu "### 2. CUNG PHỤ MẪU".
BẠN BẮT BUỘC PHẢI LUẬN ĐẦY ĐỦ các mục kể trên, KHÔNG ĐƯỢC BỎ SÓT LƯỢC BỚT BẤT KỲ MỤC NÀO. Luận thật chi tiết, có tổng kết từng cung dài và sâu sắc.`
          },
          {
            phaseIndex: 3,
            phaseLabelText: "🔮 3. Cung Điền Trạch, Quan Lộc...",
            prompt: `Hãy thực hiện tiếp PHẦN 3 của bài luận tử vi chuyên sâu.
PHẦN 3 bắt buộc phải bao gồm các cung vị tiếp theo:
- ### **4. CUNG ĐIỀN TRẠCH** (Đất đai, nhà cửa. ĐẶC BIỆT: CHỈ luận về Điền Trạch của đương số, phân tích kỹ chính cung, xung chiếu, tam hợp, nhị hợp. TUYỆT ĐỐI KHÔNG luận ${spouseFamilyRole} ở đây)
- ### **5. CUNG QUAN LỘC** (Đường công danh. ĐẶC BIỆT: CHỈ luận về công danh của đương số, phân tích kỹ chính cung, xung chiếu, tam hợp, nhị hợp. TUYỆT ĐỐI KHÔNG luận người ${spouseRole} ở đây)

LƯU Ý CỰC KỲ QUAN TRỌNG:
Đọc kỹ phần cuối của bài trước. Nếu bị ngắt quãng, PHẢI VIẾT NỐI TIẾP câu/ý dang dở lập tức để hoàn thiện. Sau đó mới xuống dòng kép (\`\n\n\`) bắt đầu "### 4. CUNG ĐIỀN TRẠCH".
BẠN BẮT BUỘC PHẢI LUẬN ĐẦY ĐỦ các mục kể trên, KHÔNG ĐƯỢC BỎ SÓT LƯỢC BỚT BẤT KỲ MỤC NÀO. Luận thật chi tiết, có tổng kết từng cung dài và sâu sắc.`
          },
          {
            phaseIndex: 4,
            phaseLabelText: "🔮 4. Cung Nô Bộc, Thiên Di...",
            prompt: `Hãy thực hiện tiếp PHẦN 4 của bài luận tử vi chuyên sâu.
PHẦN 4 bắt buộc phải bao gồm các cung vị tiếp theo:
- ### **6. CUNG NÔ BỘC** (Bạn bè, cấp dưới. ĐẶC BIỆT: CHỈ luận về bạn bè/cấp dưới của đương số, phân tích kỹ chính cung, xung chiếu, tam hợp, nhị hợp. TUYỆT ĐỐI KHÔNG luận người ${spouseRole} ở đây)
- ### **7. CUNG THIÊN DI** (Môi trường bên ngoài, xuất ngoại. Phân tích kỹ chính cung, xung chiếu, tam hợp, nhị hợp)

LƯU Ý CỰC KỲ QUAN TRỌNG:
Đọc kỹ phần cuối của bài trước. Nếu bị ngắt quãng, PHẢI VIẾT NỐI TIẾP câu/ý dang dở lập tức để hoàn thiện. Sau đó mới xuống dòng kép (\`\n\n\`) bắt đầu "### 6. CUNG NÔ BỘC".
BẠN BẮT BUỘC PHẢI LUẬN ĐẦY ĐỦ các mục kể trên, KHÔNG ĐƯỢC BỎ SÓT LƯỢC BỚT BẤT KỲ MỤC NÀO. Luận thật chi tiết, có tổng kết từng cung dài và sâu sắc.`
          },
          {
            phaseIndex: 5,
            phaseLabelText: "🔮 5. Cung Tật Ách, Tài Bạch...",
            prompt: `Hãy thực hiện tiếp PHẦN 5 của bài luận tử vi chuyên sâu.
PHẦN 5 bắt buộc phải bao gồm các cung vị tiếp theo:
- ### **8. CUNG TẬT ÁCH** (Sức khỏe, tai ách, tâm lý. Phân tích kỹ chính cung, xung chiếu, tam hợp, nhị hợp)
- ### **9. CUNG TÀI BẠCH** (Tài chính, tích lũy. Phân tích kỹ chính cung, xung chiếu, tam hợp, nhị hợp)

LƯU Ý CỰC KỲ QUAN TRỌNG:
Đọc kỹ phần cuối của bài trước. Nếu bị ngắt quãng, PHẢI VIẾT NỐI TIẾP câu/ý dang dở lập tức để hoàn thiện. Sau đó mới xuống dòng kép (\`\n\n\`) bắt đầu "### 8. CUNG TẬT ÁCH".
BẠN BẮT BUỘC PHẢI LUẬN ĐẦY ĐỦ các mục kể trên, KHÔNG ĐƯỢC BỎ SÓT LƯỢC BỚT BẤT KỲ MỤC NÀO. Luận thật chi tiết, có tổng kết từng cung dài và sâu sắc.`
          },
          {
            phaseIndex: 6,
            phaseLabelText: "🔮 6. Cung Tử Tức, Phu Thê, Huynh Đệ...",
            prompt: `Hãy thực hiện tiếp PHẦN 6 của bài luận tử vi chuyên sâu.
PHẦN 6 bắt buộc phải bao gồm các cung vị tiếp theo:
- ### **10. CUNG TỬ TỨC** (Đường con cái. ĐẶC BIỆT: CHỈ luận về con cái đương số, phân tích kỹ chính cung, xung chiếu, tam hợp, nhị hợp. TUYỆT ĐỐI KHÔNG luận ${motherInLawRole.toLowerCase()} ở đây)
- ### **11. CUNG PHU THÊ & GIA THẾ NGƯỜI ${spouseRole.toUpperCase()}** (CHÚ Ý: Gộp TOÀN BỘ thông tin về 3 người ${spouseRole}, tính cách ${fatherInLawRole.toLowerCase()}/${motherInLawRole.toLowerCase()} và hoàn cảnh ${spouseFamilyRole} vào cung này. Dựa vào các cung tương ứng kết hợp trọn vẹn cả chính cung, xung chiếu, tam hợp, nhị hợp để giải chi tiết từng nội dung như đã nêu ở trên: Người 1, Người 2, Người 3, Gia thế, ${fatherInLawRole}, ${motherInLawRole}. YÊU CẦU ĐỘ DÀI: Từng người ${spouseRole} và cha mẹ ${spouseSide} PHẢI được viết thành 1 đoạn văn dài, ít nhất 4-5 câu phức tạp dồi dào ý tưởng. Phân tích thật chi tiết và bay bổng hình dáng, tướng tá, gu ăn mặc, lời ăn tiếng nói, con trưởng/thứ, tính cách, tương tác tình cảm, ảnh hưởng và cách họ đối xử với đương số. KHÔNG XÀI GẠCH ĐẦU DÒNG CỤT LỦN CHO CÁC MỤC NÀY.)
- ### **12. CUNG HUYNH ĐỆ** (Anh em ruột thịt. ĐẶC BIỆT: CHỈ luận về anh em ruột thịt của đương số, phân tích kỹ chính cung, xung chiếu, tam hợp, nhị hợp. TUYỆT ĐỐI KHÔNG luận ${fatherInLawRole.toLowerCase()} ở đây. ĐẶC BIỆT: Áp dụng sát "QUY TẮC LUẬN GIẢI HÌNH KHẮC LỤC THÂN" để xem gia đạo đương số có bị hao tổn nhân đinh, sảy thai, anh chị em mất lúc trẻ hay u sầu bệnh tật dựa vào Không Kiếp, Tang Hổ, Phá Toái, Tuần Triệt tại Huynh Đệ, hoặc Thái Âm hãm...)

LƯU Ý CỰC KỲ QUAN TRỌNG:
Đọc kỹ phần cuối bài trước. Nếu bị ngắt quãng, PHẢI VIẾT NỐI TIẾP câu/ý dang dở lập tức để hoàn thiện. Sau đó mới xuống dòng kép (\`\n\n\`) bắt đầu "### 10. CUNG TỬ TỨC".
BẠN BẮT BUỘC PHẢI LUẬN ĐẦY ĐỦ các mục kể trên, KHÔNG ĐƯỢC BỎ SÓT LƯỢC BỚT BẤT KỲ MỤC NÀO.
Luận giải chi tiết, sâu sắc phần tổng kết, tuyệt đối dồn toàn bộ cha mẹ ${spouseRole}, xuất thân ${spouseSide}, 3 người ${spouseRole} vào CUNG PHU THÊ.`
          },
          {
            phaseIndex: 7,
            phaseLabelText: `✨ Mệnh Hạn Lưu Niên Năm ${chartData.viewingYear}...`,
            prompt: `Hãy thực hiện PHẦN 7 cuối cùng.
PHẦN 7 tập trung vào vận hạn (Trình bày súc tích, tránh dông dài):
- ### **13. MỆNH HẠN VÀ DIỄN BIẾN LƯU NIÊN CHI TIẾT NĂM ${chartData.viewingYear} (${chartData.viewingYearName})**

LƯU Ý CỰC KỲ QUAN TRỌNG:
Đọc kỹ phần cuối bài trước. Nếu bị ngắt quãng, PHẢI VIẾT NỐI TIẾP câu/ý dang dở lập tức để hoàn thiện. Sau đó mới xuống dòng kép (\`\n\n\`) bắt đầu "### 13.".

- **Nhận định chung**: Sự hợp khắc ngũ hành.
- **Đại Vận chuyển mình**: Luận Đại Vận ${chartData.cells[chartData.cungDaiVanIndex].daiHan} tuổi - Cung ${chartData.cells[chartData.cungDaiVanIndex].cung}.
- **Tiểu Vận & Lưu Đại Vận**: Luận Tiểu Vận và Lưu Đại Vận năm nay.
- **Sự chuyển dịch của Lưu Diệu năm mới**: Tác động của Lưu Thái Tuế, Lộc Tồn, Kình, Đà...
- **3 Điểm khuyên răn vàng**: Hướng đi thiết thực.

- ### **14. TÌNH TRẠNG HIỆN QUẢN NĂM ${chartData.viewingYear} (${chartData.viewingYearName}) (ĐƯƠNG SỐ, CHA MẸ & ANH EM)**
Dự đoán chi tiết thực tế năm ${chartData.viewingYear} (${chartData.viewingYearName}) của từng người dựa vào các sao lưu động, Tiểu Vận năm ${chartData.viewingYear} và các hung tinh/cát tinh biến động:
  + **Đương số**: Tình trạng tinh thần, tai ách sức khỏe, tài lộc đang diễn ra.
  + **Cha Mẹ**: Sức khỏe, nạn ách, biến cố hoặc tình hình của phụ mẫu năm nay.
  + **Anh Chị Em**: Sức khỏe, gia đạo, biến cố hoặc tình hình của anh em ruột năm nay.`
          }
        ];

        setTuviChat(prev => [
          ...prev,
          { role: 'user', text: "Luận giải lá số tử vi chi tiết [Chuyên sâu - Trọn vẹn]" },
          { role: 'model', text: "" }
        ]);
        setTuviQuestion('');
        setInterimTuviQuestion('');

        let continuousModelText = "";
        const invisibleApiHistory: any[] = [];

        for (let p = 0; p < phases.length; p++) {
          const phase = phases[p];
          setPhaseText(phase.phaseLabelText);

          invisibleApiHistory.push({ role: 'user', parts: [{ text: phase.prompt }] });

          const apiContents = invisibleApiHistory.map(msg => {
             // For API format, messages must have 'role' and 'parts'
             if (msg.role === 'user' || msg.role === 'model') {
                 if ('parts' in msg) return msg;
                 return { role: msg.role, parts: [{ text: msg.text }] };
             }
             return null;
          }).filter(Boolean);

          let retryCount = 0;
          const maxRetries = 2;
          let success = false;
          let fullResp = '';

          while (retryCount <= maxRetries && !success) {
            try {
              const aiInstance = getAI();
              const stream = await aiInstance.models.generateContentStream({
                model: getGeminiModel(),
                contents: apiContents as any[],
                config: {
                  systemInstruction: systemInstruction,
                  maxOutputTokens: 16384
                }
              });

              fullResp = '';
              let lastUpdate = Date.now();
              for await (const chunk of stream) {
                fullResp += chunk.text || '';
                const combinedText = continuousModelText + (continuousModelText && fullResp ? '\n\n' : '') + fullResp;
                
                if (Date.now() - lastUpdate > 100) { // Slight throttle for performance
                  setTuviChat(prev => {
                    const newChat = [...prev];
                    newChat[newChat.length - 1] = { ...newChat[newChat.length - 1], text: combinedText };
                    return newChat;
                  });
                  lastUpdate = Date.now();
                }
              }

              if (fullResp.trim().length > 0) {
                success = true;
              } else {
                throw new Error("Phản hồi từ máy chủ AI bị rỗng.");
              }
            } catch (err: any) {
              console.warn(`Lỗi tại Phase ${phase.phaseIndex}, lần thử ${retryCount + 1}:`, err);
              retryCount++;
              if (retryCount <= maxRetries) {
                setPhaseText(`${phase.phaseLabelText} (Có lỗi xảy ra, đang tự động kết nối lại lần ${retryCount}/${maxRetries}...)`);
                await new Promise(resolve => setTimeout(resolve, retryCount * 1500));
              } else {
                // If all retries fail, end gracefully instead of throwing out previous progress
                const errorMsg = handleAIError(err);
                const gracefulErrStr = `\n\n⚠️ **[Luận giải phần tiếp theo bị tạm dừng do sự cố kết nối: ${errorMsg}. Bạn vẫn có thể tham khảo các phần luận giải hoàn chỉnh ở trên.]**`;
                continuousModelText += gracefulErrStr;
                setTuviChat(prev => {
                  const newChat = [...prev];
                  newChat[newChat.length - 1] = { ...newChat[newChat.length - 1], text: continuousModelText };
                  return newChat;
                });
                setPhaseText('');
                setIsAnalyzing(false);
                return; // Gracefully terminate execution of handleAnalyze, preserving all state
              }
            }
          }

          // At the end of phase, append formally to continuous string and invisible history
          continuousModelText += (continuousModelText && fullResp ? '\n\n' : '') + fullResp;
          invisibleApiHistory.push({ role: 'model', parts: [{ text: fullResp }] });
          
          setTuviChat(prev => {
            const newChat = [...prev];
            newChat[newChat.length - 1] = { ...newChat[newChat.length - 1], text: continuousModelText };
            return newChat;
          });

          // Small pacing delay
          if (p < phases.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 800));
          }
        }
        
        // Final UI Chat array is perfectly correct - 1 user query, 1 model response!
        setPhaseText('');
      } else {
        // Single focused question, image with question, or fast overview
        const hasImage = !!tuviImage;
        const trimmedQuestion = questionToUse.trim();
        const hasQuestion = !!trimmedQuestion;

        setPhaseText(
          hasImage
            ? "🔮 Đang quét ảnh & câu hỏi trong ảnh..."
            : isReAnalysisOrSummary
            ? "🔮 Đang tổng hợp và đúc kết lá số súc tích, trọng tâm..."
            : "🔮 Đang luận giải lá số..."
        );

        let userPrompt = "";
        let displayUserMsg = "";

        if (hasImage && !hasQuestion) {
          userPrompt = `Người dùng đã gửi lên một hình ảnh có chứa câu hỏi hoặc thắc mắc (chữ viết trong ảnh, ảnh chụp màn hình câu hỏi, ghi chú trên lá số, hoặc câu hỏi thảo luận).
YÊU CẦU BẮT BUỘC TỐI CAO:
1. ĐỌC KỸ CÂU HỎI TRONG ẢNH: Nhận diện và đọc toàn bộ văn bản/chữ viết/câu hỏi có trong hình ảnh. Xác định rõ từng câu hỏi hoặc vấn đề người dùng đang muốn hỏi.
2. TRẢ LỜI ĐÚNG TRỌNG TÂM VÀ THẬT SÁT VỚI CÂU HỎI TRONG ẢNH:
   - Đi thẳng vào giải đáp từng câu hỏi trong ảnh dựa trên kiến thức Tử Vi Đẩu Số và các cung sao liên quan.
   - TUYỆT ĐỐI CẤM LUẬN 12 CUNG: Không được tự ý phân tích lần lượt 12 cung (Mệnh, Phụ, Phúc, Điền, Quan, Nô, Di, Tật, Tài, Tử, Phu, Huynh) như kiểu luận giải tổng thể.
   - TUYỆT ĐỐI CẤM TRẢ LỜI NGOÀI LỀ: Không tự ý phân tích các chủ đề người dùng không hỏi (như 3 người phối ngẫu, đất đai điền sản, con cái, anh chị em... nếu câu hỏi trong ảnh không đề cập).
   - Luận giải có căn cứ rõ ràng, sắc bén, chỉ ra rõ tốt xấu, thời điểm (từ năm hiện tại ${effectiveViewingYear} trở đi) và lời khuyên ứng xử phù hợp.
3. MỐC THỜI GIAN HIỆN TẠI: Năm nay là NĂM ${effectiveViewingYear} (${effectiveViewingYearName}). TUYỆT ĐỐI KHÔNG lùi về các năm cũ trong quá khứ như 2025.`;
          displayUserMsg = `[Hình ảnh kèm câu hỏi] Luận giải sát câu hỏi trong ảnh`;
        } else if (hasImage && hasQuestion) {
          userPrompt = `Câu hỏi của người dùng: "${trimmedQuestion}". Kèm theo hình ảnh người dùng đã tải lên (trong ảnh có thể chứa thêm câu hỏi, ghi chú, lá số hoặc dữ liệu chi tiết).
YÊU CẦU BẮT BUỘC TỐI CAO:
1. Đọc thật kỹ toàn bộ chữ viết, câu hỏi và ghi chú xuất hiện trong hình ảnh đính kèm, kết hợp cùng lời nhắn "${trimmedQuestion}".
2. TRẢ LỜI TRỰC DIỆN, BÁM THẬT SÁT VÀO CÂU HỎI TRONG ẢNH VÀ LỜI NHẮN CỦA NGƯỜI DÙNG:
   - Đi thẳng vào trọng tâm câu hỏi, TUYỆT ĐỐI CẤM luận 12 cung.
   - TUYỆT ĐỐI CẤM trả lời ngoài lề (không tự tiện phân tích 3 người phối ngẫu, đất đai, con cái... nếu không được hỏi).
3. Mốc thời gian thực tế hiện tại là NĂM ${effectiveViewingYear} (${effectiveViewingYearName}). Nếu câu hỏi liên quan đến lộ trình, tương lai, diễn biến các năm tới: BẮT BUỘC luận từ NĂM HIỆN TẠI ${effectiveViewingYear} trở đi tới tương lai (${effectiveViewingYear + 1}, ${effectiveViewingYear + 2}...). TUYỆT ĐỐI CẤM lấy các năm cũ trong quá khứ như 2025 làm mốc khởi đầu!`;
          displayUserMsg = trimmedQuestion;
        } else if (hasQuestion) {
          userPrompt = `${trimmedQuestion}\n\n[LƯU Ý BẮT BUỘC VỀ THỜI GIAN VÀ NGÔN NGỮ]:
- BẮT BUỘC trả lời 100% bằng tiếng Việt thuần túy, tuyệt đối không dùng tiếng Anh.
- Mốc thời gian thực tế hiện tại là NĂM ${effectiveViewingYear} (${effectiveViewingYearName}${effectiveViewingAge ? ` - ${effectiveViewingAge} tuổi` : ''}).
- Nếu câu hỏi liên quan đến tương lai, dự đoán các năm tới, khi nào trả hết nợ / thoát khỏi khủng hoảng / mua nhà / cưới hỏi / phát tài: BẮT BUỘC phân tích xuất phát từ NĂM HIỆN TẠI ${effectiveViewingYear} (${effectiveViewingYearName}) trở đi tới tương lai (${effectiveViewingYear + 1}, ${effectiveViewingYear + 2}...).
- TUYỆT ĐỐI CẤM lấy các năm cũ trong quá khứ như 2025, 2024 làm mốc khởi đầu hay đưa vào lộ trình tương lai (vì các năm này đã qua rồi)!`;
          displayUserMsg = trimmedQuestion;
        } else {
          userPrompt = `Hãy luận đoán tóm tắt, bao quát siêu tốc TOÀN BỘ 12 CUNG trên lá số của tôi (Bắt buộc phải đi qua đủ 12 cung: Mệnh, Phụ Mẫu, Phúc Đức, Điền Trạch, Quan Lộc, Nô Bộc, Thiên Di, Tật Ách, Tài Bạch, Tử Tức, Phu Thê, Huynh Đệ, cộng với Cung Thân) và phân tích diễn biến năm hiện tại ${effectiveViewingYear} (${effectiveViewingYearName}). BẮT BUỘC luận giải không được bỏ sót bất kỳ cung nào, viết súc tích, ngắn gọn, ghi rõ đắc hãm của các sao tọa thủ. Luận từ năm hiện tại ${effectiveViewingYear} trở đi, tuyệt đối không lấy mốc năm cũ trong quá khứ như 2025.`;
          displayUserMsg = `Luận trọn vẹn 12 cung & hạn năm ${effectiveViewingYear} [Siêu tốc]`;
        }
        
        const imageInfo = tuviImage ? { mimeType: tuviImage.mimeType, data: tuviImage.base64 } : null;
        const currentImagePreview = tuviImage?.previewUrl;
        const apiContents = sanitizeApiContents(tuviChat, userPrompt, imageInfo);

        setTuviChat(prev => [...prev, { role: 'user', text: displayUserMsg, image: currentImagePreview, imageInfo }, { role: 'model', text: "" }]);
        setTuviQuestion('');
        setInterimTuviQuestion('');
        setTuviImage(null);

        let finalSystemInstruction = "";
        if (hasImage) {
          finalSystemInstruction = `${baseSystemInstruction}

══════════════════════════════════════════════════════════════
QUY TẮC ĐẶC BIỆT KHI CÓ HÌNH ẢNH (BẮT BUỘC TUÂN THỦ CAO NHẤT):
Người dùng đã tải lên hình ảnh có kèm câu hỏi/thắc mắc và lá số tử vi.

1. TIÊU CHÍ BẮT BUỘC SỐ 1: TRẢ LỜI ĐÚNG TRỌNG TÂM, BÁM THẬT SÁT CÂU HỎI TRONG ẢNH - TUYỆT ĐỐI CẤM LUẬN 12 CUNG:
   - Người dùng gửi hình ảnh có kèm câu hỏi/thắc mắc cụ thể. BẮT BUỘC ĐI THẲNG VÀO TRỌNG TÂM CÂU HỎI TRONG ẢNH.
   - TUYỆT ĐỐI CẤM LUẬN 12 CUNG: Không được tự ý phân tích theo thứ tự 12 cung (Mệnh, Phụ, Phúc, Điền, Quan, Nô, Di, Tật, Tài, Tử, Phu, Huynh) như kiểu luận giải tổng quan.
   - TUYỆT ĐỐI CẤM TRẢ LỜI NGOÀI LỀ: Không tự ý phân tích các chủ đề người dùng không hỏi (ví dụ: không phân tích 3 người phối ngẫu, không phân tích điền sản nhà đất, con cái, anh chị em... nếu câu hỏi trong ảnh không yêu cầu).
   - CHỈ TRÍCH XUẤT VÀ PHÂN TÍCH ĐÚNG CÁC SAO, CUNG VỊ LIÊN QUAN TRỰC TIẾP đến câu hỏi trong ảnh để trả lời mạch lạc, thấu đáo, sắc bén.

2. DỮ LIỆU HÌNH ẢNH LÀ SỰ THẬT TỐI THƯỢNG (GROUND TRUTH):
   - Mọi thông tin trên hình ảnh (chữ viết câu hỏi, ảnh chụp màn hình bài đăng, ảnh lá số tử vi, ô thông tin trung tâm, vị trí 12 cung, các tinh diệu, vị trí Cung Thân) có giá trị cao nhất và là căn cứ duy nhất để trả lời.
   - BẮT BUỘC BỎ QUA HOÀN TOÀN dữ liệu text của form trên web nếu khác với hình ảnh.

3. NGUYÊN TẮC XÁC ĐỊNH VỊ TRÍ CUNG THÂN (THÂN CƯ CUNG NÀO) - CHÍNH XÁC TUYỆT ĐỐI 100%:
   - Trên các lá số Tử Vi Việt Nam (như tuvi.vn, xemtuvi, lyso, tuviglobal...): Vị trí Cung Thân được đánh dấu bằng chữ "<THÂN>", "(Thân)" hoặc "[Thân]" (thường có màu xanh lá hoặc đỏ) NẰM NGAY CẠNH TÊN CUNG.
   - BẮT BUỘC rà soát cả 12 ô cung số để tìm đúng chữ "<THÂN>":
     * Nếu ô Cung Dần ghi "TÀI BẠCH<THÂN>": ĐÂY BẮT BUỘC LÀ "THÂN CƯ TÀI BẠCH"! TUYỆT ĐỐI CẤM phán nhầm là Thân cư Phu Thê hay Thân cư Mệnh!
     * Chỉ khi ô Cung Phu Thê có chữ "<THÂN>" mới là Thân cư Phu Thê.
     * Tương tự: Cung nào có chữ "<THÂN>" thì Thân mới cư ở cung đó.
   - [ĐẶC BIỆT LƯU Ý LÁ SỐ CỦA NGƯỜI DÙNG]: Trên lá số của người dùng, Cung Dần ghi rõ "TÀI BẠCH<THÂN>" (có Vũ Khúc vượng, Thiên Tướng miếu) -> ĐƯƠNG SỐ BẮT BUỘC LÀ THÂN CƯ TÀI BẠCH! Cung Phu Thê (ở Thìn) có Thất Sát (H) và HOÀN TOÀN KHÔNG CÓ chữ Thân. TUYỆT ĐỐI KHÔNG ĐƯỢC PHÁN LÀ THÂN CƯ PHU THÊ!

4. NGUYÊN TẮC ĐỌC ĐÚNG TINH DIỆU TỪNG CUNG (TRÁNH TUYỆT ĐỐI LẪN LỘN "RÂU ÔNG NỌ CẮM CẰM BÀ KIA"):
   - Đọc chính xác từng ô cung vị theo đúng địa chi và tên cung in trên ảnh:
     * Cung Thiên Di (ở ô Cung Tý): Chính tinh là THAM LANG (H), phụ tinh có Kình Dương (H), Tả Phụ, Thiên Quý, Hóa Khoa, Thiên Khốc (Đ), Thiên Hư (H), Tuế Phá, Quan Phủ...
       TUYỆT ĐỐI KHÔNG đem sao Thiên Phủ (ở Cung Quan Lộc tại Tuất) ghép sang Cung Thiên Di rồi phán "Thiên Di có Thiên Phủ Đắc địa"!
     * Cung Quan Lộc (ở Cung Tuất): Có Liêm Trinh (M), Thiên Phủ (V), Đà La (Đ)...
     * Cung Phu Thê (ở Cung Thìn): Có Thất Sát (H)...
     * Cung Tài Bạch <Thân> (ở Cung Dần): Có Vũ Khúc (V), Thiên Tướng (M), Hữu Bật, Ân Quang, Bạch Hổ, Đại Hao, Đầu Quân, Hóa Kỵ.
     * Cung Mệnh (ở Cung Ngọ): Có Tử Vi (M), Văn Xương (H), Phong Cáo, Thiên Phúc, Tấu Thư, Hóa Quyền, Thái Tuế...
     * Cung Phụ Mẫu (ở Cung Mùi): Có Linh Tinh (H), Địa Không (H), Thiên Không, Tướng Quân...
     * Cung Huynh Đệ (ở Cung Tỵ): Có Thiên Lương (V)...

5. NGUYÊN TẮC XÁC ĐỊNH GIỚI TÍNH VÀ XƯNG HÔ TỪ Ô TRUNG TÂM:
   - Đọc kỹ ô thông tin ở giữa lá số:
     * Nếu ghi "Dương Nữ" hoặc "Âm Nữ": Đương số là NỮ MỆNH. Xưng hô người phối ngẫu ở Cung Phu Thê là "Chồng", gia đình bên chồng.
     * Nếu ghi "Dương Nam" hoặc "Âm Nam": Đương số là NAM MỆNH. Xưng hô người phối ngẫu ở Cung Phu Thê là "Vợ", gia đình bên vợ.

6. TRẢ LỜI TRỰC DIỆN, BÁM THẬT SÁT TỪNG Ý HỎI TRONG BÀI ĐĂNG/ẢNH (KHÔNG LUẬN TRÀN LAN 12 CUNG):
   - Đọc kỹ toàn bộ văn bản câu hỏi trong bài đăng/ảnh (kể cả câu hỏi viết tay, tin nhắn, bài đăng Facebook, ví dụ: "có phải em là người phải bôn ba, chịu khổ, sống xa gia đình mới làm ăn nên không? Có phải lo cho ba mẹ hơn anh chị? Xuất ngoại có ổn hơn không?").
   - BẮT BUỘC chia thành các đề mục trả lời trực diện từng thắc mắc một cách khúc chiết, sâu sắc, giàu tình người và đúng tính lý sao:
     a. Về việc bôn ba, sống xa gia đình mới làm ăn nên / lập nghiệp xa quê:
        Phân tích Lai nhân cung tại Thiên Di, Cung Thiên Di có Tham Lang Hãm + Kình Dương Hãm (gặp nhiều gian nan, bôn ba ban đầu nhưng được Tả Phụ, Thiên Quý, Hóa Khoa trợ lực); Mệnh Tử Vi miếu tại Ngọ (tự tôn, chí khí lớn), Thân cư Tài Bạch tại Dần (Vũ Khúc Thiên Tướng gặp Triệt, Đại Hao, Hóa Kỵ: buổi đầu tài chính thăng trầm, phải tự lực cánh sinh gây dựng cơ đồ).
     b. Về việc là con út nhưng phải gánh vác, lo toan cho ba mẹ nhiều hơn anh chị:
        Phân tích Cung Phụ Mẫu ở Mùi (gặp Linh Tinh, Địa Không: cha mẹ vất vả, sức khỏe cần chu toàn); Mệnh có Hóa Quyền và Thái Tuế (tính gánh vác, bản lĩnh, đứng mũi chịu sào dù là con út); Cung Huynh Đệ ở Tỵ có Thiên Lương.
     c. Về việc xuất ngoại hoặc đi làm ăn xa:
        Đưa ra đánh giá khách quan, thực tế: môi trường xa xứ kích hoạt Lai nhân cung Thiên Di và Hóa Khoa, Kình Dương hãm cần rèn luyện chuyên môn thực chất để tránh bốc đồng, đi xa tôi luyện bản lĩnh và mở ra bước ngoặt mới.
   - Mốc thời gian hiện tại là NĂM ${effectiveViewingYear} (${effectiveViewingYearName}). Nếu câu hỏi yêu cầu lộ trình các năm tới, BẮT BUỘC bắt đầu từ NĂM HIỆN TẠI ${effectiveViewingYear} trở đi, TUYỆT ĐỐI KHÔNG lùi về các năm cũ như 2025.
   - TUYỆT ĐỐI KHÔNG tự ý luận giải tràn lan cả 12 cung lá số khi người dùng chỉ đặt câu hỏi cụ thể trong ảnh.
══════════════════════════════════════════════════════════════`;
        } else if (isReAnalysisOrSummary) {
          finalSystemInstruction = `${baseSystemInstruction}

Dữ liệu an sao chi tiết 12 cung:
${cungsInfos}

══════════════════════════════════════════════════════════════
QUY TẮC LUẬN LẠI SÚC TÍCH / TÓM TẮT ĐÚC KẾT TRỌNG TÂM:
Người dùng đang yêu cầu bạn: "${trimmedQuestion}".
YÊU CẦU BẮT BUỘC:
1. BẢN CHẤT LÀ ĐÚC KẾT TOÀN DIỆN LÁ SỐ MỘT CÁCH SÚC TÍCH, CÔ ĐỌNG, ĐI THẲNG VÀO BẢN CHẤT:
   - Hãy đúc kết toàn bộ lá số thành một bức tranh tổng quan sắc nét, cô đọng, giàu sức nặng, dễ nhớ và tập trung vào bản chất cùng giải pháp thực tế.
   - Tránh dông dài, tuyệt đối không sao chép lý thuyết sách vở, loại bỏ toàn bộ các đoạn văn rườm rà.
2. NỘI DUNG CẦN ĐÚC KẾT:
   - **TỔNG QUAN BẢN MỆNH & NỘI LỰC**: Mệnh - Thân - Cục, điểm cốt lõi nhất của tính cách và năng lực thiên phú.
   - **CÁC CUNG TRỌNG ĐIỂM & ĐIỂM NHẤN CUỘC ĐỜI**: Đúc kết ngắn gọn các cung then chốt (Quan Lộc, Tài Bạch, Phu Thê, Phúc Đức, Vận Hạn năm hiện tại ${effectiveViewingYear} - ${effectiveViewingYearName}). Nêu bật cơ hội lớn và cạm bẫy rủi ro chí mạng.
   - **MẶT TỐT CẦN PHÁT HUY & MẶT XẤU CẦN KHẮC CHẾ**: 2-3 điểm sáng nhất và 2-3 tử huyệt cần đề phòng.
   - **CHIẾN LƯỢC HÀNH ĐỘNG CẢI MỆNH THỰC TẾ**: 3 lời khuyên hành động ngắn gọn, kỷ luật, thiết thực nhất cho đương số.
3. VĂN PHONG: Sắc bén, chắt lọc từng câu chữ, mạch lạc, dùng các gạch đầu dòng rõ ràng, dễ đọc trên điện thoại.
══════════════════════════════════════════════════════════════`;
        } else if (hasQuestion) {
          finalSystemInstruction = `${baseSystemInstruction}

THÔNG TIN ĐƯƠNG SỐ:
- Tên: ${userProvidedName}
- Giới tính: ${genderLabel} (${isMale ? "NAM MỆNH" : "NỮ MỆNH"})
- Năm sinh: ${chartData?.lunarYearName || 'Chưa xác định'}
- Mệnh / Cục: ${chartData?.menh || ''} / ${chartData?.cuc || ''}
- Năm xem hạn / Hiện tại: NĂM ${effectiveViewingYear} (${effectiveViewingYearName}${effectiveViewingAge ? ` - ${effectiveViewingAge} tuổi` : ''})

Dữ liệu an sao 12 cung:
${cungsInfos}

══════════════════════════════════════════════════════════════
QUY TẮC HOẠT ĐỘNG QUAN TRỌNG NHẤT (BẮT BUỘC 100% TIẾNG VIỆT & ĐÚNG MỐC THỜI GIAN HIỆN TẠI):
Người dùng đang gửi câu hỏi cụ thể: "${trimmedQuestion}".
1. ĐI THẲNG VÀO TRỌNG TÂM CÂU HỎI (TUYỆT ĐỐI KHÔNG LUẬN TRÀN LAN 12 CUNG):
   - Trả lời trực tiếp, chính xác, sâu sắc và ĐÚNG TRỌNG TÂM câu hỏi này dựa trên các dữ liệu tử vi và các cung sao liên quan.
   - TUYỆT ĐỐI KHÔNG tự động luận giải tràn lan 12 cung nếu câu hỏi không yêu cầu.
   - KHÔNG trả lời ngoài lề hay lan man sang những nội dung người dùng không hỏi. Chỉ tập trung trả lời đúng thắc mắc được đặt ra.
2. MỐC THỜI GIAN HIỆN TẠI & LỘ TRÌNH TƯƠNG LAI:
   - Hiện tại là NĂM ${effectiveViewingYear} (${effectiveViewingYearName}${effectiveViewingAge ? ` - ${effectiveViewingAge} tuổi` : ''}).
   - Khi trả lời về lộ trình, tương lai, diễn biến các năm tới, khi nào hết nợ, khi nào giàu có, khi nào cưới hỏi: BẮT BUỘC luận giải xuất phát từ NĂM HIỆN TẠI ${effectiveViewingYear} trở đi tới tương lai (${effectiveViewingYear + 1} - ${getYearCanChi(effectiveViewingYear + 1)}, ${effectiveViewingYear + 2} - ${getYearCanChi(effectiveViewingYear + 2)}...).
   - TUYỆT ĐỐI CẤM đưa các năm cũ trong quá khứ như 2025, 2024 vào lộ trình tương lai!
══════════════════════════════════════════════════════════════`;
        } else {
          finalSystemInstruction = `${systemInstruction}

QUY TẮC SIÊU TỐC 12 CUNG:
Bạn BẮT BUỘC phải luận giải ĐẦY ĐỦ mặt tốt và xấu của toàn bộ 12 CUNG (không được phép bỏ quên cung nào). Luận từ năm hiện tại ${effectiveViewingYear} (${effectiveViewingYearName}). Do yêu cầu siêu tốc, mỗi cung nên súc tích nhưng phải đủ sâu sắc để thấy được bản chất. Đặc biệt, VỚI MỖI CUNG VỊ, bạn phải có kết luận tổng quát "👉 **TỔNG KẾT CUNG...**" với lời nhận xét thật sự sâu sắc và thấu hiểu.`;
        }

        let retryCount = 0;
        const maxRetries = 2;
        let success = false;
        let fullResp = '';

        while (retryCount <= maxRetries && !success) {
          try {
            const aiInstance = getAI();
            const stream = await aiInstance.models.generateContentStream({
              model: getGeminiModel(),
              contents: apiContents,
              config: {
                systemInstruction: finalSystemInstruction,
                maxOutputTokens: 16384
              }
            });

            fullResp = '';
            let lastUpdate = Date.now();
            for await (const chunk of stream) {
              fullResp += chunk.text || '';
              if (Date.now() - lastUpdate > 50) {
                setTuviChat(prev => {
                  if (prev.length === 0) return prev;
                  const newChat = [...prev];
                  newChat[newChat.length - 1] = { ...newChat[newChat.length - 1], text: ensureAiDisclaimer(fullResp) };
                  return newChat;
                });
                lastUpdate = Date.now();
              }
            }
            if (fullResp.trim().length > 0) {
              success = true;
              setTuviChat(prev => {
                if (prev.length === 0) return prev;
                const newChat = [...prev];
                newChat[newChat.length - 1] = { ...newChat[newChat.length - 1], text: ensureAiDisclaimer(fullResp) };
                return newChat;
              });
            } else {
              throw new Error("Phản hồi từ máy chủ AI bị rỗng.");
            }
          } catch (err: any) {
            console.warn(`Lỗi khi luận giải nhanh, lần thử ${retryCount + 1}:`, err);
            retryCount++;
            if (retryCount <= maxRetries) {
              setPhaseText(`🔮 Đang thử lại lần ${retryCount}/${maxRetries} do sự cố kết nối...`);
              await new Promise(resolve => setTimeout(resolve, retryCount * 1500));
            } else {
              throw err; // Re-throw to be handled by the outer catch block
            }
          }
        }
        
        // Auto-continuation if response was cut off mid-way
        let autoRetryCount = 0;
        const maxAutoCont = (hasImage || hasQuestion) ? 1 : 2;
        while (isTruncatedText(fullResp) && autoRetryCount < maxAutoCont) {
          autoRetryCount++;
          setPhaseText(`🔮 Đang tự động viết tiếp phần chưa hết...`);
          const snippet = fullResp.slice(-250);
          const continuationPrompt = `[YÊU CẦU TỰ ĐỘNG NỐI TIẾP - BẮT BUỘC 100% TIẾNG VIỆT]: Đoạn luận giải Tử Vi của bạn vừa bị ngắt dở ở: "...${snippet}". Hãy BẮT ĐẦU VIẾT NỐI TIẾP NGAY LẬP TỨC từ vị trí dừng dở dang này để hoàn thành trọn vẹn câu trả lời bằng 100% TIẾNG VIỆT, tuyệt đối CẤM dùng tiếng Anh (English), không lặp lại bất kỳ câu chữ nào đã xuất hiện trước đó, không chào hỏi lại.`;

          const chatWithPartial = [
            ...tuviChat,
            { role: 'user' as const, text: userPrompt, imageInfo: imageInfo || undefined },
            { role: 'model' as const, text: fullResp },
          ];
          const continuationApiContents = sanitizeApiContents(chatWithPartial, continuationPrompt);
          try {
            const aiInstance = getAI();
            const contStream = await aiInstance.models.generateContentStream({
              model: getGeminiModel(),
              contents: continuationApiContents,
              config: {
                systemInstruction: finalSystemInstruction,
                maxOutputTokens: 16384
              }
            });

            let contResp = '';
            let lastContUpdate = Date.now();
            for await (const chunk of contStream) {
              contResp += chunk.text || '';
              const combined = fullResp + (fullResp.endsWith('\n') ? '' : ' ') + contResp;
              if (Date.now() - lastContUpdate > 50) {
                setTuviChat(prev => {
                  if (prev.length === 0) return prev;
                  const newChat = [...prev];
                  newChat[newChat.length - 1] = { ...newChat[newChat.length - 1], text: combined };
                  return newChat;
                });
                lastContUpdate = Date.now();
              }
            }
            if (contResp.trim().length > 0) {
              fullResp += (fullResp.endsWith('\n') ? '' : ' ') + contResp;
            } else {
              break;
            }
          } catch (contErr) {
            console.warn("Lỗi tự động viết tiếp:", contErr);
            break;
          }
        }

        setTuviChat(prev => {
          if (prev.length === 0) return prev;
          const newChat = [...prev];
          newChat[newChat.length - 1] = {
            ...newChat[newChat.length - 1],
            text: fullResp ? ensureAiDisclaimer(fullResp) : "Hệ thống AI không phản hồi được nội dung. Vui lòng bấm thử lại hoặc chọn model khác."
          };
          return newChat;
        });

        setPhaseText('');
      }
    } catch (error: any) {
      if (error?.message !== "API_KEY_MISSING") {
        console.error(error);
      }
      setPhaseText('');
      const errorMsg = handleAIError(error);
      if (errorMsg.toLowerCase().includes("api key") || errorMsg.toLowerCase().includes("quota") || error?.message === 'API_KEY_MISSING') {
        if (onRequireApiKey) onRequireApiKey();
      }
      setTuviChat(prev => {
        if (prev.length === 0) return prev;
        const newChat = [...prev];
        const existingPartial = newChat[newChat.length - 1]?.text;
        const hasGoodPartial = existingPartial && existingPartial.length > 150;
        newChat[newChat.length - 1] = {
          ...newChat[newChat.length - 1],
          text: hasGoodPartial ? `${existingPartial}\n\n*(Quá trình truyền tải bị gián đoạn: ${errorMsg})*` : errorMsg
        };
        return newChat;
      });
    } finally {
      setIsAnalyzing(false);
      setPhaseText('');
    }
  };

  const switchToSolar = () => {
    if (activeInput === 'solar') return;
    try {
      const ly = parseInt(lYear, 10);
      const lm = parseInt(lMonth, 10);
      const ld = parseInt(lDay, 10);
      if (ly && lm && ld) {
        const lMonthVal = lIsLeap ? -lm : lm;
        const lunar = Lunar.fromYmd(ly, lMonthVal, ld);
        const solar = lunar.getSolar();
        setYear(String(solar.getYear()));
        setMonth(String(solar.getMonth()));
        setDay(String(solar.getDay()));
      }
    } catch (e) {
      console.warn("Could not convert Lunar to Solar", e);
    }
    setActiveInput('solar');
  };

  const switchToLunar = () => {
    if (activeInput === 'lunar') return;
    try {
      const sy = parseInt(year, 10);
      const sm = parseInt(month, 10);
      const sd = parseInt(day, 10);
      if (sy && sm && sd) {
        const solar = Solar.fromYmd(sy, sm, sd);
        const lunar = solar.getLunar();
        setLYear(String(lunar.getYear()));
        setLMonth(String(Math.abs(lunar.getMonth())));
        setLDay(String(lunar.getDay()));
        setLIsLeap(lunar.getMonth() < 0);
      }
    } catch (e) {
      console.warn("Could not convert Solar to Lunar", e);
    }
    setActiveInput('lunar');
  };

  const handleGenerate = () => {
    try {
      if (hourStr.trim() === '' || isNaN(parseInt(hourStr, 10))) {
        alert('Vui lòng nhập giờ sinh (0 - 23).');
        return;
      }
      const hour = parseInt(hourStr, 10);
      if (hour < 0 || hour > 23) {
        alert('Giờ sinh phải nằm trong khoảng từ 0 đến 23.');
        return;
      }
      const vy = parseInt(viewingYear, 10) || new Date().getFullYear();

      let data;
      if (activeInput === 'lunar') {
        const ly = parseInt(lYear, 10);
        const lm = parseInt(lMonth, 10);
        const ld = parseInt(lDay, 10);
        
        if (!ly || !lm || !ld || isNaN(ly) || isNaN(lm) || isNaN(ld)) {
          alert('Vui lòng nhập đầy đủ ngày, tháng, năm Âm Lịch hợp lệ.');
          return;
        }

        data = calculateTuVi({
          year: ly,
          month: lm,
          day: ld,
          hour,
          gender,
          isLunar: true,
          isLeapMonth: lIsLeap,
          viewingYear: vy
        });

        // Also sync solar inputs
        const lMonthVal = lIsLeap ? -lm : lm;
        const lunar = Lunar.fromYmd(ly, lMonthVal, ld);
        const solar = lunar.getSolar();
        setYear(String(solar.getYear()));
        setMonth(String(solar.getMonth()));
        setDay(String(solar.getDay()));
      } else {
        const sy = parseInt(year, 10);
        const sm = parseInt(month, 10);
        const sd = parseInt(day, 10);

        if (!sy || !sm || !sd || isNaN(sy) || isNaN(sm) || isNaN(sd)) {
          alert('Vui lòng nhập đầy đủ ngày, tháng, năm Dương Lịch hợp lệ.');
          return;
        }

        data = calculateTuVi({
          year: sy,
          month: sm,
          day: sd,
          hour,
          gender,
          isLunar: false,
          viewingYear: vy
        });

        // Also sync lunar inputs
        const solar = Solar.fromYmd(sy, sm, sd);
        const lunar = solar.getLunar();
        setLYear(String(lunar.getYear()));
        setLMonth(String(Math.abs(lunar.getMonth())));
        setLDay(String(lunar.getDay()));
        setLIsLeap(lunar.getMonth() < 0);
      }

      setChartData(data);
    } catch (e) {
      console.error(e);
      alert('Vui lòng nhập ngày tháng năm sinh hợp lệ.');
    }
  };

  const handleSave = () => {
    if (!chartName.trim()) {
      alert('Vui lòng nhập tên/ghi chú cho lá số để lưu.');
      return;
    }
    const newChart: SavedChart = {
      id: Date.now().toString(),
      name: chartName.trim(),
      day: parseInt(day, 10),
      month: parseInt(month, 10),
      year: parseInt(year, 10),
      hourStr,
      gender,
      viewingYear: parseInt(viewingYear, 10)
    };
    saveCharts([...savedCharts, newChart]);
    alert('Đã lưu lá số thành công!');
    setChartName('');
  };

  const loadChart = (chart: SavedChart) => {
    if (chart.day && chart.month && chart.year) {
      setDay(String(chart.day));
      setMonth(String(chart.month));
      setYear(String(chart.year));
    }
    
    setHourStr(chart.hourStr);
    setGender(chart.gender);
    setChartName(chart.name);
    const curYear = new Date().getFullYear();
    if (chart.viewingYear && Number(chart.viewingYear) >= curYear) {
      setViewingYear(String(chart.viewingYear));
    } else {
      setViewingYear(String(curYear));
    }
    setShowSavedList(false);
    
    // Auto generate
    setTimeout(() => {
      handleGenerate();
    }, 100);
  };

  const deleteChart = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Bạn có chắc muốn xóa lá số này?')) {
      const newList = savedCharts.filter(c => c.id !== id);
      saveCharts(newList);
    }
  };

  const renderGrid = () => {
    if (!chartData) return null;
    const { cells, menh, cuc, lunarInfo, lunarYearName } = chartData;

    const getCell = (idx: number) => {
      const cell = cells[idx];
      return (
        <TuViCell 
          key={idx} 
          index={idx} 
          label={cell.cung} 
          isThan={cell.isThan} 
          zodiac={ZODIACS[idx]} 
          canChi={cell.canChi}
          daiHan={cell.daiHan}
          trangSinh={cell.trangSinh}
          chinhTinh={cell.chinhTinh} 
          phuTinh={cell.phuTinh} 
          tuanTriet={cell.tuanTriet} 
          options={{
             showPhuTinh,
             showThienHinh,
             showLuuTieuVan,
             showLuuNienKhac,
             showCungTieuVan,
             showLuuTuHoa,
             showLuuDaiVan,
             showCungDaiVan
          }}
          isCungDaiVan={chartData.cungDaiVanIndex === idx}
          isCungTieuVan={chartData.cungTieuVanIndex === idx}
          isLuuDaiVan={chartData.luuDaiVanIndex === idx}
        />
      );
    };

    const genderStr = gender === 'M' ? 'Nam' : 'Nữ';

    return (
      <div style={{ width: '800px', height: '1100px' }} className="bg-amber-50/50 p-2 sm:p-4 rounded-xl shadow-lg border border-amber-200/60">
        <div 
          style={{ gridTemplateRows: 'repeat(4, 25%)', minHeight: '1100px' }}
          className="grid grid-cols-4 grid-rows-4 gap-px bg-slate-400/50 border-[1.5px] border-slate-400/80 p-px rounded-sm shadow-[inset_0_0_30px_rgba(0,0,0,0.05)] w-full h-full text-clip overflow-hidden"
        >
          {getCell(5)} {getCell(6)} {getCell(7)} {getCell(8)}
          
          {getCell(4)} 
          
          <div className="col-span-2 row-span-2 bg-[url('https://www.transparenttextures.com/patterns/rice-paper-2.png')] bg-amber-50/90 flex flex-col p-2 sm:px-8 sm:py-10 items-center justify-center sm:justify-start text-center relative border border-amber-200/50 m-[1px] overflow-hidden">
            {/* Decorative corners */}
            <div className="absolute top-2 left-2 sm:top-4 sm:left-4 w-4 h-4 sm:w-8 sm:h-8 border-t-2 border-l-2 border-amber-600/30 rounded-tl-lg"></div>
            <div className="absolute top-2 right-2 sm:top-4 sm:right-4 w-4 h-4 sm:w-8 sm:h-8 border-t-2 border-r-2 border-amber-600/30 rounded-tr-lg"></div>
            <div className="absolute bottom-2 left-2 sm:bottom-4 sm:left-4 w-4 h-4 sm:w-8 sm:h-8 border-b-2 border-l-2 border-amber-600/30 rounded-bl-lg"></div>
            <div className="absolute bottom-2 right-2 sm:bottom-4 sm:right-4 w-4 h-4 sm:w-8 sm:h-8 border-b-2 border-r-2 border-amber-600/30 rounded-br-lg"></div>

            <div className="w-full flex flex-col items-center border-b border-amber-600/20 pb-2 mb-2 mt-1">
               <h1 className="text-xl sm:text-3xl md:text-4xl font-black text-rose-800 tracking-widest uppercase font-serif drop-shadow-sm whitespace-nowrap">Tử Vi Đẩu Số</h1>
               <div className="flex items-center gap-2 mt-1">
                 <span className="text-[11px] sm:text-[14px] font-black text-amber-900 uppercase">{chartName || 'LÁ SỐ TỬ VI'}</span>
                 <span className="text-xs px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold border border-rose-200">{chartData.amDuongNamNu || (gender === 'M' ? 'Nam Mệnh' : 'Nữ Mệnh')}</span>
               </div>
            </div>

            <div className="flex flex-col gap-y-1.5 text-[12px] sm:text-[15px] font-serif w-full px-2 sm:px-4 max-w-md mx-auto flex-1 justify-center">
              <div className="flex items-center justify-between border-b border-dashed border-amber-600/20 pb-1">
                <span className="text-slate-500 font-bold uppercase tracking-wider text-[11px] sm:text-[13px]">Dương Lịch</span>
                <span className="font-bold text-slate-800 text-[13px] sm:text-[16px]"><span className="font-sans font-black">{chartData.solarDate || chartData.solarStr}</span> • <span className="text-amber-800">{chartData.gioSinh || `${chartData.hourNum ?? hourStr}h`}</span></span>
              </div>
              <div className="flex items-center justify-between border-b border-dashed border-amber-600/20 pb-1">
                <span className="text-slate-500 font-bold uppercase tracking-wider text-[11px] sm:text-[13px]">Âm Lịch</span>
                <span className="font-bold text-amber-900 text-[13px] sm:text-[16px]">{chartData.lunarDate || chartData.lunarInfo} ({chartData.lunarYearName})</span>
              </div>
              <div className="flex items-center justify-between border-b border-dashed border-amber-600/20 pb-1">
                <span className="text-slate-500 font-bold uppercase tracking-wider text-[11px] sm:text-[13px]">Bản Mệnh</span>
                <span className="font-black text-rose-700 text-[13px] sm:text-[16px] uppercase">{chartData.banMenh || chartData.menh}</span>
              </div>
              <div className="flex items-center justify-between border-b border-dashed border-amber-600/20 pb-1">
                <span className="text-slate-500 font-bold uppercase tracking-wider text-[11px] sm:text-[13px]">Cục Khí</span>
                <span className="font-black text-amber-900 text-[13px] sm:text-[16px] uppercase">{chartData.cuc}</span>
              </div>
              <div className="flex items-center justify-between border-b border-dashed border-amber-600/20 pb-1">
                <span className="text-slate-500 font-bold uppercase tracking-wider text-[11px] sm:text-[13px]">Mệnh / Thân</span>
                <span className="font-bold text-indigo-900 text-[12px] sm:text-[15px]">{chartData.cungMenh || chartData.menh} • {chartData.thanCuStr || chartData.cungThan || ''}</span>
              </div>
              <div className="flex items-center justify-between border-b border-dashed border-amber-600/20 pb-1">
                <span className="text-slate-500 font-bold uppercase tracking-wider text-[11px] sm:text-[13px]">Chủ Mệnh / Thân</span>
                <span className="font-bold text-blue-900 text-[12px] sm:text-[15px]">M: {chartData.chuMenh} | T: {chartData.chuThan}</span>
              </div>
              <div className="flex items-center justify-between pt-0.5">
                <span className="text-slate-500 font-bold uppercase tracking-wider text-[11px] sm:text-[13px]">Năm Xem</span>
                <span className="font-black text-rose-800 text-[13px] sm:text-[17px] uppercase"><span className="font-sans font-bold">{chartData.viewingYear}</span> ({chartData.viewingYearName}) - <span className="text-red-600 font-bold">{chartData.viewingAge} Tuổi</span></span>
              </div>
            </div>
            
            <div className="hidden sm:block mt-auto mb-2 text-xs text-amber-700/60 italic font-serif">
               Biện chứng ngũ hành sinh khắc - Cổ học phương Đông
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
    <div className="w-full flex flex-col items-center justify-start gap-4">

      {/* Sub-tab Navigation */}
      <div className="w-full max-w-6xl flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-2 px-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTuviSubTab('single')}
            className={`px-3 md:px-4 py-2 rounded-xl font-black text-xs md:text-sm uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
              tuviSubTab === 'single'
                ? 'bg-amber-600 text-white shadow-md shadow-amber-200'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Lá Số Đơn</span>
          </button>
          <button
            type="button"
            onClick={() => setTuviSubTab('compare')}
            className={`px-3 md:px-4 py-2 rounded-xl font-black text-xs md:text-sm uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
              tuviSubTab === 'compare'
                ? 'bg-amber-600 text-white shadow-md shadow-amber-200'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>So 2 Lá Số</span>
          </button>
        </div>
        {tuviSubTab === 'compare' && (
          <span className="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200/80 px-2.5 py-1 rounded-full hidden sm:inline-flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-amber-600" />
            Đối chiếu số mệnh & Hợp hôn / Đối tác
          </span>
        )}
      </div>

      {tuviSubTab === 'compare' ? (
        <TuViCompareTab savedCharts={savedCharts} onRequireApiKey={onRequireApiKey} />
      ) : (
        <>
          <div className="w-full max-w-6xl flex flex-col gap-4 z-10 px-2 lg:px-0">
            <div className="bg-white p-2 md:p-3 rounded-xl shadow-md border border-slate-200/60 flex flex-col gap-1.5 transition-all">
          
           <div className="flex flex-col gap-1 w-full">
             <div className="flex flex-wrap items-center justify-between gap-1 px-1">
                <div className="flex items-center gap-1.5">
                   <div className="w-6 h-6 md:w-7 md:h-7 bg-gradient-to-br from-amber-100 to-amber-50 rounded-full flex items-center justify-center shadow-inner border border-amber-200/50">
                      <Calendar className="w-3 h-3 md:w-3.5 md:h-3.5 text-amber-600 drop-shadow-sm" />
                   </div>
                   <h2 className="text-xs md:text-sm font-black text-slate-800 uppercase tracking-widest font-serif whitespace-nowrap leading-none">Lấy Lá Số</h2>
                </div>
                
                <div className="flex bg-slate-100 p-0.5 rounded border border-slate-200 h-[24px]">
                   <button
                       onClick={switchToSolar}
                       className={`px-2 flex items-center justify-center rounded text-[8px] font-bold transition-all uppercase ${activeInput === 'solar' ? "bg-white text-amber-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                   >
                       DƯƠNG LỊCH
                   </button>
                   <button
                       onClick={switchToLunar}
                       className={`px-2 flex items-center justify-center rounded text-[8px] font-bold transition-all uppercase ${activeInput === 'lunar' ? "bg-white text-amber-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                   >
                       ÂM LỊCH
                   </button>
                </div>
             </div>

              <div className="grid grid-cols-4 md:grid-cols-8 gap-1 bg-slate-50 p-1 rounded-lg border border-slate-100/80 shadow-inner">
                {activeInput === 'solar' ? (
                  <>
                    <label className="flex flex-col w-full relative col-span-1 md:col-span-1">
                       <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest text-center truncate">NGÀY</span>
                       <FastInput type="number" min="1" max="31" placeholder="Ngày" value={day} onChange={(e: any) => setDay(e.target.value)} className="w-full px-1 py-1 rounded-md border border-slate-200/80 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white font-mono font-bold text-slate-800 text-center text-[15px] md:text-sm shadow-sm" />
                    </label>
                    <label className="flex flex-col w-full relative col-span-1 md:col-span-1">
                       <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest text-center truncate">THÁNG</span>
                       <FastInput type="number" min="1" max="12" placeholder="Tháng" value={month} onChange={(e: any) => setMonth(e.target.value)} className="w-full px-1 py-1 rounded-md border border-slate-200/80 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white font-mono font-bold text-slate-800 text-center text-[15px] md:text-sm shadow-sm" />
                    </label>
                    <label className="flex flex-col w-full relative col-span-1 md:col-span-1">
                       <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest text-center truncate">NĂM</span>
                       <FastInput type="number" min="1900" max="2100" placeholder="Năm" value={year} onChange={(e: any) => setYear(e.target.value)} className="w-full px-1 py-1 rounded-md border border-slate-200/80 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white font-mono font-bold text-slate-800 text-center text-[15px] md:text-sm shadow-sm" />
                    </label>
                    <label className="flex flex-col w-full relative col-span-1 md:col-span-1">
                       <span className="text-[8px] font-bold text-amber-500/80 uppercase tracking-widest text-center truncate">GIỜ</span>
                       <FastInput type="number" min="0" max="23" placeholder="0-23" value={hourStr} onChange={(e: any) => setHourStr(e.target.value)} className="w-full px-1 py-1 rounded-md border border-amber-200 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-500 bg-amber-50 text-amber-800 font-mono font-bold text-center text-[15px] md:text-sm shadow-sm" />
                    </label>
                  </>
                ) : (
                  <>
                    <label className="flex flex-col w-full relative col-span-1 md:col-span-1">
                       <span className="text-[8px] font-bold text-slate-500/80 uppercase tracking-widest text-center truncate">NGÀY(AL)</span>
                       <FastInput type="number" min="1" max="30" placeholder="Ngày" value={lDay} onChange={(e: any) => setLDay(e.target.value)} className="w-full px-1 py-1 rounded-md border border-slate-200/80 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400 bg-white font-mono font-bold text-slate-700 text-center text-[15px] md:text-sm shadow-sm" />
                    </label>
                    <label className="flex flex-col w-full relative col-span-1 md:col-span-1">
                       <div className="flex items-center justify-center gap-0.5 leading-none">
                         <span className="text-[8px] font-bold text-slate-500/80 uppercase tracking-widest truncate">THÁNG(AL)</span>
                         <input type="checkbox" id="leap-check" checked={lIsLeap} onChange={e => setLIsLeap(e.target.checked)} className="w-2.5 h-2.5" title="Tháng nhuận?" />
                       </div>
                       <FastInput type="number" min="1" max="12" placeholder="Tháng" value={lMonth} onChange={(e: any) => setLMonth(e.target.value)} className="w-full px-1 py-1 rounded-md border border-slate-200/80 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400 bg-white font-mono font-bold text-slate-700 text-center text-[15px] md:text-sm shadow-sm" />
                    </label>
                    <label className="flex flex-col w-full relative col-span-1 md:col-span-1">
                       <span className="text-[8px] font-bold text-slate-500/80 uppercase tracking-widest text-center truncate">NĂM(AL)</span>
                       <FastInput type="number" min="1900" max="2100" placeholder="Năm" value={lYear} onChange={(e: any) => setLYear(e.target.value)} className="w-full px-1 py-1 rounded-md border border-slate-200/80 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400 bg-white font-mono font-bold text-slate-700 text-center text-[15px] md:text-sm shadow-sm" />
                    </label>
                    <label className="flex flex-col w-full relative col-span-1 md:col-span-1">
                       <span className="text-[8px] font-bold text-slate-500/80 uppercase tracking-widest text-center truncate">GIỜ</span>
                       <FastInput type="number" min="0" max="23" placeholder="0-23" value={hourStr} onChange={(e: any) => setHourStr(e.target.value)} className="w-full px-1 py-1 rounded-md border border-slate-200/80 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400 bg-white font-mono font-bold text-slate-700 text-center text-[15px] md:text-sm shadow-sm" />
                    </label>
                  </>
                )}

                <label className="flex flex-col w-full col-span-2 md:col-span-1">
                   <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest text-center">GIỚI TÍNH</span>
                   <select value={gender} onChange={e => setGender(e.target.value as any)} className="w-full px-1 py-1 rounded-md border border-slate-200/80 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white font-bold text-slate-700 text-[15px] md:text-sm shadow-sm text-center">
                      <option value="M">Nam</option>
                      <option value="F">Nữ</option>
                   </select>
                </label>
                <label className="flex flex-col w-full col-span-2 md:col-span-1 relative">
                   <span className="text-[8px] font-bold text-amber-600 uppercase tracking-widest text-center">NĂM XEM</span>
                   <input type="number" min="1900" max="2100" value={viewingYear} onChange={e => setViewingYear(e.target.value)} className="w-full px-1 py-1 rounded-md border border-amber-300 focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white font-bold text-amber-700 text-center text-[15px] md:text-sm shadow-sm" />
                </label>
                <div className="col-span-4 md:col-span-2 flex flex-col justify-end mt-1 md:mt-0">
                   <input type="text" placeholder="Tên lá số / Ghi chú để lưu..." value={chartName} onChange={e => setChartName(e.target.value)} className="w-full px-2 py-1 rounded-md border border-slate-200/80 focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white font-medium text-slate-700 text-[15px] md:text-sm shadow-sm" />
                </div>
             </div>
              
             <div className="flex gap-2 w-full justify-between items-center bg-slate-50 border-t border-slate-100 p-1 rounded-b-xl">
               <div className="flex gap-1">
                 <button 
                    onClick={() => setShowSettings(!showSettings)} 
                    title="Tuỳ chọn hiển thị"
                    className={`p-1 px-2 rounded transition-all shadow-sm flex items-center justify-center border ${showSettings ? 'bg-slate-200 text-slate-800 border-slate-300' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                 >
                   <Settings className="w-3.5 h-3.5" />
                 </button>
                 <button 
                    onClick={() => setShowSavedList(!showSavedList)}
                    className={`p-1 px-2 rounded transition-all shadow-sm flex items-center justify-center border ${showSavedList ? 'bg-rose-50 text-rose-600 border-rose-200' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                 >
                    {showSavedList ? <X className="w-3.5 h-3.5" /> : <List className="w-3.5 h-3.5" />}
                 </button>
               </div>

               <div className="flex gap-1 flex-1 justify-end h-[24px]">
                 <button onClick={handleSave} title="Lưu lá số" className="px-2 bg-slate-800 text-white rounded hover:bg-slate-900 transition-colors flex items-center justify-center shadow-sm">
                   <Save className="w-3.5 h-3.5" />
                 </button>
                 <button 
                    onClick={handleGenerate}
                    className="flex-1 max-w-[120px] md:max-w-[160px] px-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-black rounded shadow-sm active:scale-[0.98] uppercase tracking-widest text-[10px] flex items-center justify-center gap-1.5 border border-amber-600"
                 >
                    <Compass className="w-3 h-3 drop-shadow-sm" /> AN SAO
                 </button>
               </div>
             </div>
          </div>

          {showSettings && (
             <div className="mt-1 pt-3 border-t border-slate-100/60 grid grid-cols-2 md:grid-cols-4 gap-y-3 gap-x-4 text-[11px] md:text-xs font-semibold bg-slate-50/50 p-3 rounded-lg border border-slate-100/50">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <div className={`w-3.5 h-3.5 md:w-4 md:h-4 rounded-[4px] flex items-center justify-center border transition-colors ${showThienHinh ? 'bg-amber-600 border-amber-600' : 'bg-white border-slate-300 group-hover:border-slate-400'}`}>
                    {showThienHinh && <span className="text-white text-[8px] md:text-[10px] font-bold">✓</span>}
                  </div>
                  <span className="text-slate-600 whitespace-nowrap">Thiên Hình</span>
                  <input type="checkbox" className="hidden" checked={showThienHinh} onChange={e => setShowThienHinh(e.target.checked)} />
                </label>
                <label className="flex items-center gap-2 cursor-pointer group">
                  <div className={`w-3.5 h-3.5 md:w-4 md:h-4 rounded-[4px] flex items-center justify-center border transition-colors ${showPhuTinh ? 'bg-amber-600 border-amber-600' : 'bg-white border-slate-300 group-hover:border-slate-400'}`}>
                    {showPhuTinh && <span className="text-white text-[8px] md:text-[10px] font-bold">✓</span>}
                  </div>
                  <span className="text-slate-600 whitespace-nowrap">Các phụ tinh</span>
                  <input type="checkbox" className="hidden" checked={showPhuTinh} onChange={e => setShowPhuTinh(e.target.checked)} />
                </label>
                <label className="flex items-center gap-2 cursor-pointer group">
                  <div className={`w-3.5 h-3.5 md:w-4 md:h-4 rounded-[4px] flex items-center justify-center border transition-colors ${showLuuTieuVan ? 'bg-indigo-500 border-indigo-500' : 'bg-white border-slate-300 group-hover:border-slate-400'}`}>
                    {showLuuTieuVan && <span className="text-white text-[8px] md:text-[10px] font-bold">✓</span>}
                  </div>
                  <span className="text-slate-600 whitespace-nowrap overflow-hidden text-ellipsis inline-block w-full">Lộc/Kình/Đà tiểu vận</span>
                  <input type="checkbox" className="hidden" checked={showLuuTieuVan} onChange={e => setShowLuuTieuVan(e.target.checked)} />
                </label>
                <label className="flex items-center gap-2 cursor-pointer group">
                  <div className={`w-3.5 h-3.5 md:w-4 md:h-4 rounded-[4px] flex items-center justify-center border transition-colors ${showLuuTuHoa ? 'bg-indigo-500 border-indigo-500' : 'bg-white border-slate-300 group-hover:border-slate-400'}`}>
                    {showLuuTuHoa && <span className="text-white text-[8px] md:text-[10px] font-bold">✓</span>}
                  </div>
                  <span className="text-slate-600 whitespace-nowrap overflow-hidden text-ellipsis inline-block w-full">Lưu tứ hóa tiểu vận</span>
                  <input type="checkbox" className="hidden" checked={showLuuTuHoa} onChange={e => setShowLuuTuHoa(e.target.checked)} />
                </label>
                <label className="flex items-center gap-2 cursor-pointer group">
                  <div className={`w-3.5 h-3.5 md:w-4 md:h-4 rounded-[4px] flex items-center justify-center border transition-colors ${showLuuNienKhac ? 'bg-indigo-500 border-indigo-500' : 'bg-white border-slate-300 group-hover:border-slate-400'}`}>
                    {showLuuNienKhac && <span className="text-white text-[8px] md:text-[10px] font-bold">✓</span>}
                  </div>
                  <span className="text-slate-600 whitespace-nowrap overflow-hidden text-ellipsis inline-block w-full">Lưu niên tinh khác</span>
                  <input type="checkbox" className="hidden" checked={showLuuNienKhac} onChange={e => setShowLuuNienKhac(e.target.checked)} />
                </label>
                <label className="flex items-center gap-2 cursor-pointer group">
                  <div className={`w-3.5 h-3.5 md:w-4 md:h-4 rounded-[4px] flex items-center justify-center border transition-colors ${showLuuDaiVan ? 'bg-indigo-500 border-indigo-500' : 'bg-white border-slate-300 group-hover:border-slate-400'}`}>
                    {showLuuDaiVan && <span className="text-white text-[8px] md:text-[10px] font-bold">✓</span>}
                  </div>
                  <span className="text-slate-600 whitespace-nowrap">Lưu đại vận</span>
                  <input type="checkbox" className="hidden" checked={showLuuDaiVan} onChange={e => setShowLuuDaiVan(e.target.checked)} />
                </label>
                <label className="flex items-center gap-2 cursor-pointer group">
                  <div className={`w-3.5 h-3.5 md:w-4 md:h-4 rounded-[4px] flex items-center justify-center border transition-colors ${showCungTieuVan ? 'bg-indigo-500 border-indigo-500' : 'bg-white border-slate-300 group-hover:border-slate-400'}`}>
                    {showCungTieuVan && <span className="text-white text-[8px] md:text-[10px] font-bold">✓</span>}
                  </div>
                  <span className="text-slate-600 whitespace-nowrap">Cung tiểu vận</span>
                  <input type="checkbox" className="hidden" checked={showCungTieuVan} onChange={e => setShowCungTieuVan(e.target.checked)} />
                </label>
                <label className="flex items-center gap-2 cursor-pointer group">
                  <div className={`w-3.5 h-3.5 md:w-4 md:h-4 rounded-[4px] flex items-center justify-center border transition-colors ${showCungDaiVan ? 'bg-rose-500 border-rose-500' : 'bg-white border-slate-300 group-hover:border-slate-400'}`}>
                    {showCungDaiVan && <span className="text-white text-[8px] md:text-[10px] font-bold">✓</span>}
                  </div>
                  <span className="text-slate-600 whitespace-nowrap">Cung đại vận</span>
                  <input type="checkbox" className="hidden" checked={showCungDaiVan} onChange={e => setShowCungDaiVan(e.target.checked)} />
                </label>
             </div>
          )}
        </div>

        {/* Quản lý hồ sơ list */}
        {showSavedList && (
           <div className="bg-white p-3 md:p-4 rounded-xl shadow-md border border-slate-200/60 flex flex-col gap-3 animate-in fade-in slide-in-from-top-4">
              <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-800 uppercase tracking-widest text-[10px] md:text-xs font-serif pl-1 text-amber-800/80">Lá số đã lưu ({savedCharts.length})</h3>
                  {auth.currentUser ? (
                    <span className="inline-flex items-center gap-1 text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full font-bold">
                      <Cloud className="w-3 h-3 text-emerald-600" /> Cloud
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[9px] bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full font-bold" title="Đăng nhập Google để đồng bộ tự động trên đám mây">
                      <HardDrive className="w-3 h-3 text-amber-600" /> Cục bộ
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleExportTuVi}
                    className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 text-[10px] md:text-xs font-bold rounded-lg border border-amber-200 flex items-center gap-1 transition-all cursor-pointer shadow-2xs active:scale-95"
                    title="Tải về file JSON sao lưu danh sách lá số Tử Vi"
                  >
                    <Download className="w-3 h-3 text-amber-700" />
                    <span>Xuất sao lưu</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => tuviFileInputRef.current?.click()}
                    className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[10px] md:text-xs font-bold rounded-lg border border-emerald-200 flex items-center gap-1 transition-all cursor-pointer shadow-2xs active:scale-95"
                    title="Nhập danh sách lá số Tử Vi từ file JSON sao lưu"
                  >
                    <Upload className="w-3 h-3 text-emerald-700" />
                    <span>Nhập sao lưu</span>
                  </button>
                  <input
                    ref={tuviFileInputRef}
                    type="file"
                    accept=".json,application/json"
                    className="hidden"
                    onChange={handleImportTuVi}
                  />
                </div>
              </div>
              {savedCharts.length === 0 ? (
                 <div className="p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-center flex flex-col items-center gap-1.5">
                    <p className="text-xs text-slate-500 font-medium">Chưa có lá số Tử Vi nào được lưu trên thiết bị/đường link này.</p>
                    <p className="text-[11px] text-slate-400 max-w-sm">Nếu bạn từng lưu trên đường link hoặc thiết bị khác, hãy bấm <b>"Nhập sao lưu"</b> để khôi phục hoặc đăng nhập tài khoản Google để tự động đồng bộ!</p>
                 </div>
              ) : (
                 <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-1">
                    {savedCharts.map(c => (
                       <div key={c.id} onClick={() => loadChart(c)} className="w-full flex items-center justify-between p-2 md:p-3 rounded-lg border border-slate-100 bg-slate-50 hover:bg-amber-50 hover:border-amber-200 hover:shadow-sm cursor-pointer transition-all group">
                          <div className="flex flex-col overflow-hidden pr-2 gap-0.5">
                             <span className="font-bold text-slate-700 truncate text-[11px] md:text-sm">{c.name}</span>
                             <span className="text-[9px] md:text-[11px] text-slate-400 font-medium">{c.day ? `${c.day}/${c.month}/${c.year}` : c.solarDate?.split('-').reverse().join('/')} ({c.hourStr}g, {c.gender === 'M' ? 'Nam' : 'Nữ'})</span>
                          </div>
                          <button onClick={(e) => deleteChart(c.id, e)} className="p-1.5 md:p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-100 rounded-md transition-colors" title="Xóa lá số">
                             <Trash2 className="w-3.5 h-3.5 md:w-4 md:h-4" />
                          </button>
                       </div>
                    ))}
                 </div>
              )}
           </div>
        )}
      </div>

      <div 
        ref={containerRef}
        className="w-full min-w-0 transition-all duration-300 relative bg-slate-200/50 flex justify-center cursor-pointer touch-manipulation overflow-hidden border-t border-slate-300 shadow-inner rounded-xl"
        style={{ height: chartData ? Math.max(200, 1132 * scale) + 'px' : '500px' }} // Maintain wrapper height based on actual grid dimensions
        onDoubleClick={() => setIsFullscreen(true)}
      >
         {chartData ? (
           <>
             {/* The Unscaled 800px bounding box strictly constrained from the top-center */}
             <div 
               className="bg-transparent pointer-events-none origin-top absolute top-0 transition-transform duration-300"
               style={{ 
                  width: '800px',
                  height: '1100px', 
                  transform: `scale(${scale})`
               }}
             >
                {renderGrid()}
             </div>
           </>
         ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 py-32 px-4 text-center pointer-events-none">
               <Compass className="w-24 h-24 mb-6 opacity-20" />
               <p className="text-xl font-bold uppercase tracking-widest font-serif text-slate-500">Vui lòng điền thông tin</p>
               <p className="mt-2 text-sm max-w-sm text-slate-400">Tất cả dữ liệu được tính toán dựa trên thuật toán Tử Vi Đẩu Số và lịch Nông Học, kết quả có thể sai sót tùy thuộc vào giờ sinh nạp âm.</p>
            </div>
         )}
      </div>

      {/* AI Analysis Section */}
      <div className="w-full mt-10">
        <div className="bg-white rounded-2xl sm:rounded-[2rem] p-1.5 xs:p-2.5 sm:p-6 shadow-2xl border border-slate-100 flex flex-col relative overflow-hidden ring-1 ring-slate-50">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-rose-500 via-amber-500 to-rose-500" />
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 relative z-10 px-1 sm:px-0">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-rose-50 rounded-2xl shadow-sm">
                <BrainCircuit className="w-6 h-6 text-rose-600 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-black text-slate-800 uppercase tracking-tight text-lg">Luận Giải Tử Vi AI</h3>
                </div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3 text-amber-500" /> Advanced Zi Wei AI Engine
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap justify-end">
                {tuviChat.some((m) => m.role === 'model' && m.text) && (
                  <button
                    onClick={() => handleExportTuViPDF()}
                    disabled={isExportingPDF}
                    className="px-4 py-3 rounded-2xl font-black text-[11px] uppercase tracking-widest transition-all shadow-md flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white active:scale-95 disabled:opacity-50"
                    title="Xuất file PDF toàn bộ luận giải AI về máy"
                  >
                    {isExportingPDF && exportingMsgIdx === null ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <FileDown className="w-3.5 h-3.5" />
                    )}
                    <span>Xuất file PDF</span>
                  </button>
                )}
                {tuviChat.length === 0 ? (
                  <button 
                    onClick={() => analyzeTuVi()}
                    disabled={isAnalyzing}
                    className={`px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl flex items-center justify-center gap-3 ${isAnalyzing ? 'bg-slate-100 text-slate-400' : 'bg-slate-900 text-white hover:bg-rose-600 hover:scale-[1.02] shadow-rose-200 active:scale-95'}`}
                  >
                    {isAnalyzing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-amber-300" />}
                    {isAnalyzing ? 'Đang Giải Mã...' : 'Khai Thị Lá Số'}
                  </button>
                ) : (
                  <button 
                    onClick={() => handleResetTuViChat()}
                    className="px-6 py-3 rounded-2xl font-black text-[11px] uppercase tracking-widest transition-all shadow-md flex items-center justify-center gap-2 bg-rose-50 text-rose-600 border border-rose-100/80 hover:bg-rose-100 hover:text-rose-700 active:scale-95"
                    title="Xóa luận giải cũ để bắt đầu luận giải mới"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Luận giải mới (Reset)
                  </button>
                )}
              </div>
            </div>

            {/* Selection Toggles for AI Mode & Length */}
            <div className="flex flex-col gap-2.5 mb-4 sm:mb-6 p-3 sm:p-5 bg-slate-50/70 rounded-2xl sm:rounded-3xl border border-slate-100 relative z-10">
              <label className="text-[10px] sm:text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-rose-500" /> Chọn phạm vi & phương thức luận giải tử vi
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={() => handleSetAnalysisLength('fast')}
                  className={`flex flex-col items-start p-3 sm:p-4 rounded-2xl border text-left transition-all ${
                    analysisLength === 'fast'
                      ? 'bg-rose-50/50 border-rose-300 ring-2 ring-rose-500/10'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Zap className={`w-4 h-4 ${analysisLength === 'fast' ? 'text-rose-500 animate-pulse' : 'text-slate-400'}`} />
                    <span className={`text-xs sm:text-sm font-black ${analysisLength === 'fast' ? 'text-rose-700' : 'text-slate-700'}`}>
                      Siêu Tốc (Cốt lõi)
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500 font-medium leading-relaxed">
                    ⚡ Luận đoán tóm tắt, ngắn gọn toàn bộ 12 cung bản mệnh & hạn năm nay một cách súc tích. Phản hồi siêu tốc trong 30 giây.
                  </span>
                </button>

                <button
                  onClick={() => handleSetAnalysisLength('comprehensive')}
                  className={`flex flex-col items-start p-3 sm:p-4 rounded-2xl border text-left transition-all ${
                    analysisLength === 'comprehensive'
                      ? 'bg-slate-900 border-slate-900 ring-2 ring-slate-900/10 text-white'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <BookOpen className={`w-4 h-4 ${analysisLength === 'comprehensive' ? 'text-amber-400' : 'text-slate-400'}`} />
                    <span className={`text-xs sm:text-sm font-black ${analysisLength === 'comprehensive' ? 'text-amber-300' : 'text-slate-700'}`}>
                      Luận Chuyên Sâu
                    </span>
                  </div>
                  <span className={`text-[11px] font-medium leading-relaxed ${analysisLength === 'comprehensive' ? 'text-slate-300' : 'text-slate-500'}`}>
                    📖 Luận đoán đầy đủ ý, chi tiết toàn diện 12 cung vị sâu sắc, vận hạn lưu niên và gia đạo, gia thế phu thê phối ngẫu tỉ mỉ.
                  </span>
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-4 relative z-10">
              {/* Question Input Area */}
              <div className="flex flex-col gap-3">
                {/* AI Chat History */}
                <div className="flex-1 overflow-y-auto sm:max-h-[700px] space-y-3.5 rounded-2xl sm:rounded-3xl bg-slate-50/50 p-1 md:p-3 sm:p-4 border border-slate-100/70 shadow-inner custom-scrollbar select-text">
                  {tuviChat.length === 0 && !isAnalyzing && (
                    <div className="flex flex-col items-center justify-center py-12 text-center opacity-30 grayscale group">
                      <MessageSquareShare className="w-14 h-14 text-slate-400 mb-3 group-hover:scale-110 transition-transform" />
                      <p className="text-xs font-black text-slate-500 uppercase tracking-widest max-w-[200px] leading-relaxed">
                        Chưa có dữ liệu luận giải.<br/>Hãy đặt câu hỏi để AI hỗ trợ.
                      </p>
                    </div>
                  )}

                  {tuviChat.map((msg, idx) => (
                    <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} w-full min-w-0 max-w-full animate-in fade-in slide-in-from-bottom-2 duration-500`}>
                      {msg.role === 'user' ? (
                        <div className="bg-slate-900 text-white px-3 py-2 sm:px-5 sm:py-3 rounded-xl sm:rounded-2xl rounded-tr-sm text-[11px] font-bold max-w-[90%] shadow-xl">
                          {msg.image && (
                            <div 
                              className="mb-2 overflow-hidden rounded-xl border border-white/20 bg-black/20 relative group cursor-zoom-in"
                              onClick={() => setLightboxImage(msg.image || null)}
                              title="Bấm để phóng to xem rõ nội dung hình ảnh"
                            >
                              <img 
                                src={msg.image} 
                                alt="Tệp đính kèm" 
                                className="max-w-full max-h-[160px] object-cover group-hover:scale-105 transition-transform"
                              />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-xs font-semibold gap-1.5 pointer-events-none">
                                <ZoomIn className="w-4 h-4" />
                                <span>Bấm để phóng to</span>
                              </div>
                            </div>
                          )}
                          {msg.text}
                        </div>
                      ) : (
                        <div className="bg-white text-slate-800 px-2.5 py-3 sm:px-4 sm:py-4 rounded-xl sm:rounded-2xl rounded-tl-sm border border-slate-100 w-full min-w-0 overflow-visible shadow-sm relative group markdown-content [&_p]:text-[13px] [&_p]:sm:text-[13px] [&_li]:text-[13px] [&_li]:sm:text-[13px] [&_h1]:text-[15px] [&_h2]:text-[14px] [&_h3]:text-[13px] [&_p]:mb-2 [&_ul]:mb-2 [&_ol]:mb-2 [&_ul]:list-disc [&_ul]:pl-4 [&_ol]:list-decimal [&_ol]:pl-4 [&_strong]:font-bold [&_strong]:text-slate-900 [&_h1]:font-black [&_h2]:font-black [&_h3]:font-black [&_h1]:text-black [&_h2]:text-black [&_h3]:text-black [&_h1]:mb-2 [&_h2]:mb-1 [&_h3]:mb-1 leading-relaxed">
                          {msg.text ? (
                            <>
                              <CopyableMarkdown content={ensureAiDisclaimer(msg.text)} />
                              {idx === tuviChat.length - 1 && isAnalyzing && (
                                <div className="mt-4 pt-3 border-t border-dashed border-rose-100 flex items-center justify-between gap-3 bg-rose-50/50 p-2 sm:p-3 rounded-xl animate-pulse">
                                  <div className="flex items-center gap-2 text-[11px] font-sans font-black uppercase text-rose-600 tracking-wider">
                                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-rose-500 shrink-0" />
                                    <span>{phaseText || "Đang tiếp tục luận giải..."}</span>
                                  </div>
                                  <div className="flex gap-1 pl-2">
                                    <div className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                    <div className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                    <div className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-bounce"></div>
                                  </div>
                                </div>
                              )}

                              {isTruncatedText(msg.text) && !isAnalyzing && (
                                <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between gap-3 text-xs text-amber-900 shadow-sm animate-in fade-in">
                                  <div className="flex items-center gap-2">
                                    <span className="text-base">⚠️</span>
                                    <span className="font-medium">Luận giải đang bị dừng dở giữa chừng (chưa hết ý).</span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => analyzeTuVi("viết tiếp")}
                                    className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg shadow-sm transition-all shrink-0 flex items-center gap-1 active:scale-95 cursor-pointer"
                                  >
                                    <Sparkles className="w-3.5 h-3.5" />
                                    <span>Viết tiếp ngay</span>
                                  </button>
                                </div>
                              )}

                              <div className="mt-3 pt-2.5 border-t border-slate-100/60 flex items-center justify-end gap-2 flex-wrap">
                                <button
                                  type="button"
                                  onClick={() => analyzeTuVi("viết tiếp")}
                                  disabled={isAnalyzing}
                                  className="p-1.5 bg-amber-50 text-amber-800 hover:bg-amber-100 rounded-lg transition-all shadow-sm border border-amber-200/70 flex items-center gap-1 px-2.5 py-1 disabled:opacity-50"
                                  title="Yêu cầu AI viết tiếp nối đoạn luận giải này"
                                >
                                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                                  <span className="text-[10px] font-bold">Viết tiếp</span>
                                </button>
                                <button
                                  onClick={() => handleExportTuViPDF(msg.text, undefined, idx)}
                                  disabled={isExportingPDF && exportingMsgIdx === idx}
                                  className="p-1.5 bg-slate-50 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all shadow-sm border border-slate-100/70 flex items-center gap-1 px-2.5 py-1 disabled:opacity-50"
                                  title="Xuất file PDF đoạn luận giải này"
                                >
                                  {isExportingPDF && exportingMsgIdx === idx ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                                  ) : (
                                    <Download className="w-3.5 h-3.5" />
                                  )}
                                  <span className="text-[10px] font-bold">Xuất file PDF</span>
                                </button>
                                <button
                                  onClick={() => handleSpeak(msg.text, idx)}
                                  className={`p-1.5 ${isReadingIndex === idx ? 'bg-rose-100 text-rose-600 font-bold' : 'bg-slate-50 text-slate-500 hover:text-rose-600 hover:bg-rose-50'} rounded-lg transition-all shadow-sm border border-slate-100/70 flex items-center gap-1 px-2.5 py-1`}
                                  title={isReadingIndex === idx ? "Dừng đọc" : "Đọc nội dung"}
                                >
                                  {isReadingIndex === idx ? <Square className="w-3.5 h-3.5 animate-pulse" /> : <Volume2 className="w-3.5 h-3.5" />}
                                  <span className="text-[10px] font-bold">{isReadingIndex === idx ? "Dừng" : "Nghe đọc"}</span>
                                </button>
                                <button
                                  onClick={() => {
                                    navigator.clipboard.writeText(msg.text);
                                    setCopiedIndex(idx);
                                    setTimeout(() => setCopiedIndex(null), 2000);
                                  }}
                                  className="p-1.5 bg-slate-50 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all shadow-sm border border-slate-100/70 flex items-center gap-1 px-2.5 py-1"
                                  title="Sao chép"
                                >
                                  {copiedIndex === idx ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                                  <span className="text-[10px] font-bold">{copiedIndex === idx ? "Đã chép" : "Sao chép"}</span>
                                </button>
                              </div>
                            </>
                          ) : (
                            <div className="flex flex-row items-center min-h-[32px] gap-3">
                              {isAnalyzing ? (
                                <>
                                  <div className="flex gap-1.5 shrink-0 pl-1">
                                    <div className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                    <div className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                    <div className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-bounce"></div>
                                  </div>
                                  <span className="text-xs font-black uppercase text-rose-500 tracking-wider whitespace-nowrap shrink-0 my-0 leading-none">
                                    {phaseText || 'Đang thỉnh Thiên Cơ...'}
                                  </span>
                                </>
                              ) : (
                                <div className="flex items-center gap-2.5 text-xs text-slate-700 py-1">
                                  <span>Không nhận được phản hồi.</span>
                                  <button
                                    type="button"
                                    onClick={() => analyzeTuVi()}
                                    className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg text-xs shadow-xs cursor-pointer transition-colors"
                                  >
                                    Thử lại
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>

                <div className="relative group">
                  <textarea
                    onFocus={(e) => {
                      setTimeout(() => {
                        e.target.scrollIntoView({ behavior: "smooth", block: "center" });
                      }, 300);
                    }}
                    disabled={isAnalyzing}
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-[16px] md:text-sm font-medium focus:outline-none focus:border-rose-300 focus:ring-4 focus:ring-rose-50 min-h-[80px] max-h-[160px] resize-none shadow-inner transition-all disabled:opacity-50"
                    placeholder={tuviImage ? "Ảnh đã chọn. Bạn có thể nhấn Gửi ngay (AI sẽ tự đọc câu hỏi trong ảnh) hoặc gõ thêm câu hỏi tại đây..." : "Đặt câu hỏi chi tiết về công danh, tài lộc, tình duyên (hoặc gửi ảnh có kèm câu hỏi)..."}
                    value={tuviQuestion + (interimTuviQuestion ? (tuviQuestion ? ' ' : '') + interimTuviQuestion : '')}
                    onChange={(e) => setTuviQuestion(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        if ((tuviQuestion.trim() || interimTuviQuestion.trim() || tuviImage) && !isAnalyzing) {
                          analyzeTuVi(tuviQuestion + (interimTuviQuestion ? ' ' + interimTuviQuestion : ''));
                        }
                      }
                    }}
                  />
                  <div className="flex items-center gap-2 mt-2">
                    <ImageUploadInput
                      image={tuviImage}
                      onImageChange={setTuviImage}
                      disabled={isAnalyzing}
                      iconSize={20}
                    />
                    <VoiceInput 
                      onResult={(text, isFinal) => {
                        if (isFinal) {
                          setTuviQuestion(prev => (prev ? prev + ' ' + text : text));
                          setInterimTuviQuestion('');
                        } else {
                          setInterimTuviQuestion(text);
                        }
                      }}
                      className="p-3 bg-slate-100 text-slate-600 rounded-2xl shadow-sm hover:bg-slate-200"
                      iconSize={20}
                    />
                    {(tuviQuestion.trim() || interimTuviQuestion.trim() || tuviImage) && !isAnalyzing && (
                      <button
                        onClick={() => analyzeTuVi(tuviQuestion + (interimTuviQuestion ? ' ' + interimTuviQuestion : ''))}
                        className="p-3 bg-rose-600 text-white rounded-2xl shadow-lg hover:bg-rose-700 transition-all active:scale-90"
                      >
                        <Send className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        </>
      )}

      {/* FULLSCREEN LAYER */}
      {isFullscreen && chartData && (
         <div className="fixed inset-0 z-[9999] bg-slate-900 flex items-center justify-center touch-none overscroll-none fade-in animate-in">
            <TransformWrapper
              initialScale={Math.max(0.3, Math.min(1, window.innerWidth / 850))}
              minScale={0.2}
              maxScale={4}
              centerOnInit={true}
              doubleClick={{ disabled: true }}
            >
              {({ zoomIn, zoomOut, resetTransform }) => (
                 <div className="w-full h-full relative" onDoubleClick={() => setIsFullscreen(false)}>
                    <TransformComponent wrapperStyle={{ width: '100%', height: '100%' }}>
                       <div className="w-[800px] lg:w-[1000px] p-4 cursor-grab active:cursor-grabbing">
                          {renderGrid()}
                       </div>
                    </TransformComponent>
                 </div>
              )}
            </TransformWrapper>
         </div>
      )}

      {lightboxImage && (
        <ImageLightboxModal
          imageUrl={lightboxImage}
          onClose={() => setLightboxImage(null)}
          title="Xem chi tiết ảnh lá số Tử Vi"
        />
      )}
    </div>
  );
};

export default TuViTab;
