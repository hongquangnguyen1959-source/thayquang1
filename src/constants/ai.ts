export const RECOMMENDED_MODELS = [
  "gemini-4-hydrogen",
  "gemini-2.5-flash",
  "gemini-3.1-flash-lite",
  "gemini-flash-latest",
  "gemini-4-argon",
  "gemini-2.5-pro"
];

export const MODEL_LABELS: Record<string, string> = {
  "gemini-4-hydrogen": "Gemini 4 Flash (Mặc định - Nhanh, thông minh)",
  "gemini-2.5-flash": "Gemini 2.5 Flash (Ổn định trên Vercel & API cá nhân)",
  "gemini-3.1-flash-lite": "Gemini 3.1 Lite (Siêu tốc)",
  "gemini-flash-latest": "Gemini Flash Latest (Ổn định)",
  "gemini-4-argon": "Gemini 4 Pro (Chuyên sâu - Suy luận cao)",
  "gemini-2.5-pro": "Gemini 2.5 Pro (Chuyên sâu - Tương thích API cá nhân)"
};

export const AI_DISCLAIMER = "";

export const AI_DISCLAIMER_HEADER = "";

export const stripAiDisclaimer = (text: string): string => {
  if (!text) return "";
  let res = text
    // 1. Remove disclaimer if enclosed in HTML tags or Markdown tags with optional divider
    .replace(/(?:<div[^>]*>\s*)?(?:<(?:p|em|i|small|span)[^>]*>\s*|\*|_|>|\s)*Ứng dụng là công cụ kỹ thuật hỗ trợ tính toán[\s\S]*?do hệ thống cung cấp\.?(?:\s*<\/(?:p|em|i|small|span)>|\*|_|\s)*(?:<hr\s*\/?>|[-_—*]{3,})?/gi, (match) => {
      if (match.trim().startsWith("<div")) {
        const divTag = match.match(/<div[^>]*>/i);
        return divTag ? divTag[0] + "\n" : "";
      }
      return "";
    })
    // 2. Also remove any lingering plain text disclaimer segments
    .replace(/Ứng dụng là công cụ kỹ thuật hỗ trợ tính toán[\s\S]*?do hệ thống cung cấp\.?/gi, "")
    // 3. Remove leftover empty divider lines at the very top of content
    .replace(/^(?:\s*(?:<hr\s*\/?>|[-_—*]{3,})\s*)+/g, "")
    .trimStart();
  return res;
};

export const ensureAiDisclaimer = (text: string): string => {
  return stripAiDisclaimer(text);
};

export const getGeminiModel = () => {
  try {
    if (typeof localStorage === "undefined") return "gemini-4-hydrogen";
    let stored = localStorage.getItem("user_gemini_model");
    if (stored) {
      if (stored === "gemini-1.5-pro" || stored === "gemini-2.0-pro" || stored === "gemini-pro" || stored === "gemini-3.1-pro-preview") {
        stored = "gemini-4-argon";
        try { localStorage.setItem("user_gemini_model", stored); } catch (_) {}
      } else if (stored === "gemini-1.5-flash" || stored === "gemini-2.0-flash" || stored === "gemini-flash" || stored === "gemini-3.8-flash" || stored === "gemini-3.5-flash") {
        stored = "gemini-4-hydrogen";
        try { localStorage.setItem("user_gemini_model", stored); } catch (_) {}
      }
      if (RECOMMENDED_MODELS.includes(stored)) return stored;
    }
  } catch {
    // Silence error
  }
  return "gemini-4-hydrogen";
};

export const GEMINI_MODEL = "gemini-4-hydrogen";
export const PRO_MODEL = "gemini-4-argon";

