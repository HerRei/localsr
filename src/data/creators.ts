import mosconAfter from '../assets/creators/moscon-after.webp';
import mosconBefore from '../assets/creators/moscon-before.webp';
import mosconContext from '../assets/creators/moscon-context.webp';

import spiderAfter from '../assets/creators/spider-after.webp';
import spiderBefore from '../assets/creators/spider-before.webp';
import spiderContext from '../assets/creators/spider-context.webp';

import beetleAfter from '../assets/creators/beetle-after.webp';
import beetleBefore from '../assets/creators/beetle-before.webp';
import beetleContext from '../assets/creators/beetle-context.webp';

import puffinAfter from '../assets/creators/puffin-after.webp';
import puffinBefore from '../assets/creators/puffin-before.webp';
import puffinContext from '../assets/creators/puffin-context.webp';

import bearAfter from '../assets/creators/bear-after.webp';
import bearBefore from '../assets/creators/bear-before.webp';
import bearContext from '../assets/creators/bear-context.webp';

import eagleAfter from '../assets/creators/eagle-after.webp';
import eagleBefore from '../assets/creators/eagle-before.webp';
import eagleContext from '../assets/creators/eagle-context.webp';

export interface CreatorLink {
  label: string;
  href: string;
}

export interface CreatorPlate {
  id: string;
  title: string;
  shortTitle: string;
  beforeBadge: string;
  afterBadge: string;
  captionNote: string;
  lightboxMeta: string;
  zoomScale: number;
  afterAlt: string;
  contextAlt: string;
  zoomOrigin: { x: string; y: string };
  pipBox?: string;
  afterImg: typeof mosconAfter;
  beforeImg: typeof mosconBefore;
  contextImg: typeof mosconContext;
}

export interface FeaturedCreator {
  id: string;
  name: string;
  specialty: string;
  location: string;
  blurb: string;
  links: CreatorLink[];
  plates: CreatorPlate[];
}

export const FEATURED_CREATORS: FeaturedCreator[] = [
  {
    id: 'thomas',
    name: 'Thomas Sbampato',
    specialty: 'Wildlife & nature',
    location: 'Switzerland',
    blurb:
      'Swiss wildlife and expedition photographer documenting polar regions, North American bears, raptors, seabirds, and alpine fauna — plus workshops at Fotowerkstatt Kreativ.',
    links: [
      { label: 'sbampato.ch', href: 'https://sbampato.ch/' },
      { label: 'fotowerkstatt-kreativ.ch', href: 'https://fotowerkstatt-kreativ.ch/' },
    ],
    plates: [
      {
        id: 'puffin',
        title: 'Atlantic puffin in evening light',
        shortTitle: 'Atlantic puffin',
        beforeBadge: '540 × 360 web copy',
        afterBadge: 'After · 4×',
        captionNote: 'Upscaled 4× in 1.8 s on Mac · From Nikon D3S RAW master',
        lightboxMeta: '540 × 360 web copy to 2160 × 1440 (from 12 MP Nikon D3S RAW master) · RealPLKSR ×4 · 1.8 s on M1 Pro',
        zoomScale: 2.4,
        afterAlt:
          'Atlantic puffin in golden evening light by Thomas Sbampato, enlarged four times with LocalSR',
        contextAlt: 'Full-frame photograph of Atlantic puffin by Thomas Sbampato',
        zoomOrigin: { x: '48%', y: '46%' },
        afterImg: puffinAfter,
        beforeImg: puffinBefore,
        contextImg: puffinContext,
      },
      {
        id: 'eagle',
        title: 'Bald eagle on spruce spire in mist',
        shortTitle: 'Bald eagle in mist',
        beforeBadge: '660 × 440 RAW crop',
        afterBadge: 'After · 4×',
        captionNote: 'Unscaled telephoto crop enlarged 4× in 4.8 s · Nikon D5 RAW',
        lightboxMeta: 'Unscaled 660 × 440 1:1 telephoto crop from 20.8 MP Nikon D5 RAW to 2640 × 1760 · SCUNet + RealPLKSR ×4 · 4.8 s on M1 Pro',
        zoomScale: 2.5,
        afterAlt:
          'Distant telephoto crop of a bald eagle perched on a spruce treetop in mist by Thomas Sbampato, denoised and enlarged four times with LocalSR',
        contextAlt: 'Full-frame master photograph of bald eagle in mist by Thomas Sbampato',
        zoomOrigin: { x: '51%', y: '34%' },
        pipBox: 'left:62.1%;top:45.3%;width:11.8%;height:11.8%',
        afterImg: eagleAfter,
        beforeImg: eagleBefore,
        contextImg: eagleContext,
      },
      {
        id: 'bear',
        title: 'Brown bear in glacial water, Alaska',
        shortTitle: 'Alaskan brown bear',
        beforeBadge: '540 × 360 web copy',
        afterBadge: 'After · 4×',
        captionNote: 'Upscaled 4× in 0.5 s on Mac · From Nikon D5 RAW master',
        lightboxMeta: '540 × 360 web copy to 2160 × 1440 (from 20.8 MP Nikon D5 RAW master) · LocalSR Photo S ×4 · 0.5 s on M1 Pro',
        zoomScale: 2.4,
        afterAlt:
          'Brown bear standing in Alaskan glacial water by Thomas Sbampato, enlarged four times with LocalSR',
        contextAlt: 'Full-frame photograph of Alaskan brown bear by Thomas Sbampato',
        zoomOrigin: { x: '75%', y: '46%' },
        afterImg: bearAfter,
        beforeImg: bearBefore,
        contextImg: bearContext,
      },
    ],
  },
  {
    id: 'javier',
    name: 'Javier Rupérez',
    specialty: 'Extreme macro',
    location: 'Málaga, Spain',
    blurb:
      'Spanish photographer internationally recognized in extreme macro and artistic microphotography. Using microscope objectives and micrometric focus stacking, he turns insect anatomy into award-winning art.',
    links: [
      { label: 'javier-ruperez.com', href: 'https://www.javier-ruperez.com/' },
      { label: '@quenoteam', href: 'https://www.instagram.com/quenoteam/' },
    ],
    plates: [
      {
        id: 'moscon',
        title: 'Moscón y gotas de agua',
        shortTitle: 'Moscón y gotas',
        beforeBadge: '540 × 360 web copy',
        afterBadge: 'After · 4×',
        captionNote: 'Upscaled 4× in 1.7 s on Mac · From 16-bit macro focus stack',
        lightboxMeta: '540 × 360 web copy to 2160 × 1440 (from 20 MP 16-bit focus stack) · RealPLKSR ×4 · 1.7 s on M1 Pro',
        zoomScale: 2.4,
        afterAlt:
          'Extreme macro of a fly covered in water droplets by Javier Rupérez, enlarged four times with LocalSR',
        contextAlt: 'Full-frame photograph of Moscón y gotas de agua by Javier Rupérez',
        zoomOrigin: { x: '46%', y: '36%' },
        afterImg: mosconAfter,
        beforeImg: mosconBefore,
        contextImg: mosconContext,
      },
      {
        id: 'spider',
        title: 'Jumping spider and water drops',
        shortTitle: 'Jumping spider',
        beforeBadge: '540 × 360 web copy',
        afterBadge: 'After · 4×',
        captionNote: 'Upscaled 4× in 1.7 s on Mac · From 16-bit macro focus stack',
        lightboxMeta: '540 × 360 web copy to 2160 × 1440 (from 17 MP 16-bit focus stack) · RealPLKSR ×4 · 1.7 s on M1 Pro',
        zoomScale: 2.4,
        afterAlt:
          'Extreme macro portrait of a jumping spider crowned with water droplets by Javier Rupérez, enlarged four times with LocalSR',
        contextAlt: 'Full-frame photograph of Jumping spider and water drops by Javier Rupérez',
        zoomOrigin: { x: '48%', y: '28%' },
        afterImg: spiderAfter,
        beforeImg: spiderBefore,
        contextImg: spiderContext,
      },
      {
        id: 'beetle',
        title: 'Taurrhina longiceps',
        shortTitle: 'Taurrhina beetle',
        beforeBadge: '540 × 360 web copy',
        afterBadge: 'After · 4×',
        captionNote: 'Upscaled 4× in 0.5 s on Mac · From 16-bit macro focus stack',
        lightboxMeta: '540 × 360 web copy to 2160 × 1440 (from 21 MP 16-bit focus stack) · LocalSR Photo S ×4 · 0.5 s on M1 Pro',
        zoomScale: 2.4,
        afterAlt:
          'Iridescent green flower beetle Taurrhina longiceps with water drop by Javier Rupérez, enlarged four times with LocalSR',
        contextAlt: 'Full-frame photograph of Taurrhina longiceps by Javier Rupérez',
        zoomOrigin: { x: '52%', y: '38%' },
        afterImg: beetleAfter,
        beforeImg: beetleBefore,
        contextImg: beetleContext,
      },
    ],
  },
];
