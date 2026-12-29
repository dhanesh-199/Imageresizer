import {
  AlertCircle,
  Archive,
  CheckCircle2,
  Download,
  Eye,
  FileImage,
  Lock,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Unlock,
  Upload,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  CompressedImageItem,
  CompressionPreset,
  CompressionSettings,
  OutputFormatOption,
  ResizeMode,
} from '../types/compressor';
import {
  buildOutputFileName,
  calculateSavingsPercent,
  compressImageFile,
  decodeImageSource,
  downloadAllAsZip,
  downloadBlob,
  formatBytes,
  loadSampleImageFile,
  MAX_BATCH_FILES,
  mimeToLabel,
  validateIncomingFiles,
} from '../utils/imageCompressor';
import { ComparisonModal } from './ComparisonModal';

interface CompressorWorkspaceProps {
  initialSettings: CompressionSettings;
  dropzoneHint: string;
  acceptedFormatsLabel: string;
  routeKey: string;
  fileInputRef?: React.RefObject<HTMLInputElement | null>;
}

const PRESET_QUALITY_MAP: Record<Exclude<CompressionPreset, 'custom'>, number> = {
  low: 90,
  medium: 78,
  high: 56,
};

export function CompressorWorkspace({
  initialSettings,
  dropzoneHint,
  acceptedFormatsLabel,
  routeKey,
  fileInputRef: externalFileInputRef,
}: CompressorWorkspaceProps) {
  const internalFileInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = externalFileInputRef ?? internalFileInputRef;

  const [settings, setSettings] = useState<CompressionSettings>(initialSettings);
  const [items, setItems] = useState<CompressedImageItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [comparingItem, setComparingItem] = useState<CompressedImageItem | null>(null);
  const [isZipping, setIsZipping] = useState(false);
  const [isLoadingSample, setIsLoadingSample] = useState(false);
  const [showAdvancedResize, setShowAdvancedResize] = useState(false);

  // Sync preset defaults when navigating to another SEO tool route (e.g. /compress-image-to-100kb)
  useEffect(() => {
    setSettings(initialSettings);
  }, [routeKey, initialSettings]);

  // Clean up object URLs on unmount
  const itemsRef = useRef(items);
  itemsRef.current = items;
  useEffect(() => {
    return () => {
      for (const item of itemsRef.current) {
        URL.revokeObjectURL(item.originalPreviewUrl);
        if (item.compressedPreviewUrl) URL.revokeObjectURL(item.compressedPreviewUrl);
      }
    };
  }, []);

  const processSingleItem = useCallback(
    async (item: CompressedImageItem, activeSettings: CompressionSettings) => {
      setItems((prev) =>
        prev.map((entry) =>
          entry.id === item.id ? { ...entry, status: 'processing', errorMessage: undefined } : entry
        )
      );

      try {
        const result = await compressImageFile(item.originalFile, item.originalMime, activeSettings);
        const compressedUrl = URL.createObjectURL(result.blob);
        const outName = buildOutputFileName(item.originalName, result.mime);

        setItems((prev) =>
          prev.map((entry) => {
            if (entry.id !== item.id) return entry;
            if (entry.compressedPreviewUrl) URL.revokeObjectURL(entry.compressedPreviewUrl);
            return {
              ...entry,
              compressedBlob: result.blob,
              compressedMime: result.mime,
              compressedSize: result.blob.size,
              compressedWidth: result.width,
              compressedHeight: result.height,
              compressedPreviewUrl: compressedUrl,
              outputFileName: outName,
              status: 'done',
              reachedTargetKb: result.reachedTargetKb,
              processingMs: result.processingMs,
            };
          })
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Compression failed for this image.';
        setItems((prev) =>
          prev.map((entry) =>
            entry.id === item.id ? { ...entry, status: 'error', errorMessage: message } : entry
          )
        );
      }
    },
    []
  );

  // Re-compress existing items smoothly whenever settings change (debounced for slider)
  const settingsSerialized = JSON.stringify(settings);
  const firstMountRef = useRef(true);
  useEffect(() => {
    if (firstMountRef.current) {
      firstMountRef.current = false;
      return;
    }
    if (itemsRef.current.length === 0) return;

    const timer = window.setTimeout(() => {
      const snapshot = itemsRef.current;
      for (const entry of snapshot) {
        void processSingleItem(entry, settings);
      }
    }, 180);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settingsSerialized, processSingleItem]);

  const addFiles = useCallback(
    async (incoming: FileList | File[]) => {
      const fileArray = Array.from(incoming);
      if (fileArray.length === 0) return;

      const availableSlots = Math.max(0, MAX_BATCH_FILES - itemsRef.current.length);
      const { valid, errors: validationErrors } = validateIncomingFiles(fileArray);

      const newErrors = [...validationErrors];
      if (valid.length > availableSlots) {
        newErrors.push(
          `Batch limit is ${MAX_BATCH_FILES} images. Only the first ${availableSlots} file(s) were added.`
        );
      }
      setErrors(newErrors);

      const filesToQueue = valid.slice(0, availableSlots);
      if (filesToQueue.length === 0) return;

      const createdItems: CompressedImageItem[] = [];
      for (const { file, mime } of filesToQueue) {
        const previewUrl = URL.createObjectURL(file);
        let width = 0;
        let height = 0;
        try {
          const decoded = await decodeImageSource(file);
          width = decoded.width;
          height = decoded.height;
          decoded.cleanup();
        } catch {
          // Will report during compression pass if unreadable
        }

        const outMime = settings.outputFormat === 'original' ? mime : settings.outputFormat;
        createdItems.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
          originalFile: file,
          originalName: file.name,
          originalMime: mime,
          originalSize: file.size,
          originalWidth: width,
          originalHeight: height,
          originalPreviewUrl: previewUrl,
          compressedBlob: null,
          compressedMime: outMime,
          compressedSize: 0,
          compressedWidth: width,
          compressedHeight: height,
          compressedPreviewUrl: null,
          outputFileName: buildOutputFileName(file.name, outMime),
          status: 'pending',
        });
      }

      setItems((prev) => [...prev, ...createdItems]);

      // Process sequentially to keep browser UI responsive on large batches
      for (const created of createdItems) {
        await processSingleItem(created, settings);
      }
    },
    [processSingleItem, settings]
  );

  const handleLoadSample = async () => {
    setIsLoadingSample(true);
    setErrors([]);
    try {
      const sampleFile = await loadSampleImageFile();
      await addFiles([sampleFile]);
    } catch {
      setErrors(['Could not load the sample image. Please upload an image from your device.']);
    } finally {
      setIsLoadingSample(false);
    }
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) {
        URL.revokeObjectURL(target.originalPreviewUrl);
        if (target.compressedPreviewUrl) URL.revokeObjectURL(target.compressedPreviewUrl);
      }
      return prev.filter((i) => i.id !== id);
    });
  };

  const handleClearAll = () => {
    for (const item of items) {
      URL.revokeObjectURL(item.originalPreviewUrl);
      if (item.compressedPreviewUrl) URL.revokeObjectURL(item.compressedPreviewUrl);
    }
    setItems([]);
    setErrors([]);
  };

  const handleDownloadAll = async () => {
    const ready = items.filter((i) => i.status === 'done' && i.compressedBlob);
    if (ready.length === 0) return;

    if (ready.length === 1) {
      await downloadBlob(ready[0].compressedBlob!, ready[0].outputFileName);
      return;
    }

    setIsZipping(true);
    try {
      await downloadAllAsZip(
        ready.map((i) => ({ blob: i.compressedBlob!, filename: i.outputFileName }))
      );
    } finally {
      setIsZipping(false);
    }
  };

  const applyPreset = (preset: Exclude<CompressionPreset, 'custom'>) => {
    setSettings((prev) => ({
      ...prev,
      preset,
      quality: PRESET_QUALITY_MAP[preset],
      targetSizeKb: null,
    }));
  };

  const handleQualityChange = (q: number) => {
    setSettings((prev) => ({
      ...prev,
      preset: 'custom',
      quality: q,
      targetSizeKb: null,
    }));
  };

  const handleTargetKbSelect = (kb: number | null) => {
    setSettings((prev) => ({
      ...prev,
      preset: kb ? 'custom' : prev.preset,
      targetSizeKb: kb,
    }));
  };

  const completedItems = useMemo(
    () => items.filter((i) => i.status === 'done' && i.compressedBlob),
    [items]
  );

  const batchSummary = useMemo(() => {
    const orig = completedItems.reduce((acc, i) => acc + i.originalSize, 0);
    const comp = completedItems.reduce((acc, i) => acc + i.compressedSize, 0);
    const saved = Math.max(0, orig - comp);
    const pct = calculateSavingsPercent(orig, comp);
    return { orig, comp, saved, pct };
  }, [completedItems]);

  const isProcessingAny = items.some((i) => i.status === 'pending' || i.status === 'processing');

  return (
    <section aria-label="Image compressor workspace" className="mx-auto w-full max-w-5xl">
      {/* Control Bar Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        {/* Top Row: Compression Presets + Quality Slider + Output Format */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-end">
          {/* Compression Level Presets */}
          <div className="lg:col-span-4">
            <span className="mb-2 block text-xs font-semibold text-slate-700">
              Compression Level
            </span>
            <div
              className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1"
              role="group"
              aria-label="Compression level presets"
            >
              {(['low', 'medium', 'high'] as const).map((level) => {
                const isActive = settings.preset === level && !settings.targetSizeKb;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => applyPreset(level)}
                    className={`rounded-lg px-3 py-2 text-xs font-semibold capitalize transition whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-white text-blue-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quality Slider */}
          <div className="lg:col-span-4">
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="quality-slider" className="text-xs font-semibold text-slate-700">
                Image Quality
              </label>
              <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                {settings.targetSizeKb ? `Auto (≤${settings.targetSizeKb} KB)` : `${settings.quality}%`}
              </span>
            </div>
            <div className="flex h-10 items-center rounded-xl border border-slate-200 bg-slate-50 px-3">
              <input
                id="quality-slider"
                type="range"
                min={10}
                max={100}
                step={1}
                value={settings.quality}
                onChange={(e) => handleQualityChange(Number(e.target.value))}
                className="studio-range w-full"
              />
            </div>
          </div>

          {/* Output Format */}
          <div className="lg:col-span-4">
            <label htmlFor="output-format-select" className="mb-2 block text-xs font-semibold text-slate-700">
              Output Format
            </label>
            <select
              id="output-format-select"
              value={settings.outputFormat}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  outputFormat: e.target.value as OutputFormatOption,
                }))
              }
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800 transition focus:border-blue-500 focus:outline-none cursor-pointer"
            >
              <option value="original">Keep Original Format</option>
              <option value="image/jpeg">Convert to JPG (.jpg)</option>
              <option value="image/webp">Convert to WebP (.webp)</option>
              <option value="image/png">Convert to PNG (.png)</option>
            </select>
          </div>
        </div>

        {/* Second Row: Target File Size + Resize Toggle */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-700 mr-1">Target Size:</span>
            {[
              { label: 'Quality Mode', value: null },
              { label: '50 KB', value: 50 },
              { label: '100 KB', value: 100 },
              { label: '200 KB', value: 200 },
            ].map((opt) => {
              const active = settings.targetSizeKb === opt.value;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => handleTargetKbSelect(opt.value)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition whitespace-nowrap cursor-pointer tabular-nums ${
                    active
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={10}
                max={10000}
                placeholder="Custom KB"
                aria-label="Custom target size in kilobytes"
                value={
                  settings.targetSizeKb &&
                  ![50, 100, 200].includes(settings.targetSizeKb)
                    ? settings.targetSizeKb
                    : ''
                }
                onChange={(e) => {
                  const val = Number(e.target.value);
                  handleTargetKbSelect(val >= 10 ? val : null);
                }}
                className="h-8 w-24 rounded-lg border border-slate-200 px-2.5 font-mono text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none tabular-nums"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAdvancedResize((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 whitespace-nowrap cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
            {showAdvancedResize ? 'Hide Resize Options' : 'Resize & Background Options'}
          </button>
        </div>

        {/* Expandable Resize & Background Options */}
        {showAdvancedResize && (
          <div className="mt-4 grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="resize-mode" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Dimensions
              </label>
              <select
                id="resize-mode"
                value={settings.resizeMode}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    resizeMode: e.target.value as ResizeMode,
                  }))
                }
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
              >
                <option value="original">Keep Original Dimensions</option>
                <option value="maxWidth">Limit Max Width (Keep Ratio)</option>
                <option value="scale">Scale by Percentage</option>
                <option value="exact">Custom Width × Height</option>
              </select>
            </div>

            {settings.resizeMode === 'maxWidth' && (
              <div>
                <label htmlFor="max-width-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Max Width (px)
                </label>
                <input
                  id="max-width-input"
                  type="number"
                  min={64}
                  max={8000}
                  value={settings.maxWidth}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      maxWidth: Math.max(64, Number(e.target.value) || 1920),
                    }))
                  }
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 font-mono text-xs text-slate-800 tabular-nums"
                />
              </div>
            )}

            {settings.resizeMode === 'scale' && (
              <div>
                <label htmlFor="scale-select" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Scale Percentage
                </label>
                <select
                  id="scale-select"
                  value={settings.scalePercent}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, scalePercent: Number(e.target.value) }))
                  }
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 font-mono text-xs text-slate-800 tabular-nums"
                >
                  <option value={100}>100% (Original)</option>
                  <option value={75}>75%</option>
                  <option value={50}>50%</option>
                  <option value={25}>25%</option>
                </select>
              </div>
            )}

            {settings.resizeMode === 'exact' && (
              <div className="sm:col-span-2 flex flex-wrap items-end gap-2">
                <div className="flex-1 min-w-[90px]">
                  <label htmlFor="exact-w" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Width (px)
                  </label>
                  <input
                    id="exact-w"
                    type="number"
                    min={16}
                    max={8000}
                    value={settings.exactWidth}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        exactWidth: Math.max(16, Number(e.target.value) || 1200),
                      }))
                    }
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 font-mono text-xs text-slate-800 tabular-nums"
                  />
                </div>
                <div className="flex-1 min-w-[90px]">
                  <label htmlFor="exact-h" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Height (px)
                  </label>
                  <input
                    id="exact-h"
                    type="number"
                    min={16}
                    max={8000}
                    value={settings.exactHeight}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        exactHeight: Math.max(16, Number(e.target.value) || 800),
                      }))
                    }
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 font-mono text-xs text-slate-800 tabular-nums"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSettings((prev) => ({ ...prev, lockAspectRatio: !prev.lockAspectRatio }))
                  }
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  title="Toggle aspect ratio lock"
                >
                  {settings.lockAspectRatio ? (
                    <Lock className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                  ) : (
                    <Unlock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  )}
                  {settings.lockAspectRatio ? 'Fit Ratio' : 'Stretch'}
                </button>
              </div>
            )}

            <div>
              <label htmlFor="bg-fill-select" className="mb-1.5 block text-xs font-semibold text-slate-700">
                JPG Matte Fill (PNG→JPG)
              </label>
              <select
                id="bg-fill-select"
                value={settings.backgroundFill}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    backgroundFill: e.target.value as '#ffffff' | '#000000',
                  }))
                }
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800"
              >
                <option value="#ffffff">Clean White (#FFFFFF)</option>
                <option value="#000000">Deep Black (#000000)</option>
              </select>
            </div>
          </div>
        )}

        {/* Prominent Drag & Drop Upload Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            setIsDragging(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files?.length) {
              void addFiles(e.dataTransfer.files);
            }
          }}
          className={`mt-5 rounded-xl border-2 border-dashed p-6 text-center transition duration-150 sm:p-10 ${
            isDragging
              ? 'border-blue-600 bg-blue-50/70'
              : 'border-slate-300 bg-gradient-to-b from-slate-50/70 to-white hover:border-blue-400'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/jpg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            className="sr-only"
            onChange={(e) => {
              if (e.target.files?.length) {
                void addFiles(e.target.files);
                e.target.value = '';
              }
            }}
          />

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-md">
            <Upload className="h-6 w-6" aria-hidden="true" />
          </div>

          <h2 className="mt-4 text-lg font-semibold text-slate-900 sm:text-xl">
            Drag and drop images here to compress
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">{dropzoneHint}</p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap cursor-pointer"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Select Images
            </button>

            <button
              type="button"
              onClick={() => void handleLoadSample()}
              disabled={isLoadingSample}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-900 disabled:opacity-60 whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="h-4 w-4 text-violet-600" aria-hidden="true" />
              {isLoadingSample ? 'Loading Sample…' : 'Try Sample Photo'}
            </button>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Accepted: {acceptedFormatsLabel} · Processed 100% locally in your browser · No registration
          </p>
        </div>

        {/* Validation Error Feedback */}
        {errors.length > 0 && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <div className="space-y-1">
              {errors.map((errMsg, idx) => (
                <p key={idx}>{errMsg}</p>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Results Queue */}
      {items.length > 0 && (
        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* Batch Summary Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-slate-50/70 px-5 py-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Optimized Queue ({completedItems.length} of {items.length} ready)
              </h3>
              {completedItems.length > 0 && (
                <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
                  {formatBytes(batchSummary.orig)} →{' '}
                  <span className="font-semibold text-slate-900">
                    {formatBytes(batchSummary.comp)}
                  </span>
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-semibold text-emerald-700">
                    Saved {formatBytes(batchSummary.saved)} ({batchSummary.pct}%)
                  </span>
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleClearAll}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear All
              </button>

              <button
                type="button"
                disabled={completedItems.length === 0 || isZipping || isProcessingAny}
                onClick={() => void handleDownloadAll()}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:brightness-105 disabled:opacity-50 whitespace-nowrap cursor-pointer"
              >
                {completedItems.length > 1 ? (
                  <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {isZipping
                  ? 'Creating ZIP…'
                  : completedItems.length > 1
                    ? `Download All (${completedItems.length} .ZIP)`
                    : 'Download Image'}
              </button>
            </div>
          </div>

          {/* Item Rows */}
          <ul className="divide-y divide-slate-100">
            {items.map((item) => {
              const savedPct =
                item.status === 'done'
                  ? calculateSavingsPercent(item.originalSize, item.compressedSize)
                  : 0;

              return (
                <li
                  key={item.id}
                  className="flex flex-col gap-4 px-5 py-4 transition hover:bg-slate-50/50 sm:flex-row sm:items-center sm:justify-between"
                >
                  {/* Thumbnail + File Details */}
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 checkerboard-bg">
                      <img
                        src={item.compressedPreviewUrl ?? item.originalPreviewUrl}
                        alt={`Preview of ${item.originalName}`}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {item.outputFileName}
                      </p>

                      {item.status === 'done' ? (
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 tabular-nums">
                          <span>{formatBytes(item.originalSize)}</span>
                          <span aria-hidden="true">→</span>
                          <span className="font-semibold text-slate-900">
                            {formatBytes(item.compressedSize)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-semibold ${
                              savedPct > 0 ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            {savedPct >= 0
                              ? `${savedPct}% saved`
                              : `${Math.abs(savedPct)}% larger`}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {item.compressedWidth}×{item.compressedHeight}{' '}
                            {mimeToLabel(item.compressedMime)}
                          </span>
                          {settings.targetSizeKb && item.reachedTargetKb === false && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-amber-700">
                                Closest possible to {settings.targetSizeKb} KB
                              </span>
                            </>
                          )}
                        </div>
                      ) : item.status === 'error' ? (
                        <p className="mt-1 text-xs font-medium text-red-600">
                          {item.errorMessage || 'Failed to compress image'}
                        </p>
                      ) : (
                        <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-blue-700">
                          <RefreshCw className="h-3 w-3 animate-spin" aria-hidden="true" />
                          Optimizing {formatBytes(item.originalSize)}…
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Row Actions */}
                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    {item.status === 'done' && item.compressedBlob && (
                      <>
                        <span className="hidden items-center gap-1 text-xs font-medium text-emerald-700 md:inline-flex mr-1">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Ready
                        </span>
                        <button
                          type="button"
                          onClick={() => setComparingItem(item)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                          Compare
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void downloadBlob(item.compressedBlob!, item.outputFileName)
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          Download
                        </button>
                      </>
                    )}
                    {item.status === 'pending' && (
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                        <FileImage className="h-3.5 w-3.5" aria-hidden="true" />
                        Queued
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.id)}
                      aria-label={`Remove ${item.originalName}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Interactive Before/After Comparison Modal */}
      <ComparisonModal item={comparingItem} onClose={() => setComparingItem(null)} />
    </section>
  );
}
