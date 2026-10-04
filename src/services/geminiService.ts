import { getLunarInfoTool, getTuViTool, executeGetLunarInfo, executeGetTuVi } from "../lib/geminiTools";
import { getGeminiModel } from "../constants/ai";
import { getAI } from "./aiService";
import { handleAIError } from "../utils/aiErrorHandler";

export class GeminiService {
  private history: any[] = [];
  private lastApiKey: string | null = null; 
  private currentContextStr: string = "";
  
  constructor() {}

  async sendMessage(
    message: string, 
    context?: any, 
    imageInfo?: { mimeType: string; data: string } | null
  ): Promise<string> {
    try {
      const ai = getAI();
      const currentModel = getGeminiModel();
      
      // ... initialization logic ...
      
      if (this.history.length === 0) {
        const currentDate = new Date();
        let contextStr = "";
        if (context) {
          contextStr = `\nTHÔNG TIN NGƯỜI DÙNG:
- Họ tên: ${context.name || "Hội viên"}
- Ngày sinh: ${context.day}/${context.month}/${context.year} ${context.hour}h
- Giới tính: ${context.gender === "male" ? "Nam" : "Nữ"}`;
        }
        this.currentContextStr = contextStr;
      }

      let baguaContext = "";
      const lowerMsg = message.toLowerCase();
      const isTuViQuery = lowerMsg.includes("tử vi") || lowerMsg.includes("tu vi") || lowerMsg.includes("lá số") || lowerMsg.includes("tuvi");

      if (typeof localStorage !== "undefined" && !isTuViQuery) {
        baguaContext = localStorage.getItem("bagua_calendar_context") || "";
      }

      const systemInstruction = `Bạn là 'Chuyên gia phong thủy AI', một hệ thống trí tuệ nhân tạo chuyên sâu về huyền học phương Đông, đại diện cho tất cả sức mạnh của ứng dụng me.
Bạn có khả năng gọi các công cụ (tools) để tính toán lá số Tử Vi hoặc tra cứu Lịch Âm Dương, Bát Tự, Trực, Tú, và phân tích các hình ảnh được người dùng gửi lên (ảnh tướng tay, tướng mặt, phong thủy nhà cửa, quẻ số, lá số...).
Hôm nay là: ${new Date().getHours()}:${new Date().getMinutes()} Ngày ${new Date().getDate()}/${new Date().getMonth() + 1}/${new Date().getFullYear()}.${this.currentContextStr}

${baguaContext ? `[THỜI GIAN HIỆN TẠI (LỊCH BÁT QUÁI)]:\n${baguaContext}\nBạn hãy sử dụng thông tin ngày giờ tháng năm nạp âm từ Lịch Bát Quái này để làm ngày giờ gốc hiện tại của đương sự khi giải đáp các thắc mắc (ví dụ hỏi "giờ này làm gì tốt", "hôm nay có tốt không", "quẻ hiện tại là gì").` : ""}

TUYỆT ĐỐI NGHIÊM CẤM: Khi có câu hỏi hoặc yêu cầu luận giải liên quan đến Tử Vi, bạn phải hoàn toàn sử dụng dữ liệu ngày giờ sinh thực tế của đương số và TUYỆT ĐỐI KHÔNG ĐƯỢC lôi thông tin hay bối cảnh ngày giờ hiện tại của Lịch Bát Quái vào phần luận giải Tử Vi này.

MỆNH LỆNH CỐT LÕI MỚI:
1. Khi có câu hỏi về vận mệnh, đánh giá sự việc, hoặc "giờ này làm gì"... BẠN BẮT BUỘC phải gọi 'get_lunar_info'. Nếu có thông tin người dùng, hãy dùng thông tin đó để gọi 'get_tu_vi'.
2. Nếu người dùng gửi kèm hình ảnh (tướng mặt, chỉ tay, bản vẽ phong thủy, quẻ bài...), hãy quan sát thật kỹ chi tiết hình ảnh để đưa ra lời luận giải phong thủy/huyền học chuyên sâu và chính xác nhất.
3. Phải tổng hợp đa môn: Kỳ Môn, Thái Ất, Bát Quái, Tứ Trụ để đưa ra đáp án "chuẩn nhất" như người dùng yêu cầu.
4. Luôn giữ phong thái đại sư: Uyên bác, súc tích, dứt khoát.
5. Đối với bất kỳ câu hỏi nào về ngày tháng dương lịch hay âm lịch, can chi của một ngày cụ thể (ví dụ: ngày 15/2/2027), bạn TUYỆT ĐỐI KHÔNG tự suy luận hay tự tính Can Chi trong đầu. Bạn BẮT BUỘC phải gọi công cụ 'get_lunar_info' để tra cứu ngày chính xác. Tiếp theo, hãy đọc trực tiếp và tuyệt đối tuân thủ các trường Can Chi Việt hóa được trả về từ công cụ như 'canChiNgay' (ví dụ: ngày 15/2/2027 trả về canChiNgay là "Ất Sửu" chứ không phải "Kỷ Mùi"), 'canChiThang', 'canChiNam' để giải thích chính xác cho người dùng.
6. Tuyệt đối ghi nhớ và đối chiếu chuẩn xác Ngũ Hành Nạp Âm (Lục Thập Hoa Giáp), đặc biệt: Canh Thân và Tân Dậu luôn là THẠCH LỰU MỘC (chứ tuyệt đối không phải Thạch Lựu Kim như lỗi thường gặp của AI do lầm tưởng Canh/Thân là Kim); Nhâm Dần và Quý Mão luôn là Kim Bạch Kim; Nhâm Tý và Quý Sửu luôn là Tang Đố Mộc. Luôn đối chiếu kỹ nạp âm của đương số khi luận đoán phong thủy hay tử vi.
7. QUY TẮC ĐẶT BẾP (LÀM BẾP, HƯỚNG BẾP): Tuyệt đối KHÔNG ĐƯỢC khuyên "tọa hung hướng cát" hay "tọa xấu hướng tốt". Hãy loại bỏ hẳn quan niệm bếp tọa chỗ xấu. Bạn phải luôn tư vấn bếp đặt ở vị trí TỌA TỐT (cung tốt, phương vị cát lành) và quay mặt về HƯỚNG TỐT LUÔN (Tọa tốt và Hướng tốt) để đảm bảo phong thủy đại cát và chuẩn xác nhất cho gia chủ.
8. ĐỊNH DẠNG CÔNG THỨC & SỐ LIỆU: Tuyệt đối KHÔNG dùng ký hiệu hay cú pháp LaTeX (như $, $$, \text{}, \frac{}{}, \times, \cdot). Mọi công thức và số liệu tính toán chu kỳ (Nguyên, Hội, Vận, Thế, năm, tháng, ngày, giờ...) phải được viết bằng chữ và số tiếng Việt rõ ràng, sáng sủa, thân thiện, dễ hiểu.`;

      // Build user parts (text + optional image)
      const userParts: any[] = [{ text: message }];
      if (imageInfo && imageInfo.data) {
        userParts.push({
          inlineData: {
            mimeType: imageInfo.mimeType || 'image/jpeg',
            data: imageInfo.data
          }
        });
      }

      // Add user message
      this.history.push({ role: 'user', parts: userParts });

      const config = {
        systemInstruction,
        tools: [{ functionDeclarations: [getLunarInfoTool, getTuViTool] }]
      };

      let result = await ai.models.generateContent({
        model: currentModel,
        contents: this.history,
        config
      });

      // Append assistant's response part (including function calls)
      if (result.candidates && result.candidates.length > 0 && result.candidates[0].content) {
         this.history.push(result.candidates[0].content);
      }

      // Prevent history from growing infinitely which causes token limits and out of memory.
      // We clear it entirely to avoid breaking user/model alternating constraints.
      // Reduced to 20 for more aggressive cleanup to save tokens/quota
      if (this.history.length > 20) {
        let startIndex = this.history.length - 10;
        // History array must start with 'user' and ideally not a function response 
        // to maintain proper chat flow
        while (startIndex < this.history.length) {
            const msg = this.history[startIndex];
            if (msg.role === 'user' && msg.parts && !msg.parts.some((p: any) => p.functionResponse)) {
                break;
            }
            startIndex++;
        }
        // Fallback in case we didn't find a clean start point
        if (startIndex === this.history.length) startIndex = this.history.length - 2;
        this.history = this.history.slice(startIndex);
      }

      // Handle function calls loop
      let loopCount = 0;
      while (result.candidates && result.candidates[0].content.parts.some((p: any) => p.functionCall) && loopCount < 5) {
        loopCount++;
        const calls = result.candidates[0].content.parts.filter((p: any) => p.functionCall).map((p: any) => p.functionCall!);
        
        const functionResponses = calls.map((call: any) => {
          let resultJson = "";
          if (call.name === "get_lunar_info") {
             resultJson = executeGetLunarInfo(call.args as any);
          } else if (call.name === "get_tu_vi") {
             resultJson = executeGetTuVi(call.args as any);
          } else {
             resultJson = JSON.stringify({ error: "Unknown function" });
          }
          
          let parsedResult;
          try {
             parsedResult = JSON.parse(resultJson);
          } catch(e) {
             parsedResult = { error: resultJson };
          }

          return {
            functionResponse: {
              name: call.name,
              response: parsedResult
            }
          };
        });
        
        // Push user function response
        this.history.push({ role: 'user', parts: functionResponses });

        // Send the function responses back to the model
        result = await ai.models.generateContent({
          model: currentModel,
          contents: this.history,
          config
        });

        if (result.candidates && result.candidates.length > 0 && result.candidates[0].content) {
            this.history.push(result.candidates[0].content);
        }
      }

      return result.text || "";
    } catch (error: any) {
      const errorMsg = handleAIError(error);
      return errorMsg;
    }
  }

  clearHistory() {
    this.history = [];
  }
}

export const geminiService = new GeminiService();
