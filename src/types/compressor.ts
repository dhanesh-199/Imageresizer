export type SupportedMimeType = 'image/jpeg' | 'image/png' | 'image/webp';

export type OutputFormatOption = 'original' | SupportedMimeType;

export type CompressionPreset = 'low' | 'medium' | 'high' | 'custom';

export type ResizeMode = 'original' | 'maxWidth' | 'scale' | 'exact';

export interface CompressionSettings {
  preset: CompressionPreset;
  quality: number; // 10 - 100
  outputFormat: OutputFormatOption;
  targetSizeKb: number | null; // null = disabled; > 0 = target max KB
  resizeMode: ResizeMode;
  maxWidth: number;
  scalePercent: number; // 25 - 100
  exactWidth: number;
  exactHeight: number;
  lockAspectRatio: boolean;
  backgroundFill: '#ffffff' | '#000000';
}

export interface CompressedImageItem {
  id: string;
  originalFile: File;
  originalName: string;
  originalMime: SupportedMimeType;
  originalSize: number;
  originalWidth: number;
  originalHeight: number;
  originalPreviewUrl: string;
  compressedBlob: Blob | null;
  compressedMime: SupportedMimeType;
  compressedSize: number;
  compressedWidth: number;
  compressedHeight: number;
  compressedPreviewUrl: string | null;
  outputFileName: string;
  status: 'pending' | 'processing' | 'done' | 'error';
  errorMessage?: string;
  reachedTargetKb?: boolean;
  processingMs?: number;
}
