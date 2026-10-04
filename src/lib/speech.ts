const getSpeechSynthesis = (): SpeechSynthesis | null => {
  if (typeof window === 'undefined') return null;
  try {
    if ('speechSynthesis' in window) {
      // Early check to catch any SecurityError/DOMException accessing the property
      const synth = window.speechSynthesis;
      if (synth) return synth;
    }
  } catch (e) {
    console.warn("SpeechSynthesis is restricted or blocked in this environment:", e);
  }
  return null;
};

export const setupSpeechSynthesis = () => {
  const synth = getSpeechSynthesis();
  if (synth) {
    try {
      synth.getVoices();
      synth.onvoiceschanged = () => {
        try {
          const s = getSpeechSynthesis();
          s?.getVoices();
        } catch (e) {}
      };
    } catch (e) {
      console.warn("Error setting up SpeechSynthesis:", e);
    }
  }
};

let currentChunks: string[] = [];
let currentChunkIndex = 0;
let globalEndCallback: (() => void) | undefined;
let globalErrorCallback: ((e: any) => void) | undefined;

export const cancelSpeech = () => {
  const synth = getSpeechSynthesis();
  if (synth) {
    try {
      synth.cancel();
    } catch (e) {
      console.warn("Error canceling speech:", e);
    }
  }
  currentChunks = [];
  currentChunkIndex = 0;
};

const speakNextChunk = () => {
  const synth = getSpeechSynthesis();
  if (!synth) return;

  if (currentChunkIndex >= currentChunks.length) {
    globalEndCallback?.();
    return;
  }

  const textChunk = currentChunks[currentChunkIndex];
  const utterance = new SpeechSynthesisUtterance(textChunk);

  try {
    const voices = synth.getVoices();
    const viVoice = voices.find((v) => v.lang.toLowerCase().includes("vi"));
    if (viVoice) {
      utterance.voice = viVoice;
    }
  } catch (e) {
    console.warn("Could not retrieve voices:", e);
  }
  
  utterance.lang = "vi-VN";
  utterance.rate = 1.0;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  utterance.onend = () => {
    currentChunkIndex++;
    // Small delay between chunks to prevent clipping and allow garbage collection
    setTimeout(speakNextChunk, 50);
  };

  utterance.onerror = (e) => {
    console.error("Speech Error on chunk:", e);
    // Ignore interrupted errors, they happen on natural cancel
    if (e.error !== 'interrupted' && e.error !== 'canceled') {
        globalErrorCallback?.(e);
    }
    globalEndCallback?.(); // Ensure UI resets
    cancelSpeech();
  };

  try {
    synth.speak(utterance);
  } catch (e) {
    console.error("Failed to speak utterance:", e);
    globalEndCallback?.();
  }
};

export const speakText = (
  text: string,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: (e: any) => void
) => {
  const synth = getSpeechSynthesis();
  if (!synth) {
    alert("Trình duyệt của bạn không hỗ trợ tính năng đọc văn bản.");
    return;
  }

  cancelSpeech();

  // Clean text from markdown and html
  const plainText = text
    .replace(/#{1,6}\s?/g, '')
    .replace(/[*_`\[\]]/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\n\n/g, ' . ') // Ensure paragraphs have a pause
    .replace(/(\r\n|\n|\r)/gm, ' ')
    .replace(/\((.*?)\)/g, '$1')
    .trim();

  // If text is empty, just end
  if (!plainText) {
    onEnd?.();
    return;
  }

  // Split into chunks based on punctuation (. ! ?) to avoid the 15-second / length limit of SpeechSynthesis
  // We match sentences up to ~200 chars.
  const regex = /([^.!?]+[.!?]+)|([^.!?]+$)/g;
  const chunksMatch = plainText.match(regex);
  
  if (!chunksMatch) {
    currentChunks = [plainText];
  } else {
    currentChunks = chunksMatch.map(c => c.trim()).filter(c => c.length > 0);
  }

  currentChunkIndex = 0;
  globalEndCallback = onEnd;
  globalErrorCallback = onError;

  onStart?.(); // Instant UI feedback
  speakNextChunk();
};
