// Search and sharing data used by both layouts: the share picture and the structured data (JSON-LD).
// The version comes from src/data/release.json, which tools/sync_release.py writes, so it moves with each release.
import releaseData from './release.json';

export const SITE_URL = 'https://localsr.com';

// public/assets/og.png: 1200 x 630, the alt text says what is written on it.
export const OG_IMAGE = {
  url: `${SITE_URL}/assets/og.png`,
  width: 1200,
  height: 630,
  alt: 'LocalSR. Image and video restoration, on your computer. Free for macOS, Windows and Linux.',
};

const version = String(releaseData.version).replace(/^v/, '');

export const authorPerson = {
  '@type': 'Person',
  '@id': `${SITE_URL}/#author`,
  name: 'Hermes Reisner',
  url: 'https://hermesreisner.com/',
  sameAs: ['https://github.com/HerRei'],
};

export const softwareApplication = {
  '@type': 'SoftwareApplication',
  '@id': `${SITE_URL}/#app`,
  name: 'LocalSR',
  description:
    'Free, open-source AI image and video upscaler that runs 100% offline on macOS, Windows and Linux: 2x-4x photo and 4K video upscaling, noise and motion-blur removal, B&W colourisation, RAW to 16-bit Linear DNG, Lightroom and Photoshop plugins, prompt editing and Expand outpainting.',
  applicationCategory: 'MultimediaApplication',
  applicationSubCategory: 'AI image and video upscaler',
  operatingSystem: 'macOS 14 or later, Windows 10 or 11 (64-bit), Linux (64-bit, glibc 2.35+)',
  softwareVersion: version,
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  // LocalSR's own code moved from MIT to the GNU AGPL 3.0 in 0.7.0 (see /terms/).
  license: 'https://www.gnu.org/licenses/agpl-3.0.html',
  url: `${SITE_URL}/`,
  downloadUrl: `${SITE_URL}/download/`,
  releaseNotes: `${SITE_URL}/release-notes/`,
  softwareRequirements: `${SITE_URL}/compatibility/`,
  image: OG_IMAGE.url,
  screenshot: `${SITE_URL}/assets/pro/app-070-dark.webp`,
  featureList: [
    'Offline 2x, 3x and 4x AI photo and video upscaling',
    'Apple Silicon Neural Engine, NVIDIA CUDA, AMD ROCm, Intel Arc XPU and DirectML acceleration',
    'Camera noise removal, motion deblurring, JPEG artifact repair, face restoration and B&W colourisation',
    'Camera RAW input with 16-bit Linear DNG export and Lightroom Classic & Photoshop plugins',
    'Local text-prompt photo editing and Expand edge outpainting',
    'Video frame interpolation (RIFE), Live 2x on Apple Silicon, deinterlacing, stabilisation and lossless audio passthrough',
  ],
  sameAs: [
    'https://github.com/HerRei/local-upscale',
    'https://github.com/HerRei/localsr-models',
  ],
  author: { '@id': `${SITE_URL}/#author` },
};

export const webSite = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: 'LocalSR',
  url: `${SITE_URL}/`,
  publisher: { '@id': `${SITE_URL}/#author` },
};

export interface FaqItem {
  question: string;
  /** The answer as shown on the page; may hold links. */
  answerHtml: string;
}

const plain = (s: string) =>
  s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

// Note: Google retired FAQ rich results in May 2026; retained as accurate Schema.org entity markup for visible FAQs.
export function faqPage(items: FaqItem[], pageUrl: string) {
  return {
    '@type': 'FAQPage',
    '@id': `${pageUrl}#faq`,
    mainEntity: items.map((q) => ({
      '@type': 'Question',
      name: q.question,
      acceptedAnswer: { '@type': 'Answer', text: plain(q.answerHtml) },
    })),
  };
}

const BREADCRUMB_LABELS: Record<string, string> = {
  '/about-the-image/': 'About the examples',
  '/compare/': 'LocalSR vs Upscayl',
  '/compatibility/': 'System requirements',
  '/download/': 'Download',
  '/guide/': 'User guide',
  '/guide/edit/': 'Edit & Expand',
  '/guide/upscalers/': 'Which upscaler for what',
  '/guide/video/': 'Video',
  '/help/': 'Help',
  '/models/': 'Models',
  '/models/localsr/': 'Photo S & Photo M',
  '/models/which/': 'Choose a model',
  '/phone/': 'Mobile app',
  '/press/': 'Press',
  '/privacy/': 'Privacy',
  '/release-notes/': 'Release notes',
  '/showcase/': 'Showcase',
  '/terms/': 'Terms and licence',
};

/** Generates a Google-supported BreadcrumbList JSON-LD node for any canonical subpage. */
export function breadcrumbForCanonical(canonicalUrl: string): object | null {
  if (!canonicalUrl.startsWith(SITE_URL)) return null;
  const path = canonicalUrl.slice(SITE_URL.length) || '/';
  if (path === '/' || path.startsWith('/whats-new/')) return null;

  const segments = path.split('/').filter(Boolean);
  const items: Array<{ '@type': 'ListItem'; position: number; name: string; item: string }> = [
    { '@type': 'ListItem', position: 1, name: 'LocalSR', item: `${SITE_URL}/` },
  ];

  let acc = '/';
  segments.forEach((seg, idx) => {
    acc += `${seg}/`;
    items.push({
      '@type': 'ListItem',
      position: idx + 2,
      name: BREADCRUMB_LABELS[acc] ?? seg,
      item: `${SITE_URL}${acc}`,
    });
  });

  return {
    '@type': 'BreadcrumbList',
    '@id': `${canonicalUrl}#breadcrumb`,
    itemListElement: items,
  };
}

/** One JSON-LD script body; nodes share one @graph. `<` is escaped so no text can close the script tag. */
export function jsonLdGraph(...nodes: object[]): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c');
}

// LocalSR Mobile, as /phone/ describes it.
export const mobileApplication = {
  '@type': 'MobileApplication',
  '@id': `${SITE_URL}/phone/#app`,
  name: 'LocalSR Mobile',
  description:
    'Free offline AI photo upscaler for iPhone and Android: enlarges photos 4x (up to 48 MP from 12 MP) directly on the phone with zero network requests and no account.',
  applicationCategory: 'PhotographyApplication',
  operatingSystem: 'iOS 27 or later, Android 10 or later',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  license: 'https://opensource.org/license/mit',
  url: `${SITE_URL}/phone/`,
  downloadUrl: 'https://apps.apple.com/app/id6837801876',
  screenshot: `${SITE_URL}/assets/phone/02_compare.webp`,
  featureList: [
    'On-device 2x and 4x AI photo upscaling up to 48 MP',
    'Batch queue of up to 20 photos at once',
    'Zero network requests and no internet permission on Android',
  ],
  sameAs: [
    'https://apps.apple.com/app/id6837801876',
    'https://github.com/HerRei/local-upscale/tree/main/mobile',
  ],
  author: { '@id': `${SITE_URL}/#author` },
};
