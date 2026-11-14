import { GoogleGenAI } from '@google/genai';
import { loadedImagesMap } from './imageStore.js';

export const maxDuration = 60;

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
  if (
    clean.toLowerCase() === 'undefined' ||
    clean.toLowerCase() === 'null' ||
    clean === 'GEMINI_API_KEY' ||
    clean === 'YOUR_API_KEY' ||
    clean.length < 8
  ) {
    return '';
  }
  return clean;
}

function resolveApiKey(clientApiKey?: string): string {
  const candidates = [
    clientApiKey,
    process.env.GEMINI_API_KEY,
    process.env.VITE_GEMINI_API_KEY,
    process.env.GOOGLE_API_KEY,
    process.env.API_KEY,
    process.env.GOOGLE_GENAI_API_KEY,
  ];
  for (const c of candidates) {
    const clean = cleanApiKeyString(c);
    if (clean) return clean;
  }
  return '';
}

function getFallbackModels(requestedModel: string): string[] {
  const rawModels = ['gemini-2.5-flash', 'gemini-flash-latest', 'gemini-3.1-flash-lite', 'gemini-2.5-pro', requestedModel];
  return rawModels.filter((m, index) => m && rawModels.indexOf(m) === index);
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

const AI_DISCLAIMER_HEADER = "";

function stripAiDisclaimer(text: string): string {
  if (!text) return "";
  return text
    .replace(/^\s*(\*|_)?Ứng dụng là công cụ kỹ thuật hỗ trợ tính toán[\s\S]*?do hệ thống cung cấp\.(\*|_)?\s*(-{3,}\s*)?/gi, "")
    .trimStart();
}

function ensureAiDisclaimer(text: string): string {
  return stripAiDisclaimer(text);
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const { gender, handSide, ageBracket, palmType, palmThickness, id, imageBase64, apiKey } = body;
    
    // Resolve final image base64 if upload ID was provided
    let finalBase64 = imageBase64;
    if (!finalBase64 && id) {
      finalBase64 = loadedImagesMap.get(id);
    }
    
    const cleanApiKey = resolveApiKey(apiKey);
    if (!cleanApiKey) {
      return res.status(401).json({ error: "API_KEY_MISSING", message: "Chưa cấu hình API Key. Vui lòng nhập AI API Key trong phần Cài Đặt." });
    }
    
    const ai = new GoogleGenAI({
      apiKey: cleanApiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    const model = 'gemini-2.5-flash';
    
    const basePrompt = `Bạn là một Đại Sư Chiêm Tinh Học kiêm Học Giả Sinh Trắc Học Chỉ Tay (Palmistry & Biometric Reader) danh tiếng, tinh thông hơn 120 bộ cổ thư Đông - Tây (Ma Y Thần Tướng, Phong Thần Chỉ Mệnh, Tây Phương Sinh Trắc Học Cheiro, Benham).
Hãy lập bài luận đoán chi tiết, chuẩn xác, sắc bén và sâu sắc nhất về bàn tay của đương sự dựa trên hình ảnh và các thông số sinh trắc khảo sát bên dưới.
**Lưu ý quan trọng**: Phân tích khách quan, công tâm, chỉ rõ cả CÁT (điểm mạnh, vận hội) lẫn HUNG (nhược điểm, hạn cản, nguy cơ tạng phủ) để đương sự nắm bắt vận mệnh, tu tâm dưỡng phước.

[THÔNG TIN HIỆU CHUẨN SINH TRẮC KHẢO SÁT]:
- Giới tính: ${gender || 'Chưa xác lập'}
- Bàn tay xem: Bàn tay ${handSide === 'left' ? 'Trái (gốc Can Khí - Mệnh Tiên Thiên / Nội Tại)' : 'Phải (gốc Vận Khí - Vận Hậu Thiên / Thực Hành)'}
- Giai đoạn tuổi: ${ageBracket || 'Chưa xác lập'}
- Loại hình lòng bàn tay (Ngũ Hành Chưởng): ${palmType || 'Tự động giải đoán'}
- Đặc tính cơ xương chưởng chất: ${palmThickness || 'Tự động giải đoán'}

[QUY TẮC PHÂN CHIA CHƯƠNG ĐOÁN - BẮT BUỘC KHÔNG THAY ĐỔI TIÊU ĐỀ HÀNG (## 1. đến ## 6.)]:
Hãy trình bày bằng Markdown sắc nét, chuyên nghiệp, bắt đầu mỗi mục bằng dấu thăng kép theo đúng 6 phần:

## 1. Bản Luận Mệnh Thư & Chưởng Chất Ngũ Hành
[Luận giải chi tiết hình dáng chưởng chất (Kim, Mộc, Thủy, Hỏa, Thổ chưởng), độ dày mỏng mềm cứng của lòng bàn tay, sắc khí hồng nhuận hay xám nhạt. Phân tích trạng thái vượng suy trên các Gò Tinh Tú: Gò Mộc Tinh (khát vọng uy quyền), Gò Thổ Tinh (kỷ luật định mệnh), Gò Thái Dương (danh tiếng nghệ thuật), Gò Thủy Tinh (thương mại ngôn từ), Gò Thái Âm (trực giác sáng tạo viễn du), Gò Kim Tinh (sinh lực phước đức) và Hai Gò Hỏa Tinh (dũng khí chịu đựng).]

## 2. Luận Đường Sinh Đạo, Sinh Đạo Song Hành & Đường Du Lịch
[Giải đoán chi tiết thể lực, mạch sinh khí, thọ nguyên và khả năng chống chọi bệnh tật. Phân tích vệt cắt, đảo chỉ hay nhánh rẽ trên đường Sinh Đạo. Nếu có nét Sinh Đạo Đôi (Sinh Đạo Song Hành) -> giải thích năng lực phục hồi sinh cơ thần kỳ và phúc đức tổ tiên che chở. Phân tích các nét chỉ Du Lịch/Viễn Du ở gò Thái Âm về cơ duyên xuất ngoại, định cư hay dịch chuyển thành công.]

## 3. Luận Đường Trí Đạo, Trí Tuệ & Chữ Thập Huyền Bí
[Đánh giá năng lực tư duy, logic sắc bén, độ dài và độ dốc của đường Trí Đạo (hướng về Thái Âm hay chạy ngang). Giải đoán đuôi cá phân nhánh (óc sáng tạo song song logic) và sự xuất hiện của Chữ Thập Huyền Bí (Chữ X nằm giữa Trí Đạo và Tâm Đạo) - biểu thị cho giác quan thứ sáu, trực giác nhạy bén, khả năng cảm nhận tâm linh và tâm hồn nhân hậu được ơn trên bảo hộ.]

## 4. Luận Đường Tâm Đạo, Nhân Duyên Gia Đạo, Hôn Nhân & Vòng Kim Tinh
[Phân tích tạng cảm xúc, độ chung thủy, cách đối xử trong tình yêu và hôn nhân. Giải đoán thế kết thúc của Tâm Đạo (hướng lên gò Mộc Tinh hay Thổ Tinh, đuôi ba nhánh Poseidon Trident). Luận chi tiết Đường Hôn Nhân (nét chỉ bên hông ngón út): dự trắc độ tuổi lập gia đình, số lượng mối tình sâu sắc, mức độ hòa hợp phu thê. Phân tích Vòng Kim Tinh (Girdle of Venus) về sự nhạy cảm lãng mạn, gu thẩm mỹ và đời sống nghệ thuật.]

## 5. Luận Đường Định Mệnh, Đường Thái Dương, Sức Khỏe & Tài Vận Vận Hạn
[Dự đoán hành trình sự nghiệp qua Đường Định Mệnh (Saturn Line) - tự lực gầy dựng hay có quý nhân nâng đỡ. Phân tích Đường Thái Dương (Sun Line) mang lại danh tiếng, tiền tài đột phá và Đường Thủy Tinh / Sức Khỏe (Mercury Line) phản ánh chính xác tạng phủ nội tạng cùng khiếu kinh doanh thiên bẩm. Chỉ ra các dấu hiệu tài vận: Vân Thuyền Bát Nhã, Vân Kim Cương, Vân Điền Trạch hay Bàn Tay Chữ Nhất (Simian Line).]

## 6. Lời Khuyên Cải Mệnh Tu Tâm Dưỡng Phước
[Đúc kết ý nghĩa phước báu của đương sự, chỉ điểm các thói quen rèn luyện sức khỏe, dưỡng khí, tích đức hành thiện và thiền định để hóa giải vân cản hung rủi, biến tướng tay hung thành tướng tay phước báu tròn đầy trọn vẹn.]

Hãy dùng văn phong uy nghiêm, sâu sắc, vừa mang triết lý cổ phong Á Đông vừa khoa học lý tính hiện đại.`;

    let contentsInput: any = basePrompt;
    
    if (finalBase64) {
      const matches = finalBase64.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.*)$/);
      let mimeType = 'image/jpeg';
      let data = finalBase64;
      if (matches && matches.length === 3) {
        mimeType = matches[1];
        data = matches[2];
      }
      
      if (!mimeType || mimeType === 'application/octet-stream' || !mimeType.startsWith('image/')) {
        // Safe defaults for Gemini
        if (finalBase64.includes('image/heic') || finalBase64.includes('image/heif')) {
          mimeType = 'image/heic';
        } else if (finalBase64.includes('image/png')) {
          mimeType = 'image/png';
        } else if (finalBase64.includes('image/webp')) {
          mimeType = 'image/webp';
        } else {
          mimeType = 'image/jpeg';
        }
      }
      
      contentsInput = {
        parts: [
          { text: basePrompt },
          {
            inlineData: {
              mimeType,
              data
            }
          }
        ]
      };
    }
    
    console.log(`[analyze-palm-vercel] Starting multi-model fallback generation...`);
    
    let lastError: any = null;
    let fallbackResponse: any = null;
    const modelAttempts = getFallbackModels(model);

    for (const currentModel of modelAttempts) {
      try {
        console.log(`[analyze-palm-vercel] Attempting with model: ${currentModel}`);
        fallbackResponse = await ai.models.generateContent({
          model: currentModel,
          contents: contentsInput
        });
        lastError = null;
        break; // Success!
      } catch (err: any) {
        lastError = err;
        const lowerMsg = String(err.message || '').toLowerCase();
        console.log(`[analyze-palm-vercel Status] Candidate ${currentModel} returned an answer with issue:`, cleanErrorMessage(err.message));

        if (
          lowerMsg.includes("limit: 0") ||
          lowerMsg.includes("quota") ||
          lowerMsg.includes("429") ||
          lowerMsg.includes("demand") ||
          lowerMsg.includes("unavailable") ||
          lowerMsg.includes("overloaded") ||
          lowerMsg.includes("503") ||
          lowerMsg.includes("not found") ||
          lowerMsg.includes("not_found") ||
          lowerMsg.includes("404") ||
          lowerMsg.includes("not supported") ||
          err.status === 503 ||
          err.status === 429 ||
          err.status === 404
        ) {
           continue; // Try next model
        }
        throw err; // For auth/other errors, stop
      }
    }

    if (lastError) throw lastError;

    res.json({ result: ensureAiDisclaimer(fallbackResponse.text) });
  } catch (err: any) {
    console.error('[analyze-palm-vercel] Error:', err);
    const status = err?.status && Number.isInteger(err.status) ? err.status : 500;
    res.status(status).json({ error: cleanErrorMessage(err.message) || 'Lỗi hệ thống khi giải đoán chỉ tay.' });
  }
}
