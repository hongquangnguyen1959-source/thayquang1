import { GoogleGenAI } from '@google/genai';

const disabledModels = new Set<string>();

function normalizeModelName(rawModel: string): string {
  let clean = String(rawModel || '').trim();
  if (clean.startsWith('models/')) {
    clean = clean.substring(7);
  }
  const lower = clean.toLowerCase();
  if (
    lower === 'gemini-1.5-pro' ||
    lower === 'gemini-2.0-pro' ||
    lower === 'gemini-pro' ||
    lower === 'gemini-3-pro' ||
    lower === 'gemini-3.1-pro' ||
    lower === 'gemini-3.1-pro-preview' ||
    lower === 'gemini-4-argon' ||
    lower === 'gemini-4-carbon'
  ) {
    return 'gemini-2.5-pro';
  }
  if (
    lower === 'gemini-1.5-flash' ||
    lower === 'gemini-2.0-flash' ||
    lower === 'gemini-flash' ||
    lower === 'gemini' ||
    lower === 'gemini-3.5-flash' ||
    lower === 'gemini-3.8-flash' ||
    lower === 'gemini-4-hydrogen'
  ) {
    return 'gemini-2.5-flash';
  }
  if (lower === 'gemini-lite' || lower === 'flash-lite' || lower === 'gemini-3-flash-lite') {
    return 'gemini-3.1-flash-lite';
  }
  if (!clean) {
    return 'gemini-2.5-flash';
  }
  return clean;
}

function getFallbackModels(requestedModel: string): string[] {
  const cleanRequested = normalizeModelName(requestedModel);

  const rawModels: string[] = [];
  if (cleanRequested) {
    rawModels.push(cleanRequested);
  }

  const isProType = cleanRequested.toLowerCase().includes('pro');

  const subList = isProType
    ? ['gemini-2.5-pro', 'gemini-2.5-flash', 'gemini-flash-latest', 'gemini-3.1-flash-lite']
    : ['gemini-2.5-flash', 'gemini-flash-latest', 'gemini-3.1-flash-lite', 'gemini-2.5-pro'];

  for (const m of subList) {
    if (!rawModels.includes(m)) {
      rawModels.push(m);
    }
  }

  const filtered = rawModels.filter(m => !disabledModels.has(m));
  return filtered.length > 0 ? filtered : ['gemini-2.5-flash', 'gemini-flash-latest'];
}

function cleanErrorMessage(rawMsg: string): string {
  if (!rawMsg || typeof rawMsg !== 'string') return String(rawMsg);
  let current = rawMsg.trim();
  
  for (let i = 0; i < 3; i++) {
    if (current.includes('{')) {
      const start = current.indexOf('{');
      const end = current.lastIndexOf('}');
      if (start !== -1 && end !== -1 && end > start) {
        try {
          const jsonStr = current.substring(start, end + 1);
          const parsed = JSON.parse(jsonStr);
          
          let actualError = parsed.error || parsed;
          if (Array.isArray(actualError)) actualError = actualError[0];
          
          if (actualError && typeof actualError === 'object') {
            if (actualError.message) {
              current = typeof actualError.message === 'string' ? actualError.message : JSON.stringify(actualError.message);
            } else if (actualError.errorMessage) {
              current = actualError.errorMessage;
            } else if (actualError.reason) {
              current = actualError.reason;
            } else {
              current = JSON.stringify(actualError);
            }
          } else {
            current = String(actualError);
          }
        } catch (_) {
          break;
        }
      } else {
        break;
      }
    } else {
      break;
    }
  }

  if (current.includes("Quota exceeded for metric")) {
    const lines = current.split('\n');
    const briefLines = lines.filter(l => l.toLowerCase().includes("quota exceeded") || l.toLowerCase().includes("please retry"));
    if (briefLines.length > 0) {
      current = briefLines.join(" | ").replace(/\s+/g, " ");
    }
  }

  if (current.length > 250) {
    current = current.substring(0, 250) + "...";
  }
  return current;
}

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

function isAuthError(err: any): boolean {
  if (!err) return false;
  const msg = String(err.message || '').toLowerCase();
  const status = Number(err.status || err.statusCode || 0);
  return (
    status === 401 ||
    msg.includes('invalid authentication credentials') ||
    msg.includes('expected oauth 2') ||
    msg.includes('access_token_type_unsupported') ||
    msg.includes('unauthenticated') ||
    msg.includes('api key not valid') ||
    msg.includes('api_key_invalid') ||
    msg.includes('api_key_missing') ||
    msg.includes('unauthorized')
  );
}

export const maxDuration = 60;

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  console.log(`[Vercel Serverless AI Generate] Request started`);
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const { apiKey, model, contents, config } = body;
    const cleanApiKey = resolveApiKey(apiKey);
    if (!cleanApiKey) {
      return res.status(401).json({ error: 'API_KEY_MISSING' });
    }

    const ai = new GoogleGenAI({ 
      apiKey: cleanApiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    
    let response: any = null;
    let lastAttemptError: any = null;
    const modelAttempts = getFallbackModels(model);

    const defaultSafetySettings = [
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_CIVIC_INTEGRITY', threshold: 'BLOCK_NONE' },
    ];

    for (const currentModel of modelAttempts) {
      try {
        console.log(`[Vercel Serverless AI Generate] Trying model: ${currentModel}`);
        const genConfig: any = {
          safetySettings: defaultSafetySettings,
          ...config,
          maxOutputTokens: config?.maxOutputTokens || 32768
        };
        try {
          response = await ai.models.generateContent({
            model: currentModel,
            contents,
            config: genConfig
          });
        } catch (cfgErr: any) {
          const lowerCfgErr = String(cfgErr?.message || '').toLowerCase();
          if (
            lowerCfgErr.includes('thinking') ||
            lowerCfgErr.includes('maxoutputtokens') ||
            lowerCfgErr.includes('invalid argument')
          ) {
            if (lowerCfgErr.includes('thinking') && genConfig.thinkingConfig) {
              delete genConfig.thinkingConfig;
            } else if (lowerCfgErr.includes('maxoutputtokens')) {
              delete genConfig.maxOutputTokens;
            } else {
              delete genConfig.thinkingConfig;
              delete genConfig.maxOutputTokens;
            }
            response = await ai.models.generateContent({
              model: currentModel,
              contents,
              config: genConfig
            });
          } else {
            throw cfgErr;
          }
        }
        lastAttemptError = null;
        break; // Success!
      } catch (error: any) {
        lastAttemptError = error;
        let errorMessage = error.message;
        const lowerMsg = String(errorMessage).toLowerCase();
        
        console.log(`[Vercel Serverless AI Generate Status] Candidate ${currentModel} returned an answer with issue:`, cleanErrorMessage(errorMessage));

        if (isAuthError(error)) {
          break;
        }

        const isQuota = lowerMsg.includes("quota") || lowerMsg.includes("429") || lowerMsg.includes("too many requests") || lowerMsg.includes("exhausted") || lowerMsg.includes("limit exceeded") || lowerMsg.includes("limit: 0") || lowerMsg.includes("limit:0");
        const isHighDemand = lowerMsg.includes("high demand") || 
                             lowerMsg.includes("unavailable") || 
                             lowerMsg.includes("503") || 
                             lowerMsg.includes("service_unavailable") || 
                             lowerMsg.includes("overloaded") || 
                             lowerMsg.includes("try again later") ||
                             error?.status === 503 ||
                             error?.statusCode === 503;

        if (isQuota || isHighDemand || lowerMsg.includes("not found") || lowerMsg.includes("not_found")) {
          disabledModels.add(currentModel);
          console.warn(`[Vercel Serverless AI Generate] Model ${currentModel} disabled temporarily (quota/503/404). Trying next fallback...`);
        }

        const isRetryable = !isAuthError(error) && (
          isQuota || 
          isHighDemand ||
          lowerMsg.includes("not found") || 
          lowerMsg.includes("not_found") || 
          lowerMsg.includes("not supported for generatecontent") || 
          lowerMsg.includes("is not supported for this model")
        );
        
        if (isRetryable && currentModel !== modelAttempts[modelAttempts.length - 1]) {
          console.warn(`[Vercel Serverless AI Generate] Model ${currentModel} hit error/quota, trying next fallback...`);
          continue;
        } else {
          throw error;
        }
      }
    }

    if (lastAttemptError) {
      throw lastAttemptError;
    }

    res.status(200).json({ text: response.text });
    console.log(`[Vercel Serverless AI Generate] Completed successfully`);
  } catch (error: any) {
    let errorMessage = error.message;
    let statusCode = 500;

    if (isAuthError(error)) {
      statusCode = 401;
      errorMessage = "API_KEY_MISSING";
    } else {
      if (error.status && Number.isInteger(error.status)) statusCode = error.status;
      else if (error.statusCode && Number.isInteger(error.statusCode)) statusCode = error.statusCode;

      try {
        let currentMessage = errorMessage;
        for (let i = 0; i < 3; i++) {
          if (typeof currentMessage === 'string' && currentMessage.includes('{')) {
            const startIndex = currentMessage.indexOf('{');
            const endIndex = currentMessage.lastIndexOf('}');
            if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
              try {
                const possibleJson = currentMessage.substring(startIndex, endIndex + 1);
                const parsed = JSON.parse(possibleJson);
                
                let actualError = parsed.error || (parsed.error && parsed.error[0]) || parsed;
                if (Array.isArray(actualError)) actualError = actualError[0];

                if (actualError.message) {
                  currentMessage = typeof actualError.message === 'string' ? actualError.message : JSON.stringify(actualError.message);
                } else if (actualError.errorMessage) {
                   currentMessage = actualError.errorMessage;
                } else if (actualError.reason) {
                  currentMessage = actualError.reason;
                } else if (typeof actualError === 'string') {
                   currentMessage = actualError;
                } else {
                  break;
                }
                
                if (actualError.code && (statusCode === 500 || statusCode === 0)) {
                  const possibleStatus = parseInt(actualError.code);
                  if (!isNaN(possibleStatus) && possibleStatus >= 400 && possibleStatus < 600) statusCode = possibleStatus;
                }
                errorMessage = currentMessage;
              } catch (e) {
                break;
              }
            } else {
              break;
            }
          } else {
            break;
          }
        }
      } catch (e) {}

      const lowerMsg = String(errorMessage).toLowerCase();
      const isQuota = lowerMsg.includes("quota") || lowerMsg.includes("429") || lowerMsg.includes("too many requests") || lowerMsg.includes("exhausted");
      
      if (isQuota) {
        statusCode = 429;
      }

      if (isAuthError(error) || lowerMsg.includes("unauthenticated") || lowerMsg.includes("invalid authentication")) {
        statusCode = 401;
        errorMessage = "API_KEY_MISSING";
      }
    }

    if (statusCode < 100 || statusCode > 599) {
      statusCode = 500;
    }

    if (statusCode !== 401 && statusCode !== 429) {
      console.error(`[Vercel Serverless AI Generate] Error (${statusCode}):`, error);
    } else {
      console.warn(`[Vercel Serverless AI Generate] Warning (${statusCode}):`, errorMessage);
    }

    res.status(statusCode).json({ error: errorMessage });
  }
}
