import React, { useState, useEffect, useRef, useMemo } from "react";
import { 
  Sparkles, 
  RotateCcw, 
  CheckCircle2, 
  ChevronDown, 
  ChevronUp, 
  Layers, 
  Info 
} from "lucide-react";
import { MuoiHaiHaoAudit } from "./Tabs/MuoiHaiHaoAudit";

interface Que12HaoPhongThuyNhaProps {
  facingM: string;
  sittingM: string;
  rotation: number;
  mainGrid: string[][];
  extraGrid: string[][][];
}

// 64 Quẻ Kinh Dịch
const HEX_NAMES: Record<string, { name: string; meaning: string }> = {
  "0,0": { name: "Bát Thuần Càn", meaning: "Nguyên hanh lợi trinh, vạn vật hanh thông, tượng rồng bay trên trời." },
  "0,1": { name: "Thiên Trạch Lý", meaning: "Giẫm đuôi cọp không cắn, giữ lễ nghĩa thì đắc cát, hòa hợp." },
  "0,2": { name: "Thiên Hỏa Đồng Nhân", meaning: "Đồng tâm hiệp lực, trên dưới thuận hòa, đại cát đại lợi." },
  "0,3": { name: "Thiên Lôi Vô Vọng", meaning: "Thuận theo tự nhiên, không vọng động tà tâm, phúc trạch bền lâu." },
  "0,4": { name: "Thiên Phong Cấu", meaning: "Gặp gỡ bất ngờ, phòng ngừa âm nhu quá vượng, cần chính đại quang minh." },
  "0,5": { name: "Thiên Thủy Tụng", meaning: "Tranh chấp phân trần, cần dĩ hòa vi quý, không nên quá khích." },
  "0,6": { name: "Thiên Sơn Độn", meaning: "Ẩn nhẫn lui bước, tránh xa tiểu nhân, giữ mình chờ thời." },
  "0,7": { name: "Thiên Địa Bĩ", meaning: "Bế tắc không thông, giữ vững lòng kiên trinh, thời bế sẽ qua thời thái." },
  "1,0": { name: "Trạch Thiên Quải", meaning: "Quyết đoán dứt khoát, trừ tà diệt hung, ánh sáng xua tan bóng tối." },
  "1,1": { name: "Bát Thuần Đoài", meaning: "Vui vẻ hòa nhã, bạn bè tương trợ, đắc quý nhân trợ lực." },
  "1,2": { name: "Trạch Hỏa Cách", meaning: "Cải cách đổi mới, thay đổi vận số, bỏ cũ lập mới hanh thông." },
  "1,3": { name: "Trạch Lôi Tùy", meaning: "Thuận theo thời thế, tùy cơ ứng biến, hòa khí sinh tài." },
  "1,4": { name: "Trạch Phong Đại Quá", meaning: "Cột nhà oằn cong, gánh nặng quá sức, cần gia cố nền móng." },
  "1,5": { name: "Trạch Thủy Khốn", meaning: "Gian nan thử thách, giữ chí kiên định, quân tử lâm nạn chí không sờn." },
  "1,6": { name: "Trạch Sơn Hàm", meaning: "Cảm ứng tương thông, vợ chồng hòa thuận, nhân duyên tốt đẹp." },
  "1,7": { name: "Trạch Địa Tụy", meaning: "Hội tụ gom nhóm, tài lộc quy tụ, gia đạo hưng thịnh sum vầy." },
  "2,0": { name: "Hỏa Thiên Đại Hữu", meaning: "Ánh sáng chan hòa, giàu có sung túc, phúc lộc song toàn." },
  "2,1": { name: "Hỏa Trạch Khuê", meaning: "Bất đồng ý kiến, cần tìm điểm chung, hòa hợp để phát triển." },
  "2,2": { name: "Bát Thuần Ly", meaning: "Sáng sủa văn minh, dựa vào chính đạo, thấu suốt vạn sự." },
  "2,3": { name: "Hỏa Lôi Phệ Hạp", meaning: "Cắn đứt trở ngại, thưởng phạt nghiêm minh, công lý phân minh." },
  "2,4": { name: "Hỏa Phong Đỉnh", meaning: "Đỉnh vạc vững vàng, đổi mới chuyển hóa, phúc đức hưng vượng." },
  "2,5": { name: "Hỏa Thủy Vị Tế", meaning: "Chưa xong còn tiếp diễn, cẩn trọng bước cuối, mầm mống hy vọng." },
  "2,6": { name: "Hỏa Sơn Lữ", meaning: "Lữ khách tha hương, cẩn trọng giữ mình, khiêm nhường đắc lợi." },
  "2,7": { name: "Hỏa Địa Tấn", meaning: "Mặt trời mọc lên, thăng tiến vinh hiển, được quý nhân đề bạt." },
  "3,0": { name: "Lôi Thiên Đại Tráng", meaning: "Khí thế mạnh mẽ, chính đại quang minh, không được kiêu ngạo." },
  "3,1": { name: "Lôi Trạch Quy Muội", meaning: "Gả em gái, đạo phối ngẫu chưa chính, cần giữ đúng lễ nghi gia đạo." },
  "3,2": { name: "Lôi Hỏa Phong", meaning: "Phong phú thịnh đại, cực thịnh phòng suy, cần giữ gìn hòa khí." },
  "3,3": { name: "Bát Thuần Chấn", meaning: "Sấm vang kinh động trăm dặm, giật mình tu tỉnh, sau lại hanh thông." },
  "3,4": { name: "Lôi Phong Hằng", meaning: "Bền lâu vĩnh cửu, vợ chồng chung thủy, đạo nghĩa trường tồn." },
  "3,5": { name: "Lôi Thủy Giải", meaning: "Giải tỏa ách tắc, mưa tan bão tạnh, nhẹ gánh tai ương." },
  "3,6": { name: "Lôi Sơn Tiểu Quá", meaning: "Vượt quá một chút, việc nhỏ có thể làm, việc lớn cần cẩn trọng." },
  "3,7": { name: "Lôi Địa Dự", meaning: "Vui vẻ hòa nhã, chuẩn bị chu tất, lòng người hướng về." },
  "4,0": { name: "Phong Thiên Tiểu Súc", meaning: "Tích lũy nhỏ dần, mây dày chưa mưa, kiên nhẫn bồi đắp." },
  "4,1": { name: "Phong Trạch Trung Phu", meaning: "Thành tín từ tâm, cảm hóa muôn loài, chân thành ắt cát." },
  "4,2": { name: "Phong Hỏa Gia Nhân", meaning: "Gia đạo yên vui, trong ấm ngoài êm, đạo nhà ngay thẳng." },
  "4,3": { name: "Phong Lôi Ích", meaning: "Tăng ích bồi thêm, tổn thượng ích hạ, giúp người lợi mình." },
  "4,4": { name: "Bát Thuần Tốn", meaning: "Thuận tòng khiêm nhu, gió thổi muôn phương, thấu suốt lòng người." },
  "4,5": { name: "Phong Thủy Hoán", meaning: "Gió thổi tan mây, giải tỏa phân tán, lập lại trật tự mới." },
  "4,6": { name: "Phong Sơn Tiệm", meaning: "Tiến bước tuần tự, chim nhạn đậu bến sông, từng bước vững chãi." },
  "4,7": { name: "Phong Địa Quan", meaning: "Quan sát chiêm ngưỡng, nhìn xa trông rộng, làm gương cho người." },
  "5,0": { name: "Thủy Thiên Nhu", meaning: "Chờ thời đợi vận, tích lũy năng lượng, mây gặp gió ắt thành mưa." },
  "5,1": { name: "Thủy Trạch Tiết", meaning: "Tiết chế chừng mực, chi tiêu hợp lý, giữ vững giới hạn." },
  "5,2": { name: "Thủy Hỏa Ký Tế", meaning: "Đã thành trọn vẹn, âm dương điều hòa, giữ gìn thành quả." },
  "5,3": { name: "Thủy Lôi Truân", meaning: "Khởi đầu nan nan, mầm non đội đất, cần kiên trì bền bỉ." },
  "5,4": { name: "Thủy Phong Tỉnh", meaning: "Giếng nước trong mát, nuôi dưỡng muôn người, mạch nguồn không cạn." },
  "5,5": { name: "Bát Thuần Khảm", meaning: "Nước sâu hiểm trở, giữ tâm thành tín, vượt qua ghềnh thác." },
  "5,6": { name: "Thủy Sơn Kiển", meaning: "Núi cao sông sâu, thấy hiểm biết dừng, mưu cầu trợ lực." },
  "5,7": { name: "Thủy Địa Tỷ", meaning: "Gắn bó thân thiện, tương trợ lẫn nhau, đoàn kết sinh sức mạnh." },
  "6,0": { name: "Sơn Thiên Đại Súc", meaning: "Chứa đựng đức lớn, nuôi dưỡng hiền tài, thời cơ rộng mở." },
  "6,1": { name: "Sơn Trạch Tổn", meaning: "Bớt điều thừa thãi, bớt giận kiềm dục, tổn hạ ích thượng cát." },
  "6,2": { name: "Sơn Hỏa Bí", meaning: "Trang sức tao nhã, văn minh rực rỡ, thực chất làm gốc." },
  "6,3": { name: "Sơn Lôi Di", meaning: "Nuôi dưỡng thân tâm, cẩn trọng lời ăn tiếng nói, ẩm thực điều độ." },
  "6,4": { name: "Sơn Phong Cổ", meaning: "Sửa sang tệ hại, vãn hồi trật tự, can đảm dẹp loạn phục hưng." },
  "6,5": { name: "Sơn Thủy Mông", meaning: "Khai mờ mở mang, cầu thầy học đạo, trẻ thơ dần hiểu biết." },
  "6,6": { name: "Bát Thuần Cấn", meaning: "Dừng lại vững chãi, núi đứng sừng sững, biết dừng đúng lúc." },
  "6,7": { name: "Sơn Địa Bác", meaning: "Bào mòn sụp đổ, giữ gìn gốc rễ, quân tử lấy khoan dung đãi người." },
  "7,0": { name: "Địa Thiên Thái", meaning: "Trời đất giao hòa, thái bình thịnh trị, vạn sự hanh thông như ý." },
  "7,1": { name: "Địa Trạch Lâm", meaning: "Tới gần chiếu rọi, đức lớn bao dung, mùa xuân đơm hoa kết trái." },
  "7,2": { name: "Địa Hỏa Minh Di", meaning: "Ánh sáng lặn vào đất, giấu sáng nuôi đức, giữ mình trong nghịch cảnh." },
  "7,3": { name: "Địa Lôi Phục", meaning: "Dương khí trở lại, đông tàn xuân đến, khởi sắc phục hưng." },
  "7,4": { name: "Địa Phong Thăng", meaning: "Cây lớn mọc lên, thăng tiến thuận chiều, gặp thời phát triển." },
  "7,5": { name: "Địa Thủy Sư", meaning: "Đội ngũ quân đội, nghiêm minh kỷ luật, đồng tâm hiệp lực tất thắng." },
  "7,6": { name: "Địa Sơn Khiêm", meaning: "Núi nằm dưới đất, khiêm nhường đức độ, được người yêu mến kính nể." },
  "7,7": { name: "Bát Thuần Khôn", meaning: "Mẹ đất bao la, đức hậu chở vật, nhu thuận đại cát." }
};

// 24 Sơn -> Quẻ Bát Quái
const MOUNTAIN_TRIGRAM_MAP: Record<string, { name: string; symbol: string; tri: string; hexIndex: number }> = {
  "Tý": { name: "Khảm", symbol: "☵", tri: "010", hexIndex: 5 },
  "Quý": { name: "Khảm", symbol: "☵", tri: "010", hexIndex: 5 },
  "Sửu": { name: "Đoài", symbol: "☱", tri: "110", hexIndex: 1 },
  "Cấn": { name: "Cấn", symbol: "☶", tri: "001", hexIndex: 6 },
  "Dần": { name: "Ly", symbol: "☲", tri: "101", hexIndex: 2 },
  "Giáp": { name: "Càn", symbol: "☰", tri: "111", hexIndex: 0 },
  "Mão": { name: "Chấn", symbol: "☳", tri: "100", hexIndex: 3 },
  "Ất": { name: "Khôn", symbol: "☷", tri: "000", hexIndex: 7 },
  "Thìn": { name: "Khảm", symbol: "☵", tri: "010", hexIndex: 5 },
  "Tốn": { name: "Tốn", symbol: "☴", tri: "011", hexIndex: 4 },
  "Tỵ": { name: "Đoài", symbol: "☱", tri: "110", hexIndex: 1 },
  "Bính": { name: "Cấn", symbol: "☶", tri: "001", hexIndex: 6 },
  "Ngọ": { name: "Ly", symbol: "☲", tri: "101", hexIndex: 2 },
  "Đinh": { name: "Đoài", symbol: "☱", tri: "110", hexIndex: 1 },
  "Mùi": { name: "Chấn", symbol: "☳", tri: "100", hexIndex: 3 },
  "Khôn": { name: "Khôn", symbol: "☷", tri: "000", hexIndex: 7 },
  "Thân": { name: "Khảm", symbol: "☵", tri: "010", hexIndex: 5 },
  "Canh": { name: "Chấn", symbol: "☳", tri: "100", hexIndex: 3 },
  "Dậu": { name: "Đoài", symbol: "☱", tri: "110", hexIndex: 1 },
  "Tân": { name: "Tốn", symbol: "☴", tri: "011", hexIndex: 4 },
  "Tuất": { name: "Ly", symbol: "☲", tri: "101", hexIndex: 2 },
  "Càn": { name: "Càn", symbol: "☰", tri: "111", hexIndex: 0 },
  "Hợi": { name: "Chấn", symbol: "☳", tri: "100", hexIndex: 3 },
  "Nhâm": { name: "Ly", symbol: "☲", tri: "101", hexIndex: 2 }
};

// Số Lạc Thư Cửu Cung -> Quẻ Bát Quái
const NUMBER_TRIGRAM_MAP: Record<string, { name: string; symbol: string; tri: string; hexIndex: number }> = {
  "1": { name: "Khảm", symbol: "☵", tri: "010", hexIndex: 5 },
  "2": { name: "Khôn", symbol: "☷", tri: "000", hexIndex: 7 },
  "3": { name: "Chấn", symbol: "☳", tri: "100", hexIndex: 3 },
  "4": { name: "Tốn", symbol: "☴", tri: "011", hexIndex: 4 },
  "6": { name: "Càn", symbol: "☰", tri: "111", hexIndex: 0 },
  "7": { name: "Đoài", symbol: "☱", tri: "110", hexIndex: 1 },
  "8": { name: "Cấn", symbol: "☶", tri: "001", hexIndex: 6 },
  "9": { name: "Ly", symbol: "☲", tri: "101", hexIndex: 2 }
};

// Chuỗi 12 Địa Chi cố định từ hào 1 (dưới) lên hào 12 (trên)
const CHI_NAMES = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

const TIEN_THIEN = ["Càn", "Đoài", "Ly", "Chấn", "Tốn", "Khảm", "Cấn", "Khôn"];
const LIEN_SON_BAT_SAN = ["PV", "SK", "NQ", "PĐ", "LS", "HH", "TY", "TM"];

const PALACE_NAMES = ["Khôn", "Chấn", "Khảm", "Đoài", "Cấn", "Ly", "Tốn", "Càn"];

const PALACE_TO_ELEMENT: Record<string, string> = {
  "Khôn": "Thổ",
  "Chấn": "Mộc",
  "Khảm": "Thủy",
  "Đoài": "Kim",
  "Cấn": "Thổ",
  "Ly": "Hỏa",
  "Tốn": "Mộc",
  "Càn": "Kim"
};

const BRANCH_TO_ELEMENT: Record<string, string> = {
  "Tý": "Thủy",
  "Sửu": "Thổ",
  "Dần": "Mộc",
  "Mão": "Mộc",
  "Thìn": "Thổ",
  "Tỵ": "Hỏa",
  "Ngọ": "Hỏa",
  "Mùi": "Thổ",
  "Thân": "Kim",
  "Dậu": "Kim",
  "Tuất": "Thổ",
  "Hợi": "Thủy"
};

const LUC_THAN_FULL: Record<string, string> = {
  "HĐ": "Huynh Đệ",
  "PM": "Phụ Mẫu",
  "Tử": "Tử Tôn",
  "QQ": "Quan Quỷ",
  "Tài": "Thê Tài"
};

const BAT_SAN_FULL: Record<string, { name: string; type: "cat" | "hung" }> = {
  "SK": { name: "Sinh Khí (Đại Cát)", type: "cat" },
  "TY": { name: "Thiên Y (Trung Cát)", type: "cat" },
  "PĐ": { name: "Phúc Đức (Thứ Cát)", type: "cat" },
  "PV": { name: "Phục Vị (Tiểu Cát)", type: "cat" },
  "TM": { name: "Tuyệt Mạng (Đại Hung)", type: "hung" },
  "NQ": { name: "Ngũ Quỷ (Đại Hung)", type: "hung" },
  "LS": { name: "Lục Sát (Thứ Hung)", type: "hung" },
  "HH": { name: "Họa Hại (Tiểu Hung)", type: "hung" }
};

const NAP_GIAP_BOT = [
  ["Mùi", "Tỵ", "Mão"], // 0: Khôn
  ["Tý", "Dần", "Thìn"], // 1: Chấn
  ["Dần", "Thìn", "Ngọ"], // 2: Khảm
  ["Tỵ", "Mão", "Sửu"], // 3: Đoài
  ["Thìn", "Ngọ", "Thân"], // 4: Cấn
  ["Mão", "Sửu", "Hợi"], // 5: Ly
  ["Sửu", "Hợi", "Dậu"], // 6: Tốn
  ["Tý", "Dần", "Thìn"]  // 7: Càn
];

const NAP_GIAP_TOP = [
  ["Sửu", "Hợi", "Dậu"], // 0: Khôn
  ["Ngọ", "Thân", "Tuất"], // 1: Chấn
  ["Thân", "Tuất", "Tý"], // 2: Khảm
  ["Hợi", "Dậu", "Mùi"], // 3: Đoài
  ["Tuất", "Tý", "Dần"], // 4: Cấn
  ["Dậu", "Mùi", "Tỵ"],  // 5: Ly
  ["Mùi", "Tỵ", "Mão"],  // 6: Tốn
  ["Ngọ", "Thân", "Tuất"] // 7: Càn
];

const XOR_TO_BAT_SAN: Record<number, string> = {
  0: "PV",
  4: "SK",
  2: "TM",
  6: "NQ",
  1: "HH",
  5: "LS",
  3: "TY",
  7: "PĐ"
};

function getHex12Branches(lines12: number[]): string[] {
  const branches: string[] = [];

  // Lower 6 lines (0 to 5)
  const lowerLines = lines12.slice(0, 6);
  const lowerBotTri = (lowerLines[2] === 1 ? 4 : 0) | (lowerLines[1] === 1 ? 2 : 0) | (lowerLines[0] === 1 ? 1 : 0);
  const lowerTopTri = (lowerLines[5] === 1 ? 4 : 0) | (lowerLines[4] === 1 ? 2 : 0) | (lowerLines[3] === 1 ? 1 : 0);

  for (let i = 0; i < 6; i++) {
    const branchArray = i < 3 ? NAP_GIAP_BOT[lowerBotTri] : NAP_GIAP_TOP[lowerTopTri];
    const branch = i < 3 ? branchArray[i] : branchArray[i - 3];
    branches.push(branch || "");
  }

  // Upper 6 lines (6 to 11)
  const upperLines = lines12.slice(6, 12);
  const upperBotTri = (upperLines[2] === 1 ? 4 : 0) | (upperLines[1] === 1 ? 2 : 0) | (upperLines[0] === 1 ? 1 : 0);
  const upperTopTri = (upperLines[5] === 1 ? 4 : 0) | (upperLines[4] === 1 ? 2 : 0) | (upperLines[3] === 1 ? 1 : 0);

  for (let i = 0; i < 6; i++) {
    const branchArray = i < 3 ? NAP_GIAP_BOT[upperBotTri] : NAP_GIAP_TOP[upperTopTri];
    const branch = i < 3 ? branchArray[i] : branchArray[i - 3];
    branches.push(branch || "");
  }

  return branches;
}

function getHaoBienInfo(
  lines12: number[],
  originalIdx: number,
  middleFamName: string
) {
  const isUpper = originalIdx >= 6;
  const sixLines = isUpper ? lines12.slice(6, 12) : lines12.slice(0, 6);
  const localIdx = isUpper ? originalIdx - 6 : originalIdx;

  const mutatedSixLines = sixLines.map((val, idx) => (idx === localIdx ? (val === 1 ? 0 : 1) : val));

  const botTri =
    (mutatedSixLines[2] === 1 ? 4 : 0) |
    (mutatedSixLines[1] === 1 ? 2 : 0) |
    (mutatedSixLines[0] === 1 ? 1 : 0);
  const topTri =
    (mutatedSixLines[5] === 1 ? 4 : 0) |
    (mutatedSixLines[4] === 1 ? 2 : 0) |
    (mutatedSixLines[3] === 1 ? 1 : 0);

  const branchArray = localIdx < 3 ? NAP_GIAP_BOT[botTri] : NAP_GIAP_TOP[topTri];
  const mutantBranch = (localIdx < 3 ? branchArray[localIdx] : branchArray[localIdx - 3]) || "";

  const palaceElement = PALACE_TO_ELEMENT[middleFamName] || "";
  const mutantBranchElement = BRANCH_TO_ELEMENT[mutantBranch] || "";
  const mutantLucThan = getLucThanLocal(palaceElement, mutantBranchElement);

  return {
    mutantBranch,
    mutantLucThan,
    botTri,
    topTri
  };
}

function getLucThanLocal(palaceElement: string, branchElement: string): string {
  if (!palaceElement || !branchElement) return "";
  if (palaceElement === branchElement) return "HĐ";
  const sinh: Record<string, string> = { 'Kim': 'Thủy', 'Thủy': 'Mộc', 'Mộc': 'Hỏa', 'Hỏa': 'Thổ', 'Thổ': 'Kim' };
  const khac: Record<string, string> = { 'Kim': 'Mộc', 'Mộc': 'Thổ', 'Thổ': 'Thủy', 'Thủy': 'Hỏa', 'Hỏa': 'Kim' };
  if (sinh[branchElement] === palaceElement) return "PM";
  if (sinh[palaceElement] === branchElement) return "Tử";
  if (khac[branchElement] === palaceElement) return "QQ";
  if (khac[palaceElement] === branchElement) return "Tài";
  return "?";
}

function getTrigramDetailsLocal(sixLines: number[]) {
  const botTri = (sixLines[2] === 1 ? 4 : 0) | (sixLines[1] === 1 ? 2 : 0) | (sixLines[0] === 1 ? 1 : 0);
  const topTri = (sixLines[5] === 1 ? 4 : 0) | (sixLines[4] === 1 ? 2 : 0) | (sixLines[3] === 1 ? 1 : 0);
  const xor = topTri ^ botTri;
  let palaceTri = botTri;
  
  switch(xor) {
    case 0: palaceTri = topTri; break;
    case 1: palaceTri = topTri; break;
    case 3: palaceTri = topTri; break;
    case 7: palaceTri = topTri; break;
    case 6: palaceTri = topTri ^ 1; break;
    case 4: palaceTri = topTri ^ 3; break;
    case 5: palaceTri = topTri ^ 2; break;
    case 2: palaceTri = botTri; break;
  }
  return { botTri, topTri, palaceTri };
}

function isHinhTuTuyet(b1: string, b2: string): boolean {
  if (!b1 || !b2) return false;
  const n1 = b1.trim().replace("Tị", "Tỵ");
  const n2 = b2.trim().replace("Tị", "Tỵ");
  const match = (x: string, y: string) =>
    (n1 === x && n2 === y) || (n1 === y && n2 === x);

  return (
    match("Tý", "Mão") ||
    match("Dần", "Tỵ") ||
    match("Tỵ", "Thân") ||
    match("Dần", "Thân") ||
    match("Sửu", "Mùi") ||
    match("Mùi", "Tuất") ||
    match("Sửu", "Tuất") ||
    match("Thìn", "Thìn") ||
    match("Ngọ", "Ngọ") ||
    match("Dậu", "Dậu") ||
    match("Hợi", "Hợi") ||
    match("Dần", "Dậu") ||
    match("Mão", "Thân") ||
    match("Hợi", "Ngọ") ||
    match("Tý", "Tỵ")
  );
}

function getLienSonDich2Ho(
  redFam: string,
  mutantUpper: string,
  mutantLower: string
): { labelUpper: string; labelLower: string; baseBatSan: string } {
  if (!redFam || !mutantUpper || !mutantLower) {
    return { labelUpper: "", labelLower: "", baseBatSan: "" };
  }

  const TRI_NAME_TO_VAL: Record<string, number> = {
    "Càn": 7, "Đoài": 3, "Ly": 5, "Chấn": 1, "Tốn": 6, "Khảm": 2, "Cấn": 4, "Khôn": 0
  };

  const valUpper = TRI_NAME_TO_VAL[mutantUpper];
  const valLower = TRI_NAME_TO_VAL[mutantLower];
  if (valUpper === undefined || valLower === undefined) {
    return { labelUpper: "", labelLower: "", baseBatSan: "" };
  }

  const xor = valUpper ^ valLower;
  const baseBatSan = XOR_TO_BAT_SAN[xor] || "PV";

  const startTriIdx = TIEN_THIEN.indexOf(redFam);
  const startBsIdx = LIEN_SON_BAT_SAN.indexOf(baseBatSan);

  let labelUpper = baseBatSan;
  let labelLower = baseBatSan;

  const targetUpperIdx = TIEN_THIEN.indexOf(mutantUpper);
  if (startTriIdx !== -1 && startBsIdx !== -1 && targetUpperIdx !== -1) {
    const distUpper = (targetUpperIdx - startTriIdx + 8) % 8;
    labelUpper = LIEN_SON_BAT_SAN[(startBsIdx + distUpper) % 8];
  }

  const targetLowerIdx = TIEN_THIEN.indexOf(mutantLower);
  if (startTriIdx !== -1 && startBsIdx !== -1 && targetLowerIdx !== -1) {
    const distLower = (targetLowerIdx - startTriIdx + 8) % 8;
    labelLower = LIEN_SON_BAT_SAN[(startBsIdx + distLower) % 8];
  }

  return { labelUpper, labelLower, baseBatSan };
}

function getLienSonDichHao(
  lines12: number[],
  originalIdx: number,
  rootFam: string,
  hex12Dong: boolean[]
): { label: string; name: string; type: "cat" | "hung" } {
  if (!lines12 || lines12.length < 12) {
    return { label: "", name: "", type: "cat" };
  }

  const isUpper = originalIdx >= 6;
  const halfStart = isUpper ? 6 : 0;

  const halfIndices = [halfStart, halfStart + 1, halfStart + 2, halfStart + 3, halfStart + 4, halfStart + 5];
  const topIndices = [halfStart + 3, halfStart + 4, halfStart + 5];

  const hasAnyDong = halfIndices.some(i => hex12Dong[i]);

  const mutatedHalfLines = halfIndices.map(i => {
    if (hasAnyDong) {
      return hex12Dong[i] ? (lines12[i] === 1 ? 0 : 1) : lines12[i];
    } else {
      return i === originalIdx ? (lines12[i] === 1 ? 0 : 1) : lines12[i];
    }
  });

  const mutBotVal =
    (mutatedHalfLines[2] === 1 ? 4 : 0) |
    (mutatedHalfLines[1] === 1 ? 2 : 0) |
    (mutatedHalfLines[0] === 1 ? 1 : 0);
  const mutBotName = PALACE_NAMES[mutBotVal] || "";

  const mutTopVal =
    (mutatedHalfLines[5] === 1 ? 4 : 0) |
    (mutatedHalfLines[4] === 1 ? 2 : 0) |
    (mutatedHalfLines[3] === 1 ? 1 : 0);
  const mutTopName = PALACE_NAMES[mutTopVal] || "";

  const changedXor = mutTopVal ^ mutBotVal;
  const baseBatSan = XOR_TO_BAT_SAN[changedXor] || "PV";

  const startTriIdx = TIEN_THIEN.indexOf(rootFam);
  const startBsIdx = LIEN_SON_BAT_SAN.indexOf(baseBatSan);

  const isThisTop = topIndices.includes(originalIdx);
  const targetTriName = isThisTop ? mutTopName : mutBotName;
  const targetTriIdx = TIEN_THIEN.indexOf(targetTriName);

  let label = baseBatSan;
  if (startTriIdx !== -1 && startBsIdx !== -1 && targetTriIdx !== -1) {
    const dist = (targetTriIdx - startTriIdx + 8) % 8;
    label = LIEN_SON_BAT_SAN[(startBsIdx + dist) % 8];
  }

  const info = BAT_SAN_FULL[label] || { name: label, type: "cat" };
  return { label, name: info.name, type: info.type };
}

const QueInputBox = ({
  value,
  onChange,
  isMiddle = false,
  alignRight = false,
}: {
  value: string;
  onChange: (v: string) => void;
  isMiddle?: boolean;
  alignRight?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const commonQuas = [
    { name: "Càn", symbol: "☰" },
    { name: "Đoài", symbol: "☱" },
    { name: "Ly", symbol: "☲" },
    { name: "Chấn", symbol: "☳" },
    { name: "Tốn", symbol: "☴" },
    { name: "Khảm", symbol: "☵" },
    { name: "Cấn", symbol: "☶" },
    { name: "Khôn", symbol: "☷" }
  ];

  const trigramLinesMap: { [key: string]: number[] } = {
    "Càn": [1, 1, 1],
    "Đoài": [0, 1, 1],
    "Ly": [1, 0, 1],
    "Chấn": [0, 0, 1],
    "Tốn": [1, 1, 0],
    "Khảm": [0, 1, 0],
    "Cấn": [1, 0, 0],
    "Khôn": [0, 0, 0],
  };

  const hasValue = value && trigramLinesMap[value];
  const lines = hasValue ? trigramLinesMap[value] : [1, 1, 1];

  const drawMiniQuar = (quarName: string, isRed: boolean) => {
    const miniLines = trigramLinesMap[quarName] || [1, 1, 1];
    return (
      <div className="flex flex-col gap-1 items-center w-full py-1 justify-center">
        {miniLines.map((bit, idx) => {
          if (bit === 1) {
            return (
              <div
                key={idx}
                className={`w-[44px] h-[5px] rounded-[1.5px] ${
                  isRed ? "bg-red-600" : "bg-neutral-950"
                }`}
              />
            );
          } else {
            return (
              <div key={idx} className="w-[44px] h-[5px] flex justify-between">
                <div className={`w-[41%] rounded-[1.5px] ${isRed ? "bg-red-600" : "bg-neutral-950"}`} />
                <div className="w-[18%]" />
                <div className={`w-[41%] rounded-[1.5px] ${isRed ? "bg-red-600" : "bg-neutral-950"}`} />
              </div>
            );
          }
        })}
      </div>
    );
  };

  return (
    <div
      ref={containerRef}
      className={`relative flex flex-col justify-center items-center transition-all duration-300 ${isMiddle ? "w-[48px] h-[36px]" : "w-[44px] h-[46px]"} ${isOpen ? "z-[500]" : "z-10"}`}
    >
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full h-full flex flex-col items-center justify-center p-0.5 rounded-md border border-transparent bg-transparent active:scale-[0.98] transition-all relative cursor-pointer select-none focus:outline-none ${
          isMiddle ? "hover:bg-red-50/70" : "hover:bg-neutral-100/40"
        }`}
        title={hasValue ? `Quẻ ${value} - Nhấp để thay đổi` : "Nhấp để chọn quẻ"}
      >
        <div className={`flex flex-col items-center transition-opacity duration-200 ${isMiddle ? "w-9 gap-1" : "w-8 gap-1.5"} opacity-100`}>
          {lines.map((bit, idx) => {
            const yangClass = isMiddle
              ? "w-full h-[5px] bg-red-600 rounded-[1.5px] shadow-xs"
              : "w-full h-[5px] bg-neutral-950 rounded-[1.5px] shadow-xs";
            const yinClassLeftRight = isMiddle
              ? "w-[41%] bg-red-600 rounded-[1.5px] shadow-xs"
              : "w-[41%] bg-neutral-950 rounded-[1.5px] shadow-xs";

            if (bit === 1) {
              return <div key={idx} className={yangClass} />;
            } else {
              return (
                <div key={idx} className="w-full flex justify-between h-[5px]">
                  <div className={yinClassLeftRight} />
                  <div className="w-[18%]" />
                  <div className={yinClassLeftRight} />
                </div>
              );
            }
          })}
        </div>
      </button>

      {isOpen && (
        <div className={`absolute top-[102%] ${alignRight ? "right-0" : "left-1/2 -translate-x-1/2"} w-[112px] bg-white/95 border shadow-2xl rounded-lg backdrop-blur-md overflow-hidden grid grid-cols-2 z-[500] p-1 gap-1.5 ${
          isMiddle ? "border-red-200" : "border-amber-200"
        }`}>
          {commonQuas.map((q) => (
            <button
              key={q.name}
              type="button"
              onClick={() => {
                onChange(q.name);
                setIsOpen(false);
              }}
              className={`w-full h-10 flex items-center justify-center rounded transition-colors cursor-pointer border-none ${
                isMiddle ? "hover:bg-red-50 active:bg-red-100" : "hover:bg-amber-100/80 active:bg-amber-100"
              }`}
              title={`Quẻ ${q.name}`}
            >
              {drawMiniQuar(q.name, isMiddle)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const CustomFamSelector: React.FC<{
  value: string;
  originalFam: string;
  onSelect: (fam: string) => void;
}> = ({ value, originalFam, onSelect }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [isOpen]);

  const trigramLinesMap: Record<string, number[]> = {
    "Càn": [1, 1, 1],
    "Đoài": [0, 1, 1],
    "Ly": [1, 0, 1],
    "Chấn": [0, 0, 1],
    "Tốn": [1, 1, 0],
    "Khảm": [0, 1, 0],
    "Cấn": [1, 0, 0],
    "Khôn": [0, 0, 0],
  };

  const commonQuas = [
    { name: "Càn", symbol: "☰", ele: "Kim" },
    { name: "Đoài", symbol: "☱", ele: "Kim" },
    { name: "Ly", symbol: "☲", ele: "Hỏa" },
    { name: "Chấn", symbol: "☳", ele: "Mộc" },
    { name: "Tốn", symbol: "☴", ele: "Mộc" },
    { name: "Khảm", symbol: "☵", ele: "Thủy" },
    { name: "Cấn", symbol: "☶", ele: "Thổ" },
    { name: "Khôn", symbol: "☷", ele: "Thổ" },
  ];

  const hasValue = !!value && !!trigramLinesMap[value];
  const lines = hasValue ? trigramLinesMap[value] : null;

  return (
    <div
      ref={containerRef}
      className={`relative flex flex-col justify-center items-center ${isOpen ? "z-[600]" : "z-20"}`}
    >
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-[48px] h-[36px] flex flex-col items-center justify-center p-0.5 rounded-md transition-all cursor-pointer select-none active:scale-95 focus:outline-none relative ${
          hasValue
            ? "bg-purple-50 border-2 border-purple-600 text-purple-950 shadow-xs hover:bg-purple-100/90"
            : "bg-amber-100/70 border border-dashed border-amber-400 hover:border-amber-600 hover:bg-amber-100 text-amber-900 shadow-2xs"
        }`}
        title={hasValue ? `Họ quẻ mới: ${value} (Nhấp để đổi hoặc bỏ chọn)` : "Nhấp để chọn Họ Quẻ mới"}
      >
        {hasValue && lines ? (
          <div className="flex flex-col items-center w-[34px] gap-[2px]">
            {lines.map((bit, idx) => (
              bit === 1 ? (
                <div key={idx} className="w-full h-[4px] bg-purple-700 rounded-[1px]" />
              ) : (
                <div key={idx} className="w-full flex justify-between h-[4px]">
                  <div className="w-[41%] bg-purple-700 rounded-[1px]" />
                  <div className="w-[18%]" />
                  <div className="w-[41%] bg-purple-700 rounded-[1px]" />
                </div>
              )
            ))}
            <span className="text-[7.5px] font-black text-purple-900 leading-none mt-0.5">{value}</span>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center leading-none">
            <span className="text-[7px] font-bold text-amber-850/80 uppercase">Đổi Họ</span>
            <span className="text-[9px] font-black text-amber-950 mt-0.5">Chọn</span>
          </div>
        )}
      </button>

      {isOpen && (
        <div className="absolute top-[105%] left-0 w-[165px] bg-white/98 border-2 border-amber-400 shadow-2xl rounded-xl p-2 z-[600] backdrop-blur-md flex flex-col gap-1.5 animate-in fade-in zoom-in-95 duration-150">
          <div className="text-[9px] font-black text-amber-950 uppercase border-b border-amber-200/80 pb-1 text-center flex items-center justify-between">
            <span>Chọn Họ Quẻ 12 Hào</span>
            {hasValue && (
              <span className="text-[8px] font-bold text-purple-700">{value}</span>
            )}
          </div>

          {/* Nút Ko Chọn (Dùng lại quẻ gốc) */}
          <button
            type="button"
            onClick={() => {
              onSelect("");
              setIsOpen(false);
            }}
            className={`w-full py-1.5 px-2 rounded-lg text-left text-[9.5px] font-bold flex items-center justify-between transition-colors cursor-pointer border ${
              !hasValue
                ? "bg-amber-100/90 text-amber-950 border-amber-300 font-black"
                : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200"
            }`}
          >
            <span>✕ Không chọn</span>
            <span className="text-[8px] text-amber-800/70 italic">(Gốc: {originalFam})</span>
          </button>

          {/* Grid 8 Quẻ */}
          <div className="grid grid-cols-2 gap-1 max-h-[220px] overflow-y-auto pt-0.5">
            {commonQuas.map((q) => {
              const qLines = trigramLinesMap[q.name] || [1, 1, 1];
              const isSelected = value === q.name;
              return (
                <button
                  key={q.name}
                  type="button"
                  onClick={() => {
                    onSelect(q.name);
                    setIsOpen(false);
                  }}
                  className={`flex items-center gap-1.5 p-1 rounded-lg border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-purple-100 border-purple-500 ring-1 ring-purple-400"
                      : "bg-amber-50/60 hover:bg-amber-100 border-amber-200 text-amber-950"
                  }`}
                  title={`Quẻ ${q.name} (${q.ele})`}
                >
                  <div className="flex flex-col gap-[2px] w-4 shrink-0">
                    {qLines.map((b, idx) => (
                      b === 1 ? (
                        <div key={idx} className="w-full h-[2.5px] bg-neutral-900 rounded-[0.5px]" />
                      ) : (
                        <div key={idx} className="w-full flex justify-between h-[2.5px]">
                          <div className="w-[40%] bg-neutral-900 rounded-[0.5px]" />
                          <div className="w-[20%]" />
                          <div className="w-[40%] bg-neutral-900 rounded-[0.5px]" />
                        </div>
                      )
                    ))}
                  </div>
                  <div className="flex flex-col text-left leading-none">
                    <span className="text-[9.5px] font-black">{q.name}</span>
                    <span className="text-[7.5px] text-amber-800/70">{q.ele}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export function Que12HaoPhongThuyNha({
  facingM,
  sittingM,
  rotation,
  mainGrid,
  extraGrid
}: Que12HaoPhongThuyNhaProps) {
  // 1. Tìm thông tin Quẻ cho Hướng và Tọa
  const { facingInfo, sittingInfo } = useMemo(() => {
    const getMountainValue = (mName: string) => {
      const norm = (mName || "").toLowerCase().trim();
      let rawVal = "";
      switch (norm) {
        case "thìn": rawVal = extraGrid[0]?.[0]?.[1] || ""; break;
        case "tốn": rawVal = extraGrid[0]?.[0]?.[0] || ""; break;
        case "tỵ": rawVal = mainGrid[0]?.[0] || ""; break;
        case "bính": rawVal = extraGrid[0]?.[1]?.[1] || ""; break;
        case "ngọ": rawVal = extraGrid[0]?.[1]?.[0] || ""; break;
        case "đinh": rawVal = mainGrid[0]?.[1] || ""; break;
        case "mùi": rawVal = extraGrid[0]?.[2]?.[1] || ""; break;
        case "khôn": rawVal = extraGrid[0]?.[2]?.[0] || ""; break;
        case "thân": rawVal = mainGrid[0]?.[2] || ""; break;
        case "giáp": rawVal = extraGrid[1]?.[0]?.[1] || ""; break;
        case "mão": rawVal = extraGrid[1]?.[0]?.[0] || ""; break;
        case "ất": rawVal = mainGrid[1]?.[0] || ""; break;
        case "canh": rawVal = extraGrid[1]?.[2]?.[1] || ""; break;
        case "dậu": rawVal = extraGrid[1]?.[2]?.[0] || ""; break;
        case "tân": rawVal = mainGrid[1]?.[2] || ""; break;
        case "sửu": rawVal = extraGrid[2]?.[0]?.[1] || ""; break;
        case "cấn": rawVal = extraGrid[2]?.[0]?.[0] || ""; break;
        case "dần": rawVal = mainGrid[2]?.[0] || ""; break;
        case "nhâm": rawVal = extraGrid[2]?.[1]?.[1] || ""; break;
        case "tý": rawVal = extraGrid[2]?.[1]?.[0] || ""; break;
        case "quý": rawVal = mainGrid[2]?.[1] || ""; break;
        case "tuất": rawVal = extraGrid[2]?.[2]?.[1] || ""; break;
        case "càn": rawVal = extraGrid[2]?.[2]?.[0] || ""; break;
        case "hợi": rawVal = mainGrid[2]?.[2] || ""; break;
        default: rawVal = "1";
      }

      const isSide0 = ["tốn", "ngọ", "khôn", "mão", "dậu", "cấn", "tý", "càn"].includes(norm);
      const isSide1 = ["thìn", "bính", "mùi", "giáp", "canh", "sửu", "nhâm", "tuất"].includes(norm);

      const rootCenter = mainGrid[1]?.[1] || "5";
      let centerNum = rootCenter;
      if (isSide0) {
        const c0 = extraGrid[1]?.[1]?.[0];
        centerNum = (!c0 || c0 === "" || c0 === "5") 
          ? (["1", "3", "6", "8"].includes(rootCenter) ? "8" : "2") 
          : c0;
      } else if (isSide1) {
        const c1 = extraGrid[1]?.[1]?.[1];
        centerNum = (!c1 || c1 === "" || c1 === "5") 
          ? (["1", "3", "6", "8"].includes(rootCenter) ? "8" : "2") 
          : c1;
      }

      let displayVal = rawVal;
      let targetNum = rawVal;
      if (rawVal === "5") {
        const sub = ["1", "3", "6", "8"].includes(centerNum) ? "8" : ["2", "4", "5", "7", "9"].includes(centerNum) ? "2" : "8";
        displayVal = `5 (${sub})`;
        targetNum = sub;
      }

      const numTrigram = NUMBER_TRIGRAM_MAP[targetNum] || NUMBER_TRIGRAM_MAP["1"];
      const cleanMName = mName.trim();
      const capitalizedMName = cleanMName.charAt(0).toUpperCase() + cleanMName.slice(1);
      const mTrigram = MOUNTAIN_TRIGRAM_MAP[capitalizedMName] || { name: "Khảm", symbol: "☵", tri: "010", hexIndex: 5 };

      return {
        mountain: capitalizedMName,
        rawVal,
        displayVal,
        numTrigram,
        mountainTrigram: mTrigram
      };
    };

    return {
      facingInfo: getMountainValue(facingM),
      sittingInfo: getMountainValue(sittingM)
    };
  }, [facingM, sittingM, mainGrid, extraGrid]);

  // 4 Quẻ Đơn tạo nên Quẻ 12 Hào:
  // - tri4: Số của Hướng (Hào 10 - 12, trên cùng của Quẻ Kép Thượng)
  const tri4 = facingInfo.numTrigram;
  // - tri3: Sơn Hướng trên vòng 24 sơn (Hào 7 - 9, dưới của Quẻ Kép Thượng)
  const tri3 = facingInfo.mountainTrigram;
  // - tri2: Sơn Tọa trên vòng 24 sơn (Hào 4 - 6, trên của Quẻ Kép Hạ)
  const tri2 = sittingInfo.mountainTrigram;
  // - tri1: Số của Tọa (Hào 1 - 3, dưới của Quẻ Kép Hạ)
  const tri1 = sittingInfo.numTrigram;

  // Quẻ Kép Thượng (tri4 trên tri3)
  const upperKey = `${tri4.hexIndex},${tri3.hexIndex}`;
  const upperHex = useMemo(() => HEX_NAMES[upperKey] || { name: `${tri4.name} ${tri3.name}`, meaning: "" }, [upperKey, tri4.name, tri3.name]);

  // Quẻ Kép Hạ (tri2 trên tri1)
  const lowerKey = `${tri2.hexIndex},${tri1.hexIndex}`;
  const lowerHex = useMemo(() => HEX_NAMES[lowerKey] || { name: `${tri2.name} ${tri1.name}`, meaning: "" }, [lowerKey, tri2.name, tri1.name]);

  // Tên Quẻ 12 Hào
  const full12HaoTitle = `${facingInfo.displayVal}/${tri3.name}/${tri2.name}/${sittingInfo.displayVal}`;

  // 2. Tính 12 Hào Cơ Bản từ 4 Quẻ Đơn:
  // Hào 1 - 3: tri1 (Số Tọa)
  // Hào 4 - 6: tri2 (Sơn Tọa)
  // Hào 7 - 9: tri3 (Sơn Hướng)
  // Hào 10 - 12: tri4 (Số Hướng)
  const base12Lines = useMemo(() => {
    const parseTriBits = (triBits: string): [number, number, number] => {
      const b0 = triBits[0] === '1' ? 1 : 0;
      const b1 = triBits[1] === '1' ? 1 : 0;
      const b2 = triBits[2] === '1' ? 1 : 0;
      return [b0, b1, b2];
    };

    const b1 = parseTriBits(tri1.tri);
    const b2 = parseTriBits(tri2.tri);
    const b3 = parseTriBits(tri3.tri);
    const b4 = parseTriBits(tri4.tri);

    return [...b1, ...b2, ...b3, ...b4];
  }, [tri1.tri, tri2.tri, tri3.tri, tri4.tri]);

  // 3. Quản lý trạng thái 12 Hào cho bảng
  const [hex12Lines, setHex12Lines] = useState<number[]>(base12Lines);
  const [hex12Dong, setHex12Dong] = useState<boolean[]>(() => Array(12).fill(false));
  const [hex12LinesMutant, setHex12LinesMutant] = useState<number[]>(base12Lines);
  const [customCungList, setCustomCungList] = useState<string[]>(() => Array(12).fill(""));
  const [showAuditPanel, setShowAuditPanel] = useState<boolean>(false);

  // Khi Hướng/Tọa thay đổi, đồng bộ lại 12 hào cơ bản
  useEffect(() => {
    setHex12Lines(base12Lines);
    setHex12Dong(Array(12).fill(false));
    setHex12LinesMutant(base12Lines);
  }, [base12Lines]);

  // Khi hex12Lines hoặc hex12Dong thay đổi, tính lại hào biến
  useEffect(() => {
    const mutant = hex12Lines.map((line, idx) => (hex12Dong[idx] ? (line === 1 ? 0 : 1) : line));
    setHex12LinesMutant(mutant);
  }, [hex12Lines, hex12Dong]);

  // An 12 Cung (Mệnh, Phụ, Phúc...) từ vị trí hào được chọn
  const an12CungFrom = (startIdx: number) => {
    const PALACES_12 = ["Mệnh", "Phụ", "Phúc", "Điền", "Quan", "Nô", "Di", "Ách", "Tài", "Tử", "Thê", "Bào"];
    const next = Array(12).fill("");
    for (let i = 0; i < 12; i++) {
      const palaceIdx = (i - startIdx + 12) % 12;
      next[i] = PALACES_12[palaceIdx];
    }
    setCustomCungList(next);
  };

  // Tính Họ Quẻ (Thượng, Trung, Hạ)
  const sixLinesLower = [0, 1, 2, 3, 4, 5].map(idx => hex12Lines[idx]);
  const sixLinesUpper = [6, 7, 8, 9, 10, 11].map(idx => hex12Lines[idx]);
  const infoLower = getTrigramDetailsLocal(sixLinesLower);
  const infoUpper = getTrigramDetailsLocal(sixLinesUpper);

  const pTriLower = infoLower.palaceTri;
  const pTriUpper = infoUpper.palaceTri;
  const upperFamName = PALACE_NAMES[pTriUpper] || "";
  const lowerFamName = PALACE_NAMES[pTriLower] || "";

  const xorMiddle = pTriUpper ^ pTriLower;
  let pTriMiddle = pTriLower;
  switch(xorMiddle) {
    case 0: pTriMiddle = pTriUpper; break;
    case 1: pTriMiddle = pTriUpper; break;
    case 3: pTriMiddle = pTriUpper; break;
    case 7: pTriMiddle = pTriUpper; break;
    case 6: pTriMiddle = pTriUpper ^ 1; break;
    case 4: pTriMiddle = pTriUpper ^ 3; break;
    case 5: pTriMiddle = pTriUpper ^ 2; break;
    case 2: pTriMiddle = pTriLower; break;
  }
  const middleFamName = PALACE_NAMES[pTriMiddle] || "";

  // Họ Quẻ Biến
  const sixLinesLowerMutant = [0, 1, 2, 3, 4, 5].map(idx => hex12LinesMutant[idx]);
  const sixLinesUpperMutant = [6, 7, 8, 9, 10, 11].map(idx => hex12LinesMutant[idx]);
  const infoLowerMutant = getTrigramDetailsLocal(sixLinesLowerMutant);
  const infoUpperMutant = getTrigramDetailsLocal(sixLinesUpperMutant);
  const upperFamNameMutant = PALACE_NAMES[infoUpperMutant.palaceTri] || "";
  const lowerFamNameMutant = PALACE_NAMES[infoLowerMutant.palaceTri] || "";

  const [hex12Quas, setHex12Quas] = useState<string[]>([lowerFamName, middleFamName, upperFamName]);
  const [hex12QuasMutant, setHex12QuasMutant] = useState<string[]>([lowerFamNameMutant, middleFamName, upperFamNameMutant]);
  const [selectedCustomFam, setSelectedCustomFam] = useState<string>("");

  // Cập nhật họ quẻ khi các hào thay đổi
  useEffect(() => {
    setHex12Quas([lowerFamName, middleFamName, upperFamName]);
    setHex12QuasMutant([lowerFamNameMutant, middleFamName, upperFamNameMutant]);
  }, [lowerFamName, middleFamName, upperFamName, lowerFamNameMutant, upperFamNameMutant]);

  const redFam = hex12Quas[1] || middleFamName;
  const effectiveFam = selectedCustomFam || redFam || middleFamName;
  const mutantUpper = hex12QuasMutant[2] || upperFamNameMutant;
  const mutantLower = hex12QuasMutant[0] || lowerFamNameMutant;

  const lienSonResult = getLienSonDich2Ho(effectiveFam, mutantUpper, mutantLower);

  const mainBranches = getHex12Branches(hex12Lines);
  const mutantBranches = getHex12Branches(hex12LinesMutant);

  // Render từng hào của Quẻ Chính
  const renderQueChinhPart = (originalIdx: number) => {
    const lineVal = hex12Lines[originalIdx];
    const branchName = mainBranches[originalIdx] || "";
    const palaceElement = PALACE_TO_ELEMENT[effectiveFam] || "";
    const branchElement = BRANCH_TO_ELEMENT[branchName] || "";
    const lucThanVal = getLucThanLocal(palaceElement, branchElement);

    return (
      <div key={originalIdx} className="h-5 w-[120px] shrink-0 flex items-center gap-0.5 px-0.5 justify-start">
        {/* 1. Vạch Hào Chính (Bấm vào để Động/Tĩnh) */}
        <div className="w-[48px] shrink-0">
          {lineVal === 1 ? (
            <button
              type="button"
              onClick={() => {
                const nextDong = [...hex12Dong];
                nextDong[originalIdx] = !nextDong[originalIdx];
                setHex12Dong(nextDong);
              }}
              className={`w-full h-3 rounded-[2px] border transition-all flex items-center justify-center cursor-pointer relative shadow-xs ${
                hex12Dong[originalIdx]
                  ? "bg-red-600 border-red-700/30 hover:bg-red-500 shadow-[0_0_5px_rgba(220,38,38,0.35)]"
                  : "bg-neutral-950 border-neutral-950/20 hover:bg-neutral-900"
              }`}
              title={`Hào ${originalIdx + 1} (${branchName}): Dương. Bấm để bật/tắt ĐỘNG`}
            >
              <span className="absolute inset-0 bg-white/5 hover:bg-white/0 rounded-[2px]" />
              {hex12Dong[originalIdx] && (
                <span className="absolute w-1 h-1 rounded-full bg-white animate-pulse" />
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                const nextDong = [...hex12Dong];
                nextDong[originalIdx] = !nextDong[originalIdx];
                setHex12Dong(nextDong);
              }}
              className="w-full h-3 bg-transparent border-none flex justify-between gap-0.5 items-stretch cursor-pointer relative focus:outline-none"
              title={`Hào ${originalIdx + 1} (${branchName}): Âm. Bấm để bật/tắt ĐỘNG`}
            >
              <div className={`w-[42%] rounded-[2px] border transition-colors ${
                hex12Dong[originalIdx]
                  ? "bg-red-600 border-red-700/30 hover:bg-red-500"
                  : "bg-neutral-950 border-neutral-950/20 hover:bg-neutral-900"
              }`} />
              <div className="w-[16%] flex items-center justify-center">
                {hex12Dong[originalIdx] && (
                  <span className="text-[8px] font-black text-red-600 leading-none">✕</span>
                )}
              </div>
              <div className={`w-[42%] rounded-[2px] border transition-colors ${
                hex12Dong[originalIdx]
                  ? "bg-red-600 border-red-700/30 hover:bg-red-500"
                  : "bg-neutral-950 border-neutral-950/20 hover:bg-neutral-900"
              }`} />
            </button>
          )}
        </div>

        {/* 2. Nút Âm Dương ☯ */}
        <button
          type="button"
          onClick={() => {
            const next = [...hex12Lines];
            next[originalIdx] = next[originalIdx] === 1 ? 0 : 1;
            setHex12Lines(next);
          }}
          className={`w-[18px] h-[18px] flex items-center justify-center rounded-full hover:bg-neutral-100 active:scale-95 transition-all text-[9.5px] font-black cursor-pointer select-none border border-neutral-200/50 bg-white shadow-xs ${
            lineVal === 1 ? "text-neutral-900" : "text-neutral-400"
          }`}
          title={`Nhấp để đổi hào ${originalIdx + 1} (${branchName}) thành ${lineVal === 1 ? "Âm" : "Dương"}`}
        >
          ☯
        </button>

        {/* 3. Địa Chi Hào Chính (tô vàng nếu cặp Hình / Tử Tuyệt) */}
        {(() => {
          const { mutantBranch } = getHaoBienInfo(hex12Lines, originalIdx, effectiveFam);
          const isPairHinhTuyet = isHinhTuTuyet(branchName, mutantBranch);
          return isPairHinhTuyet ? (
            <span
              className="w-[26px] h-5 rounded-[4px] bg-yellow-300 border border-yellow-500/90 text-yellow-950 font-black text-[10.5px] flex items-center justify-center shrink-0 shadow-2xs ring-1 ring-yellow-400/80 leading-none select-none transition-all"
              title={`Cặp Hình / Tử Tuyệt: ${branchName} - ${mutantBranch} (màu vàng)`}
            >
              {branchName}
            </span>
          ) : (
            <span className="text-[11px] font-black text-amber-900/90 leading-none select-none text-center w-[26px] shrink-0">
              {branchName}
            </span>
          );
        })()}

        {/* 4. Lục Thân Label */}
        <span
          className="text-[10.5px] font-extrabold text-rose-700/95 leading-none select-none text-center w-[20px] shrink-0 hover:text-rose-600 transition-colors cursor-help"
          title={LUC_THAN_FULL[lucThanVal] ? `${LUC_THAN_FULL[lucThanVal]} (${lucThanVal})` : ""}
        >
          {lucThanVal}
        </span>
      </div>
    );
  };

  // Render cột Hào Biến & Cung (Mệnh, Phụ, Phúc...)
  const renderHaoBienPart = (originalIdx: number) => {
    const { mutantBranch } = getHaoBienInfo(hex12Lines, originalIdx, effectiveFam);
    const branchName = mainBranches[originalIdx] || "";
    const isPairHinhTuyet = isHinhTuTuyet(branchName, mutantBranch);
    const cungVal = customCungList[originalIdx] || "";
    const isMenh = cungVal.trim().toLowerCase() === "mệnh" || cungVal.trim().toLowerCase() === "menh";

    return (
      <div key={originalIdx} className="h-5 w-[76px] shrink-0 flex items-center justify-between gap-1">
        {/* Ô Địa Chi hào biến */}
        <button
          type="button"
          onClick={() => an12CungFrom(originalIdx)}
          className={`w-[28px] h-5 rounded-[4px] font-black text-[11px] flex items-center justify-center cursor-pointer shadow-2xs select-none transition-all active:scale-95 shrink-0 ${
            isPairHinhTuyet
              ? "border border-yellow-500/90 bg-yellow-300 hover:bg-yellow-400 text-yellow-950 ring-1 ring-yellow-400/80 shadow-xs"
              : "border border-amber-200/80 bg-white hover:bg-amber-50 text-amber-900 font-bold"
          }`}
          title={
            isPairHinhTuyet
              ? `Cặp Hình / Tử Tuyệt: ${branchName} - ${mutantBranch} (màu vàng). Hào ${originalIdx + 1} (${branchName}) biến ra: ${mutantBranch}. Nhấp để an 12 Cung`
              : `Hào ${originalIdx + 1} (${branchName}) biến ra: ${mutantBranch}. Nhấp để an 12 Cung (Mệnh, Phụ, Phúc...) từ hào này`
          }
        >
          {mutantBranch}
        </button>

        {/* Ô Cung (Bấm vào để an 12 Cung) */}
        <button
          type="button"
          onClick={() => an12CungFrom(originalIdx)}
          className={`w-[44px] h-5 text-[10px] font-black text-center rounded-[4px] px-0.5 transition-all select-none flex items-center justify-center shrink-0 cursor-pointer active:scale-95 ${
            isMenh
              ? "bg-amber-800 border border-amber-950 text-white shadow-xs"
              : cungVal
              ? "bg-white text-amber-950 border border-amber-300/85 hover:bg-amber-50 hover:border-amber-400"
              : "bg-white/70 hover:bg-amber-100/60 text-amber-900/40 border border-dashed border-amber-300/70"
          }`}
          title={
            isMenh
              ? "Cung Mệnh (Bấm hào khác để chuyển Mệnh)"
              : cungVal
              ? `Cung ${cungVal} (Bấm để chuyển Mệnh vào đây)`
              : "Bấm để đặt Mệnh vào đây và an 12 cung"
          }
        >
          {cungVal}
        </button>
      </div>
    );
  };

  // Render cột 12 Địa Chi cố định (Tý -> Hợi từ dưới lên)
  const renderDiaChi12HaoPart = (originalIdx: number) => {
    const chiName = CHI_NAMES[originalIdx] || "";
    const cungVal = customCungList[originalIdx] || "";
    const isMenh = cungVal.trim().toLowerCase() === "mệnh" || cungVal.trim().toLowerCase() === "menh";

    return (
      <div
        key={originalIdx}
        className="h-5 w-[32px] shrink-0 flex items-center justify-center select-none"
      >
        <button
          type="button"
          onClick={() => an12CungFrom(originalIdx)}
          className={`w-[28px] h-5 rounded-[4px] font-black text-[10.5px] flex items-center justify-center shrink-0 shadow-2xs leading-none select-none transition-all cursor-pointer active:scale-95 ${
            isMenh
              ? "bg-amber-800 border border-amber-950 text-white shadow-xs"
              : "bg-amber-100/90 hover:bg-amber-200 border border-amber-300/80 hover:border-amber-400 text-amber-950 font-bold"
          }`}
          title={`Hào ${originalIdx + 1} (${chiName}): Chi cố định của 12 hào (từ dưới lên Tý → Hợi). Bấm để an 12 Cung (Mệnh) từ đây`}
        >
          {chiName}
        </button>
      </div>
    );
  };

  // Render cột Bát San Liên Sơn Dịch
  const renderLienSonHaoPart = (originalIdx: number) => {
    const rootFam = effectiveFam;
    const ls = getLienSonDichHao(hex12Lines, originalIdx, rootFam, hex12Dong);
    const isDong = hex12Dong[originalIdx];
    const isCat = ["SK", "PĐ", "PV", "TY"].includes(ls.label);

    return (
      <div
        key={originalIdx}
        className="h-5 w-[36px] shrink-0 flex items-center justify-center select-none"
      >
        <button
          type="button"
          onClick={() => {
            const nextDong = [...hex12Dong];
            nextDong[originalIdx] = !nextDong[originalIdx];
            setHex12Dong(nextDong);
          }}
          className={`w-[28px] h-5 rounded-[4px] flex items-center justify-center border text-[9.5px] font-black cursor-pointer transition-all active:scale-95 shadow-2xs ${
            isDong
              ? isCat
                ? "bg-emerald-600 text-white border-emerald-700 shadow-[0_0_6px_rgba(5,150,105,0.4)] ring-1 ring-emerald-400/80 scale-105"
                : "bg-rose-600 text-white border-rose-700 shadow-[0_0_6px_rgba(225,29,72,0.4)] ring-1 ring-rose-400/80 scale-105"
              : isCat
              ? "bg-emerald-50 text-emerald-800 border-emerald-300/80 hover:bg-emerald-100"
              : "bg-rose-50 text-rose-800 border-rose-300/80 hover:bg-rose-100"
          }`}
          title={`Liên Sơn Dịch hào ${originalIdx + 1}: ${ls.name} (${ls.label}) - ${isCat ? "Cát" : "Hung"}${isDong ? " [HÀO ĐỘNG]" : ""}. Nhấp để bật/tắt Động`}
        >
          {ls.label}
        </button>
      </div>
    );
  };

  // Render cột Quẻ Biến
  const renderQueBienPart = (originalIdx: number) => {
    const lineValMutant = hex12LinesMutant[originalIdx];
    const branchNameMutant = mutantBranches[originalIdx] || "";
    const palaceElement = PALACE_TO_ELEMENT[effectiveFam] || "";
    const branchElementMutant = BRANCH_TO_ELEMENT[branchNameMutant] || "";
    const lucThanValMutant = getLucThanLocal(palaceElement, branchElementMutant);

    return (
      <div key={originalIdx} className="h-5 w-[96px] shrink-0 flex items-center gap-0.5 justify-start">
        {/* Vạch Quẻ Biến */}
        <div className="w-[48px] shrink-0">
          {lineValMutant === 1 ? (
            <div
              className="w-full h-3 bg-neutral-950 rounded-[2px] border border-neutral-950/20 flex items-center justify-center relative shadow-xs"
              title={`Hào Biến ${originalIdx + 1} (${branchNameMutant}): Dương`}
            >
              <span className="absolute inset-0 bg-white/5 rounded-[2px]" />
            </div>
          ) : (
            <div
              className="w-full h-3 bg-transparent border-none flex justify-between gap-0.5 items-stretch relative"
              title={`Hào Biến ${originalIdx + 1} (${branchNameMutant}): Âm`}
            >
              <div className="w-[42%] bg-neutral-950 rounded-[2px] border border-neutral-950/20" />
              <div className="w-[16%]" />
              <div className="w-[42%] bg-neutral-950 rounded-[2px] border border-neutral-950/20" />
            </div>
          )}
        </div>

        {/* Địa Chi Biến */}
        <span className="text-[11px] font-bold text-amber-900/70 leading-none select-none text-center w-[24px] shrink-0">
          {branchNameMutant}
        </span>

        {/* Lục Thân Biến */}
        <span
          className="text-[10.5px] font-bold text-rose-700/75 select-none text-center w-[20px] shrink-0 hover:text-rose-600 transition-colors cursor-help"
          title={LUC_THAN_FULL[lucThanValMutant] ? `${LUC_THAN_FULL[lucThanValMutant]} (${lucThanValMutant})` : ""}
        >
          {lucThanValMutant}
        </span>
      </div>
    );
  };

  return (
    <div className="w-full max-w-4xl bg-gradient-to-b from-[#FFFDF8] to-[#FFF9EE] border-2 border-amber-800/20 rounded-2xl sm:rounded-3xl shadow-lg p-3 sm:p-5 md:p-6 text-amber-950 font-sans animate-in fade-in duration-300 mt-2 flex flex-col gap-4">
      {/* 1. Header & Title */}
      <div className="border-b border-amber-800/15 pb-3">
        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
          <span className="px-2.5 py-0.5 rounded-full bg-amber-800 text-amber-50 text-[10px] sm:text-xs font-black uppercase tracking-wider flex items-center gap-1 shadow-sm">
            <Sparkles className="w-3 h-3 text-amber-300" />
            Lập Quẻ Nhà Ở
          </span>
          <span className="text-[11px] font-bold text-amber-800/70">Phối Khí Hướng – Tọa & Cửu Cung</span>
        </div>
        <h3 className="text-xl sm:text-2xl font-black text-amber-950 tracking-tight font-serif flex items-center gap-2 flex-wrap">
          Quẻ 12 Hào: <span className="text-red-700 underline decoration-red-300 decoration-2 underline-offset-4">{full12HaoTitle}</span>
        </h3>
        <p className="text-xs text-amber-900/80 mt-1">
          Hướng <span className="font-black text-red-700">{facingInfo.mountain}</span> (Độ số: {Math.round((-rotation % 360 + 360) % 360)}°) – Tọa <span className="font-black text-amber-900">{sittingInfo.mountain}</span> (Độ số: {Math.round((-rotation % 360 + 360 + 180) % 360)}°)
        </p>
      </div>

      {/* 2. Cặp Quẻ Kép Thượng & Hạ */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Quẻ Kép Thượng */}
        <div className="bg-white/95 border-2 border-red-200/80 rounded-2xl p-3 sm:p-4 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-red-100 pb-2 mb-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600"></span>
              <span className="text-xs font-black uppercase tracking-wider text-red-900">Quẻ Kép Thượng (Hào 7 – 12)</span>
            </div>
            <span className="text-base font-black text-red-700 font-serif">{upperHex.name}</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-red-50/70 p-2 rounded-xl border border-red-100">
              <span className="text-[10px] font-bold text-red-800/70 block">Thượng (Hào 10 - 12):</span>
              <span className="text-sm font-black text-red-950 flex items-center gap-1 mt-0.5">
                {tri4.name} {tri4.symbol} <span className="text-xs text-red-700">({facingInfo.displayVal})</span>
              </span>
              <span className="text-[10px] text-red-800/60 block mt-0.5">Từ số Hướng Cửu Cung</span>
            </div>
            <div className="bg-red-50/70 p-2 rounded-xl border border-red-100">
              <span className="text-[10px] font-bold text-red-800/70 block">Hạ (Hào 7 - 9):</span>
              <span className="text-sm font-black text-red-950 flex items-center gap-1 mt-0.5">
                {tri3.name} {tri3.symbol} <span className="text-xs text-red-700">({facingInfo.mountain})</span>
              </span>
              <span className="text-[10px] text-red-800/60 block mt-0.5">Từ Sơn {facingInfo.mountain} (24 Sơn)</span>
            </div>
          </div>
          {upperHex.meaning && (
            <p className="text-[11px] text-slate-600 italic mt-2 bg-slate-50 p-2 rounded-xl border border-slate-100">
              💡 {upperHex.meaning}
            </p>
          )}
        </div>

        {/* Quẻ Kép Hạ */}
        <div className="bg-white/95 border-2 border-amber-200/80 rounded-2xl p-3 sm:p-4 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-amber-100 pb-2 mb-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-700"></span>
              <span className="text-xs font-black uppercase tracking-wider text-amber-900">Quẻ Kép Hạ (Hào 1 – 6)</span>
            </div>
            <span className="text-base font-black text-amber-900 font-serif">{lowerHex.name}</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-amber-50/70 p-2 rounded-xl border border-amber-100">
              <span className="text-[10px] font-bold text-amber-800/70 block">Thượng (Hào 4 - 6):</span>
              <span className="text-sm font-black text-amber-950 flex items-center gap-1 mt-0.5">
                {tri2.name} {tri2.symbol} <span className="text-xs text-amber-800">({sittingInfo.mountain})</span>
              </span>
              <span className="text-[10px] text-amber-800/60 block mt-0.5">Từ Sơn {sittingInfo.mountain} (24 Sơn)</span>
            </div>
            <div className="bg-amber-50/70 p-2 rounded-xl border border-amber-100">
              <span className="text-[10px] font-bold text-amber-800/70 block">Hạ (Hào 1 - 3):</span>
              <span className="text-sm font-black text-amber-950 flex items-center gap-1 mt-0.5">
                {tri1.name} {tri1.symbol} <span className="text-xs text-amber-800">({sittingInfo.displayVal})</span>
              </span>
              <span className="text-[10px] text-amber-800/60 block mt-0.5">Từ số Tọa Cửu Cung</span>
            </div>
          </div>
          {lowerHex.meaning && (
            <p className="text-[11px] text-slate-600 italic mt-2 bg-slate-50 p-2 rounded-xl border border-slate-100">
              💡 {lowerHex.meaning}
            </p>
          )}
        </div>
      </div>

      {/* 3. BẢNG QUẺ 12 HÀO (Chính xác như bảng tab Quẻ 12 Hào) */}
      <div className="w-full flex flex-col items-center">
        <div className="w-full max-w-[630px] mx-auto bg-amber-50/60 border border-amber-200/80 rounded-2xl pb-4 pt-4 px-2 sm:px-4 shadow-sm backdrop-blur-xs flex flex-col gap-2.5 overflow-x-auto">
          <div className="w-fit mx-auto min-w-[570px] pl-2.5 pr-2 flex flex-col gap-2.5">
            {/* Header Bảng */}
            <div className="flex flex-col items-center gap-1 border-b border-amber-200/65 pb-2 text-center w-full">
              <h3 className="text-[11px] font-black text-amber-900 tracking-tight uppercase leading-none flex items-center gap-1 justify-center">
                <span>Quẻ 12 Hào: {upperHex.name} (Thượng) / {lowerHex.name} (Hạ)</span>
              </h3>
              <div className="flex items-center gap-1.5 justify-center flex-wrap">
                <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200/80 leading-none">
                  Hào 1 (dưới) → Hào 12 (trên)
                </span>
                <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 leading-none">
                  Chạm hào để Động / Tĩnh
                </span>
                {customCungList.some(v => v.trim() !== "") && (
                  <button
                    type="button"
                    onClick={() => setCustomCungList(Array(12).fill(""))}
                    className="text-[8px] font-black px-1.5 py-0.5 rounded-full bg-red-50 hover:bg-red-100 text-red-600 leading-none cursor-pointer border border-red-200/50 transition-colors"
                    title="Xóa tất cả các cung đã nhập"
                  >
                    Xóa Cung
                  </button>
                )}
                {hex12Dong.some(d => d) && (
                  <button
                    type="button"
                    onClick={() => setHex12Dong(Array(12).fill(false))}
                    className="text-[8px] font-black px-1.5 py-0.5 rounded-full bg-amber-200/80 hover:bg-amber-300 text-amber-950 leading-none cursor-pointer border border-amber-300 transition-colors"
                    title="Đặt lại toàn bộ hào thành Tĩnh"
                  >
                    Tắt Động
                  </button>
                )}
              </div>
            </div>

            {/* Tiêu đề các cột */}
            <div className="flex items-center gap-1.5 text-[9px] font-black tracking-wider text-amber-900/85 px-0.5 pb-1.5 border-b border-amber-200/50 select-none">
              <div className="w-[104px] shrink-0 text-center uppercase text-[7.5px] text-amber-900/60 font-black tracking-tight flex items-center justify-center gap-1" title="Họ Quẻ 12 Hào Gốc & Ô Chọn Quẻ Mới">
                <span>HỌ QUẺ</span>
                <span className="text-[7px] px-1 py-0.2 rounded bg-amber-200/90 text-amber-950 font-bold">CHỌN</span>
              </div>
              <div className="w-[120px] shrink-0 text-center uppercase font-black text-amber-950 tracking-wider">QUẺ CHÍNH</div>
              <div className="w-[76px] shrink-0 text-center uppercase text-[8px] font-black tracking-tight leading-tight text-amber-950" title="Địa Chi và ô an 12 Cung (Mệnh, Phụ, Phúc...)">HÀO BIẾN</div>
              <div className="w-[32px] shrink-0 text-center uppercase text-[7.5px] font-black tracking-tight leading-tight text-amber-950" title="12 Địa Chi cố định từ dưới lên: Hào 1 (Tý) → Hào 12 (Hợi)">ĐỊA CHI</div>
              <div className="w-[36px] shrink-0 text-center uppercase text-[7.5px] font-black tracking-tight leading-tight text-amber-950" title="Bát San Liên Sơn Dịch của từng hào">LIÊN SƠN</div>
              <div className="w-[96px] shrink-0 text-center uppercase font-black text-amber-950 tracking-wider">QUẺ BIẾN</div>
              <div className="w-[56px] shrink-0 text-center uppercase text-[7.5px] text-amber-900/60 font-bold tracking-tight" title="Họ Biến và Bát San Liên Sơn Dịch">HỌ BIẾN</div>
            </div>

            {/* Thân bảng 12 Hào */}
            <div className="relative flex gap-1.5 items-stretch min-h-[332px]">
              {/* Cột 1 (Trái): 3 Ô Họ Quẻ Chính & Ô Chọn Quẻ (w-[104px]) */}
              <div className="w-[104px] shrink-0 flex flex-col gap-1.5 select-none relative z-30 items-center justify-center">
                {/* Họ Quẻ Thượng (hào 7-12) */}
                <div className="h-[150px] w-full flex items-center justify-center relative">
                  <QueInputBox
                    value={hex12Quas[2]}
                    onChange={(v) => {
                      const next = [...hex12Quas];
                      next[2] = v;
                      setHex12Quas(next);
                    }}
                  />
                </div>

                {/* Họ Quẻ Trung (màu đỏ) & Ô Chọn Quẻ Mới Kế Bên */}
                <div className="h-[6px] w-full flex items-center justify-center relative">
                  <div className="absolute top-1/2 -translate-y-1/2 z-40 focus-within:z-50 hover:z-50 flex items-center justify-center gap-1.5 w-full">
                    {/* Họ quẻ 12 hào gốc (màu đỏ) - bị mờ đi khi có quẻ chọn mới */}
                    <div
                      className={`transition-all duration-300 ${
                        selectedCustomFam
                          ? "opacity-25 grayscale filter blur-[0.2px] hover:opacity-60"
                          : "opacity-100"
                      }`}
                      title={
                        selectedCustomFam
                          ? `Họ quẻ gốc (${hex12Quas[1] || middleFamName}) đang mờ vì đã chọn họ quẻ mới (${selectedCustomFam})`
                          : "Họ quẻ 12 hào gốc"
                      }
                    >
                      <QueInputBox
                        value={hex12Quas[1]}
                        onChange={(v) => {
                          const next = [...hex12Quas];
                          next[1] = v;
                          setHex12Quas(next);
                        }}
                        isMiddle={true}
                      />
                    </div>

                    {/* Ô Chọn Quẻ Mới Kế Bên */}
                    <CustomFamSelector
                      value={selectedCustomFam}
                      originalFam={hex12Quas[1] || middleFamName}
                      onSelect={(fam) => setSelectedCustomFam(fam)}
                    />
                  </div>
                </div>

                {/* Họ Quẻ Hạ (hào 1-6) */}
                <div className="h-[150px] w-full flex items-center justify-center relative">
                  <QueInputBox
                    value={hex12Quas[0]}
                    onChange={(v) => {
                      const next = [...hex12Quas];
                      next[0] = v;
                      setHex12Quas(next);
                    }}
                  />
                </div>
              </div>

              {/* Cột 2: Quẻ Chính (120px) */}
              <div className="w-[120px] shrink-0 flex flex-col gap-1.5 select-none">
                {[11, 10, 9, 8, 7, 6].map(renderQueChinhPart)}
                <div className="h-[6px] flex items-center justify-start px-0.5">
                  <div className="w-[48px] shrink-0 flex items-center justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-700/80 shadow-[0_0_4px_rgba(180,83,9,0.3)]" />
                  </div>
                </div>
                {[5, 4, 3, 2, 1, 0].map(renderQueChinhPart)}
              </div>

              {/* Cột 3: Hào Biến (76px - Địa Chi & Ô nhập Mệnh) */}
              <div className="w-[76px] shrink-0 flex flex-col gap-1.5 select-none">
                {[11, 10, 9, 8, 7, 6].map(renderHaoBienPart)}
                <div className="h-[6px]" />
                {[5, 4, 3, 2, 1, 0].map(renderHaoBienPart)}
              </div>

              {/* Cột 4: 12 Địa Chi cố định Tý -> Hợi (32px) */}
              <div className="w-[32px] shrink-0 flex flex-col gap-1.5 select-none items-center">
                {[11, 10, 9, 8, 7, 6].map(renderDiaChi12HaoPart)}
                <div className="h-[6px] flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-700/80 shadow-[0_0_4px_rgba(180,83,9,0.3)]" />
                </div>
                {[5, 4, 3, 2, 1, 0].map(renderDiaChi12HaoPart)}
              </div>

              {/* Cột 5: Liên Sơn Dịch từng hào (36px) */}
              <div className="w-[36px] shrink-0 flex flex-col gap-1.5 select-none items-center">
                {[11, 10, 9, 8, 7, 6].map(renderLienSonHaoPart)}
                <div className="h-[6px] flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-700/80 shadow-[0_0_4px_rgba(180,83,9,0.3)]" />
                </div>
                {[5, 4, 3, 2, 1, 0].map(renderLienSonHaoPart)}
              </div>

              {/* Cột 6: Quẻ Biến (96px) */}
              <div className="w-[96px] shrink-0 flex flex-col gap-1.5 select-none">
                {[11, 10, 9, 8, 7, 6].map(renderQueBienPart)}
                <div className="h-[6px] flex items-center justify-start">
                  <div className="w-[48px] shrink-0 flex items-center justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-700/80 shadow-[0_0_4px_rgba(180,83,9,0.3)]" />
                  </div>
                </div>
                {[5, 4, 3, 2, 1, 0].map(renderQueBienPart)}
              </div>

              {/* Cột 7: 3 Ô Họ Biến & Liên Sơn Dịch (56px) */}
              <div className="w-[56px] shrink-0 flex flex-col gap-1.5 select-none relative z-30 items-center justify-center">
                {/* Họ Biến Thượng */}
                <div className="h-[150px] w-full flex items-center justify-center relative">
                  <div className="z-30">
                    <QueInputBox
                      value={hex12QuasMutant[2]}
                      onChange={(v) => {
                        const next = [...hex12QuasMutant];
                        next[2] = v;
                        setHex12QuasMutant(next);
                      }}
                      alignRight={true}
                    />
                  </div>

                  {lienSonResult.labelUpper && (
                    <div className="absolute top-[103px] left-1/2 -translate-x-1/2 z-20 flex items-center justify-center pointer-events-auto">
                      <span
                        className={`w-[24px] h-[24px] rounded-full flex items-center justify-center border shadow-xs select-none text-center leading-none text-[9px] font-black cursor-help transition-transform hover:scale-110 ${
                          ["SK", "PĐ", "PV", "TY"].includes(lienSonResult.labelUpper)
                            ? "bg-emerald-50 text-emerald-800 border-emerald-300 ring-1 ring-emerald-400/30"
                            : "bg-rose-50 text-rose-800 border-rose-300 ring-1 ring-rose-400/30"
                        }`}
                        title={`Liên Sơn Dịch (Họ Thượng Biến - ${mutantUpper}): ${BAT_SAN_FULL[lienSonResult.labelUpper]?.name || lienSonResult.labelUpper}`}
                      >
                        {lienSonResult.labelUpper}
                      </span>
                    </div>
                  )}
                </div>

                {/* Họ Biến Trung */}
                <div className="h-[6px] w-full flex items-center justify-center relative">
                  <div className="absolute top-1/2 -translate-y-1/2 z-40 focus-within:z-50 hover:z-50">
                    <QueInputBox
                      value={hex12QuasMutant[1]}
                      onChange={(v) => {
                        const next = [...hex12QuasMutant];
                        next[1] = v;
                        setHex12QuasMutant(next);
                      }}
                      isMiddle={true}
                      alignRight={true}
                    />
                  </div>
                </div>

                {/* Họ Biến Hạ */}
                <div className="h-[150px] w-full flex items-center justify-center relative">
                  <div className="z-30">
                    <QueInputBox
                      value={hex12QuasMutant[0]}
                      onChange={(v) => {
                        const next = [...hex12QuasMutant];
                        next[0] = v;
                        setHex12QuasMutant(next);
                      }}
                      alignRight={true}
                    />
                  </div>

                  {lienSonResult.labelLower && (
                    <div className="absolute top-[103px] left-1/2 -translate-x-1/2 z-20 flex items-center justify-center pointer-events-auto">
                      <span
                        className={`w-[24px] h-[24px] rounded-full flex items-center justify-center border shadow-xs select-none text-center leading-none text-[9px] font-black cursor-help transition-transform hover:scale-110 ${
                          ["SK", "PĐ", "PV", "TY"].includes(lienSonResult.labelLower)
                            ? "bg-emerald-50 text-emerald-800 border-emerald-300 ring-1 ring-emerald-400/30"
                            : "bg-rose-50 text-rose-800 border-rose-300 ring-1 ring-rose-400/30"
                        }`}
                        title={`Liên Sơn Dịch (Họ Hạ Biến - ${mutantLower}): ${BAT_SAN_FULL[lienSonResult.labelLower]?.name || lienSonResult.labelLower}`}
                      >
                        {lienSonResult.labelLower}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ghi chú luận đoán theo yêu cầu */}
      <div className="w-full max-w-[630px] mx-auto mt-0.5 px-3.5 py-3 rounded-2xl bg-amber-100/80 border border-amber-300/85 shadow-2xs flex items-start gap-2.5 text-amber-950">
        <span className="text-base select-none leading-none mt-0.5">💡</span>
        <p className="text-xs sm:text-[13px] font-bold text-amber-900 leading-relaxed">
          <span className="font-black text-amber-950">Ghi chú luận giải:</span> Muốn giải năm nào thì lấy vận của năm đó theo phi cung nam làm họ quẻ 12 hào. Rồi phi tinh quẻ 12 hào rồi giải.
        </p>
      </div>

      {/* 4. Tùy chọn mở rộng: Xem Phân Tích Chi Tiết 12 Hào (MuoiHaiHaoAudit) */}
      <div className="w-full flex flex-col items-center mt-1">
        <button
          type="button"
          onClick={() => setShowAuditPanel(!showAuditPanel)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-black text-xs transition-all border border-amber-300 shadow-2xs"
        >
          <Layers className="w-4 h-4 text-amber-800" />
          <span>{showAuditPanel ? "Ẩn Bảng Phân Tích Chi Tiết Biến Hóa" : "Xem Bảng Phân Tích Chi Tiết 4096 Biến Hóa"}</span>
          {showAuditPanel ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showAuditPanel && (
          <div className="w-full mt-3 animate-in fade-in duration-300">
            <MuoiHaiHaoAudit
              base12Lines={hex12Lines}
              rootRedFam={effectiveFam}
              onApplyDong={(dongMask) => setHex12Dong(dongMask)}
              currentDong={hex12Dong}
              effectiveUpperHexName={upperHex.name}
              effectiveLowerHexName={lowerHex.name}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default Que12HaoPhongThuyNha;
