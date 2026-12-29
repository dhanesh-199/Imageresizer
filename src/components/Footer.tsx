import { ALL_SEO_PAGE_LIST } from '../data/seoPages';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  const formatTools = ALL_SEO_PAGE_LIST.filter((p) =>
    ['/compress-jpg', '/compress-png', '/compress-webp', '/jpg-to-webp', '/png-to-jpg'].includes(
      p.path
    )
  );
  const sizeTools = ALL_SEO_PAGE_LIST.filter((p) =>
    [
      '/compress-image-to-50kb',
      '/compress-image-to-100kb',
      '/compress-image-to-200kb',
      '/bulk-image-compressor',
    ].includes(p.path)
  );

  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <a
              href="/"
              onClick={(e) => handleLink(e, '/')}
              className="inline-flex items-center transition-opacity hover:opacity-90"
            >
              <BrandLogo size="sm" />
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600">
              Free browser-based image optimizer for JPG, JPEG, PNG, and WebP files. Reduce image
              file size fast without uploading photos to any server.
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold tracking-wide text-slate-900">
              Format Optimizers
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              {formatTools.map((tool) => (
                <li key={tool.path}>
                  <a
                    href={tool.path}
                    onClick={(e) => handleLink(e, tool.path)}
                    className="transition hover:text-blue-700"
                  >
                    {tool.breadcrumbLabel}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold tracking-wide text-slate-900">
              Target Size &amp; Batch Tools
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              {sizeTools.map((tool) => (
                <li key={tool.path}>
                  <a
                    href={tool.path}
                    onClick={(e) => handleLink(e, tool.path)}
                    className="transition hover:text-blue-700"
                  >
                    {tool.breadcrumbLabel}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} ImageResizer – Free Online Image Compressor &amp; Resizer.</p>
          <div className="flex items-center gap-4">
            <a href="/sitemap.xml" className="hover:text-slate-800">
              Sitemap
            </a>
            <a href="/robots.txt" className="hover:text-slate-800">
              Robots
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
