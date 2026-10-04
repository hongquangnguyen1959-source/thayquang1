export const sanitizeApiContents = (
  chat: any[], 
  userPrompt: string, 
  imageInfo?: { mimeType: string; data: string } | null
) => {
  const rawContents = chat.filter(msg => (msg.text && msg.text.trim() !== '') || msg.imageInfo || msg.image);
  
  const apiContents: any[] = [];
  for (const msg of rawContents) {
    const parts: any[] = [];
    if (msg.text) {
      parts.push({ text: msg.text });
    }
    if (msg.imageInfo) {
      parts.push({
        inlineData: {
          mimeType: msg.imageInfo.mimeType || 'image/jpeg',
          data: msg.imageInfo.data
        }
      });
    }

    if (parts.length === 0) continue;

    if (apiContents.length === 0) {
      if (msg.role === 'user' || msg.role === 'human') {
        apiContents.push({ role: 'user', parts });
      }
    } else {
      const currentRole = (msg.role === 'user' || msg.role === 'human') ? 'user' : 'model';
      const lastRole = apiContents[apiContents.length - 1].role;
      if (lastRole !== currentRole) {
        apiContents.push({ role: currentRole, parts });
      } else {
        apiContents[apiContents.length - 1].parts.push(...parts);
      }
    }
  }
  
  const userParts: any[] = [{ text: userPrompt }];
  if (imageInfo && imageInfo.data) {
    userParts.push({
      inlineData: {
        mimeType: imageInfo.mimeType || 'image/jpeg',
        data: imageInfo.data
      }
    });
  }

  const lastRole = apiContents.length > 0 ? apiContents[apiContents.length - 1].role : 'model';
  if (lastRole === 'user') {
    apiContents[apiContents.length - 1].parts.push(...userParts);
  } else {
    apiContents.push({ role: 'user', parts: userParts });
  }

  return apiContents;
};
