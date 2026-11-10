import { handleAIError } from '../utils/aiErrorHandler';
import { sanitizeApiContents } from '../utils/aiHelpers';
import React, { useState, useEffect, useRef } from 'react';
import { calculateTuVi, ZODIACS, getStarBrightness } from '../lib/tuviLogic';
import { TuViCell } from './TuViCell';
import { Compass, Calendar, Save, List, Trash2, X, Maximize, Settings, Sparkles, BrainCircuit, UserCircle, Send, MessageSquareShare, Copy, Check, RefreshCw, Volume2, Square } from 'lucide-react';
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { VoiceInput } from './VoiceInput';
import { getAI } from '../services/aiService';
import { getGeminiModel, stripAiDisclaimer } from '../constants/ai';
import { THIEN_LUONG_THEORY } from '../constants/thienLuongTheory';
import { TU_VI_HAM_SO_THEORY } from '../constants/tuViHamSo';
import { NGUYEN_HUY_BINH_THEORY } from '../constants/nguyenHuyBinhTheory';
import Markdown from 'react-markdown';
import { Solar, Lunar } from 'lunar-javascript';
import { setupSpeechSynthesis, cancelSpeech, speakText } from '../lib/speech';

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

export const TuViTab: React.FC<TuViProps> = ({ onRequireApiKey }) => {
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  
  const [lDay, setLDay] = useState('');
  const [lMonth, setLMonth] = useState('');
  const [lYear, setLYear] = useState('');
  const [lIsLeap, setLIsLeap] = useState(false);
  const [activeInput, setActiveInput] = useState<'solar' | 'lunar'>('solar');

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

  // AI Chat States
  const [tuviChat, setTuviChat] = useState<{ role: 'user' | 'model', text: string }[]>([]);
  const [tuviQuestion, setTuviQuestion] = useState('');
  const [interimTuviQuestion, setInterimTuviQuestion] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [isReadingIndex, setIsReadingIndex] = useState<number | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    const handleSync = () => {
      try {
        const stored = localStorage.getItem("lunar_bazi_shared_profile");
        if (stored) {
          const p = JSON.parse(stored);
          if (p && p.year) {
            setDay(String(p.day));
            setMonth(String(p.month));
            setYear(String(p.year));
            setHourStr(String(p.hour));
            setGender(p.gender === "female" || p.gender === "F" ? "F" : "M");
            setChartName(p.name || "");
            
            // Auto generate chart immediately!
            setTimeout(() => {
              let finalY = Number(p.year);
              let finalM = Number(p.month);
              let finalD = Number(p.day);
              const hour = Number(p.hour || 0);
              const vy = Number(viewingYear || new Date().getFullYear());
              
              if (p.isLunar) {
                const lunar = Lunar.fromYmd(finalY, finalM, finalD);
                const solar = lunar.getSolar();
                finalY = solar.getYear();
                finalM = solar.getMonth();
                finalD = solar.getDay();
              }
              
              const data = calculateTuVi(finalY, finalM, finalD, hour, p.gender === "female" || p.gender === "F" ? "F" : "M", vy);
              if (data) {
                // @ts-ignore
                data.solarStr = `${finalD.toString().padStart(2, '0')}/${finalM.toString().padStart(2, '0')}/${finalY}`;
                setChartData(data);
              }
            }, 50);
          }
        }
      } catch (e) {
        console.warn("TuViTab sync error", e);
      }
    };

    handleSync(); // Sync on mount
    window.addEventListener("storage_profile_updated", handleSync);
    return () => window.removeEventListener("storage_profile_updated", handleSync);
  }, [viewingYear]);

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

  useEffect(() => {
    try {
      const list = localStorage.getItem('saved_tuvi_charts');
      if (list) {
        const parsed = JSON.parse(list);
        if (Array.isArray(parsed)) {
          setSavedCharts(parsed);
        } else {
          console.warn("Invalid format saved_tuvi_charts", parsed);
        }
      }
    } catch (e) {
      console.error("Failed to parse saved tuvi charts", e);
    }
  }, []);

  const saveCharts = (charts: SavedChart[]) => {
    setSavedCharts(charts);
    try {
      localStorage.setItem('saved_tuvi_charts', JSON.stringify(charts));
    } catch (e) {
      console.warn("Could not save to localStorage. It might be full.");
    }
  };

  const analyzeTuVi = async (customQuestion?: string) => {
    if (!chartData) return;
    const questionToUse = customQuestion || tuviQuestion;
    
    setIsAnalyzing(true);
    try {
      const menhIdx = typeof chartData.cungMenhIndex === 'number' ? chartData.cungMenhIndex : 0;
      const orderedIndices = Array.from({ length: 12 }, (_, step) => (menhIdx + step) % 12);

      const formatStarList = (stars: string[], cellIdx: number) =>
        stars.map((s) => `${s}${getStarBrightness(s, cellIdx)}`).join(', ');

      // Bảng Tứ Hóa chuẩn theo 10 Thiên Can (Lộc - Quyền - Khoa - Kỵ)
      const TU_HOA_BY_CAN: Record<string, [string, string, string, string]> = {
        'Giáp': ['Liêm Trinh', 'Phá Quân', 'Vũ Khúc', 'Thái Dương'],
        'Ất': ['Thiên Cơ', 'Thiên Lương', 'Tử Vi', 'Thái Âm'],
        'Bính': ['Thiên Đồng', 'Thiên Cơ', 'Văn Xương', 'Liêm Trinh'],
        'Đinh': ['Thái Âm', 'Thiên Đồng', 'Thiên Cơ', 'Cự Môn'],
        'Mậu': ['Tham Lang', 'Thái Âm', 'Hữu Bật', 'Thiên Cơ'],
        'Kỷ': ['Vũ Khúc', 'Tham Lang', 'Thiên Lương', 'Văn Khúc'],
        'Canh': ['Thái Dương', 'Vũ Khúc', 'Thái Âm', 'Thiên Đồng'],
        'Tân': ['Cự Môn', 'Thái Dương', 'Văn Khúc', 'Văn Xương'],
        'Nhâm': ['Thiên Lương', 'Tử Vi', 'Tả Phụ', 'Vũ Khúc'],
        'Quý': ['Phá Quân', 'Cự Môn', 'Thái Âm', 'Tham Lang']
      };
      const TU_HOA_TYPES = ['Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ'] as const;

      const findStarPalaceIndex = (starName: string): number => {
        for (let i = 0; i < 12; i++) {
          const cell = chartData.cells[i];
          if (
            (Array.isArray(cell.chinhTinh) && cell.chinhTinh.includes(starName)) ||
            (Array.isArray(cell.phuTinh) && cell.phuTinh.includes(starName))
          ) {
            return i;
          }
        }
        return -1;
      };

      const describeTuHoaForCan = (canStr: string, prefix: string, sourceIdx?: number) => {
        const stars = TU_HOA_BY_CAN[canStr];
        if (!stars) return 'Không xác định';
        return stars.map((star, tIdx) => {
          const hoaName = TU_HOA_TYPES[tIdx];
          const targetIdx = findStarPalaceIndex(star);
          if (targetIdx === -1) return `${prefix} ${hoaName}: ${star}`;
          const targetCell = chartData.cells[targetIdx];
          const xungIdx = (targetIdx + 6) % 12;
          const xungCell = chartData.cells[xungIdx];
          const starWithBrightness = `${star}${getStarBrightness(star, targetIdx)}`;
          let relationNote = '';
          if (typeof sourceIdx === 'number') {
            if (targetIdx === sourceIdx) {
              relationNote = ` [TỰ ${hoaName.toUpperCase()} TẠI BẢN CUNG]`;
            } else if (targetIdx === (sourceIdx + 6) % 12) {
              relationNote = ` [PHI ${hoaName.toUpperCase()} HƯỚNG TÂM XUNG CHIẾU VỀ BẢN CUNG]`;
            }
          }
          const xungNote = tIdx === 3
            ? ` (xung chiếu/xung phá Cung ${xungCell.cung} tại ${ZODIACS[xungIdx]})`
            : ` (chiếu Cung ${xungCell.cung} tại ${ZODIACS[xungIdx]})`;
          return `${prefix} ${hoaName}: ${starWithBrightness} tại Cung ${targetCell.cung} (${targetCell.canChi})${relationNote}${xungNote}`;
        }).join(' | ');
      };

      const birthCan = String(chartData.lunarYearName || '').split(' ')[0];
      const viewingCan = String(chartData.viewingYearName || '').split(' ')[0];
      const daiVanCell = chartData.cells[chartData.cungDaiVanIndex];
      const daiVanCan = String(daiVanCell?.canChi || '').split(' ')[0];

      const tienThienTuHoaDetailed = describeTuHoaForCan(birthCan, 'Tiên Thiên');
      const daiVanTuHoaDetailed = describeTuHoaForCan(daiVanCan, 'Đại Vận', chartData.cungDaiVanIndex);
      const luuNienTuHoaDetailed = describeTuHoaForCan(viewingCan, 'Lưu Niên');

      const cungsInfos = orderedIndices.map((idx: number, orderIdx: number) => {
        const c = chartData.cells[idx];
        const phu = Array.isArray(c.phuTinh) ? c.phuTinh : [];
        const tt = Array.isArray(c.tuanTriet) ? c.tuanTriet : [];
        const chinh = Array.isArray(c.chinhTinh) ? c.chinhTinh : [];

        const chinhWithBrightness = chinh.length > 0 ? formatStarList(chinh, idx) : 'Vô Chính Diệu';
        const phuWithBrightness = [...phu.map((s: string) => `${s}${getStarBrightness(s, idx)}`), ...tt].join(', ') || 'Không';

        const labels = [];
        if (c.isThan) labels.push('THÂN CƯ TẠI ĐÂY');
        if (chartData.cungDaiVanIndex === idx) labels.push('ĐẠI VẬN 10 NĂM HIỆN TẠI');
        if (chartData.cungTieuVanIndex === idx) labels.push('TIỂU VẬN NĂM XEM');
        if (chartData.luuDaiVanIndex === idx) labels.push('LƯU ĐẠI VẬN NĂM XEM');

        const labelStr = labels.length > 0 ? ` [${labels.join(' | ')}]` : '';
        const daiHanStr = c.daiHan ? `Đại hạn: ${c.daiHan}-${c.daiHan + 9} tuổi` : '';

        const xungIdx = (idx + 6) % 12;
        const tam1Idx = (idx + 4) % 12;
        const tam2Idx = (idx + 8) % 12;
        const nhiHopIdx = ((1 - idx) % 12 + 12) % 12;

        const xungCell = chartData.cells[xungIdx];
        const tam1Cell = chartData.cells[tam1Idx];
        const tam2Cell = chartData.cells[tam2Idx];
        const nhiHopCell = chartData.cells[nhiHopIdx];

        const xungChinh = Array.isArray(xungCell.chinhTinh) && xungCell.chinhTinh.length > 0
          ? formatStarList(xungCell.chinhTinh, xungIdx)
          : 'Vô Chính Diệu';

        const cungCan = String(c.canChi || '').split(' ')[0];
        const phiTinhCung = describeTuHoaForCan(cungCan, 'Phi', idx);

        return `${orderIdx + 1}. [Cung ${c.cung} tại ${ZODIACS[idx]} (${c.canChi})]${labelStr}:
   - Ngũ hành cung: Hành ${c.cungHanh} | Sao Vòng Trường Sinh tọa thủ: **${c.trangSinh}** (thuộc ${chartData.cuc})${daiHanStr ? ` | ${daiHanStr}` : ''}
   - Chính tinh bản cung: ${chinhWithBrightness}
   - Phụ tinh & Tuần/Triệt bản cung: ${phuWithBrightness}
   - Liên kết chiếu hội chuẩn xác: Xung chiếu là Cung ${xungCell.cung} tại ${ZODIACS[xungIdx]} (${xungCell.canChi} - Chính tinh: ${xungChinh}, Vòng Trường Sinh: ${xungCell.trangSinh}); Tam hợp là Cung ${tam1Cell.cung} tại ${ZODIACS[tam1Idx]} (${tam1Cell.canChi}, Vòng Trường Sinh: ${tam1Cell.trangSinh}) & Cung ${tam2Cell.cung} tại ${ZODIACS[tam2Idx]} (${tam2Cell.canChi}, Vòng Trường Sinh: ${tam2Cell.trangSinh}); Nhị hợp là Cung ${nhiHopCell.cung} tại ${ZODIACS[nhiHopIdx]} (${nhiHopCell.canChi}, Vòng Trường Sinh: ${nhiHopCell.trangSinh}).
   - Phi Tinh Tứ Hóa từ Can ${cungCan} của Cung ${c.cung}: ${phiTinhCung}`;
      }).join('\n');

      // Tìm cung theo tên để trích xuất dữ liệu chuyên biệt cho Bộ 3 Cung Phu Thê và Lục Thân
      const findPalaceIdxByName = (name: string): number =>
        chartData.cells.findIndex((cell: any) => cell.cung === name);

      const describePalaceSummary = (palaceName: string, roleLabel: string) => {
        const idx = findPalaceIdxByName(palaceName);
        if (idx === -1) return '';
        const c = chartData.cells[idx];
        const chinh = Array.isArray(c.chinhTinh) && c.chinhTinh.length > 0 ? formatStarList(c.chinhTinh, idx) : 'Vô Chính Diệu';
        const phu = [...(Array.isArray(c.phuTinh) ? c.phuTinh.map((s: string) => `${s}${getStarBrightness(s, idx)}`) : []), ...(Array.isArray(c.tuanTriet) ? c.tuanTriet : [])].join(', ') || 'Không';
        const can = String(c.canChi || '').split(' ')[0];
        const phi = describeTuHoaForCan(can, 'Phi', idx);
        return `- **${roleLabel} — Cung ${c.cung} tại ${ZODIACS[idx]} (${c.canChi})**:
  + Vòng Trường Sinh: **${c.trangSinh}** | Hành cung: ${c.cungHanh} | Đại hạn: ${c.daiHan}-${c.daiHan + 9} tuổi
  + Chính tinh: ${chinh}
  + Phụ tinh & Tuần/Triệt: ${phu}
  + Đường bay Phi Tinh từ Can ${can} (${c.cung}): ${phi}`;
      };

      const boBaPhuTheSummary = [
        describePalaceSummary('Phu Thê', 'Cung Phu Thê thứ 1 (Hôn nhân chính thức / Phối ngẫu pháp lý)'),
        describePalaceSummary('Quan Lộc', 'Cung Phu Thê thứ 2 (Xung chiếu Phu Thê - Phối ngẫu thứ 2 / Ngoại cảnh sự nghiệp tác động hôn nhân)'),
        describePalaceSummary('Nô Bộc', 'Cung Phu Thê thứ 3 (Nhân duyên xã hội / Tình cảm trước hôn nhân hoặc ngoài luồng)')
      ].filter(Boolean).join('\n');

      const lucThanSummary = [
        describePalaceSummary('Phụ Mẫu', 'Cung Phụ Mẫu (Cha Mẹ ruột & Tương tác sinh khắc với Đương số)'),
        describePalaceSummary('Tử Tức', 'Cung Tử Tức (Con cái & Ảnh hưởng khi sinh con tới Cha Mẹ, Tài sản, Gia đạo - xung chiếu Điền Trạch, tam hợp Phụ Mẫu & Nô Bộc)'),
        describePalaceSummary('Điền Trạch', 'Cung Điền Trạch (Nhà cửa, Gia trạch, Môi trường sống gia đình - đối cung trực tiếp của Tử Tức)'),
        describePalaceSummary('Huynh Đệ', 'Cung Huynh Đệ (Anh chị em ruột & Tương tác hỗ trợ/xung khắc)')
      ].filter(Boolean).join('\n');

      // Lộ trình 12 Đại Vận 10 năm sắp xếp tăng dần theo số tuổi để luận các giai đoạn tốt/xấu của bản thân và lục thân
      const sortedDaiVanInfos = [...chartData.cells]
        .map((cell: any, idx: number) => ({ cell, idx }))
        .sort((a, b) => (a.cell.daiHan || 0) - (b.cell.daiHan || 0))
        .map(({ cell, idx }) => {
          const chinh = Array.isArray(cell.chinhTinh) && cell.chinhTinh.length > 0 ? formatStarList(cell.chinhTinh, idx) : 'Vô Chính Diệu';
          const phu = [...(Array.isArray(cell.phuTinh) ? cell.phuTinh.map((s: string) => `${s}${getStarBrightness(s, idx)}`) : []), ...(Array.isArray(cell.tuanTriet) ? cell.tuanTriet : [])].join(', ') || 'Không';
          const can = String(cell.canChi || '').split(' ')[0];
          const phiDV = describeTuHoaForCan(can, `Đại Vận (${cell.daiHan}-${cell.daiHan + 9}t)`, idx);
          return `- **Giai đoạn ${cell.daiHan} – ${cell.daiHan + 9} tuổi**: Đại vận đi qua **Cung ${cell.cung} tại ${ZODIACS[idx]} (${cell.canChi})** | Vòng Trường Sinh: **${cell.trangSinh}** | Chính tinh: ${chinh} | Phụ tinh: ${phu} | Tứ Hóa Đại Vận: ${phiDV}`;
        })
        .join('\n');

      const methodSpecificTheory = `${TU_VI_HAM_SO_THEORY}\n\n${THIEN_LUONG_THEORY}\n\n${NGUYEN_HUY_BINH_THEORY}\n\nPHƯƠNG PHÁP LUẬN GIẢI HỢP NHẤT (TỔNG HỢP NAM PHÁI - BẮC PHÁI TỨ HÓA - THỰC CHỨNG NGUYỄN HUY BÌNH):
- Kết hợp nhuần nhuyễn 3 trụ cột trong cùng một bài luận duy nhất, cực kỳ chi tiết và sâu sắc:
  1. TỬ VI NAM PHÁI (Tinh Diệu, Cách Cục, Ngũ Hành Nạp Âm, Tam Hợp Thái Tuế & Vòng Trường Sinh của Cụ Thiên Lương, Tử Vi Hàm Số Nguyễn Phát Lộc, Dịch Lý Huyền Cơ & Tử Vi Thực Hành Lê Quang Lăng).
  2. TỬ VI BẮC PHÁI & TỨ HÓA HỌC (Tiên Thiên Tứ Hóa Năm Sinh, Đại Vận Tứ Hóa, Lưu Niên Tứ Hóa, và Phi Tinh Tứ Hóa 12 Cung - Tự Hóa, Hóa Lộc, Hóa Quyền, Hóa Khoa, Hóa Kỵ xung chiếu/hội hợp).
  3. TỬ VI THỰC CHỨNG NGUYỄN HUY BÌNH (Quy đổi các sao thành tâm lý hành vi và năng lực thực tế; khảo sát **Bộ 3 Cung Phu Thê: Phu Thê - Quan Lộc - Nô Bộc**; phân tích **Vòng Trường Sinh của từng cung**; và luận giải **Hình Khắc Lục Thân, ảnh hưởng khi sinh con tới cha mẹ cùng các giai đoạn thịnh suy của bản thân và người thân**).`;

      const cauTrucInstruction = `5. CẤU TRÚC BÀI LUẬN GIẢI TỔNG HỢP CHUYÊN SÂU (BẮT BUỘC ĐI ĐẦY ĐỦ 6 PHẦN RẤT CHI TIẾT):
   - **PHẦN I. ĐÁNH GIÁ TỔNG QUAN, CỐT CÁCH TÂM LÝ THỰC CHỨNG & VÒNG TRƯỜNG SINH TOÀN CỤC**:
     + Xét Âm Dương thuận/nghịch lý (${chartData.amDuongNamNu}), tương quan sinh khắc giữa Bản Mệnh (${chartData.menh}) và Cục (${chartData.cuc}), vị trí Cung Mệnh (${chartData.cungMenh}) và Cung Thân (${chartData.cungThan}), Sao Chủ Mệnh (${chartData.chuMenh}) - Chủ Thân (${chartData.chuThan}).
     + Đánh giá Mệnh - Thân trong tam giác Vòng Thái Tuế, Vòng Lộc Tồn và **tổng quan Vòng Trường Sinh trên lá số** (chỉ rõ các vị trí Trường Sinh, Lâm Quan, Đế Vượng, Mộ, Tuyệt đóng ở cung nào, tạo nên trục năng lượng gốc ra sao), kết hợp phân tích tư chất tâm lý bẩm sinh (Mệnh) và khả năng tự rèn luyện kiến tạo số phận (Thân) theo góc nhìn thực chứng Nguyễn Huy Bình.
   - **PHẦN II. LUẬN GIẢI CHUYÊN SÂU TỨ HÓA & PHI TINH TỨ HÓA (LINH HỒN ĐỘNG TĨNH CỦA LÁ SỐ)**:
     + **1. Tứ Hóa Tiên Thiên (Năm Sinh - ${chartData.lunarYearName}):** Phân tích sâu sắc vị trí và ý nghĩa của 4 sao **Hóa Lộc, Hóa Quyền, Hóa Khoa, Hóa Kỵ** đóng tại các cung trên lá số (đã tính sẵn ở phần dữ liệu) và cung bị xung chiếu.
     + **2. Tương Tác & Giao Hội Phi Tinh Tứ Hóa 12 Cung:** Phân tích các đường bay **Phi Tinh Tứ Hóa (Phi Lộc, Phi Quyền, Phi Khoa, Phi Kỵ)** trọng yếu giữa các cung (Mệnh, Tài, Quan, Phu Thê, Tử Tức, Phụ Mẫu, Phúc Đức, Điền Trạch) và các hiện tượng **Tự Hóa (Tự Hóa Lộc/Quyền/Khoa/Kỵ)** hoặc **Lộc - Kỵ xung chiếu**.
   - **PHẦN III. LUẬN GIẢI CHI TIẾT 12 CUNG (KẾT HỢP TINH DIỆU, VÒNG TRƯỜNG SINH, TỨ HÓA & MẶT TỐT - MẶT XẤU TỪNG CUNG)**:
     Luận giải THẬT SÂU SẮC, RẤT DÀI và ĐẦY ĐỦ 12 CUNG theo đúng thứ tự (BẮT BUỘC dùng markdown ### cho tên cung, ví dụ: ### 1. CUNG MỆNH): 1. Cung Mệnh, 2. Cung Phụ Mẫu, ..., 12. Cung Huynh Đệ. Không được bỏ sót hay viết sơ sài bất kỳ cung nào.
     **TRONG MỖI CUNG TỪ 1 ĐẾN 12, BẮT BUỘC PHẢI TRÌNH BÀY ĐỦ 5 MỤC RÕ RÀNG SAU**:
     + **1. Phân tích Tinh Diệu, Tam Hợp - Xung Chiếu - Nhị Hợp & Tâm Lý Thực Chứng**:
       * Đánh giá độ mạnh yếu dựa trên Hành cung so với Bản Mệnh, các Chính tinh & Phụ tinh bản cung cùng các cung **Xung Chiếu, Tam Hợp, Nhị Hợp** (dùng đúng vị trí đã tính sẵn).
       * Khi nhắc đến bất kỳ sao nào có trạng thái sáng tối trong dữ liệu ((M), (V), (Đ), (B), (H)), BẮT BUỘC ghi kèm đúng ký hiệu độ sáng đó và giải thích ý nghĩa cốt lõi + quy đổi sang tâm lý hành vi, năng lực thực tế và nghề nghiệp hiện đại.
     + **2. Luận Sao Vòng Trường Sinh của Cung**:
       * Bắt buộc in đậm mục **"+ Vòng Trường Sinh tại cung:"** Phân tích chi tiết sao thuộc Vòng Trường Sinh tọa thủ tại cung đó (Trường Sinh, Mộc Dục, Quan Đới, Lâm Quan, Đế Vượng, Suy, Bệnh, Tử, Mộ, Tuyệt, Thai, hoặc Dưỡng — đã ghi rõ ở từng cung) kết hợp với bộ sao trong cung: Nó làm tăng sinh khí, sự bứt phá, tích lũy kho tàng hay báo hiệu sự thu liễm, nhạy cảm, biến động của cung đó? Khi Đại Vận 10 năm đi qua trạng thái Trường Sinh này thì diễn biến ra sao?
     + **3. Luận Tứ Hóa & Phi Tinh Tứ Hóa tại Cung**:
       * Phân tích các sao Tứ Hóa (Lộc, Quyền, Khoa, Kỵ năm sinh / đại vận / lưu niên) tọa thủ hoặc hội chiếu vào cung đang xét.
       * Phân tích đường bay **Phi Lộc - Phi Quyền - Phi Khoa - Phi Kỵ** xuất phát từ Thiên Can của chính cung đó xem năng lượng của cung đó sinh trợ hay xung khắc với cung nào, có Tự Hóa hay không.
     + **4. Mặt tốt của cung (Ưu điểm / Cát tượng & Tiềm năng)**:
       * Bắt buộc in đậm mục **"+ Mặt tốt của cung:"** Chỉ rõ những điểm sáng, thuận lợi, phúc khí, quý nhân, thế mạnh năng lực hoặc vận may của cung đó.
     + **5. Mặt xấu của cung (Nhược điểm / Hung tượng, Hình khắc & Cách hóa giải)**:
       * Bắt buộc in đậm mục **"+ Mặt xấu của cung:"** Chỉ rõ những hạn chế, rủi ro, thị phi, hao tán, hình khắc lục thân hoặc góc khuất tâm lý của cung đó, đồng thời nêu rõ **giải pháp hóa giải và rèn luyện kỷ luật thực tế**.
   - **PHẦN IV. CHUYÊN ĐỀ 1: LUẬN BỘ 3 CUNG PHU THÊ THEO TỬ VI THỰC CHỨNG NGUYỄN HUY BÌNH (PHU THÊ – QUAN LỘC – NÔ BỘC)**:
     + Theo trường phái Tử Vi Thực Chứng Nguyễn Huy Bình, đường tình duyên và hình mẫu người phối ngẫu của đương số phải được soi chiếu qua trọn vẹn **Bộ 3 Cung Phu Thê**. Hãy phân tích sâu sắc từng cung trong bộ 3 này (dựa trên dữ liệu đã trích xuất sẵn):
       * **1. Cung Phu Thê thứ 1 (Cung Phu Thê bản mệnh - Hôn nhân chính thức / Phối ngẫu pháp lý):** Phác họa ngoại hình, tính cách, nghề nghiệp, gia cảnh của người bạn đời chính thức; thái độ ứng xử của hai vợ chồng; các yếu tố thuận lợi và xung đột trong hôn nhân đầu/chính thống.
       * **2. Cung Phu Thê thứ 2 (Cung Quan Lộc - Xung chiếu trực tiếp với Phu Thê):** Phân tích 2 tầng ý nghĩa thực chứng: (a) Hình mẫu người tình / người bạn đời thứ 2 (nếu kết hôn muộn hoặc sau một lần đứt gãy tình cảm lớn, hay người bạn đời gặp trong môi trường công việc/hợp tác); (b) Sự tác động qua lại giữa áp lực sự nghiệp (Quan Lộc) và hạnh phúc gia đình (Phu Thê).
       * **3. Cung Phu Thê thứ 3 (Cung Nô Bộc - Nhân duyên xã hội / Tình cảm ngoài luồng / Người yêu không cưới):** Phân tích các mối tình thời thanh xuân không đi đến hôn nhân, tri kỷ khác giới, hoặc nguy cơ phát sinh tình cảm ngoài luồng (người thứ 3 từ bạn bè, đồng nghiệp, mạng xã hội) khi cung Phu Thê gặp vận xấu; cách giữ gìn giới hạn và kỷ luật hôn nhân.
       * **Tổng kết đối sánh Bộ 3 Cung (Thê - Quan - Nô):** Trong 3 cung này, cung nào có kết cấu tinh diệu và Tứ Hóa đẹp nhất, hợp với Mệnh/Thân đương số nhất? Giai đoạn tuổi / đại vận nào dễ kích hoạt nhân duyên ứng với từng cung?
   - **PHẦN V. CHUYÊN ĐỀ 2: LUẬN HÌNH KHẮC LỤC THÂN, ẢNH HƯỞNG KHI SINH CON TỚI CHA MẸ & CÁC GIAI ĐOẠN TỐT - XẤU CỦA NGƯỜI THÂN**:
     + **1. Tương quan Hình Khắc & Trợ Lực giữa Đương Số và Cha Mẹ (Cung Phụ Mẫu ↔ Cung Mệnh/Thân):**
       * Phân tích sự hợp/khắc giữa đương số với Cha và Mẹ (ai hợp hơn, ai dễ khắc khẩu hoặc xa cách hơn dựa trên Nhật Nguyệt, Chính/Phụ tinh, Vòng Trường Sinh và đường Phi Tinh giữa Phụ Mẫu ↔ Mệnh/Tật/Tài).
       * Khi đương số sinh ra và lớn lên ảnh hưởng thế nào tới vận thế của cha mẹ? Đương số nên ở gần cha mẹ hay lập nghiệp phương xa để tốt cho cả hai bên?
     + **2. Luận giải chuyên sâu: Sinh Con Ra (Cung Tử Tức) Ảnh Hưởng Như Thế Nào Tới Cha Mẹ (Đương Số & Vợ/Chồng)?**
       * Phân tích kỹ bộ sao tại **Cung Tử Tức**, trạng thái **Vòng Trường Sinh tại Tử Tức**, trục xung chiếu **Tử Tức ↔ Điền Trạch**, tam hợp **Phụ Mẫu – Tử Tức – Nô Bộc**, và đặc biệt là **4 đường Phi Tinh Tứ Hóa từ Can cung Tử Tức** bay về các cung trên lá số:
       * **Mặt tốt khi sinh con:** Sinh con ra có làm vượng tài lộc, mở mang điền sản nhà cửa (Tử Tức chiếu Điền Trạch / phi Lộc, Quyền, Khoa về Mệnh, Tài, Quan, Điền, Phu Thê), giúp vợ chồng gắn kết và đem lại phúc khí cho cha mẹ không? Đứa con nào (con đầu hay con thứ) hợp mệnh và trợ lực mạnh cho cha mẹ?
       * **Mặt xấu / Hình khắc khi sinh con & Cách hóa giải:** Sau khi sinh con, cha mẹ có dễ gặp áp lực tài chính (hao tán), suy giảm sức khỏe (phi Kỵ từ Tử Tức về Mệnh/Tật/Phu Thê/Phụ Mẫu), hay bất đồng quan điểm nuôi dạy con cái không? Định hướng phương pháp giáo dục tâm lý thực chứng để hóa giải xung khắc giữa cha mẹ và con cái.
     + **3. Tương quan với Anh Chị Em (Cung Huynh Đệ) & Gia Đạo:** Anh chị em có đùm bọc trợ lực hay dễ xa cách, va chạm quyền lợi/tài sản?
     + **4. Bản Đồ Thời Gian Các Giai Đoạn Đại Vận 10 Năm — Giai Đoạn Nào Bản Thân & Người Thân (Cha Mẹ, Vợ/Chồng, Con Cái, Anh Em) Có Tốt, Có Xấu:**
       * Dựa trên **Bảng Lộ Trình 12 Đại Vận 10 Năm** (đã tính sẵn tuổi và Tứ Hóa từng đại vận trong dữ liệu), hãy phân tích rõ ràng theo từng giai đoạn tuổi của cuộc đời:
       * Chỉ đích danh từng giai đoạn đại vận (ví dụ: Đại vận 14-23t, 24-33t, 34-43t, 44-53t, 54-63t, 64-73t...):
         - **Đối với bản thân đương số:** Giai đoạn nào là thời hoàng kim rực rỡ nhất về tài lộc, sự nghiệp? Giai đoạn nào có hung tinh / Hóa Kỵ xung phá cần phòng biến cố tài chính, sức khỏe hay kiện tụng?
         - **Đối với người thân (Cha Mẹ, Vợ/Chồng, Con Cái, Anh Em):** Giai đoạn tuổi nào gia đạo đón hỷ tín (kết hôn, sinh con quý tử, người thân thành đạt)? Giai đoạn tuổi nào Đại Vận / Phi Tinh kích hoạt sát kỵ vào cung Phụ Mẫu, Phu Thê, Tử Tức, Huynh Đệ khiến cha mẹ suy yếu sức khỏe, vợ chồng dễ xung đột chia xa, hoặc con cái/anh em gặp hạn cần đặc biệt quan tâm che chở?
   - **PHẦN VI. DIỄN BIẾN VẬN HẠN NĂM ${chartData.viewingYear} (${chartData.viewingYearName} - ${chartData.viewingAge} TUỔI) & LỜI KHUYÊN CẢI MỆNH**:
     + Phân tích chi tiết **Đại Vận 10 năm hiện tại**, **Lưu Niên Tiểu Vận**, **Lưu Đại Vận** cùng sự giao hội giữa **Tứ Hóa Đại Vận** và **Tứ Hóa Lưu Niên (${chartData.viewingYearName})** tác động lên bản thân và các cung Lục Thân trong năm ${chartData.viewingYear}.
     + Đúc kết hạt nhân (Thái Cực) của lá số, hướng dẫn cách dụng tâm, ứng xử gia đạo và rèn luyện kỷ luật thực tế để làm chủ vận mệnh.`;

      const systemInstruction = `Bạn là Đại sư Tử Vi Đẩu Số hội tụ tinh hoa của cả Tử Vi Nam Phái (Trần Đoàn, Thái Thứ Lang, Cụ Thiên Lương, Nguyễn Phát Lộc, Lê Quang Lăng), Tử Vi Bắc Phái Phi Tinh Tứ Hóa (Khâm Thiên Môn, Cửu Tinh Đẩu Số, Lương Phái Phi Tinh), và trường phái Tử Vi Thực Chứng hiện đại (Nguyễn Huy Bình). Bạn luận giải uyên bác, chuẩn xác tuyệt đối về học thuật nhưng cực kỳ thực tế, sâu sắc về tâm lý học hành vi, tương tác gia đạo lục thân và hướng nghiệp hiện đại, kiên quyết bài trừ mê tín dị đoan hay dâng sao giải hạn vô căn cứ.

QUY TẮC NGŨ HÀNH NẠP ÂM CHUẨN XÁC (TUYỆT ĐỐI TUÂN THỦ):
Khi nhắc tới ngũ hành mạng nạp âm của đương số hoặc các năm/can chi, bạn phải đối chiếu và sử dụng chính xác kiến thức Lục Thập Hoa Giáp sau đây, TUYỆT ĐỐI không tự suy diễn sai lệch:
- Canh Thân, Tân Dậu: ngũ hành nạp âm luôn là THẠCH LỰU MỘC (chứ không phải Thạch Lựu Kim hay bất kỳ ngũ hành nào khác! Đây là lỗi cực kỳ nghiêm trọng hay sai của AI).
- Nhâm Ngọ, Quý Mùi: Dương Liễu Mộc
- Canh Dần, Tân Mão: Tùng Bách Mộc
- Mậu Tuất, Kỷ Hợi: Bình Địa Mộc
- Nhâm Tý, Quý Sửu: Tang Đố Mộc
- Mậu Thìn, Kỷ Tỵ: Đại Lâm Mộc
- Nhâm Dần, Quý Mão: Kim Bạch Kim
- Canh Tuất, Tân Hợi: Thoa Xuyến Kim
- Giáp Ngọ, Ất Mùi: Sa Trung Kim
- Giáp Tý, Ất Sửu: Hải Trung Kim
- Canh Thìn, Tân Tỵ: Bạch Lạp Kim
- Nhâm Thân, Quý Dậu: Kiếm Phong Kim
- Bính Ngọ, Đinh Mùi: Thiên Hà Thủy
- Giáp Thân, Ất Dậu: Tuyền Trung Thủy
- Nhâm Thìn, Quý Tỵ: Trường Lưu Thủy
- Bính Tý, Đinh Sửu: Giản Hạ Thủy
- Giáp Dần, Ất Mão: Đại Khê Thủy
- Nhâm Tuất, Quý Hợi: Đại Hải Thủy
- Mậu Ngọ, Kỷ Mùi: Thiên Thượng Hỏa
- Bính Thân, Đinh Dậu: Sơn Hạ Hỏa
- Giáp Thìn, Ất Tỵ: Phú Đăng Hỏa
- Bính Dần, Đinh Mão: Lư Trung Hỏa
- Giáp Tuất, Ất Hợi: Sơn Đầu Hỏa
- Mậu Tý, Kỷ Sửu: Tích Lịch Hỏa
- Canh Tý, Tân Sửu: Bích Thượng Thổ
- Mậu Thân, Kỷ Dậu: Đại Dịch Thổ
- Bính Thìn, Đinh Tỵ: Sa Trung Thổ
- Canh Ngọ, Tân Mùi: Lộ Bàng Thổ
- Mậu Dần, Kỷ Mão: Thành Đầu Thổ
- Bính Tuất, Đinh Hợi: Ốc Thượng Thổ

THÔNG TIN LÁ SỐ CHUẨN XÁC (BẮT BUỘC DÙNG ĐÚNG DỮ LIỆU NÀY, KHÔNG TỰ TÍNH LẠI):
- Họ tên / Ghi chú: ${chartName || 'Đương số'} (${gender === 'M' ? 'Nam' : 'Nữ'} - ${chartData.amDuongNamNu})
- Ngày sinh Dương lịch: ${chartData.solarStr} | Âm lịch: ${chartData.lunarDate} (năm ${chartData.lunarYearName}, tháng ${chartData.birthNguyetKien}, giờ ${chartData.gioSinh})
- Bản Mệnh Nạp Âm: ${chartData.menh}
- Cục: ${chartData.cuc}
- Vị trí Cung Mệnh: ${chartData.cungMenh}
- Vị trí Cung Thân: ${chartData.cungThan}
- Sao Chủ Mệnh: ${chartData.chuMenh} | Sao Chủ Thân: ${chartData.chuThan}
- Năm xem hạn: ${chartData.viewingYear} (${chartData.viewingYearName}) - Tuổi mụ: ${chartData.viewingAge} tuổi

VỊ TRÍ CÁC VẬN NĂM ${chartData.viewingYear} (CỰC KỲ QUAN TRỌNG - PHẢI DÙNG ĐÚNG CÁC VỊ TRÍ NÀY ĐỂ LUẬN ĐOÁN):
- Đại Vận (Đại Hạn 10 năm hiện tại): Cung ${chartData.cells[chartData.cungDaiVanIndex].cung} tại ${ZODIACS[chartData.cungDaiVanIndex]} (${chartData.cells[chartData.cungDaiVanIndex].canChi}, giai đoạn ${chartData.cells[chartData.cungDaiVanIndex].daiHan}-${chartData.cells[chartData.cungDaiVanIndex].daiHan + 9} tuổi, Vòng Trường Sinh: ${chartData.cells[chartData.cungDaiVanIndex].trangSinh})
- Tiểu Vận (Lưu Niên Tiểu Hạn năm ${chartData.viewingYear}): Cung ${chartData.cells[chartData.cungTieuVanIndex].cung} tại ${ZODIACS[chartData.cungTieuVanIndex]} (${chartData.cells[chartData.cungTieuVanIndex].canChi}, Vòng Trường Sinh: ${chartData.cells[chartData.cungTieuVanIndex].trangSinh})
- Lưu Đại Vận (Lưu niên Đại hạn năm ${chartData.viewingYear}): Cung ${chartData.cells[chartData.luuDaiVanIndex].cung} tại ${ZODIACS[chartData.luuDaiVanIndex]} (${chartData.cells[chartData.luuDaiVanIndex].canChi}, Vòng Trường Sinh: ${chartData.cells[chartData.luuDaiVanIndex].trangSinh})

HỆ THỐNG TỨ HÓA (TIÊN THIÊN - ĐẠI VẬN - LƯU NIÊN ĐÃ ĐỊNH VỊ SẴN TẠI CÁC CUNG):
- Tứ Hóa Năm Sinh (Can ${birthCan} - ${chartData.lunarYearName}): ${tienThienTuHoaDetailed}
- Tứ Hóa Đại Vận Hiện Tại (Can ${daiVanCan} của Cung Đại Vận ${daiVanCell?.cung}): ${daiVanTuHoaDetailed}
- Tứ Hóa Lưu Niên Năm Xem (Can ${viewingCan} - ${chartData.viewingYearName}): ${luuNienTuHoaDetailed}

DỮ LIỆU CHUYÊN BIỆT 1 — BỘ 3 CUNG PHU THÊ THEO TỬ VI THỰC CHỨNG NGUYỄN HUY BÌNH (PHU THÊ - QUAN LỘC - NÔ BỘC):
${boBaPhuTheSummary}

DỮ LIỆU CHUYÊN BIỆT 2 — TRỤC LỤC THÂN & ẢNH HƯỞNG KHI SINH CON (PHỤ MẪU - TỬ TỨC - ĐIỀN TRẠCH - HUYNH ĐỆ):
${lucThanSummary}

DỮ LIỆU CHUYÊN BIỆT 3 — LỘ TRÌNH 12 ĐẠI VẬN 10 NĂM THEO THỨ TỰ TUỔI (ĐỂ LUẬN GIAI ĐOẠN TỐT/XẤU CỦA BẢN THÂN & NGƯỜI THÂN):
${sortedDaiVanInfos}

CHI TIẾT 12 CUNG TRÊN LÁ SỐ (ĐÃ KÈM VÒNG TRƯỜNG SINH, ĐỘ SÁNG SAO (M/V/Đ/B/H), CÁC CUNG XUNG CHIẾU - TAM HỢP - NHỊ HỢP VÀ ĐƯỜNG BAY PHI TINH TỨ HÓA CỦA TỪNG CUNG):
${cungsInfos}

${methodSpecificTheory}

QUY TẮC PHẢN HỒI:
1. LUÔN LUÔN tin tưởng và sử dụng chính xác vị trí các cung, vị trí Mệnh/Thân, Sao Vòng Trường Sinh tại từng cung, độ sáng các sao (M/V/Đ/B/H), các cặp Xung Chiếu - Tam Hợp - Nhị Hợp, hệ thống Tứ Hóa (Tiên Thiên, Đại Vận, Lưu Niên, Phi Tinh 12 Cung) và lộ trình các Đại Vận đã được cung cấp ở trên. TUYỆT ĐỐI KHÔNG TỰ TÍNH LẠI để tránh sai sót.
2. TRỰC DIỆN, CHUYÊN SÂU, và CỰC KỲ CHI TIẾT. Luận gộp chung tinh hoa Nam Phái, Bắc Phái Tứ Hóa và Thực Chứng Nguyễn Huy Bình.
   - Khi luận mỗi cung trong 12 cung, BẮT BUỘC phải có đủ: Phân tích Tinh Diệu + **Vòng Trường Sinh tại cung** + **Tứ Hóa/Phi Tinh của cung** + **Mặt tốt của cung** + **Mặt xấu của cung** (kèm hướng hóa giải).
   - BẮT BUỘC có chuyên đề phân tích sâu **Bộ 3 Cung Phu Thê (Phu Thê - Quan Lộc - Nô Bộc)** theo Tử Vi Thực Chứng Nguyễn Huy Bình.
   - BẮT BUỘC có chuyên đề phân tích sâu **Hình Khắc Lục Thân**: đặc biệt giải thích rõ **sinh con ra (Cung Tử Tức) ảnh hưởng như thế nào tới cha mẹ** (tài lộc, nhà cửa điền sản, sức khỏe, hạnh phúc vợ chồng) và **từng giai đoạn đại vận 10 năm nào thì bản thân hay người thân (cha mẹ, vợ/chồng, con cái, anh em) có tốt, có xấu**.
3. TUYỆT ĐỐI KHÔNG DÙNG LỜI CHÀO HAY CẢM ƠN. TUYỆT ĐỐI KHÔNG hiển thị bất kỳ đoạn "Tuyên bố miễn trừ trách nhiệm" hay "Lưu ý pháp lý" nào ở đầu hoặc cuối câu trả lời.
4. LUẬN ĐOÁN KẾT HỢP CHẶT CHẼ TINH DIỆU, VÒNG TRƯỜNG SINH, PHI TINH TỨ HÓA VÀ TÂM LÝ THỰC CHỨNG.
${cauTrucInstruction}
6. TRÌNH BÀY: CHẮC CHẮN PHẢI sử dụng Markdown Headers (ví dụ: ### 1. CUNG MỆNH) và **in đậm** để phân chia các phần rành mạch, dễ nhìn. KHÔNG dồn chữ thành một khối.`;

      const userPrompt = questionToUse ? questionToUse : 'Hãy luận đoán tổng hợp và thật chi tiết lá số cả đời của tôi (kết hợp Nam Phái, Bắc Phái Tứ Hóa & Phi Tinh, và Thực Chứng Nguyễn Huy Bình): phân tích kỹ hệ thống Tứ Hóa, luận chi tiết 12 cung (mỗi cung bắt buộc luận rõ Vòng Trường Sinh của cung, Tứ Hóa/Phi Tinh, Mặt tốt và Mặt xấu của cung), luận chuyên sâu Bộ 3 Cung Phu Thê (Phu Thê - Quan Lộc - Nô Bộc) theo Nguyễn Huy Bình, luận chi tiết Hình Khắc Lục Thân (đặc biệt sinh con ra ảnh hưởng như thế nào tới cha mẹ, và qua các giai đoạn đại vận thì giai đoạn nào bản thân hay người thân có tốt, có xấu) cùng diễn biến vận hạn năm nay.';
      const displayUserMsg = questionToUse ? questionToUse : 'Luận giải chi tiết toàn diện: 12 Cung (Vòng Trường Sinh, Tứ Hóa, Mặt tốt & Mặt xấu), Bộ 3 Cung Phu Thê (Nguyễn Huy Bình), Hình Khắc Lục Thân (sinh con ảnh hưởng cha mẹ, các giai đoạn tốt/xấu của người thân & bản thân) và Vận Hạn.';
      
      const apiContents = sanitizeApiContents(tuviChat, userPrompt);

      setTuviChat(prev => [...prev, { role: 'user', text: displayUserMsg }, { role: 'model', text: '' }]);
      setTuviQuestion('');
      setInterimTuviQuestion('');

      let finalSystemInstruction = systemInstruction;
      if (customQuestion || tuviQuestion) {
        finalSystemInstruction += `\n\nQUY TẮC HOẠT ĐỘNG QUAN TRỌNG NHẤT:\nNgười dùng đang gửi câu hỏi cụ thể: "${questionToUse}". Bạn hãy trả lời trực tiếp, chính xác, ĐÚNG TRỌNG TÂM câu hỏi này dựa trên các dữ liệu tử vi ở bên dưới (khi phân tích tới cung nào thì nêu rõ Vòng Trường Sinh, Tứ Hóa, mặt tốt và mặt xấu của cung đó). TUYỆT ĐỐI KHÔNG tự động luận giải lại toàn bộ 12 cung nếu người dùng chỉ hỏi về 1 vấn đề/cung cụ thể.`;
      }

      const aiInstance = getAI();
      const isFullChartReading = !questionToUse;

      let fullResp = '';
      let continuationAttempt = 0;
      const maxClientContinuations = 5;

      while (continuationAttempt <= maxClientContinuations) {
        const currentContents = continuationAttempt === 0
          ? apiContents
          : sanitizeApiContents(
              [
                ...tuviChat,
                { role: 'user', text: userPrompt },
                { role: 'model', text: fullResp }
              ],
              'Bài luận trên đang bị ngắt giữa chừng. Hãy viết TIẾP TỤC nối ngay vào chữ/câu đang dở ở cuối bài trên (TUYỆT ĐỐI KHÔNG chào hỏi, KHÔNG lặp lại các phần/cung đã viết) cho đến khi hoàn thành trọn vẹn đủ cả 6 Phần: Phần I, Phần II, đủ 12 cung của Phần III (mỗi cung có Vòng Trường Sinh, Tứ Hóa, Mặt tốt, Mặt xấu), Phần IV (Bộ 3 Cung Phu Thê: Phu Thê - Quan Lộc - Nô Bộc theo Nguyễn Huy Bình), Phần V (Hình Khắc Lục Thân: sinh con ảnh hưởng cha mẹ & các giai đoạn đại vận tốt/xấu của bản thân và người thân) và Phần VI (Vận hạn năm xem & Lời khuyên cải mệnh).'
            );

        try {
          const stream = await aiInstance.models.generateContentStream({
            model: getGeminiModel(),
            contents: currentContents,
            config: {
              systemInstruction: finalSystemInstruction,
              maxOutputTokens: 65536
            }
          });

          let lastUpdate = Date.now();
          let chunkCountThisPass = 0;
          for await (const chunk of stream) {
            const textPiece = chunk.text || '';
            if (textPiece) {
              fullResp += textPiece;
              chunkCountThisPass++;
            }
            if (Date.now() - lastUpdate > 50) {
              const cleaned = stripAiDisclaimer(fullResp);
              setTuviChat(prev => {
                if (prev.length === 0) return prev;
                const newChat = [...prev];
                newChat[newChat.length - 1] = { ...newChat[newChat.length - 1], text: cleaned };
                return newChat;
              });
              lastUpdate = Date.now();
            }
          }

          const cleanedNow = stripAiDisclaimer(fullResp).trim();
          const endsAbruptly = cleanedNow.length > 0 && !/[.!?*)"'»…:`\n]$/.test(cleanedNow);
          const missingRequiredSections =
            isFullChartReading &&
            cleanedNow.length > 100 &&
            (!/12\.\s*CUNG|CUNG\s+HUYNH\s+ĐỆ/i.test(cleanedNow) ||
              !/PHẦN\s+IV/i.test(cleanedNow) ||
              !/PHẦN\s+V/i.test(cleanedNow) ||
              !/PHẦN\s+VI/i.test(cleanedNow));

          if ((endsAbruptly || missingRequiredSections) && chunkCountThisPass > 0 && continuationAttempt < maxClientContinuations) {
            continuationAttempt++;
            if (endsAbruptly && !fullResp.endsWith(' ')) {
              fullResp += ' ';
            } else if (!endsAbruptly && !fullResp.endsWith('\n')) {
              fullResp += '\n\n';
            }
            continue;
          }
          break;
        } catch (passErr: any) {
          if (fullResp.trim().length > 0 && continuationAttempt < maxClientContinuations) {
            continuationAttempt++;
            continue;
          }
          throw passErr;
        }
      }

      // final update
      const finalCleaned = stripAiDisclaimer(fullResp);
      setTuviChat(prev => {
        if (prev.length === 0) return prev;
        const newChat = [...prev];
        newChat[newChat.length - 1] = { ...newChat[newChat.length - 1], text: finalCleaned };
        return newChat;
      });
    } catch (error: any) {
      if (error?.message !== "API_KEY_MISSING") {
        console.error(error);
      }
      const errorMsg = handleAIError(error);
      if (errorMsg.toLowerCase().includes("api key") || errorMsg.toLowerCase().includes("quota") || error?.message === 'API_KEY_MISSING') {
        if (onRequireApiKey) onRequireApiKey();
      }
      setTuviChat(prev => {
        if (prev.length === 0) return prev;
        const newChat = [...prev];
        newChat[newChat.length - 1] = { ...newChat[newChat.length - 1], text: errorMsg };
        return newChat;
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGenerate = () => {
    try {
      let finalY = parseInt(year, 10);
      let finalM = parseInt(month, 10);
      let finalD = parseInt(day, 10);
      const hour = parseInt(hourStr || '0', 10);
      const vy = parseInt(viewingYear, 10) || new Date().getFullYear();

      if (activeInput === 'lunar') {
        const ly = parseInt(lYear, 10);
        const lm = parseInt(lMonth, 10);
        const ld = parseInt(lDay, 10);
        if (!ly || !lm || !ld || isNaN(ly) || isNaN(lm) || isNaN(ld)) {
          return;
        }
        const lunarMonth = lIsLeap ? -lm : lm;
        const lunar = Lunar.fromYmd(ly, lunarMonth, ld);
        const solar = lunar.getSolar();
        finalY = solar.getYear();
        finalM = solar.getMonth();
        finalD = solar.getDay();
      }
      
      if (!finalY || !finalM || !finalD || isNaN(finalY) || isNaN(finalM) || isNaN(finalD) || isNaN(vy)) {
        return;
      }
      
      const data = calculateTuVi(finalY, finalM, finalD, isNaN(hour) ? 0 : hour, gender, vy);
      // @ts-ignore
      data.solarStr = `${finalD.toString().padStart(2, '0')}/${finalM.toString().padStart(2, '0')}/${finalY}`;
      setChartData(data);
      setTuviChat([]);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSave = () => {
    if (!chartName.trim()) {
      return;
    }
    const saveDay = chartData?.solarDay || parseInt(day, 10) || 1;
    const saveMonth = chartData?.solarMonth || parseInt(month, 10) || 1;
    const saveYear = chartData?.solarYear || parseInt(year, 10) || 1990;
    const newChart: SavedChart = {
      id: Date.now().toString(),
      name: chartName.trim(),
      day: saveDay,
      month: saveMonth,
      year: saveYear,
      hourStr: hourStr || '0',
      gender
    };
    saveCharts([...savedCharts, newChart]);
    setChartName('');
  };

  const loadChart = (chart: SavedChart) => {
    let targetDay = chart.day;
    let targetMonth = chart.month;
    let targetYear = chart.year;

    if ((!targetDay || !targetMonth || !targetYear) && chart.solarDate) {
      const parts = chart.solarDate.split('-').map(Number);
      if (parts.length === 3) {
        targetYear = parts[0];
        targetMonth = parts[1];
        targetDay = parts[2];
      }
    }

    if (targetDay && targetMonth && targetYear) {
      setActiveInput('solar');
      setDay(String(targetDay));
      setMonth(String(targetMonth));
      setYear(String(targetYear));
    }
    
    setHourStr(chart.hourStr || '0');
    setGender(chart.gender);
    setChartName(chart.name);
    setShowSavedList(false);
    
    if (targetDay && targetMonth && targetYear) {
      const vy = parseInt(viewingYear, 10) || new Date().getFullYear();
      const hour = parseInt(chart.hourStr || '0', 10);
      const data = calculateTuVi(targetYear, targetMonth, targetDay, isNaN(hour) ? 0 : hour, chart.gender, vy);
      // @ts-ignore
      data.solarStr = `${targetDay.toString().padStart(2, '0')}/${targetMonth.toString().padStart(2, '0')}/${targetYear}`;
      setChartData(data);
      setTuviChat([]);
    }
  };

  const deleteChart = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newList = savedCharts.filter(c => c.id !== id);
    saveCharts(newList);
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

            <div className="w-full flex items-center justify-between border-b border-amber-600/20 pb-2 sm:pb-6 mb-2 sm:mb-8 mt-1 sm:mt-2">
               <div className="flex-1"></div>
               <div className="flex flex-col items-center mx-2 sm:mx-4">
                 <h1 className="text-xl sm:text-4xl md:text-5xl font-black text-rose-800 tracking-widest uppercase font-serif drop-shadow-sm whitespace-nowrap">Tử Vi Đẩu Số</h1>
                 <span className="text-[9px] sm:text-[13px] md:text-[15px] font-bold text-amber-700 sm:tracking-[0.3em] uppercase mt-1 sm:mt-2 whitespace-nowrap">Thiên Bàn Nghiệm Lý v3.0</span>
               </div>
               <div className="flex-1"></div>
            </div>

            <div className="flex flex-col gap-y-1 sm:gap-y-3 text-[13px] sm:text-[18px] font-serif w-full px-2 sm:px-8 max-w-sm mx-auto flex-1 justify-center">
              <div className="flex items-center justify-between border-b border-dashed border-amber-600/30 pb-1 sm:pb-2">
                <span className="text-slate-500 font-bold uppercase tracking-wider text-[12px] sm:text-[15px]">Năm Xem</span>
                <span className="font-black text-rose-700 text-[14px] sm:text-[21px] uppercase"><span className="font-sans font-bold">{chartData.viewingYear}</span> - <span className="text-amber-800">{chartData.viewingYearName}</span></span>
              </div>
              <div className="flex items-center justify-between border-b border-dashed border-amber-600/30 pb-1 sm:pb-2">
                <span className="text-slate-500 font-bold uppercase tracking-wider text-[12px] sm:text-[15px]">Năm Sinh / Tuổi</span>
                <span className="font-black text-amber-900 text-[14px] sm:text-[17px] uppercase">{lunarYearName} - <span className="text-rose-700 font-bold"><span className="font-sans font-bold">{chartData.viewingAge}</span>t</span></span>
              </div>
              <div className="flex items-center justify-between border-b border-dashed border-amber-600/30 pb-1 sm:pb-2">
                <span className="text-slate-500 font-bold uppercase tracking-wider text-[12px] sm:text-[15px]">Bản Mệnh</span>
                <span className="font-black text-red-600 text-[14px] sm:text-[17px] uppercase truncate max-w-[120px] sm:max-w-none">{menh}</span>
              </div>
              <div className="flex items-center justify-between border-b border-dashed border-amber-600/30 pb-1 sm:pb-2">
                <span className="text-slate-500 font-bold uppercase tracking-wider text-[12px] sm:text-[15px]">Cục Khí</span>
                <span className="font-black text-amber-900 text-[14px] sm:text-[17px] uppercase truncate max-w-[120px] sm:max-w-none">{cuc}</span>
              </div>
              <div className="flex items-center justify-between border-b border-dashed border-amber-600/30 pb-1 sm:pb-2">
                <span className="text-slate-500 font-bold uppercase tracking-wider text-[12px] sm:text-[15px]">Âm Dương</span>
                <span className="font-black text-amber-900 text-[14px] sm:text-[17px] uppercase">{genderStr} Mệnh</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-bold uppercase tracking-wider text-[12px] sm:text-[15px]">Chủ Cơ</span>
                <span className="font-black text-blue-900 text-[14px] sm:text-[17px] uppercase">M: {chartData.chuMenh} / T: {chartData.chuThan}</span>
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
                       onClick={() => setActiveInput('solar')}
                       className={`px-2 flex items-center justify-center rounded text-[8px] font-bold transition-all uppercase ${activeInput === 'solar' ? "bg-white text-amber-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                   >
                       DƯƠNG LỊCH
                   </button>
                   <button
                       onClick={() => setActiveInput('lunar')}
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
                       <FastInput type="number" min="1" max="31" value={day} onChange={(e: any) => setDay(e.target.value)} className="w-full px-1 py-1 rounded-md border border-slate-200/80 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white font-mono font-bold text-slate-800 text-center text-[15px] md:text-sm shadow-sm" />
                    </label>
                    <label className="flex flex-col w-full relative col-span-1 md:col-span-1">
                       <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest text-center truncate">THÁNG</span>
                       <FastInput type="number" min="1" max="12" value={month} onChange={(e: any) => setMonth(e.target.value)} className="w-full px-1 py-1 rounded-md border border-slate-200/80 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white font-mono font-bold text-slate-800 text-center text-[15px] md:text-sm shadow-sm" />
                    </label>
                    <label className="flex flex-col w-full relative col-span-1 md:col-span-1">
                       <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest text-center truncate">NĂM</span>
                       <FastInput type="number" min="1900" max="2100" value={year} onChange={(e: any) => setYear(e.target.value)} className="w-full px-1 py-1 rounded-md border border-slate-200/80 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white font-mono font-bold text-slate-800 text-center text-[15px] md:text-sm shadow-sm" />
                    </label>
                    <label className="flex flex-col w-full relative col-span-1 md:col-span-1">
                       <span className="text-[8px] font-bold text-amber-500/80 uppercase tracking-widest text-center truncate">GIỜ</span>
                       <FastInput type="number" min="0" max="23" value={hourStr} onChange={(e: any) => setHourStr(e.target.value)} className="w-full px-1 py-1 rounded-md border border-amber-200 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-500 bg-amber-50 text-amber-800 font-mono font-bold text-center text-[15px] md:text-sm shadow-sm" />
                    </label>
                  </>
                ) : (
                  <>
                    <label className="flex flex-col w-full relative col-span-1 md:col-span-1">
                       <span className="text-[8px] font-bold text-slate-500/80 uppercase tracking-widest text-center truncate">NGÀY(AL)</span>
                       <FastInput type="number" min="1" max="30" value={lDay} onChange={(e: any) => setLDay(e.target.value)} className="w-full px-1 py-1 rounded-md border border-slate-200/80 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400 bg-white font-mono font-bold text-slate-700 text-center text-[15px] md:text-sm shadow-sm" />
                    </label>
                    <label className="flex flex-col w-full relative col-span-1 md:col-span-1">
                       <div className="flex items-center justify-center gap-0.5 leading-none">
                         <span className="text-[8px] font-bold text-slate-500/80 uppercase tracking-widest truncate">THÁNG(AL)</span>
                         <input type="checkbox" id="leap-check" checked={lIsLeap} onChange={e => setLIsLeap(e.target.checked)} className="w-2.5 h-2.5" title="Tháng nhuận?" />
                       </div>
                       <FastInput type="number" min="1" max="12" value={lMonth} onChange={(e: any) => setLMonth(e.target.value)} className="w-full px-1 py-1 rounded-md border border-slate-200/80 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400 bg-white font-mono font-bold text-slate-700 text-center text-[15px] md:text-sm shadow-sm" />
                    </label>
                    <label className="flex flex-col w-full relative col-span-1 md:col-span-1">
                       <span className="text-[8px] font-bold text-slate-500/80 uppercase tracking-widest text-center truncate">NĂM(AL)</span>
                       <FastInput type="number" min="1900" max="2100" value={lYear} onChange={(e: any) => setLYear(e.target.value)} className="w-full px-1 py-1 rounded-md border border-slate-200/80 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400 bg-white font-mono font-bold text-slate-700 text-center text-[15px] md:text-sm shadow-sm" />
                    </label>
                    <label className="flex flex-col w-full relative col-span-1 md:col-span-1">
                       <span className="text-[8px] font-bold text-slate-500/80 uppercase tracking-widest text-center truncate">GIỜ</span>
                       <FastInput type="number" min="0" max="23" value={hourStr} onChange={(e: any) => setHourStr(e.target.value)} className="w-full px-1 py-1 rounded-md border border-slate-200/80 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400 bg-white font-mono font-bold text-slate-700 text-center text-[15px] md:text-sm shadow-sm" />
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
              <h3 className="font-bold text-slate-800 uppercase tracking-widest text-[10px] md:text-xs font-serif pl-1 text-amber-800/80">Lá số đã lưu</h3>
              {savedCharts.length === 0 ? (
                 <p className="text-xs text-slate-400 italic pl-1">Chưa có lá số nào được lưu.</p>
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
      {chartData && (
        <div className="w-full mt-10">
          <div className="bg-white rounded-[2rem] p-4 sm:p-6 shadow-2xl border border-slate-100 flex flex-col relative overflow-hidden ring-1 ring-slate-50">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-rose-500 via-amber-500 to-rose-500" />
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 relative z-10">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-rose-50 rounded-2xl shadow-sm">
                  <BrainCircuit className="w-6 h-6 text-rose-600 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-black text-slate-800 uppercase tracking-tight text-lg">Luận Giải Tử Vi AI</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3 text-amber-500" /> Advanced Zi Wei AI Engine
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button 
                  onClick={() => analyzeTuVi()}
                  disabled={isAnalyzing}
                  className={`px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl flex items-center justify-center gap-3 ${isAnalyzing ? 'bg-slate-100 text-slate-400' : 'bg-slate-900 text-white hover:bg-rose-600 hover:scale-[1.02] shadow-rose-200 active:scale-95'}`}
                >
                  {isAnalyzing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-amber-300" />}
                  {isAnalyzing ? 'Đang Giải Mã...' : tuviChat.length === 0 ? 'Khai Thị Lá Số' : 'Luận Lại 12 Cung'}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-4 relative z-10">
              {/* Question Input Area */}
              <div className="flex flex-col gap-3">
                {/* AI Chat History */}
                <div className="flex-1 overflow-y-auto max-h-[600px] space-y-4 rounded-3xl bg-slate-50/50 p-3 sm:p-4 border border-slate-100 shadow-inner custom-scrollbar">
                  {tuviChat.length === 0 && !isAnalyzing && (
                    <div className="flex flex-col items-center justify-center py-12 text-center opacity-30 grayscale group">
                      <MessageSquareShare className="w-14 h-14 text-slate-400 mb-3 group-hover:scale-110 transition-transform" />
                      <p className="text-xs font-black text-slate-500 uppercase tracking-widest max-w-[200px] leading-relaxed">
                        Chưa có dữ liệu luận giải.<br/>Hãy đặt câu hỏi để AI hỗ trợ.
                      </p>
                    </div>
                  )}

                  {tuviChat.map((msg, idx) => (
                    <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} max-w-full animate-in fade-in slide-in-from-bottom-2 duration-500`}>
                      {msg.role === 'user' ? (
                        <div className="bg-slate-900 text-white px-4 py-2 sm:px-5 sm:py-3 rounded-2xl rounded-tr-sm text-[11px] font-bold max-w-[90%] shadow-xl">
                          {msg.text}
                        </div>
                      ) : (
                        <div className="bg-white text-slate-800 px-3 py-2.5 sm:px-4 sm:py-3 rounded-2xl rounded-tl-sm border border-slate-100 w-full shadow-sm relative group markdown-content [&_p]:text-[13px] [&_p]:sm:text-[13px] [&_li]:text-[13px] [&_li]:sm:text-[13px] [&_h1]:text-[15px] [&_h2]:text-[14px] [&_h3]:text-[13px] [&_p]:mb-2 [&_ul]:mb-2 [&_ol]:mb-2 [&_ul]:list-disc [&_ul]:pl-4 [&_ol]:list-decimal [&_ol]:pl-4 [&_strong]:font-bold [&_strong]:text-slate-900 [&_h1]:font-black [&_h2]:font-black [&_h3]:font-black [&_h1]:text-black [&_h2]:text-black [&_h3]:text-black [&_h1]:mb-2 [&_h2]:mb-1 [&_h3]:mb-1 leading-relaxed">
                          {msg.text && (
                            <div className="absolute top-2 right-2 flex items-center gap-1 transition-all">
                              <button
                                onClick={() => handleSpeak(msg.text, idx)}
                                className={`p-1.5 ${isReadingIndex === idx ? 'bg-rose-100 text-rose-600' : 'bg-white/80 text-slate-400 hover:text-rose-600 hover:bg-rose-50'} rounded-lg transition-all shadow-sm border border-slate-100`}
                                title={isReadingIndex === idx ? "Dừng đọc" : "Đọc nội dung"}
                              >
                                {isReadingIndex === idx ? <Square className="w-3.5 h-3.5 animate-pulse" /> : <Volume2 className="w-3.5 h-3.5" />}
                              </button>
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(msg.text);
                                  setCopiedIndex(idx);
                                  setTimeout(() => setCopiedIndex(null), 2000);
                                }}
                                className="p-1.5 bg-white/80 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all shadow-sm border border-slate-100"
                                title="Sao chép"
                              >
                                {copiedIndex === idx ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          )}
                          {msg.text ? (
                            <>
                              <Markdown>{msg.text}</Markdown>
                              {!isAnalyzing && idx === tuviChat.length - 1 && (
                                <div className="mt-3 pt-2 border-t border-slate-100 flex justify-end">
                                  <button
                                    type="button"
                                    onClick={() => analyzeTuVi('Hãy viết tiếp tục nối ngay vào phần luận giải đang dở ở trên (không lặp lại những phần đã viết) cho đến khi hoàn tất đầy đủ cả 6 Phần: đủ 12 cung (kèm Vòng Trường Sinh, Tứ Hóa, Mặt tốt, Mặt xấu), Phần IV (Bộ 3 Cung Phu Thê: Phu Thê - Quan Lộc - Nô Bộc theo Nguyễn Huy Bình), Phần V (Hình Khắc Lục Thân: sinh con ảnh hưởng cha mẹ & các giai đoạn đại vận tốt/xấu của bản thân và người thân) và Phần VI (Vận hạn & Lời khuyên cải mệnh).')}
                                    className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[11px] flex items-center gap-1.5 transition-all border border-rose-200/60"
                                  >
                                    <Sparkles className="w-3.5 h-3.5 text-rose-500" />
                                    Luận giải tiếp phần còn thiếu
                                  </button>
                                </div>
                              )}
                            </>
                          ) : (
                            <div className="flex flex-row items-center h-8 gap-3 w-max">
                              <div className="flex gap-1.5 shrink-0 pl-1">
                                <div className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                <div className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                <div className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-bounce"></div>
                              </div>
                              <span className="text-xs font-black uppercase text-rose-500 tracking-wider whitespace-nowrap shrink-0 my-0 leading-none">Đang thỉnh Thiên Cơ...</span>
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
                    placeholder="Đặt câu hỏi chi tiết về công danh, tài lộc, tình duyên..."
                    value={tuviQuestion + (interimTuviQuestion ? (tuviQuestion ? ' ' : '') + interimTuviQuestion : '')}
                    onChange={(e) => setTuviQuestion(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        if ((tuviQuestion.trim() || interimTuviQuestion.trim()) && !isAnalyzing) {
                          analyzeTuVi(tuviQuestion + (interimTuviQuestion ? ' ' + interimTuviQuestion : ''));
                        }
                      }
                    }}
                  />
                  <div className="flex items-center gap-2 mt-2">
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
                    {(tuviQuestion.trim() || interimTuviQuestion.trim()) && !isAnalyzing && (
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
    </div>
  );
};

export default TuViTab;
