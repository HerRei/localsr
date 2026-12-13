/* Catalog facts for the models the guide's estimator can time (names, downloads, app memory
   estimates, device gates), read from the exported app catalog at build time.
   Used by /guide/upscalers/ and Find yours on /models/. Build-time only: it imports the catalog. */
import {
  PRESET_BADGES,
  cleanModelName,
  formatDownload,
  formatDownloadApproxGb,
  formatMemoryEstimate,
  getCatalogModel,
  isLabsModel,
  numericMemoryGb,
} from './guideCatalog';

interface EstOptionSpec {
  key: string;
  catalogId: string;
  labelName?: string;
  selected?: boolean;
  group: 'photo' | 'video';
  approxSize?: boolean;
}

export interface EstCatalogMeta {
  name: string;
  download: string;
  memLabel: string | null;
  memGpuGb: number | null;
  memMacGb: number | null;
  minVram: number | null;
  minUnified: number | null;
  gpuOnly: boolean;
  scales: number[];
}

const EST_OPTION_SPECS: EstOptionSpec[] = [
  { key: 'photo_s', catalogId: 'localsr_quick_x4_v1', group: 'photo' },
  { key: 'photo_m', catalogId: 'localsr_best_x4_v1', group: 'photo' },
  { key: 'span', catalogId: 'span_photo_x4', group: 'photo' },
  { key: 'realplksr', catalogId: 'realplksr_nomoswebphoto_x4', group: 'photo', selected: true },
  { key: 'anime6b', catalogId: 'realesrgan_x4plus_anime_6b', group: 'photo' },
  { key: 'esrgan', catalogId: 'realesrgan_x4plus', labelName: 'Real-ESRGAN ×4 / ×2', group: 'photo' },
  { key: 'swinir', catalogId: 'swinir_m_real_x4_gan', group: 'photo' },
  { key: 'dat2_bhi', catalogId: 'bhi_dat2_real_x4', group: 'photo' },
  { key: 'dat2_rwp', catalogId: 'realwebphoto_v4_dat2_x4', group: 'photo' },
  { key: 'hat_s', catalogId: 'hat_s_x4', group: 'photo' },
  { key: 'hat_l', catalogId: 'hat_l_x4_imagenet', group: 'photo' },
  { key: 'kandinsky_q8', catalogId: 'kandinsky_imagesr_2_q8', labelName: 'Kandinsky ImageSR 2.0 Q8', group: 'photo' },
  { key: 'kandinsky_bf16', catalogId: 'kandinsky_imagesr_2_bf16', labelName: 'Kandinsky ImageSR 2.0 BF16', group: 'photo' },
  { key: 'seedvr2_3b_q4', catalogId: 'seedvr2_3b_q4', labelName: 'SeedVR2 3B Q4', group: 'video', approxSize: true },
  { key: 'flashvsr', catalogId: 'flashvsr_v11', labelName: 'FlashVSR v1.1', group: 'video', approxSize: true },
  { key: 'seedvr2_3b_fp16', catalogId: 'seedvr2_3b', labelName: 'SeedVR2 3B FP16', group: 'video', approxSize: true },
  { key: 'seedvr2_7b_q4', catalogId: 'seedvr2_7b_q4', labelName: 'SeedVR2 7B Q4 / Sharp Q4', group: 'video', approxSize: true },
];

function buildEstSelectOption(spec: EstOptionSpec) {
  const entry = getCatalogModel(spec.catalogId);
  const name = spec.labelName || cleanModelName(entry);
  const dl = spec.approxSize ? formatDownloadApproxGb(entry.size_bytes) : formatDownload(entry.size_bytes);
  const preset = PRESET_BADGES.get(spec.catalogId);
  const tagParts: string[] = [];
  if (spec.catalogId === 'localsr_quick_x4_v1') tagParts.push('Quick');
  else if (spec.catalogId === 'localsr_best_x4_v1') tagParts.push('Quick 6 GB+ / Best CPU');
  else if (preset?.label.startsWith('Best')) tagParts.push('Best');
  else if (preset?.label === 'Illustration Quick') tagParts.push('Illustration Quick');
  if (isLabsModel(entry)) tagParts.push('Labs');
  if (spec.group === 'video') tagParts.unshift('video');
  tagParts.push(dl);
  return {
    key: spec.key,
    selected: Boolean(spec.selected),
    group: spec.group,
    label: `${name} (${tagParts.join(', ')})`,
    catalogMeta: {
      name,
      download: dl,
      memLabel: formatMemoryEstimate(entry),
      memGpuGb: numericMemoryGb(entry).gpuGb,
      memMacGb: numericMemoryGb(entry).macGb,
      minVram: entry.min_vram_gb ?? null,
      minUnified: entry.min_unified_memory_gb ?? null,
      gpuOnly: Boolean(entry.gpu_only) || spec.group === 'video',
      scales: entry.scales && entry.scales.length > 0 ? entry.scales : entry.native_scale ? [entry.native_scale] : [4],
    },
  };
}

export const EST_OPTIONS = EST_OPTION_SPECS.map(buildEstSelectOption);

/** Keyed by estimator model key, as the estimator scripts read it. */
export const EST_CATALOG: Record<string, EstCatalogMeta> = Object.fromEntries(
  EST_OPTIONS.map((o) => [o.key, o.catalogMeta]),
);
