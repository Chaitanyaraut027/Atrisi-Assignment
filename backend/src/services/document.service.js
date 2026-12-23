import fs from 'node:fs/promises';
import pdfParse from 'pdf-parse/lib/pdf-parse.js';
import { AppError } from '../utils/AppError.js';
import { extractTextFromImage } from './ocr.service.js';

const MIN_PDF_TEXT_LENGTH = 50;

export async function processPdfDocument(filePath) {
  let buffer;
  try {
    buffer = await fs.readFile(filePath);
  } catch {
    throw new AppError('Unable to read uploaded PDF file.', 422);
  }

  try {
    const parsed = await pdfParse(buffer);
    const text = (parsed?.text || '').trim();

    if (text.length >= MIN_PDF_TEXT_LENGTH) {
      return {
        text,
        isScanned: false,
        buffer: null,
      };
    }

    // Insufficient selectable text -> treat as scanned PDF for Gemini multimodal fallback
    return {
      text: null,
      isScanned: true,
      buffer,
    };
  } catch (err) {
    const msg = String(err?.message || '').toLowerCase();
    if (msg.includes('password') || msg.includes('encrypted')) {
      throw new AppError('Encrypted or password-protected PDFs are not supported.', 422);
    }
    throw new AppError('Corrupted or unreadable PDF file.', 422);
  }
}

export async function processImageDocument(filePath) {
  const text = await extractTextFromImage(filePath);
  return {
    text,
    isScanned: false,
    buffer: null,
  };
}
