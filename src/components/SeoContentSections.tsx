import { ArrowRight, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { SEO_PAGES, type SeoPageConfig } from '../data/seoPages';

interface SeoContentSectionsProps {
  page: SeoPageConfig;
  onNavigate: (path: string) => void;
}

export default function SeoContentSections({ page, onNavigate }: SeoContentSectionsProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const relatedPages = page.relatedPaths
    .map((path) => SEO_PAGES[path])
    .filter((item): item is SeoPageConfig => Boolean(item));

  return (
    <div className="mx-auto max-w-5xl space-y-16 px-4 py-14 sm:px-6 sm:py-20">
      {/* Highlights Strip */}
      <section aria-label="Core optimizer advantages" className="border-y border-slate-200 py-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {page.highlights.map((item) => (
            <div key={item.label}>
              <h3 className="text-sm font-semibold text-slate-900">{item.label}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section aria-labelledby="how-it-works-heading">
        <h2 id="how-it-works-heading" className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {page.howItWorksTitle}
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {page.howItWorksSteps.map((step) => (
            <article
              key={step.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-blue-200"
            >
              <h3 className="text-base font-semibold text-slate-900">{step.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Editorial Context */}
      <section
        aria-labelledby="editorial-heading"
        className="grid grid-cols-1 gap-8 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-10 lg:grid-cols-12 lg:items-center"
      >
        <div className="lg:col-span-7">
          <h2 id="editorial-heading" className="text-2xl font-bold tracking-tight text-slate-900">
            {page.editorialTitle}
          </h2>
          <div className="mt-4 space-y-4 text-base leading-relaxed text-slate-600">
            {page.editorialParagraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <figure className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <img
              src="/src/assets/images/sample_mountain_lake_1798519188549.jpg"
              alt="High-detail alpine lake photograph used to verify lossless-looking image compression quality"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="aspect-video w-full object-cover"
            />
            <figcaption className="border-t border-slate-100 px-4 py-3 text-xs text-slate-600">
              Sample test photograph: crisp sky gradients and pine water reflections let you verify visual fidelity with the split comparison slider.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Visible FAQ Accordion (matched 1:1 with FAQPage JSON-LD) */}
      <section aria-labelledby="faq-heading">
        <div className="max-w-2xl">
          <h2 id="faq-heading" className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Frequently Asked Questions
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Clear answers about format support, quality preservation, target KB sizing, and browser privacy.
          </p>
        </div>

        <div className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
          {page.faqs.map((faq, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div key={faq.question} className="px-5 sm:px-6">
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-4 py-4 text-left text-base font-semibold text-slate-900 transition hover:text-blue-700 cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-blue-600' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                {isOpen && (
                  <div className="pb-5 text-sm leading-relaxed text-slate-600">{faq.answer}</div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Internal Linking to Specialized Tools */}
      {relatedPages.length > 0 && (
        <section aria-labelledby="related-tools-heading">
          <h2 id="related-tools-heading" className="text-xl font-bold tracking-tight text-slate-900">
            More Free Image Optimization Tools
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {relatedPages.map((rel) => (
              <a
                key={rel.path}
                href={rel.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(rel.path);
                }}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-xs"
              >
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 group-hover:text-blue-700">
                    {rel.breadcrumbLabel}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {rel.metaDescription}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
                  Open tool
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
