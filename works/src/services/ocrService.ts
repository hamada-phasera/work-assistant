import Tesseract from 'tesseract.js';

export async function extractTextFromImage(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const result = await Tesseract.recognize(objectUrl, 'jpn+eng', {
      logger: () => {
        // 進捗が必要になればここで扱う
      },
    });
    return result.data.text.trim();
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

