import { createWorker } from 'tesseract.js';
import { AppError } from '../utils/AppError.js';

export async function extractTextFromImage(filePath) {
  let worker;
  try {
    worker = await createWorker('eng');
    const {
      data: { text },
    } = await worker.recognize(filePath);

    const cleaned = (text || '').trim();
    if (cleaned.length < 10) {
      throw new AppError(
        'Could not extract readable text from the uploaded image.',
        422
      );
    }

    return cleaned;
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError('Failed to process image with OCR.', 422);
  } finally {
    if (worker) {
      await worker.terminate().catch(() => {});
    }
  }
}
