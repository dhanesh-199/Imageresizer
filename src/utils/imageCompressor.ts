import JSZip from 'jszip';
import UPNG from 'upng-js';
import type { CompressionSettings, SupportedMimeType } from '../types/compressor';

export const ACCEPTED_MIME_TYPES: SupportedMimeType[] = [
  'image/jpeg',
  'image/png',
  'image/webp',
];

export const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB per image
export const MAX_BATCH_FILES = 50;

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1000) return `${bytes} B`;
  const kb = bytes / 1000;
  if (kb < 1000) return `${kb >= 100 ? kb.toFixed(0) : kb.toFixed(1)} KB`;
  const mb = kb / 1000;
  return `${mb.toFixed(2)} MB`;
}

export function calculateSavingsPercent(originalSize: number, compressedSize: number): number {
  if (originalSize <= 0 || compressedSize <= 0) return 0;
  const pct = ((originalSize - compressedSize) / originalSize) * 100;
  return Math.round(pct * 10) / 10;
}

export function mimeToExtension(mime: SupportedMimeType): string {
  switch (mime) {
    case 'image/jpeg':
      return 'jpg';
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
  }
}

export function mimeToLabel(mime: SupportedMimeType): string {
  switch (mime) {
    case 'image/jpeg':
      return 'JPG';
    case 'image/png':
      return 'PNG';
    case 'image/webp':
      return 'WebP';
  }
}

export function normalizeMimeType(file: File): SupportedMimeType | null {
  const type = file.type.toLowerCase();
  if (type === 'image/jpeg' || type === 'image/jpg') return 'image/jpeg';
  if (type === 'image/png') return 'image/png';
  if (type === 'image/webp') return 'image/webp';

  const ext = file.name.split('.').pop()?.toLowerCase();
  if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
  if (ext === 'png') return 'image/png';
  if (ext === 'webp') return 'image/webp';
  return null;
}

export function buildOutputFileName(originalName: string, targetMime: SupportedMimeType): string {
  const dotIndex = originalName.lastIndexOf('.');
  const baseName = dotIndex > 0 ? originalName.slice(0, dotIndex) : originalName;
  const cleanBase = baseName.replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/-+$/, '') || 'image';
  return `${cleanBase}-optimized.${mimeToExtension(targetMime)}`;
}

export function validateIncomingFiles(files: File[]): {
  valid: Array<{ file: File; mime: SupportedMimeType }>;
  errors: string[];
} {
  const valid: Array<{ file: File; mime: SupportedMimeType }> = [];
  const errors: string[] = [];

  for (const file of files) {
    const mime = normalizeMimeType(file);
    if (!mime) {
      errors.push(`"${file.name}" is not a supported image (use JPG, JPEG, PNG, or WebP).`);
      continue;
    }
    if (file.size <= 0) {
      errors.push(`"${file.name}" appears to be empty.`);
      continue;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      errors.push(`"${file.name}" exceeds the 50 MB single-file limit.`);
      continue;
    }
    valid.push({ file, mime });
  }

  return { valid, errors };
}

export async function decodeImageSource(file: File): Promise<{
  source: ImageBitmap | HTMLImageElement;
  width: number;
  height: number;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fallback to HTMLImageElement if createImageBitmap fails on a specific file
    }
  }

  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Unable to decode "${file.name}".`));
      el.src = url;
    });
    return {
      source: img,
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      cleanup: () => URL.revokeObjectURL(url),
    };
  } catch (err) {
    URL.revokeObjectURL(url);
    throw err;
  }
}

export function computeTargetDimensions(
  originalWidth: number,
  originalHeight: number,
  settings: CompressionSettings
): { width: number; height: number } {
  let width = originalWidth;
  let height = originalHeight;

  if (settings.resizeMode === 'scale') {
    const factor = Math.max(0.1, Math.min(1, settings.scalePercent / 100));
    width = Math.max(1, Math.round(originalWidth * factor));
    height = Math.max(1, Math.round(originalHeight * factor));
  } else if (settings.resizeMode === 'maxWidth') {
    const maxW = Math.max(64, settings.maxWidth || originalWidth);
    if (originalWidth > maxW) {
      const ratio = maxW / originalWidth;
      width = maxW;
      height = Math.max(1, Math.round(originalHeight * ratio));
    }
  } else if (settings.resizeMode === 'exact') {
    const reqW = Math.max(1, settings.exactWidth || originalWidth);
    const reqH = Math.max(1, settings.exactHeight || originalHeight);
    if (settings.lockAspectRatio) {
      const ratio = Math.min(reqW / originalWidth, reqH / originalHeight);
      width = Math.max(1, Math.round(originalWidth * ratio));
      height = Math.max(1, Math.round(originalHeight * ratio));
    } else {
      width = reqW;
      height = reqH;
    }
  }

  return { width, height };
}

function renderToCanvas(
  source: ImageBitmap | HTMLImageElement,
  srcWidth: number,
  srcHeight: number,
  targetWidth: number,
  targetHeight: number,
  outputMime: SupportedMimeType,
  backgroundFill: string
): HTMLCanvasElement {
  // Multi-step 50% halving for large downscales (>2x) keeps edges crisp without aliasing
  let currentCanvas: HTMLCanvasElement | null = null;
  let currentW = srcWidth;
  let currentH = srcHeight;

  while (currentW * 0.5 > targetWidth && currentH * 0.5 > targetHeight) {
    const nextW = Math.max(targetWidth, Math.round(currentW * 0.5));
    const nextH = Math.max(targetHeight, Math.round(currentH * 0.5));
    const stepCanvas = document.createElement('canvas');
    stepCanvas.width = nextW;
    stepCanvas.height = nextH;
    const stepCtx = stepCanvas.getContext('2d');
    if (!stepCtx) break;
    stepCtx.imageSmoothingEnabled = true;
    stepCtx.imageSmoothingQuality = 'high';
    stepCtx.drawImage(currentCanvas ?? source, 0, 0, nextW, nextH);
    currentCanvas = stepCanvas;
    currentW = nextW;
    currentH = nextH;
  }

  const outCanvas = document.createElement('canvas');
  outCanvas.width = targetWidth;
  outCanvas.height = targetHeight;
  const ctx = outCanvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context for compression.');
  }

  if (outputMime === 'image/jpeg') {
    ctx.fillStyle = backgroundFill;
    ctx.fillRect(0, 0, targetWidth, targetHeight);
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(currentCanvas ?? source, 0, 0, targetWidth, targetHeight);

  return outCanvas;
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mime: SupportedMimeType,
  quality01: number
): Promise<Blob> {
  if (mime === 'image/png') {
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return Promise.reject(new Error('Canvas context unavailable for PNG encoding.'));
    }
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    // quality 100 => lossless (0), otherwise quantize palette smoothly between 16 and 256 colors
    const colors =
      quality01 >= 0.99
        ? 0
        : Math.max(16, Math.min(256, Math.round(16 + ((quality01 - 0.1) / 0.9) * 240)));
    const bufferCopy = imageData.data.slice().buffer;
    const encoded = UPNG.encode([bufferCopy], canvas.width, canvas.height, colors);
    return Promise.resolve(new Blob([encoded], { type: 'image/png' }));
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error(`Browser failed to encode ${mimeToLabel(mime)} output.`));
          return;
        }
        resolve(blob);
      },
      mime,
      Math.max(0.05, Math.min(1, quality01))
    );
  });
}

export async function compressImageFile(
  file: File,
  originalMime: SupportedMimeType,
  settings: CompressionSettings
): Promise<{
  blob: Blob;
  mime: SupportedMimeType;
  width: number;
  height: number;
  reachedTargetKb: boolean;
  processingMs: number;
}> {
  const start = performance.now();
  const outputMime: SupportedMimeType =
    settings.outputFormat === 'original' ? originalMime : settings.outputFormat;

  const decoded = await decodeImageSource(file);

  try {
    const baseDims = computeTargetDimensions(decoded.width, decoded.height, settings);

    // Standard quality mode (no KB limit)
    if (!settings.targetSizeKb || settings.targetSizeKb <= 0) {
      const canvas = renderToCanvas(
        decoded.source,
        decoded.width,
        decoded.height,
        baseDims.width,
        baseDims.height,
        outputMime,
        settings.backgroundFill
      );
      let blob = await canvasToBlob(canvas, outputMime, settings.quality / 100);

      // If same format & dimensions and compressed file ended up larger than original,
      // keep the original bytes unless user explicitly resized or requested lower quality conversion.
      const sameDimensions =
        baseDims.width === decoded.width && baseDims.height === decoded.height;
      if (outputMime === originalMime && sameDimensions && blob.size > file.size) {
        blob = file.slice(0, file.size, originalMime);
      }

      return {
        blob,
        mime: outputMime,
        width: baseDims.width,
        height: baseDims.height,
        reachedTargetKb: true,
        processingMs: Math.round(performance.now() - start),
      };
    }

    // Target KB mode: use 990 bytes per KB so output stays strictly under target in both 1000-byte (SI) and 1024-byte (KiB) readouts
    const targetBytes = Math.floor(settings.targetSizeKb * 990);
    let scale = 1;
    let bestBlob: Blob | null = null;
    let bestWidth = baseDims.width;
    let bestHeight = baseDims.height;

    for (let dimPass = 0; dimPass < 6; dimPass++) {
      const w = Math.max(64, Math.round(baseDims.width * scale));
      const h = Math.max(64, Math.round(baseDims.height * scale));
      const canvas = renderToCanvas(
        decoded.source,
        decoded.width,
        decoded.height,
        w,
        h,
        outputMime,
        settings.backgroundFill
      );

      let low = 0.06;
      let high = 0.96;
      let passBestBlob: Blob | null = null;

      // First check lowest quality at current scale to see if target is even achievable
      const minBlob = await canvasToBlob(canvas, outputMime, low);
      if (minBlob.size > targetBytes) {
        bestBlob = minBlob;
        bestWidth = w;
        bestHeight = h;
        // Scale down dimensions for next pass
        if (Math.max(w, h) <= 160) {
          break;
        }
        scale *= 0.8;
        continue;
      }

      passBestBlob = minBlob;
      for (let i = 0; i < 7; i++) {
        const mid = (low + high) / 2;
        const candidate = await canvasToBlob(canvas, outputMime, mid);
        if (candidate.size <= targetBytes) {
          passBestBlob = candidate;
          low = mid;
        } else {
          high = mid;
        }
      }

      bestBlob = passBestBlob;
      bestWidth = w;
      bestHeight = h;
      break;
    }

    if (!bestBlob) {
      throw new Error('Compression did not produce an output blob.');
    }

    return {
      blob: bestBlob,
      mime: outputMime,
      width: bestWidth,
      height: bestHeight,
      reachedTargetKb: bestBlob.size <= targetBytes,
      processingMs: Math.round(performance.now() - start),
    };
  } finally {
    decoded.cleanup();
  }
}

export async function downloadBlob(blob: Blob, filename: string): Promise<void> {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadAllAsZip(
  items: Array<{ blob: Blob; filename: string }>,
  zipName = 'optimized-images.zip'
): Promise<void> {
  const zip = new JSZip();
  const usedNames = new Map<string, number>();

  for (const item of items) {
    let finalName = item.filename;
    const count = usedNames.get(finalName) ?? 0;
    if (count > 0) {
      const dot = finalName.lastIndexOf('.');
      finalName =
        dot > 0
          ? `${finalName.slice(0, dot)}-${count + 1}${finalName.slice(dot)}`
          : `${finalName}-${count + 1}`;
    }
    usedNames.set(item.filename, count + 1);
    zip.file(finalName, item.blob);
  }

  const content = await zip.generateAsync({ type: 'blob' });
  await downloadBlob(content, zipName);
}

export async function loadSampleImageFile(): Promise<File> {
  const response = await fetch('/src/assets/images/sample_mountain_lake_1798519188549.jpg');
  if (!response.ok) {
    throw new Error('Could not load sample image.');
  }
  const blob = await response.blob();
  return new File([blob], 'alpine-mountain-lake.jpg', { type: 'image/jpeg' });
}
