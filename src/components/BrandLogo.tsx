import { useId } from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md';
}

export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gradId = `ir-grad-${rawId}`;
  const shineId = `ir-shine-${rawId}`;
  const iconBoxClass = size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-9 w-9 rounded-xl';
  const textClass = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <span
        aria-hidden="true"
        className={`relative flex ${iconBoxClass} items-center justify-center overflow-hidden shadow-sm ring-1 ring-blue-700/15`}
      >
        <svg viewBox="0 0 36 36" className="h-full w-full" fill="none">
          <defs>
            <linearGradient id={gradId} x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="50%" stopColor="#4F46E5" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
            <linearGradient id={shineId} x1="18" y1="0" x2="18" y2="20" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>

          <rect width="36" height="36" rx="10" fill={`url(#${gradId})`} />
          <rect width="36" height="18" rx="10" fill={`url(#${shineId})`} />
          <rect
            x="0.75"
            y="0.75"
            width="34.5"
            height="34.5"
            rx="9.25"
            stroke="#FFFFFF"
            strokeOpacity="0.2"
            strokeWidth="1.5"
          />

          {/* Outer original canvas frame */}
          <rect
            x="8"
            y="8"
            width="20"
            height="20"
            rx="3.5"
            stroke="#FFFFFF"
            strokeOpacity="0.45"
            strokeWidth="1.75"
            strokeDasharray="3 2.5"
          />

          {/* Resized inner image card */}
          <rect
            x="8"
            y="14"
            width="14"
            height="14"
            rx="3"
            fill="#FFFFFF"
            fillOpacity="0.18"
            stroke="#FFFFFF"
            strokeWidth="2"
          />

          {/* Top-right inward resize handle arrow */}
          <path
            d="M27.5 8.5L21 15M21 15H25.2M21 15V10.8"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Crisp corner resize anchor dot */}
          <circle cx="22" cy="14" r="2" fill="#FFFFFF" />
        </svg>
      </span>

      <span className={`font-display ${textClass} font-bold tracking-tight text-slate-900`}>
        Image<span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">Resizer</span>
      </span>
    </span>
  );
}
