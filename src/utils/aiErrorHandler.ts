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
        if (onRequireApiKey) {
            try { onRequireApiKey(); } catch (e) {}
        }
        return "### ⚠️ HẾT LƯỢT SỬ DỤNG AI PHÂN TÍCH (AI_QUOTA_EXHAUSTED/429)\n\n" +
               "Hệ thống đã đạt giới hạn lượt sử dụng khóa API (AI API Key) miễn phí mặc định từ máy chủ Google trong thời điểm này. " +
               "Để bảo đảm trải nghiệm không bị gián đoạn và tiếp tục luận đoán lá số hoặc quẻ dịch mượt mà, **bạn hoàn toàn có thể tự thêm khóa API cá nhân của riêng mình (Miễn phí 100%)** chỉ với vài bước đơn giản:\n\n" +
               "1. **Tạo API Key miễn phí**: Nhấp vào liên kết [Google AI Studio (aistudio.google.com/app/apikey)](https://aistudio.google.com/app/apikey) để tạo khóa API cá nhân của bạn.\n" +
               "2. **Sao chép mã**: Tạo xong, hãy nhấn nút copy dải kí tự API Key (dạng `AIzaSy...`).\n" +
               "3. **Lưu vào ứng dụng**: Nhấn vào biểu tượng **Cài Đặt** ⚙️ (màu hổ phách ở thanh trên cùng hoặc góc ứng dụng), dán khóa API vừa copy vào ô **\"AI API Key của bạn\"** rồi bấm **Lưu Cài Đặt**.\n" +
               "4. **Luận giải lại**: Sau khi lưu, bạn có thể bấm gửi yêu cầu hoặc luận giải lại ngay lập tức mà không lo bị hết lượt!\n\n" +
               "*Lưu ý: Khóa API cá nhân của bạn được lưu bảo mật 100% trong trình duyệt (localStorage) và không bao giờ gửi ra ngoài ngoại trừ truyền thẳng đến máy chủ AI của Google để xử lý yêu cầu của riêng bạn.*";
    }

    // 1.1 MODEL NOT FOUND (404)
    if (rawErrorString.includes("not found") || rawErrorString.includes("404") || rawErrorString.includes("not supported for generatecontent")) {
        if (rawErrorString.includes("model") || rawErrorString.includes("gemini")) {
            return "⚠️ MODEL KHÔNG TỒN TẠI HOẶC BỊ ĐỔI TÊN.\n\n" +
                   "Model AI (ví dụ: AI-2.0-flash) đã cũ hoặc không còn tồn tại trên server. " +
                   "Hệ thống khuyên bạn nên vào phần Cài Đặt và chọn 'AI 3.5 Flash' để tiếp tục.";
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
        if (onRequireApiKey) {
            try { onRequireApiKey(); } catch (e) {}
        }
        return "⚠️ BẠN CHƯA CÀI ĐẶT HOẶC MÃ API KEY KHÔNG HỢP LỆ.\n\nỨng dụng yêu cầu sử dụng khóa AI API Key để trải nghiệm tính năng luận giải thông minh (Hoàn toàn MIỄN PHÍ):\n\n1. Nhấp vào liên kết [Google AI Studio (aistudio.google.com/app/apikey)](https://aistudio.google.com/app/apikey) để tạo khóa API cá nhân của bạn.\n2. Sao chép mã API Key vừa tạo (có định dạng `AIzaSy...`).\n3. Nhấn vào biểu tượng **Cài Đặt** ⚙️ ở góc trên ứng dụng, dán khóa vào ô **\"AI API Key của bạn\"** và bấm **Lưu Cài Đặt**.\n4. Thực hiện bấm luận giải lại!";
    }

    // 3. INVALID API KEY / HEADER FORMAT
    if (lowerErr.includes("failed to execute 'append' on 'headers'") || lowerErr.includes("iso-8859-1") || lowerErr.includes("non iso-8859-1 code point")) {
        return "⚠️ MÃ API KEY CHỨA KÝ TỰ KHÔNG HỢP LỆ.\n\nMã API Key bạn nhập vào có chứa khoảng trắng, dấu tiếng Việt hoặc ký tự thừa. Vui lòng kiểm tra lại phần Cài Đặt và chắc chắn rằng bạn đã copy chính xác dải mã API Key (không bị dính chữ hay dấu cách).";
    }

    if (lowerErr.includes("api key not found") || lowerErr.includes("api_key_invalid") || lowerErr.includes("invalid api key") || lowerErr.includes("400")) {
        if (lowerErr.includes("api key") || lowerErr.includes("apikey")) {
          return "⚠️ MÃ API KEY KHÔNG HỢP LỆ.\n\nMã API Key bạn cung cấp không đúng hoặc đã bị vô hiệu hóa. Vui lòng kiểm tra lại trong phần Cài Đặt.";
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
        return "### ⚠️ MÁY CHỦ AI ĐANG QUÁ TẢI TẠM THỜI (HIGH DEMAND / 503)\n\n" +
               "Mô hình AI hiện đang nhận được số lượng yêu cầu cực kỳ lớn từ nhiều người dùng cùng lúc, khiến hệ thống máy chủ Google bị quá tải tạm thời (503 Service Unavailable).\n\n" +
               "**Cách khắc phục ngay lập tức để tiếp tục luận giải mượt mà:**\n\n" +
               "Bạn có thể dễ dàng thiết lập **khóa API cá nhân riêng của mình (hoàn toàn MIỄN PHÍ)** để có tài nguyên độc lập, không lo bị nghẽn hay quá tải bởi người dùng khác:\n\n" +
               "1. **Nhận khóa miễn phí**: Truy cập đường link [Google AI Studio (aistudio.google.com/app/apikey)](https://aistudio.google.com/app/apikey) để tạo một khóa API miễn phí chỉ trong vài giây.\n" +
               "2. **Sao chép mã**: Bấm Copy dải khóa API vừa tạo (có dạng `AIzaSy...`).\n" +
               "3. **Lưu vào ứng dụng**: Click vào biểu tượng **Cài Đặt** ⚙️ (nút màu vàng hổ phách ở thanh công cụ phía trên), dán mã vừa copy vào ô **\"AI API Key của bạn\"** rồi bấm **Lưu Cài Đặt**.\n" +
               "4. **Thực hiện lại**: Bấm yêu cầu luận giải lại. Khóa API cá nhân sẽ hoạt động độc lập và ngay lập tức đem lại phản hồi siêu tốc cho bạn!";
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

