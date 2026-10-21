import React, { useState, useEffect, useMemo, useRef, Fragment } from "react";
import { setupSpeechSynthesis, cancelSpeech, speakText as speakTextHelper } from '../lib/speech';
import { sanitizeApiContents } from "../utils/aiHelpers";
import {
  Compass,
  Sparkles,
  Search,
  Shield,
  AlertTriangle,
  Crosshair,
  Star,
  Download,
  ImageIcon,
  Book,
  MessageSquare,
  Cpu,
  Loader2,
  Send,
  BrainCircuit,
  Mic,
  Check,
  Copy,
  Volume2,
  Square,
  RotateCcw,
  X,
  FileDown,
  ZoomIn,
} from "lucide-react";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import { exportAnalysisToPDF } from "../utils/pdfExport";
import { CopyableMarkdown } from './CopyableMarkdown';
import { cleanLatexMath } from "../utils/textFormatters";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { ThaiAtEngine } from "../services/thaiAt/engine";
import { ThaiAtInput } from "../services/thaiAt/types";
import { THAI_AT_16_PALACES, BAT_MON_INFO } from "../services/thaiAt/constants";
import { Solar, Lunar } from "lunar-javascript";
import { ImageViewerModal } from "./ImageViewerModal";
import { getAI } from "../services/aiService";
import { getGeminiModel, ensureAiDisclaimer, stripAiDisclaimer, AI_DISCLAIMER_HEADER } from "../constants/ai";
import { handleAIError } from "../utils/aiErrorHandler";
import { VoiceInput } from "./VoiceInput";
import { ImageUploadInput } from "./ImageUploadInput";
import { ProcessedImage } from "../utils/imageUtils";

interface ThaiAtTabProps {
  date: { day: string; month: string; year: string } | null;
  lunarInfo: any;
  onRequireApiKey?: () => void;
}

export const ThaiAtTab: React.FC<ThaiAtTabProps> = ({ date, lunarInfo, onRequireApiKey }) => {
  const [fullName, setFullName] = useState("");

  // Leave year, month, day, and hour blank by default as requested
  const [inputDay, setInputDay] = useState("");
  const [inputMonth, setInputMonth] = useState("");
  const [inputYear, setInputYear] = useState("");
  const [isLunarInput, setIsLunarInput] = useState(false);
  const [birthTime, setBirthTime] = useState(""); 
  const [gender, setGender] = useState<"nam" | "nu">("nam"); 
  const [selectedCung, setSelectedCung] = useState<string | null>(null);
  const [thaiAtChat, setThaiAtChat] = useState<
    { role: "user" | "model"; text: string; imageInfo?: { mimeType: string; data: string } }[]
  >([]);
  const [thaiAtImage, setThaiAtImage] = useState<ProcessedImage | null>(null);
  const [viewingThaiAtImage, setViewingThaiAtImage] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [phaseText, setPhaseText] = useState("");
  const [userQuestion, setUserQuestion] = useState("");
  const [interimQuestion, setInterimQuestion] = useState("");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);
  const [validationWarning, setValidationWarning] = useState<string | null>(null);
  const reportRef = useRef<HTMLDivElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatEndRef.current && thaiAtChat.length > 0) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [thaiAtChat]);

  useEffect(() => {
    setupSpeechSynthesis();
    return () => cancelSpeech();
  }, []);

  const speakText = (text: string, index: number) => {
    if (speakingIndex === index) {
      cancelSpeech();
      setSpeakingIndex(null);
      return;
    }

    const cleaned = cleanLatexMath(text);
    speakTextHelper(
      cleaned,
      () => setSpeakingIndex(index),
      () => setSpeakingIndex(null),
      () => setSpeakingIndex(null)
    );
  };

  const handleResetThaiAtChat = () => {
    try {
      cancelSpeech();
    } catch (_) {}
    setThaiAtChat([]);
    setThaiAtImage(null);
    setUserQuestion("");
    setInterimQuestion("");
    setIsAiLoading(false);
    setCopiedIndex(null);
    setSpeakingIndex(null);
    setPhaseText("");
  };

  const isTruncatedText = (text: string): boolean => {
    if (!text) return false;
    const trimmed = text.trim();
    if (trimmed.length < 60) return false;

    const lastChar = trimmed.slice(-1);
    // Check if ends with standard terminal punctuation or closed markdown/tags
    if (/[.!?`\]}\n\)>~_]/.test(lastChar) || trimmed.endsWith("</div>") || trimmed.endsWith("</p>") || trimmed.endsWith("…") || trimmed.endsWith("...")) {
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

    // Ends with incomplete conjunction, preposition, or colon
    const endsWithIncompleteWord = /(,|-|—|–|:|\*|và|là|hoặc|như|nhưng|bởi|vì|mà|nên|tại|với|của|trong|ngoài|khi|được|cho|có|phải|gồm|bao\s+gồm|về|ở|theo|các|những|một|do)\s*$/i.test(trimmed);
    if (endsWithIncompleteWord) return true;

    // Normal sentence end with letter or number without terminal punctuation
    if (/[a-zA-Z0-9\u00C0-\u024F\u1EA0-\u1EF9]$/.test(trimmed)) {
      const lastWord = trimmed.split(/\s+/).pop() || '';
      if (lastWord.length > 1) {
        return false;
      }
    }

    return false;
  };

  const generateAIInterpretation = async (customQuestion?: string, imageToAnalyze?: ProcessedImage | null) => {
    if (isAiLoading) return;
    const targetImage = imageToAnalyze !== undefined ? imageToAnalyze : thaiAtImage;
    if (!thaiAtChart && !customQuestion && !userQuestion.trim() && !targetImage) {
      setValidationWarning("Vui lòng nhập đầy đủ ngày giờ sinh ở trên để lập quẻ, hoặc nhập câu hỏi / đính kèm hình ảnh bên dưới để Đại Tông Sư luận giải!");
      try {
        alert("Vui lòng nhập đầy đủ thông tin ngày giờ sinh, đính kèm hình ảnh hoặc nhập câu hỏi bên dưới để Đại Tông Sư luận giải!");
      } catch (_) {}
      return;
    }
    setValidationWarning(null);

    setIsAiLoading(true);

    try {
      const imageInfo = targetImage
        ? { mimeType: targetImage.mimeType, data: targetImage.base64 || (targetImage as any).base64Data }
        : null;

      const isInitialAnalysis = thaiAtChat.length === 0 && !customQuestion && !userQuestion.trim() && !targetImage;
      const isNoDate = !inputYear || !inputMonth || !inputDay;
      const currentYear = new Date().getFullYear();
      const baguaContext = typeof localStorage !== 'undefined' ? localStorage.getItem("bagua_calendar_context") || "" : "";
      
      const instructionParts = [];
      instructionParts.push("Bạn là **Đại Tông Sư Thuật Số Thái Ất Thần Kinh**, bậc thầy tinh thông cổ thư \"Thái Ất Thần Kinh\" (Nguyễn Hồng Quang, Trạng Trình Nguyễn Bỉnh Khiêm), thấu triệt đạo lý Tam Thức (Thái Ất tối cao bàn Thiên đạo & Thế vận, Kỳ Môn bàn Địa lợi, Lục Nhâm bàn Nhân sự).");
      
      if (targetImage) {
        instructionParts.push(`**QUY TẮC TỐI THƯỢNG KHI PHÂN TÍCH HÌNH ẢNH THÁI ẤT THẦN KINH (BẮT BUỘC TUÂN THỦ NGHIÊM NGẶT):**
1. **TẬP TRUNG XEM CÂU HỎI LÀ GÌ (Ở LỜI NHẮN HOẶC GHI KÈM TRÊN ẢNH):**
   - Đọc kỹ xem người dùng có đặt câu hỏi ở ô nhập chat HOẶC trên hình ảnh có kèm câu hỏi, chữ viết tay, chữ in, ghi chú hoặc khoanh tròn thắc mắc hay không.
   - BẮT BUỘC PHẢI ƯU TIÊN TRẢ LỜI TRỰC DIỆN, THẤU ĐÁO VÀ SẮC BÉN CÂU HỎI ĐÓ TRƯỚC TIÊN theo nguyên lý toán số Thái Ất Thần Kinh (Thời - Thế - Lực - Cơ, Chủ - Khách, Đắc Toán - Vô Toán, Biến Dịch & Định Vị Điểm Rơi).
2. **LUẬN TẬP TRUNG SÁT HÌNH ẢNH ĐƯỢC GỬI LÊN:**
   - Đọc chính xác các dữ liệu hiển thị trên bức ảnh (Cục số, Tích Kể, Cửu Cung, Cung vị, Tinh tú, Thần sát, Thế trận Chủ - Khách...).
   - Bám sát 100% hình ảnh gửi lên, KHÔNG luận lan man sang các nội dung không có trong ảnh.
   - Tuyệt đối KHÔNG tự động rập khuôn luận đủ 12 cung hay vẽ lại bảng Cửu Cung bài bản nếu ảnh chỉ thể hiện một phần hoặc người dùng đang hỏi một khía cạnh cụ thể.
3. **TUYỆT ĐỐI KHÔNG LẤY NGÀY GIỜ HIỆN TẠI LÀM NGÀY SINH LÁ SỐ:**
   - Nghiêm cấm lấy ngày tháng hiện tại làm ngày sinh. Mọi dữ liệu phân tích phải lấy từ hình ảnh được cung cấp.`);
      }

      if (!isInitialAnalysis) {
        instructionParts.push(`**CHUẨN MỰC TRẢ LỜI CÂU HỎI HỘI THOẠI (BẮT BUỘC TUÂN THỦ NGHIÊM NGẶT):**
1. **TRẢ LỜI ĐÚNG TRỌNG TÂM - ĐẦY ĐỦ - SÂU SẮC - ĐÚNG CHUYÊN MÔN THÁI ẤT:**
   - Tập trung 100% vào bản chất câu hỏi của người dùng (dù là câu hỏi triết lý nhân sinh, hỏi về sự nghiệp, tài vận, tình duyên, định hướng cuộc sống hay học thuật toán số Thái Ất).
   - Vận dụng lăng kính biện chứng, uyên thâm của Thái Ất Thần Kinh: **Thời - Thế - Lực - Cơ**, **Chủ - Khách**, **Đắc Toán - Vô Toán**, **Biến Dịch & Định Vị Điểm Rơi**.
   - Phân tích sắc bén, ngôn từ chuẩn mực, trí tuệ sâu sắc, có tính ứng dụng cao, luận giải rành mạch từ nguyên lý đến hành động.

2. **TUYỆT ĐỐI KHÔNG DÀI DÒNG, KHÔNG LAN MAN Ý NGOÀI LỀ:**
   - TUYỆT ĐỐI KHÔNG tự chêm vào các nội dung không liên quan (như phong thủy đặt đồ đạc phòng ốc, chuông xoay, bùa chú, thủ ấn Mật Tông, hay tự động suy diễn sang các năm khác nếu người dùng không hỏi).
   - TUYỆT ĐỐI KHÔNG tự động vẽ lại bảng Cửu Cung hay liệt kê lại 12 cung nếu câu hỏi không yêu cầu.
   - Tránh mở đầu chào hỏi rườm rà ("Chào bạn", "Như đã nói ở trên..."), hãy đi thẳng vào vấn đề.
   - Khi đã giải đáp trọn vẹn và sâu sắc câu hỏi thì KẾT THÚC DỨT KHOÁT, không kéo dài hay lặp lại các ý đã trình bày.

3. **MẠCH HỘI THOẠI:**
   - Nếu câu hỏi nối tiếp chủ đề trước: Phân tích sâu hơn vào khía cạnh người dùng quan tâm, không lặp lại phần tổng quan.
   - Nếu câu hỏi sang chủ đề mới hoặc câu hỏi triết lý: Trả lời độc lập, cô đọng, khúc chiết, chuẩn chuyên môn.`);
      } else {
        instructionParts.push("Hãy đưa ra bài luận giải lá số Thái Ất toàn diện, uyên thâm, chuẩn xác học thuật chuyên môn, giàu tính biện chứng và thực tiễn cao. Tránh sự hời hợt, không chỉ nêu tên sao mà phải phân tích 'khí tiết', 'cơ duyên', 'thế trận Chủ - Khách' và 'định hướng chuyển hóa'.");
        
        if (baguaContext) {
          instructionParts.push("[BỐ CẢNH THỜI GIAN HIỆN TẠI (LỊCH BÁT QUÁI)]:\n" + baguaContext + "\nBạn hãy kết hợp bối cảnh ngày giờ hiện tại này của Lịch Bát Quái khi bàn về cục diện toán số Thái Ất thần kinh.");
        }

        instructionParts.push("**CẤU TRÚC BÀI LUẬN GIẢI TOÀN DIỆN LÁ SỐ THÁI ẤT:**");
        instructionParts.push("  1. **Tổng Quan Cục Diện:** Phân tích sự hài hòa giữa Mệnh/Thân, Tích Kể, Cục số và Ngũ hành của ngày giờ sinh.");
        instructionParts.push("  2. **Luận Giải 12 Cung Phụ:** Luận giải sắc sảo các cung vị trọng yếu (Mệnh, Huynh Đệ, Phu Thê, Tử Tức, Tài Bạch, Điền Trạch, Quan Lộc, Nô Bộc, Tật Ách, Phúc Đức, Tướng Mạo, Phụ Mẫu).");
        instructionParts.push("  3. **Phân Tích Cục Diện Chủ - Khách:** Đánh giá thế trận toán số, chỉ rõ tương quan lực lượng, thời cơ chủ động hay bị động.");
        instructionParts.push("  4. **Thế Trận Thần Sát Thái Ất:** Vị trí Thái Ất, Văn Xương, Kế Thần, Thủy Kích và các Thần sát tác động.");
        instructionParts.push("  5. **Chiến Lược Dụng Thời & Đạo Cải Mệnh:** Phương pháp thuận thời nhi động, tích tụ nội lực, chuyển hóa thách thức thành thời cơ bằng trí tuệ Thái Ất.");
        
        instructionParts.push("- Vẽ **Đồ bản Cửu Cung 3x3** bằng mã HTML:");
        instructionParts.push('<table class="w-full border-collapse text-center border-2 border-amber-700 bg-amber-50 mb-4">\n  <tbody>\n    <tr>\n      <td class="w-1/3 border border-amber-600 p-2 align-top text-[11px]"><b>Tốn(4)</b><br>[Sao: ...]</td>\n      <td class="w-1/3 border border-amber-600 p-2 align-top text-[11px]"><b>Ly(9)</b><br>[Sao: ...]</td>\n      <td class="w-1/3 border border-amber-600 p-2 align-top text-[11px]"><b>Khôn(2)</b><br>[Sao: ...]</td>\n    </tr>\n    <tr>\n      <td class="border border-amber-600 p-2 align-top text-[11px]"><b>Chấn(3)</b><br>[Sao: ...]</td>\n      <td class="border border-amber-600 p-2 align-top text-[11px]"><b>Trung(5)</b><br>[Sao: ...]</td>\n      <td class="border border-amber-600 p-2 align-top text-[11px]"><b>Đoài(7)</b><br>[Sao: ...]</td>\n    </tr>\n    <tr>\n      <td class="border border-amber-600 p-2 align-top text-[11px]"><b>Cấn(8)</b><br>[Sao: ...]</td>\n      <td class="border border-amber-600 p-2 align-top text-[11px]"><b>Khảm(1)</b><br>[Sao: ...]</td>\n      <td class="border border-amber-600 p-2 align-top text-[11px]"><b>Càn(6)</b><br>[Sao: ...]</td>\n    </tr>\n  </tbody>\n</table>');

        instructionParts.push("- Mọi bài luận BẮT BUỘC có tiêu đề: **<span style=\"color: #d97706; font-size: 20px; font-weight: bold; margin-bottom: 12px; display: block; border-bottom: 2px solid #d97706; padding-bottom: 4px;\">Thái Ất Thần Kinh - Diễn Toán Cơ Trời</span>**");
      }

      instructionParts.push(`**QUY TẮC TRÌNH BÀY VĂN BẢN VÀ CÔNG THỨC TOÁN SỐ (CỰC KỲ QUAN TRỌNG):**
- TUYỆT ĐỐI KHÔNG DÙNG KÝ HIỆU LATEX (KHÔNG dùng dấu $, $$, \\text{}, \\frac{}{}, \\times, \\cdot, v.v.).
- Mọi phép toán, chu kỳ thời gian (Nguyên, Hội, Vận, Thế, Tích Kể, Kỷ, Năm, Tháng, Ngày, Giờ) PHẢI TRÌNH BÀY BẰNG CHỮ VÀ SỐ THUẦN TIẾNG VIỆT RÕ RÀNG, ĐẸP MẮT, DỄ HIỂU CHO NGƯỜI DÙNG PHỔ THÔNG.
- Ví dụ cách trình bày chuẩn mực:
  * 1 Nguyên = 12 Hội = 129.600 năm (Chu kỳ hoàn chỉnh của một nền văn minh)
  * 1 Hội = 30 Vận = 10.800 năm
  * 1 Vận = 12 Thế = 360 năm
  * 1 Thế = 30 năm (Một thế hệ con người)
  * Phép toán suy luận: Trình bày số liệu dạng Số A × Số B = Kết quả, kèm theo diễn giải lời văn mạch lạc.`);

      instructionParts.push("**YÊU CẦU CHUNG VỀ GIAO DIỆN:**");
      instructionParts.push("- BẮT BUỘC bọc TOÀN BỘ câu trả lời trong thẻ: <div class=\"text-[14px] leading-[1.7] text-slate-800\"> ... </div>");
      instructionParts.push("- TUYỆT ĐỐI KHÔNG xuất bất kỳ câu cảnh báo, lưu ý kỹ thuật hoặc tuyên bố miễn trừ trách nhiệm nào (như \"Ứng dụng là công cụ kỹ thuật...\", \"không thay thế góc nhìn chuyên môn...\", \"Nhà phát triển không chịu trách nhiệm...\"). Hãy bắt đầu trực tiếp vào nội dung theo cấu trúc yêu cầu.");
      
      instructionParts.push("**THÔNG TIN NỀN TẢNG:**");
      instructionParts.push("- Năm hiện tại: " + currentYear);
      instructionParts.push("- NGƯỜI LẬP: " + (fullName || "Ẩn danh") + " (" + (gender === "nam" ? "Nam" : "Nữ") + ")");
      instructionParts.push("- NGÀY SINH: " + (isNoDate ? "Không có" : (inputDay + "/" + inputMonth + "/" + inputYear + " (" + (isLunarInput ? "Âm lịch" : "Dương lịch") + ")")));

      if (!isNoDate && thaiAtChart) {
        instructionParts.push("- TỔNG SỐ KỂ: " + thaiAtChart.tongSoKe + " | TÍCH GIỜ: " + thaiAtChart.cucGio + " | CỤC: " + thaiAtChart.cuc);
        instructionParts.push("- MỆNH TẠI: " + (thaiAtChart.palaces[thaiAtChart.menhCung]?.name || "") + " (Cung " + thaiAtChart.menhCung + ")");
        instructionParts.push("- THÂN TẠI: " + (thaiAtChart.palaces[thaiAtChart.thanCung]?.name || "") + " (Cung " + thaiAtChart.thanCung + ")");
        instructionParts.push("- THÁI ẤT TỌA: " + ((thaiAtPalace as any)?.name || "Không"));
        instructionParts.push("- CHI TIẾT 12 CUNG PHỤ:");
        const cungPhuStr = Object.entries(thaiAtChart.palaces)
          .filter(([_, p]: [string, any]) => p.cungPhu)
          .map(([id, p]: [string, any]) => "  + Cung " + p.cungPhu + " (ở chi " + p.name + ", cung " + id + "): [" + (p.stars.map((s: any) => s.name).join(", ") || "Không có sao") + "], Bát Môn: " + (p.batMon || "Không"))
          .join("\n");
        instructionParts.push(cungPhuStr);

        const allStarsStr = Object.entries(thaiAtChart.palaces)
          .filter(([_, p]: [string, any]) => p.stars && p.stars.length > 0)
          .map(([id, p]: [string, any]) => p.name + ": " + p.stars.map((s: any) => s.name).join(", "))
          .join("; ");
        instructionParts.push("- CÁC SAO TẠI TẤT CẢ CUNG: " + allStarsStr);
      }

      const systemInstruction = instructionParts.join("\n\n");

      if (isInitialAnalysis) {
        const thaiAtPhases = [
          {
            phaseIndex: 1,
            phaseLabelText: "🔮 1. Diễn Toán Cơ Trời & Tổng Quan Cục Diện...",
            prompt: `Bạn là Đại Tông Sư Thái Ất Thần Kinh. Hãy khởi tạo bài luận giải chuyên sâu về lá số Thái Ất này.
PHẦN 1 này bắt buộc phải có các nội dung sau:
- BẮT BUỘC có tiêu đề lớn: **<span style="color: #d97706; font-size: 20px; font-weight: bold; margin-bottom: 12px; display: block; border-bottom: 2px solid #d97706; padding-bottom: 4px;">Thái Ất Thần Kinh - Diễn Toán Cơ Trời</span>**
- Vẽ **Đồ bản Cửu Cung 3x3** bằng mã HTML:
<table class="w-full border-collapse text-center border-2 border-amber-700 bg-amber-50 mb-4">
  <tbody>
    <tr>
      <td class="w-1/3 border border-amber-600 p-2 align-top text-[11px]"><b>Tốn(4)</b><br>[Sao: ...]</td>
      <td class="w-1/3 border border-amber-600 p-2 align-top text-[11px]"><b>Ly(9)</b><br>[Sao: ...]</td>
      <td class="w-1/3 border border-amber-600 p-2 align-top text-[11px]"><b>Khôn(2)</b><br>[Sao: ...]</td>
    </tr>
    <tr>
      <td class="border border-amber-600 p-2 align-top text-[11px]"><b>Chấn(3)</b><br>[Sao: ...]</td>
      <td class="border border-amber-600 p-2 align-top text-[11px]"><b>Trung(5)</b><br>[Sao: ...]</td>
      <td class="border border-amber-600 p-2 align-top text-[11px]"><b>Đoài(7)</b><br>[Sao: ...]</td>
    </tr>
    <tr>
      <td class="border border-amber-600 p-2 align-top text-[11px]"><b>Cấn(8)</b><br>[Sao: ...]</td>
      <td class="border border-amber-600 p-2 align-top text-[11px]"><b>Khảm(1)</b><br>[Sao: ...]</td>
      <td class="border border-amber-600 p-2 align-top text-[11px]"><b>Càn(6)</b><br>[Sao: ...]</td>
    </tr>
  </tbody>
</table>
- **1. Tổng Quan Cục Diện:** Phân tích sự hài hòa giữa Mệnh/Thân, Tích Kể, Cục số và Ngũ hành của ngày giờ sinh.

LƯU Ý: Viết sâu sắc, chuẩn xác chuyên môn Thái Ất, gãy gọn, không lan man.`
          },
          {
            phaseIndex: 2,
            phaseLabelText: "🔮 2. Luận Giải 12 Cung Phụ (Phần 1/2)...",
            prompt: `Hãy thực hiện tiếp PHẦN 2 của bài luận Thái Ất Thần Kinh chuyên sâu.
PHẦN 2 bắt buộc phải luận giải chi tiết 6 cung đầu tiên trong 12 Cung Phụ:
- **CUNG MỆNH**
- **CUNG HUYNH ĐỆ**
- **CUNG PHU THÊ**
- **CUNG TỬ TỨC**
- **CUNG TÀI BẠCH**
- **CUNG ĐIỀN TRẠCH**

LƯU Ý CỰC KỲ QUAN TRỌNG:
Đọc kỹ phần cuối của bài trước. Nếu bị ngắt quãng, PHẢI VIẾT NỐI TIẾP câu/ý dang dở lập tức để hoàn thiện. Sau đó mới xuống dòng kép (\n\n) bắt đầu luận giải chi tiết các cung trên. Luận giải sắc sảo, đúng chuyên môn Thái Ất.`
          },
          {
            phaseIndex: 3,
            phaseLabelText: "🔮 3. Luận Giải 12 Cung Phụ (Phần 2/2)...",
            prompt: `Hãy thực hiện tiếp PHẦN 3 của bài luận Thái Ất Thần Kinh chuyên sâu.
PHẦN 3 bắt buộc phải luận giải chi tiết 6 cung còn lại trong 12 Cung Phụ:
- **CUNG QUAN LỘC**
- **CUNG NÔ BỘC**
- **CUNG TẬT ÁCH**
- **CUNG PHÚC ĐỨC**
- **CUNG TƯỚNG MẠO**
- **CUNG PHỤ MẪU**

LƯU Ý CỰC KỲ QUAN TRỌNG:
Đọc kỹ phần cuối của bài trước. Nếu bị ngắt quãng, PHẢI VIẾT NỐI TIẾP câu/ý dang dở lập tức để hoàn thiện. Sau đó mới xuống dòng kép (\n\n) bắt đầu luận giải chi tiết các cung trên. Luận giải sâu sắc, súc tích.`
          },
          {
            phaseIndex: 4,
            phaseLabelText: "🔮 4. Phân Tích Cục Diện Chủ - Khách & Thế Trận Thái Ất...",
            prompt: `Hãy thực hiện tiếp PHẦN 4 của bài luận Thái Ất Thần Kinh chuyên sâu.
PHẦN 4 bắt buộc phải bao gồm các mục sau:
- **3. Phân Tích Cục Diện Chủ - Khách:** Đánh giá thế trận toán số (Chủ Toán vs Khách Toán), chỉ rõ thắng/bại, cơ hội/thách thức, thời cơ hành động.
- **4. Thế Trận Thần Sát Thái Ất:** Vị trí Thái Ất, Văn Xương, Kế Thần, Thủy Kích và các sao cát hung liên quan.

LƯU Ý CỰC KỲ QUAN TRỌNG:
Đọc kỹ phần cuối của bài trước. Nếu bị ngắt quãng, PHẢI VIẾT NỐI TIẾP câu/ý dang dở lập tức để hoàn thiện. Sau đó mới xuống dòng kép (\n\n) bắt đầu mục "3. Phân Tích Cục Diện Chủ - Khách".`
          },
          {
            phaseIndex: 5,
            phaseLabelText: "🔮 5. Chiến Lược Dụng Thời & Đạo Cải Mệnh...",
            prompt: `Hãy thực hiện PHẦN 5 cuối cùng của bài luận Thái Ất Thần Kinh chuyên sâu.
PHẦN 5 bắt buộc phải bao gồm mục sau:
- **5. Chiến Lược Dụng Thời & Đạo Cải Mệnh:** Lời khuyên chiến lược theo Đạo học Thái Ất (thuận thiên thời, tích tụ nội lực, tiến thoái đúng nhịp, rèn luyện tâm trí để làm chủ vận mệnh). Tuyệt đối không đưa vào mê tín dị đoan, bùa chú hay thủ ấn không liên quan.

LƯU Ý CỰC KỲ QUAN TRỌNG:
Đọc kỹ phần cuối của bài trước. Nếu bị ngắt quãng, PHẢI VIẾT NỐI TIẾP câu/ý dang dở lập tức để hoàn thiện. Sau đó mới xuống dòng kép (\n\n) bắt đầu mục "5. Chiến Lược Dụng Thời & Đạo Cải Mệnh".`
          }
        ];

        setThaiAtChat((prev) => [
          ...prev,
          { role: "user", text: "Luận giải lá số Thái Ất chi tiết [Chuyên sâu - Trọn vẹn]" },
          { role: "model", text: "" },
        ]);

        let continuousModelText = "";
        const invisibleApiHistory: any[] = [];
        const aiInstance = getAI();

        for (let p = 0; p < thaiAtPhases.length; p++) {
          const phase = thaiAtPhases[p];
          setPhaseText(phase.phaseLabelText);

          invisibleApiHistory.push({ role: "user", parts: [{ text: phase.prompt }] });

          const apiContents = invisibleApiHistory.map(msg => {
            if (msg.role === "user" || msg.role === "model") {
              if ("parts" in msg) return msg;
              return { role: msg.role, parts: [{ text: msg.text }] };
            }
            return msg;
          });

          const stream = await aiInstance.models.generateContentStream({
            model: getGeminiModel(),
            contents: apiContents,
            config: {
              systemInstruction: systemInstruction,
              maxOutputTokens: 8192,
            },
          });

          let fullResp = "";
          let lastUpdate = Date.now();
          for await (const chunk of stream) {
            fullResp += chunk.text || "";
            const combinedText = continuousModelText + (continuousModelText && fullResp ? "\n\n" : "") + fullResp;

            if (Date.now() - lastUpdate > 50) {
              setThaiAtChat((prev) => {
                if (prev.length === 0) return prev;
                const newChat = [...prev];
                newChat[newChat.length - 1] = {
                  ...newChat[newChat.length - 1],
                  text: stripAiDisclaimer(combinedText),
                };
                return newChat;
              });
              lastUpdate = Date.now();
            }
          }

          // Auto continuation if phase cut off mid-sentence
          let autoRetryCount = 0;
          while (isTruncatedText(fullResp) && autoRetryCount < 3) {
            autoRetryCount++;
            setPhaseText(`🔮 Đang tự động viết tiếp Phase ${p + 1} (Lần ${autoRetryCount})...`);
            const snippet = fullResp.slice(-250);
            const continuationPrompt = `[YÊU CẦU TỰ ĐỘNG NỐI TIẾP]: Đoạn phân tích trước của bạn ở Phase ${p + 1} vừa bị dừng ở giữa chừng tại: "...${snippet}". Hãy BẮT ĐẦU VIẾT NỐI TIẾP NGAY LẬP TỨC từ vị trí dừng dở dang này để hoàn thiện đầy đủ trọn vẹn, tuyệt đối không lặp lại bất kỳ câu chữ nào đã xuất hiện trước đó.`;

            // Build valid alternating conversation history for continuation
            const continuationApiContents = [
              ...invisibleApiHistory.map((msg) => {
                if ("parts" in msg) return msg;
                return { role: msg.role, parts: [{ text: msg.text }] };
              }),
              { role: "model", parts: [{ text: fullResp }] },
              { role: "user", parts: [{ text: continuationPrompt }] },
            ];

            const continuationStream = await aiInstance.models.generateContentStream({
              model: getGeminiModel(),
              contents: continuationApiContents,
              config: {
                systemInstruction: systemInstruction,
                maxOutputTokens: 8192,
              },
            });

            const needsSpaceOrNewline = /[.?!:]\s*$/.test(fullResp) ? "\n\n" : (/\s$/.test(fullResp) ? "" : " ");
            let addedPart = "";

            for await (const chunk of continuationStream) {
              addedPart += chunk.text || "";
              const updatedResp = fullResp + (addedPart ? needsSpaceOrNewline + addedPart : "");
              const temporaryText = continuousModelText + (continuousModelText && updatedResp ? "\n\n" : "") + updatedResp;
              setThaiAtChat((prev) => {
                if (prev.length === 0) return prev;
                const newChat = [...prev];
                newChat[newChat.length - 1] = { role: "model", text: stripAiDisclaimer(temporaryText) };
                return newChat;
              });
            }

            if (addedPart.trim().length > 0) {
              fullResp += (addedPart ? needsSpaceOrNewline + addedPart : "");
            } else {
              break;
            }
          }

          continuousModelText += (continuousModelText && fullResp ? "\n\n" : "") + fullResp;
          invisibleApiHistory.push({ role: "model", parts: [{ text: fullResp }] });

          setThaiAtChat((prev) => {
            if (prev.length === 0) return prev;
            const newChat = [...prev];
            newChat[newChat.length - 1] = {
              ...newChat[newChat.length - 1],
              text: stripAiDisclaimer(continuousModelText),
            };
            return newChat;
          });

          if (p < thaiAtPhases.length - 1) {
            await new Promise((resolve) => setTimeout(resolve, 800));
          }
        }

        setPhaseText("");
      } else {
        setPhaseText(targetImage ? "🔮 Đang xem câu hỏi & luận giải sát theo hình ảnh..." : "🔮 Đang luận đoán...");
        const rawQuestion = customQuestion || userQuestion.trim();
        let userPrompt = "";
        if (rawQuestion) {
          userPrompt = targetImage
            ? `[CÂU HỎI CỦA TÔI]: ${rawQuestion}\n\n[HƯỚNG DẪN BẮT BUỘC]: Hãy quan sát kỹ hình ảnh tôi đã gửi lên, đồng thời kiểm tra xem trên hình ảnh có câu hỏi, chú thích, ghi chú hoặc khoanh tròn nào không. Hãy tập trung trả lời chính xác, trực diện câu hỏi và bám sát 100% nội dung hình ảnh được gửi lên.`
            : rawQuestion;
        } else if (targetImage) {
          userPrompt = `[YÊU CẦU PHÂN TÍCH HÌNH ẢNH THÁI ẤT THẦN KINH]:
1. TẬP TRUNG XEM CÂU HỎI LÀ GÌ: Hãy quan sát và đọc kỹ xem trên hình ảnh có câu hỏi, thắc mắc, chữ viết tay, chữ in, ghi chú hoặc khoanh tròn nào không. Nếu CÓ câu hỏi kèm theo trong ảnh, hãy ƯU TIÊN GIẢI ĐÁP TRỰC DIỆN, SẮC BÉN VÀ CHÍNH XÁC CÂU HỎI ĐÓ trước tiên!
2. NẾU KHÔNG CÓ CÂU HỎI RIÊNG: Hãy phân tích tập trung, bám sát chính xác các thông tin, đồ bản Cửu Cung, Cục số, vị trí Thái Ất, Văn Xương, Kế Thần, Thủy Kích, thế trận Chủ - Khách hiển thị trực tiếp trong bức ảnh này.
3. LUẬN TẬP TRUNG SÁT HÌNH ẢNH: Đi thẳng vào trọng tâm nội dung trong ảnh, không luận lan man ngoài lề, TUYỆT ĐỐI KHÔNG tự động rập khuôn toàn bộ 12 cung nếu ảnh chỉ thể hiện một phần hoặc người dùng đang hỏi vấn đề cụ thể.
4. TUYỆT ĐỐI KHÔNG lấy ngày giờ hiện tại làm ngày sinh của lá số trong ảnh.`;
        } else {
          userPrompt = "Luận đoán tổng quan lá số Thái Ất.";
        }

        const displayPrompt = rawQuestion
          ? rawQuestion + (targetImage ? " [Kèm 1 hình ảnh]" : "")
          : (targetImage ? "Xem câu hỏi & luận giải tập trung sát hình ảnh gửi lên" : "Luận đoán tổng quan lá số Thái Ất.");
        const apiContents = sanitizeApiContents(thaiAtChat, userPrompt, imageInfo);

        setThaiAtChat((prev) => [
          ...prev,
          { 
            role: "user", 
            text: displayPrompt,
            imageInfo: imageInfo || undefined,
          },
          { role: "model", text: "" },
        ]);
        setUserQuestion("");
        setInterimQuestion("");
        setThaiAtImage(null);

        const aiInstance = getAI();
        const stream = await aiInstance.models.generateContentStream({
          model: getGeminiModel(),
          contents: apiContents,
          config: {
            systemInstruction: systemInstruction,
            maxOutputTokens: 8192,
          },
        });

        let fullResp = "";
        let lastUpdate = Date.now();
        for await (const chunk of stream) {
          fullResp += chunk.text || "";
          if (Date.now() - lastUpdate > 50) {
            setThaiAtChat((prev) => {
              if (prev.length === 0) return prev;
              const newChat = [...prev];
              newChat[newChat.length - 1] = {
                ...newChat[newChat.length - 1],
                text: stripAiDisclaimer(fullResp),
              };
              return newChat;
            });
            lastUpdate = Date.now();
          }
        }

        // Auto-continuation for custom question / image analysis
        let autoRetryCount = 0;
        while (isTruncatedText(fullResp) && autoRetryCount < 3) {
          autoRetryCount++;
          setPhaseText(`🔮 Đang tự động viết tiếp (Lần ${autoRetryCount})...`);
          const snippet = fullResp.slice(-250);
          const continuationPrompt = `[YÊU CẦU TỰ ĐỘNG NỐI TIẾP]: Đoạn trả lời của bạn vừa bị ngắt dở ở: "...${snippet}". Hãy BẮT ĐẦU VIẾT NỐI TIẾP NGAY LẬP TỨC từ vị trí dừng dở dang này để hoàn thành câu trả lời, tuyệt đối không lặp lại bất kỳ câu chữ nào đã xuất hiện trước đó, không chào hỏi lại.`;

          const chatWithPartial = [
            ...thaiAtChat.slice(0, -1),
            { role: "user" as const, text: displayPrompt, imageInfo: imageInfo || undefined },
            { role: "model" as const, text: fullResp },
          ];
          const continuationApiContents = sanitizeApiContents(chatWithPartial, continuationPrompt);
          
          try {
            const continuationStream = await aiInstance.models.generateContentStream({
              model: getGeminiModel(),
              contents: continuationApiContents,
              config: {
                systemInstruction: systemInstruction,
                maxOutputTokens: 16384,
              },
            });

            const needsSpaceOrNewline = /[.?!:]\s*$/.test(fullResp) ? "\n\n" : (/\s$/.test(fullResp) ? "" : " ");
            let addedPart = "";

            for await (const chunk of continuationStream) {
              addedPart += chunk.text || "";
              const mergedText = fullResp + (addedPart ? needsSpaceOrNewline + addedPart : "");
              setThaiAtChat((prev) => {
                if (prev.length === 0) return prev;
                const newChat = [...prev];
                newChat[newChat.length - 1] = {
                  ...newChat[newChat.length - 1],
                  text: stripAiDisclaimer(mergedText),
                };
                return newChat;
              });
            }

            if (addedPart.trim().length > 0) {
              fullResp += (addedPart ? needsSpaceOrNewline + addedPart : "");
            } else {
              break;
            }
          } catch (contErr) {
            console.warn("Lỗi tự động viết tiếp:", contErr);
            break;
          }
        }

        setThaiAtChat((prev) => {
          if (prev.length === 0) return prev;
          const newChat = [...prev];
          newChat[newChat.length - 1] = {
            ...newChat[newChat.length - 1],
            text: fullResp ? stripAiDisclaimer(fullResp) : "Hệ thống AI không phản hồi được nội dung. Vui lòng bấm thử lại hoặc chọn model khác.",
          };
          return newChat;
        });
        setPhaseText("");
      }
    } catch (err: any) {
      if (err?.message !== "API_KEY_MISSING") {
        console.error("AI Error:", err);
      }
      setPhaseText("");
      const errorMsg = handleAIError(err);
      if (err?.message === "API_KEY_MISSING") {
        if (onRequireApiKey) onRequireApiKey();
      }
      setThaiAtChat((prev) => {
        if (prev.length === 0) return prev;
        const newChat = [...prev];
        const existingPartial = newChat[newChat.length - 1]?.text;
        const hasGoodPartial = existingPartial && existingPartial.length > 150;
        newChat[newChat.length - 1] = {
          ...newChat[newChat.length - 1],
          text: hasGoodPartial ? `${existingPartial}\n\n*(Quá trình truyền tải bị gián đoạn: ${errorMsg})*` : errorMsg,
        };
        return newChat;
      });
    } finally {
      setIsAiLoading(false);
      setPhaseText("");
    }
  };

  const thaiAtChart = useMemo(() => {
    const y = parseInt(inputYear);
    const m = parseInt(inputMonth);
    const d = parseInt(inputDay);

    const getEmptyChart = () => {
      const emptyPalaces: Record<string, any> = {};
      THAI_AT_16_PALACES.forEach((c) => {
        emptyPalaces[c.id] = {
          id: c.id,
          name: c.name,
          stars: [],
          isMenh: false,
          isThan: false,
          batMon: "",
        };
      });
      emptyPalaces["trung"] = {
        id: "trung",
        name: "Trung",
        stars: [],
        isMenh: false,
        isThan: false,
        batMon: "",
      };

      return {
        tichTue: 0,
        kyDu: 0,
        nguyen: 0,
        cuc: 0,
        tichGio: 0,
        cucGio: 0,
        tongSoKe: 0,
        stars: [],
        palaces: emptyPalaces,
        menhCung: "t1",
        thanCung: "t1",
        daiVan: [{ palaceId: "t1", startAge: 1, endAge: 10, isCurrent: true }],
        tieuVan: [],
        theThuc: [],
        binhPhap:
          "Chưa có thông tin ngày giờ nên chỉ dùng bảng Cửu Cung cơ bản.",
      } as any;
    };

    const isInvalid = !inputYear || !inputMonth || !inputDay || birthTime === "" || isNaN(y) || isNaN(m) || isNaN(d) || m < 1 || m > 12 || d < 1 || d > 31 || y < 1;

    if (isInvalid) {
      return null;
    }

    try {
      let sYear = y;
      let sMonth = m;
      let sDay = d;
      let lYear = y;

      if (isLunarInput) {
        const lunar = Lunar.fromYmd(y, m, d);
        const solar = lunar.getSolar();
        sYear = solar.getYear();
        sMonth = solar.getMonth();
        sDay = solar.getDay();
        lYear = y;
      } else {
        const solar = Solar.fromYmd(y, m, d);
        const lunar = solar.getLunar();
        lYear = lunar.getYear();
      }

      const input: ThaiAtInput = {
        solarYear: sYear,
        solarMonth: sMonth,
        solarDay: sDay,
        solarHour: Number(birthTime),
        lunarYear: lYear,
        gender: gender,
      };
      return ThaiAtEngine.calculateChart(input);
    } catch (e) {
      console.error("Error calculating ThaiAtChart", e);
      return getEmptyChart();
    }
  }, [inputDay, inputMonth, inputYear, birthTime, gender, isLunarInput]);

  const currentYear = new Date().getFullYear();
  const currentAge = inputYear ? currentYear - Number(inputYear) + 1 : 1;
  const currentDaiVan =
    thaiAtChart?.daiVan.find(
      (v: any) => currentAge >= v.startAge && currentAge <= v.endAge,
    ) || thaiAtChart?.daiVan[0];
  const nextDaiVanIndex =
    thaiAtChart && currentDaiVan
      ? thaiAtChart.daiVan.indexOf(currentDaiVan) + 1
      : -1;
  const nextDaiVan =
    thaiAtChart &&
    nextDaiVanIndex >= 0 &&
    nextDaiVanIndex < thaiAtChart.daiVan.length
      ? thaiAtChart.daiVan[nextDaiVanIndex]
      : null;

  const thaiAtPalace = useMemo(() => {
    if (!thaiAtChart) return null;
    return Object.values(thaiAtChart.palaces).find((p: any) =>
      p.stars.some((s: any) => s.id === "thai_at"),
    );
  }, [thaiAtChart]);

  const [isExportingAiPDF, setIsExportingAiPDF] = useState(false);
  const [exportingMsgIdx, setExportingMsgIdx] = useState<number | null>(null);

  const handleExportThaiAtAIPDF = async (msgText?: string, questionText?: string, msgIdx?: number) => {
    if (isExportingAiPDF) return;
    setIsExportingAiPDF(true);
    if (msgIdx !== undefined) setExportingMsgIdx(msgIdx);

    try {
      let contentToExport = msgText;
      if (!contentToExport) {
        const modelMsgs = thaiAtChat.filter((m) => m.role === "model" && m.text);
        if (modelMsgs.length > 0) {
          contentToExport = modelMsgs
            .map((m, i) => (modelMsgs.length > 1 ? `### **Phần Luận Giải ${i + 1}**\n\n${m.text}` : m.text))
            .join("\n\n---\n\n");
        }
      }

      if (!contentToExport || !contentToExport.trim()) return;

      const timeLabel = birthTime !== "" ? `Giờ ${birthTime}:00` : "Chưa chọn giờ";
      const metadataItems: { label: string; value: string }[] = [
        { label: "Thời gian lập quẻ", value: `${inputDay || date?.day || 1}/${inputMonth || date?.month || 1}/${inputYear || date?.year || 2026} (${timeLabel})` },
      ];

      if (thaiAtChart) {
        if (thaiAtChart.canchi) metadataItems.push({ label: "Can Chi (Âm lịch)", value: thaiAtChart.canchi });
        if (thaiAtChart.kyName || thaiAtChart.cuc) {
          metadataItems.push({ label: "Kỷ & Cục", value: `${thaiAtChart.kyName || ""} - Cục số ${thaiAtChart.cuc || ""}` });
        }
        if (thaiAtChart.chuToan) metadataItems.push({ label: "Chủ Toán", value: String(thaiAtChart.chuToan) });
        if (thaiAtChart.khachToan) metadataItems.push({ label: "Khách Toán", value: String(thaiAtChart.khachToan) });
      }

      const fileName = `LuanGiai_ThaiAt_${inputDay || 1}_${inputMonth || 1}_${inputYear || 2026}`;

      await exportAnalysisToPDF({
        title: "LUẬN GIẢI THÁI ẤT THẦN KINH",
        category: "THÁI ẤT THẦN KINH - DỰ ĐOÁN HỌC",
        subtitle: "Bát Quái Linh Phương • Luận Giải Cục Quái & Vận Mệnh",
        metadata: metadataItems,
        question: questionText || userQuestion || undefined,
        contentMarkdown: cleanLatexMath(ensureAiDisclaimer(contentToExport)),
        fileName,
      });
    } catch (err) {
      console.error("Failed to export Thai At AI PDF:", err);
    } finally {
      setIsExportingAiPDF(false);
      setExportingMsgIdx(null);
    }
  };

  const handleExportPDF = async () => {
    if (!reportRef.current) return;
    try {
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",
        logging: false,
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save("ThaiAt_Report_" + inputYear + inputMonth + inputDay + ".pdf");
    } catch (error) {
      console.error("Export PDF error:", error);
    }
  };

  const handleExportImage = async () => {
    if (!reportRef.current) return;
    try {
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",
        logging: false,
      });
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = "ThaiAt_Report_" + inputYear + inputMonth + inputDay + ".png";
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error("Export Image error:", error);
    }
  };

  const GRID_POSITIONS: Record<string, string> = {
    t1: "5 / 3 / 6 / 4",
    t2: "5 / 2 / 6 / 3",
    t3: "5 / 1 / 6 / 2",
    t4: "4 / 1 / 5 / 2",
    t5: "3 / 1 / 4 / 2",
    t6: "2 / 1 / 3 / 2",
    t7: "1 / 1 / 2 / 2",
    t8: "1 / 2 / 2 / 3",
    t9: "1 / 3 / 2 / 4",
    t10: "1 / 4 / 2 / 5",
    t11: "1 / 5 / 2 / 6",
    t12: "2 / 5 / 3 / 6",
    t13: "3 / 5 / 4 / 6",
    t14: "4 / 5 / 5 / 6",
    t15: "5 / 5 / 6 / 6",
    t16: "5 / 4 / 6 / 5",
  };

  const getPalaceColor = (
    cungId: string,
    menhCung?: string,
    thanCung?: string,
    isSelected?: boolean,
  ) => {
    if (menhCung && cungId === menhCung)
      return "bg-blue-100 ring-2 ring-blue-700 shadow-lg z-20";
    if (thanCung && cungId === thanCung)
      return "bg-amber-100 ring-2 ring-amber-800 shadow-lg z-20";
    if (isSelected) return "bg-amber-200 ring-2 ring-amber-600 z-10 shadow-md";
    return "bg-[#fffcf0] ring-1 ring-amber-400/30 hover:bg-amber-50 shadow-sm";
  };

  return (
    <div className="flex flex-col w-full max-w-full mx-auto gap-3 sm:gap-6 px-0 sm:px-1">
      <div className="bg-white rounded-2xl p-2.5 sm:p-3 shadow-sm border border-slate-200 grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-3 items-end overflow-hidden">
        <div className="flex flex-col col-span-2 sm:col-span-1">
          <label className="text-[9px] uppercase font-bold text-slate-400 mb-1 leading-none">
            Họ và tên
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Nhập họ tên"
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm w-full outline-none focus:ring-2 focus:ring-amber-500/20"
          />
        </div>
        <div className="flex flex-col shrink-0 col-span-1">
          <label className="text-[9px] uppercase font-bold text-slate-400 mb-1 leading-none">
            GT & Giờ
          </label>
          <div className="flex gap-1.5">
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as "nam" | "nu")}
              className="px-1.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm w-16 sm:w-20 outline-none focus:ring-2 focus:ring-amber-500/20"
            >
              <option value="nam">Nam</option>
              <option value="nu">Nữ</option>
            </select>
            <select
              value={birthTime}
              onChange={(e) => setBirthTime(e.target.value)}
              className="px-1.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm flex-1 outline-none focus:ring-2 focus:ring-amber-500/20"
            >
              <option value="">-- Giờ --</option>
              {Array.from({ length: 24 }).map((_, i) => (
                <option key={i} value={i}>
                  {i}:00
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex flex-col col-span-1">
          <label className="text-[9px] uppercase font-bold text-slate-400 mb-1 leading-none">
            Lịch chọn
          </label>
          <div className="flex bg-slate-100/80 rounded-lg p-0.5 shadow-inner border border-slate-200/55 h-[34px] items-center">
            <button
              type="button"
              onClick={() => setIsLunarInput(false)}
              className={"flex-1 h-full rounded text-[10px] font-bold transition-all " + (!isLunarInput ? "bg-white text-amber-700 shadow-sm" : "text-slate-500 hover:text-slate-700")}
            >
              DL
            </button>
            <button
              type="button"
              onClick={() => setIsLunarInput(true)}
              className={"flex-1 h-full rounded text-[10px] font-bold transition-all " + (isLunarInput ? "bg-white text-emerald-700 shadow-sm" : "text-slate-500 hover:text-slate-700")}
            >
              ÂL
            </button>
          </div>
        </div>
        <div className="flex flex-col col-span-2">
          <div className="flex justify-between items-center mb-1">
            <label className="text-[9px] uppercase font-bold text-slate-400 leading-none">
              Ngày Sinh {isLunarInput ? "(ÂL)" : "(DL)"}
            </label>
            <div className="flex items-center gap-2">
              {(inputDay || inputMonth || inputYear || birthTime) && (
                <button
                  type="button"
                  onClick={() => {
                    setInputDay("");
                    setInputMonth("");
                    setInputYear("");
                    setBirthTime("");
                  }}
                  className="text-[9px] font-bold text-slate-400 hover:text-rose-600 leading-none cursor-pointer"
                  title="Xóa trắng để tự điền lại"
                >
                  Xóa trắng
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  setInputDay(String(now.getDate()));
                  setInputMonth(String(now.getMonth() + 1));
                  setInputYear(String(now.getFullYear()));
                  setBirthTime(String(now.getHours()));
                }}
                className="text-[9px] font-bold text-amber-600 hover:text-amber-800 leading-none cursor-pointer"
              >
                Lấy giờ hiện tại
              </button>
            </div>
          </div>
          <div className="flex gap-1.5 min-w-0">
            <input
              type="number"
              value={inputDay}
              onChange={(e) => setInputDay(e.target.value)}
              placeholder="Ngày"
              className="px-1.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm flex-1 min-w-0 outline-none focus:ring-2 focus:ring-amber-500/20 text-center font-bold"
            />
            <input
              type="number"
              value={inputMonth}
              onChange={(e) => setInputMonth(e.target.value)}
              placeholder="Tháng"
              className="px-1.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm flex-1 min-w-0 outline-none focus:ring-2 focus:ring-amber-500/20 text-center font-bold"
            />
            <input
              type="number"
              value={inputYear}
              onChange={(e) => setInputYear(e.target.value)}
              placeholder="Năm"
              className="px-1.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm flex-[1.5] min-w-0 outline-none focus:ring-2 focus:ring-amber-500/20 text-center font-bold"
            />
          </div>
        </div>
      </div>

      {!thaiAtChart ? (
        <div className="p-8 sm:p-12 text-center text-slate-500 bg-white rounded-3xl border border-dashed border-amber-300 shadow-sm flex flex-col items-center justify-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center text-2xl font-black">
            ⚡
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800">Chưa lập quẻ Thái Ất Thần Kinh</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-md">
              Vui lòng nhập ngày, tháng, năm sinh và chọn giờ ở trên để lập quẻ và an sao Thái Ất.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const now = new Date();
              setInputDay(String(now.getDate()));
              setInputMonth(String(now.getMonth() + 1));
              setInputYear(String(now.getFullYear()));
              setBirthTime(String(now.getHours()));
            }}
            className="mt-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-md shadow-amber-600/20 transition-all cursor-pointer"
          >
            Lập Quẻ Theo Giờ Hiện Tại
          </button>
        </div>
      ) : (
        <Fragment>
          <div
            ref={reportRef}
            className="flex flex-col w-full gap-4 bg-[#f2e6d0] p-1 sm:p-2 rounded-3xl border border-amber-300 shadow-inner"
            style={{ minHeight: "800px" }}
          >
            <div className="bg-[#e6d5ba] rounded-2xl p-3 sm:p-4 shadow-sm border border-amber-300 flex flex-col md:flex-row justify-between items-center gap-3">
              <div className="text-center md:text-left">
                <h2 className="text-base font-bold uppercase tracking-wider text-amber-950 font-sans">
                  Bàn Thái Ất Thần Kinh (16 Cung)
                </h2>
                <div className="text-xs text-amber-900 mt-1 flex flex-wrap justify-center md:justify-start gap-x-2.5 gap-y-1 font-medium">
                  <span> Họ tên: <strong className="text-amber-950 font-bold">{fullName || "Chưa nhập"}</strong></span>
                  <span className="hidden md:inline text-amber-300/70">|</span>
                  <span> Giới tính: <strong className="text-amber-950 font-bold">{gender === "nam" ? "Nam" : "Nữ"}</strong></span>
                  <span className="hidden md:inline text-amber-300/70">|</span>
                  <span> Ngày sinh: <strong className="text-amber-950 font-bold">{inputDay}/{inputMonth}/{inputYear}</strong></span>
                  <span className="hidden md:inline text-amber-300/70">|</span>
                  <span> Giờ: <strong className="text-amber-950 font-bold">{birthTime}h</strong> (Thời Kế)</span>
                </div>
              </div>

              <div className="flex gap-3 items-center bg-white/60 px-3.5 py-1.5 rounded-xl border border-amber-200/60 shadow-xs">
                <div className="flex flex-col items-center">
                  <span className="text-[9px] uppercase font-bold text-amber-800/70 leading-none">Tổng Kể</span>
                  <span className="text-sm font-bold text-amber-950 font-mono leading-tight mt-0.5">{thaiAtChart.tongSoKe}</span>
                </div>
                <div className="w-px h-6 bg-amber-300/60"></div>
                <div className="flex flex-col items-center">
                  <span className="text-[9px] uppercase font-bold text-amber-800/70 leading-none">Tích Giờ</span>
                  <span className="text-sm font-bold text-amber-950 font-mono leading-tight mt-0.5">{thaiAtChart.cucGio}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-12 flex flex-col items-center w-full">
                <div className="relative w-full aspect-[7/11] max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl rounded-[1rem] sm:rounded-[2rem] p-0.5 sm:p-1 bg-[#dfc9a5] border-2 border-amber-400/30 shadow-2xl overflow-hidden mx-auto shrink-0">
                  <div className="absolute inset-0 grid grid-cols-5 grid-rows-5 h-full w-full p-1.5 sm:p-3 gap-1 sm:gap-2">
                    {THAI_AT_16_PALACES.map((cung) => {
                      const pInfo = thaiAtChart.palaces[cung.id];
                      const gridArea = GRID_POSITIONS[cung.id];
                      const isActive = selectedCung === cung.id;

                      return (
                        <div
                          key={cung.id}
                          onClick={() => setSelectedCung(cung.id)}
                          style={{ gridArea }}
                          className={"relative rounded-lg sm:rounded-xl cursor-pointer transition-all duration-300 flex flex-col items-center justify-between p-1 sm:p-1.5 overflow-hidden group hover:-translate-y-1 hover:shadow-lg border-opacity-70 " + getPalaceColor(cung.id, thaiAtChart.menhCung, thaiAtChart.thanCung, isActive)}
                        >
                          <div className="flex flex-col w-full items-center flex-grow">
                            <div className="font-bold text-slate-800 z-10 flex flex-col items-center justify-center w-full text-center mb-0.5 truncate">
                              <span className="font-sans leading-tight truncate text-[10px] sm:text-[11.5px] tracking-wider font-bold uppercase text-slate-800">
                                {cung.name}
                              </span>
                              <div className="flex flex-row flex-wrap justify-center items-center gap-1 mt-0.5 opacity-95">
                                {pInfo.isMenh && <span className="text-blue-700 bg-blue-50 px-1 rounded text-[8px] sm:text-[8.5px] font-bold uppercase truncate">Mệnh</span>}
                                {pInfo.isThan && <span className="text-amber-700 bg-amber-50 px-1 rounded text-[8px] sm:text-[8.5px] font-bold uppercase truncate">Thân</span>}
                              </div>
                            </div>

                            <div className="flex flex-col gap-0 w-full z-10 items-center justify-start">
                              {pInfo.stars.map((star: any, idx: number) => (
                                <div
                                  key={idx}
                                  className={"text-[8.5px] sm:text-[9.5px] text-center w-full tracking-tight font-medium leading-tight truncate " + 
                            (star.id === "thai_at" ? "text-red-700 font-bold" : "") + " " +
                            (star.id === "van_xuong" ? "text-blue-700 font-bold" : "") + " " +
                            (star.id === "khach_muc" ? "text-purple-700 font-bold" : "") + " " +
                            (star.id === "dai_tuong" || star.id === "tieu_tuong" ? "text-emerald-700 font-bold" : "") + " " +
                            (star.type === "phu" ? "text-slate-500 text-[8px] sm:text-[8.5px]" : "") + " " +
                            (star.type === "du" ? "text-amber-700 font-semibold" : "") + " " +
                            (star.type === "chinh" && !["thai_at", "van_xuong", "khach_muc", "dai_tuong", "tieu_tuong"].includes(star.id) ? "text-indigo-700 font-semibold" : "")
                          }
                                >
                                  {star.name}
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="mt-auto flex flex-col pt-0.5 z-20 w-full rounded-t-sm">
                            <div className={"h-[11px] sm:h-[13px] flex items-center justify-center text-[7px] sm:text-[8px] leading-none font-bold uppercase tracking-wider " + (pInfo.batMon ? "text-blue-700 font-bold" : "")}>
                              {pInfo.batMon || ""}
                            </div>
                            <div className={"h-[18px] sm:h-[22px] flex items-center justify-center text-[10px] sm:text-xs font-bold text-amber-950 uppercase tracking-wide text-center truncate pt-0.5 w-full " + (pInfo.cungPhu ? "border-t border-amber-200/60 shadow-[0_-2px_4px_rgba(0,0,0,0.02)]" : "border-t border-transparent")}>
                              {pInfo.cungPhu || ""}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    <div className="col-start-2 col-end-5 row-start-2 row-end-5 rounded-3xl border-2 border-amber-900/40 bg-white/95 m-1 flex flex-col items-center justify-center p-1 sm:p-2 shadow-inner z-0">
                      <h3 className="font-sans font-bold text-amber-950 text-xs sm:text-sm mb-1 leading-none uppercase tracking-wide truncate w-full text-center">
                        Tính Mệnh Thái Ất
                      </h3>

                      <div className="grid grid-cols-3 grid-rows-3 gap-0.5 w-full h-full flex-grow">
                        {(() => {
                          const cuuCungMapping = [
                            { id: "t7", name: "Tốn", num: "4" }, { id: "t9", name: "Ly", num: "9" }, { id: "t11", name: "Khôn", num: "2" },
                            { id: "t5", name: "Chấn", num: "3" }, { id: "trung", name: "Trung", num: "5" }, { id: "t13", name: "Đoài", num: "7" },
                            { id: "t3", name: "Cấn", num: "8" }, { id: "t1", name: "Khảm", num: "1" }, { id: "t15", name: "Càn", num: "6" },
                          ];

                          return cuuCungMapping.map((cc, i) => {
                            if (cc.id === "trung") {
                              return (
                                <div key={i} className="bg-white/95 border border-solid border-amber-300 rounded-xl flex flex-col items-center justify-center p-1 text-center shadow-md ring-2 ring-amber-100/50 z-10 relative">
                                  <span className="text-[10px] sm:text-xs tracking-wider font-bold text-amber-900 uppercase leading-none mb-1">TRUNG {cc.num}</span>
                                  <div className="flex flex-col items-center justify-center gap-0.5">
                                    <div className="flex flex-col items-center">
                                      <span className="text-[8.5px] sm:text-[10px] text-slate-500 font-semibold uppercase leading-none">Mệnh</span>
                                      <span className="text-[10.5px] sm:text-sm font-bold text-blue-700 leading-tight">{thaiAtChart.palaces[thaiAtChart.menhCung]?.name}</span>
                                    </div>
                                    <div className="flex flex-col items-center">
                                      <span className="text-[8.5px] sm:text-[10px] text-slate-500 font-semibold uppercase leading-none">Thân</span>
                                      <span className="text-[10.5px] sm:text-sm font-bold text-amber-700 leading-tight">{thaiAtChart.palaces[thaiAtChart.thanCung]?.name}</span>
                                    </div>
                                  </div>
                                </div>
                              );
                            }

                            const pInfo = thaiAtChart.palaces[cc.id];
                            return (
                              <div key={i} className={"rounded-xl border border-solid border-amber-200 shadow-sm flex flex-col items-center justify-between p-1 transition-all " + (pInfo.isMenh ? "bg-blue-50/80 ring-1 ring-blue-300" : pInfo.isThan ? "bg-amber-50/80 ring-1 ring-amber-300" : "bg-white/80")}>
                                <div className="text-[10px] sm:text-xs tracking-wider font-bold text-slate-700 uppercase leading-none mt-1">{cc.name} {cc.num}</div>
                                <div className="flex flex-col items-center justify-center flex-grow overflow-hidden w-full">
                                  {pInfo.stars.slice(0, 3).map((star: any, sIdx: number) => (
                                    <span key={sIdx} className={"text-[8.5px] sm:text-[9.5px] font-semibold leading-tight truncate w-full text-center " + (star.id === "thai_at" ? "text-red-600 font-bold" : star.type === "phu" ? "text-slate-400 text-[8px]" : "text-indigo-700")}>{star.name}</span>
                                  ))}
                                </div>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Fragment>
      )}

          <div className="w-full max-w-full flex flex-col gap-3 mt-3 sm:mt-5 min-w-0 px-0">
            <div className="bg-[#f2e6d0] rounded-xl sm:rounded-2xl border border-amber-300 shadow-md overflow-hidden flex flex-col w-full min-w-0 p-0.5 sm:p-1.5">
              <div className="bg-[#e6d5ba] px-2.5 py-2 sm:px-4 sm:py-3 rounded-lg sm:rounded-xl border-b border-amber-300/40 flex flex-wrap justify-between items-center gap-2 text-left">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="bg-amber-100 p-1.5 rounded-xl shadow-md border border-white/50 shrink-0"><BrainCircuit className="w-5 h-5 text-amber-800" /></div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm text-amber-950 uppercase tracking-wide leading-none truncate font-sans">Chuyên Gia Thái Ất AI</h3>
                    </div>
                    <p className="text-[11px] text-amber-900/70 uppercase font-semibold tracking-wide mt-0.5 truncate font-sans">Hệ thống phân tích lá số</p>
                  </div>
                </div>
                    <div className="flex gap-1.5 sm:gap-2 flex-wrap items-center justify-end">
                       {thaiAtChat.some((m) => m.role === "model" && m.text) && (
                         <button 
                           onClick={() => handleExportThaiAtAIPDF()} 
                           disabled={isExportingAiPDF} 
                           aria-label="Xuất file PDF toàn bộ luận giải AI" 
                           className="px-2.5 sm:px-3 py-1.5 sm:py-2 bg-amber-900 text-white text-xs font-bold uppercase rounded-xl border border-amber-950 hover:bg-amber-950 shadow-sm transition-all flex items-center gap-1.5 disabled:opacity-50 font-sans cursor-pointer"
                           title="Xuất file PDF toàn bộ luận giải AI về máy"
                         >
                           {isExportingAiPDF && exportingMsgIdx === null ? (
                             <Loader2 className="w-3.5 h-3.5 animate-spin" />
                           ) : (
                             <FileDown className="w-3.5 h-3.5" />
                           )}
                           <span>Xuất file PDF</span>
                         </button>
                       )}
                       {thaiAtChat.length > 0 && (
                         <button 
                           onClick={handleResetThaiAtChat}
                           className="px-2.5 sm:px-3 py-1.5 sm:py-2 bg-rose-50 text-rose-600 text-xs font-bold uppercase rounded-xl border border-rose-200 hover:bg-rose-100 shadow-sm transition-all flex items-center gap-1.5 font-sans cursor-pointer"
                           title="Xóa luận giải cũ để bắt đầu lại"
                         >
                           <RotateCcw className="w-3.5 h-3.5" />
                           Reset
                         </button>
                       )}
                       <button onClick={() => generateAIInterpretation()} disabled={isAiLoading} className="flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 sm:py-2 bg-amber-800 text-white rounded-xl text-xs font-bold uppercase hover:bg-amber-950 disabled:opacity-50 transition-all shadow-lg border border-white/20 font-sans cursor-pointer">
                        {isAiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                        {thaiAtChat.length > 0 ? "Cập Nhật" : "Phân Tích"}
                      </button>
                    </div>
                  </div>

                  {validationWarning && (
                    <div className="mx-2 sm:mx-4 mt-2 p-2.5 bg-amber-100/95 border border-amber-300 rounded-xl text-amber-900 text-xs font-semibold flex items-center justify-between gap-2 shadow-sm animate-in fade-in font-sans">
                      <div className="flex items-center gap-2">
                        <span className="text-base shrink-0">⚠️</span>
                        <span>{validationWarning}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setValidationWarning(null)}
                        className="text-amber-800 hover:text-amber-950 text-xs font-bold px-1.5 py-0.5 rounded cursor-pointer"
                        title="Đóng thông báo"
                      >
                        ✕
                      </button>
                    </div>
                  )}

                  <div className="p-0.5 sm:p-2 min-h-[100px] relative text-left w-full min-w-0 overflow-hidden">
                    {thaiAtChat.length > 0 || isAiLoading ? (
                      <div className="overflow-y-auto sm:max-h-[700px] space-y-3 rounded-lg sm:rounded-xl p-0.5 sm:p-1 custom-scrollbar select-text w-full min-w-0 font-sans">
                        {thaiAtChat.map((msg, idx) => (
                          <div key={idx} className={"flex flex-col " + (msg.role === "user" ? "items-end" : "items-start") + " w-full min-w-0 animate-in fade-in duration-200 font-sans"}>
                            {msg.role === "user" ? (
                              <div className="relative group max-w-[95%] sm:max-w-[85%] mb-1 select-text">
                                <div className="bg-[#4a1d12] text-white border border-orange-900/10 px-3 py-2 sm:px-4 sm:py-2.5 rounded-2xl rounded-tr-none text-xs sm:text-[13px] font-medium shadow-md leading-relaxed select-text flex flex-col gap-2 break-words font-sans">
                                  {msg.imageInfo && (
                                    <div
                                      className="relative group cursor-zoom-in overflow-hidden rounded-xl border border-amber-500/30 bg-black/20 max-w-full inline-block"
                                      onClick={() => setViewingThaiAtImage(`data:${msg.imageInfo?.mimeType || 'image/jpeg'};base64,${msg.imageInfo?.data}`)}
                                      title="Bấm để phóng to đọc chi tiết"
                                    >
                                      <img
                                        src={`data:${msg.imageInfo.mimeType || 'image/jpeg'};base64,${msg.imageInfo.data}`}
                                        alt="Lá số Thái Ất đã gửi"
                                        className="max-h-48 rounded-xl object-contain transition-transform duration-200 group-hover:scale-105"
                                      />
                                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 text-white text-xs font-bold pointer-events-none">
                                        <ZoomIn className="w-4 h-4 text-amber-300" />
                                        <span>Phóng to lá số</span>
                                      </div>
                                    </div>
                                  )}
                                  <span className="break-words font-sans">{msg.text}</span>
                                </div>
                                <button
                                  onClick={() => {
                                    navigator.clipboard.writeText(msg.text);
                                    setCopiedIndex(idx);
                                    setTimeout(() => setCopiedIndex(null), 2000);
                                  }}
                                  className="absolute -top-1 -left-1 p-1 text-orange-200 hover:text-white bg-orange-900 rounded border border-orange-100 opacity-0 group-hover:opacity-100 transition-all z-10 shadow-sm animate-in fade-in cursor-pointer"
                                  title="Sao chép câu hỏi"
                                >
                                  {copiedIndex === idx ? (
                                    <Check className="w-3 h-3 text-emerald-400" />
                                  ) : (
                                    <Copy className="w-3 h-3" />
                                  )}
                                </button>
                              </div>
                            ) : (
                              <div className="w-full min-w-0 bg-white/95 rounded-xl sm:rounded-2xl border border-amber-200/80 shadow-xs relative group select-text overflow-hidden font-sans">
                                {msg.text && (
                                  <div className="flex items-center justify-end gap-1.5 px-2.5 py-1.5 border-b border-amber-100/70 bg-amber-50/40">
                                    <button
                                      onClick={() => handleExportThaiAtAIPDF(stripAiDisclaimer(msg.text), undefined, idx)}
                                      disabled={isExportingAiPDF && exportingMsgIdx === idx}
                                      className="p-1 sm:p-1.5 bg-white text-amber-700 hover:text-amber-900 hover:bg-amber-100 rounded-lg border border-amber-200 shadow-sm transition-all flex items-center gap-1 text-[11px] sm:text-xs font-semibold disabled:opacity-50 cursor-pointer font-sans"
                                      title="Xuất file PDF đoạn luận giải này về máy"
                                    >
                                      {isExportingAiPDF && exportingMsgIdx === idx ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-700" />
                                      ) : (
                                        <FileDown className="w-3.5 h-3.5 text-amber-700" />
                                      )}
                                      <span>Xuất file PDF</span>
                                    </button>
                                    <button
                                      onClick={() => speakText(stripAiDisclaimer(msg.text), idx)}
                                      className={`p-1 sm:p-1.5 rounded-lg border transition-all shadow-sm flex items-center gap-1 text-[11px] sm:text-xs font-semibold cursor-pointer font-sans ${
                                        speakingIndex === idx
                                          ? "bg-amber-100 text-amber-800 border-amber-300"
                                          : "bg-white text-amber-600 hover:text-amber-800 border-amber-200"
                                      }`}
                                      title={
                                        speakingIndex === idx
                                          ? "Dừng đọc"
                                          : "Đọc văn bản"
                                      }
                                    >
                                      {speakingIndex === idx ? (
                                        <Square className="w-3.5 h-3.5 fill-current" />
                                      ) : (
                                        <Volume2 className="w-3.5 h-3.5" />
                                      )}
                                      <span className="hidden sm:inline">{speakingIndex === idx ? "Dừng" : "Đọc"}</span>
                                    </button>
                                    <button
                                      onClick={() => {
                                        navigator.clipboard.writeText(cleanLatexMath(stripAiDisclaimer(msg.text)));
                                        setCopiedIndex(idx);
                                        setTimeout(() => setCopiedIndex(null), 2000);
                                      }}
                                      className="p-1 sm:p-1.5 bg-white text-amber-600 hover:text-amber-800 rounded-lg border border-amber-200 shadow-sm transition-all flex items-center gap-1 text-[11px] sm:text-xs font-semibold cursor-pointer font-sans"
                                      title="Sao chép"
                                    >
                                      {copiedIndex === idx ? (
                                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                                      ) : (
                                        <Copy className="w-3.5 h-3.5" />
                                      )}
                                      <span className="hidden sm:inline">{copiedIndex === idx ? "Đã chép" : "Chép"}</span>
                                    </button>
                                  </div>
                                )}
                                <div className="w-full min-w-0 max-w-full text-[12.5px] sm:text-[13px] leading-[1.6] font-sans markdown-body px-2.5 py-2.5 sm:px-4 sm:py-3.5 select-text overflow-x-auto break-words">
                                  {msg.text ? (
                                    <>
                                      <Markdown rehypePlugins={[rehypeRaw]} remarkPlugins={[remarkGfm]}>{cleanLatexMath(stripAiDisclaimer(msg.text))}</Markdown>
                                      {idx === thaiAtChat.length - 1 && isAiLoading && (
                                        <div className="mt-3 pt-2.5 border-t border-dashed border-amber-800/15 flex items-center justify-between gap-3 bg-amber-800/5 p-2 sm:p-2.5 rounded-xl animate-pulse">
                                          <div className="flex items-center gap-2 text-xs font-sans font-semibold uppercase text-amber-900 tracking-wide">
                                            <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-700 shrink-0" />
                                            <span>{phaseText || "Đang tiếp tục luận giải..."}</span>
                                          </div>
                                          <div className="flex gap-1 pl-2">
                                            <div className="w-1.5 h-1.5 bg-amber-600 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                            <div className="w-1.5 h-1.5 bg-amber-600 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                            <div className="w-1.5 h-1.5 bg-amber-600 rounded-full animate-bounce"></div>
                                          </div>
                                        </div>
                                      )}

                                      {isTruncatedText(msg.text) && !isAiLoading && (
                                        <div className="mt-3 p-2.5 sm:p-3 bg-amber-50 border border-amber-200/80 rounded-xl flex items-center justify-between gap-2.5 text-xs text-amber-950 shadow-xs animate-in fade-in">
                                          <div className="flex items-center gap-2">
                                            <span className="text-base">⚠️</span>
                                            <span className="font-medium text-[11.5px] sm:text-xs">Luận giải dừng dở dang (chưa hết ý).</span>
                                          </div>
                                          <button
                                            type="button"
                                            onClick={() => generateAIInterpretation("Viết tiếp nối tiếp ngay đoạn trước")}
                                            className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg shadow-xs transition-all shrink-0 flex items-center gap-1 active:scale-95 cursor-pointer text-xs"
                                          >
                                            <Sparkles className="w-3.5 h-3.5" />
                                            <span>Viết tiếp ngay</span>
                                          </button>
                                        </div>
                                      )}
                                    </>
                                  ) : (
                                    <div className="flex items-center gap-3 text-amber-800/60 italic py-6 justify-center w-full font-sans">
                                      {isAiLoading ? (
                                        <>
                                          <Loader2 className="w-5 h-5 animate-spin text-amber-700" />
                                          <span className="text-xs sm:text-sm font-medium">{phaseText || "Đang thỉnh giáo Đại Tông Sư..."}</span>
                                        </>
                                      ) : (
                                        <div className="flex flex-col items-center gap-2 text-center text-amber-900 not-italic text-xs py-2">
                                          <span>Không có phản hồi từ hệ thống AI.</span>
                                          <button
                                            onClick={() => generateAIInterpretation()}
                                            className="px-3.5 py-1.5 bg-amber-600 text-white rounded-lg text-xs font-semibold hover:bg-amber-700 shadow-xs cursor-pointer not-italic"
                                          >
                                            Bấm để thử lại
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                        <div ref={chatEndRef} />
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-12 px-4 text-center font-sans">
                        <div className="w-14 h-14 bg-amber-100 rounded-full flex items-center justify-center mb-3 shadow-inner"><Cpu className="w-7 h-7 text-amber-800/30" /></div>
                        <h4 className="text-amber-950 font-bold text-sm uppercase tracking-wider mb-1.5">Sẵn Sàng Luận Giải</h4>
                        <p className="text-amber-900/70 text-xs leading-relaxed max-w-[240px]">Nhấn <b>Phân Tích</b> để AI bắt đầu diễn giải ý nghĩa của lá số Thái Ất này cho bạn.</p>
                      </div>
                    )}
                  </div>

                  <div className="p-2 sm:p-3 bg-[#e6d5ba]/50 border-t border-amber-300/40 rounded-b-lg sm:rounded-b-xl">
                    {thaiAtImage && (
                      <div className="mb-2 inline-flex items-center gap-2 p-1.5 bg-white rounded-xl shadow-md border border-amber-200 animate-in fade-in">
                        <div
                          className="relative group cursor-zoom-in w-12 h-12 rounded-lg overflow-hidden border border-amber-200 bg-amber-50"
                          onClick={() => setViewingThaiAtImage(thaiAtImage.previewUrl)}
                          title="Bấm để phóng to xem trước"
                        >
                          <img
                            src={thaiAtImage.previewUrl}
                            alt="Preview"
                            className="w-full h-full object-cover transition-transform group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <ZoomIn className="w-4 h-4 text-white drop-shadow" />
                          </div>
                        </div>
                        <span className="text-xs text-amber-900 font-medium truncate max-w-[160px]">Ảnh đã chọn</span>
                        <button
                          type="button"
                          onClick={() => setThaiAtImage(null)}
                          className="p-1 hover:bg-rose-50 rounded-full text-slate-400 hover:text-rose-600 transition-colors"
                          title="Xóa ảnh"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                    <div className="relative flex items-center gap-2">
                      <ImageUploadInput
                        image={thaiAtImage}
                        onImageChange={setThaiAtImage}
                        disabled={isAiLoading}
                        className="p-2.5 bg-amber-50 text-amber-700 rounded-xl shadow-sm hover:bg-amber-100 border border-amber-200 transition-all active:scale-90 shrink-0"
                        iconSize={18}
                      />
                      <input
                        type="text"
                        value={userQuestion + (interimQuestion ? " " + interimQuestion : "")}
                        onChange={(e) => {
                          setUserQuestion(e.target.value);
                          setInterimQuestion("");
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && (userQuestion.trim() || interimQuestion.trim() || thaiAtImage)) {
                            const query = userQuestion + (interimQuestion ? " " + interimQuestion : "");
                            generateAIInterpretation(query);
                          }
                        }}
                        placeholder="Hỏi thêm về lá số hoặc đính kèm ảnh phân tích..."
                        className="flex-1 bg-white border border-amber-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-amber-500/20 shadow-sm select-text"
                      />
                      <VoiceInput
                        onResult={(text, isFinal) => {
                          if (isFinal) {
                            setUserQuestion((prev) =>
                              prev ? prev + " " + text : text,
                            );
                            setInterimQuestion("");
                          } else {
                            setInterimQuestion(text);
                          }
                        }}
                        className="p-2.5 bg-amber-50 text-amber-700 rounded-xl shadow-sm hover:bg-amber-100 border border-amber-200 transition-all active:scale-90 shrink-0"
                        iconSize={18}
                      />
                      <button
                        onClick={() => {
                          const query = userQuestion + (interimQuestion ? " " + interimQuestion : "");
                          generateAIInterpretation(query);
                        }}
                        disabled={isAiLoading || (!userQuestion.trim() && !interimQuestion.trim() && !thaiAtImage)}
                        aria-label="Gửi câu hỏi"
                        className="bg-amber-800 text-white p-2.5 rounded-xl hover:bg-amber-950 disabled:opacity-50 transition-all shadow-md active:scale-95 shrink-0"
                      >
                        <Send className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* IMAGE VIEWER LIGHTBOX MODAL */}
              <ImageViewerModal
                isOpen={!!viewingThaiAtImage}
                imageUrl={viewingThaiAtImage}
                title="Chi Tiết Hình Ảnh Lá Số Thái Ất Thần Kinh Đã Gửi"
                onClose={() => setViewingThaiAtImage(null)}
              />
            </div>
      );
    };

export default ThaiAtTab;
