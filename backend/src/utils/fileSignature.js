import fs from 'node:fs/promises';

const SIGNATURES = {
  pdf: [0x25, 0x50, 0x44, 0x46, 0x2d], // %PDF-
  png: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  jpg: [0xff, 0xd8, 0xff],
};

function matchesBytes(buffer, expected) {
  if (!buffer || buffer.length < expected.length) return false;
  return expected.every((byte, idx) => buffer[idx] === byte);
}

/**
 * Validates the actual file signature (magic bytes) of an uploaded file.
 * Returns 'pdf' | 'png' | 'jpg' | null.
 */
export async function detectFileSignature(filePath) {
  const handle = await fs.open(filePath, 'r');
  try {
    const buffer = Buffer.alloc(8);
    const { bytesRead } = await handle.read(buffer, 0, 8, 0);
    const slice = buffer.subarray(0, bytesRead);

    if (matchesBytes(slice, SIGNATURES.pdf)) return 'pdf';
    if (matchesBytes(slice, SIGNATURES.png)) return 'png';
    if (matchesBytes(slice, SIGNATURES.jpg)) return 'jpg';
    return null;
  } finally {
    await handle.close();
  }
}

export async function safeUnlink(filePath) {
  if (!filePath) return;
  try {
    await fs.unlink(filePath);
  } catch (err) {
    if (err?.code !== 'ENOENT') {
      console.error(`Failed to delete temporary file ${filePath}:`, err.message);
    }
  }
}
