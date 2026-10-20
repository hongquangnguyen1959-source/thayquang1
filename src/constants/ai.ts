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

export const AI_DISCLAIMER = "";

export const AI_DISCLAIMER_HEADER = "";

export const stripAiDisclaimer = (text: string): string => {
  if (!text) return "";
  return text
    .replace(/^\s*(\*|_)?Ứng dụng là công cụ kỹ thuật hỗ trợ tính toán[\s\S]*?do hệ thống cung cấp\.(\*|_)?\s*(-{3,}\s*)?/gi, "")
    .trimStart();
};

export const ensureAiDisclaimer = (text: string): string => {
  return stripAiDisclaimer(text);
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

