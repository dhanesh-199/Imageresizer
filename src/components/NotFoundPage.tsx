import { ArrowLeft } from 'lucide-react';
import { ALL_SEO_PAGE_LIST } from '../data/seoPages';

interface NotFoundPageProps {
  onNavigate: (path: string) => void;
}

export function NotFoundPage({ onNavigate }: NotFoundPageProps) {
  return (
    <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-24">
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-slate-500">
        <ol className="flex items-center gap-2">
          <li>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="hover:text-slate-900"
            >
              Home
            </a>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-slate-800">404 Not Found</li>
        </ol>
      </nav>

      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
        <p className="font-mono text-sm font-semibold text-blue-700">404 Error</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          We couldn’t find that page
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-600">
          The URL you visited does not exist or may have moved. Head back to the main online image
          compressor or choose one of our dedicated optimization tools below.
        </p>

        <div className="mt-6">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:brightness-105"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to ImageResizer
          </a>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-8">
          <h2 className="text-sm font-semibold text-slate-900">Popular Image Tools</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
            {ALL_SEO_PAGE_LIST.filter((p) => p.path !== '/').map((tool) => (
              <a
                key={tool.path}
                href={tool.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(tool.path);
                }}
                className="rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-blue-300 hover:text-blue-700"
              >
                {tool.breadcrumbLabel}
              </a>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
