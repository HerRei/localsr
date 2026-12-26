import releaseData from './release.json';

export interface NavItem {
  label: string;
  href: string;
  matchPrefixes?: string[];
}

export const MAIN_NAV: NavItem[] = [
  { label: 'Overview', href: '/', matchPrefixes: ['/', '/about-the-image/', '/compare/', '/showcase/'] },
  { label: 'Models', href: '/models/', matchPrefixes: ['/models/'] },
  { label: 'Docs', href: '/guide/', matchPrefixes: ['/guide/', '/compatibility/', '/release-notes/', '/whats-new/'] },
  { label: 'Help', href: '/help/', matchPrefixes: ['/help/', '/privacy/', '/terms/', '/press/'] },
  { label: 'Mobile app', href: '/phone/', matchPrefixes: ['/phone/'] },
];

export const MORE_NAV: NavItem[] = [
  { label: 'Download', href: '/download/' },
  { label: 'System requirements', href: '/compatibility/' },
  { label: 'Release notes', href: '/release-notes/' },
  { label: 'Showcase', href: '/showcase/' },
  { label: 'Privacy', href: '/privacy/' },
  { label: 'GitHub', href: 'https://github.com/HerRei/local-upscale' },
];

export const FOOTER_COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'Overview', href: '/' },
      { label: 'Download', href: '/download/' },
      { label: 'Mobile app', href: '/phone/' },
      { label: 'Showcase', href: '/showcase/' },
      { label: 'System requirements', href: '/compatibility/' },
      { label: 'Release notes', href: '/release-notes/' },
    ],
  },
  {
    title: 'Docs',
    links: [
      { label: 'User guide', href: '/guide/' },
      { label: 'Which upscaler for what', href: '/guide/upscalers/' },
      { label: 'Edit with a prompt', href: '/guide/edit/' },
      { label: 'Video', href: '/guide/video/' },
      { label: 'Models', href: '/models/' },
      { label: 'Choose a model', href: '/models/which/' },
      { label: 'LocalSR’s own models', href: '/models/localsr/' },
      { label: 'Add your own model', href: '/help/#custom-model' },
      { label: 'About the examples', href: '/about-the-image/' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Troubleshooting', href: '/help/#troubleshooting' },
      { label: 'Report a problem', href: '/help/#support' },
      { label: 'Verify a download', href: '/download/#verify' },
      { label: 'LocalSR vs Upscayl', href: '/compare/' },
    ],
  },
  {
    title: 'Project',
    links: [
      { label: 'Source on GitHub', href: 'https://github.com/HerRei/local-upscale' },
      { label: 'Privacy', href: '/privacy/' },
      { label: 'Terms and licence', href: '/terms/' },
      { label: 'Press', href: '/press/' },
    ],
  },
] as const;

export const RELEASE = releaseData;

// Windows on ARM demand check. Empty = the line is not rendered anywhere. Set to the GitHub issue URL when the issue exists.
export const WINDOWS_ARM_ISSUE_URL = '';

export function formatMB(bytes: number): string {
  return `${Math.round(bytes / 1_000_000).toLocaleString('en-US')} MB`;
}

export function formatReleaseDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  return `${d} ${months[(m || 1) - 1]} ${y}`;
}

export interface PlatformSummary {
  os: 'macos' | 'windows' | 'linux';
  title: string;
  requirements: string;
  summary: string;
  primaryUrl: string;
  primaryLabel: string;
  primaryAria: string;
  sizeLabel: string;
  secondaryAction?: {
    caption: string;
    label: string;
    aria: string;
    href: string;
    downloadId: string;
  };
  notes: Array<{ text?: string; href?: string; linkLabel?: string; suffix?: string }>;
}

export function getHomePlatforms(): PlatformSummary[] {
  // Ids as release.json has them: the standard builds in platforms, other editions in archives.
  const allEntries = [
    ...(RELEASE.platforms as Array<Record<string, any>>),
    ...(((RELEASE as Record<string, any>).archives ?? []) as Array<Record<string, any>>),
  ];
  const plats = allEntries.filter((p) => p.available !== false);
  const byId = (id: string) => plats.find((p) => p.id === id);
  // No size is shown when release.json has none, rather than a remembered one.
  const sized = (p: Record<string, any> | undefined) => (p?.size_bytes ? ` · ${formatMB(p.size_bytes)}` : '');
  const sizedAria = (p: Record<string, any> | undefined) => (p?.size_bytes ? `, ${formatMB(p.size_bytes)}` : '');

  const mac = byId('macos');
  const macIntelAvail = byId('macos-intel');
  const macIntelDefined = allEntries.find((p) => p.id === 'macos-intel');
  const win = byId('windows');
  const linApp = byId('linux');
  const linDeb = byId('linux-deb');

  const intelLabel = `Download Intel .dmg (Labs)${sized(macIntelAvail)}`;
  const macSecondary = macIntelAvail
    ? {
        caption: 'Intel Mac, macOS 14+ (CPU legacy build)',
        label: intelLabel,
        aria: `${intelLabel} for Intel Mac, LocalSR ${macIntelAvail.version || RELEASE.version}`,
        href: macIntelAvail.download_url,
        downloadId: 'macos-intel',
      }
    : macIntelDefined
      ? {
          caption: 'Intel Mac, macOS 14+ (CPU legacy build, in 0.8.0)',
          label: 'Download Intel .dmg (Labs)',
          aria: 'Download Intel .dmg (Labs) for Intel Mac, coming in LocalSR 0.8.0',
          href: '/download/#in-080',
          downloadId: 'macos-intel',
        }
      : undefined;

  return [
    {
      os: 'macos',
      title: 'macOS',
      requirements: 'Apple Silicon · macOS 14+',
      summary: `${RELEASE.version} · Neural Engine · MPS · CPU fallback`,
      primaryUrl: mac?.download_url ?? '/download/',
      primaryLabel: `Download .dmg${sized(mac)}`,
      primaryAria: `Download LocalSR ${RELEASE.version} for macOS${sizedAria(mac)}`,
      sizeLabel: mac?.size_bytes ? formatMB(mac.size_bytes) : '',
      secondaryAction: macSecondary,
      notes: [],
    },
    {
      os: 'windows',
      title: 'Windows',
      requirements: 'Windows 10 / 11 · x86-64',
      summary: `${RELEASE.version} · CPU backend · unsigned installer`,
      primaryUrl: win?.download_url ?? '/download/',
      primaryLabel: `Download .exe${sized(win)}`,
      primaryAria: `Download LocalSR ${RELEASE.version} for Windows${sizedAria(win)}`,
      sizeLabel: win?.size_bytes ? formatMB(win.size_bytes) : '',
      notes: [
        { text: 'After setup, LocalSR offers the faster engine for your graphics card.' },
        { href: '/download/#parts', linkLabel: 'Offline installers', suffix: ' · for a computer without internet' },
      ],
    },
    {
      os: 'linux',
      title: 'Linux',
      requirements: 'Linux · x86-64 · glibc 2.35+ (Ubuntu 22.04+)',
      summary: `${RELEASE.version} · CPU backend · AppImage`,
      primaryUrl: linApp?.download_url ?? '/download/',
      primaryLabel: `Download .AppImage${sized(linApp)}`,
      primaryAria: `Download LocalSR ${RELEASE.version} for Linux${sizedAria(linApp)}`,
      sizeLabel: linApp?.size_bytes ? formatMB(linApp.size_bytes) : '',
      notes: [
        { text: 'After setup, LocalSR offers the faster engine for your graphics card.' },
        ...(linDeb
          ? [{
              href: linDeb.download_url,
              linkLabel: 'Debian and Ubuntu package (.deb)',
              suffix: sized(linDeb),
            }]
          : []),
        { href: '/download/#parts', linkLabel: 'Offline installers', suffix: ' · for a computer without internet' },
      ],
    },
  ];
}

export function isNavCurrent(pathname: string, item: NavItem): boolean {
  const norm = pathname.endsWith('/') ? pathname : `${pathname}/`;
  if (item.href === '/') {
    return norm === '/' || (item.matchPrefixes?.some((p) => p !== '/' && norm.startsWith(p)) ?? false);
  }
  return item.matchPrefixes?.some((p) => norm.startsWith(p)) ?? norm === item.href;
}
