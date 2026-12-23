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

export const softwareApplication = {
  '@type': 'SoftwareApplication',
  '@id': `${SITE_URL}/#app`,
  name: 'LocalSR',
  description:
    'Free, open-source AI image and video upscaler that runs offline on your own computer: upscaling, noise and blur removal, JPEG repair, colour for black-and-white photos and editing with a text prompt.',
  applicationCategory: 'MultimediaApplication',
  applicationSubCategory: 'Image and video upscaler',
  operatingSystem: 'macOS 14 or later, Windows 10 or 11, Linux',
  softwareVersion: version,
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  // LocalSR's own code moved from MIT to the GNU AGPL 3.0 in 0.7.0 (see /terms/).
  license: 'https://www.gnu.org/licenses/agpl-3.0.html',
  url: `${SITE_URL}/`,
  downloadUrl: `${SITE_URL}/download/`,
  releaseNotes: `${SITE_URL}/release-notes/`,
  image: OG_IMAGE.url,
  sameAs: ['https://github.com/HerRei/local-upscale'],
  author: { '@type': 'Person', name: 'Hermes Reisner', url: 'https://hermesreisner.com/' },
};

export const webSite = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: 'LocalSR',
  url: `${SITE_URL}/`,
};

export interface FaqItem {
  question: string;
  /** The answer as shown on the page; may hold links. */
  answerHtml: string;
}

const plain = (s: string) =>
  s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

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
    'Free AI photo upscaler for iPhone and Android that works offline: it upscales photos on the phone itself, with no account and no network access.',
  applicationCategory: 'PhotographyApplication',
  operatingSystem: 'iOS 27 or later, Android 10 or later',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  url: `${SITE_URL}/phone/`,
  sameAs: ['https://apps.apple.com/app/id6837801876'],
  author: { '@type': 'Person', name: 'Hermes Reisner', url: 'https://hermesreisner.com/' },
};
