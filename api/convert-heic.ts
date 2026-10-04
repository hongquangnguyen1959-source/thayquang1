// @ts-ignore
import convert from 'heic-convert';
import sharp from 'sharp';
// @ts-ignore
import libheif from 'libheif-js/wasm-bundle.js';

// Setup asynchronous monkeypatching of libheif to disable security limits
(async () => {
  try {
    await libheif.ready;
    if (typeof libheif.heif_context_alloc === 'function') {
      const originalAlloc = libheif.heif_context_alloc;
      libheif.heif_context_alloc = function() {
        const context = originalAlloc.apply(this, arguments);
        if (context && context.$$ && typeof context.$$.ptr === 'number') {
          try {
            // Disables security limits (e.g. max memory, size, etc.) on decodes to prevent out of memory constraints for huge photos
            libheif._heif_context_set_security_limits(context.$$.ptr, 0, 1);
            console.log('[HEIC-MONKEYPATCH] Successfully bypassed security limits on allocated HEIF context.');
          } catch (e) {
            console.error('[HEIC-MONKEYPATCH] Error setting context security limits:', e);
          }
        }
        return context;
      };
      console.log('[HEIC-MONKEYPATCH] Setup completed successfully.');
    }
  } catch (err) {
    console.error('[HEIC-MONKEYPATCH] Failed to setup libheif-js monkeypatch:', err);
  }
})();

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
};

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { imageBase64 } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ error: 'Hình ảnh trống.' });
    }

    const matches = imageBase64.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.*)$/);
    let originalBase64 = imageBase64;
    if (matches && matches.length === 3) {
      originalBase64 = matches[2];
    }

    const inputBuffer = Buffer.from(originalBase64, 'base64');
    
    let outputBuffer: Buffer;
    try {
      console.log('[convert-heic-vercel] Starting server-side HEIC to JPEG conversion using sharp...');
      outputBuffer = await sharp(inputBuffer)
        .resize({
          width: 1200,
          height: 1200,
          fit: 'inside',
          withoutEnlargement: true
        })
        .jpeg({ quality: 85 })
        .toBuffer();
      console.log('[convert-heic-vercel] Sharp HEIC to JPEG conversion complete!');
    } catch (sharpErr: any) {
      console.warn('[convert-heic-vercel] Sharp processing failed, falling back to heic-convert:', sharpErr);
      
      let heicConvertFn: any = convert;
      if (heicConvertFn && typeof heicConvertFn.default === 'function') {
        heicConvertFn = heicConvertFn.default;
      }

      console.log('[convert-heic-vercel] Starting fallback server-side HEIC to JPEG conversion...');
      outputBuffer = await heicConvertFn({
        buffer: inputBuffer,
        format: 'JPEG',
        quality: 0.8
      });
      console.log('[convert-heic-vercel] Fallback conversion complete!');
    }

    const outputBase64 = `data:image/jpeg;base64,${outputBuffer.toString('base64')}`;
    res.json({ imageBase64: outputBase64 });
  } catch (err: any) {
    console.error('Unexpected error in /api/convert-heic:', err);
    res.status(500).json({ error: 'Không thể xử lý hình ảnh HEIC trên hệ thống: ' + err.message });
  }
}
