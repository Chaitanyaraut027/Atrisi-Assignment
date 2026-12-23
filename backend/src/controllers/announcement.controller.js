import {
  processImageDocument,
  processPdfDocument,
} from '../services/document.service.js';
import {
  extractAnnouncementFromScannedPdf,
  extractAnnouncementFromText,
} from '../services/gemini.service.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { detectFileSignature, safeUnlink } from '../utils/fileSignature.js';
import { pastedTextSchema } from '../validations/announcement.schema.js';

export const analyzeAnnouncement = asyncHandler(async (req, res) => {
  const hasFile = Boolean(req.file);
  const hasText =
    req.body?.text !== undefined &&
    req.body?.text !== null &&
    String(req.body.text).length > 0;

  if (hasFile && hasText) {
    await safeUnlink(req.file.path);
    throw new AppError(
      'Provide either a file or pasted text, not both.',
      400
    );
  }

  if (!hasFile && !hasText) {
    throw new AppError(
      'Provide either a file (PDF/JPG/JPEG/PNG) or pasted announcement text.',
      400
    );
  }

  if (hasFile) {
    const filePath = req.file.path;
    try {
      const signature = await detectFileSignature(filePath);
      if (!signature) {
        throw new AppError(
          'Invalid file signature. File content does not match an allowed PDF or image format.',
          415
        );
      }

      if (signature === 'pdf') {
        const { text, isScanned, buffer } = await processPdfDocument(filePath);
        const announcement = isScanned
          ? await extractAnnouncementFromScannedPdf(buffer)
          : await extractAnnouncementFromText(text);

        return sendSuccess({
          res,
          statusCode: 200,
          message: 'Announcement analyzed successfully',
          data: {
            announcement,
            sourceType: 'pdf',
            extractionMethod: isScanned
              ? 'gemini-multimodal-pdf'
              : 'pdf-text-extraction',
          },
        });
      }

      // Image (png or jpg)
      const { text } = await processImageDocument(filePath);
      const announcement = await extractAnnouncementFromText(text);

      return sendSuccess({
        res,
        statusCode: 200,
        message: 'Announcement analyzed successfully',
        data: {
          announcement,
          sourceType: 'image',
          extractionMethod: 'image-ocr',
        },
      });
    } finally {
      await safeUnlink(filePath);
    }
  }

  // Pasted text
  const { text } = pastedTextSchema.parse({ text: req.body.text });
  const announcement = await extractAnnouncementFromText(text);

  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Announcement analyzed successfully',
    data: {
      announcement,
      sourceType: 'text',
      extractionMethod: 'direct-text',
    },
  });
});
