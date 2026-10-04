import React, { useState, useMemo } from "react";
import { 
  Bot, RefreshCw, Sparkles, User, Calendar, Award, Compass, Heart, Eye, BookOpen, Calculator, 
  ChevronDown, Binary, CheckCircle2, AlertCircle, HelpCircle, Activity, LayoutGrid, Hash, Sigma,
  Volume2, Square
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { CopyableMarkdown } from "../CopyableMarkdown";
import { VoiceInput } from "../VoiceInput";
import { setupSpeechSynthesis, cancelSpeech, speakText as speakTextHelper } from "../../lib/speech";
import { getAI } from "../../services/aiService";
import { GEMINI_MODEL } from "../../constants/ai";
import { NUMEROLOGY_KNOWLEDGE_BASE } from "../../constants/numerologyKnowledge";

// Pythagorean Letter Value mapping
const LETTER_VALUES: Record<string, number> = {
  A: 1, J: 1, S: 1,
  B: 2, K: 2, T: 2,
  C: 3, L: 3, U: 3,
  D: 4, M: 4, V: 4,
  E: 5, N: 5, W: 5,
  F: 6, O: 6, X: 6,
  G: 7, P: 7, Y: 7,
  H: 8, Q: 8, Z: 8,
  I: 9, R: 9
};

const VOWELS = new Set(["A", "E", "I", "O", "U", "Y"]);

function removeVietnameseTones(str: string): string {
  let s = str;
  s = s.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, "a");
  s = s.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, "e");
  s = s.replace(/ì|í|ị|ỉ|ĩ/g, "i");
  s = s.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, "o");
  s = s.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, "u");
  s = s.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, "y");
  s = s.replace(/đ/g, "d");
  s = s.replace(/À|Á|Ạ|Ả|Ã|Â|Ầ|Ấ|Ậ|Ẩ|Ẫ|Ă|Ằ|Ắ|Ặ|Ẳ|Ẵ/g, "A");
  s = s.replace(/È|É|Ẹ|Ẻ|Ẽ|Ê|Ề|Ế|Ệ|Ể|Ễ/g, "E");
  s = s.replace(/Ì|Í|Ị|Ỉ|Ĩ/g, "I");
  s = s.replace(/Ò|Ó|Ọ|Ỏ|Õ|Ô|Ồ|Ố|Ộ|Ổ|Ỗ|Ơ|Ờ|Ớ|Ợ|Ở|Ỡ/g, "O");
  s = s.replace(/Ù|Ú|Ụ|Ủ|Ũ|Ư|Ừ|Ứ|Ự|Ử|Ữ/g, "U");
  s = s.replace(/Y|Ý|Y|Ỷ|Ỹ/g, "Y");
  s = s.replace(/Đ/g, "D");
  
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
}

/**
 * Reduce a number to standard Pythagorean outcome (1-9 or 11, 22, 33)
 */
function reduceToNumerology(num: number, limitMaster: boolean = true): number {
  if (num === 0) return 0;
  let current = num;
  while (current >= 10) {
    if (limitMaster && (current === 11 || current === 22 || current === 33)) {
      return current;
    }
    current = String(current)
      .split("")
      .reduce((acc, digit) => acc + Number(digit), 0);
  }
  return current;
}

// Map indicators to standard scientific behavioral explanations
const NUMBER_MEANINGS: Record<number, {
  name: string;
  keyword: string;
  desc: string;
  strengths: string[];
  weaknesses: string[];
}> = {
  1: {
    name: "Nhóm Tính Cách Độc Lập & Tiên Phong",
    keyword: "Chủ động, quyết đoán, năng lực tự định vị cao",
    desc: "Sở hữu năng lượng tự lập mạnh mẽ. Có xu hướng thúc đẩy các kế hoạch độc lập, chịu trách nhiệm tốt và tiên phong dẫn dắt dự án mới.",
    strengths: ["Lãnh đạo tự thân", "Quyết đoán", "Độc lập tư duy", "Tính chủ động"],
    weaknesses: ["Cá nhân hóa cao", "Xu hướng áp đặt", "Thiếu kiên nhẫn"]
  },
  2: {
    name: "Nhóm Tính Cách Hợp Tác & Thấu Cảm",
    keyword: "Hòa nhã, kết nối tốt, nhạy cảm với dữ liệu xã hội",
    desc: "Thiên hướng tự nhiên về sự lắng nghe, hòa giải và thấu cảm. Làm việc hiệu quả cao trong các vị trí yêu cầu đàm phán, kết nối ngoại giao.",
    strengths: ["Lắng nghe chủ động", "Hòa giải xung đột", "Tế nhị ngoại giao", "Trực giác xã hội"],
    weaknesses: ["Do dự suy nghĩ", "Sợ xung đột trực diện", "Dễ bị ảnh hưởng tâm lý"]
  },
  3: {
    name: "Nhóm Tính Cách Biểu Đạt & Sáng Tạo",
    keyword: "Truyền thông tin tốt, hấp thu tri thức nhanh, sáng tạo",
    desc: "Có thế mạnh rõ rệt về ngôn từ, biểu đạt tư duy trực quan và truyền đạt ý tưởng bản thân. Hoạt ngôn, có khả năng tư duy đột phá.",
    strengths: ["Giao tiếp thuyết phục", "Sáng tạo ngôn ngữ", "Năng lượng tích cực", "Dễ tiếp thu tri thức"],
    weaknesses: ["Phân tán sự chú ý", "Nghĩ nhiều hơn thực thi", "Dễ rơi vào hời hợt"]
  },
  4: {
    name: "Nhóm Tính Cách Hệ Thống & Kỷ Luật",
    keyword: "Thực tế, tính tổ chức chặt chẽ, tư duy phân tích",
    desc: "Là hiện thân của tính hệ thống, thực tiễn và kỷ luật cao. Ưu thích môi trường rõ ràng về thông tin, quy trình có cấu trúc bài bản.",
    strengths: ["Kế hoạch chi tiết", "Tính tin cậy tuyệt đối", "Tổ chức dữ liệu", "Bền bỉ thực tế"],
    weaknesses: ["Cố chấp với quy trình", "Ngại thay đổi đột biến", "Nghiêm khắc quá mức"]
  },
  5: {
    name: "Nhóm Tính Cách Thích Ứng & Linh Hoạt",
    keyword: "Đổi mới liên tục, thích nghi cao, mở rộng giới hạn",
    desc: "Khát vọng trải nghiệm thực tế phong phú, năng động và tìm kiếm đổi mới. Khả năng tự xoay xở và thích ứng nhanh với môi trường bất định.",
    strengths: ["Thích nghi hoàn cảnh", "Giải phóng tư duy", "Đổi mới quy trình", "Nhiều kỹ năng mềm"],
    weaknesses: ["Nhanh chán lặp lại", "Thiếu tính kiên định lâu dài", "Sợ ràng buộc cấu trúc"]
  },
  6: {
    name: "Nhóm Tính Cách Hỗ Trợ & Trách Nhiệm",
    keyword: "Bảo trợ nhân sự, quản trị chu kỳ gia đình, thẩm mỹ",
    desc: "Xu hướng chăm sóc, bảo vệ và gánh vác trách nhiệm cao đối với tập thể hoặc gia đình. Tư duy định hướng cộng đồng và phát triển con người.",
    strengths: ["Gánh vác trách nhiệm", "Chăm sóc nhân sự", "Tâm lý ấm áp", "Nhạy bén thẩm mỹ"],
    weaknesses: ["Dễ ôm đồm lo âu", "Thích can thiệp kiểm soát", "Khó từ chối yêu cầu"]
  },
  7: {
    name: "Nhóm Tính Cách Nghiên Cứu & Trực Giác",
    keyword: "Tư duy phân tích sâu, đúc kết mô hình, thích độc lập",
    desc: "Có nhu cầu tự nhiên trong việc phân tích cốt lõi vấn đề, đúc kết quy luật. Thích tự học tập độc lập, nghiên cứu sâu sắc và quan sát khách quan.",
    strengths: ["Phân tích hệ thống", "Tập trung chuyên sâu", "Trực giác phản biện", "Khách quan"],
    weaknesses: ["Khom núp khép kín", "Dễ rơi vào hoài nghi", "Nghiêm trọng hóa lỗi bộ máy"]
  },
  8: {
    name: "Nhóm Tính Cách Quản Trị & Thực Thi",
    keyword: "Tập trung hiệu suất, quản lý tài nguyên, ý chí bền bỉ",
    desc: "Có xu hướng làm việc hướng tới mục tiêu lớn, quản lý tài chính và tối ưu tài nguyên hiệu quả. Sở hữu bản lĩnh chỉ đạo và khả năng chịu áp lực lớn.",
    strengths: ["Kiểm soát hiệu suất", "Tối ưu hóa nguồn tài lực", "Ý chí thực thi lớn", "Công bằng lý trí"],
    weaknesses: ["Cơ hội vật chất cao", "Dễ bị bóp nghẹt bởi áp lực", "Giao tiếp lạnh lùng"]
  },
  9: {
    name: "Nhóm Tính Cách Nhân Văn & Hoài Bão",
    keyword: "Lý tưởng xã hội, tầm nhìn dài hạn, tư duy cộng đồng",
    desc: "Xu hướng định hướng hoạt động theo các giá trị bền vững và nhân văn cho xã hội. Mong muốn đóng góp tri thức mang tính đại chúng.",
    strengths: ["Nhân ái xã hội", "Ý tưởng vĩ mô", "Truyền cảm hứng lớn", "Nghệ thuật & Tầm nhìn"],
    weaknesses: ["Lý tưởng phi thực tế", "Khó tha thứ lỗi sai lớn", "Dễ chông chênh tài chính"]
  },
  11: {
    name: "Tính Cách Master Trực Giác (Chỉ số 11)",
    keyword: "Trực giác nhạy bén tuyệt đối, khả năng khơi gợi truyền cảm",
    desc: "Sự kết hợp giữa lý thuyết thấu thấu cảm của số 2 nâng cấp lên tầng nhận thức ý chí cao hơn. Nhạy bén đặc biệt trong việc nắm bắt tâm lý cộng đồng.",
    strengths: ["Trực giác tâm lý vượt bậc", "Định vị xu thế", "Lòng thấu cảm sâu", "Sức hút cá nhân tinh tế"],
    weaknesses: ["Rối loạn lo âu hệ thần kinh", "Xung đột nội tâm mạnh", "Bài xích khi áp lực"]
  },
  22: {
    name: "Tính Cách Master Tạo Lập (Chỉ số 22)",
    keyword: "Kiến tạo đại cấu trúc, khả năng tích hợp thực tế khổng lồ",
    desc: "Biến các tầm nhìn phức tạp phi thực tế trở thành hiện thực quy mô lớn thông qua việc thiết lập quy chuẩn kỹ thuật xuất sắc.",
    strengths: ["Hoạt động quản trị vĩ mô", "Vận hành thực thi", "Quy mô hệ thống", "Kiên cường"],
    weaknesses: ["Kỳ vọng kiểm soát lớn", "Quá tải giới hạn tinh thần", "Yêu cầu tuyệt đối"]
  },
  33: {
    name: "Tính Cách Master Giáo Dưỡng (Chỉ số 33)",
    keyword: "Phục vụ nhân sinh vô điều kiện, giáo dục và chữa lành",
    desc: "Năng lực lắng nghe và điều chuyển cảm xúc tuyệt vời. Mang lại sự bình yên, định hướng tinh thần tích cực cho những cá nhân đang khủng hoảng.",
    strengths: ["Năng lượng chữa lành tự nhiên", "Thông thái xã hội", "Tận tâm", "Bảo hộ tinh thần"],
    weaknesses: ["Quá tải do nhận diện nỗi đau", "Không biết xả stress", "Dễ bị lừa gạt lòng tin"]
  }
};

export const ThanSoHocTab: React.FC<{ t: (key: string) => string }> = ({ t }) => {
  const [fullName, setFullName] = useState<string>("");
  const [numerologyQuestion, setNumerologyQuestion] = useState<string>("");
  const [interimNumerologyQuestion, setInterimNumerologyQuestion] = useState<string>("");
  const [speakingThanSoHoc, setSpeakingThanSoHoc] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [aiAnalysis, setAiAnalysis] = useState<string>("");
  const [phaseText, setPhaseText] = useState<string>("");

  const speakThanSoHocResult = (text: string) => {
    if (speakingThanSoHoc) {
      cancelSpeech();
      setSpeakingThanSoHoc(false);
      return;
    }
    speakTextHelper(
      text,
      () => setSpeakingThanSoHoc(true),
      () => setSpeakingThanSoHoc(false),
      () => setSpeakingThanSoHoc(false)
    );
  };
  const [expandedCard, setExpandedCard] = useState<string | null>("lifePath");

  // Process the birthday inputs - Refactored to separate Day/Month/Year
  const [day, setDay] = useState<number | "">("");
  const [month, setMonth] = useState<number | "">("");
  const [year, setYear] = useState<number | "">("");

  const birthDate = `${year || 1995}-${String(month || 10).padStart(2, '0')}-${String(day || 25).padStart(2, '0')}`;

  const parsedDate = useMemo(() => {
    return { 
      year: year === "" ? 1995 : year, 
      month: month === "" ? 10 : month, 
      day: day === "" ? 25 : day 
    };
  }, [year, month, day]);

  // Dynamic analysis helper for names (converts step by step)
  const nameAnalysisData = useMemo(() => {
    const rawClean = removeVietnameseTones(fullName || "AN");
    const letters = rawClean.replace(/[^A-Z]/g, "").split("");
    
    const vowels: { char: string; val: number }[] = [];
    const consonants: { char: string; val: number }[] = [];
    let expressionSum = 0;
    let soulUrgeSum = 0;
    let personalitySum = 0;

    letters.forEach(char => {
      const val = LETTER_VALUES[char] || 0;
      expressionSum += val;
      if (VOWELS.has(char)) {
        vowels.push({ char, val });
        soulUrgeSum += val;
      } else {
        consonants.push({ char, val });
        personalitySum += val;
      }
    });

    return {
      lettersCount: letters.length,
      vowelsCount: vowels.length,
      consonantsCount: consonants.length,
      vowelsList: vowels,
      consonantsList: consonants,
      expressionSum,
      soulUrgeSum,
      personalitySum
    };
  }, [fullName]);

  // Compute Core Numbers and detailed step-by-step math trace
  const indicators = useMemo(() => {
    const { day, month, year } = parsedDate;
    
    // 1. Life Path
    const redDay = reduceToNumerology(day, false);
    const redMonth = reduceToNumerology(month, false);
    const redYear = reduceToNumerology(year, false);
    const lifePathRaw = redDay + redMonth + redYear;
    const lifePathNum = reduceToNumerology(lifePathRaw, true);

    const yearDigits = String(year).split("").map(Number);
    const yearDigitsStr = yearDigits.join("+");
    const yearDigitsSum = yearDigits.reduce((acc, d) => acc + d, 0);
    const yearDigitsSumStr = yearDigitsSum >= 10 ? ` -> ${Math.floor(yearDigitsSum/10)}+${yearDigitsSum%10} = ${redYear}` : "";

    const lifePathTrace = {
      formula: `Đường Đời = ∑(Ngày sinh) + ∑(Tháng sinh) + ∑(Năm sinh)`,
      trace: `Ngày: ${day >= 10 ? `${Math.floor(day/10)}+${day%10} = ` : ""}${redDay} | Tháng: ${month >= 10 ? `${Math.floor(month/10)}+${month%10} = ` : ""}${redMonth} | Năm: ${yearDigitsStr} = ${yearDigitsSum}${yearDigitsSumStr} (${redYear}) \n=> Tổng: ${redDay} + ${redMonth} + ${redYear} = ${lifePathRaw} -> ${lifePathNum}`
    };

    // 2. Birth Day Number
    const birthDayNum = parsedDate.day === 11 || parsedDate.day === 22 ? parsedDate.day : reduceToNumerology(parsedDate.day, false);
    const birthDayTrace = {
      formula: `Ngày Sinh = Ngày sinh rút gọn`,
      trace: parsedDate.day >= 10 && parsedDate.day !== 11 && parsedDate.day !== 22 
        ? `${Math.floor(parsedDate.day/10)} + ${parsedDate.day%10} = ${birthDayNum}` 
        : `Giữ nguyên = ${birthDayNum}`
    };

    // 3. Attitude Number
    const attitudeRaw = day + month;
    const attitudeNum = reduceToNumerology(attitudeRaw, false);
    const attitudeTrace = {
      formula: `Thái Độ = ∑(Ngày sinh + Tháng sinh)`,
      trace: `(${day} + ${month}) = ${attitudeRaw} -> ${Math.floor(attitudeRaw/10)} + ${attitudeRaw%10} = ${attitudeNum}`
    };

    // Name-based core indicators (Destiny, Soul Urge, Personality)
    const destinyNum = reduceToNumerology(nameAnalysisData.expressionSum, true);
    const soulUrgeNum = reduceToNumerology(nameAnalysisData.soulUrgeSum, true);
    const personalityNum = reduceToNumerology(nameAnalysisData.personalitySum, true);

    const formatNameTrace = (list: { char: string; val: number }[], rawSum: number, result: number, label: string) => {
      const mapStr = list.map(item => `${item.char}(${item.val})`).join("+");
      const shortMap = mapStr.length > 35 ? mapStr.substring(0, 32) + "..." : mapStr;
      return {
        formula: `${label} = ∑(${shortMap}) = ${rawSum}`,
        trace: `Tổng trị số: ${rawSum} -> Rút gọn: ${result}`
      };
    };

    const destinyTrace = formatNameTrace(
      nameAnalysisData.vowelsList.concat(nameAnalysisData.consonantsList), 
      nameAnalysisData.expressionSum, 
      destinyNum,
      "Sứ Mệnh"
    );
    const soulUrgeTrace = formatNameTrace(nameAnalysisData.vowelsList, nameAnalysisData.soulUrgeSum, soulUrgeNum, "Linh Hồn");
    const personalityTrace = formatNameTrace(nameAnalysisData.consonantsList, nameAnalysisData.personalitySum, personalityNum, "Nhân Cách");

    return {
      lifePath: lifePathNum,
      destiny: destinyNum,
      soulUrge: soulUrgeNum,
      personality: personalityNum,
      birthDay: birthDayNum,
      attitude: attitudeNum,
      lifePathTrace,
      birthDayTrace,
      attitudeTrace,
      destinyTrace,
      soulUrgeTrace,
      personalityTrace,
      rawLetters: nameAnalysisData.vowelsList.concat(nameAnalysisData.consonantsList).map(i => i.char)
    };
  }, [parsedDate, nameAnalysisData]);

  // Calculate occurrences for Birth Chart & Name Chart grids
  const birthGrid = useMemo(() => {
    const digits = `${parsedDate.day}${parsedDate.month}${parsedDate.year}`.split("").map(Number);
    const counts: Record<number, number> = { 1:0, 2:0, 3:0, 4:0, 5:0, 6:0, 7:0, 8:0, 9:0 };
    digits.forEach(d => {
      if (d > 0 && d <= 9) counts[d]++;
    });
    return counts;
  }, [parsedDate]);

  const nameGrid = useMemo(() => {
    const counts: Record<number, number> = { 1:0, 2:0, 3:0, 4:0, 5:0, 6:0, 7:0, 8:0, 9:0 };
    const nameStr = removeVietnameseTones(fullName || "");
    const letters = nameStr.replace(/[^A-Z]/g, "").split("");
    letters.forEach(char => {
      const val = LETTER_VALUES[char];
      if (val) counts[val]++;
    });
    return counts;
  }, [fullName]);

  // Determine active arrows of individuality
  const arrowsDescription = useMemo(() => {
    const bg = birthGrid;
    const active: { name: string; type: "full" | "empty"; desc: string; coordinates: string }[] = [];

    // Full Arrows
    if (bg[1] > 0 && bg[2] > 0 && bg[3] > 0) active.push({ name: "Kế hoạch & Tổ chức", type: "full", desc: "Sở hữu tư duy sắp xếp công việc bài bản, cấu trúc hóa thông tin tốt.", coordinates: "Trực 1-2-3" });
    if (bg[4] > 0 && bg[5] > 0 && bg[6] > 0) active.push({ name: "Ý chí & Nghị tâm", type: "full", desc: "Quyết tâm kiên cường, định hướng hành động cực bền bỉ.", coordinates: "Trực 4-5-6" });
    if (bg[7] > 0 && bg[8] > 0 && bg[9] > 0) active.push({ name: "Trải nghiệm & Thực chiến", type: "full", desc: "Có xu hướng thích kiểm thử thực tế, đúc kết kinh nghiệm lâm sàng.", coordinates: "Trực 7-8-9" });
    if (bg[1] > 0 && bg[4] > 0 && bg[7] > 0) active.push({ name: "Cơ sở Vật chế Thực tiễn", type: "full", desc: "Thực tế, vững chãi, giỏi ứng phó trực quan với hiện thực vật lý.", coordinates: "Trực 1-4-7" });
    if (bg[2] > 0 && bg[5] > 0 && bg[8] > 0) active.push({ name: "Trực cảm & Tâm hồn", type: "full", desc: "Nhận biết cảm xúc nhạy bén, sâu sắc, có khả năng cân bằng nội tâm.", coordinates: "Trực 2-5-8" });
    if (bg[3] > 0 && bg[6] > 0 && bg[9] > 0) active.push({ name: "Phân tích Trí tuệ", type: "full", desc: "Khả năng suy logic cao, hấp thụ lý thuyết nhanh, tư duy có chiều sâu.", coordinates: "Trực 3-6-9" });
    if (bg[1] > 0 && bg[5] > 0 && bg[9] > 0) active.push({ name: "Ý chí Quyết tâm", type: "full", desc: "Kiên định tuyệt đối hướng mục tiêu, không ngại trở ngại quy mô.", coordinates: "Trực Chéo 1-5-9" });
    if (bg[3] > 0 && bg[5] > 0 && bg[7] > 0) active.push({ name: "Sự thấu cảm Tâm linh", type: "full", desc: "Trực giác nhạy bén, thiên hướng tìm hiểu triết lý vũ trụ nhân sinh.", coordinates: "Trực Chéo 3-5-7" });

    // Empty Arrows
    if (bg[1] === 0 && bg[2] === 0 && bg[3] === 0) active.push({ name: "Xu hướng Trì hoãn", type: "empty", desc: "Gặp khó khăn nhẹ trong việc tối ưu hóa kế hoạch hành động ban đầu.", coordinates: "Thiếu 1-2-3" });
    if (bg[4] === 0 && bg[5] === 0 && bg[6] === 0) active.push({ name: "Dễ dao động", type: "empty", desc: "Cần rèn luyện ý chí phản kháng khi đối diện hoàn cảnh bất lợi kéo dài.", coordinates: "Thiếu 4-5-6" });
    if (bg[7] === 0 && bg[8] === 0 && bg[9] === 0) active.push({ name: "Thụ động hành vi", type: "empty", desc: "Ngại va dịch môi trường mới, ưa thích nằm trong vùng lập trình an toàn.", coordinates: "Thiếu 7-8-9" });
    if (bg[1] === 0 && bg[4] === 0 && bg[7] === 0) active.push({ name: "Bay bổng phi thực tiễn", type: "empty", desc: "Đôi lúc lý thuyết hóa thực tại, bỏ quên các chuẩn mực cơ bản.", coordinates: "Thiếu 1-4-7" });
    if (bg[2] === 0 && bg[5] === 0 && bg[8] === 0) active.push({ name: "Dễ tổn thương ngầm", type: "empty", desc: "Tiết chế cảm xúc cá nhân sâu thẳm, cần rèn luyện bộc lộ tâm tư.", coordinates: "Thiếu 2-5-8" });
    if (bg[3] === 0 && bg[6] === 0 && bg[9] === 0) active.push({ name: "Đãng trí hệ thống", type: "empty", desc: "Cần hỗ trợ ghi chép nhật ký công việc để tránh xao nhãng liên tục.", coordinates: "Thiếu 3-6-9" });
    if (bg[1] === 0 && bg[5] === 0 && bg[9] === 0) active.push({ name: "Do dự bước tiến", type: "empty", desc: "Hay tốn thời gian cân nhắc thiệt hơn trước các bước ngoặt.", coordinates: "Thiếu 1-5-9" });
    if (bg[3] === 0 && bg[5] === 0 && bg[7] === 0) active.push({ name: "Hoài nghi hệ thống", type: "empty", desc: "Thận trọng quá mức, đòi hỏi thực nghiệm nghiêm ngặt mới đặt lòng tin.", coordinates: "Thiếu 3-5-7" });

    return active;
  }, [birthGrid]);

  const handleAiAnalysis = async () => {
    cancelSpeech();
    setSpeakingThanSoHoc(false);
    setIsAnalyzing(true);
    setAiAnalysis("");
    setPhaseText("🔮 Khởi tạo Bản đồ Số học...");

    const systemInstruction = `Bạn là Đại Sư Thần Số Học lỗi lạc của trường phái Pythagoras cổ điển kết hợp khoa học hành vi hiện đại.
Nhiệm vụ của bạn là lập bài đại luận giải thần số học cực kỳ chi tiết, uyên bác, giàu tính thực tiễn và vô cùng mạch lạc.
Sử dụng ngôn từ tinh tế, khách quan, giàu năng lượng tích cực và hướng nghiệp khoa học.
Phân tích sâu sắc, bóc tách bản chất, không lặp từ và không đưa ra các nhận định sáo rỗng.

CÁC QUY TẮC PHẢI TUÂN THỦ TUYỆT ĐỐI:
1. TUYỆT ĐỐI KHÔNG sử dụng các ký hiệu toán học viết tắt vô nghĩa, các biến công thức hoặc ký hiệu LaTeX như $L_p$, $D_e$, $S_u$, $P_e$, $L_p = 4$, $D_e = 5$, v.v. để biểu thị các chỉ số. Hãy ghi rõ bằng tiếng Việt đầy đủ và trang trọng là "chỉ số Đường đời", "chỉ số Sứ mệnh", "chỉ số Linh hồn", "chỉ số Nhân cách", "chỉ số Ngày sinh", "chỉ số Thái độ". Người dùng không hiểu và cực kỳ ghét các ký hiệu viết tắt toán học như $L_p$ hay $D_e$.
2. TUYỆT ĐỐI KHÔNG vẽ bất kỳ biểu đồ ASCII, sơ đồ cây, bệ phóng, tên lửa, hộp thoại giả lập, hay các ký tự vẽ hình như "+-----+", "|", "/", "\\", "--->", "---+ ->" v.v. Tất cả thông tin phải được diễn giải thành văn xuôi tiếng Việt hoàn chỉnh hoặc danh sách gạch đầu dòng Markdown thông thường.
3. TUYỆT ĐỐI KHÔNG sử dụng các khối code block (\`\`\`) hay tag HTML <pre> để bọc nội dung vì chúng làm chữ bị kéo dài ngang và bị tràn/ẩn khuất trên màn hình điện thoại di động. Hãy trình bày nội dung tràn lề, tự động xuống dòng linh hoạt bằng Markdown tiêu chuẩn để tối ưu hiển thị 100% trên thiết bị di động.`;

    const thanSoHocPhases = [
      {
        phaseIndex: 1,
        phaseLabelText: "🔮 1. Diễn Toán Sự Phối Hợp Đường Đời & Sứ Mệnh...",
        prompt: `Dưới đây là Tài liệu Kiến thức Thần số học Chuyên sâu của bạn làm nền tảng lý thuyết:
============================
${NUMEROLOGY_KNOWLEDGE_BASE}
============================

Dựa trên tài liệu này, hãy lập PHẦN 1 của bài đại luận giải Thần số học cho đối tượng sau:
- Họ tên: ${fullName || "Ẩn danh"}
- Ngày sinh Dương Lịch: ${parsedDate.day}/${parsedDate.month}/${parsedDate.year}

CÁC CHỈ SỐ CỐT LÕI THỰC TẾ:
- Đường đời (Life Path): ${indicators.lifePath} - ${NUMBER_MEANINGS[indicators.lifePath]?.keyword || ""}
- Sứ mệnh (Destiny): ${indicators.destiny} - ${NUMBER_MEANINGS[indicators.destiny]?.keyword || ""}

PHẦN 1 này bắt buộc phải có:
1. **Tiêu đề lớn nổi bật bằng Markdown**:
   # ĐẠI LUẬN GIẢI THẦN SỐ HỌC PYTHAGORAS CHUYÊN SÂU
   ---

2. **Mối liên kết Vận hành Logic giữa Đường Đời (${indicators.lifePath}) và Sứ Mệnh (${indicators.destiny})**:
   - Phân tích chi tiết sự tương quan, cộng hưởng hoặc xung đột năng lượng giữa hai chỉ số này.
   - Nếu có mâu thuẫn năng lượng (ví dụ số 4 thực tế đối nghịch số 5 phiêu lưu, hay số 1 độc lập đối nghịch số 2 thấu cảm): Hãy vạch rõ giải pháp "Điểm cân bằng" thực tế nhất để chuyển hóa xung đột nội tâm.
   - Luận giải có chiều sâu vượt bậc, tập trung vào mô hình tâm lý thực tế. Không viết chung chung.
   - TUYỆT ĐỐI không dùng ký hiệu toán học hay hộp vẽ ký tự.`
      },
      {
        phaseIndex: 2,
        phaseLabelText: "🔮 2. Khám Phá Khát Vọng Linh Hồn & Vỏ Bọc Nhân Cách...",
        prompt: `Hãy thực hiện tiếp PHẦN 2 của bài luận giải chuyên sâu.
CÁC CHỈ SỐ CỦA ĐỐI TƯỢNG:
- Linh hồn (Soul Urge): ${indicators.soulUrge} - ${NUMBER_MEANINGS[indicators.soulUrge]?.keyword || ""}
- Nhân cách (Personality): ${indicators.personality} - ${NUMBER_MEANINGS[indicators.personality]?.keyword || ""}

PHẦN 2 này bắt buộc phải:
1. **Bóc tách Động lực Nội tâm Linh hồn (${indicators.soulUrge}) và Thể hiện Nhân cách bên ngoài (${indicators.personality})**:
   - Khám phá những nhu cầu khao khát sâu thẳm nhất nuôi dưỡng niềm vui của Linh hồn (${indicators.soulUrge}).
   - Đối chiếu với "Bộ lọc phản xạ xã hội" của Nhân cách (${indicators.personality}).
   - Phân tích sự ăn khớp hay lệch pha giữa vỏ bọc bên ngoài và nội tâm bên trong. Đưa ra giải pháp giúp đối tượng sống thật, khai phóng năng lượng tự thân tối đa.

LƯU Ý CỰC KỲ QUAN TRỌNG:
- Hãy đọc kỹ phần cuối của bài trước đó để viết tiếp nối câu/ý chí dang dở một cách trơn tru tuyệt đối, tạo thành một mạch văn liên mạch không đứt gãy.
- TUYỆT ĐỐI không dùng ký hiệu viết tắt, không dùng code blocks (\`\`\`) và không vẽ hình ký tự.`
      },
      {
        phaseIndex: 3,
        phaseLabelText: "🔮 3. Luận Ma Trận Trục Pythagoras & Chu Kỳ Năm Cá Nhân...",
        prompt: `Hãy thực hiện tiếp PHẦN 3 của bài luận giải chuyên sâu.
THÔNG TIN MA TRẬN:
- Ma trận ngày sinh: Số 1 xuất hiện ${birthGrid[1]} lần, Số 2: ${birthGrid[2]} lần, Số 3: ${birthGrid[3]} lần, Số 4: ${birthGrid[4]} lần, Số 5: ${birthGrid[5]} lần, Số 6: ${birthGrid[6]} lần, Số 7: ${birthGrid[7]} lần, Số 8: ${birthGrid[8]} lần, Số 9: ${birthGrid[9]} lần.
- Các trục mũi tên hiện diện:
${arrowsDescription.length > 0 
  ? arrowsDescription.map(a => `* ${a.name} (${a.coordinates}): ${a.type === 'full' ? 'Trục đầy đặn' : 'Trục khuyết thiếu'}. ${a.desc}`).join("\n")
  : "Không có trục mũi tên đặc biệt."
}

PHẦN 3 này bắt buộc phải:
1. **Đánh giá sự khuyết thiếu hoặc dồi dào trong Ma trận ngày sinh & họ tên**:
   - Phân tích cách chế ngự sự dư thừa ô số và giải pháp bù đắp các ô số bị trống.
   - Gợi ý 2-3 hành động rèn luyện cụ thể hàng ngày để "điền khuyết" ô số thiếu.

2. **Dự báo chu kỳ Năm Cá Nhân hiện tại của đối tượng (Năm 2026 & Năm 2027)**:
   - Tính toán và giải nghĩa chi tiết con số Năm Cá Nhân 2026 và 2027 của đối tượng.
   - Đưa ra lời khuyên định hướng phân bổ năng lượng phù hợp (năm nào nên hành động mạo hiểm, năm nào nên quay vào trong tích lũy nội lực).
   - TUYỆT ĐỐI KHÔNG vẽ bất kỳ sơ đồ tiến trình, mũi tên hay hình vẽ ký tự nào (như "---+->"). Chỉ trình bày bằng các đoạn văn tự nhiên rõ ràng, dễ đọc trên di động.

LƯU Ý CỰC KỲ QUAN TRỌNG:
- Hãy đọc kỹ phần cuối của bài trước đó để tiếp tục viết liền mạch, giữ vững giọng điệu uyên bác của Đại Sư.
- TUYỆT ĐỐI không dùng ký hiệu toán học viết tắt hay vẽ sơ đồ ASCII.`
      },
      {
        phaseIndex: 4,
        phaseLabelText: "🔮 4. Vạch Tuyến 4 Chặng Cuộc Đời & Định Hướng Cải Vận...",
        prompt: `Hãy thực hiện PHẦN 4 cuối cùng của bài luận giải chuyên sâu để hoàn thành trọn vẹn bản đồ số học.
CÂU HỎI THẮC MẮC CHUYÊN BIỆT CỦA ĐỐI TƯỢNG (Nếu có):
"${numerologyQuestion || "Phân tích tổng quan cấu trúc năng lực tư duy, công việc phù hợp và thử thách cuộc đời."}"

PHẦN 4 này bắt buộc phải:
1. **Bóc tách 4 Chặng Cuộc Đời (Pinnacles) & Thách thức tương ứng**:
   - Liệt kê rõ ràng các mốc tuổi chặng đời chính theo định lý Pythagoras kèm theo bài học và chủ đề của từng chặng.
   - Chỉ ra thách thức lớn nhất ở mỗi chặng cần chuyển hóa.
   - TUYỆT ĐỐI không vẽ bệ phóng hay hình vẽ hộp giả lập ("+----"). Chỉ viết dưới dạng danh sách gạch đầu dòng tinh tế.

2. **Giải quyết trực diện thắc mắc chuyên biệt**:
   - Trả lời thấu đáo câu hỏi riêng ở trên dựa trên toàn bộ chỉ số cốt lõi, ma trận năng lực và xu hướng nghề nghiệp tối ưu của họ.

3. **Lộ trình phát triển bản thân và định hướng cải vận thực tế**:
   - Đưa ra danh sách hành động thiết thực từng ngày dưới dạng gạch đầu dòng rõ ràng để nâng cao rung động năng lượng tích cực.

LƯU Ý CỰC KỲ QUAN TRỌNG:
- Hãy đọc kỹ phần cuối của bài trước đó để tiếp nối mạch văn trọn vẹn. Trình bày tuyệt đẹp, cấu trúc phân cấp tinh tế.
- TUYỆT ĐỐI KHÔNG dùng ký hiệu viết tắt hay code block (\`\`\`) hay tag HTML <pre>.`
      }
    ];

    let continuousAnalysisText = "";
    const apiHistory: any[] = [];

    try {
      const aiInstance = getAI();

      for (let p = 0; p < thanSoHocPhases.length; p++) {
        const phase = thanSoHocPhases[p];
        setPhaseText(phase.phaseLabelText);

        apiHistory.push({ role: "user", parts: [{ text: phase.prompt }] });

        const stream = await aiInstance.models.generateContentStream({
          model: GEMINI_MODEL,
          contents: apiHistory,
          config: {
            systemInstruction: systemInstruction,
            maxOutputTokens: 8192,
          }
        });

        let phaseTextAccumulator = "";
        let lastUpdate = Date.now();

        for await (const chunk of stream) {
          phaseTextAccumulator += chunk.text || "";
          const combinedText = continuousAnalysisText + (continuousAnalysisText && phaseTextAccumulator ? "\n\n" : "") + phaseTextAccumulator;

          if (Date.now() - lastUpdate > 50) {
            setAiAnalysis(combinedText);
            lastUpdate = Date.now();
          }
        }

        continuousAnalysisText += (continuousAnalysisText && phaseTextAccumulator ? "\n\n" : "") + phaseTextAccumulator;
        apiHistory.push({ role: "model", parts: [{ text: phaseTextAccumulator }] });

        // Synchronize and set final state of this phase
        setAiAnalysis(continuousAnalysisText);

        if (p < thanSoHocPhases.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, 800));
        }
      }

      setPhaseText("");
    } catch (err) {
      console.error(err);
      setAiAnalysis("Hệ thống kết nối AI tạm thời gián đoạn. Vui lòng kiểm tra lại cấu hình API key cá nhân.");
    } finally {
      setIsAnalyzing(false);
      setPhaseText("");
    }
  };

  const nameParsingStats = (
    <div className="flex flex-wrap items-center gap-3 mt-4 pt-4 border-t border-slate-200 text-[11px] font-sans text-slate-500 tracking-wide">
      <span className="bg-white border border-slate-200 px-3 py-1 rounded-full shadow-sm text-slate-700 font-medium">
        KÝ TỰ HỌ TÊN: <strong className="text-slate-900 font-bold tracking-tight">{nameAnalysisData.lettersCount}</strong>
      </span>
      <span className="bg-white border border-blue-100 px-3 py-1 rounded-full shadow-sm text-blue-700 font-medium">
        NGUYÊN ÂM: <strong className="font-bold tracking-tight">{nameAnalysisData.vowelsCount}</strong>
      </span>
      <span className="bg-white border border-indigo-100 px-3 py-1 rounded-full shadow-sm text-indigo-700 font-medium">
        PHỤ ÂM: <strong className="font-bold tracking-tight">{nameAnalysisData.consonantsCount}</strong>
      </span>
      <span className="bg-white border border-emerald-100 px-3 py-1 rounded-full shadow-sm text-emerald-800 font-medium">
        NGÀY SINH: <strong className="text-slate-900 font-bold tracking-tight">{parsedDate.day}/{parsedDate.month}/{parsedDate.year}</strong>
      </span>
    </div>
  );

  return (
    <div className="w-full space-y-8 pb-24 font-sans text-slate-800">
      
      {/* Top Section - Educational Intro & Clean Scientific Query Bar */}
      <div id="numerology-header" className="bg-white border border-indigo-100 rounded-2xl p-4 md:p-5 shadow-lg shadow-indigo-50/50 relative overflow-hidden">
        <div className="absolute right-0 top-0 p-6 opacity-[0.03]">
          <Sigma size={120} />
        </div>
        
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-700 shadow-inner border border-indigo-100">
            <Sigma size={28} />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tighter">
              Thần Số Học
            </h1>
            <div className="inline-flex bg-indigo-100 text-indigo-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest">
              Định lý Pythagoras
            </div>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl">
          <p className="text-xs text-slate-600 leading-relaxed font-medium max-w-2xl">
            Giải mã chu kỳ phát triển cá nhân qua phân tích họ tên và ngày sinh theo định lý Pythagoras.
          </p>
        </div>

        {/* Inputs row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
          <div className="space-y-1 bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <User size={12} className="text-slate-500" />
              Họ tên hoàn chỉnh
            </label>
            <input
              type="text"
              id="name-input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="VÍ DỤ: NGUYEN VAN AN"
              className="w-full px-2 py-1.5 rounded-lg border border-slate-100 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 bg-slate-50 font-sans font-medium uppercase text-slate-900 text-xs placeholder:text-slate-400 transition-colors"
            />
          </div>
          
          <div className="space-y-1 bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar size={12} className="text-slate-500" />
              Ngày sinh dương lịch
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              <input type="number" placeholder="Ngày" min="1" max="31" value={day} onChange={(e) => setDay(e.target.value === "" ? "" : parseInt(e.target.value) || "")} className="px-1 py-1.5 rounded-lg border border-slate-100 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 bg-slate-50 font-sans font-medium text-slate-900 text-xs transition-colors text-center" />
              <input type="number" placeholder="Tháng" min="1" max="12" value={month} onChange={(e) => setMonth(e.target.value === "" ? "" : parseInt(e.target.value) || "")} className="px-1 py-1.5 rounded-lg border border-slate-100 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 bg-slate-50 font-sans font-medium text-slate-900 text-xs transition-colors text-center" />
              <input type="number" placeholder="Năm" min="1900" max="2100" value={year} onChange={(e) => setYear(e.target.value === "" ? "" : parseInt(e.target.value) || "")} className="px-1 py-1.5 rounded-lg border border-slate-100 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 bg-slate-50 font-sans font-medium text-slate-900 text-xs transition-colors text-center" />
            </div>
          </div>
        </div>

        {nameParsingStats}
      </div>

      {/* Main Dashboard - Left core cards, Right numerical grids */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Core Mathematical Indicators (Accordion Details) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <Activity size={16} className="text-slate-600" />
              Bảng Véc-tơ Chỉ Số Cốt Lõi
            </h2>
            <span className="text-[10px] font-mono text-slate-400">Click xem phân tích lý thuyết và chứng minh toán học</span>
          </div>

          <div className="space-y-4">
            
            {/* 1. Life Path (Đường Đời) */}
            <div 
              id="indicator-lifepath"
              className={`bg-white border border-l-[6px] border-l-indigo-500 rounded-xl transition-all duration-300 cursor-pointer group ${expandedCard === "lifePath" ? "border-l-indigo-600 border-indigo-400 shadow-lg shadow-indigo-100 ring-2 ring-indigo-50/70" : "border-slate-100 hover:border-indigo-200 shadow-sm"}`}
              onClick={() => setExpandedCard(expandedCard === "lifePath" ? null : "lifePath")}
            >
              <div className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-50 rounded-lg text-slate-700 hidden sm:block">
                    <Compass size={16} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">1. Đường Đời (Life Path)</h3>
                      <span className="font-sans text-[9px] text-indigo-600 font-bold tracking-tight bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded-md">ĐƯỜNG ĐỜI</span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5">Vector thực thi cốt lõi của vận mệnh</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-xl font-black font-mono text-slate-900">{indicators.lifePath}</span>
                  </div>
                  <ChevronDown size={14} className={`text-slate-400 transition-transform ${expandedCard === "lifePath" ? "rotate-180 text-slate-800" : ""}`} />
                </div>
              </div>

              <AnimatePresence initial={false}>
                {expandedCard === "lifePath" && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="overflow-hidden border-t border-slate-100 bg-slate-50/50"
                  >
                    <div className="p-5 space-y-4 text-xs">
                      <div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Phương trình & Rút gọn</div>
                        <div className="font-mono text-[10px] bg-white border border-slate-200 rounded p-2.5 text-slate-600 block whitespace-pre-line leading-relaxed">
                          {indicators.lifePathTrace.formula} {"\n"}
                          {indicators.lifePathTrace.trace}
                        </div>
                      </div>

                      <div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Nhận diện mô hình tâm lý</div>
                        <h4 className="text-xs font-bold text-slate-850 mt-1">{NUMBER_MEANINGS[indicators.lifePath]?.name}</h4>
                        <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                          {NUMBER_MEANINGS[indicators.lifePath]?.desc}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                        <div className="bg-emerald-50/30 border border-emerald-100/65 rounded-xl p-3">
                          <div className="text-emerald-800 font-bold text-[10px] uppercase tracking-wide mb-1.5 flex items-center gap-1">
                            <CheckCircle2 size={11} /> Ưu điểm véc-tơ
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {NUMBER_MEANINGS[indicators.lifePath]?.strengths.map((s, idx) => (
                              <span key={idx} className="bg-emerald-100/50 border border-emerald-200/50 text-emerald-800 text-[10px] px-2 py-0.5 rounded-full font-medium">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="bg-slate-100/50 border border-slate-200 rounded-xl p-3">
                          <div className="text-slate-700 font-bold text-[10px] uppercase tracking-wide mb-1.5 flex items-center gap-1">
                            <AlertCircle size={11} /> Điểm nghẽn năng lượng
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {NUMBER_MEANINGS[indicators.lifePath]?.weaknesses.map((w, idx) => (
                              <span key={idx} className="bg-slate-200/50 border border-slate-300 text-slate-700 text-[10px] px-2 py-0.5 rounded-full font-medium">
                                {w}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 2. Destiny (Sứ Mệnh) */}
            <div 
              id="indicator-destiny"
              className={`bg-white border border-l-[6px] border-l-emerald-500 rounded-xl transition-all duration-300 cursor-pointer group ${expandedCard === "destiny" ? "border-l-emerald-600 border-emerald-400 shadow-lg shadow-emerald-100 ring-2 ring-emerald-50/70" : "border-slate-100 hover:border-emerald-200 shadow-sm"}`}
              onClick={() => setExpandedCard(expandedCard === "destiny" ? null : "destiny")}
            >
              <div className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-50 rounded-lg text-slate-700 hidden sm:block">
                    <Award size={16} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">2. Sứ Mệnh (Destiny)</h3>
                      <span className="font-sans text-[9px] text-emerald-600 font-bold tracking-tight bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded-md">SỨ MỆNH</span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5">Định hướng mục tiêu năng lực xã hội</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-xl font-black font-mono text-slate-900">{indicators.destiny}</span>
                  </div>
                  <ChevronDown size={14} className={`text-slate-400 transition-transform ${expandedCard === "destiny" ? "rotate-180 text-slate-800" : ""}`} />
                </div>
              </div>

              <AnimatePresence initial={false}>
                {expandedCard === "destiny" && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="overflow-hidden border-t border-slate-100 bg-slate-50/50"
                  >
                    <div className="p-5 space-y-4 text-xs">
                      <div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Phương trình & Rút gọn</div>
                        <div className="font-mono text-[10px] bg-white border border-slate-200 rounded p-2.5 text-slate-600 block whitespace-pre-line leading-relaxed">
                          {indicators.destinyTrace.formula} {"\n"}
                          {indicators.destinyTrace.trace}
                        </div>
                      </div>

                      <div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Thiên hướng năng lực sứ mệnh</div>
                        <h4 className="text-xs font-bold text-slate-850 mt-1">{NUMBER_MEANINGS[indicators.destiny]?.name}</h4>
                        <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                          {NUMBER_MEANINGS[indicators.destiny]?.desc}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                        <div className="bg-emerald-50/30 border border-emerald-100/65 rounded-xl p-3">
                          <div className="text-emerald-800 font-bold text-[10px] uppercase tracking-wide mb-1.5 flex items-center gap-1">
                            <CheckCircle2 size={11} /> Ưu điểm năng lực
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {(NUMBER_MEANINGS[indicators.destiny]?.strengths || ["Tính chủ động", "Ý thức trách nhiệm"]).map((s, idx) => (
                              <span key={idx} className="bg-emerald-100/50 border border-emerald-200/50 text-emerald-800 text-[10px] px-2 py-0.5 rounded-full font-medium">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="bg-slate-100/50 border border-slate-200 rounded-xl p-3">
                          <div className="text-slate-700 font-bold text-[10px] uppercase tracking-wide mb-1.5 flex items-center gap-1">
                            <AlertCircle size={11} /> Điểm yếu cấu trúc
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {(NUMBER_MEANINGS[indicators.destiny]?.weaknesses || ["Cố chấp", "Dễ dồn nén"]).map((w, idx) => (
                              <span key={idx} className="bg-slate-200/50 border border-slate-300 text-slate-700 text-[10px] px-2 py-0.5 rounded-full font-medium">
                                {w}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 3. Soul Urge (Linh Hồn) */}
            <div 
              id="indicator-soulurge"
              className={`bg-white border border-l-[6px] border-l-rose-500 rounded-xl transition-all duration-300 cursor-pointer group ${expandedCard === "soulUrge" ? "border-l-rose-600 border-rose-400 shadow-lg shadow-rose-100 ring-2 ring-rose-50/70" : "border-slate-100 hover:border-rose-200 shadow-sm"}`}
              onClick={() => setExpandedCard(expandedCard === "soulUrge" ? null : "soulUrge")}
            >
              <div className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-50 rounded-lg text-slate-700 hidden sm:block">
                    <Heart size={16} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">3. Sứ Mệnh Linh Hồn (Soul Urge)</h3>
                      <span className="font-sans text-[9px] text-rose-600 font-bold tracking-tight bg-rose-50 border border-rose-100 px-1.5 py-0.5 rounded-md">LINH HỒN</span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5">Khát vọng sâu thẳm, nhu cầu nội tâm</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-xl font-black font-mono text-slate-900">{indicators.soulUrge}</span>
                  </div>
                  <ChevronDown size={14} className={`text-slate-400 transition-transform ${expandedCard === "soulUrge" ? "rotate-180 text-slate-800" : ""}`} />
                </div>
              </div>

              <AnimatePresence initial={false}>
                {expandedCard === "soulUrge" && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="overflow-hidden border-t border-slate-100 bg-slate-50/50"
                  >
                    <div className="p-5 space-y-4 text-sm">
                      <div>
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Phương trình & Rút gọn</div>
                        <div className="font-mono text-xs bg-white border border-slate-200 rounded p-2.5 text-slate-600 block whitespace-pre-line leading-relaxed">
                          {indicators.soulUrgeTrace.formula} {"\n"}
                          {indicators.soulUrgeTrace.trace}
                        </div>
                      </div>

                      <div>
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Nhu cầu thiết cốt linh hồn</div>
                        <h4 className="text-sm font-bold text-slate-850 mt-1">{NUMBER_MEANINGS[indicators.soulUrge]?.name}</h4>
                        <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                          {NUMBER_MEANINGS[indicators.soulUrge]?.desc}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 4. Personality (Nhân Cách) */}
            <div 
              id="indicator-personality"
              className={`bg-white border border-l-[6px] border-l-amber-500 rounded-xl transition-all duration-300 cursor-pointer group ${expandedCard === "personality" ? "border-l-amber-600 border-amber-400 shadow-lg shadow-amber-100 ring-2 ring-amber-50/70" : "border-slate-100 hover:border-amber-200 shadow-sm"}`}
              onClick={() => setExpandedCard(expandedCard === "personality" ? null : "personality")}
            >
              <div className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-50 rounded-lg text-slate-700 hidden sm:block">
                    <Eye size={16} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">4. Thể Hiện Nhân Cách (Personality)</h3>
                      <span className="font-sans text-[9px] text-amber-600 font-bold tracking-tight bg-amber-50 border border-amber-100 px-1.5 py-0.5 rounded-md">NHÂN CÁCH</span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5">Vỏ bọc tự phòng vệ, ấn tượng bên ngoài</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-xl font-black font-mono text-slate-900">{indicators.personality}</span>
                  </div>
                  <ChevronDown size={14} className={`text-slate-400 transition-transform ${expandedCard === "personality" ? "rotate-180 text-slate-800" : ""}`} />
                </div>
              </div>

              <AnimatePresence initial={false}>
                {expandedCard === "personality" && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="overflow-hidden border-t border-slate-100 bg-slate-50/50"
                  >
                    <div className="p-5 space-y-4 text-xs">
                      <div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Phương trình & Rút gọn</div>
                        <div className="font-mono text-[10px] bg-white border border-slate-200 rounded p-2.5 text-slate-600 block whitespace-pre-line leading-relaxed">
                          {indicators.personalityTrace.formula} {"\n"}
                          {indicators.personalityTrace.trace}
                        </div>
                      </div>

                      <div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Bộ lọc tương tác xã hội</div>
                        <h4 className="text-xs font-bold text-slate-850 mt-1">{NUMBER_MEANINGS[indicators.personality]?.name}</h4>
                        <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                          {NUMBER_MEANINGS[indicators.personality]?.desc}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 5. Birth Day & Attitude (Ngày sinh & Thái độ) */}
            <div 
              id="indicator-additional"
              className={`bg-white border border-l-[6px] border-l-violet-500 rounded-xl transition-all duration-300 cursor-pointer group ${expandedCard === "additional" ? "border-l-violet-600 border-violet-400 shadow-lg shadow-violet-100 ring-2 ring-violet-50/70" : "border-slate-100 hover:border-violet-200 shadow-sm"}`}
              onClick={() => setExpandedCard(expandedCard === "additional" ? null : "additional")}
            >
              <div className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-50 rounded-lg text-slate-700 hidden sm:block">
                    <BookOpen size={16} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">5. Chỉ Số Bổ Trợ</h3>
                      <span className="font-sans text-[9px] text-violet-600 font-bold tracking-tight bg-violet-50 border border-violet-100 px-1.5 py-0.5 rounded-md">BỔ TRỢ</span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5">Xử lý khủng hoảng & Tài năng sẵn có</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right font-sans text-xs font-bold text-slate-900">
                    NS: {indicators.birthDay} / TĐ: {indicators.attitude}
                  </div>
                  <ChevronDown size={14} className={`text-slate-400 transition-transform ${expandedCard === "additional" ? "rotate-180 text-slate-800" : ""}`} />
                </div>
              </div>

              <AnimatePresence initial={false}>
                {expandedCard === "additional" && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="overflow-hidden border-t border-slate-100 bg-slate-50/50"
                  >
                    <div className="p-5 space-y-4 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="bg-white border border-slate-150 p-3 rounded-xl space-y-2">
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Chỉ Số Ngày Sinh (Tài năng bẩm sinh)</div>
                          <div className="font-mono text-[20px] font-black text-slate-850">{indicators.birthDay}</div>
                          <div className="font-mono text-[9px] text-slate-400">{indicators.birthDayTrace.formula} : {indicators.birthDayTrace.trace}</div>
                          <p className="text-[11px] text-slate-600 leading-relaxed mt-1">Đại diện cho tố chất nội tại, những kỹ năng dễ tiếp thu nhất trong nửa đầu cuộc đời.</p>
                        </div>

                        <div className="bg-white border border-slate-150 p-3 rounded-xl space-y-2">
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Chỉ Số Thái Độ (Phản xạ tức thời)</div>
                          <div className="font-mono text-[20px] font-black text-slate-850">{indicators.attitude}</div>
                          <div className="font-mono text-[9px] text-slate-400">{indicators.attitudeTrace.formula} : {indicators.attitudeTrace.trace}</div>
                          <p className="text-[11px] text-slate-600 leading-relaxed mt-1">Cơ chế quản lý cảm xúc khi gặp áp lực đột xuất hoặc lần đầu tiếp xúc xã hội.</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>
        </div>

        {/* RIGHT COLUMN: Minimal Mathematical Planes & Grids */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <LayoutGrid size={18} className="text-indigo-500" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                Nguyên lý cấu trúc Trục Ma Trận (Pythagoras)
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-4 font-sans text-[13px] text-slate-700">
              <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                <p className="font-bold text-slate-900 border-b border-slate-100 pb-2 mb-3 text-sm tracking-tight">Trục Ngang</p>
                <p className="flex justify-between py-1">Trí tuệ: <span className="font-mono font-bold text-indigo-600">3-6-9</span></p>
                <p className="flex justify-between py-1">Tâm hồn: <span className="font-mono font-bold text-emerald-600">2-5-8</span></p>
                <p className="flex justify-between py-1">Thực tế: <span className="font-mono font-bold text-rose-600">1-4-7</span></p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                <p className="font-bold text-slate-900 border-b border-slate-100 pb-2 mb-3 text-sm tracking-tight">Trục Dọc</p>
                <p className="flex justify-between py-1">Kế hoạch: <span className="font-mono font-bold text-amber-600">1-2-3</span></p>
                <p className="flex justify-between py-1">Nghị lực: <span className="font-mono font-bold text-violet-600">4-5-6</span></p>
                <p className="flex justify-between py-1">Hành động: <span className="font-mono font-bold text-sky-600">7-8-9</span></p>
              </div>
            </div>
          </div>
        </div>


        {/* Combination Arrows Section */}
        <div id="arrows-panel" className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Activity size={18} className="text-indigo-600" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
              Tổ Hợp Trục Mũi Tên Tính Cách
            </h3>
          </div>
          
          {arrowsDescription.length === 0 ? (
            <p className="text-[12px] text-slate-400 italic bg-slate-50 p-4 rounded-xl border border-dashed border-slate-200 text-center">
              Chỉ số ngày sinh tạo thế cân bằng, không xuất hiện tổ hợp mũi tên đặc biệt.
            </p>
          ) : (
            <div className="space-y-2">
              {arrowsDescription.map((arrow, idx) => (
                <div 
                  key={idx} 
                  className={`p-3 rounded-xl border flex items-start gap-3 transition-colors ${arrow.type === 'full' ? 'bg-indigo-50/30 border-indigo-100 text-indigo-950' : 'bg-slate-50 border-slate-100 text-slate-900'}`}
                >
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-[13px] uppercase text-slate-900">{arrow.name}</h4>
                      <span className="font-mono text-[11px] text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-100">{arrow.coordinates}</span>
                    </div>
                    <p className="text-[12px] text-slate-600 mt-1 leading-tight">{arrow.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* AI Consulting Laboratory (Professional Workspace Pattern) */}
      <div id="ai-workbench" className="bg-white rounded-2xl px-2.5 py-4 sm:p-6 md:p-8 shadow-md overflow-hidden text-slate-800 border border-slate-200 relative animate-fade-in">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full -mr-48 -mt-48 blur-3xl pointer-events-none"></div>
        
        <div className="space-y-6 relative z-10 w-full overflow-hidden">
          <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full bg-slate-50 p-1.5 sm:p-2 rounded-xl border border-slate-100">
            <input
              type="text"
              id="ai-question-input"
              value={numerologyQuestion + (interimNumerologyQuestion ? (numerologyQuestion ? " " : "") + interimNumerologyQuestion : "")}
              onChange={(e) => setNumerologyQuestion(e.target.value)}
              placeholder="Nhập yêu cầu chuyên sâu: ví dụ 'tôi hợp nghề gì?', 'tương lai năm nay', 'phương án cải thiện...' "
              className="flex-1 px-4 py-3 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-500/40 w-full"
            />
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <VoiceInput
                onResult={(text, isFinal) => {
                  if (isFinal) {
                    setNumerologyQuestion((prev) => prev + (prev ? " " : "") + text);
                    setInterimNumerologyQuestion("");
                  } else {
                    setInterimNumerologyQuestion(text);
                  }
                }}
                className="p-2.5 bg-[#ffffff] text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-100 font-normal transition-colors"
                iconSize={18}
              />
              <button
                id="submit-ai-btn"
                onClick={handleAiAnalysis}
                disabled={isAnalyzing}
                className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider transition-all disabled:opacity-40 flex items-center justify-center gap-2 shrink-0 active:scale-98 cursor-pointer h-[38px] md:h-[40px]"
              >
                {isAnalyzing ? <RefreshCw className="animate-spin w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
                {isAnalyzing ? "Đang Điện Toán..." : "Luận Giải AI"}
              </button>
            </div>
          </div>

          {(isAnalyzing || aiAnalysis) && (
            <div className="bg-white rounded-lg p-4 md:p-6 border border-slate-200 w-full shadow-sm min-h-[min-content] overflow-visible relative group">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 uppercase tracking-wider">
                  <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" />
                  <span>Đại luận giải Thần số học</span>
                </div>
                {aiAnalysis && (
                  <button
                    onClick={() => speakThanSoHocResult(aiAnalysis)}
                    className={`p-2 rounded-lg border transition-all shadow-md ${
                      speakingThanSoHoc
                        ? "bg-rose-50 text-rose-600 border-rose-200 animate-pulse"
                        : "bg-white text-slate-700 hover:text-slate-900 border-slate-200"
                    }`}
                    title={speakingThanSoHoc ? "Dừng đọc" : "Đọc luận giải"}
                  >
                    {speakingThanSoHoc ? (
                      <Square className="w-3.5 h-3.5 fill-current" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}
              </div>

              <div className="w-full text-slate-900 markdown-body select-text text-justify leading-relaxed">
                {aiAnalysis ? (
                  <>
                    <CopyableMarkdown content={aiAnalysis} />
                    {isAnalyzing && (
                      <div className="mt-4 pt-3 border-t border-dashed border-indigo-100 flex items-center justify-between gap-3 bg-indigo-50/50 p-2 sm:p-3 rounded-xl animate-pulse">
                        <div className="flex items-center gap-2 text-[11px] font-sans font-black uppercase text-indigo-600 tracking-wider">
                          <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-500 shrink-0" />
                          <span>{phaseText || "Đang tiếp tục luận giải..."}</span>
                        </div>
                        <div className="flex gap-1 pl-2">
                          <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                          <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                          <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"></div>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex items-center gap-3 text-indigo-800/50 italic py-8 justify-center w-full">
                    <RefreshCw className="w-5 h-5 animate-spin text-indigo-500" />
                    <span>{phaseText || "Đang thỉnh giáo Đại Sư Thần Số Học..."}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default ThanSoHocTab;
