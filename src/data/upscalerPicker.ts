/* Measured picks for the upscaler guide: 12 subjects × condition × hardware tier.
   One source for the quick picker on /guide/upscalers/ and the question flow on /guide/upscalers/find/.
   Pure data (no catalog import), so a client script can import it directly. */

export type PickerCondition = 'clean' | 'damaged' | 'already_upscaled';
export type PickerTier = 'high' | 'mid' | 'cpu';

export interface PickerEntry {
  model: string;
  why: string;
  /** HTML (<strong> only) */
  runner: string;
  watch: string;
}

export interface PickerSubject {
  jump: string;
  jumpText: string;
  /** HTML (<strong> only) */
  fixes: string;
  clean: Record<PickerTier, PickerEntry>;
  damaged: Record<PickerTier, PickerEntry>;
  already_upscaled: Record<PickerTier, PickerEntry>;
}

export const PICKER = {
  buildings: {
    jump: '#ev-architecture',
    jumpText: 'See the skyscraper & masonry crop below',
    fixes: 'Tick <strong>Blur</strong> (NAFNet) first if camera shake is present; tick <strong>Text</strong> if shop signs appear on the facade.',
    clean: {
      high: {
        model: 'HAT-L ×4 ImageNet (glass/lines), DAT2 ×4 BHI Real (stone/concrete)',
        why: 'On clean curtain-wall geometry, HAT-L kept every perspective mullion straight (27.21 dB, LPIPS 0.0618 #1) and was the only model that drew Speyer Cathedral’s dormer louver as separate slats. On rough stone or concrete, DAT2 ×4 BHI Real and RealWebPhoto v4 keep authentic mortar grit.',
        runner: '<strong>RealPLKSR ×4 NomosWebPhoto (Best)</strong>: 0.25 s/tile on RX 9060 XT (6.3 s/MP on M1 Pro Neural Engine), 15× faster than DAT2.',
        watch: 'Do not feed an 8 × 8-blocked JPEG straight into HAT-L without FBCNN JPEG cleanup first.',
      },
      mid: {
        model: 'DAT2 ×4 BHI Real (or HAT-S ×4 on pure glass lines)',
        why: 'Fits inside 4–8 GB GPUs and 8 GB Macs (about 2–4 GB app memory estimate) while keeping straight architectural geometry and stone mortar.',
        runner: '<strong>RealPLKSR ×4 NomosWebPhoto (Best)</strong>: Best preset on all GPUs and Macs, 15× faster.',
        watch: 'Kandinsky ImageSR 2.0 does not run on 8 GB Macs or Windows DirectML cards.',
      },
      cpu: {
        model: 'LocalSR Photo M (Best preset on CPU)',
        why: 'Photo M keeps clean architectural geometry without invented hardware at ~15× higher CPU speed than RealPLKSR and ~150× higher speed than DAT2.',
        runner: '<strong>RealPLKSR ×4 NomosWebPhoto</strong>: sharper stone & mortar if you can wait ~1–2 min per megapixel on CPU.',
        watch: 'Avoid heavy transformers (HAT-L, DAT2) on large CPU batches; Kandinsky is GPU/Apple-Silicon only.',
      },
    },
    damaged: {
      high: {
        model: 'Kandinsky ImageSR 2.0 (Balanced on modern glass, Faithful on historic stone)',
        why: 'When 8 × 8 JPEG blocks wipe out fine mullions (arch_glass/deg), Kandinsky Balanced (DISTS 0.1021) rebuilds continuous curtain walls where classical models blur or tile blocks. Switch to Faithful (c=0) on historic masonry so sandstone is not paved in modern red brick.',
        runner: '<strong>FBCNN JPEG artifacts fix, then DAT2 ×4 BHI Real</strong>: 3× faster and zero restyled AC fans.',
        watch: 'Never use Kandinsky Creative (c=8) on historic buildings; check window units and shop signs at 1:1.',
      },
      mid: {
        model: 'FBCNN JPEG artifacts fix, then RealPLKSR ×4 NomosWebPhoto (or DAT2 ×4 BHI Real)',
        why: 'Cleaning 8 × 8 blocks with FBCNN first lets RealPLKSR or DAT2 sharpen facades cleanly on 8 GB Macs and DirectML cards (4–8 GB CUDA/ROCm cards can also stream Kandinsky Q8).',
        runner: '<strong>SwinIR ×4 Real</strong>: strong single-step deblocking on noisy dark storefronts (2.64 s/tile).',
        watch: 'Real-ESRGAN ×4 erases dense perspective mullions into grey plastic slabs.',
      },
      cpu: {
        model: 'LocalSR Photo M (with Light/Medium JPEG artifacts fix if blocky)',
        why: 'Fastest CPU path (~3–5 s/MP on desktop CPUs) that keeps window grids straight without GAN window-melting.',
        runner: '<strong>RealPLKSR ×4 NomosWebPhoto</strong>: crisper facade micro-contrast for single photos.',
        watch: 'Kandinsky is unavailable on CPU.',
      },
    },
    already_upscaled: {
      high: {
        model: 'Kandinsky ImageSR 2.0 (1× Balanced)',
        why: 'On soft, already-upscaled architecture (arch_glass, arch_conjunto, arch_speyer at 1×), Kandinsky 1× Balanced improved DISTS on all three and won 3 of 3 in the blind check, sharpening window grids and stonework in 1–2 tiles per megapixel; 1× Faithful barely changes the photo.',
        runner: '<strong>1× Blur (NAFNet) + JPEG artifacts (FBCNN)</strong>: fast non-generative cleanup when shop signs must stay verbatim.',
        watch: 'Inspect shop lettering at 1:1 (the Text step does nothing at Same size).',
      },
      mid: {
        model: '1× Blur (NAFNet) or JPEG artifacts (FBCNN), or Kandinsky Q8 1× Balanced on CUDA/ROCm',
        why: '8 GB Macs and DirectML cards cannot load Kandinsky; 1× NAFNet/FBCNN cleans shake and blockiness at native resolution, while 4–8 GB CUDA/ROCm cards can stream Kandinsky Q8.',
        runner: '<strong>Natural sharpen</strong>: finish step that makes edges crisper and is built not to add bright rims.',
        watch: 'Do not run NAFNet GoPro Deblur on already-crisp line drawings.',
      },
      cpu: {
        model: '1× JPEG artifacts (FBCNN) or Noise at Light (SCUNet Color)',
        why: 'Cleans compression blocks at full size on CPU without generative redrawing.',
        runner: '<strong>1× Blur (NAFNet REDS)</strong>: for camera-shaken building photos (slow on CPU).',
        watch: 'Kandinsky 1× does not run on CPU.',
      },
    },
  },
  portraits: {
    jump: '#ev-portraits',
    jumpText: 'See the portrait identity comparison below',
    fixes: 'Optional <strong>Faces</strong> (LocalSR Faces, Labs) only when eyes are severely blurred; avoid Real-ESRGAN without face restoration.',
    clean: {
      high: {
        model: 'DAT2 ×4 RealWebPhoto v4',
        why: 'Won DISTS on all three clean studio portraits (0.0650–0.0998), preserving real skin pores, iris colour, eyelid creases, moles, and stray hairs with zero identity drift.',
        runner: '<strong>RealPLKSR ×4 NomosWebPhoto (Best)</strong>: close to DAT2 on two of the three clean portraits, in 0.25 s per tile (15× faster).',
        watch: 'Kandinsky Balanced and Creative added crow’s-feet, forehead lines, and coarse pores, making subjects look older.',
      },
      mid: {
        model: 'RealPLKSR ×4 NomosWebPhoto (Best)',
        why: 'Runs fast on 4–8 GB GPUs and 8 GB Apple Silicon Neural Engine (6.3 s/MP on M1 Pro) with natural skin texture.',
        runner: '<strong>DAT2 ×4 RealWebPhoto v4</strong>: finer film grain preservation when time allows (such as face_rominger/clean).',
        watch: 'Never use Real-ESRGAN ×4 or SwinIR ×4 Real on portraits (wax-mannequin skin and glassy doll eyes).',
      },
      cpu: {
        model: 'LocalSR Photo M',
        why: 'Beat HAT-L on DISTS across all three clean portraits while running about 35× faster than clean HAT-L, keeping honest likeness and natural skin.',
        runner: '<strong>RealPLKSR ×4 NomosWebPhoto</strong>: sharper eyelashes for single portraits (~77 s/MP on M1 Pro CPU).',
        watch: 'Skip GANs and heavy transformers on CPU.',
      },
    },
    damaged: {
      high: {
        model: 'DAT2 ×4 BHI Real (strict likeness), or Kandinsky Faithful (check eyes & moles)',
        why: 'On compressed close-up portraits, Kandinsky Faithful won DISTS on all three (0.0866–0.1162) and avoids Real-ESRGAN’s melted eyebrows, but un-hooded Kent Rominger’s eyelids and darkened Jasmin Moghbeli’s irises; DAT2 BHI keeps biometric likeness true.',
        runner: '<strong>DAT2 ×4 RealWebPhoto v4</strong>: clean JPEG deblocking on web portraits.',
        watch: 'Never raise Kandinsky above Faithful (c=0) on faces; Balanced and Creative add wrinkles and coarse pores.',
      },
      mid: {
        model: 'DAT2 ×4 BHI Real (with LocalSR Faces Labs if eyes are lost)',
        why: 'Deblocks degraded portraits inside 4–8 GB without the foil-hair and striped-teeth artifacts RealPLKSR showed on heavy JPEG faces.',
        runner: '<strong>LocalSR Photo M</strong>: fast, undistorted preview in under 1 second per megapixel.',
        watch: 'Avoid Real-ESRGAN ×4 and SwinIR ×4 Real (erased eyebrows and black-marble irises on degraded faces).',
      },
      cpu: {
        model: 'LocalSR Photo M',
        why: 'Cleanest fast CPU portrait enlargement with zero facial distortion.',
        runner: '<strong>LocalSR Photo S</strong>: fastest batch preview (~3.0 s/MP measured on 10-core CPU).',
        watch: 'Kandinsky does not run on CPU.',
      },
    },
    already_upscaled: {
      high: {
        model: 'Same size + Faces (LocalSR Faces, Labs) and/or Noise fix (skip Kandinsky 1×)',
        why: 'Portraits were excluded from the 1× blind check and Kandinsky 1× recommendations for content risk (all three 1× portrait tasks improved on DISTS, as did all 14 excluded tasks, but at 4× Kandinsky altered eyelids and iris colour, and no 1× portrait outputs were visually evaluated). LocalSR Faces targets detected faces selectively with a blend slider (70 % default).',
        runner: '<strong>1× JPEG artifacts (FBCNN) or Noise at Light (SCUNet Color)</strong>: cleans compression blocks without altering facial identity.',
        watch: 'Compare eyes, moles, and expression at 1:1 whenever any face restoration runs.',
      },
      mid: {
        model: 'Same size + LocalSR Faces (Labs) or Noise at Light (SCUNet Color)',
        why: 'Runs cleanly in ~3.2 GB memory estimate while keeping everything outside the face untouched.',
        runner: '<strong>1× FBCNN Color</strong>: removes 8 × 8 JPEG blocks on soft web portraits.',
        watch: 'Keep Faces blend strength moderate (50–75 %) so skin grain matches the rest of the frame.',
      },
      cpu: {
        model: 'Same size + Noise at Light (SCUNet Color) or FBCNN JPEG artifacts',
        why: 'Cleans compression or sensor noise at native size without altering identity.',
        runner: '<strong>LocalSR Faces (Labs)</strong>: selective face pass for single portraits.',
        watch: 'Compare eyes and expression at 1:1 if Faces is enabled.',
      },
    },
  },
  groups: {
    jump: '#ev-portraits',
    jumpText: 'See the Frank Hurley shadowed-face crop below',
    fixes: 'Tick <strong>JPEG artifacts</strong> (FBCNN) or <strong>Noise</strong> (SCUNet) lightly if needed; inspect every small face at 1:1.',
    clean: {
      high: {
        model: 'DAT2 ×4 RealWebPhoto v4',
        why: 'Preserves small and shadowed human faces honestly without guessing new eyes or lips when a face is only 20–40 pixels across.',
        runner: '<strong>RealPLKSR ×4 NomosWebPhoto (Best)</strong>: fast, crisp clothing and hair on clean group photos.',
        watch: 'Even Kandinsky Faithful replaced Frank Hurley’s shadowed explorer and Jack Delano’s distant farmers.',
      },
      mid: {
        model: 'RealPLKSR ×4 NomosWebPhoto (Best), or DAT2 ×4 RealWebPhoto v4',
        why: 'Keeps group likenesses intact on 4–8 GB hardware without synthetic face replacement.',
        runner: '<strong>LocalSR Photo M</strong>: safest fast option on soft group shots.',
        watch: 'On heavily compressed JPEGs, RealPLKSR can etch scratchy lines on dark faces; switch to DAT2 RealWebPhoto v4 or Photo M.',
      },
      cpu: {
        model: 'LocalSR Photo M',
        why: 'Honest, fast enlargement on CPU with zero invented facial features.',
        runner: '<strong>LocalSR Photo S</strong>: for multi-photo event batches on a laptop.',
        watch: 'Never rely on generative upscalers for small crowd or family-group faces.',
      },
    },
    damaged: {
      high: {
        model: 'DAT2 ×4 RealWebPhoto v4 (or LocalSR Photo M)',
        why: 'Cleanest visual result on jpeg_hurley/real (3.69 s): removes 8 × 8 macroblocks and mosquito halos while keeping shadowed faces authentic.',
        runner: '<strong>LocalSR Photo M</strong>: 0.14 s/tile, zero plastic skin and zero identity replacement.',
        watch: 'Do not use Kandinsky (even Faithful) on shadowed or distant people.',
      },
      mid: {
        model: 'DAT2 ×4 RealWebPhoto v4',
        why: 'Fits in 4 GB VRAM estimate and deblocks compressed web group shots cleanly without GAN wax faces.',
        runner: '<strong>LocalSR Photo M</strong>: 26× faster for quick previews.',
        watch: 'Avoid Real-ESRGAN ×4 (fuses overlapping figures and blurs eyes).',
      },
      cpu: {
        model: 'LocalSR Photo M',
        why: 'Softens mild blockiness while keeping every person’s real expression intact.',
        runner: '<strong>LocalSR Photo S</strong>: fastest CPU fallback.',
        watch: 'No generative face guessing.',
      },
    },
    already_upscaled: {
      high: {
        model: 'Same size + JPEG artifacts (FBCNN) or Noise at Light (SCUNet Color), skip Kandinsky 1×',
        why: 'Group and portrait tasks were excluded from Kandinsky 1× recommendations for content risk (at 4× even Faithful replaced shadowed and distant faces); 1× JPEG artifacts (FBCNN) and Noise at Light strength (SCUNet) are restoration models, not diffusion models, so they clean compression blocks and grain without redrawing faces.',
        runner: '<strong>Optional Faces step (Labs)</strong>: only for foreground faces large enough to detect cleanly.',
        watch: 'Do not run Kandinsky 1× Balanced on family groups or historical crowds.',
      },
      mid: {
        model: 'Same size + JPEG artifacts (FBCNN) or Noise at Light (SCUNet Color)',
        why: 'Removes compression artifacts at native resolution inside 1.5–2.5 GB memory estimate.',
        runner: '<strong>Leave it untouched</strong>: if the file shows no JPEG blocks or grain, skip both steps.',
        watch: 'Skip generative redraws on distant people.',
      },
      cpu: {
        model: 'Same size + Noise at Light (SCUNet Color) or FBCNN Color',
        why: 'Keeps every person’s real face untouched at native dimensions.',
        runner: '<strong>Light Noise strength</strong>: preserves clothing weave.',
        watch: 'None.',
      },
    },
  },
  text: {
    jump: '#ev-text',
    jumpText: 'See the menu prices & license plate crops below',
    fixes: 'Tick <strong>Text</strong> (PP-OCRv4 bicubic mask) on small type, and tick <strong>Blur</strong> (NAFNet) first if motion-blurred.',
    clean: {
      high: {
        model: 'HAT-L ×4 ImageNet (documents/menus), DAT2 ×4 RealWebPhoto v4 (signs/plates)',
        why: 'HAT-L kept every accent and rewrote no word on text_menu/clean (28.17 dB #1), while DAT2 RealWebPhoto v4 won text_plate/clean (DISTS 0.0760) without Kandinsky’s woven-fabric mesh on painted metal.',
        runner: '<strong>LocalSR Photo M</strong>: 0.14 s/tile, ranked #2 DISTS on text_menu/clean (0.1431) with zero invented strokes.',
        watch: 'Even on clean input, Kandinsky Faithful dropped the ñ tilde and mutated Pitipois to Pitipols.',
      },
      mid: {
        model: 'HAT-S ×4 (clean scans), DAT2 ×4 RealWebPhoto v4 (photos with signs)',
        why: 'Matches HAT-L/DAT2 accuracy inside 2–4 GB app memory estimate.',
        runner: '<strong>LocalSR Photo M</strong>: instant, clean serif preservation.',
        watch: 'Avoid Real-ESRGAN ×4 and SwinIR ×4 Real on small print (they hollow letters and altered .40 / .50 to .10 / .60).',
      },
      cpu: {
        model: 'LocalSR Photo M',
        why: 'Ranked #2 DISTS on text_menu/clean (0.1431) and #3 on text_plate/clean (0.0892) at compact-CNN speed, with zero altered digits.',
        runner: '<strong>LocalSR Photo S</strong>: nearly identical legibility for fast document batches.',
        watch: 'Avoid SPAN on pure white pages (faint periodic grid).',
      },
    },
    damaged: {
      high: {
        model: 'LocalSR Photo M + Text (small print), DAT2 ×4 RealWebPhoto v4 (plates/medium signs)',
        why: 'On text_menu/deg, Kandinsky changed words and prices (.15 to .18, 21 to BL) while Photo M invented no letters in 0.14 s, though prices blur. Use Kandinsky Faithful only on large degraded signs (≥20 LR px tall, such as text_neon/deg or bicycle).',
        runner: '<strong>DAT2 ×4 BHI Real / RealPLKSR</strong>: crisper large inline headers (HOTEL), though both sides garble tiny damaged lettering.',
        watch: 'Never trust unverified numbers or dates from any upscaler; tick NAFNet Blur first on camera-shaken signs.',
      },
      mid: {
        model: 'LocalSR Photo M + Text (or DAT2 ×4 RealWebPhoto v4)',
        why: 'Fast, ~0.7 GB memory estimate, and refuses to invent plausible-looking fake digits.',
        runner: '<strong>SwinIR ×4 Real</strong>: strong on large degraded road signs (jpeg_nps/real) without small body copy.',
        watch: 'DAT2 BHI can hollow degraded medium-sized letters into doubled or bubbly strokes.',
      },
      cpu: {
        model: 'LocalSR Photo M + Text',
        why: 'Changes no letters on degraded text and runs briskly on CPU.',
        runner: '<strong>LocalSR Photo S</strong>: lightweight fallback.',
        watch: 'Add NAFNet Blur first if directional motion blur is visible.',
      },
    },
    already_upscaled: {
      high: {
        model: 'Same size + Blur (NAFNet) or JPEG artifacts (FBCNN), skip Kandinsky 1× on small print',
        why: 'At Same size, LocalSR’s Text masking step stays off; running Kandinsky 1× Balanced on small blurred type risks rewriting digits and names (as seen on ui_topo/x1soft). Use Same size + JPEG artifacts (FBCNN) only if the file shows JPEG blocks, and Blur (NAFNet REDS) only for camera or subject movement; neither sharpens resampling softness, and neither was benchmarked on text.',
        runner: '<strong>Kandinsky 1× Balanced (large display signs only)</strong>: slightly sharpened sign/x1soft in the blind check while keeping Bodenache/Bern/singen spelled right (printed-text tasks were excluded for content risk, though all three improved on DISTS).',
        watch: 'Verify every digit and proper noun against the original.',
      },
      mid: {
        model: 'Same size + Blur (NAFNet) or JPEG artifacts (FBCNN)',
        why: 'Removes motion ghosts and 8 × 8 JPEG ringing around letters without inventing characters.',
        runner: '<strong>NAFNet REDS Deblur</strong>: gentler than GoPro Deblur on mixed sharp/soft text.',
        watch: 'NAFNet GoPro skips pure line-art documents automatically if unstable.',
      },
      cpu: {
        model: 'Same size + FBCNN JPEG artifacts or NAFNet REDS Deblur',
        why: 'Honest 1× document cleanup on CPU.',
        runner: '<strong>Medium fix strength</strong>: keeps paper texture natural.',
        watch: 'None.',
      },
    },
  },
  ui: {
    jump: '#ev-ui',
    jumpText: 'See the web UI & typography crop below',
    fixes: 'Tick <strong>Text</strong> if upscaling mixed photo + UI banners at 2× or 4×.',
    clean: {
      high: {
        model: 'HAT-L ×4 ImageNet',
        why: 'Won DISTS and visual inspection on both clean UI screenshots (0.0664 on ui_ehst/clean, 0.0222 and SSIM-Y 0.9974 on ui_mkwiki/clean) and kept 1 px survey grids unbroken on USGS maps.',
        runner: '<strong>HAT-S ×4</strong>: about 10 % faster than HAT-L, 0.9951 SSIM-Y on clean UI.',
        watch: 'Kandinsky Faithful introduces typos on clean English UI (telescope in orbit to teiescepe in crbit); SPAN tints #ffffff white panels with a pink/green grid.',
      },
      mid: {
        model: 'HAT-S ×4',
        why: '81.1 MB transformer (about 2 GB memory estimate) that delivers near-HAT-L UI text sharpness on 4–8 GB GPUs and 8 GB Macs.',
        runner: '<strong>DAT2 ×4 BHI Real</strong>: strong non-invented line contrast on clean maps.',
        watch: 'Do not use Real-ESRGAN ×4 on screenshots (melts menu labels).',
      },
      cpu: {
        model: 'LocalSR Photo M',
        why: 'Keeps pure white UI panels untinted and all fonts legible at CPU-friendly speed.',
        runner: '<strong>HAT-S ×4</strong>: worth the wait on CPU for a single clean archival screenshot.',
        watch: 'Avoid SPAN and RealPLKSR on pure #ffffff backgrounds.',
      },
    },
    damaged: {
      high: {
        model: 'LocalSR Photo M (compressed UI text), DAT2 ×4 RealWebPhoto v4 (compressed maps)',
        why: 'On ui_mkwiki/deg, Photo M (0.15 s) stayed blurry but changed no letters while Kandinsky (#1 DISTS) wrote Fecebooi! and GANs melted letters into barcodes; on ui_topo/deg DAT2 RealWebPhoto v4 invented the least, though no model recovered the degraded map.',
        runner: '<strong>LocalSR Photo S</strong>: nearly tied with Photo M on degraded UI text in 0.13 s.',
        watch: 'Do not use HAT-L/S directly on JPEG-compressed screenshots (sharpens mosquito noise around every letter).',
      },
      mid: {
        model: 'LocalSR Photo M',
        why: 'Runs in milliseconds on any 4–8 GB GPU or 8 GB Mac while changing no UI letters.',
        runner: '<strong>DAT2 ×4 RealWebPhoto v4</strong>: for map graphics without readable small text.',
        watch: 'DAT2 BHI hollows degraded black-on-white font stems into bubbly strokes.',
      },
      cpu: {
        model: 'LocalSR Photo M',
        why: 'Changes no letters on degraded UI screenshots and runs fast on CPU.',
        runner: '<strong>LocalSR Photo S</strong>: 0.13 s lightweight alternative.',
        watch: 'Compact CNNs keep text more truthful than 4B diffusion here.',
      },
    },
    already_upscaled: {
      high: {
        model: 'Kandinsky ImageSR 2.0 (1× Balanced, larger UI text), or 1× FBCNN on tiny map labels',
        why: 'In the blind 1× check, Kandinsky 1× Balanced kept Cyrillic letters right and noticeably crisper on ui_mkwiki/x1soft (+1.5 dB PSNR-Y), and edged ui_ehst/x1soft, though on ui_topo/x1soft it turned tiny blurred map place names into pseudo-text.',
        runner: '<strong>Same size + JPEG artifacts (FBCNN)</strong>: removes JPEG blocking and ringing at the original size; it does not sharpen and was not benchmarked on tiny labels.',
        watch: 'Check tiny 6–8 px labels and map text at 1:1.',
      },
      mid: {
        model: 'Same size + FBCNN JPEG artifacts (or Kandinsky Q8 1× Balanced on CUDA/ROCm)',
        why: 'Cleans JPEG mosquito halos around UI type inside 2–2.5 GB memory estimate.',
        runner: '<strong>Kandinsky Q8 1× Balanced</strong>: available via block streaming on 4–8 GB CUDA/ROCm cards (skip on tiny map labels).',
        watch: 'Skip NAFNet GoPro Deblur on screenshots.',
      },
      cpu: {
        model: 'Same size + FBCNN JPEG artifacts',
        why: 'Removes compression ringing around UI text on CPU.',
        runner: '<strong>Light JPEG strength</strong>: keeps thin 1 px borders crisp.',
        watch: 'None.',
      },
    },
  },
  astro: {
    jump: '#ev-astro',
    jumpText: 'See the Hubble star cluster crop below',
    fixes: 'Use <strong>Noise</strong> (SCUNet) lightly only on severe smartphone chroma blotches; never use face or generative enhancers.',
    clean: {
      high: {
        model: 'HAT-L ×4 ImageNet (pinpoint clusters), DAT2 ×4 RealWebPhoto v4 (wide Milky Way & nebulae)',
        why: 'HAT-L beat Kandinsky Faithful by +5.36 dB on astro_cluster/clean and kept every star where the original has it, though softer; DAT2 RealWebPhoto v4 won DISTS on astro_eso/clean (0.1600) and astro_orion/clean (0.1055).',
        runner: '<strong>HAT-S ×4</strong>: 26.05 dB on Hubble clusters in a third of HAT-L’s memory.',
        watch: 'Never use Real-ESRGAN ×4 or SwinIR ×4 Real (kept only 5–10 % of Milky Way stars and drew tree branches in the globular cluster) or Kandinsky (places fake core stars).',
      },
      mid: {
        model: 'DAT2 ×4 RealWebPhoto v4, or HAT-S ×4',
        why: 'Accurate star colours and positions inside 2–4 GB app memory estimate.',
        runner: '<strong>DAT2 ×4 BHI Real</strong>: kept 39 % of faint Milky Way stars on astro_eso/clean.',
        watch: 'RealPLKSR caused diagonal Moiré corduroy across the Orion Nebula (astro_orion/clean).',
      },
      cpu: {
        model: 'LocalSR Photo S (or HAT-S ×4 for single telescope crops)',
        why: 'Preserves true star positions without twig bridges or invented stars.',
        runner: '<strong>LocalSR Photo M</strong>: for wide-field night landscapes.',
        watch: 'Skip GANs and diffusion completely on astrophotography.',
      },
    },
    damaged: {
      high: {
        model: 'DAT2 ×4 RealWebPhoto v4',
        why: 'Deblocked both astro_orion/deg and smartphone Milky Way astro_phone/real (3.66 s) while keeping double stars intact with almost no invented stars.',
        runner: '<strong>DAT2 ×4 BHI Real</strong>: #1 LPIPS (0.4111) on degraded Orion Nebula.',
        watch: 'Kandinsky fabricated dozens to hundreds of stars on eso/deg and orion/deg, and turned smartphone noise bumps into ring-shaped pink-white fake stars on astro_phone/real.',
      },
      mid: {
        model: 'DAT2 ×4 RealWebPhoto v4',
        why: 'Cleanest night-sky deblocker on 4–8 GB GPUs and Macs.',
        runner: '<strong>SPAN ×4 NomosUni</strong>: fast 0.13 s deblocking on smartphone night sky (astro_phone/real).',
        watch: 'Do not use HAT-L/S on compressed night JPEGs (locks in 8 × 8 sky tiles).',
      },
      cpu: {
        model: 'SPAN ×4 NomosUni (smartphone night sky), LocalSR Photo S',
        why: 'Clean, round soft stars and fast JPEG smoothing on CPU without fake star rings.',
        runner: '<strong>DAT2 ×4 RealWebPhoto v4</strong>: worth waiting on CPU for a single prized astro frame.',
        watch: 'Avoid RealPLKSR on noisy smartphone night skies (orange-peel pore stipple).',
      },
    },
    already_upscaled: {
      high: {
        model: 'Leave untouched, or Same size + Light FBCNN / Light Noise with 1:1 star check (skip Kandinsky 1×)',
        why: 'Astrophotography was excluded from the 1× blind check and Kandinsky 1× recommendations for content risk (all three 1× astro tasks improved on DISTS, as did all 14 excluded tasks, but at 4× Kandinsky fabricated stars, and no 1× astro outputs were visually evaluated). Only apply Light FBCNN or Light Noise at Same size when JPEG blocks or colour blotches are severe, and check faint stars at 1:1 because fix steps run before a 4× upscale made DISTS worse on all three starfields we tested.',
        runner: '<strong>FBCNN Color (Light JPEG artifacts)</strong>: if the night sky shows 8 × 8 compression blocks.',
        watch: 'Compare faint stars at 1:1 after any 1× noise pass; do not run NAFNet Deblur or Kandinsky 1× on starfields.',
      },
      mid: {
        model: 'Leave untouched, or Same size + Light FBCNN / Light Noise (check faint stars)',
        why: 'FBCNN needs about 2.5 GB; the Noise fix 1–4 GB depending on its model (RealPLKSR Denoise 1 GB, SCUNet 1.5 GB, NAFNet SIDD 4 GB, Best’s default on graphics cards). Fix steps were only tested on starfields before a 4× upscale, where they made DISTS worse on all three; check faint stars at 1:1.',
        runner: '<strong>FBCNN Color (Light)</strong>: for blocky JPEG night skies.',
        watch: 'Compare faint stars against the original at 1:1.',
      },
      cpu: {
        model: 'Leave untouched (or Same size + Light FBCNN on blocky JPEGs)',
        why: 'Avoids generative star changes and avoids over-smoothing faint point sources on CPU.',
        runner: '<strong>Light Noise fix</strong>: only on severe smartphone colour blotches, checked at 1:1.',
        watch: 'None.',
      },
    },
  },
  sky: {
    jump: '#ev-skies',
    jumpText: 'See the twilight corduroy-sky crop below',
    fixes: 'Tick <strong>JPEG artifacts</strong> (FBCNN) if 8 × 8 sky banding is visible.',
    clean: {
      high: {
        model: 'DAT2 ×4 RealWebPhoto v4, or HAT-S / HAT-L ×4',
        why: 'DAT2 RealWebPhoto v4 won sky_twilight/clean (DISTS 0.0666 #1) and HAT-S/L hit 45.28 dB on sky_blue/clean; Kandinsky carved horizontal corduroy grooves into twilight skies and sharpened faint high cloud on sky_blue/clean into crisp white streaks with a slightly bluer cast.',
        runner: '<strong>LocalSR Photo S</strong>: 44.75 dB on sky_blue/clean in 0.13 s (about 38× faster than clean HAT-L).',
        watch: 'Avoid Kandinsky (all 3 stops), SPAN (4 × 4 dot grid on bright sunset orange), and Real-ESRGAN (recolours dark utility wires blue).',
      },
      mid: {
        model: 'LocalSR Photo S, or DAT2 ×4 RealWebPhoto v4',
        why: 'Artifact-free sky gradients in 0.5–4 GB app memory estimate.',
        runner: '<strong>HAT-S ×4</strong>: 45.28 dB smoothness on clean skies.',
        watch: 'SwinIR added a pale lavender streak on sky_blue/clean.',
      },
      cpu: {
        model: 'LocalSR Photo S',
        why: 'Matches 166 MB transformers within 0.5–1.2 dB on clean skies while running in ~3 s/MP on CPU.',
        runner: '<strong>LocalSR Photo M</strong>: better if foreground foliage shares the frame.',
        watch: 'Do not use SPAN on bright sunset gradients.',
      },
    },
    damaged: {
      high: {
        model: 'DAT2 ×4 RealWebPhoto v4',
        why: 'Led 4× LPIPS on both sky_twilight/deg (0.1761) and sky_blue/deg (0.1058), erasing 4:2:0 JPEG macroblocks without turning floating clouds into forest trees (Real-ESRGAN ×4 and Kandinsky Creative) or leaving 64 × 64 chroma seams (Kandinsky).',
        runner: '<strong>SwinIR ×4 Real</strong>: clean block removal on noisy/compressed blue skies (2.67 s).',
        watch: 'Photo S/M and HAT-L/S retain 8 × 8 block seams on heavy Q=40–45 sky JPEGs unless FBCNN runs first.',
      },
      mid: {
        model: 'DAT2 ×4 RealWebPhoto v4, or SwinIR ×4 Real',
        why: 'Complete luma and 4:2:0 chroma sky deblocking inside 2.5–4 GB memory estimate.',
        runner: '<strong>FBCNN JPEG artifacts fix, then LocalSR Photo M</strong>: fast two-step alternative.',
        watch: 'Real-ESRGAN ×4 (and Kandinsky Creative) turned degraded mid-air twilight clouds into leafy tree canopies.',
      },
      cpu: {
        model: 'FBCNN JPEG artifacts fix, then LocalSR Photo S',
        why: 'Removes sky macroblocks first so fast Photo S keeps a smooth gradient on CPU.',
        runner: '<strong>SwinIR ×4 Real</strong>: single-step option for small images.',
        watch: 'Plain Photo S alone will not erase Q=40 sky blocks.',
      },
    },
    already_upscaled: {
      high: {
        model: '1× FBCNN JPEG artifacts (or Kandinsky 1× Balanced only when trees/wires cross the sky)',
        why: 'In the blind 1× check, plain sky was the one place Kandinsky 1× Balanced gave no advantage (tied on sky_blue/x1soft, won narrowly on sky_twilight/x1soft and clearly on sky_rice/x1soft where wires cross the horizon).',
        runner: '<strong>Kandinsky 1× Balanced</strong>: effective when silhouettes, wires, or foreground landscape share the sky.',
        watch: 'Skip Kandinsky 1× on pure featureless gradients.',
      },
      mid: {
        model: 'Same size + FBCNN Color (JPEG artifacts)',
        why: 'Smooths 8 × 8 JPEG blocks in skies at native size; not generative.',
        runner: '<strong>Noise at Light (SCUNet Color)</strong>: if the sky also shows colour grain.',
        watch: 'None.',
      },
      cpu: {
        model: 'Same size + FBCNN Color (JPEG artifacts)',
        why: 'Clean sky deblocking at native size on CPU.',
        runner: '<strong>Noise at Light (SCUNet Color)</strong>: for noisy twilight gradients.',
        watch: 'None.',
      },
    },
  },
  foliage: {
    jump: '#ev-skies',
    jumpText: 'See the skies, bokeh & foliage findings',
    fixes: 'Tick <strong>Blur</strong> (NAFNet) only for camera shake, never to sharpen intentional background lens bokeh.',
    clean: {
      high: {
        model: 'LocalSR Photo M (shallow bokeh), DAT2 ×4 BHI Real (macro leaves)',
        why: 'LocalSR Photo M won DISTS and LPIPS outright on fol_meadow/clean (0.0537 / 0.1113 in 0.14 s), keeping foreground bokeh smooth alongside crisp straw; DAT2 BHI won fol_oak/clean (0.1342) without Kandinsky’s dry veins across wet leaf highlights.',
        runner: '<strong>DAT2 ×4 RealWebPhoto v4</strong>: close #2 on macro leaves and meadow grass.',
        watch: 'Kandinsky Creative destroys shallow depth of field by drawing sharp veins inside defocused bokeh blades; Real-ESRGAN lifts dark tree shadows into milky haze.',
      },
      mid: {
        model: 'LocalSR Photo M, or DAT2 ×4 BHI Real',
        why: 'Both run cleanly on 4–8 GB GPUs and 8 GB Macs (0.7–4 GB app memory estimate).',
        runner: '<strong>LocalSR Photo S</strong>: 0.0561 DISTS (#2) on clean meadow foliage.',
        watch: 'RealPLKSR over-sharpens fine mulch and bokeh rims on clean meadow shots.',
      },
      cpu: {
        model: 'LocalSR Photo M',
        why: 'Beat ~35× slower transformers on clean natural foliage with optical bokeh, making CPU runs fast.',
        runner: '<strong>LocalSR Photo S</strong>: for multi-hundred-photo landscape folders.',
        watch: 'None on clean landscapes.',
      },
    },
    damaged: {
      high: {
        model: 'Kandinsky ImageSR 2.0 (Faithful or Balanced)',
        why: 'On heavily blurred, JPEG-blocked leaves and grass (fol_oak/deg and fol_meadow/deg), Kandinsky beat every classical model on DISTS and Faithful won the blind check on both: Faithful took DISTS #1 on fol_meadow/deg (0.1785), while on fol_oak/deg Creative led DISTS (0.1720) ahead of Balanced (0.1743), Faithful (0.1805), and RealPLKSR (0.1942). Real-ESRGAN melted straw into flat beige blobs, and on fol_canopy/deg RealPLKSR was preferred in the blind check.',
        runner: '<strong>RealPLKSR ×4 NomosWebPhoto (Best)</strong>: fast non-diffusion option (0.1942 on fol_oak/deg in 0.22 s, and preferred blind on fol_canopy/deg).',
        watch: 'Stay off Kandinsky Creative (c=8) on landscapes (aliases backlit branches and sharpens bokeh).',
      },
      mid: {
        model: 'RealPLKSR ×4 NomosWebPhoto (Best), or FBCNN + DAT2 ×4 BHI Real',
        why: 'Strong non-diffusion path on 8 GB Macs and DirectML cards (1.2–4 GB app memory estimate).',
        runner: '<strong>LocalSR Photo M</strong>: DISTS #1 on fol_canopy/deg (0.2431 in 0.15 s) without GAN clumping.',
        watch: 'Real-ESRGAN ×4 melted degraded meadow straw into flat amoeba shapes despite ranking #2 on DISTS.',
      },
      cpu: {
        model: 'LocalSR Photo M',
        why: 'Avoids GAN oil-paint clumping on CPU, though heavily blurred twigs stay soft.',
        runner: '<strong>RealPLKSR ×4 NomosWebPhoto</strong>: for single compressed nature photos.',
        watch: 'Kandinsky does not run on CPU.',
      },
    },
    already_upscaled: {
      high: {
        model: 'Kandinsky ImageSR 2.0 (1× Balanced)',
        why: 'Improved DISTS and won 2 of 3 (fol_meadow was a near-tie) across fol_canopy/x1soft, fol_oak/x1soft, and fol_meadow/x1soft, sharpening leaf veins and canopy holes without destroying foreground bokeh.',
        runner: '<strong>1× FBCNN JPEG artifacts</strong>: if only compression blocks need smoothing.',
        watch: 'Do not use 1× Faithful (near no-op) or Creative (over-sharpens bokeh).',
      },
      mid: {
        model: '1× Blur (NAFNet REDS) or FBCNN Color (or Kandinsky Q8 1× Balanced on CUDA/ROCm)',
        why: 'Gently cleans soft full-size landscapes when unified Mac memory is 8 GB.',
        runner: '<strong>Natural sharpen</strong>: adds mild edge crispness at native size without bright rims.',
        watch: 'Keep NAFNet off intentional macro bokeh.',
      },
      cpu: {
        model: '1× FBCNN Color or Noise at Light (SCUNet Color)',
        why: 'Cleans compression blocks at full size on CPU.',
        runner: '<strong>Natural sharpen</strong>: crisper leaf edges at native size without bright halos.',
        watch: 'Kandinsky 1× does not run on CPU.',
      },
    },
  },
  fur: {
    jump: '#ev-fur',
    jumpText: 'See the ginger cat & gannet eye crops below',
    fixes: 'Tick <strong>Noise</strong> only lightly; strong denoisers wipe out fine fur and whiskers.',
    clean: {
      high: {
        model: 'DAT2 ×4 RealWebPhoto v4',
        why: 'Swept #1 DISTS across all three clean wildlife tasks: cat fur (0.0938), crimped sheep wool (0.0572), and gannet feathers (0.0813), keeping translucent whisker tips and curly fleece true.',
        runner: '<strong>RealPLKSR ×4 NomosWebPhoto (Best)</strong>: 0.1005 DISTS on clean cat fur in 0.22 s (17× faster).',
        watch: 'On clean sheep wool, Kandinsky Balanced and Creative uncurled C-shaped wool ringlets into straight hair (Creative scored worse than bicubic).',
      },
      mid: {
        model: 'RealPLKSR ×4 NomosWebPhoto (Best), or DAT2 ×4 RealWebPhoto v4',
        why: 'Top clean fur and feather fidelity on 4–8 GB cards and 8 GB Macs.',
        runner: '<strong>LocalSR Photo M</strong>: 0.0764 DISTS on clean curly sheep wool in 0.14 s.',
        watch: 'HAT-L/S (despite #1 PSNR) average stochastic fur into soft blobs; Real-ESRGAN truncates faint whisker tips.',
      },
      cpu: {
        model: 'LocalSR Photo M (wool/soft coats), RealPLKSR (single pet portraits)',
        why: 'Photo M beat HAT-L on DISTS on clean cat and sheep fur at about 35× clean HAT-L speed; RealPLKSR adds individual hair separation.',
        runner: '<strong>LocalSR Photo S</strong>: fast batch previews.',
        watch: 'Skip SPAN on dense fur (soft smearing).',
      },
    },
    damaged: {
      high: {
        model: 'Kandinsky ImageSR 2.0 (Balanced on fur/birds, Faithful on wool)',
        why: 'Kandinsky’s clearest 4× victory: it reconnected broken cat whiskers end-to-end (DISTS 0.1076 on fur_cat/deg) and was the only model family to restore the adult gannet’s dark pupil where every classical model left a milky eyeball (though both Kandinsky and Best lost the chick’s eye).',
        runner: '<strong>SwinIR ×4 Real</strong>: best non-diffusion fur recovery on degraded inputs (0.1871 on fur_cat/deg in 2.62 s).',
        watch: 'On degraded sheep wool (fur_sheep/deg) Faithful scored best (0.1358), though no setting restores the curls; check small details (Kandinsky turned a beak crumb into a grey pin).',
      },
      mid: {
        model: 'SwinIR ×4 Real',
        why: 'Best classical model on degraded fur and wool on 8 GB Macs and DirectML cards (2.64 s/tile median, about 2.5 GB app memory estimate).',
        runner: '<strong>DAT2 ×4 RealWebPhoto v4</strong>: softer, zero harsh GAN artifacts.',
        watch: 'RealPLKSR produced oil-paint contour patches on cat fur and combed sheep curls on heavy Q=40–50 pet JPEGs.',
      },
      cpu: {
        model: 'SwinIR ×4 Real (single photo), LocalSR Photo M (fast fallback)',
        why: 'If you only have a CPU and one badly compressed pet photo, SwinIR recovers directional fur best; Photo M is 19× faster.',
        runner: '<strong>LocalSR Photo M</strong>: fast preview.',
        watch: 'Run FBCNN JPEG artifacts fix first if Photo M shows compression blocks.',
      },
    },
    already_upscaled: {
      high: {
        model: 'Kandinsky ImageSR 2.0 (1× Balanced)',
        why: 'Improved DISTS and won all 5 blind pet/wildlife 1× comparisons (fur_cat, fur_sheep, fur_gannet, site_noise/cat, and site_clean/longhair), restoring crisp whisker strands and feather speckles in ~1 minute per megapixel on M1 Pro.',
        runner: '<strong>Same size + JPEG artifacts (FBCNN Color) or Noise at Light (SCUNet Color)</strong>: restoration models, not diffusion, for block and grain cleanup.',
        watch: '1× Faithful barely sharpens soft fur; use 1× Balanced.',
      },
      mid: {
        model: 'Kandinsky Q8 1× Balanced (4–8 GB CUDA/ROCm), or Same size + FBCNN / Light Noise (SCUNet)',
        why: '4–8 GB CUDA/ROCm cards can stream Kandinsky Q8; 8 GB Macs and DirectML cards cannot load Kandinsky, so pair 1× FBCNN or Light SCUNet Color with Natural sharpen.',
        runner: '<strong>1× Noise at Light (SCUNet Color) + Natural sharpen</strong>: cleans high-ISO grain without bright rims.',
        watch: 'Avoid heavy 1× denoising on fine whiskers.',
      },
      cpu: {
        model: 'Same size + JPEG artifacts (FBCNN Color) or Noise at Light (SCUNet Color)',
        why: 'Cleans JPEG blocks or grain at native size on CPU.',
        runner: '<strong>Natural sharpen</strong>: crisper fur edges at Same size without halos.',
        watch: 'Kandinsky 1× does not run on CPU.',
      },
    },
  },
  anime: {
    jump: '#ev-anime',
    jumpText: 'See the anime cel line-art crop below',
    fixes: 'Choose <strong>Illustration</strong> in LocalSR; tick <strong>JPEG artifacts</strong> only on compressed web saves, never on clean PNG art.',
    clean: {
      high: {
        model: 'HAT-L ×4 ImageNet (clean cel/anime), DAT2 ×4 BHI Real (engravings & woodblocks)',
        why: 'HAT-L hit 0.0098 DISTS and 37.15 dB on clean anime cel art, keeping crossing hair lines and the double-line cuff sharp (no model keeps the diagonal cheek-blush hatching); DAT2 BHI preserved ukiyo-e washi grain and kept 九紋龍 legible.',
        runner: '<strong>HAT-S ×4</strong>: 0.0147 DISTS on clean anime in a third of HAT-L’s memory, or <strong>RealPLKSR</strong> (0.0417 in 0.26 s).',
        watch: 'Do not run Real-ESRGAN ×4 Anime on clean PNGs or woodblock prints (erases blush tint and strips paper grain into flat vector fills).',
      },
      mid: {
        model: 'HAT-S ×4 (clean cel), DAT2 ×4 BHI Real (prints/engravings)',
        why: 'Fits in 2–4 GB app memory estimate while keeping clean line weights and paper grain.',
        runner: '<strong>RealPLKSR ×4 NomosWebPhoto</strong>: 0.26 s fast clean cel option.',
        watch: 'SPAN imprints a faint dot grid on pure #ffffff engraving paper.',
      },
      cpu: {
        model: 'RealPLKSR ×4 NomosWebPhoto (or LocalSR Anime S / Illustration S for fast batches)',
        why: 'Sharp cel contours without transformer CPU wait times.',
        runner: '<strong>HAT-S ×4</strong>: for a single clean illustration print.',
        watch: 'Avoid photo GANs (Real-ESRGAN ×4, SwinIR) on drawings.',
      },
    },
    damaged: {
      high: {
        model: 'Kandinsky Balanced (degraded anime), Kandinsky Faithful (degraded engravings/ukiyo-e)',
        why: 'On JPEG-damaged cel art (illus_anime/deg), Kandinsky Balanced (0.1007) recovered crisp irises and fingers; on degraded engravings (illus_heron/deg), only Kandinsky (Faithful and Balanced) restored parallel ink hatching while photo GANs drew granite boulders.',
        runner: '<strong>Real-ESRGAN ×4 Anime</strong>: 48× faster (0.21 s, DISTS 0.1191, Illustration Quick) and keeps flatter 2D cel fills.',
        watch: 'Kandinsky turned 紋龍史進 into look-alike non-characters on Kuniyoshi and adds 2.5D gloss at Creative (c=8).',
      },
      mid: {
        model: 'Real-ESRGAN ×4 Anime (degraded cel), FBCNN + DAT2 ×4 BHI Real (prints)',
        why: 'Real-ESRGAN ×4 Anime (17.9 MB, about 0.9 GB memory estimate) cleans JPEG-blocked anime in 0.21 s on any 4–8 GB GPU or 8 GB Mac.',
        runner: '<strong>ESRGAN ×4 HFA2k (Illustration Best, 33.7 MB)</strong>: library preset for modern anime.',
        watch: 'Never use photo Real-ESRGAN ×4 on degraded anime (distorted the character’s mouth into jagged brown teeth).',
      },
      cpu: {
        model: 'Real-ESRGAN ×4 Anime',
        why: 'Only 6 RRDB blocks (17.9 MB), so it runs briskly on CPU while wiping out JPEG mosquito noise on 2D cel art.',
        runner: '<strong>LocalSR Anime S / Illustration S</strong>: lightest 2.5 MB compact models.',
        watch: 'Use only on 2D cel art, not cross-hatched engravings (smears cross-hatching into flat fills with crackle lines).',
      },
    },
    already_upscaled: {
      high: {
        model: 'Same size + FBCNN Color (JPEG artifacts)',
        why: 'Illustrations were excluded from the 1× blind check and Kandinsky 1× recommendations for content risk (all three 1× illustration tasks improved on DISTS, but at 4× diffusion added 2.5D shading to flat cel fills and altered small kanji on prints). Use 1× FBCNN Color to clean JPEG mosquito ringing at native size when the file shows JPEG artifacts.',
        runner: '<strong>Kandinsky 1× Balanced (cross-hatched engravings without text only)</strong>: improved DISTS on illus_heron/x1soft (0.1958 vs 0.2794).',
        watch: 'Never run NAFNet Deblur on line art or screentones.',
      },
      mid: {
        model: 'Same size + FBCNN Color (JPEG artifacts)',
        why: 'Removes 8 × 8 JPEG blocks and mosquito halos around 2D lines within about 2.5 GB memory estimate.',
        runner: '<strong>Dehalo</strong>: removes the bright and dark rims beside edges (+2 to +4 dB PSNR-Y on our three over-sharpened illustrations); add Light Natural sharpen only if lines look soft (not benchmarked).',
        watch: 'Never run NAFNet Deblur on line art or screentones.',
      },
      cpu: {
        model: 'Same size + FBCNN Color (JPEG artifacts)',
        why: 'Cleans compression ringing around 2D lines at native size on CPU.',
        runner: '<strong>Light JPEG strength + Dehalo</strong>: removes over-sharpening rims; use Dehalo only when rims are visible, since it also changes clean edges slightly.',
        watch: 'None.',
      },
    },
  },
  scans: {
    jump: '#ev-scans',
    jumpText: 'See the 1941 Kodachrome documentary crop below',
    fixes: 'Use the manual <strong>Dust &amp; scratches</strong> brush on isolated spots and optional <strong>Colour</strong> (DDColor) on B&amp;W scans.',
    clean: {
      high: {
        model: 'DAT2 ×4 RealWebPhoto v4, or DAT2 ×4 BHI Real',
        why: 'Subdivided native 1938 silver-halide and 1941 Kodachrome film grain naturally in 3.68 s while preserving optical halation, negative scratches, and tiny distant human figures.',
        runner: '<strong>LocalSR Photo M</strong>: fast, grain-neutral preview without plastic skin.',
        watch: 'Real-ESRGAN ×4 and SwinIR scrub historical film grain into PVC plastic; HAT-L turns native 1-px grain crystals into 4-px tapioca dots.',
      },
      mid: {
        model: 'DAT2 ×4 RealWebPhoto v4, or DAT2 ×4 BHI Real',
        why: 'Runs in about 4 GB app memory estimate on 4–8 GB GPUs and Macs with full archival grain integrity.',
        runner: '<strong>LocalSR Photo M</strong>: 26× faster for contact-sheet batches.',
        watch: 'On already-oversampled blurry colour drum scans (scan_delano/real), prefer DAT2 BHI over RealWebPhoto v4.',
      },
      cpu: {
        model: 'LocalSR Photo M (batches), DAT2 ×4 RealWebPhoto v4 (single archival print)',
        why: 'Photo M never plasticizes historical faces; DAT2 is worth a 1–2 minute CPU run for a framed archival print.',
        runner: '<strong>LocalSR Photo S</strong>: fastest batch proof.',
        watch: 'Do not run aggressive GAN denoisers on B&W silver-halide scans.',
      },
    },
    damaged: {
      high: {
        model: 'DAT2 ×4 BHI Real, or DAT2 ×4 RealWebPhoto v4',
        why: 'Removes JPEG macroblocks from compressed archival scans without rewriting documentary subjects, unlike Kandinsky, which turned Delano’s mule team into a cow and the two farm workers into a calf or wooden rack (scan_delano/deg), and turned a faint check shirt into crisp plaid while adding dark spots to a cheek on scan_lee/deg.',
        runner: '<strong>SwinIR ×4 Real</strong>: clean treeline and sky deblocking on colour Kodachrome JPEGs (avoid on B&W grain).',
        watch: 'Real-ESRGAN ×4 injected glowing cyan eyes onto a grayscale 1938 baby under 4:2:0 JPEG compression.',
      },
      mid: {
        model: 'DAT2 ×4 BHI Real, or DAT2 ×4 RealWebPhoto v4',
        why: 'Same archival choice inside about 4 GB memory estimate.',
        runner: '<strong>LocalSR Photo M</strong>: safe fast fallback.',
        watch: 'Avoid RealPLKSR on damaged historical scans (hallucinated concrete office towers on a 1941 pine horizon).',
      },
      cpu: {
        model: 'LocalSR Photo M',
        why: 'Honest tone and facial preservation on CPU without false colour injection.',
        runner: '<strong>DAT2 ×4 BHI Real</strong>: for single high-value restorations.',
        watch: 'Keep B&W scans neutral.',
      },
    },
    already_upscaled: {
      high: {
        model: 'Same size + Dust & scratches brush + FBCNN JPEG artifacts (skip Kandinsky 1×)',
        why: 'High-DPI flatbed and drum scans are often optically soft at huge pixel dimensions; archival scans were excluded from Kandinsky 1× recommendations for content risk (both 1× scan tasks improved on DISTS, but at 4× diffusion turned emulsion flecks into clothing flaps, altered distant workers, and changed fabric weaves).',
        runner: '<strong>Dust &amp; scratches</strong> (wider painted marks are filled by MI-GAN; nothing outside the paint changes) or <strong>Light Natural sharpen</strong> for soft edges (not benchmarked on scans).',
        watch: 'Optional DDColor guesses plausible colours on B&W scans, never historical fact.',
      },
      mid: {
        model: 'Same size + Dust & scratches brush + FBCNN Color',
        why: 'Removes isolated dust specks and JPEG blocks while preserving silver-halide grain across the rest of the frame.',
        runner: '<strong>MI-GAN (Dust &amp; scratches)</strong>: for wider painted blemishes where thin-mark fill is not enough.',
        watch: 'Do not run NAFNet SIDD full-strength on film grain.',
      },
      cpu: {
        model: 'Same size + Dust & scratches brush (thin-mark fill uses no model)',
        why: 'LocalSR’s thin-mark Dust & scratches fill runs instantly on CPU without altering surrounding grain.',
        runner: '<strong>MI-GAN (28.1 MB)</strong>: for wider painted blemishes.',
        watch: 'None.',
      },
    },
  },
  jpeg_low: {
    jump: '#ev-noise',
    jumpText: 'See the Basel low-light storefront crop below',
    fixes: 'Tick <strong>Noise</strong> (SCUNet / NAFNet SIDD), <strong>JPEG artifacts</strong> (FBCNN), or <strong>Low light</strong> (HVI-CIDNet Labs).',
    clean: {
      high: {
        model: 'DAT2 ×4 RealWebPhoto v4 (general), SwinIR ×4 Real (dark noisy signs)',
        why: 'SwinIR won DISTS on site_noise/shop (0.1134 in 2.40 s) and DAT2 RealWebPhoto v4 led 27 of 29 noisy photos on Choose a model, denoising without inventing fake textures.',
        runner: '<strong>Real-ESRGAN ×4</strong>: 0.35 s/tile fast dark-sign denoiser (only when no faces, fur, or stars are in frame).',
        watch: 'Kandinsky Faithful and Balanced re-synthesize high-ISO sensor noise into gritty sandpaper static on dark night bokeh (low_thursday/real).',
      },
      mid: {
        model: 'SwinIR ×4 Real, or DAT2 ×4 RealWebPhoto v4',
        why: 'Both fit in 2.5–4 GB app memory estimate and handle dark sensor noise and night bokeh cleanly.',
        runner: '<strong>RealPLKSR ×4 NomosWebPhoto (Best)</strong>: 0.22 s DISTS #1 on daylight web JPEGs (market).',
        watch: 'Avoid RealPLKSR on dark night foliage noise (hallucinated fur texture out of shadow blotches on low_thursday/real).',
      },
      cpu: {
        model: 'Real-ESRGAN ×4 (dark signs without faces), LocalSR Photo M (general)',
        why: 'Fastest noise/block suppression on CPU when faces are absent; Photo M when people or small text are present.',
        runner: '<strong>SCUNet denoise, then LocalSR Photo S</strong>: fast modular cleanup.',
        watch: 'Never use HAT-L/S on noisy low-light JPEGs (rainbow chroma worms).',
      },
    },
    damaged: {
      high: {
        model: 'Kandinsky Faithful (web JPEGs & storefronts without small prices/faces), or SwinIR / DAT2',
        why: 'In the blind check Kandinsky Faithful beat Best across shop, market, bicycle, guildhouse, books, and lane; SwinIR ×4 Real edged DISTS #1 on shop (0.1134 vs Faithful #2 at 0.1173) in 2.40 s and cleaned the lower display window better, while DAT2 BHI won dark night bokeh (low_thursday/real).',
        runner: '<strong>RealPLKSR ×4 NomosWebPhoto (Best)</strong>: 0.22 s DISTS #1 on compressed daylight market JPEGs.',
        watch: 'Check small prices ($2.99 / $9.99), shadowed people, and heraldic colours before keeping a Kandinsky output.',
      },
      mid: {
        model: 'SwinIR ×4 Real (low-light noise), or RealPLKSR ×4 NomosWebPhoto (daylight web JPEG)',
        why: 'Covers both low-light noise (SwinIR, ~2.5 GB est.) and compressed web photos (RealPLKSR, ~1.2 GB est.) on 8 GB Macs and 4–8 GB GPUs.',
        runner: '<strong>Real-ESRGAN ×4</strong>: 0.35–0.43 s/tile fast smoother on non-portrait night shots.',
        watch: 'Tick NAFNet Blur first if low-light shutter drag caused motion blur.',
      },
      cpu: {
        model: 'LocalSR Photo M (with Noise or JPEG artifacts fix ticked)',
        why: 'Practical CPU runtime without GAN fur hallucinations in dark shadows.',
        runner: '<strong>Real-ESRGAN ×4</strong>: for graphic night signs with no people.',
        watch: 'Kandinsky does not run on CPU.',
      },
    },
    already_upscaled: {
      high: {
        model: 'Kandinsky ImageSR 2.0 (1× Balanced)',
        why: 'Won 9 of 9 blind comparisons across the soft live-site scenes (shop, market, bicycle, guildhouse, books, cat, longhair, sign, and lane), cutting DISTS from 0.1945 to 0.1097 (+1.56 dB PSNR-Y) on shop/x1soft in one 10 s tile.',
        runner: '<strong>1× SCUNet / NAFNet SIDD + HVI-CIDNet (Labs)</strong>: when you only want noise removal and shadow lift without generative sharpening.',
        watch: 'Verify small prices and book-spine titles, or use 1× FBCNN + SCUNet where text must not change.',
      },
      mid: {
        model: '1× Noise at Light (SCUNet Color) + FBCNN Color (or Kandinsky Q8 1× Balanced on CUDA/ROCm)',
        why: 'Cleans noisy or blocky web photos at native size inside 1.5–2.5 GB memory estimate.',
        runner: '<strong>HVI-CIDNet (Labs)</strong>: 7.9 MB low-light brightener (~7.5 GB GPU est., 16 GB+ Mac).',
        watch: 'Tick Noise alongside Low light if brightening reveals shadow grain.',
      },
      cpu: {
        model: 'Same size + Noise at Light (SCUNet Color) + FBCNN Color',
        why: 'Non-generative 1× noise and JPEG block cleanup on CPU.',
        runner: '<strong>Leave it untouched</strong>: if the file shows no JPEG blocks or grain.',
        watch: 'Kandinsky 1× does not run on CPU.',
      },
    },
  },
} satisfies Record<string, PickerSubject>;

export type PickerSubjectKey = keyof typeof PICKER;

/** Subjects whose already-upscaled pick is explained in the same-size (1×) section rather than a crop. */
const X1_SECTION_SUBJECTS: readonly string[] = ['buildings', 'foliage', 'fur', 'jpeg_low'];

/** Guide anchor that explains a pick (same rule as the quick picker's link). */
export function pickerJump(subject: PickerSubjectKey, condition: PickerCondition): string {
  if (condition === 'already_upscaled' && X1_SECTION_SUBJECTS.includes(subject)) return '#same-size-x1';
  return PICKER[subject].jump;
}
