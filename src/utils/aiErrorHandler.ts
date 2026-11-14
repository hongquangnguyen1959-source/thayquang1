export const handleAIError = (error: unknown, onRequireApiKey?: () => void): string => {
    // If it's already a string, check for common patterns
    let errorStr = "";
    if (typeof error === 'string') {
        errorStr = error;
    } else if (error instanceof Error) {
        try {
            const altError: Record<string, unknown> = {};
            for (const prop of Object.getOwnPropertyNames(error)) {
                altError[prop] = (error as any)[prop];
            }
            errorStr = JSON.stringify(altError);
        } catch {
            errorStr = String(error);
        }
    } else {
        try {
            errorStr = JSON.stringify(error);
        } catch {
            errorStr = String(error);
        }
    }
    
    const errObj = error as any;
    const message = errObj?.message || (typeof error === 'string' ? error : "");
    const status = String(errObj?.status || "").toLowerCase();
    const stack = String(errObj?.stack || "").toLowerCase();
    
    // Construct a comprehensive search string
    const rawErrorString = `${errorStr} ${message} ${status} ${stack}`.toLowerCase();

    // 1. QUOTA EXCEEDED (429) - Include explicit check for our custom error string
    if (
        rawErrorString.includes("429") || 
        rawErrorString.includes("quota") || 
        rawErrorString.includes("resource_exhausted") || 
        rawErrorString.includes("too many requests") ||
        rawErrorString.includes("ai_quota_exhausted") || 
        rawErrorString.includes("quota_exhausted") || 
        rawErrorString.includes("exhausted") ||
        status.includes("429") ||
        status.includes("resource_exhausted") ||
        message.toLowerCase().includes("quota") ||
        message.toLowerCase().includes("exhausted") ||
        message.toLowerCase().includes("ai_quota_exhausted") ||
        message.toLowerCase().includes("limit exceeded")
    ) {
        return "⚠️ MÁY CHỦ AI ĐANG TRONG LÚC CAO ĐIỂM\n\nHệ thống AI máy chủ đang nhận nhiều lượt yêu cầu cùng lúc. Vui lòng bấm thử lại sau vài giây hoặc chọn Model AI khác trong Cài Đặt.";
    }

    // 1.1 MODEL NOT FOUND (404)
    if (rawErrorString.includes("not found") || rawErrorString.includes("404") || rawErrorString.includes("not supported for generatecontent")) {
        if (rawErrorString.includes("model") || rawErrorString.includes("gemini")) {
            return "⚠️ MODEL KHÔNG TỒN TẠI HOẶC CHƯA ĐƯỢC HỖ TRỢ.\n\n" +
                   "Model AI hiện chọn không khả dụng với API Key này. Vui lòng vào Cài Đặt và chọn 'Gemini 2.5 Flash' hoặc 'Gemini 4 Flash'.";
        }
    }

    // Attempt to parse JSON if the error is a stringified JSON (common with SDK errors)
    let errMsg = message || errorStr;
    try {
        if (typeof errMsg === "string" && errMsg.includes('{')) {
            let currentMsg = errMsg;
            for (let i = 0; i < 3; i++) {
                const startIndex = currentMsg.indexOf('{');
                const endIndex = currentMsg.lastIndexOf('}');
                if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
                    const possibleJson = currentMsg.substring(startIndex, endIndex + 1);
                    const parsed = JSON.parse(possibleJson);
                    const actualError = parsed.error || (parsed.error && parsed.error[0]) || parsed;
                    
                    if (actualError.message) {
                        currentMsg = typeof actualError.message === 'string' ? actualError.message : JSON.stringify(actualError.message);
                    } else if (actualError.errorMessage) {
                        currentMsg = actualError.errorMessage;
                    } else if (actualError.reason) {
                        currentMsg = actualError.reason;
                    } else {
                        break;
                    }
                } else {
                    break;
                }
            }
            errMsg = currentMsg;
        }
    } catch {
        // Not valid JSON or failed to parse
    }

    const lowerErr = String(errMsg).toLowerCase();

    // 2. MISSING / INVALID AUTHENTICATION API KEY (401 / UNAUTHENTICATED)
    if (
        rawErrorString.includes("401") ||
        rawErrorString.includes("api_key_missing") || 
        rawErrorString.includes("missing api key") || 
        rawErrorString.includes("thiếu mã api key") || 
        rawErrorString.includes("api_key_invalid") ||
        rawErrorString.includes("invalid authentication credentials") ||
        rawErrorString.includes("expected oauth 2") ||
        rawErrorString.includes("access_token_type_unsupported") ||
        rawErrorString.includes("unauthenticated") ||
        rawErrorString.includes("unauthorized") ||
        rawErrorString.includes("login cookie") ||
        rawErrorString.includes("api key not valid") ||
        rawErrorString.includes("api key not found") ||
        lowerErr.includes("api_key_missing") || 
        lowerErr.includes("missing api key") || 
        lowerErr.includes("api_key_invalid") ||
        lowerErr.includes("invalid authentication credentials") ||
        lowerErr.includes("expected oauth 2") ||
        lowerErr.includes("access_token_type_unsupported") ||
        lowerErr.includes("unauthenticated") ||
        lowerErr.includes("unauthorized") ||
        lowerErr.includes("login cookie") ||
        lowerErr.includes("api key not valid") ||
        lowerErr.includes("api key not found")
    ) {
        if (onRequireApiKey) onRequireApiKey();
        return "⚠️ CHƯA CÓ HOẶC SAI API KEY AI.\n\nNếu bạn đang chạy trên Vercel, hãy vào Vercel Project Settings → Environment Variables thêm biến GEMINI_API_KEY (rồi Redeploy), hoặc nhập Gemini API Key cá nhân trực tiếp trong phần Cài Đặt của ứng dụng.";
    }

    // 3. INVALID API KEY / HEADER FORMAT
    if (lowerErr.includes("failed to execute 'append' on 'headers'") || lowerErr.includes("iso-8859-1") || lowerErr.includes("non iso-8859-1 code point")) {
        return "⚠️ LỖI KẾT NỐI AI.\n\nHệ thống gặp sự cố định dạng dữ liệu truyền tải. Vui lòng bấm thử lại.";
    }

    if (lowerErr.includes("api key not found") || lowerErr.includes("api_key_invalid") || lowerErr.includes("invalid api key") || lowerErr.includes("400")) {
        if (lowerErr.includes("api key") || lowerErr.includes("apikey")) {
          return "⚠️ LỖI KẾT NỐI AI.\n\nKhông thể kết nối với dịch vụ AI máy chủ. Vui lòng thử lại sau giây lát.";
        }
    }

    // 4. SAFETY FILTERS
    if (lowerErr.includes("safety") || lowerErr.includes("blocked") || lowerErr.includes("finish_reason_safety")) {
        return "⚠️ NỘI DUNG BỊ CHẶN.\n\nAI từ chối trả lời vì câu hỏi hoặc kết quả vi phạm chính sách an toàn (có thể chứa nội dung nhạy cảm). Vui lòng thử hỏi câu khác.";
    }

    // 5. UNAVAILABLE / HIGH DEMAND (503 / SERVICE OVERLOAD)
    if (
        rawErrorString.includes("unavailable") || 
        rawErrorString.includes("high demand") || 
        rawErrorString.includes("spikes in demand") || 
        rawErrorString.includes("503") ||
        lowerErr.includes("unavailable") ||
        lowerErr.includes("high demand") ||
        lowerErr.includes("spikes in demand") ||
        lowerErr.includes("503")
    ) {
        return "### ⚠️ HỆ THỐNG AI ĐANG XỬ LÝ LƯỢT YÊU CẦU CAO (503)\n\n" +
               "Hệ thống AI hiện đang tiếp nhận nhiều lượt luận giải cùng lúc. Ứng dụng đã tích hợp sẵn API tự động.\n\n" +
               "👉 **Bạn chỉ cần bấm nút 'Thử lại' hoặc 'Gửi lại' sau vài giây để tiếp tục nhận bản luận giải trọn vẹn!**";
    }

    if (
        rawErrorString.includes("504") ||
        rawErrorString.includes("timeout") ||
        rawErrorString.includes("timed out") ||
        rawErrorString.includes("function_invocation_timeout")
    ) {
        return "⚠️ MÁY CHỦ PHẢN HỒI QUÁ LÂU (TIMEOUT).\n\nBài luận quá dài vượt ngưỡng thời gian chờ của máy chủ Vercel. Vui lòng bấm 'Luận giải tiếp phần còn thiếu' hoặc chia nhỏ câu hỏi để nhận kết quả nhanh hơn.";
    }

    // 5.1 NETWORK / SERVER ERROR
    if (
        rawErrorString.includes("network error") ||
        rawErrorString.includes("failed to fetch") ||
        rawErrorString.includes("network") ||
        rawErrorString.includes("connection closed") ||
        rawErrorString.includes("lỗi kết nối") ||
        rawErrorString.includes("econnrefused") ||
        rawErrorString.includes("etimedout") ||
        lowerErr.includes("fetch") || 
        lowerErr.includes("network") || 
        lowerErr.includes("server error") || 
        lowerErr.includes("500") || 
        lowerErr.includes("overloaded")
    ) {
        return "⚠️ LỖI KẾT NỐI MÁY CHỦ AI.\n\nKhông thể hoàn tất kết nối tới máy chủ AI hoặc đường truyền mạng bị gián đoạn. Vui lòng kiểm tra lại kết nối Internet và bấm gửi lại yêu cầu để tiếp tục.";
    }

    // 7. INCOMPLETE JSON
    if (lowerErr.includes("incomplete json segment") || lowerErr.includes("unexpected end of json") || lowerErr.includes("json parse error")) {
        return "⚠️ LỖI TRẢ LỜI TỪ AI (Gián đoạn kết nối).\n\nAI đang trả lời sự cố Mạng/Dữ liệu khiến bản phân tích bị cắt ngang. Vui lòng bấm hỏi lại để AI có thể phân tích trọn vẹn hơn.";
    }

    // DEFAULT
    return `⚠️ LỖI HỆ THỐNG AI: ${errMsg || "Đã có lỗi không xác định xảy ra khi gọi AI."}`;
};

