/* Timing anchors and hardware classes for the guide's time & hardware estimator.
   One source for the estimator on /guide/upscalers/ and the time lines of Find yours on /models/.
   Pure data plus arithmetic (no catalog import), so a client script can import it directly. */

export interface EstPerfTiled {
  kind: 'tiled';
  rx_s_per_in_mp: number;
  m1_s_per_in_mp: number;
  m1_gpu_s_per_in_mp: number;
  cpu_lap_s_per_in_mp?: number;
  ane: boolean;
  measured_m1: string;
  measured_rx: string;
}

export interface EstPerfKandinsky {
  kind: 'kandinsky';
  rx_tile_s: number;
  m1_tile_s: number;
  unmeasured?: boolean;
  measured_m1: string;
  measured_rx: string;
}

export interface EstPerfVideo {
  kind: 'video_temporal';
  m1_1080p_frame_s: number;
  measured_m1: string;
  measured_rx: string;
}

export type EstPerf = EstPerfTiled | EstPerfKandinsky | EstPerfVideo;

export interface HwClass {
  label: string;
  kind: 'gpu' | 'mac' | 'cpu';
  vram?: number;
  unified?: number;
  ram?: number;
  ratio: number;
  measured: boolean;
  derived?: boolean;
}

export const EST_PERF: Record<string, EstPerf> = {
  photo_s: {
    kind: 'tiled',
    rx_s_per_in_mp: 0.128 / 0.065536,
    m1_s_per_in_mp: 0.358,
    m1_gpu_s_per_in_mp: 0.598,
    cpu_lap_s_per_in_mp: 3.001,
    ane: true,
    measured_m1: 'Measured on Apple M1 Pro 16 GB (Neural Engine, 5-run median 0.358 s/MP, 13 Dec 2026).',
    measured_rx: 'Measured on AMD RX 9060 XT 16 GB (0.128 s per 256×256 tile, 12–13 Dec 2026).',
  },
  photo_m: {
    kind: 'tiled',
    rx_s_per_in_mp: 0.142 / 0.065536,
    m1_s_per_in_mp: 0.485,
    m1_gpu_s_per_in_mp: 0.85,
    ane: true,
    measured_m1: 'Measured on Apple M1 Pro 16 GB (Neural Engine, 0.485 s/MP, Nov–Dec 2026).',
    measured_rx: 'Measured on AMD RX 9060 XT 16 GB (0.142 s per 256×256 tile, 12–13 Dec 2026).',
  },
  span: {
    kind: 'tiled',
    rx_s_per_in_mp: 0.134 / 0.065536,
    m1_s_per_in_mp: 0.0255208333 * 16,
    m1_gpu_s_per_in_mp: 0.834 * 16 * 0.12,
    ane: true,
    measured_m1: 'Measured on Apple M1 Pro 16 GB (Neural Engine rate ~0.41 s/input MP).',
    measured_rx: 'Measured on AMD RX 9060 XT 16 GB (0.134 s per 256×256 tile, 12–13 Dec 2026).',
  },
  realplksr: {
    kind: 'tiled',
    rx_s_per_in_mp: 0.245 / 0.065536,
    m1_s_per_in_mp: 6.286,
    m1_gpu_s_per_in_mp: 7.683,
    cpu_lap_s_per_in_mp: 76.552,
    ane: true,
    measured_m1: 'Measured on Apple M1 Pro 16 GB (Neural Engine, 5-run median 6.286 s/MP, 13 Dec 2026).',
    measured_rx: 'Measured on AMD RX 9060 XT 16 GB (0.245 s per 256×256 tile, 12–13 Dec 2026).',
  },
  anime6b: {
    kind: 'tiled',
    rx_s_per_in_mp: 0.209 / 0.065536,
    m1_s_per_in_mp: 1.92,
    m1_gpu_s_per_in_mp: 4.2,
    ane: true,
    measured_m1: 'Measured on Apple M1 Pro 16 GB (Neural Engine, 1.5 s on 0.79 MP, 24 Oct 2026).',
    measured_rx: 'Measured on AMD RX 9060 XT 16 GB (0.209 s per 256×256 tile, 12–13 Dec 2026).',
  },
  esrgan: {
    kind: 'tiled',
    rx_s_per_in_mp: 0.426 / 0.065536,
    m1_s_per_in_mp: 13.5,
    m1_gpu_s_per_in_mp: 17.1,
    ane: true,
    measured_m1: 'Scaled from RX 9060 XT measured tile time via LocalSR hardware-tier ratio (0.38× M1 Pro GPU).',
    measured_rx: 'Measured on AMD RX 9060 XT 16 GB (0.426 s per 256×256 tile, 12–13 Dec 2026).',
  },
  swinir: {
    kind: 'tiled',
    rx_s_per_in_mp: 2.641 / 0.065536,
    m1_s_per_in_mp: 62.0,
    m1_gpu_s_per_in_mp: 62.0,
    ane: false,
    measured_m1: 'Scaled from RX 9060 XT measured tile time and M1 Pro transformer throughput.',
    measured_rx: 'Measured on AMD RX 9060 XT 16 GB (2.641 s per 256×256 tile, 12–13 Dec 2026).',
  },
  dat2_bhi: {
    kind: 'tiled',
    rx_s_per_in_mp: 3.673 / 0.065536,
    m1_s_per_in_mp: 73.0,
    m1_gpu_s_per_in_mp: 73.0,
    ane: false,
    measured_m1: 'Measured on Apple M1 Pro 16 GB Metal (~73 s/MP).',
    measured_rx: 'Measured on AMD RX 9060 XT 16 GB (3.673 s per 256×256 tile, 12–13 Dec 2026).',
  },
  dat2_rwp: {
    kind: 'tiled',
    rx_s_per_in_mp: 3.675 / 0.065536,
    m1_s_per_in_mp: 73.0,
    m1_gpu_s_per_in_mp: 73.0,
    ane: false,
    measured_m1: 'Matched to measured DAT2 ×4 architecture on Apple M1 Pro 16 GB (~73 s/MP).',
    measured_rx: 'Measured on AMD RX 9060 XT 16 GB (3.675 s per 256×256 tile, 12–13 Dec 2026).',
  },
  hat_s: {
    kind: 'tiled',
    rx_s_per_in_mp: 4.422 / 0.065536,
    m1_s_per_in_mp: 68.0,
    m1_gpu_s_per_in_mp: 68.0,
    ane: false,
    measured_m1: 'Scaled from RX 9060 XT measured tile time via LocalSR hardware-tier ratios.',
    measured_rx: 'Measured on AMD RX 9060 XT 16 GB (4.422 s per 256×256 tile, 12–13 Dec 2026).',
  },
  hat_l: {
    kind: 'tiled',
    rx_s_per_in_mp: 3.7 / 0.049152,
    m1_s_per_in_mp: 115.0,
    m1_gpu_s_per_in_mp: 115.0,
    ane: false,
    measured_m1: 'Scaled from uncontended RX 9060 XT fp32 measurement (3.7 s per 256×192 on Choose a model).',
    measured_rx: 'Measured on AMD RX 9060 XT 16 GB (3.7 s uncontended 256×192; 10.57 s when sharing GPU memory).',
  },
  kandinsky_q8: {
    kind: 'kandinsky',
    rx_tile_s: 10.07,
    m1_tile_s: 28.7,
    measured_m1: 'Measured on Apple M1 Pro 16 GB (28.7 s per 1024×1024 output tile, 29 Nov 2026).',
    measured_rx: 'Measured on AMD RX 9060 XT 16 GB (10.07–10.08 s per 1024×1024 output tile, 12–13 Dec 2026).',
  },
  kandinsky_bf16: {
    kind: 'kandinsky',
    rx_tile_s: 10.08,
    m1_tile_s: 34.0,
    unmeasured: true,
    measured_m1: 'The benchmark ran the Q8 weights (order-of-magnitude projection from Q8; requires ≥24 GB Mac).',
    measured_rx: 'The benchmark ran the Q8 weights (projected near Q8 BF16-compute tile time on ≥16 GB VRAM).',
  },
  seedvr2_3b_q4: {
    kind: 'video_temporal',
    m1_1080p_frame_s: 36.0,
    measured_m1: 'LocalSR cold-start M1 Pro baseline (36 s per 1080p target frame; multi-device matrix not measured yet).',
    measured_rx: 'Scaled from LocalSR M1 Pro baseline via 16 GB GPU ratio (0.38×; multi-device matrix not measured yet).',
  },
  flashvsr: {
    kind: 'video_temporal',
    m1_1080p_frame_s: 42.0,
    measured_m1: 'LocalSR cold-start M1 Pro baseline (42 s per 1080p target frame; multi-device matrix not measured yet).',
    measured_rx: 'Scaled from LocalSR M1 Pro baseline via 16 GB GPU ratio (0.38×; multi-device matrix not measured yet).',
  },
  seedvr2_3b_fp16: {
    kind: 'video_temporal',
    m1_1080p_frame_s: 44.0,
    measured_m1: 'LocalSR cold-start baseline (44 s per 1080p target frame; multi-device matrix not measured yet).',
    measured_rx: 'Scaled from LocalSR baseline via 16 GB GPU ratio (0.38×; multi-device matrix not measured yet).',
  },
  seedvr2_7b_q4: {
    kind: 'video_temporal',
    m1_1080p_frame_s: 68.0,
    measured_m1: 'LocalSR cold-start baseline (68 s per 1080p target frame; requires ≥24 GB Mac; not measured yet).',
    measured_rx: 'Scaled from LocalSR baseline via 16 GB GPU ratio (0.38×; multi-device matrix not measured yet).',
  },
};

export const HW_CLASSES: Record<string, HwClass> = {
  rx9060xt: { label: 'AMD Radeon RX 9060 XT 16 GB', kind: 'gpu', vram: 16, ratio: 0.38, measured: true },
  m1pro: { label: 'Apple M1 Pro 16 GB', kind: 'mac', unified: 16, ratio: 1.0, measured: true },
  m_base8: { label: 'Apple M1–M4 Base 8 GB', kind: 'mac', unified: 8, ratio: 1.45, measured: false },
  m_max36: { label: 'Apple M3 / M4 Max 36 GB+', kind: 'mac', unified: 36, ratio: 0.43, measured: false },
  gpu16: { label: 'Discrete GPU (16 GB+ VRAM)', kind: 'gpu', vram: 16, ratio: 0.38, measured: false },
  gpu8: { label: 'Discrete GPU (8 GB VRAM)', kind: 'gpu', vram: 8, ratio: 0.76, measured: false },
  gpu4: { label: 'Discrete GPU (4 GB VRAM)', kind: 'gpu', vram: 4, ratio: 1.15, measured: false },
  cpu_desk: { label: 'Desktop CPU (Intel / AMD)', kind: 'cpu', ram: 32, ratio: 6.5, measured: false },
  cpu_lap: { label: 'Laptop CPU (CPU-only mode)', kind: 'cpu', ram: 16, ratio: 9.8, measured: false, derived: true },
};

/* ----- Photo-time arithmetic for Find yours on /models/ -----
   Same formulas as the estimator script on /guide/upscalers/ (single photo only). */

export interface EstGateMeta {
  name: string;
  minVram: number | null;
  minUnified: number | null;
  gpuOnly: boolean;
}

export type EstBasis = 'Measured' | 'Scaled' | 'Derived';

export type PhotoEstimate =
  | { runs: true; seconds: number; basis: EstBasis }
  | { runs: false; reason: string };

export function tileAxisCount(len: number, tile: number, stride: number): number {
  if (len <= tile) return 1;
  return 1 + Math.ceil((len - tile) / stride);
}

export function formatUnitRange(secCenter: number): string {
  const low = secCenter * 0.75;
  const high = secCenter * 1.35;
  const MINUTE = 60;
  const HOUR = 3600;
  const DAY = 86400;
  const roundNice = (x: number): number => {
    if (x < 10) return Math.max(0.1, Math.round(x * 10) / 10);
    if (x < 100) return Math.round(x);
    if (x < 1000) return Math.round(x / 5) * 5;
    return Math.round(x / 10) * 10;
  };
  if (secCenter < 1.5) return 'under 2 seconds';
  if (secCenter < 90) return `~${Math.max(1, Math.round(low))} to ${Math.max(2, Math.round(high))} seconds`;
  if (secCenter < 90 * MINUTE) return `~${roundNice(low / MINUTE)} to ${roundNice(high / MINUTE)} minutes`;
  if (secCenter < 36 * HOUR) return `~${roundNice(low / HOUR)} to ${roundNice(high / HOUR)} hours`;
  return `~${roundNice(low / DAY)} to ${roundNice(high / DAY)} days`;
}

/** Wall-clock centre for one photo of w × h px at the given scale, or why it will not run. */
export function estimatePhoto(
  modelKey: string,
  hwKey: string,
  w: number,
  h: number,
  scale: 1 | 2 | 4,
  gate: EstGateMeta,
): PhotoEstimate | null {
  const perf = EST_PERF[modelKey];
  const hw = HW_CLASSES[hwKey];
  if (!perf || !hw || perf.kind === 'video_temporal') return null;

  if (gate.gpuOnly && hw.kind === 'cpu') {
    return { runs: false, reason: 'does not run on CPU' };
  }
  if (hw.kind === 'gpu' && gate.minVram && (hw.vram ?? 0) < gate.minVram) {
    return { runs: false, reason: `needs ${gate.minVram} GB VRAM` };
  }
  if (hw.kind === 'mac' && gate.minUnified && (hw.unified ?? 0) < gate.minUnified) {
    return { runs: false, reason: `needs ${gate.minUnified} GB unified memory` };
  }
  if (scale === 1 && perf.kind !== 'kandinsky') return null;

  const inMp = (w * h) / 1e6;
  const outMp = (w * scale * h * scale) / 1e6;

  if (perf.kind === 'tiled') {
    let sPerInMp = perf.m1_gpu_s_per_in_mp * hw.ratio;
    let basis: EstBasis = 'Scaled';
    if (hwKey === 'rx9060xt') {
      sPerInMp = perf.rx_s_per_in_mp;
      basis = 'Measured';
    } else if (hwKey === 'm1pro') {
      sPerInMp = perf.m1_s_per_in_mp;
      basis = perf.measured_m1.startsWith('Measured') ? 'Measured' : 'Scaled';
    } else if (hwKey === 'cpu_lap' && perf.cpu_lap_s_per_in_mp) {
      sPerInMp = perf.cpu_lap_s_per_in_mp;
      basis = 'Measured';
    } else if (hw.kind === 'mac' && perf.ane) {
      sPerInMp = perf.m1_s_per_in_mp * hw.ratio;
    } else if (hw.derived) {
      basis = 'Derived';
    }
    const scaleFactor = modelKey === 'esrgan' && scale === 2 ? 0.36 : 1.0;
    const saveSec = 0.066 * outMp * (hw.kind === 'cpu' ? 1.4 : 1.0);
    return { runs: true, seconds: inMp * sPerInMp * scaleFactor + saveSec, basis };
  }

  const lqTile = Math.floor(1024 / scale);
  const stride = Math.floor((lqTile * 3) / 4);
  const tiles = tileAxisCount(w, lqTile, stride) * tileAxisCount(h, lqTile, stride);
  let tileSec: number;
  let basis: EstBasis;
  if (hwKey === 'rx9060xt') {
    tileSec = perf.rx_tile_s;
    basis = 'Measured';
  } else if (hwKey === 'm1pro') {
    tileSec = perf.m1_tile_s;
    basis = 'Measured';
  } else {
    const streamPenalty = hw.kind === 'gpu' && (hw.vram ?? 0) < 8 ? 1.35 : 1.0;
    tileSec = perf.m1_tile_s * hw.ratio * streamPenalty;
    basis = hw.derived ? 'Derived' : 'Scaled';
  }
  return { runs: true, seconds: tiles * tileSec + 0.066 * outMp, basis };
}
