import { useEffect, useState } from 'react';
import { Download, MoveHorizontal, X } from 'lucide-react';
import type { CompressedImageItem } from '../types/compressor';
import {
  calculateSavingsPercent,
  downloadBlob,
  formatBytes,
  mimeToLabel,
} from '../utils/imageCompressor';

interface ComparisonModalProps {
  item: CompressedImageItem | null;
  onClose: () => void;
}

export function ComparisonModal({ item, onClose }: ComparisonModalProps) {
  const [splitPercent, setSplitPercent] = useState(50);

  useEffect(() => {
    setSplitPercent(50);
  }, [item?.id]);

  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  if (!item || !item.compressedPreviewUrl || !item.compressedBlob) return null;

  const savedPercent = calculateSavingsPercent(item.originalSize, item.compressedSize);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
          <div className="min-w-0">
            <h3
              id="compare-modal-title"
              className="truncate text-base font-semibold text-slate-900"
            >
              {item.originalName}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
              Original {formatBytes(item.originalSize)} ({item.originalWidth}×{item.originalHeight}{' '}
              {mimeToLabel(item.originalMime)})
              <span className="mx-1.5" aria-hidden="true">
                →
              </span>
              Compressed {formatBytes(item.compressedSize)} ({item.compressedWidth}×
              {item.compressedHeight} {mimeToLabel(item.compressedMime)})
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              <span className="font-medium text-emerald-700">
                {savedPercent >= 0 ? `${savedPercent}% smaller` : `${Math.abs(savedPercent)}% larger`}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => downloadBlob(item.compressedBlob!, item.outputFileName)}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download {mimeToLabel(item.compressedMime)}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close comparison preview"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Interactive Split Comparison Viewport */}
        <div className="relative flex-1 overflow-auto bg-slate-50 p-4 sm:p-6">
          <div className="relative mx-auto aspect-video max-h-[60vh] w-full max-w-4xl overflow-hidden rounded-xl border border-slate-200 checkerboard-bg select-none">
            {/* Compressed (Right / Base Layer) */}
            <img
              src={item.compressedPreviewUrl}
              alt={`Compressed preview of ${item.originalName}`}
              className="h-full w-full object-contain"
              draggable={false}
            />

            {/* Original (Left Clipped Layer) */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
            >
              <img
                src={item.originalPreviewUrl}
                alt={`Original preview of ${item.originalName}`}
                className="h-full w-full object-contain"
                draggable={false}
              />
            </div>

            {/* Split Divider Line & Handle */}
            <div
              className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_0_1px_rgba(15,23,42,0.25)]"
              style={{ left: `${splitPercent}%` }}
            >
              <div className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-md">
                <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
              </div>
            </div>

            {/* Corner Labels */}
            <span className="pointer-events-none absolute top-3 left-3 rounded-md bg-slate-900/80 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-xs tabular-nums">
              Original · {formatBytes(item.originalSize)}
            </span>
            <span className="pointer-events-none absolute top-3 right-3 rounded-md bg-blue-700/90 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-xs tabular-nums">
              Compressed · {formatBytes(item.compressedSize)}
            </span>

            {/* Invisible Full-Area Range Input for Accessible Keyboard + Pointer Dragging */}
            <input
              type="range"
              min={0}
              max={100}
              value={splitPercent}
              onChange={(e) => setSplitPercent(Number(e.target.value))}
              aria-label="Before and after comparison split slider"
              className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
            />
          </div>

          {/* Slider Bar Below Viewport */}
          <div className="mx-auto mt-4 flex max-w-md items-center gap-3">
            <span className="text-xs font-medium text-slate-600 whitespace-nowrap">Original</span>
            <input
              type="range"
              min={0}
              max={100}
              value={splitPercent}
              onChange={(e) => setSplitPercent(Number(e.target.value))}
              aria-label="Adjust before and after divider position"
              className="studio-range flex-1"
            />
            <span className="text-xs font-medium text-blue-700 whitespace-nowrap">Compressed</span>
          </div>
        </div>
      </div>
    </div>
  );
}
