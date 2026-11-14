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
import { KHAM_THIEN_TU_HOA_THEORY } from '../constants/khamThienTuHoaTheory';
import { TU_VI_CLASSICS_THEORY } from '../constants/tuViClassicsTheory';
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
  const [showCungTieuVan, setShowCungTieuVan] = useState(true);
  const [showLuuTuHoa, setShowLuuTuHoa] = useState(true); // Lưu niên tứ hóa tiểu vận
  const [showLuuDaiVan, setShowLuuDaiVan] = useState(true);
  const [showCungDaiVan, setShowCungDaiVan] = useState(true);

  // AI Chat States
  const [tuviChat, setTuviChat] = useState<{ role: 'user' | 'model', text: string }[]>([]);
  const [tuviQuestion, setTuviQuestion] = useState('');
  const [interimTuviQuestion, setInterimTuviQuestion] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [tuViPhaseText, setTuViPhaseText] = useState('');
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
    // Scroll smoothly only when a new message turn starts, without fighting user scroll during streaming
    if (chatEndRef.current && tuviChat.length > 0) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [tuviChat.length]);

  const cleanTuViOutput = (raw: string): string => {
    return stripAiDisclaimer(raw)
      .replace(/Tử\s*Vi\s*Thực\s*Chứng\s+Nguyễn\s+Huy\s+Bình/gi, 'Tử Vi Thực Chứng')
      .replace(/Thực\s*Chứng\s+Nguyễn\s+Huy\s+Bình/gi, 'Thực Chứng')
      .replace(/(?:theo|của)\s+Nguyễn\s+Huy\s+Bình/gi, 'theo Tử Vi Thực Chứng')
      .replace(/\s*\(?\s*Nguyễn\s+Huy\s+Bình\s*\)?/gi, (m) => (m.includes('(') ? '' : ' Tử Vi Thực Chứng'));
  };

  const endsAbruptlyText = (txt: string): boolean => {
    const cleaned = (txt || '').trim();
    if (!cleaned) return false;
    const noTrailMd = cleaned.replace(/[*_`]+$/g, '').trim();
    return noTrailMd.length > 0 && !/[.!?)"'»…]$/.test(noTrailMd);
  };

  const countMatches = (txt: string, regex: RegExp): number => {
    const m = txt.match(regex);
    return m ? m.length : 0;
  };

  const hasPalaceHeading = (txt: string, num: number): boolean => {
    const strictRegex = new RegExp(`(?:^|\\n)\\s*#{1,4}\\s*${num}\\.\\s*CUNG`, 'i');
    const looseRegex = new RegExp(`(?:^|\\n)\\s*(?:\\*\\*)?${num}\\.\\s*CUNG`, 'i');
    return strictRegex.test(txt) || looseRegex.test(txt);
  };

  const isTuViResponseIncomplete = (txt: string): boolean => {
    const cleaned = (txt || '').trim();
    if (!cleaned) return false;
    if (endsAbruptlyText(cleaned)) return true;
    const isFull = /PHẦN\s+I/i.test(cleaned) && (/1\.\s*CUNG/i.test(cleaned) || /PHẦN\s+III/i.test(cleaned));
    if (!isFull) return false;
    for (let i = 1; i <= 12; i++) {
      if (!hasPalaceHeading(cleaned, i)) return true;
    }
    if (countMatches(cleaned, /Mặt xấu của cung/gi) < 12) return true;
    if (!/PHẦN\s+IV/i.test(cleaned) || !/PHẦN\s+V/i.test(cleaned) || !/PHẦN\s+VI/i.test(cleaned)) {
      return true;
    }
    return false;
  };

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
    const questionToUse = (customQuestion || tuviQuestion).trim();
    const isFullChartReading = !questionToUse;

    setIsAnalyzing(true);
    setTuViPhaseText(
      isFullChartReading
        ? 'Đang kích hoạt 4 luồng giải mã song song: Tổng quan, Tứ Hóa, 12 Cung (đào sâu Mặt Tốt & Mặt Xấu) & Chuyên đề...'
        : 'Đang phân tích sâu câu hỏi (đào sâu Mặt Tốt & Mặt Xấu) theo đa trường phái...'
    );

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
        const tieuHanStr = c.tieuHanChi ? `Tiểu hạn chi: ${c.tieuHanChi}` : '';
        const nguyetHanStr = c.nguyetHan ? `Nguyệt hạn năm ${chartData.viewingYear}: ${c.nguyetHan}` : '';
        const luuDaiHanStr = Array.isArray(c.luuDaiHanAges) && c.luuDaiHanAges.length > 0
          ? `Lưu Đại Vận rơi vào cung này ở tuổi: ${c.luuDaiHanAges.join(', ')}`
          : '';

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
   - Ngũ hành cung: Hành ${c.cungHanh} | Sao Vòng Trường Sinh tọa thủ: **${c.trangSinh}** (thuộc ${chartData.cuc})${[daiHanStr, tieuHanStr, nguyetHanStr, luuDaiHanStr].filter(Boolean).map(s => ` | ${s}`).join('')}
   - Chính tinh bản cung: ${chinhWithBrightness}
   - Phụ tinh & Tuần/Triệt bản cung: ${phuWithBrightness}
   - Liên kết chiếu hội chuẩn xác: Xung chiếu là Cung ${xungCell.cung} tại ${ZODIACS[xungIdx]} (${xungCell.canChi} - Chính tinh: ${xungChinh}, Vòng Trường Sinh: ${xungCell.trangSinh}); Tam hợp là Cung ${tam1Cell.cung} tại ${ZODIACS[tam1Idx]} (${tam1Cell.canChi}, Vòng Trường Sinh: ${tam1Cell.trangSinh}) & Cung ${tam2Cell.cung} tại ${ZODIACS[tam2Idx]} (${tam2Cell.canChi}, Vòng Trường Sinh: ${tam2Cell.trangSinh}); Nhị hợp là Cung ${nhiHopCell.cung} tại ${ZODIACS[nhiHopIdx]} (${nhiHopCell.canChi}, Vòng Trường Sinh: ${nhiHopCell.trangSinh}).
   - Phi Tinh Tứ Hóa từ Can ${cungCan} của Cung ${c.cung}: ${phiTinhCung}`;
      }).join('\n');

      const batch1PalaceNames = orderedIndices
        .slice(0, 4)
        .map((idx, i) => `${i + 1}. CUNG ${String(chartData.cells[idx]?.cung || '').toUpperCase()}`)
        .join(', ');
      const batch2PalaceNames = orderedIndices
        .slice(4, 8)
        .map((idx, i) => `${i + 5}. CUNG ${String(chartData.cells[idx]?.cung || '').toUpperCase()}`)
        .join(', ');
      const batch3PalaceNames = orderedIndices
        .slice(8, 12)
        .map((idx, i) => `${i + 9}. CUNG ${String(chartData.cells[idx]?.cung || '').toUpperCase()}`)
        .join(', ');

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

      const luuDaiVanScheduleSummary = Array.isArray(chartData.luuDaiVanSchedule) && chartData.luuDaiVanSchedule.length > 0
        ? chartData.luuDaiVanSchedule
            .map((item: any) => `${item.age} tuổi (${item.year}): Cung ${item.palaceName} tại ${item.zodiac} (${item.canChi})`)
            .join(' | ')
        : 'Đang trong giai đoạn Đồng Hạn (trước Đại Vận thứ nhất)';

      const nguyetHanScheduleSummary = Array.isArray(chartData.luuNguyetList) && chartData.luuNguyetList.length > 0
        ? chartData.luuNguyetList
            .map((m: any) => `Tháng ${m.monthNum} ÂL (${m.canChi}): tại Cung ${m.palaceName} - ${m.palaceZodiac} (${m.palaceCanChi})`)
            .join(' | ')
        : '';

      const methodSpecificTheory = `${TU_VI_CLASSICS_THEORY}\n\n${TU_VI_HAM_SO_THEORY}\n\n${THIEN_LUONG_THEORY}\n\n${KHAM_THIEN_TU_HOA_THEORY}\n\n${NGUYEN_HUY_BINH_THEORY}

PHÁP TẮC PHỐI HỢP HÀI HÒA ĐA TRƯỜNG PHÁI & CÁC SÁCH TỬ VI KINH ĐIỂN NỔI TIẾNG (TỬ VI ĐẨU SỐ TOÀN THƯ – TỬ VI ĐẨU SỐ TÂN BIÊN – TRUNG CHÂU PHÁI – TỬ VI NGHIỆM LÝ – TỬ VI HÀM SỐ – KHÂM THIÊN TỨ HÓA – TỬ VI THỰC CHỨNG):
Tuyệt đối KHÔNG tách bài luận thành các đoạn Nam Phái riêng / Bắc Phái riêng / Thực Chứng riêng rời rạc, mà phải hợp nhất thành một chỉnh thể thống nhất theo 3 tầng quy chiếu:
1. TẦNG THỂ & CÁCH CỤC KINH ĐIỂN (TOÀN THƯ – TÂN BIÊN – TRUNG CHÂU PHÁI – NGHIỆM LÝ – HÀM SỐ):
   - Khảo sát Âm Dương thuận/nghịch lý, tương quan Bản Mệnh – Cục, thế đứng Vòng Thái Tuế (Thái Tuế – Tang Tuế Điếu – Âm Long Trực – Đào Không Sát), Vòng Lộc Tồn, độ sáng Chính/Phụ tinh (M/V/Đ/B/H), cấu trúc Tam Hợp – Xung Chiếu – Nhị Hợp – Giáp Cung, tác dụng Tuần/Triệt, các cặp sao tương chế "Đối tinh" (Tài Ấm Giáp Ấn / Hình Kỵ Giáp Ấn, Lộc Phùng Xung Phá...), các Đại Cách Cục / Hung Cách kinh điển (trích dẫn đúng câu phú trong *Tử Vi Đẩu Số Toàn Thư* hoặc *Tử Vi Đẩu Số Tân Biên* khi lá số hội đủ cách) và **khí lực Vòng Trường Sinh tại cung**.
2. TẦNG DỤNG (KHÂM THIÊN TỨ HÓA & PHI TINH BẮC PHÁI):
   - Khảo sát Tứ Hóa Tiên Thiên (năm sinh), Tứ Hóa Đại Vận, Tứ Hóa Lưu Niên và đường bay **Phi Tinh Tứ Hóa 12 Cung** (Phi Lộc, Quyền, Khoa, Kỵ và Tự Hóa). Đây là "cơ chế kích hoạt động, nguyên nhân – kết quả và điểm rơi thời vận" quyết định biến cố có thực sự xảy ra hay không.
3. TẦNG THỰC CHỨNG (TÂM LÝ HÀNH VI & XÃ HỘI HỌC HIỆN ĐẠI):
   - Quy đổi toàn bộ tổ hợp Tinh Diệu (Thể) + Tứ Hóa (Dụng) thành mô thức tâm lý, thói quen ra quyết định, năng lực chuyên môn, tài chính thực tế, **Bộ 3 Cung Phu Thê (Phu Thê – Quan Lộc – Nô Bộc)** và nhân quả **Hình Khắc Lục Thân** (tác động qua lại giữa Cha Mẹ – Con Cái – Phối Ngẫu qua từng Đại Vận), loại bỏ triệt để mê tín.

QUY TẮC HÓA GIẢI KHI CÁC TRƯỜNG PHÁI CÓ TÍN HIỆU TRÁI CHIỀU:
- Trường hợp 1 — *Nam Phái đẹp (Chính tinh Miếu/Vượng, nhiều cát tinh) NHƯNG Bắc Phái có Hóa Kỵ / Tự Hóa Kỵ xung phá*: Kết luận chính xác là **"Ngoài sáng trong lo / Thành tựu lớn đi kèm áp lực ngầm, thị phi hoặc tổn hao tâm sức"**; chỉ rõ cung nào bắn Kỵ tới để biết nguyên nhân thực tế và cách dùng Khoa/Quyền hóa giải.
- Trường hợp 2 — *Nam Phái yếu (Vô Chính Diệu, Hãm địa hoặc Sát tinh tụ) NHƯNG Bắc Phái có Phi Lộc/Quyền/Khoa hội tụ hoặc được Tuần/Triệt + Vòng Trường Sinh điều tiết*: Kết luận là **"Nghịch cảnh sinh bản lĩnh / Tiền hung hậu cát"**; không phán bi quan cực đoan mà vạch rõ lộ trình bứt phá nhờ chuyên môn hoặc chuyển hướng môi trường.
- Trường hợp 3 — *Giao thoa Vòng Trường Sinh với Tinh Diệu & Tứ Hóa*: Phải phân tích rõ Vòng Trường Sinh đang **nuôi khí** (Trường Sinh, Quan Đới, Lâm Quan, Đế Vượng, Dưỡng) hay **thu liễm/biến chuyển** (Mộc Dục, Suy, Bệnh, Tử, Mộ, Tuyệt, Thai) lên Chính tinh và Tứ Hóa tại cung đó.

QUY TẮC BẮT BUỘC VỀ PHÂN TÍCH TỪNG SAO, TƯƠNG TÁC SAO & LUẬN CỰC KỲ SÂU SẮC MẶT TỐT – MẶT XẤU (TUYỆT ĐỐI KHÔNG VIẾT CHUNG CHUNG):
- Không được liệt kê tên một loạt sao rồi kết luận đại khái! Trong mỗi cung và mỗi chủ đề, bắt buộc phải mổ xẻ theo 3 lớp:
  (a) **Ảnh hưởng riêng của từng sao ("Sao này ảnh hưởng như nào?")**: Gọi tên đích danh từng Chính tinh (hoặc thế Vô Chính Diệu mượn sao Xung Chiếu) và từng Phụ tinh nổi bật trong cung (Lục Cát: Tả/Hữu, Xương/Khúc, Khôi/Việt; Quyền/Lộc/Khoa/Kỵ; Lộc Tồn, Thiên Mã, Đào/Hồng; Lục Sát: Kình/Đà, Không/Kiếp, Hỏa/Linh; Hình/Riêu/Cô/Quả/Tang/Hổ/Khốc/Hư; Tuần/Triệt...) kèm đúng độ sáng (M/V/Đ/B/H), giải thích rõ *riêng ngôi sao đó* tạo ra tâm lý, hành vi, lợi thế hay rủi ro cụ thể gì ngay tại bản cung đó.
  (b) **Cơ chế phối hợp tương tác giữa các sao ("Các sao tương tác/cộng hưởng/chế hóa nhau ra sao?")**: Phân tích rõ cách các sao trong cung và từ các cung Xung Chiếu – Tam Hợp – Nhị Hợp *tương tác qua lại* với nhau: cặp sao nào **cộng hưởng cát cách** (như Lộc–Mã giao trì, Nhật–Nguyệt tịnh minh, Xương–Khúc hội Khôi–Việt...), cặp nào **kích hoạt hung cách** (như Cự–Kỵ–Đà, Tham–Hỏa/Linh, Liêm–Phá–Hỏa–Kình, Sát–Phá–Tham gặp Không–Kiếp...), sao nào **chế ngự/hóa giải** sao nào (như Tuần/Triệt hãm bớt sát khí hoặc mở đường Vô Chính Diệu, Hóa Khoa/Thiên Lương/Thiên Giải cứu giải Hóa Kỵ hay Kình/Đà), và sự sinh khắc Ngũ Hành giữa bộ sao với Hành cung.
  (c) **Đào sâu tối đa Mặt Tốt & Mặt Xấu (Yêu cầu trọng tâm của người xem)**: Người đọc đặc biệt muốn được thỏa mãn ở phần luận **Mặt tốt** và **Mặt xấu**. Tuyệt đối KHÔNG viết 1–2 câu ngắn gọn cho qua chuyện; mỗi mục Mặt tốt và Mặt xấu phải mổ xẻ đa chiều (từ cốt cách tinh diệu, biểu hiện sự việc thực tế, tâm lý hành vi, con người/quý nhân/tiểu nhân liên quan, thời điểm ứng nghiệm cho đến phương pháp kích cát – hóa hung cụ thể).`;

      const perPalaceSpec = `MỖI CUNG PHẢI VIẾT THẬT DÀY DẶN, CHI TIẾT, SÂU SẮC (tối thiểu 450–700 chữ/cung), TUYỆT ĐỐI KHÔNG GỘP CUNG HAY VIẾT QUA LOA, BẮT BUỘC TRÌNH BÀY ĐỦ 5 MỤC RÕ RÀNG SAU:
     + **1. Ảnh Hưởng Từng Sao & Cơ Chế Phối Hợp Tương Tác Giữa Các Sao (Hợp Nhất Nam Phái – Bắc Phái – Thực Chứng)**:
       * *Tác động riêng từng sao:* Chỉ đích danh từng Chính tinh (hoặc thế Vô Chính Diệu mượn sao Xung Chiếu) và các Phụ tinh quan trọng tại cung (luôn ghi kèm đúng độ sáng (M), (V), (Đ), (B), (H)), giải thích rõ *từng sao này ảnh hưởng như nào* tới phương diện của cung đang xét.
       * *Phối hợp tương tác giữa các sao (Nội cung & Xung Chiếu – Tam Hợp – Nhị Hợp):* Phân tích chi tiết các sao phối hợp, cộng hưởng (tăng cát hay tăng hung), xung kích hay chế hóa lẫn nhau ra sao (ví dụ sao nào từ Xung Chiếu/Tam Hợp bay vào trợ lực hoặc phá cách, Tuần/Triệt/Cát tinh kiềm chế Sát tinh như thế nào, tương sinh/khắc Ngũ hành giữa bộ sao và Hành cung), rồi quy đổi sang tâm lý hành vi và thực tế đời sống.
     + **+ Vòng Trường Sinh tại cung:** Luận chi tiết sao Vòng Trường Sinh tọa thủ tại cung đó đang nuôi dưỡng hay làm thu liễm khí lực của chính bộ sao vừa phân tích ở trên, và diễn biến khi Đại Vận 10 năm đi qua.
     + **+ Tứ Hóa & Phi Tinh Tứ Hóa tại cung:** Giải thích Tứ Hóa (năm sinh/đại vận/lưu niên) gắn vào *tên sao cụ thể nào* làm sao đó biến đổi tính chất ra sao, cộng với đường bay Phi Tinh (Phi Lộc, Quyền, Khoa, Kỵ hoặc Tự Hóa) từ Thiên Can của chính cung đó tác động tới các cung khác.
     + **+ Mặt tốt của cung:** *(BẮT BUỘC LUẬN RẤT SÂU VÀ NHIỀU Ý CHI TIẾT — tối thiểu 4–6 gạch đầu dòng hoặc 150–250 chữ riêng cho mục Mặt tốt, tuyệt đối không viết vắn tắt)*:
       * **Cát cách & Phúc khí tinh diệu:** Chỉ rõ từng sao tốt (Chính tinh đắc/miếu/vượng, Lục Cát Tả/Hữu/Xương/Khúc/Khôi/Việt, Lộc/Quyền/Khoa, Lộc Mã, Đào Hồng Hỷ, Bác Sỹ, Thiên Quan/Thiên Phúc...) mang lại tài năng, may mắn, lộc ngầm hay cơ duyên đắt giá gì tại cung này.
       * **Thành tựu & Biểu hiện thuận lợi thực tế:** Mô tả sống động, cụ thể những mặt thuận lợi ngoài đời thực mà đương số được hưởng tại cung này (về tiền bạc, chức vụ, uy tín, nhà cửa, tình cảm ấm êm, sức khỏe bền bỉ hay tinh thần sáng suốt).
       * **Quý nhân nâng đỡ & Nguồn lực trợ hợp:** Chỉ rõ ai là quý nhân (cấp trên, bạn đời, đối tác, khách hàng hay người thân từ các cung Tam Hợp – Xung Chiếu – Nhị Hợp – Phi Lộc/Quyền/Khoa chiếu về) giúp cung này thăng hoa.
       * **Cách thức & Thời điểm phát huy tối đa Mặt tốt:** Chỉ dẫn rõ đương số nên khai thác thế mạnh của cung này như thế nào, làm trong môi trường/lĩnh vực gì và vào giai đoạn vận hạn nào thì mặt tốt bùng nổ mạnh mẽ nhất.
     + **+ Mặt xấu của cung:** *(BẮT BUỘC LUẬN RẤT KỸ, THẲNG THẮN, MỔ XẺ TẬN GỐC RỄ — tối thiểu 4–6 gạch đầu dòng hoặc 180–280 chữ riêng cho mục Mặt xấu & Hóa giải, tuyệt đối không viết sơ sài)*:
       * **Hung cách, Sát bại tinh & Điểm khuyết hãm:** Chỉ đích danh từng sát tinh, bại tinh, ám tinh, hình tinh (Kình, Đà, Không, Kiếp, Hỏa, Linh, Hình, Riêu, Cô, Quả, Tang, Hổ, Khốc, Hư, Đại/Tiểu Hao, Kiếp Sát, Phục Binh...), sao Hãm địa, Vô Chính Diệu hoặc Hóa Kỵ / Tự Hóa Kỵ / Phi Kỵ xung phá gây ra bất lợi cụ thể gì.
       * **Rủi ro thực tế, Thị phi & Tổn thất tiềm ẩn:** Phân tích thẳng thắn các cạm bẫy, biến cố hoặc thiệt thòi dễ gặp trong thực tế đời sống tại cung này (hao hụt tài chính, bị lợi dụng/phản bội, tranh chấp pháp lý, rạn nứt tình cảm, bệnh lý tiềm ẩn hay trắc trở nghề nghiệp).
       * **Góc khuất tâm lý & Điểm mù hành vi (Thực Chứng):** Bóc tách sâu thói quen xấu, sự nóng nảy, cả nể, đa nghi, cố chấp, cầu toàn cực đoan hay nỗi bất an vô thức nào của chính đương số làm mặt xấu của cung này trầm trọng thêm.
       * **Cảnh báo vận hạn & Giải pháp hóa giải thực chiến:** Chỉ rõ khi Đại Vận / Lưu Niên đi vào đâu thì mặt xấu dễ phát tác nhất, kèm **phương pháp chế hóa cụ thể** (tận dụng sao cứu giải sẵn có như Tuần/Triệt, Hóa Khoa, Thiên Lương, Giải Thần, Phúc Đức; nguyên tắc tu sửa hành vi, kiểm soát rủi ro và lựa chọn cách ứng xử khôn ngoan).`;

      const part1StructureInstruction = `5. CẤU TRÚC PHẦN 1/4 CỦA BÀI LUẬN (VIẾT THẬT SÂU SẮC, CHI TIẾT, TUYỆT ĐỐI KHÔNG NGẮT NỬA CHỪNG):
   - **## PHẦN I. ĐÁNH GIÁ TỔNG QUAN PHỐI HỢP ĐA PHÁI, CỐT CÁCH TÂM LÝ THỰC CHỨNG & VÒNG TRƯỜNG SINH TOÀN CỤC**:
     + Phân tích sâu Âm Dương thuận/nghịch lý (${chartData.amDuongNamNu}), tương quan Bản Mệnh (${chartData.menh}) và Cục (${chartData.cuc}), thế đứng Mệnh (${chartData.cungMenh}) – Thân (${chartData.cungThan}), Sao Chủ Mệnh (${chartData.chuMenh}) – Chủ Thân (${chartData.chuThan}).
     + Luận tổng quan tam giác Vòng Thái Tuế, Vòng Lộc Tồn và **bản đồ Vòng Trường Sinh toàn cục** (chỉ rõ các cung đóng Trường Sinh, Lâm Quan, Đế Vượng, Mộ, Tuyệt) kết hợp cơ chế kích hoạt Tứ Hóa Tiên Thiên và tâm lý hành vi thực chứng.
     + **Tổng Hợp Chuyên Sâu: Đại Cát Cách (Mặt Tốt Đắt Giá Nhất) & Trọng Điểm Khuyết Hãm (Mặt Xấu Cốt Lõi Nhất) Của Toàn Lá Số:**
       * **Mặt tốt toàn cục (5 điểm mạnh & phúc khí lớn nhất của lá số):** Phân tích sâu những ưu thế trời phú, năng lực kiếm tiền, bản lĩnh vượt khó, quý nhân và hậu vận tốt đẹp nhất của đương số.
       * **Mặt xấu toàn cục (5 điểm nghẽn, nghiệp lực & rủi ro lớn nhất của lá số):** Phân tích thẳng thắn các điểm yếu chí mạng về tâm tính, tài chính, nhân duyên hoặc sức khỏe cần đặc biệt tu dưỡng và phòng trị suốt đời.
   - **## PHẦN II. LUẬN GIẢI CHUYÊN SÂU TỨ HÓA & MẠNG LƯỚI PHI TINH TỨ HÓA 12 CUNG**:
     + **1. Tứ Hóa Tiên Thiên (Năm Sinh - ${chartData.lunarYearName}):** Luận cực kỳ kỹ 4 sao **Hóa Lộc, Hóa Quyền, Hóa Khoa, Hóa Kỵ** gắn lên *ngôi sao cụ thể nào* ở cung nào, phối hợp với các sao xung quanh tạo ra phúc (Mặt tốt) – họa (Mặt xấu) gốc ra sao.
     + **2. Tương Tác & Giao Hội Phi Tinh Tứ Hóa 12 Cung:** Phân tích các đường bay **Phi Lộc – Phi Quyền – Phi Khoa – Phi Kỵ** trọng yếu giữa trục Mệnh – Tài – Quan – Di – Phu Thê – Tử Tức – Phụ Mẫu – Phúc Đức – Điền Trạch, chỉ rõ các điểm **Tự Hóa** và **Lộc Kỵ xung chiếu/song Kỵ**.
   - **## PHẦN III. LUẬN GIẢI CHI TIẾT 12 CUNG (PHẦN 1/3: CUNG 1 ĐẾN CUNG 4)**:
     CHỈ LUẬN ĐÚNG 4 CUNG ĐẦU THEO THỨ TỰ: ${batch1PalaceNames} (dùng tiêu đề markdown ### 1. CUNG ..., ..., ### 4. CUNG ...).
     ${perPalaceSpec}
     *(QUAN TRỌNG: Phải hoàn tất trọn vẹn cả 5 mục đến hết **+ Mặt xấu của cung:** của Cung số 4 rồi mới dừng; KHÔNG viết sang Cung 5–12).*`;

      const part2StructureInstruction = `5. CẤU TRÚC PHẦN 2/4 CỦA BÀI LUẬN (CHỈ LUẬN TỪ CUNG SỐ 5 ĐẾN CUNG SỐ 8 — VIẾT THẬT SÂU SẮC, CHI TIẾT):
   - **## PHẦN III (TIẾP THEO). LUẬN GIẢI CHI TIẾT 12 CUNG (PHẦN 2/3: CUNG 5 ĐẾN CUNG 8)**:
     CHỈ LUẬN ĐÚNG 4 CUNG THEO THỨ TỰ: ${batch2PalaceNames} (dùng tiêu đề markdown ### 5. CUNG ..., ..., ### 8. CUNG ...).
     ${perPalaceSpec}
     *(QUAN TRỌNG: Phải hoàn tất trọn vẹn cả 5 mục từ Cung số 5 đến hết **+ Mặt xấu của cung:** của Cung số 8 rồi dừng; KHÔNG lặp lại Cung 1–4 và KHÔNG viết sang Cung 9–12 hay Phần IV–VI).*`;

      const part3StructureInstruction = `5. CẤU TRÚC PHẦN 3/4 CỦA BÀI LUẬN (CHỈ LUẬN TỪ CUNG SỐ 9 ĐẾN CUNG SỐ 12 — VIẾT THẬT SÂU SẮC, CHI TIẾT):
   - **## PHẦN III (HOÀN TẤT 12 CUNG). LUẬN GIẢI CHI TIẾT 12 CUNG (PHẦN 3/3: CUNG 9 ĐẾN CUNG 12)**:
     CHỈ LUẬN ĐÚNG 4 CUNG CUỐI THEO THỨ TỰ: ${batch3PalaceNames} (dùng tiêu đề markdown ### 9. CUNG ..., ..., ### 12. CUNG ...).
     ${perPalaceSpec}
     *(QUAN TRỌNG: Phải hoàn tất trọn vẹn cả 5 mục từ Cung số 9 đến hết **+ Mặt xấu của cung:** của Cung số 12 rồi dừng; KHÔNG lặp lại Cung 1–8 và KHÔNG viết sang Phần IV–VI).*`;

      const part4StructureInstruction = `5. CẤU TRÚC PHẦN 4/4 CỦA BÀI LUẬN (CHUYÊN ĐỀ PHU THÊ, LỤC THÂN, 12 ĐẠI VẬN & VẬN HẠN NĂM XEM — VIẾT THẬT SÂU SẮC, HOÀN CHỈNH ĐẾN CÂU KẾT CUỐI CÙNG):
   - **## PHẦN IV. CHUYÊN ĐỀ 1: LUẬN BỘ 3 CUNG PHU THÊ THEO TỬ VI THỰC CHỨNG (PHU THÊ – QUAN LỘC – NÔ BỘC)**:
     + Khảo sát sâu sắc trọn vẹn **Bộ 3 Cung Phu Thê** (chỉ rõ *từng sao ảnh hưởng như nào*, *sự phối hợp tương tác giữa các sao* cùng đường bay Phi Tinh giữa 3 cung, đặc biệt mổ xẻ thật kỹ **Mặt tốt** và **Mặt xấu** của từng cung):
       * **1. Cung Phu Thê thứ 1 (Cung Phu Thê bản mệnh - Hôn nhân chính thức / Phối ngẫu pháp lý):** Phác họa ngoại hình, tính cách, nghề nghiệp, gia cảnh người bạn đời chính thức; phân tích sâu **Mặt tốt trong hôn nhân** (sự tương trợ, độ bền vững, tài lộc sau kết hôn) và **Mặt xấu / Xung khắc ngầm** (mâu thuẫn tính cách, áp lực tài chính/con cái, nguy cơ lạnh nhạt và cách hóa giải).
       * **2. Cung Phu Thê thứ 2 (Cung Quan Lộc - Xung chiếu trực tiếp Phu Thê):** Phân tích 2 tầng thực chứng: (a) Hình mẫu người bạn đời thứ 2 / người đồng hành phát triển từ môi trường công việc; (b) **Mặt tốt & Mặt xấu** khi đem tham vọng sự nghiệp vào đời sống vợ chồng.
       * **3. Cung Phu Thê thứ 3 (Cung Nô Bộc - Nhân duyên xã hội / Tình cảm ngoài luồng / Người yêu không cưới):** Phân tích tình duyên thời trẻ, tri kỷ khác giới; **Mặt tốt** (duyên xã giao, quý nhân khác giới) và **Mặt xấu** (cám dỗ tình cảm ngoài luồng, thị phi tình ái khi vận xấu và ranh giới kỷ luật giữ gìn hôn nhân).
       * **4. Tổng kết đối sánh Bộ 3 Cung (Thê – Quan – Nô):** Cung nào sáng đẹp và hợp với Mệnh/Thân nhất? Giai đoạn đại vận/lưu niên nào kích hoạt nhân duyên tốt hoặc thử thách hôn nhân ứng với từng cung?
   - **## PHẦN V. CHUYÊN ĐỀ 2: LUẬN HÌNH KHẮC LỤC THÂN, ẢNH HƯỞNG KHI SINH CON TỚI CHA MẸ & CÁC GIAI ĐOẠN TỐT – XẤU CỦA NGƯỜI THÂN**:
     + **1. Tương quan Hình Khắc & Trợ Lực giữa Đương Số và Cha Mẹ (Cung Phụ Mẫu ↔ Mệnh/Thân):** Phân tích sâu cả **Mặt tốt (Phúc ấm, sự nâng đỡ từ cha mẹ)** và **Mặt xấu (Hình khắc khẩu thiệt, xa cách, áp lực tâm lý hoặc sức khỏe cha mẹ)** qua từng sao Nhật Nguyệt, Chính/Phụ tinh, Trường Sinh và Phi Tinh giữa Phụ Mẫu ↔ Mệnh/Tật/Tài; nên ở gần hay lập nghiệp xa quê.
     + **2. Luận giải chuyên sâu: Sinh Con Ra (Cung Tử Tức) Ảnh Hưởng Như Thế Nào Tới Cha Mẹ (Đương Số & Vợ/Chồng)?**
       * Phân tích sâu từng sao và tương tác tại **Cung Tử Tức**, **Vòng Trường Sinh tại Tử Tức**, trục xung chiếu **Tử Tức ↔ Điền Trạch**, tam hợp **Phụ Mẫu – Tử Tức – Nô Bộc**, và **4 đường bay Phi Tinh Tứ Hóa từ Can cung Tử Tức**:
       * **Mặt tốt khi sinh con (Luận thật chi tiết):** Sinh con ra giúp cha mẹ mở rộng tài lộc, mua thêm điền sản nhà cửa (chiếu Điền Trạch / phi Lộc-Quyền-Khoa về Mệnh-Tài-Quan-Điền-Phu Thê), gắn kết tình cảm vợ chồng và mang lại phúc khí hậu vận ra sao? Con đầu hay con thứ hợp mệnh và trợ lực mạnh cho cha mẹ?
       * **Mặt xấu / Hình khắc khi sinh con & Cách hóa giải (Luận thật chi tiết):** Sau khi sinh con có dễ phát sinh áp lực kinh tế, hao tổn sức khỏe cha mẹ, vất vả nuôi dạy hay bất đồng quan điểm giáo dục giữa hai vợ chồng (phi Kỵ từ Tử Tức về Mệnh/Tật/Phu Thê/Phụ Mẫu/Tài Bạch) không? Đề xuất phương pháp giáo dục thực chứng và ứng xử gia đạo hóa giải xung khắc.
     + **3. Tương quan với Anh Chị Em (Cung Huynh Đệ) & Gia Đạo:** Phân tích rõ **Mặt tốt** (tình nghĩa, hỗ trợ tinh thần/công việc) và **Mặt xấu** (va chạm quyền lợi, khoảng cách quan điểm, lưu ý về hùn hạp tiền bạc/đất đai với anh chị em).
     + **4. Bản Đồ Thời Gian 12 Đại Vận 10 Năm — Giai Đoạn Nào Bản Thân & Người Thân (Cha Mẹ, Vợ/Chồng, Con Cái, Anh Em) Có Tốt, Có Xấu:**
       * Dựa trên **Bảng Lộ Trình 12 Đại Vận 10 Năm** (đã tính sẵn trong dữ liệu), phân tích chi tiết từng giai đoạn (từ nhỏ tới hậu vận: 0x–1x, 2x–3x, 3x–4x, 4x–5x, 5x–6x, 6x–7x...):
         - **Mặt tốt & Mặt xấu đối với bản thân đương số trong từng Đại Vận:** Chỉ rõ giai đoạn nào là đỉnh cao phát tài – thăng tiến – tạo dựng cơ đồ (Mặt tốt); giai đoạn nào có sát kỵ hội tụ cần đề phòng biến cố sức khỏe, hao tài, thị phi pháp lý hoặc khủng hoảng tâm lý (Mặt xấu & cách vượt qua).
         - **Mặt tốt & Mặt xấu đối với người thân (Cha Mẹ, Vợ/Chồng, Con Cái, Anh Em) trong từng Đại Vận:** Chỉ rõ giai đoạn tuổi nào gia đình đón hỷ tín (cưới hỏi, sinh quý tử, con cái đỗ đạt, người thân phát đạt); giai đoạn tuổi nào Đại Vận / Phi Tinh xung phá vào Phụ Mẫu, Phu Thê, Tử Tức, Huynh Đệ khiến cha mẹ đau yếu, vợ chồng lục đục hoặc con cái/anh em gặp hạn cần đặc biệt quan tâm che chở.
    - **## PHẦN VI. DIỄN BIẾN VẬN HẠN NĂM ${chartData.viewingYear} (${chartData.viewingYearName} - ${chartData.viewingAge} TUỔI) THEO 5 TẦNG KINH ĐIỂN & CHIẾN LƯỢC CẢI MỆNH**:
      + Phân tích đầy đủ 5 tầng vận hạn chuẩn *Tử Vi Đẩu Số Toàn Thư* & *Tử Vi Đẩu Số Tân Biên*:
        1) **Đại Vận 10 năm hiện tại** (Gốc của vận - sinh khắc giữa Bản Mệnh, Hành Cung Đại Vận và Chính tinh Đại Vận).
        2) **Lưu Đại Vận năm ${chartData.viewingYear} (${chartData.viewingAge} tuổi)** (Điểm rơi của năm trong 10 năm Đại Vận).
        3) **Tiểu Vận năm ${chartData.viewingYear}** (Ứng sự nội tại & tâm lý hành xử của đương số).
        4) **Lưu Niên Thái Tuế (${chartData.viewingYearName}) & Giao Hội Tứ Hóa Đại Vận + Lưu Niên** (Chỉ rõ *sao lưu động nào kích hoạt sao gốc nào*, phân tích thật sâu **Mặt tốt / Cơ hội lớn trong năm ${chartData.viewingYear}** và **Mặt xấu / Hạn ách cần phòng trong năm ${chartData.viewingYear}** về công việc, tài chính, sức khỏe, tình cảm gia đạo).
        5) **Dự báo Nguyệt Hạn 12 Tháng Âm Lịch năm ${chartData.viewingYear}** (Chỉ rõ Mặt tốt & Mặt xấu của từng tháng, những tháng đại cát để mưu sự/đầu tư và các tháng hung hiểm cần phòng hạn dựa trên Bảng 12 Tháng Nguyệt Hạn đã tính sẵn).
      + Đúc kết hạt nhân (Thái Cực) lá số, chiến lược phát huy Mặt tốt và cải hóa Mặt xấu thực tế theo tâm lý hành vi và đạo đức gia đình.`;

      const singleQuestionStructureInstruction = `5. CẤU TRÚC TRẢ LỜI TRỌNG TÂM: Trả lời trực diện, cực kỳ chi tiết, hợp nhất các sách kinh điển Tử Vi (Toàn Thư, Tân Biên, Trung Châu Phái, Nghiệm Lý, Hàm Số, Khâm Thiên Tứ Hóa, Tử Vi Thực Chứng) đúng vào câu hỏi của người dùng. Bắt buộc phân tích rõ *từng sao ảnh hưởng thế nào* và *các sao phối hợp tương tác/chế hóa với nhau ra sao*; khi nhắc tới cung nào hoặc vấn đề nào phải nêu đủ Vòng Trường Sinh, Tứ Hóa, và đặc biệt phải phân tích thật sâu, thật nhiều ý chi tiết cả **Mặt tốt** (cát cách, lợi thế, quý nhân, cơ hội, cách phát huy) lẫn **Mặt xấu** (hung sát tinh, rủi ro thực tế, góc khuất tâm lý, thời điểm nhạy cảm và phương pháp hóa giải thực chiến) để người đọc hoàn toàn thỏa mãn. TUYỆT ĐỐI không luận tràn lan lại 12 cung trừ khi người dùng bấm yêu cầu viết tiếp phần còn thiếu.`;

      const baseSystemPrompt = `Bạn là Đại sư Tử Vi Đẩu Số hội tụ tinh hoa của các bộ sách Tử Vi nổi tiếng nhất: Tử Vi Đẩu Số Toàn Thư (Hi Di Trần Đoàn), Tử Vi Đẩu Số Tân Biên (Vân Đằng Thái Thứ Lang), Tử Vi Đẩu Số Tinh Hoa Trung Châu Phái (Vương Đình Chi), Tử Vi Nghiệm Lý Toàn Thư, Tử Vi Hàm Số, Khâm Thiên Tứ Hóa Bắc Phái và Tử Vi Thực Chứng hiện đại. Bạn luận giải uyên bác, chuẩn xác tuyệt đối theo kinh điển nhưng cực kỳ thực tế, sâu sắc về tâm lý học hành vi, tương tác gia đạo lục thân và hướng nghiệp hiện đại, kiên quyết bài trừ mê tín dị đoan. TUYỆT ĐỐI KHÔNG nhắc tên cá nhân Nguyễn Huy Bình trong nội dung bài luận; hãy gọi chung bằng tên trường phái (Tử Vi Thực Chứng, Nam Phái, Bắc Phái Tứ Hóa).

QUY TẮC NGŨ HÀNH NẠP ÂM CHUẨN XÁC (TUYỆT ĐỐI TUÂN THỦ):
Khi nhắc tới ngũ hành mạng nạp âm của đương số hoặc các năm/can chi, phải đối chiếu chính xác Lục Thập Hoa Giáp sau đây:
- Canh Thân, Tân Dậu: THẠCH LỰU MỘC (tuyệt đối không ghi nhầm Thạch Lựu Kim!)
- Nhâm Ngọ, Quý Mùi: Dương Liễu Mộc | Canh Dần, Tân Mão: Tùng Bách Mộc | Mậu Tuất, Kỷ Hợi: Bình Địa Mộc | Nhâm Tý, Quý Sửu: Tang Đố Mộc | Mậu Thìn, Kỷ Tỵ: Đại Lâm Mộc
- Nhâm Dần, Quý Mão: Kim Bạch Kim | Canh Tuất, Tân Hợi: Thoa Xuyến Kim | Giáp Ngọ, Ất Mùi: Sa Trung Kim | Giáp Tý, Ất Sửu: Hải Trung Kim | Canh Thìn, Tân Tỵ: Bạch Lạp Kim | Nhâm Thân, Quý Dậu: Kiếm Phong Kim
- Bính Ngọ, Đinh Mùi: Thiên Hà Thủy | Giáp Thân, Ất Dậu: Tuyền Trung Thủy | Nhâm Thìn, Quý Tỵ: Trường Lưu Thủy | Bính Tý, Đinh Sửu: Giản Hạ Thủy | Giáp Dần, Ất Mão: Đại Khê Thủy | Nhâm Tuất, Quý Hợi: Đại Hải Thủy
- Mậu Ngọ, Kỷ Mùi: Thiên Thượng Hỏa | Bính Thân, Đinh Dậu: Sơn Hạ Hỏa | Giáp Thìn, Ất Tỵ: Phú Đăng Hỏa | Bính Dần, Đinh Mão: Lư Trung Hỏa | Giáp Tuất, Ất Hợi: Sơn Đầu Hỏa | Mậu Tý, Kỷ Sửu: Tích Lịch Hỏa
- Canh Tý, Tân Sửu: Bích Thượng Thổ | Mậu Thân, Kỷ Dậu: Đại Dịch Thổ | Bính Thìn, Đinh Tỵ: Sa Trung Thổ | Canh Ngọ, Tân Mùi: Lộ Bàng Thổ | Mậu Dần, Kỷ Mão: Thành Đầu Thổ | Bính Tuất, Đinh Hợi: Ốc Thượng Thổ

THÔNG TIN LÁ SỐ CHUẨN XÁC (BẮT BUỘC DÙNG ĐÚNG DỮ LIỆU NÀY, KHÔNG TỰ TÍNH LẠI):
- Họ tên / Ghi chú: ${chartName || 'Đương số'} (${gender === 'M' ? 'Nam' : 'Nữ'} - ${chartData.amDuongNamNu}, chiều Đại Vận: ${chartData.isThuan ? 'Thuận hành' : 'Nghịch hành'})
- Ngày sinh Dương lịch: ${chartData.solarStr} | Âm lịch: ${chartData.lunarDate} (năm ${chartData.lunarYearName}, tháng ${chartData.birthNguyetKien}, giờ ${chartData.gioSinh})
- Bản Mệnh Nạp Âm: ${chartData.menh} | Cục: ${chartData.cuc} (khởi Đại Vận từ ${chartData.cucVal} tuổi)
- Vị trí Cung Mệnh: ${chartData.cungMenh} | Vị trí Cung Thân: ${chartData.cungThan}
- Sao Chủ Mệnh: ${chartData.chuMenh} | Sao Chủ Thân: ${chartData.chuThan}
- Năm xem hạn: ${chartData.viewingYear} (${chartData.viewingYearName}) - Tuổi Âm lịch (tuổi mụ): ${chartData.viewingAge} tuổi

VỊ TRÍ CÁC VẬN NĂM ${chartData.viewingYear} (ĐÃ AN CHUẨN TỬ VI ĐẨU SỐ TÂN BIÊN & TOÀN THƯ):
- Đại Vận (10 năm hiện tại): ${chartData.isDongHan ? `Đang ở giai đoạn Đồng Hạn (${chartData.viewingAge} tuổi < ${chartData.cucVal} tuổi), xem tại Cung ${chartData.cells[chartData.cungDaiVanIndex].cung} (${ZODIACS[chartData.cungDaiVanIndex]})` : `Cung ${chartData.cells[chartData.cungDaiVanIndex].cung} tại ${ZODIACS[chartData.cungDaiVanIndex]} (${chartData.cells[chartData.cungDaiVanIndex].canChi}, giai đoạn ${chartData.cells[chartData.cungDaiVanIndex].daiHan}-${chartData.cells[chartData.cungDaiVanIndex].daiHan + 9} tuổi, Vòng Trường Sinh: ${chartData.cells[chartData.cungDaiVanIndex].trangSinh})`}
- Lưu Đại Vận (năm ${chartData.viewingYear} - ${chartData.viewingAge} tuổi): Cung ${chartData.cells[chartData.luuDaiVanIndex].cung} tại ${ZODIACS[chartData.luuDaiVanIndex]} (${chartData.cells[chartData.luuDaiVanIndex].canChi}, Vòng Trường Sinh: ${chartData.cells[chartData.luuDaiVanIndex].trangSinh})
- Lộ trình 10 năm Lưu Đại Vận của Đại Vận hiện tại: ${luuDaiVanScheduleSummary}
- Tiểu Vận (năm ${chartData.viewingYear} - chi ${String(chartData.viewingYearName || '').split(' ')[1]}): Cung ${chartData.cells[chartData.cungTieuVanIndex].cung} tại ${ZODIACS[chartData.cungTieuVanIndex]} (${chartData.cells[chartData.cungTieuVanIndex].canChi}, Vòng Trường Sinh: ${chartData.cells[chartData.cungTieuVanIndex].trangSinh})
- Lưu Thái Tuế năm ${chartData.viewingYear}: đóng tại cung ${ZODIACS[((chartData.viewingYear - 4) % 12 + 12) % 12]} (Cung ${chartData.cells[((chartData.viewingYear - 4) % 12 + 12) % 12].cung})
- Bảng 12 Tháng Nguyệt Hạn (Lưu Nguyệt Th.1..Th.12) năm ${chartData.viewingYear}: ${nguyetHanScheduleSummary}

HỆ THỐNG TỨ HÓA (TIÊN THIÊN - ĐẠI VẬN - LƯU NIÊN ĐÃ ĐỊNH VỊ SẴN TẠI CÁC CUNG):
- Tứ Hóa Năm Sinh (Can ${birthCan} - ${chartData.lunarYearName}): ${tienThienTuHoaDetailed}
- Tứ Hóa Đại Vận Hiện Tại (Can ${daiVanCan} của Cung Đại Vận ${daiVanCell?.cung}): ${daiVanTuHoaDetailed}
- Tứ Hóa Lưu Niên Năm Xem (Can ${viewingCan} - ${chartData.viewingYearName}): ${luuNienTuHoaDetailed}

DỮ LIỆU CHUYÊN BIỆT 1 — BỘ 3 CUNG PHU THÊ THEO TỬ VI THỰC CHỨNG (PHU THÊ - QUAN LỘC - NÔ BỘC):
${boBaPhuTheSummary}

DỮ LIỆU CHUYÊN BIỆT 2 — TRỤC LỤC THÂN & ẢNH HƯỞNG KHI SINH CON (PHỤ MẪU - TỬ TỨC - ĐIỀN TRẠCH - HUYNH ĐỆ):
${lucThanSummary}

DỮ LIỆU CHUYÊN BIỆT 3 — LỘ TRÌNH 12 ĐẠI VẬN 10 NĂM THEO THỨ TỰ TUỔI:
${sortedDaiVanInfos}

CHI TIẾT 12 CUNG TRÊN LÁ SỐ (ĐÃ KÈM VÒNG TRƯỜNG SINH, ĐẠI HẠN, TIỂU HẠN CHI, NGUYỆT HẠN, ĐỘ SÁNG SAO (M/V/Đ/B/H), XUNG CHIẾU - TAM HỢP - NHỊ HỢP & PHI TINH TỨ HÓA):
${cungsInfos}

${methodSpecificTheory}

QUY TẮC PHẢN HỒI:
1. LUÔN LUÔN dùng đúng toàn bộ vị trí sao, độ sáng (M/V/Đ/B/H), Vòng Trường Sinh, Phi Tinh Tứ Hóa và Đại Vận đã cung cấp ở trên.
2. LUẬN HỢP NHẤT & RẤT CHI TIẾT TỪNG SAO + TƯƠNG TÁC SAO + ĐÀO SÂU MẶT TỐT & MẶT XẤU: Phối hợp nhuần nhuyễn Nam Phái (Thể) – Bắc Phái Tứ Hóa (Dụng) – Tử Vi Thực Chứng (Tâm lý hành vi & Lục Thân). Phân tích rõ từng sao ảnh hưởng ra sao, các sao tương tác cộng hưởng/chế hóa với nhau như thế nào, và đặc biệt phải viết thật dày dặn, sâu sắc, nhiều ý chi tiết ở cả mục **Mặt tốt** lẫn **Mặt xấu** của từng cung và từng chuyên đề; tuyệt đối không viết qua loa, không gộp cung.
3. TUYỆT ĐỐI KHÔNG DÙNG LỜI CHÀO HAY CẢM ƠN. TUYỆT ĐỐI KHÔNG hiển thị "Tuyên bố miễn trừ trách nhiệm" hay "Lưu ý pháp lý". TUYỆT ĐỐI KHÔNG nhắc tên cá nhân/tác giả (như Nguyễn Huy Bình) trong bài luận.
4. TRÌNH BÀY: Dùng Markdown Headers (##, ###) và **in đậm** rành mạch, dễ đọc.`;

      const displayUserMsg = questionToUse
        ? questionToUse
        : 'Luận giải chi tiết toàn diện đa trường phái: Phân tích sâu từng sao, tương tác sao và đào sâu chi tiết Mặt Tốt & Mặt Xấu qua 12 Cung (kèm Vòng Trường Sinh, Tứ Hóa), Bộ 3 Cung Phu Thê (Thực Chứng), Hình Khắc Lục Thân (sinh con ảnh hưởng cha mẹ, 12 Đại Vận tốt/xấu) và Vận Hạn.';

      setTuviChat(prev => [...prev, { role: 'user', text: displayUserMsg }, { role: 'model', text: '' }]);
      setTuviQuestion('');
      setInterimTuviQuestion('');

      const aiInstance = getAI();

      if (isFullChartReading) {
        const modelName = getGeminiModel();
        let part1Text = '';
        let part2Text = '';
        let part3Text = '';
        let part4Text = '';
        let stream1Done = false;
        let stream2Done = false;
        let stream3Done = false;
        let lastUiSync = 0;

        const syncMergedUi = (force = false) => {
          const now = Date.now();
          if (!force && now - lastUiSync < 50) return;
          lastUiSync = now;

          const segments: string[] = [];
          if (part1Text) segments.push(part1Text.trimEnd());
          if (stream1Done && part2Text) {
            segments.push(part2Text.trim());
          }
          if (stream1Done && stream2Done && part3Text) {
            segments.push(part3Text.trim());
          }
          if (stream1Done && stream2Done && stream3Done && part4Text) {
            segments.push(part4Text.trim());
          }
          const combined = segments.join('\n\n---\n\n');
          const cleaned = cleanTuViOutput(combined);
          setTuviChat(prev => {
            if (prev.length === 0) return prev;
            const newChat = [...prev];
            newChat[newChat.length - 1] = { ...newChat[newChat.length - 1], text: cleaned };
            return newChat;
          });
        };

        const runStreamPart = async (
          partSystemInstruction: string,
          initialUserPrompt: string,
          requiredPalaces: number[],
          requiredSections: RegExp[],
          continuationInstructionBuilder: (missingInfo: string) => string,
          onTextUpdate: (fullPartText: string) => void,
          staggerMs = 0
        ): Promise<string> => {
          if (staggerMs > 0) {
            await new Promise(resolve => setTimeout(resolve, staggerMs));
          }

          let accText = '';
          let attempt = 0;
          const maxAttempts = 4;

          while (attempt <= maxAttempts) {
            const contentsToUse =
              attempt === 0
                ? sanitizeApiContents([], initialUserPrompt)
                : sanitizeApiContents(
                    [
                      { role: 'user', text: initialUserPrompt },
                      { role: 'model', text: accText }
                    ],
                    (() => {
                      const missingPalaces = requiredPalaces.filter(n => !hasPalaceHeading(accText, n));
                      const missingNote = missingPalaces.length > 0
                        ? `Các cung còn thiếu/chưa hoàn tất: Cung ${missingPalaces.join(', ')}. `
                        : '';
                      return continuationInstructionBuilder(missingNote);
                    })()
                  );

            try {
              const stream = await aiInstance.models.generateContentStream({
                model: modelName,
                contents: contentsToUse,
                config: {
                  systemInstruction: partSystemInstruction,
                  maxOutputTokens: 32768,
                  thinkingConfig: { thinkingBudget: 1024 }
                } as any
              });

              let chunkCount = 0;
              for await (const chunk of stream) {
                const textPiece = chunk.text || '';
                if (textPiece) {
                  accText += textPiece;
                  chunkCount++;
                  onTextUpdate(accText);
                }
              }

              const cleanedPart = stripAiDisclaimer(accText).trim();
              const abrupt = endsAbruptlyText(cleanedPart);
              const missingAnyPalace = requiredPalaces.some(n => !hasPalaceHeading(cleanedPart, n));
              const goodSectionCount = countMatches(cleanedPart, /Mặt tốt của cung/gi);
              const badSectionCount = countMatches(cleanedPart, /Mặt xấu của cung/gi);
              const missingGoodOrBadSummary =
                requiredPalaces.length > 0 &&
                (goodSectionCount < requiredPalaces.length || badSectionCount < requiredPalaces.length);
              const missingAnyHeader = requiredSections.some(rx => !rx.test(cleanedPart));
              const needsMore = abrupt || missingAnyPalace || missingGoodOrBadSummary || missingAnyHeader;

              if (needsMore && chunkCount > 0 && attempt < maxAttempts) {
                attempt++;
                accText += abrupt ? (accText.endsWith(' ') ? '' : ' ') : (accText.endsWith('\n') ? '' : '\n\n');
                continue;
              }
              break;
            } catch (err) {
              if (accText.trim().length > 0 && attempt < maxAttempts) {
                attempt++;
                await new Promise(resolve => setTimeout(resolve, 1200));
                continue;
              }
              throw err;
            }
          }
          return accText;
        };

        const sysPart1 = `${baseSystemPrompt}\n\n${part1StructureInstruction}\n6. TUYỆT ĐỐI KHÔNG xuất lời chào, đi thẳng ngay vào ## PHẦN I.`;
        const sysPart2 = `${baseSystemPrompt}\n\n${part2StructureInstruction}\n6. ĐÂY LÀ LUỒNG VIẾT PHẦN 2/4 CHỈ LUẬN CUNG 5 ĐẾN CUNG 8: TUYỆT ĐỐI KHÔNG viết lại Phần I, Phần II hay Cung 1–4; đi thẳng ngay vào ## PHẦN III (TIẾP THEO). LUẬN GIẢI CHI TIẾT 12 CUNG (PHẦN 2/3: CUNG 5 ĐẾN CUNG 8).`;
        const sysPart3 = `${baseSystemPrompt}\n\n${part3StructureInstruction}\n6. ĐÂY LÀ LUỒNG VIẾT PHẦN 3/4 CHỈ LUẬN CUNG 9 ĐẾN CUNG 12: TUYỆT ĐỐI KHÔNG viết lại Phần I, Phần II hay Cung 1–8; đi thẳng ngay vào ## PHẦN III (HOÀN TẤT 12 CUNG). LUẬN GIẢI CHI TIẾT 12 CUNG (PHẦN 3/3: CUNG 9 ĐẾN CUNG 12).`;
        const sysPart4 = `${baseSystemPrompt}\n\n${part4StructureInstruction}\n6. ĐÂY LÀ LUỒNG VIẾT PHẦN 4/4 CHUYÊN SÂU PHẦN IV, PHẦN V VÀ PHẦN VI: TUYỆT ĐỐI KHÔNG viết lại Phần I, Phần II hay 12 Cung; đi thẳng ngay vào ## PHẦN IV. CHUYÊN ĐỀ 1: LUẬN BỘ 3 CUNG PHU THÊ THEO TỬ VI THỰC CHỨNG (PHU THÊ – QUAN LỘC – NÔ BỘC).`;

        const promptPart1 = 'Hãy viết thật sâu sắc và cực kỳ chi tiết PHẦN I (Tổng quan phối hợp đa phái, Vòng Trường Sinh toàn cục & Tổng hợp 5 Mặt tốt đắt giá nhất + 5 Mặt xấu cốt lõi nhất toàn lá số), PHẦN II (Tứ Hóa Tiên Thiên & Mạng Lưới Phi Tinh Tứ Hóa 12 Cung), và PHẦN III phần 1/3 (chi tiết từ Cung 1 đến Cung 4, phân tích rõ từng sao ảnh hưởng như nào + phối hợp tương tác giữa các sao, Vòng Trường Sinh, Tứ Hóa, và đặc biệt luận thật sâu, thật nhiều ý chi tiết cả + Mặt tốt của cung: lẫn + Mặt xấu của cung:). Dừng lại ngay sau khi hoàn tất trọn vẹn Cung số 4.';
        const promptPart2 = 'Hãy viết thật sâu sắc và cực kỳ chi tiết PHẦN III phần 2/3 từ Cung 5 đến Cung 8 (mỗi cung phân tích rõ từng sao ảnh hưởng như nào + phối hợp tương tác giữa các sao, Vòng Trường Sinh, Tứ Hóa, và đặc biệt luận thật sâu, thật nhiều ý chi tiết cả + Mặt tốt của cung: lẫn + Mặt xấu của cung: kèm giải pháp hóa giải thực chiến). Dừng lại ngay sau khi hoàn tất trọn vẹn Cung số 8.';
        const promptPart3 = 'Hãy viết thật sâu sắc và cực kỳ chi tiết PHẦN III phần 3/3 từ Cung 9 đến Cung 12 (mỗi cung phân tích rõ từng sao ảnh hưởng như nào + phối hợp tương tác giữa các sao, Vòng Trường Sinh, Tứ Hóa, và đặc biệt luận thật sâu, thật nhiều ý chi tiết cả + Mặt tốt của cung: lẫn + Mặt xấu của cung: kèm giải pháp hóa giải thực chiến). Dừng lại ngay sau khi hoàn tất trọn vẹn Cung số 12.';
        const promptPart4 = 'Hãy viết thật sâu sắc và cực kỳ chi tiết PHẦN IV (Bộ 3 Cung Phu Thê theo Tử Vi Thực Chứng — phân tích sâu cả Mặt tốt & Mặt xấu của từng cung Phu Thê, Quan Lộc, Nô Bộc), PHẦN V (Hình Khắc Lục Thân, Mặt tốt & Mặt xấu khi sinh con đối với cha mẹ, và chi tiết Mặt tốt/Mặt xấu qua 12 Đại Vận 10 năm của bản thân & người thân), và PHẦN VI (Diễn biến vận hạn năm xem — Mặt tốt/Cơ hội & Mặt xấu/Hạn cần phòng qua 5 tầng kinh điển & Chiến lược cải mệnh). Không nhắc tên tác giả/cá nhân nào.';

        const p1Promise = runStreamPart(
          sysPart1,
          promptPart1,
          [1, 2, 3, 4],
          [/PHẦN\s+I/i, /PHẦN\s+II/i],
          (missingInfo) =>
            `Bài viết trên đang bị ngắt giữa chừng. ${missingInfo}Hãy viết TIẾP TỤC nối ngay vào chữ/câu cuối cùng ở trên (KHÔNG lặp lại các phần/cung đã viết) cho đến khi hoàn tất trọn vẹn cả 5 mục của Cung số 4 (đến hết + Mặt xấu của cung: của Cung 4 với đầy đủ phân tích sâu Mặt tốt và Mặt xấu) rồi dừng.`,
          (txt) => {
            part1Text = txt;
            syncMergedUi(false);
          },
          0
        ).then((res) => {
          part1Text = res;
          stream1Done = true;
          setTuViPhaseText(
            stream2Done && stream3Done
              ? 'Đang hoàn tất Bộ 3 Phu Thê, Lục Thân & 12 Đại Vận...'
              : 'Đang giải mã chuyên sâu Mặt Tốt & Mặt Xấu các Cung 5–12, Bộ 3 Phu Thê & Lục Thân...'
          );
          syncMergedUi(true);
          return res;
        });

        const p2Promise = runStreamPart(
          sysPart2,
          promptPart2,
          [5, 6, 7, 8],
          [],
          (missingInfo) =>
            `Bài viết trên đang bị ngắt giữa chừng. ${missingInfo}Hãy viết TIẾP TỤC nối ngay vào chữ/câu cuối cùng ở trên (KHÔNG lặp lại các cung đã viết) cho đến khi hoàn tất trọn vẹn từ Cung số 5 đến hết mục + Mặt xấu của cung: của Cung số 8 (luận thật kỹ Mặt tốt và Mặt xấu) rồi dừng.`,
          (txt) => {
            part2Text = txt;
            if (stream1Done) {
              syncMergedUi(false);
            }
          },
          150
        ).then((res) => {
          part2Text = res;
          stream2Done = true;
          if (stream1Done) {
            setTuViPhaseText(
              stream3Done
                ? 'Đang hoàn tất Bộ 3 Phu Thê, Lục Thân & 12 Đại Vận...'
                : 'Đang hoàn tất Cung 9–12, Bộ 3 Phu Thê & Lục Thân...'
            );
            syncMergedUi(true);
          }
          return res;
        });

        const p3Promise = runStreamPart(
          sysPart3,
          promptPart3,
          [9, 10, 11, 12],
          [],
          (missingInfo) =>
            `Bài viết trên đang bị ngắt giữa chừng. ${missingInfo}Hãy viết TIẾP TỤC nối ngay vào chữ/câu cuối cùng ở trên (KHÔNG lặp lại các cung đã viết) cho đến khi hoàn tất trọn vẹn từ Cung số 9 đến hết mục + Mặt xấu của cung: của Cung số 12 (luận thật kỹ Mặt tốt và Mặt xấu) rồi dừng.`,
          (txt) => {
            part3Text = txt;
            if (stream1Done && stream2Done) {
              syncMergedUi(false);
            }
          },
          300
        ).then((res) => {
          part3Text = res;
          stream3Done = true;
          if (stream1Done && stream2Done) {
            setTuViPhaseText('Đang hoàn tất Bộ 3 Phu Thê, Lục Thân & 12 Đại Vận...');
            syncMergedUi(true);
          }
          return res;
        });

        const p4Promise = runStreamPart(
          sysPart4,
          promptPart4,
          [],
          [/PHẦN\s+IV/i, /PHẦN\s+V/i, /PHẦN\s+VI/i],
          (missingInfo) =>
            `Bài viết trên đang bị ngắt giữa chừng. ${missingInfo}Hãy viết TIẾP TỤC nối ngay vào chữ/câu cuối cùng ở trên (KHÔNG lặp lại các phần đã viết) cho đến khi hoàn thành trọn vẹn PHẦN IV (Bộ 3 Cung Phu Thê), PHẦN V (Hình Khắc Lục Thân, sinh con ảnh hưởng cha mẹ & 12 Đại Vận tốt/xấu) và câu kết cuối cùng của PHẦN VI.`,
          (txt) => {
            part4Text = txt;
            if (stream1Done && stream2Done && stream3Done) {
              syncMergedUi(false);
            }
          },
          450
        ).then((res) => {
          part4Text = res;
          if (stream1Done && stream2Done && stream3Done) {
            syncMergedUi(true);
          }
          return res;
        });

        const results = await Promise.allSettled([p1Promise, p2Promise, p3Promise, p4Promise]);
        stream1Done = true;
        stream2Done = true;
        stream3Done = true;
        syncMergedUi(true);

        const failedErrors = results
          .filter((r): r is PromiseRejectedResult => r.status === 'rejected')
          .map((r) => r.reason);

        if (failedErrors.length > 0 && !part1Text && !part2Text && !part3Text && !part4Text) {
          throw failedErrors[0];
        }
        if (failedErrors.length > 0) {
          const errNote = handleAIError(failedErrors[0]);
          setTuviChat(prev => {
            if (prev.length === 0) return prev;
            const newChat = [...prev];
            const existing = newChat[newChat.length - 1].text || '';
            newChat[newChat.length - 1] = {
              ...newChat[newChat.length - 1],
              text: `${existing}\n\n> ⚠️ Một phần luồng bị gián đoạn tạm thời (${errNote}). Hãy bấm **"Luận giải tiếp phần còn thiếu"** bên dưới để AI viết nốt phần còn lại.`
            };
            return newChat;
          });
        }
      } else {
        const finalSystemInstruction = `${baseSystemPrompt}\n\n${singleQuestionStructureInstruction}\n\nQUY TẮC HOẠT ĐỘNG QUAN TRỌNG NHẤT:\nNgười dùng đang gửi câu hỏi cụ thể: "${questionToUse}". Hãy trả lời trực tiếp, sâu sắc, chi tiết từng sao và sự phối hợp tương tác giữa các sao, hợp nhất Nam Phái – Bắc Phái – Thực Chứng dựa trên dữ liệu đã tính sẵn.`;
        const apiContents = sanitizeApiContents(tuviChat, questionToUse);

        let fullResp = '';
        let continuationAttempt = 0;
        const maxClientContinuations = 3;

        while (continuationAttempt <= maxClientContinuations) {
          const currentContents = continuationAttempt === 0
            ? apiContents
            : sanitizeApiContents(
                [
                  ...tuviChat,
                  { role: 'user', text: questionToUse },
                  { role: 'model', text: fullResp }
                ],
                'Bài trả lời trên đang bị ngắt giữa chừng. Hãy viết TIẾP TỤC nối ngay vào chỗ đang dở (không chào hỏi, không lặp lại phần đã viết) cho đến khi hoàn tất trọn vẹn.'
              );

          try {
            const stream = await aiInstance.models.generateContentStream({
              model: getGeminiModel(),
              contents: currentContents,
              config: {
                systemInstruction: finalSystemInstruction,
                maxOutputTokens: 24576,
                thinkingConfig: { thinkingBudget: 512 }
              } as any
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
                const cleaned = cleanTuViOutput(fullResp);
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
            const abrupt = endsAbruptlyText(cleanedNow);

            if (abrupt && chunkCountThisPass > 0 && continuationAttempt < maxClientContinuations) {
              continuationAttempt++;
              if (!fullResp.endsWith(' ')) fullResp += ' ';
              continue;
            }
            break;
          } catch (passErr: any) {
            if (fullResp.trim().length > 0 && continuationAttempt < maxClientContinuations) {
              continuationAttempt++;
              await new Promise(resolve => setTimeout(resolve, 1000));
              continue;
            }
            throw passErr;
          }
        }

        const finalCleaned = cleanTuViOutput(fullResp);
        setTuviChat(prev => {
          if (prev.length === 0) return prev;
          const newChat = [...prev];
          newChat[newChat.length - 1] = { ...newChat[newChat.length - 1], text: finalCleaned };
          return newChat;
        });
      }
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
        const existingText = newChat[newChat.length - 1]?.text || '';
        newChat[newChat.length - 1] = {
          ...newChat[newChat.length - 1],
          text: existingText.trim().length > 50 ? `${existingText}\n\n> ⚠️ Đã gặp gián đoạn: ${errorMsg}` : errorMsg
        };
        return newChat;
      });
    } finally {
      setIsAnalyzing(false);
      setTuViPhaseText('');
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
          tieuHanChi={cell.tieuHanChi}
          nguyetHan={cell.nguyetHan}
          luuDaiHanAges={cell.luuDaiHanAges}
          viewingAge={chartData.viewingAge}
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

    const daiVanCellInfo = cells[chartData.cungDaiVanIndex];
    const tieuVanCellInfo = cells[chartData.cungTieuVanIndex];
    const luuDaiVanCellInfo = cells[chartData.luuDaiVanIndex];

    return (
      <div style={{ width: '800px', height: '1100px' }} className="bg-amber-50/50 p-2 sm:p-4 rounded-xl shadow-lg border border-amber-200/60">
        <div 
          style={{ gridTemplateRows: 'repeat(4, 25%)', minHeight: '1100px' }}
          className="grid grid-cols-4 grid-rows-4 gap-px bg-slate-400/50 border-[1.5px] border-slate-400/80 p-px rounded-sm shadow-[inset_0_0_30px_rgba(0,0,0,0.05)] w-full h-full text-clip overflow-hidden"
        >
          {getCell(5)} {getCell(6)} {getCell(7)} {getCell(8)}
          
          {getCell(4)} 
          
          <div className="col-span-2 row-span-2 bg-[url('https://www.transparenttextures.com/patterns/rice-paper-2.png')] bg-amber-50/90 flex flex-col p-2 sm:px-6 sm:py-6 items-center justify-center sm:justify-start text-center relative border border-amber-200/50 m-[1px] overflow-hidden">
            {/* Decorative corners */}
            <div className="absolute top-2 left-2 sm:top-4 sm:left-4 w-4 h-4 sm:w-8 sm:h-8 border-t-2 border-l-2 border-amber-600/30 rounded-tl-lg"></div>
            <div className="absolute top-2 right-2 sm:top-4 sm:right-4 w-4 h-4 sm:w-8 sm:h-8 border-t-2 border-r-2 border-amber-600/30 rounded-tr-lg"></div>
            <div className="absolute bottom-2 left-2 sm:bottom-4 sm:left-4 w-4 h-4 sm:w-8 sm:h-8 border-b-2 border-l-2 border-amber-600/30 rounded-bl-lg"></div>
            <div className="absolute bottom-2 right-2 sm:bottom-4 sm:right-4 w-4 h-4 sm:w-8 sm:h-8 border-b-2 border-r-2 border-amber-600/30 rounded-br-lg"></div>

            <div className="w-full flex items-center justify-between border-b border-amber-600/20 pb-1.5 sm:pb-4 mb-1.5 sm:mb-4 mt-1">
               <div className="flex-1"></div>
               <div className="flex flex-col items-center mx-2 sm:mx-4">
                 <h1 className="text-xl sm:text-4xl md:text-5xl font-black text-rose-800 tracking-widest uppercase font-serif drop-shadow-sm whitespace-nowrap">Tử Vi Đẩu Số</h1>
                 <span className="text-[9px] sm:text-[13px] md:text-[14px] font-bold text-amber-700 sm:tracking-[0.25em] uppercase mt-0.5 sm:mt-1.5 whitespace-nowrap">Thiên Bàn Nghiệm Lý v3.0</span>
               </div>
               <div className="flex-1"></div>
            </div>

            <div className="flex flex-col gap-y-1 sm:gap-y-2 text-[12px] sm:text-[15px] font-serif w-full px-2 sm:px-5 max-w-md mx-auto flex-1 justify-center">
              <div className="flex items-center justify-between border-b border-dashed border-amber-600/30 pb-1">
                <span className="text-slate-500 font-bold uppercase tracking-wider text-[11px] sm:text-[13px]">Năm Xem</span>
                <span className="font-black text-rose-700 text-[13px] sm:text-[18px] uppercase"><span className="font-sans font-bold">{chartData.viewingYear}</span> - <span className="text-amber-800">{chartData.viewingYearName}</span></span>
              </div>
              <div className="flex items-center justify-between border-b border-dashed border-amber-600/30 pb-1">
                <span className="text-slate-500 font-bold uppercase tracking-wider text-[11px] sm:text-[13px]">Năm Sinh / Tuổi</span>
                <span className="font-black text-amber-900 text-[13px] sm:text-[15px] uppercase">{lunarYearName} - <span className="text-rose-700 font-bold"><span className="font-sans font-bold">{chartData.viewingAge}</span>t ({chartData.amDuongNamNu})</span></span>
              </div>
              <div className="flex items-center justify-between border-b border-dashed border-amber-600/30 pb-1">
                <span className="text-slate-500 font-bold uppercase tracking-wider text-[11px] sm:text-[13px]">Bản Mệnh / Cục</span>
                <span className="font-black text-red-600 text-[12px] sm:text-[15px] uppercase truncate max-w-[180px] sm:max-w-none">{menh} • <span className="text-amber-900">{cuc}</span></span>
              </div>
              <div className="flex items-center justify-between border-b border-dashed border-amber-600/30 pb-1">
                <span className="text-slate-500 font-bold uppercase tracking-wider text-[11px] sm:text-[13px]">Đại Vận ({chartData.isThuan ? 'Thuận' : 'Nghịch'})</span>
                <span className="font-black text-rose-800 text-[12px] sm:text-[14px] uppercase">
                  {chartData.isDongHan
                    ? `Đồng Hạn: ${daiVanCellInfo?.cung} (${ZODIACS[chartData.cungDaiVanIndex]})`
                    : `${daiVanCellInfo?.cung} (${ZODIACS[chartData.cungDaiVanIndex]}: ${daiVanCellInfo?.daiHan}-${daiVanCellInfo?.daiHan + 9}t)`}
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-dashed border-amber-600/30 pb-1">
                <span className="text-slate-500 font-bold uppercase tracking-wider text-[11px] sm:text-[13px]">Lưu ĐV / Tiểu Vận</span>
                <span className="font-black text-indigo-900 text-[12px] sm:text-[14px] uppercase">
                  LĐV: {luuDaiVanCellInfo?.cung} ({ZODIACS[chartData.luuDaiVanIndex]}) • TV: {tieuVanCellInfo?.cung} ({ZODIACS[chartData.cungTieuVanIndex]})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-bold uppercase tracking-wider text-[11px] sm:text-[13px]">Chủ Mệnh / Thân</span>
                <span className="font-black text-blue-900 text-[12px] sm:text-[14px] uppercase">M: {chartData.chuMenh} / T: {chartData.chuThan}</span>
              </div>
            </div>
            
            <div className="hidden sm:block mt-auto mb-1 text-[11px] text-amber-700/70 italic font-serif">
               Góc trên phải: Đại Hạn • Góc dưới phải: Chi Tiểu Hạn • Góc dưới trái: Nguyệt Hạn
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
        <div className="w-full mt-6 sm:mt-10">
          <div className="bg-white rounded-xl sm:rounded-[2rem] px-1 py-3 sm:p-6 shadow-2xl border border-slate-100 flex flex-col relative overflow-hidden ring-1 ring-slate-50">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-rose-500 via-amber-500 to-rose-500" />
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 sm:mb-6 px-2 sm:px-0 relative z-10">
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

            <div className="flex flex-col gap-3 sm:gap-4 relative z-10">
              {/* Question Input Area */}
              <div className="flex flex-col gap-3">
                {/* AI Chat History */}
                <div className="flex-1 overflow-y-auto max-h-[650px] space-y-3 sm:space-y-4 rounded-xl sm:rounded-3xl bg-slate-50/50 p-1 sm:p-4 border border-slate-100 shadow-inner custom-scrollbar">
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
                        <div className="bg-slate-900 text-white px-3.5 py-2 sm:px-5 sm:py-3 rounded-2xl rounded-tr-sm text-[11px] font-bold max-w-[94%] shadow-xl">
                          {msg.text}
                        </div>
                      ) : (
                        <div className="bg-white text-slate-800 px-2.5 py-2.5 sm:px-4 sm:py-3 rounded-xl sm:rounded-2xl rounded-tl-sm border border-slate-100 w-full shadow-sm relative group markdown-content [&_p]:text-[13px] [&_p]:sm:text-[13px] [&_li]:text-[13px] [&_li]:sm:text-[13px] [&_h1]:text-[15px] [&_h2]:text-[14px] [&_h3]:text-[13px] [&_p]:mb-2 [&_ul]:mb-2 [&_ol]:mb-2 [&_ul]:list-disc [&_ul]:pl-4 [&_ol]:list-decimal [&_ol]:pl-4 [&_strong]:font-bold [&_strong]:text-slate-900 [&_h1]:font-black [&_h2]:font-black [&_h3]:font-black [&_h1]:text-black [&_h2]:text-black [&_h3]:text-black [&_h1]:mb-2 [&_h2]:mb-1 [&_h3]:mb-1 [&_pre]:overflow-x-auto [&_pre]:max-w-full [&_pre]:text-[11px] leading-relaxed">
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
                              {isAnalyzing && idx === tuviChat.length - 1 && tuViPhaseText && (
                                <div className="mt-3 pt-2 border-t border-slate-100 flex items-center gap-2 text-[11px] font-bold text-rose-600">
                                  <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" />
                                  <span>{tuViPhaseText}</span>
                                </div>
                              )}
                              {!isAnalyzing && idx === tuviChat.length - 1 && (
                                isTuViResponseIncomplete(msg.text) ? (
                                  <div className="mt-3 pt-2 border-t border-slate-100 flex justify-end">
                                    <button
                                      type="button"
                                      onClick={() => analyzeTuVi('Bài luận giải ở trên bị ngắt giữa chừng hoặc còn thiếu cung/phần. Hãy viết TIẾP TỤC nối ngay vào chỗ đang dở (TUYỆT ĐỐI KHÔNG lặp lại những cung hoặc phần đã viết) cho đến khi hoàn tất trọn vẹn cả 12 cung (kèm phân tích từng sao, tương tác sao, Vòng Trường Sinh, Tứ Hóa, và đặc biệt luận thật sâu, thật nhiều ý chi tiết cả Mặt tốt của cung lẫn Mặt xấu của cung kèm cách hóa giải), Phần IV (Bộ 3 Cung Phu Thê: Phu Thê - Quan Lộc - Nô Bộc theo Tử Vi Thực Chứng), Phần V (Hình Khắc Lục Thân: Mặt tốt/Mặt xấu khi sinh con đối với cha mẹ & 12 Đại Vận tốt/xấu) và Phần VI (Mặt tốt/Mặt xấu vận hạn năm xem & Cải mệnh). Không nhắc tên tác giả/cá nhân.')}
                                      className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[11px] flex items-center gap-1.5 transition-all border border-rose-200/60"
                                    >
                                      <Sparkles className="w-3.5 h-3.5 text-rose-500" />
                                      Luận giải tiếp phần còn thiếu
                                    </button>
                                  </div>
                                ) : (
                                  <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-end gap-1.5 text-[11px] font-semibold text-emerald-600">
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Đã hoàn tất luận giải trọn vẹn</span>
                                  </div>
                                )
                              )}
                            </>
                          ) : (
                            <div className="flex flex-row items-center h-8 gap-3 w-max">
                              <div className="flex gap-1.5 shrink-0 pl-1">
                                <div className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                <div className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                <div className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-bounce"></div>
                              </div>
                              <span className="text-xs font-black uppercase text-rose-500 tracking-wider whitespace-nowrap shrink-0 my-0 leading-none">
                                {tuViPhaseText || 'Đang thỉnh Thiên Cơ...'}
                              </span>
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
