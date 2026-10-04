export const RECOMMENDED_MODELS = [
  "gemini-3.8-flash",
  "gemini-3.5-flash",
  "gemini-2.5-flash",
  "gemini-3.1-pro-preview",
  "gemini-3.1-flash-lite",
  "gemini-flash-latest"
];

export const MODEL_LABELS: Record<string, string> = {
  "gemini-3.8-flash": "AI 3.8 Flash (Mặc định - Siêu thông minh, nhanh nhạy)",
  "gemini-3.5-flash": "AI 3.5 Flash (Siêu nhanh - Ổn định)",
  "gemini-2.5-flash": "AI 2.5 Flash (Tốc độ cao - Tiết kiệm)",
  "gemini-3.1-pro-preview": "AI 3.1 Pro (Chuyên sâu - Suy luận cao)",
  "gemini-3.1-flash-lite": "AI 3.1 Lite (Siêu tốc)",
  "gemini-flash-latest": "AI Flash (Ổn định)"
};

export const AI_DISCLAIMER = "Ứng dụng là công cụ kỹ thuật hỗ trợ tính toán với độ chính xác ở mức tương đối, nhằm giúp người dùng có thêm tư liệu chiêm nghiệm và tự định hướng cho bản thân, hoàn toàn không thay thế góc nhìn chuyên môn hay đạo đức của người luận giải. Nghiêm cấm mọi hành vi lợi dụng công cụ để tuyên truyền mê tín dị đoan, dọa nạt hoặc trục lợi bất chính. Nhà phát triển không chịu trách nhiệm đối với bất kỳ quyết định cá nhân, tài chính hoặc đời sống nào dựa trên các kết quả tự động do hệ thống cung cấp.";

export const AI_DISCLAIMER_HEADER = `*${AI_DISCLAIMER}*\n\n---\n\n`;

export const ensureAiDisclaimer = (text: string): string => {
  if (!text) return "";
  const trimmed = text.trim();
  if (
    trimmed.includes("Ứng dụng là công cụ kỹ thuật hỗ trợ tính toán") ||
    trimmed.includes("Nghiêm cấm mọi hành vi lợi dụng công cụ để tuyên truyền mê tín dị đoan")
  ) {
    return text;
  }
  return `${AI_DISCLAIMER_HEADER}${text}`;
};

export const getGeminiModel = () => {
  try {
    if (typeof localStorage === "undefined") return "gemini-3.8-flash";
    let stored = localStorage.getItem("user_gemini_model");
    if (stored) {
      if (stored === "gemini-1.5-pro" || stored === "gemini-2.0-pro" || stored === "gemini-pro") {
        stored = "gemini-3.1-pro-preview";
        try { localStorage.setItem("user_gemini_model", stored); } catch (_) {}
      } else if (stored === "gemini-1.5-flash" || stored === "gemini-2.0-flash" || stored === "gemini-flash") {
        stored = "gemini-3.8-flash";
        try { localStorage.setItem("user_gemini_model", stored); } catch (_) {}
      }
      if (RECOMMENDED_MODELS.includes(stored)) return stored;
    }
  } catch {
    // Silence error
  }
  return "gemini-3.8-flash";
};

export const GEMINI_MODEL = "gemini-3.8-flash";
export const PRO_MODEL = "gemini-3.1-pro-preview";

