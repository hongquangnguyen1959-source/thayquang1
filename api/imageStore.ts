// Shared memory store for temporary image caching.
// Note: On stateless serverless platforms like Vercel, this is preserved in hot containers only.
// For robust fallback, the client app passes the raw base64 data to analytical endpoints directly.
export const loadedImagesMap = new Map<string, string>();
