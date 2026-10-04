import { GoogleGenAI } from '@google/genai';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
};

function cleanApiKeyString(key: any): string {
  if (!key || typeof key !== 'string') return '';
  let clean = key.replace(/[^\x20-\x7E]/g, '').trim();
  clean = clean.replace(/^['"]|['"]$/g, '').trim();
  if (clean.toLowerCase() === 'undefined' || clean.toLowerCase() === 'null') {
    return '';
  }
  return clean;
}

function getFallbackModels(requestedModel: string): string[] {
  const rawModels = [requestedModel, 'gemini-flash-latest', 'gemini-3.1-flash-lite', 'gemini-3.1-pro-preview'];
  return rawModels.filter((m, index) => rawModels.indexOf(m) === index);
}

function cleanErrorMessage(rawMsg: string): string {
  if (!rawMsg || typeof rawMsg !== 'string') return String(rawMsg);
  let current = rawMsg.trim();
  if (current.includes('{')) {
    try {
      const start = current.indexOf('{');
      const end = current.lastIndexOf('}');
      const jsonStr = current.substring(start, end + 1);
      const parsed = JSON.parse(jsonStr);
      let actualError = parsed.error || parsed;
      if (Array.isArray(actualError)) actualError = actualError[0];
      if (actualError.message) return String(actualError.message);
      return JSON.stringify(actualError);
    } catch (_) {}
  }
  return current;
}

const AI_DISCLAIMER_HEADER = `*Ứng dụng là công cụ kỹ thuật hỗ trợ tính toán với độ chính xác ở mức tương đối, nhằm giúp người dùng có thêm tư liệu chiêm nghiệm và tự định hướng cho bản thân, hoàn toàn không thay thế góc nhìn chuyên môn hay đạo đức của người luận giải. Nghiêm cấm mọi hành vi lợi dụng công cụ để tuyên truyền mê tín dị đoan, dọa nạt hoặc trục lợi bất chính. Nhà phát triển không chịu trách nhiệm đối với bất kỳ quyết định cá nhân, tài chính hoặc đời sống nào dựa trên các kết quả tự động do hệ thống cung cấp.*\n\n---\n\n`;

function ensureAiDisclaimer(text: string): string {
  if (!text) return "";
  const trimmed = text.trim();
  if (
    trimmed.includes("Ứng dụng là công cụ kỹ thuật hỗ trợ tính toán") ||
    trimmed.includes("Nghiêm cấm mọi hành vi lợi dụng công cụ để tuyên truyền mê tín dị đoan")
  ) {
    return text;
  }
  return `${AI_DISCLAIMER_HEADER}${text}`;
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { imageParams, category, apiKey } = req.body; // Expecting { mimeType, data }, category, optional apiKey

    if (!imageParams || !imageParams.data) {
      return res.status(400).json({ error: "Missing image data" });
    }

    let mimeType = imageParams.mimeType || 'image/jpeg';
    if (mimeType === 'application/octet-stream' || !mimeType.startsWith('image/')) {
      mimeType = 'image/jpeg';
    }

    let finalApiKey = apiKey && apiKey.trim() ? apiKey : process.env.GEMINI_API_KEY;
    const cleanApiKey = cleanApiKeyString(finalApiKey);
    if (!cleanApiKey) {
      throw new Error("GEMINI_API_KEY is missing, blank, or set to 'undefined'/'null' on the server. Please check your AI Studio credentials/secrets config.");
    }

    const ai = new GoogleGenAI({ 
      apiKey: cleanApiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build-vercel',
        }
      }
    });

    let promptText = `Bạn là một Đại Tông Sư Nhân Tướng Học & Cốt Tướng Học uyên bác, thông hiểu trọn vẹn tinh hoa từ các cổ thư kinh điển: "Ma Y Thần Tướng" (Ma Y Đạo Chiếu), "Tướng Lý Thần Cơ", "Tướng Thần Toàn Thư", "Thủy Kính Tập", "Tướng Mệnh Bát Sâm" và "Thần Tướng Bát Biến".
Xin hãy phân tích hình ảnh này một cách cực kỳ chi tiết, sắc bén, đi thẳng vào bản chất vận mệnh, thần khí và cốt tướng:

`;

    if (category === "face") {
      promptText += `**Phần Diện Tướng (Tướng Mặt & Thập Nhị Cung Chi Tiết):**
1. **Khái quát Tam Đình & Ngũ Nhạc & Khí Sắc**: 
   - Tam Đình: Thượng đình (Trán - tư duy tiền vận 1-30 tuổi), Trung đình (Lông mày, mắt, mũi, gò má - ý chí trung vận 31-50 tuổi), Hạ đình (Nhân trung, miệng, cằm, quai hàm - phước đức hậu vận 51+ tuổi). Đánh giá sự cân đối, hài hòa hay lệch lệch.
   - Ngũ Nhạc Triều Quy: Đông nhạc Thái Sơn (Má trái), Tây nhạc Hằng Sơn (Má phải), Nam nhạc Hành Sơn (Trán), Bắc nhạc Hằng Sơn (Cằm), Trung nhạc Tung Sơn (Mũi - uy quyền trung tâm).
   - Thần & Khí Sắc: Thần quang (sáng, tàng, đục, lộ thần) và khí sắc hiện thời (hồng nhuận, hoàng kim, xanh xám, u tối).
2. **Cung Mệnh (Ấn Đường) & Cung Quan Lộc (Trán / Thiên Cung)**: Vầng trán cao rộng hay hẹp thấp (tổ nghiệp, tư duy, quan vận). Vùng Ấn Đường (giữa hai đầu lông mày): rộng mở rạng rỡ hay u tối hẹp bóp, vết nếp nhăn Trảm Môn Cung - phản ánh ách nạn, ý chí và hoài bão sự nghiệp.
3. **Cung Huynh Đệ & Bảo Thọ Quan (Lông mày)**: Thế dáng, độ rậm thưa, hướng mọc, xương lông mày (Lăng cốt). Biểu thị phước thọ, thọ mệnh dài ngắn, tính tình cương quyết hay nhu nhược, sự nâng đỡ của anh em bạn bè.
4. **Cung Phu Thê / Gian Môn & Giám Sát Quan (Mắt)**: Nhãn thần (sáng tàng hay đục lộ), dáng mắt (mắt phượng, mắt hổ, mắt rùa...), vùng Gian Môn (đuôi mắt / huyệt Thái Dương): nếp nhăn, nốt ruồi hay sắc khí phản ánh đời sống hôn nhân phu thê.
5. **Cung Tài Bạch & Thẩm Biện Quan (Mũi) & Lưỡng Quyền (Gò má)**: Sơn căn (gốc mũi), Niên thọ (sống mũi), Chuẩn đầu (đầu mũi tròn đầy hay nhọn hoắt), Lan đài Đình úy (cánh mũi dày mỏng - kho giữ tiền) kết hợp kết cấu Lưỡng Quyền để giải đoán uy quyền, tài lộc trung vận.
6. **Cung Xuất Nạp (Miệng), Cung Tử Tức (Lệ Đường / Nhân Trung) & Cung Quan Vận (Pháp Lệnh)**: Sắc môi, đường khóe miệng, nếp Pháp Lệnh rành mạch hay đứt đoạn (kỷ luật, danh tiếng), độ sâu Nhân Trung (con cái, thọ mệnh).
7. **Cung Phụ Mẫu (Nhật Nguyệt Giác) & Thái Thính Quan (Tai)**: Vành tai (Luân Quách), dái tai (Thùy Châu) dày mọng hay mỏng quẹt hướng về miệng - phước đức tổ tiên, quý nhân phù trợ và thọ nguyên hậu vận.
8. **Cung Nô Bộc & Địa Các (Cằm, Quai hàm)**: Cằm tròn dặn, nhọn hóp hay cằm 2 ngấn, quai hàm nở hay thu mình - khả năng lãnh đạo, thuộc hạ loyal và phúc họa tuổi già sau 50.
9. **Cung Tật Ách (Sơn Căn), Cung Điền Trạch (Mi mắt) & Cung Thiên Di (Thái Dương)**: Đất đai nhà cửa, cơ hội dịch chuyển xuất ngoại và tai ương sức khỏe.
10. **Tướng Nốt Ruồi, Hung Sẹo & Vệt Lạ**: Vị trí các nốt ruồi cát tường hay hung sẹo phá tướng cản trở vận số.`;
    } else if (category === "hand") {
      promptText += `**Phần Thủ Tướng (Tướng Tay Sinh Trắc):**
1. **Chưởng chất Ngũ Hành & Hình dáng**: Kim, Mộc, Thủy, Hỏa, Thổ chưởng; độ dày mỏng mềm cứng, màu sắc lòng bàn tay.
2. **Ngón tay & Cốt tiết**: Tỷ lệ các ngón tay, kích thước, các đốt ngón tay, ý nghĩa về tài năng và hành vi.
3. **Đường Tâm Đạo (Tình duyên)**: Sự liền mạch, phân nhánh, độ sâu, phản ánh tình cảm, gia đạo.
4. **Đường Trí Đạo (Trí tuệ)**: Chiều dài, độ cong, phản ánh tư duy logic hay nghệ thuật.
5. **Đường Sinh Đạo (Sinh mệnh)**: Độ sâu, vành cung, sức khỏe, thọ trường, vệt Sinh Đạo Đôi.
6. **Gò Tinh Tú & Chỉ Tay Phụ**: Gò Mộc Tinh, Thổ Tinh, Thái Dương, Thủy Tinh, Thái Âm, Kim Tinh; các đường Thái Dương, Định Mệnh, Thủy Tinh, Chữ Thập Huyền Bí.`;
    } else if (category === "body") {
      promptText += `**Phần Cốt Hình & Dáng Vóc (Thân Tướng / Cốt Tướng):**
1. **Tổng quan thân hình**: Cao thấp, tỷ lệ cơ thể, dáng điệu, tư thế. Sự tương phối giữa Đầu - Cổ - Vai - Lưng - Tay - Chân.
2. **Cốt tướng**: Xương cốt lộ hay tàng, khí chất toát ra từ bộ khung (quy thế, ngọc diện, thanh tao hay thô trọc).
3. **Phong thái & Dáng đi đứng**: Điệu bộ, cách ngồi, cách đứng, dáng đi, thần thái uy nghi hay nhẹ nhõm.
4. **Thần - Khí - Âm Thanh**: Thần quang có vững không, khí sắc sáng hay tối, âm thanh giọng nói giòn giã vang xa hay thô đục.`;
    } else {
      // "all" - Toàn diện
      promptText += `Đây là phần xem Toàn Diện (Cốt - Diện - Thần Tướng). Dựa vào những gì bạn nhìn thấy rõ nhất trong ảnh, hãy đưa ra nhận định tổng hợp:
1. **Ngũ quan và Nét mặt (Diện tướng)**: Hình dáng khuôn mặt, thần sắc mắt, khí sắc, nụ cười, cấu trúc Tam Đình Ngũ Nhạc.
2. **Cốt Cách & Hình Thể (Cốt tướng, Thân tướng)**: Dáng vóc, tư thế, phong thái, sự thanh thúy hay nặng nề của khung xương.
3. **Thần, Khí & Thanh**: Thần thái cương hay nhu, khí sắc rạng rỡ hay u tối.
4. **Điểm nhấn đặc biệt & Điểm phá tướng**: Phân tích chi tiết 1-2 đặc điểm then chốt nhất quyết định cát hung cuộc đời.`;
    }

    promptText += `\n\n**Yêu cầu luận giải:** Phân tích khách quan, chân thực, chỉ rõ cả điểm tốt (Cát) và điểm xấu/cần khắc phục (Hung). Tông giọng uy nghiêm, mang đậm tinh thần triết lý Á Đông, nhấn mạnh khẩu quyết "TƯỚNG DO TÂM SINH, TƯỚNG DO TÂM BIẾN" - hướng dẫn đương số tu dưỡng tâm tính, rèn luyện khí chất để chuyển hóa tướng xấu thành tướng lành tròn đầy phước báu. Trình bày bằng Markdown rõ ràng với các đề mục và bullet points.`;

    console.log(`[analyze-vercel] Starting multi-model fallback generation...`);
    
    let lastError: any = null;
    let fallbackResponse: any = null;
    const modelAttempts = getFallbackModels('gemini-3.8-flash');

    for (const currentModel of modelAttempts) {
      try {
        console.log(`[analyze-vercel] Attempting with model: ${currentModel}`);
        fallbackResponse = await ai.models.generateContent({
          model: currentModel,
          contents: [
            {
              parts: [
                {
                  text: promptText,
                },
                {
                  inlineData: {
                    mimeType,
                    data: imageParams.data,
                  },
                },
              ],
            },
          ],
        });
        lastError = null;
        break; // Success!
      } catch (err: any) {
        lastError = err;
        const lowerMsg = String(err.message).toLowerCase();
        console.log(`[analyze-vercel Status] Candidate ${currentModel} returned an answer with issue:`, cleanErrorMessage(err.message));
        
        if (lowerMsg.includes("limit: 0") || lowerMsg.includes("quota") || lowerMsg.includes("demand") || lowerMsg.includes("unavailable") || lowerMsg.includes("503") || err.status === 503) {
           continue; // Try next model
        }
        throw err; // For other errors, stop
      }
    }

    if (lastError) throw lastError;

    res.json({ result: ensureAiDisclaimer(fallbackResponse.text) });
  } catch (err: any) {
    console.error('[analyze-vercel] Error:', err);
    res.status(500).json({ error: cleanErrorMessage(err.message) || 'Lỗi hệ thống khi giải đoán nhân tướng.' });
  }
}
