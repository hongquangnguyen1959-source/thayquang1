import { GEMINI_MODEL } from "../constants/ai";
import { getApiUrl } from "../utils/apiConfig";

const MAX_RETRIES = 6;
const INITIAL_BACKOFF = 3000;

async function callWithRetry<T>(fn: () => Promise<T>, retries = 0, maxRetries = MAX_RETRIES): Promise<T> {
	try {
		return await fn();
	} catch (err: unknown) {
		const error = err as any;
		const message = String(error.message || "").toLowerCase();
		const status = String(error.status || "");
		
		const isQuotaError = 
			message.includes("429") || 
			message.includes("resource_exhausted") ||
			message.includes("limit exceeded") ||
			message.includes("resource has been exhausted") ||
			message.includes("quota") ||
			message.includes("exhausted") ||
			status.includes("429");
			
		const isHighDemandError = 
			message.includes("high demand") ||
			message.includes("overloaded") ||
			message.includes("unavailable") ||
			message.includes("try again later") ||
			message.includes("503") ||
			status.includes("503");
			
		const isNetworkError = 
			message.includes("failed to fetch") ||
			message.includes("network error") ||
			message.includes("connection closed") ||
			message.includes("aborted");

		const isAuthErr = 
			status === "401" ||
			message.includes("api_key_missing") ||
			message.includes("unauthenticated") ||
			message.includes("access_token_type_unsupported") ||
			message.includes("invalid authentication credentials") ||
			message.includes("expected oauth 2 access token");

		if (isAuthErr) {
			throw err;
		}

		if (isQuotaError || isHighDemandError || isNetworkError) {
			if (retries < maxRetries) {
				const isThrottle = isQuotaError || isHighDemandError;
				const delay = isThrottle 
					? Math.min(INITIAL_BACKOFF * Math.pow(2, retries) + (Math.random() * 1000), 60000)
					: 3000; // Network errors retry faster
				console.warn(`[AI Service] ${isQuotaError ? 'Quota exceeded' : isHighDemandError ? 'High demand / Overloaded (503)' : 'Network error'}. Retrying in ${Math.round(delay)}ms (attempt ${retries + 1}/${maxRetries})...`);
				await new Promise(resolve => setTimeout(resolve, delay));
				return callWithRetry(fn, retries + 1, maxRetries);
			}
			const finalError: any = new Error(
				isQuotaError 
					? "AI_QUOTA_EXHAUSTED" 
					: isHighDemandError 
						? "Hệ thống AI đang quá tải do lượt yêu cầu cao. Vui lòng thử lại sau giây lát." 
						: "Hệ thống AI đang quá tải hoặc lỗi kết nối. Vui lòng thử lại sau."
			);
			finalError.status = isQuotaError ? 429 : 503;
			throw finalError;
		}
		
		throw err;
	}
}

let cachedAI: any = null;
let cachedKey = "";

export const getAI = (): any => {
	let apiKey = "";
	
	try {
		apiKey = (typeof localStorage !== "undefined" ? localStorage.getItem("user_gemini_key") : "") || "";
	} catch (e) {}

	apiKey = (apiKey || "").trim().replace(/[^\x20-\x7E]/g, '');

	if (cachedAI && cachedKey === apiKey) {
		return cachedAI;
	}

	const hasCustomKey = apiKey && apiKey.trim().length > 0;
	const activeMaxRetries = hasCustomKey ? 6 : 5;

	const ai = {
		models: {
			generateContent: async (params: any) => {
				return callWithRetry(async () => {
					const response = await fetch(getApiUrl('/api/ai/generate'), {
						method: 'POST',
						headers: { 'Content-Type': 'application/json' },
						body: JSON.stringify({
							apiKey,
							model: params.model,
							contents: params.contents,
							config: params.config
						})
					});

					if (!response.ok) {
						let errInfo: any = {};
						try {
							errInfo = await response.json();
						} catch (e) {}
						
						let errMsg = errInfo.error || `HTTP error! status: ${response.status}`;
						if (
							response.status === 401 ||
							(typeof errMsg === 'string' && (
								errMsg.includes('API key not valid') ||
								errMsg.includes('API Key not found') ||
								errMsg.includes('API_KEY_INVALID') ||
								errMsg.includes('API_KEY_MISSING') ||
								errMsg.includes('invalid authentication credentials') ||
								errMsg.includes('Expected OAuth 2 access token') ||
								errMsg.includes('UNAUTHENTICATED') ||
								errMsg.includes('login cookie')
							))
						) {
							errMsg = "API_KEY_MISSING";
						}
						
						const error: any = new Error(errMsg);
						error.status = response.status;
						throw error;
					}

					const data = await response.json();
					return { text: data.text };
				}, 0, activeMaxRetries);
			},
			generateContentStream: async (params: any) => {
				return callWithRetry(async () => {
					const controller = new AbortController();
					const connectTimeout = setTimeout(() => controller.abort(), 120000);

					let response: Response;
					try {
						response = await fetch(getApiUrl('/api/ai/stream'), {
							method: 'POST',
							headers: { 'Content-Type': 'application/json' },
							signal: controller.signal,
							body: JSON.stringify({
								apiKey,
								model: params.model,
								contents: params.contents,
								config: params.config
							})
						});
					} finally {
						clearTimeout(connectTimeout);
					}

					if (!response.ok) {
						let errInfo: any = {};
						try {
							errInfo = await response.json();
						} catch(e) {}
						
						let errMsg = errInfo.error || `HTTP error! status: ${response.status}`;
						if (
							response.status === 401 ||
							(typeof errMsg === 'string' && (
								errMsg.includes('API key not valid') ||
								errMsg.includes('API Key not found') ||
								errMsg.includes('API_KEY_INVALID') ||
								errMsg.includes('API_KEY_MISSING') ||
								errMsg.includes('invalid authentication credentials') ||
								errMsg.includes('Expected OAuth 2 access token') ||
								errMsg.includes('UNAUTHENTICATED') ||
								errMsg.includes('login cookie')
							))
						) {
							errMsg = "API_KEY_MISSING";
						}
						
						const error: any = new Error(errMsg);
						error.status = response.status;
						throw error;
					}

					if (!response.body) throw new Error("No response body");

					const reader = response.body.getReader();
					const decoder = new TextDecoder("utf-8");
					let buffer = "";

					async function* streamGenerator() {
						let hasYieldedAnyText = false;
						try {
							while (true) {
								const readPromise = reader.read();
								const timeoutPromise = new Promise<ReadableStreamReadResult<Uint8Array>>((_, reject) => {
									const timer = setTimeout(() => {
										reject(new Error("Kết nối tới AI bị quá hạn (timeout). Vui lòng thử lại."));
									}, 90000);
									readPromise.finally(() => clearTimeout(timer));
								});

								const { done, value } = await Promise.race([readPromise, timeoutPromise]);
								if (done) {
									buffer += decoder.decode();
								} else {
									buffer += decoder.decode(value, { stream: true });
								}
								
								const lines = done ? buffer.split('\n') : buffer.split('\n');
								buffer = done ? "" : (lines.pop() || "");
								
								for (const line of lines) {
									if (line.startsWith('data: ')) {
										const data = line.slice(6).trim();
										if (data === '[DONE]') {
											return;
										}
										if (data) {
											let parsed: any = null;
											try {
												parsed = JSON.parse(data);
											} catch (e) {
												// ignore chunk parse error
											}
											if (parsed) {
												if (parsed.error) {
													let streamErrMsg = parsed.error;
													const lowerStreamErr = String(streamErrMsg).toLowerCase();
													if (
														lowerStreamErr.includes('api key not valid') ||
														lowerStreamErr.includes('api key not found') ||
														lowerStreamErr.includes('api_key_invalid') ||
														lowerStreamErr.includes('api_key_missing') ||
														lowerStreamErr.includes('invalid authentication credentials') ||
														lowerStreamErr.includes('expected oauth 2') ||
														lowerStreamErr.includes('access_token_type_unsupported') ||
														lowerStreamErr.includes('unauthenticated') ||
														lowerStreamErr.includes('unauthorized') ||
														parsed.status === 401
													) {
														streamErrMsg = "API_KEY_MISSING";
													}
													const err: any = new Error(streamErrMsg);
													err.status = (parsed.status === 401 || streamErrMsg === "API_KEY_MISSING") ? 401 : (parsed.status || 500);
													throw err;
												}
												if (parsed.text) {
													hasYieldedAnyText = true;
												}
												yield parsed;
											}
										}
									}
								}
								if (done) break;
							}
							if (!hasYieldedAnyText) {
								throw new Error("Không nhận được nội dung luận đoán từ AI. Vui lòng bấm thử lại.");
							}
						} finally {
							try {
								reader.cancel();
							} catch (_) {}
						}
					}
					
					return streamGenerator();
				}, 0, activeMaxRetries);
			}
		}
	};

	cachedAI = ai;
	cachedKey = apiKey;
	return ai;
};


