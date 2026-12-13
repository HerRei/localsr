import rawCatalog from '../../tools/models/catalog.json';

export interface CatalogLicensePart {
  holder?: string;
  license_name: string;
  part: string;
  url?: string;
}

export interface CatalogEntry {
  model_id: string;
  name: string;
  display_name?: string;
  architecture?: string;
  author: string;
  license_name: string;
  license_url?: string;
  licenses?: CatalogLicensePart[];
  source_url?: string;
  description?: string;
  role?: string;
  stage?: string;
  fixes?: string[];
  content?: string[];
  native_scale?: number;
  scales?: number[];
  size_bytes: number;
  files?: number;
  sha256?: string;
  filename?: string;
  vram_estimate_mb?: number;
  peak_vram_bytes?: number;
  peak_memory_bytes?: number;
  support_tier?: string;
  availability?: string;
  commercial_use_allowed?: boolean | null;
  attribution_required?: boolean;
  automated_download_allowed?: boolean;
  preset_eligible?: boolean;
  quality_tier?: number;
  speed_tier?: number;
  speed_factor?: number;
  memory_factor?: number;
  min_unified_memory_gb?: number;
  min_vram_gb?: number;
  quantization?: string;
  family?: string;
  default_steps?: number;
  variant?: string;
  gpu_only?: boolean;
  kind: string;
  edit_kind?: string;
}

const ALL_ENTRIES = (rawCatalog.models as CatalogEntry[]).filter(
  (m) => m.availability !== 'coming_soon',
);

const BY_ID = new Map<string, CatalogEntry>(ALL_ENTRIES.map((m) => [m.model_id, m]));

export const CATALOG_SOURCE: string = rawCatalog.source;

export function getCatalogModel(modelId: string): CatalogEntry {
  const entry = BY_ID.get(modelId);
  if (!entry) {
    throw new Error(`Model "${modelId}" is missing from tools/models/catalog.json`);
  }
  return entry;
}

export function cleanModelName(entry: CatalogEntry): string {
  return (entry.display_name || entry.name).replace(/\s+[—-]\s+Labs$/, '');
}

export function formatDownload(bytes: number): string {
  if (bytes >= 1e9) return `${(bytes / 1e9).toFixed(2)} GB`;
  return `${(bytes / 1e6).toFixed(1)} MB`;
}

export function formatDownloadApproxGb(bytes: number): string {
  return `~${(bytes / 1e9).toFixed(1)} GB`;
}

export function formatScale(entry: CatalogEntry): string {
  if (entry.scales && entry.scales.length > 0) {
    return entry.scales.map((s) => `${s}×`).join(' / ');
  }
  if (entry.native_scale) {
    return `${entry.native_scale}×`;
  }
  return '–';
}

export function formatLicence(entry: CatalogEntry): string {
  if (entry.licenses && entry.licenses.length > 1) {
    return entry.licenses
      .map((part) => {
        const label = part.part === 'vae' ? 'VAE' : part.part;
        return `${part.license_name} (${label})`;
      })
      .join(' and ');
  }
  return entry.license_name;
}

export function estimatePeakGb(bytes: number): number {
  const gib = bytes / 1024 ** 3;
  if (Number.isInteger(gib) && gib > 0 && (gib & (gib - 1)) === 0) return gib;
  return Math.round(bytes / 1e9);
}

/**
 * Memory estimate strictly from catalog fields (`vram_estimate_mb`, or
 * `peak_vram_bytes` / `peak_memory_bytes` for multi-GB photo bundles).
 * Returns null when the catalog carries no memory estimate for the entry.
 */
export function formatMemoryEstimate(entry: CatalogEntry): string | null {
  if (entry.vram_estimate_mb && entry.vram_estimate_mb > 0) {
    const gb = Number((entry.vram_estimate_mb / 1000).toFixed(2));
    return `about ${gb} GB`;
  }
  if (entry.peak_vram_bytes && entry.peak_memory_bytes) {
    const gpuGb = estimatePeakGb(entry.peak_vram_bytes);
    const macGb = estimatePeakGb(entry.peak_memory_bytes);
    return `about ${gpuGb} GB GPU / ${macGb} GB Mac`;
  }
  return null;
}

export function numericMemoryGb(entry: CatalogEntry): {
  gpuGb: number | null;
  macGb: number | null;
} {
  if (entry.vram_estimate_mb && entry.vram_estimate_mb > 0) {
    const gb = Number((entry.vram_estimate_mb / 1000).toFixed(2));
    return { gpuGb: gb, macGb: gb };
  }
  if (entry.peak_vram_bytes && entry.peak_memory_bytes) {
    return {
      gpuGb: estimatePeakGb(entry.peak_vram_bytes),
      macGb: estimatePeakGb(entry.peak_memory_bytes),
    };
  }
  return { gpuGb: null, macGb: null };
}

type PresetTier = 'cpu' | 'igpu_small' | 'igpu_large' | 'dgpu';

/**
 * Mirrors `rankUpscalersForHardware` in LocalSR's `desktop/src/lib/hardwarePreset.ts`
 * so preset tags on `/guide/upscalers/` are computed directly from catalog tiers.
 */
function rankUpscalers(
  pool: CatalogEntry[],
  quality: 'quick' | 'best',
  tier: PresetTier,
  memGb: number,
): CatalogEntry[] {
  const totalBytes = memGb * 1024 ** 3;
  const withinMemory = pool.filter(
    (m) => !m.vram_estimate_mb || m.vram_estimate_mb * 1024 * 1024 <= totalBytes,
  );
  const usable = withinMemory.length > 0 ? withinMemory : pool;

  if (quality === 'quick') {
    if (tier === 'dgpu' && memGb >= 5.5) {
      const fastEnough = usable.filter((m) => (m.speed_factor ?? 0) >= 0.85);
      if (fastEnough.length > 0) {
        return [...fastEnough].sort(
          (a, b) =>
            (b.quality_tier ?? 0) - (a.quality_tier ?? 0) ||
            (b.speed_tier ?? 0) - (a.speed_tier ?? 0) ||
            (b.speed_factor ?? 0) - (a.speed_factor ?? 0) ||
            (a.memory_factor ?? 0) - (b.memory_factor ?? 0) ||
            a.model_id.localeCompare(b.model_id),
        );
      }
    }
    return [...usable].sort(
      (a, b) =>
        (b.speed_tier ?? 0) - (a.speed_tier ?? 0) ||
        (b.speed_factor ?? 0) - (a.speed_factor ?? 0) ||
        (a.memory_factor ?? 0) - (b.memory_factor ?? 0) ||
        a.size_bytes - b.size_bytes ||
        a.model_id.localeCompare(b.model_id),
    );
  }

  let bestPool = usable;
  if (tier === 'cpu') {
    const responsive = usable.filter((m) => (m.speed_factor ?? 0) >= 0.8);
    if (responsive.length > 0) bestPool = responsive;
  }
  return [...bestPool].sort(
    (a, b) =>
      (b.quality_tier ?? 0) - (a.quality_tier ?? 0) ||
      b.size_bytes - a.size_bytes ||
      (b.speed_tier ?? 0) - (a.speed_tier ?? 0) ||
      a.model_id.localeCompare(b.model_id),
  );
}

export interface PresetBadge {
  label: string;
  solid: boolean;
}

/* The released 0.7.4 ships the Best model with a Labs tag (as tools/models/notes.json says for /models/);
   the catalog export on this branch already carries 0.8.0's tier for it. */
const LABS_IN_RELEASE = new Set(['realplksr_nomoswebphoto_x4']);

export function isLabsModel(entry: CatalogEntry): boolean {
  return entry.support_tier === 'labs' || LABS_IN_RELEASE.has(entry.model_id);
}

function computePresetBadges(): Map<string, PresetBadge> {
  const upscalers = ALL_ENTRIES.filter(
    (m) =>
      m.kind === 'image' &&
      m.stage === 'upscale' &&
      m.preset_eligible === true &&
      m.support_tier !== 'labs',
  );

  const photoPool = upscalers.filter((m) => (m.content ?? []).includes('photo'));
  const illusPool = upscalers.filter((m) => (m.content ?? []).includes('illustration'));

  const pick = (pool: CatalogEntry[], q: 'quick' | 'best', tier: PresetTier, memGb: number) =>
    rankUpscalers(pool, q, tier, memGb)[0]?.model_id;

  const photoQuickDgpuLarge = pick(photoPool, 'quick', 'dgpu', 8);
  const photoQuickDgpuSmall = pick(photoPool, 'quick', 'dgpu', 4);
  const photoQuickMac = pick(photoPool, 'quick', 'igpu_large', 16);
  const photoQuickCpu = pick(photoPool, 'quick', 'cpu', 16);

  const photoBestDgpuLarge = pick(photoPool, 'best', 'dgpu', 16);
  const photoBestDgpuSmall = pick(photoPool, 'best', 'dgpu', 4);
  const photoBestMac = pick(photoPool, 'best', 'igpu_large', 16);
  const photoBestCpu = pick(photoPool, 'best', 'cpu', 16);

  const illusQuickDgpu = pick(illusPool, 'quick', 'dgpu', 8);
  const illusQuickMac = pick(illusPool, 'quick', 'igpu_large', 16);
  const illusBestDgpu = pick(illusPool, 'best', 'dgpu', 8);
  const illusBestMac = pick(illusPool, 'best', 'igpu_large', 16);

  const badges = new Map<string, PresetBadge>();

  for (const m of upscalers) {
    const id = m.model_id;
    const roles: string[] = [];
    let solid = false;

    if (id === photoBestDgpuLarge && id === photoBestDgpuSmall && id === photoBestMac) {
      roles.push(id === photoBestCpu ? 'Best' : 'Best (all GPUs and Macs)');
      solid = true;
    } else if (id === photoBestCpu) {
      if (id === photoQuickDgpuLarge && id !== photoQuickMac) {
        roles.push('Quick on 6 GB+ graphics cards; Best on CPU');
      } else {
        roles.push('Best on CPU');
      }
    }

    if (
      id === photoQuickMac &&
      id === photoQuickDgpuSmall &&
      id === photoQuickCpu &&
      !roles.some((r) => r.includes('Quick'))
    ) {
      roles.push(
        id === photoQuickDgpuLarge ? 'Quick' : 'Quick (Macs, <6 GB GPUs, CPU)',
      );
      solid = true;
    }

    if (id === illusQuickDgpu && id === illusQuickMac) {
      roles.push('Illustration Quick');
    }
    if (id === illusBestDgpu && id === illusBestMac) {
      roles.push('Illustration Best');
    }

    if (roles.length > 0) {
      badges.set(id, { label: roles.join('; '), solid });
    }
  }

  return badges;
}

export const PRESET_BADGES = computePresetBadges();
