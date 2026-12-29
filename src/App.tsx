import { ChevronRight } from 'lucide-react';
import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CompressorWorkspace } from './components/CompressorWorkspace';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { NotFoundPage } from './components/NotFoundPage';
import { SeoHead } from './components/SeoHead';
import { DEFAULT_SETTINGS, SEO_PAGES } from './data/seoPages';
import type { CompressionSettings } from './types/compressor';

const SeoContentSections = lazy(() => import('./components/SeoContentSections'));

class AppErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-center text-slate-900">
          <h1 className="text-2xl font-bold">Something went wrong</h1>
          <p className="mt-2 text-sm text-slate-600">
            Please reload the page to reset the image compressor workspace.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/' || pathname === '/index.html') return '/';
  const cleaned = pathname.replace(/\/+$/, '');
  return cleaned || '/';
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(window.location.pathname)
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: string) => {
    const next = normalizePath(path);
    if (next !== normalizePath(window.location.pathname)) {
      window.history.pushState({}, '', next);
    }
    setCurrentPath(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const pageConfig = SEO_PAGES[currentPath] ?? null;

  const mergedInitialSettings: CompressionSettings = useMemo(() => {
    if (!pageConfig) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...pageConfig.presetSettings };
  }, [pageConfig]);

  const handleTriggerUpload = useCallback(() => {
    if (!pageConfig) {
      navigate('/');
      window.setTimeout(() => {
        fileInputRef.current?.click();
      }, 150);
      return;
    }
    fileInputRef.current?.click();
  }, [pageConfig, navigate]);

  return (
    <AppErrorBoundary>
      <div className="flex min-h-screen flex-col bg-white text-slate-900">
        <SeoHead page={pageConfig} currentPath={currentPath} />

        <Header
          currentPath={currentPath}
          onNavigate={navigate}
          onTriggerUpload={handleTriggerUpload}
        />

        {pageConfig ? (
          <main className="flex-1">
            {/* Hero Section with subtle clean blue-to-purple radial wash */}
            <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/70 via-violet-50/30 to-white pt-8 pb-10 sm:pt-12 sm:pb-14">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 bg-[radial-gradient(ellipse_at_top,_rgba(59,130,246,0.14),_rgba(124,58,237,0.08)_45%,_transparent_75%)]"
              />

              <div className="mx-auto max-w-6xl px-4 sm:px-6">
                {/* Breadcrumb Navigation on dedicated SEO pages */}
                {pageConfig.path !== '/' && (
                  <nav aria-label="Breadcrumb" className="mb-5 flex justify-center">
                    <ol className="flex items-center gap-1.5 text-xs text-slate-600">
                      <li>
                        <a
                          href="/"
                          onClick={(e) => {
                            e.preventDefault();
                            navigate('/');
                          }}
                          className="font-medium hover:text-blue-700"
                        >
                          Home
                        </a>
                      </li>
                      <li aria-hidden="true">
                        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                      </li>
                      <li className="font-semibold text-slate-900" aria-current="page">
                        {pageConfig.breadcrumbLabel}
                      </li>
                    </ol>
                  </nav>
                )}

                <div className="mx-auto max-w-3xl text-center">
                  <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.15]">
                    {pageConfig.h1}
                  </h1>
                  <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                    {pageConfig.heroDescription}
                  </p>
                </div>

                {/* Interactive Compressor Workspace */}
                <div className="mt-8 sm:mt-10">
                  <CompressorWorkspace
                    initialSettings={mergedInitialSettings}
                    dropzoneHint={pageConfig.dropzoneHint}
                    acceptedFormatsLabel={pageConfig.acceptedFormatsLabel}
                    routeKey={pageConfig.path}
                    fileInputRef={fileInputRef}
                  />
                </div>
              </div>
            </section>

            {/* Lazy-loaded below-the-fold SEO content & FAQ */}
            <Suspense
              fallback={
                <div className="mx-auto max-w-5xl px-4 py-12 text-center text-sm text-slate-500">
                  Loading optimization guide…
                </div>
              }
            >
              <SeoContentSections page={pageConfig} onNavigate={navigate} />
            </Suspense>
          </main>
        ) : (
          <div className="flex-1">
            <NotFoundPage onNavigate={navigate} />
          </div>
        )}

        <Footer onNavigate={navigate} />
      </div>
    </AppErrorBoundary>
  );
}
