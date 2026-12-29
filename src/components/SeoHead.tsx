import { useEffect } from 'react';
import type { SeoPageConfig } from '../data/seoPages';

interface SeoHeadProps {
  page: SeoPageConfig | null;
  currentPath: string;
}

function upsertMeta(selector: string, attrName: 'name' | 'property', attrVal: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrVal);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertJsonLd(id: string, data: Record<string, unknown> | null) {
  const existing = document.getElementById(id);
  if (!data) {
    existing?.remove();
    return;
  }
  let script = existing as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

export function SeoHead({ page, currentPath }: SeoHeadProps) {
  useEffect(() => {
    const origin = window.location.origin;
    const canonicalUrl = `${origin}${currentPath === '/' ? '/' : currentPath}`;

    if (!page) {
      document.title = 'Page Not Found (404) – ImageResizer';
      upsertMeta(
        'meta[name="description"]',
        'name',
        'description',
        'The requested page could not be found. Return to the free online image compressor to optimize JPG, PNG, and WebP images.'
      );
      upsertMeta('meta[name="robots"]', 'name', 'robots', 'noindex, follow');
      upsertJsonLd('ld-faq', null);
      upsertJsonLd('ld-breadcrumb', null);
      return;
    }

    document.title = page.title;
    upsertMeta('meta[name="description"]', 'name', 'description', page.metaDescription);
    upsertMeta('meta[name="robots"]', 'name', 'robots', 'index, follow');

    // Canonical link
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    // OpenGraph & Twitter Cards
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', page.title);
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', page.metaDescription);
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', page.title);
    upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', page.metaDescription);

    // WebApplication JSON-LD
    upsertJsonLd('ld-webapp', {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: page.title,
      url: canonicalUrl,
      applicationCategory: 'MultimediaApplication',
      operatingSystem: 'All',
      description: page.metaDescription,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    });

    // BreadcrumbList JSON-LD
    const breadcrumbItems = [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${origin}/`,
      },
    ];
    if (page.path !== '/') {
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: 2,
        name: page.breadcrumbLabel,
        item: canonicalUrl,
      });
    }
    upsertJsonLd('ld-breadcrumb', {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems,
    });

    // FAQPage JSON-LD matching only visible FAQs on the active page
    upsertJsonLd(
      'ld-faq',
      page.faqs.length > 0
        ? {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: page.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
              },
            })),
          }
        : null
    );
  }, [page, currentPath]);

  return null;
}
