import { useEffect } from 'react';

interface PageMetaProps {
  title: string;
  description: string;
  noIndex?: boolean;
  jsonLd?: Record<string, unknown>[];
}

export function PageMeta({ title, description, noIndex = false, jsonLd }: PageMetaProps) {
  useEffect(() => {
    document.title = title;
    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) descTag.setAttribute('content', description);

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', description);

    let robotsTag = document.querySelector('meta[name="robots"]');
    if (noIndex) {
      if (!robotsTag) {
        robotsTag = document.createElement('meta');
        robotsTag.setAttribute('name', 'robots');
        document.head.appendChild(robotsTag);
      }
      robotsTag.setAttribute('content', 'noindex, nofollow');
    } else if (robotsTag) {
      robotsTag.remove();
    }
  }, [title, description, noIndex]);

  const serializedJsonLd = jsonLd && jsonLd.length > 0 ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    const existing = document.querySelectorAll('script[data-page-meta-jsonld="true"]');
    existing.forEach((el) => el.remove());

    if (!serializedJsonLd) return;

    const entries = JSON.parse(serializedJsonLd) as Record<string, unknown>[];
    const created = entries.map((entry) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-page-meta-jsonld', 'true');
      script.textContent = JSON.stringify(entry);
      document.head.appendChild(script);
      return script;
    });

    return () => {
      created.forEach((el) => el.remove());
    };
  }, [serializedJsonLd]);

  return null;
}
