import { loadedImagesMap } from '../imageStore.js';

export default async function handler(req: any, res: any) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { id } = req.query;
    if (!id || typeof id !== 'string') {
      return res.status(400).send('Missing ID');
    }

    const data = loadedImagesMap.get(id);
    if (!data) {
      return res.status(404).send('Not found');
    }

    const matches = data.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.*)$/);
    if (!matches || matches.length !== 3) {
      return res.status(400).send('Invalid data URL');
    }

    const contentType = matches[1];
    const buffer = Buffer.from(matches[2], 'base64');
    res.setHeader('Content-Type', contentType);
    res.send(buffer);
  } catch (err: any) {
    res.status(500).send(err.message || 'Error serving image');
  }
}
