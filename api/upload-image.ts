import { loadedImagesMap } from './imageStore.js';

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
      return res.status(400).json({ error: 'Image base64 is required.' });
    }
    const id = 'img_' + Math.random().toString(36).substring(2, 15);
    loadedImagesMap.set(id, imageBase64);
    res.json({ id, url: `/api/get-image/${id}` });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}
