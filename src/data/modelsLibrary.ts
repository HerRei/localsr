export interface ModelRowData {
  id: string;
  group: string;
  held: boolean;
  ane: boolean;
  preset: boolean;
  labs: boolean;
  search: string;
  summaryHtml: string;
  sheetHtml: string;
}

export interface ModelGroupData {
  id: string;
  title: string;
  desc: string;
  held: boolean;
  rows: ModelRowData[];
}

export const MODEL_GROUPS: ModelGroupData[] = [
  {
    "id": "upscale",
    "title": "Photos",
    "desc": "Enlarge a photo two to four times.",
    "held": false,
    "rows": [
      {
        "id": "m-photo-s",
        "group": "upscale",
        "held": false,
        "ane": true,
        "preset": true,
        "labs": false,
        "search": "localsr photo s quick fast everyday photos hermes reisner 4× 2.5 mb cc by 4.0 for. the first choice for photos, and what the quick preset uses. a compact network trained only on public-domain (cc0) photos. not for. photos only: not trained for illustration, anime or pixel art. on soft, noisy camera photos real-esrgan restores more. speed. 188 ms per input megapixel on an m1 pro’s neural engine. how it was trained and tested task upscale scale 4× download 2.5 mb memory about 0.5 gb runs on mac: neural engine, every operation. windows and linux: graphics card or cpu. with an intel npu selected it runs on the cpu. author hermes reisner source github.com/herrei/localsr-models licence cc by 4.0 commercial use allowed, with credit to the author. pinned file 2,479,984 bytes 73e4b540753cbe8ba2897cef2c6c3e8e51436835fa6c67217a997c3e1b13ea17",
        "summaryHtml": "<span class=\"mm-name\">LocalSR Photo S <span class=\"k-tag k-tag-solid\">Quick</span></span><span class=\"mm-sum\">Fast everyday photos</span><span class=\"mm-by\">Hermes Reisner</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">2.5 MB</span><span class=\"mm-lic\">CC BY 4.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> The first choice for photos, and what the Quick preset uses. A compact network trained only on public-domain (CC0) photos.</p><p><strong>Not for.</strong> Photos only: not trained for illustration, anime or pixel art. On soft, noisy camera photos Real-ESRGAN restores more.</p><p><strong>Speed.</strong> 188 ms per input megapixel on an M1 Pro’s Neural Engine.</p><p><a class=\"k-link\" href=\"localsr/\">How it was trained and tested</a></p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Upscale</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>2.5 MB</dd></div><div><dt>Memory</dt><dd>About 0.5 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Neural Engine, every operation. Windows and Linux: graphics card or CPU. With an Intel NPU selected it runs on the CPU.</dd></div><div><dt>Author</dt><dd>Hermes Reisner</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/HerRei/localsr-models\">github.com/HerRei/localsr-models</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>2,479,984 bytes<code class=\"mm-hash\">73e4b540753cbe8ba2897cef2c6c3e8e51436835fa6c67217a997c3e1b13ea17</code></dd></div></dl>"
      },
      {
        "id": "m-best",
        "group": "upscale",
        "held": false,
        "ane": false,
        "preset": true,
        "labs": true,
        "search": "realplksr ×4 nomoswebphoto best labs more photo detail than quick, and slower philip hofmann 4× 29.7 mb cc by 4.0 for. what the best preset uses for photos. trained on real-world jpeg damage; it brings out more detail than quick and takes longer. task upscale scale 4× download 29.7 mb memory about 1.2 gb runs on mac: apple gpu, through core ml. author philip hofmann source huggingface.co/phips/4xnomoswebphoto_realplksr licence cc by 4.0 commercial use allowed, with credit to the author. pinned file 29,683,482 bytes a9db66c9b674c6a5025b6ef3bee71a57c33b8605d8a2de0980470f89002efbbe",
        "summaryHtml": "<span class=\"mm-name\">RealPLKSR ×4 NomosWebPhoto <span class=\"k-tag k-tag-solid\">Best</span> <span class=\"k-tag\">Labs</span></span><span class=\"mm-sum\">More photo detail than Quick, and slower</span><span class=\"mm-by\">Philip Hofmann</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">29.7 MB</span><span class=\"mm-lic\">CC BY 4.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> What the Best preset uses for photos. Trained on real-world JPEG damage; it brings out more detail than Quick and takes longer.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Upscale</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>29.7 MB</dd></div><div><dt>Memory</dt><dd>About 1.2 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Apple GPU, through Core ML.</dd></div><div><dt>Author</dt><dd>Philip Hofmann</dd></div><div><dt>Source</dt><dd><a href=\"https://huggingface.co/Phips/4xNomosWebPhoto_RealPLKSR\">huggingface.co/Phips/4xNomosWebPhoto_RealPLKSR</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>29,683,482 bytes<code class=\"mm-hash\">a9db66c9b674c6a5025b6ef3bee71a57c33b8605d8a2de0980470f89002efbbe</code></dd></div></dl>"
      },
      {
        "id": "m-photo-m",
        "group": "upscale",
        "held": false,
        "ane": true,
        "preset": false,
        "labs": false,
        "search": "localsr photo m detailed photos and soft camera shots hermes reisner 4× 8.1 mb cc by 4.0 for. detailed photos and soft camera shots. trained on cc0 photos with an added lens-blur regime. it is in the library; no preset picks it. not for. photos only: not trained for illustration, anime or pixel art. speed. 485 ms per input megapixel on an m1 pro’s neural engine. how it was trained and tested task upscale scale 4× download 8.1 mb memory about 0.7 gb runs on mac: neural engine, every operation. windows and linux: graphics card or cpu. with an intel npu selected it runs on the cpu. author hermes reisner source github.com/herrei/localsr-models licence cc by 4.0 commercial use allowed, with credit to the author. pinned file 8,142,848 bytes 5446207377284658a3c306dd5eac0aa2662f4f9344ee10f59ea3ab4ec67c18c1",
        "summaryHtml": "<span class=\"mm-name\">LocalSR Photo M</span><span class=\"mm-sum\">Detailed photos and soft camera shots</span><span class=\"mm-by\">Hermes Reisner</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">8.1 MB</span><span class=\"mm-lic\">CC BY 4.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> Detailed photos and soft camera shots. Trained on CC0 photos with an added lens-blur regime. It is in the library; no preset picks it.</p><p><strong>Not for.</strong> Photos only: not trained for illustration, anime or pixel art.</p><p><strong>Speed.</strong> 485 ms per input megapixel on an M1 Pro’s Neural Engine.</p><p><a class=\"k-link\" href=\"localsr/\">How it was trained and tested</a></p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Upscale</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>8.1 MB</dd></div><div><dt>Memory</dt><dd>About 0.7 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Neural Engine, every operation. Windows and Linux: graphics card or CPU. With an Intel NPU selected it runs on the CPU.</dd></div><div><dt>Author</dt><dd>Hermes Reisner</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/HerRei/localsr-models\">github.com/HerRei/localsr-models</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>8,142,848 bytes<code class=\"mm-hash\">5446207377284658a3c306dd5eac0aa2662f4f9344ee10f59ea3ab4ec67c18c1</code></dd></div></dl>"
      },
      {
        "id": "m-span",
        "group": "upscale",
        "held": false,
        "ane": true,
        "preset": false,
        "labs": false,
        "search": "span ×4 nomosuni fast photos, seconds even on a cpu philip hofmann 4× 4.5 mb cc by 4.0 for. a very light photo upscaler: seconds even on a cpu. it was the quick preset until 0.5.2. task upscale scale 4× download 4.5 mb memory about 0.5 gb runs on mac: neural engine. runs on the intel npu too. author philip hofmann source github.com/phhofm/models licence cc by 4.0 commercial use allowed, with credit to the author. pinned file 4,546,346 bytes 3a9037c36de90e7825c030176c8e193dfd7897ef4b5df91b8bdc59ffb6ab65ca",
        "summaryHtml": "<span class=\"mm-name\">SPAN ×4 NomosUni</span><span class=\"mm-sum\">Fast photos, seconds even on a CPU</span><span class=\"mm-by\">Philip Hofmann</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">4.5 MB</span><span class=\"mm-lic\">CC BY 4.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> A very light photo upscaler: seconds even on a CPU. It was the Quick preset until 0.5.2.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Upscale</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>4.5 MB</dd></div><div><dt>Memory</dt><dd>About 0.5 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Neural Engine. Runs on the Intel NPU too.</dd></div><div><dt>Author</dt><dd>Philip Hofmann</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/Phhofm/models\">github.com/Phhofm/models</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>4,546,346 bytes<code class=\"mm-hash\">3a9037c36de90e7825c030176c8e193dfd7897ef4b5df91b8bdc59ffb6ab65ca</code></dd></div></dl>"
      },
      {
        "id": "m-real-esrgan-x4",
        "group": "upscale",
        "held": false,
        "ane": true,
        "preset": false,
        "labs": false,
        "search": "real-esrgan ×4 the classic photo upscaler, robust on unknown damage xintao wang et al. 4× 67.0 mb bsd-3-clause for. the classic real-world photo upscaler. robust on photos with unknown blur, noise and compression; smoother than the best model on fine texture. task upscale scale 4× download 67.0 mb memory about 1.8 gb runs on mac: neural engine. runs on the intel npu too. author xintao wang et al. source github.com/xinntao/real-esrgan licence bsd-3-clause commercial use allowed, with credit to the author. pinned file 67,040,989 bytes 4fa0d38905f75ac06eb49a7951b426670021be3018265fd191d2125df9d682f1",
        "summaryHtml": "<span class=\"mm-name\">Real-ESRGAN ×4</span><span class=\"mm-sum\">The classic photo upscaler, robust on unknown damage</span><span class=\"mm-by\">Xintao Wang et al.</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">67.0 MB</span><span class=\"mm-lic\">BSD-3-Clause</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> The classic real-world photo upscaler. Robust on photos with unknown blur, noise and compression; smoother than the Best model on fine texture.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Upscale</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>67.0 MB</dd></div><div><dt>Memory</dt><dd>About 1.8 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Neural Engine. Runs on the Intel NPU too.</dd></div><div><dt>Author</dt><dd>Xintao Wang et al.</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/xinntao/Real-ESRGAN\">github.com/xinntao/Real-ESRGAN</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://opensource.org/license/bsd-3-clause\">BSD-3-Clause</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>67,040,989 bytes<code class=\"mm-hash\">4fa0d38905f75ac06eb49a7951b426670021be3018265fd191d2125df9d682f1</code></dd></div></dl>"
      },
      {
        "id": "m-real-esrgan-x2",
        "group": "upscale",
        "held": false,
        "ane": true,
        "preset": false,
        "labs": false,
        "search": "real-esrgan ×2 native 2× for modest enlargements xintao wang et al. 2× 67.1 mb bsd-3-clause for. a native 2× model for modest enlargements. it avoids the extra downscaling a 4× model needs when a true 2× result is wanted. task upscale scale 2× download 67.1 mb memory about 1.8 gb runs on mac: can run on the neural engine. runs on the intel npu too. author xintao wang et al. source github.com/xinntao/real-esrgan licence bsd-3-clause commercial use allowed, with credit to the author. pinned file 67,061,725 bytes 49fafd45f8fd7aa8d31ab2a22d14d91b536c34494a5cfe31eb5d89c2fa266abb",
        "summaryHtml": "<span class=\"mm-name\">Real-ESRGAN ×2</span><span class=\"mm-sum\">Native 2× for modest enlargements</span><span class=\"mm-by\">Xintao Wang et al.</span><span class=\"mm-n\">2×</span><span class=\"mm-n\">67.1 MB</span><span class=\"mm-lic\">BSD-3-Clause</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> A native 2× model for modest enlargements. It avoids the extra downscaling a 4× model needs when a true 2× result is wanted.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Upscale</dd></div><div><dt>Scale</dt><dd>2×</dd></div><div><dt>Download</dt><dd>67.1 MB</dd></div><div><dt>Memory</dt><dd>About 1.8 GB</dd></div><div><dt>Runs on</dt><dd>Mac: can run on the Neural Engine. Runs on the Intel NPU too.</dd></div><div><dt>Author</dt><dd>Xintao Wang et al.</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/xinntao/Real-ESRGAN\">github.com/xinntao/Real-ESRGAN</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://opensource.org/license/bsd-3-clause\">BSD-3-Clause</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>67,061,725 bytes<code class=\"mm-hash\">49fafd45f8fd7aa8d31ab2a22d14d91b536c34494a5cfe31eb5d89c2fa266abb</code></dd></div></dl>"
      },
      {
        "id": "m-swinir",
        "group": "upscale",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": false,
        "search": "swinir ×4 real transformer upscaler, sharp and slower jingyun liang et al. 4× 67.1 mb apache-2.0 for. a transformer upscaler trained on real-world degradation: sharp, and slower. strong on real photographs with mixed blur and compression. task upscale scale 4× download 67.1 mb memory about 2.5 gb runs on mac: apple gpu. author jingyun liang et al. source github.com/jingyunliang/swinir licence apache-2.0 commercial use allowed, with credit to the author. pinned file 67,129,861 bytes b9afb61e65e04eb7f8aba5095d070bbe9af28df76acd0c9405aeb33b814bcfc6",
        "summaryHtml": "<span class=\"mm-name\">SwinIR ×4 Real</span><span class=\"mm-sum\">Transformer upscaler, sharp and slower</span><span class=\"mm-by\">Jingyun Liang et al.</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">67.1 MB</span><span class=\"mm-lic\">Apache-2.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> A transformer upscaler trained on real-world degradation: sharp, and slower. Strong on real photographs with mixed blur and compression.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Upscale</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>67.1 MB</dd></div><div><dt>Memory</dt><dd>About 2.5 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Apple GPU.</dd></div><div><dt>Author</dt><dd>Jingyun Liang et al.</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/JingyunLiang/SwinIR\">github.com/JingyunLiang/SwinIR</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://www.apache.org/licenses/LICENSE-2.0\">Apache-2.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>67,129,861 bytes<code class=\"mm-hash\">b9afb61e65e04eb7f8aba5095d070bbe9af28df76acd0c9405aeb33b814bcfc6</code></dd></div></dl>"
      },
      {
        "id": "m-hat-s",
        "group": "upscale",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": false,
        "search": "hat-s ×4 lighter hat for laptops and small graphics cards xpixel group 4× 81.1 mb apache-2.0 for. the lightest official hat variant, for laptops and smaller graphics cards. task upscale scale 4× download 81.1 mb memory about 2 gb runs on mac: apple gpu. author xpixel group source github.com/xpixelgroup/hat licence apache-2.0 commercial use allowed, with credit to the author. pinned file 81,089,561 bytes a92f81bd2c0c1aaa371a6e4d6cac69e749fde2e36196885ee47a4a3667542c9a",
        "summaryHtml": "<span class=\"mm-name\">HAT-S ×4</span><span class=\"mm-sum\">Lighter HAT for laptops and small graphics cards</span><span class=\"mm-by\">XPixel Group</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">81.1 MB</span><span class=\"mm-lic\">Apache-2.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> The lightest official HAT variant, for laptops and smaller graphics cards.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Upscale</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>81.1 MB</dd></div><div><dt>Memory</dt><dd>About 2 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Apple GPU.</dd></div><div><dt>Author</dt><dd>XPixel Group</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/XPixelGroup/HAT\">github.com/XPixelGroup/HAT</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://www.apache.org/licenses/LICENSE-2.0\">Apache-2.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>81,089,561 bytes<code class=\"mm-hash\">a92f81bd2c0c1aaa371a6e4d6cac69e749fde2e36196885ee47a4a3667542c9a</code></dd></div></dl>"
      },
      {
        "id": "m-hat-l",
        "group": "upscale",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": false,
        "search": "hat-l ×4 imagenet highest fidelity on clean sources, slow xpixel group 4× 165.8 mb apache-2.0 for. the largest official hat variant: the highest fidelity on clean sources, at the highest cost. for capable hardware. task upscale scale 4× download 165.8 mb memory about 6 gb runs on mac: apple gpu. author xpixel group source github.com/xpixelgroup/hat licence apache-2.0 commercial use allowed, with credit to the author. pinned file 165,774,123 bytes 5992bd38522f2b8faf11ea4bd8ee08de92465bb66892166576999afc36d60043",
        "summaryHtml": "<span class=\"mm-name\">HAT-L ×4 ImageNet</span><span class=\"mm-sum\">Highest fidelity on clean sources, slow</span><span class=\"mm-by\">XPixel Group</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">165.8 MB</span><span class=\"mm-lic\">Apache-2.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> The largest official HAT variant: the highest fidelity on clean sources, at the highest cost. For capable hardware.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Upscale</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>165.8 MB</dd></div><div><dt>Memory</dt><dd>About 6 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Apple GPU.</dd></div><div><dt>Author</dt><dd>XPixel Group</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/XPixelGroup/HAT\">github.com/XPixelGroup/HAT</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://www.apache.org/licenses/LICENSE-2.0\">Apache-2.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>165,774,123 bytes<code class=\"mm-hash\">5992bd38522f2b8faf11ea4bd8ee08de92465bb66892166576999afc36d60043</code></dd></div></dl>"
      },
      {
        "id": "m-dat2-bhi",
        "group": "upscale",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": false,
        "search": "dat2 ×4 bhi real lettering, buildings and clean photos, very slow philip hofmann 4× 140.2 mb cc by 4.0 for. sharpest on lettering, masonry and clean photos. no preset picks it: choose it in the library. not for. foliage and fur can come out soft. on an m1 pro it takes about ten times as long as best: around 73 seconds per megapixel of input. task upscale scale 4× download 140.2 mb memory about 4 gb runs on mac: apple gpu. author philip hofmann source huggingface.co/phips/4xbhi_dat2_real licence cc by 4.0 commercial use allowed, with credit to the author. pinned file 140,196,334 bytes 14d85e754935332e289d04ab9c29ca2ebaf33dcc8ead4a637d92fe3fbbaaa0b0",
        "summaryHtml": "<span class=\"mm-name\">DAT2 ×4 BHI Real</span><span class=\"mm-sum\">Lettering, buildings and clean photos, very slow</span><span class=\"mm-by\">Philip Hofmann</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">140.2 MB</span><span class=\"mm-lic\">CC BY 4.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> Sharpest on lettering, masonry and clean photos. No preset picks it: choose it in the library.</p><p><strong>Not for.</strong> Foliage and fur can come out soft. On an M1 Pro it takes about ten times as long as Best: around 73 seconds per megapixel of input.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Upscale</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>140.2 MB</dd></div><div><dt>Memory</dt><dd>About 4 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Apple GPU.</dd></div><div><dt>Author</dt><dd>Philip Hofmann</dd></div><div><dt>Source</dt><dd><a href=\"https://huggingface.co/Phips/4xBHI_dat2_real\">huggingface.co/Phips/4xBHI_dat2_real</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>140,196,334 bytes<code class=\"mm-hash\">14d85e754935332e289d04ab9c29ca2ebaf33dcc8ead4a637d92fe3fbbaaa0b0</code></dd></div></dl>"
      },
      {
        "id": "m-dat2-realwebphoto",
        "group": "upscale",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": false,
        "search": "dat2 ×4 realwebphoto v4 noisy, compressed web and phone photos, very slow philip hofmann 4× 140.3 mb cc by 4.0 for. for photos that were resized, compressed and noisy before upscaling, such as web and phone copies. no preset picks it: choose it in the library. not for. on an m1 pro it takes about ten times as long as best: around 73 seconds per megapixel of input. task upscale scale 4× download 140.3 mb memory about 4 gb runs on mac: apple gpu. author philip hofmann source huggingface.co/phips/4xrealwebphoto_v4_dat2 licence cc by 4.0 commercial use allowed, with credit to the author. pinned file 140,299,118 bytes 9b82f8f60826e59b9d2e56a6e6ad9a842b84d57a9ec5ed7377bf120032b2c4c9",
        "summaryHtml": "<span class=\"mm-name\">DAT2 ×4 RealWebPhoto v4</span><span class=\"mm-sum\">Noisy, compressed web and phone photos, very slow</span><span class=\"mm-by\">Philip Hofmann</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">140.3 MB</span><span class=\"mm-lic\">CC BY 4.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> For photos that were resized, compressed and noisy before upscaling, such as web and phone copies. No preset picks it: choose it in the library.</p><p><strong>Not for.</strong> On an M1 Pro it takes about ten times as long as Best: around 73 seconds per megapixel of input.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Upscale</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>140.3 MB</dd></div><div><dt>Memory</dt><dd>About 4 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Apple GPU.</dd></div><div><dt>Author</dt><dd>Philip Hofmann</dd></div><div><dt>Source</dt><dd><a href=\"https://huggingface.co/Phips/4xRealWebPhoto_v4_dat2\">huggingface.co/Phips/4xRealWebPhoto_v4_dat2</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>140,299,118 bytes<code class=\"mm-hash\">9b82f8f60826e59b9d2e56a6e6ad9a842b84d57a9ec5ed7377bf120032b2c4c9</code></dd></div></dl>"
      }
    ]
  },
  {
    "id": "anime",
    "title": "Illustration, anime and manga",
    "desc": "Set Content to Illustration, and the presets pick these.",
    "held": false,
    "rows": [
      {
        "id": "m-real-esrgan-anime",
        "group": "anime",
        "held": false,
        "ane": true,
        "preset": true,
        "labs": false,
        "search": "real-esrgan ×4 anime quick fast anime and illustration, clean lines and flat colour xintao wang et al. 4× 17.9 mb bsd-3-clause for. what quick uses for illustrations. a compact network for anime and drawings: crisp lines and flat colour, in a fraction of the time of the photo models. task upscale scale 4× download 17.9 mb memory about 0.9 gb runs on mac: neural engine. runs on the intel npu too. author xintao wang et al. source github.com/xinntao/real-esrgan licence bsd-3-clause commercial use allowed, with credit to the author. pinned file 17,938,799 bytes f872d837d3c90ed2e05227bed711af5671a6fd1c9f7d7e91c911a61f155e99da",
        "summaryHtml": "<span class=\"mm-name\">Real-ESRGAN ×4 Anime <span class=\"k-tag k-tag-solid\">Quick</span></span><span class=\"mm-sum\">Fast anime and illustration, clean lines and flat colour</span><span class=\"mm-by\">Xintao Wang et al.</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">17.9 MB</span><span class=\"mm-lic\">BSD-3-Clause</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> What Quick uses for illustrations. A compact network for anime and drawings: crisp lines and flat colour, in a fraction of the time of the photo models.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Upscale</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>17.9 MB</dd></div><div><dt>Memory</dt><dd>About 0.9 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Neural Engine. Runs on the Intel NPU too.</dd></div><div><dt>Author</dt><dd>Xintao Wang et al.</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/xinntao/Real-ESRGAN\">github.com/xinntao/Real-ESRGAN</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://opensource.org/license/bsd-3-clause\">BSD-3-Clause</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>17,938,799 bytes<code class=\"mm-hash\">f872d837d3c90ed2e05227bed711af5671a6fd1c9f7d7e91c911a61f155e99da</code></dd></div></dl>"
      },
      {
        "id": "m-esrgan-hfa2k",
        "group": "anime",
        "held": false,
        "ane": true,
        "preset": true,
        "labs": false,
        "search": "esrgan ×4 hfa2k best anime and illustration, keeps colours and fine lines philip hofmann 4× 33.7 mb cc by 4.0 for. what best uses for illustrations since 0.6.0. it keeps flat colours, white paper, qr codes and fine line art. task upscale scale 4× download 33.7 mb memory about 1.8 gb runs on mac: can run on the neural engine. runs on the intel npu too. author philip hofmann source github.com/phhofm/models/releases/tag/4xhfa2k licence cc by 4.0 commercial use allowed, with credit to the author. pinned file 33,676,982 bytes 74fa66be8d316a7db40292e9c1dd13ffced8e838bd4351284dc0d7422e1a0743",
        "summaryHtml": "<span class=\"mm-name\">ESRGAN ×4 HFA2k <span class=\"k-tag k-tag-solid\">Best</span></span><span class=\"mm-sum\">Anime and illustration, keeps colours and fine lines</span><span class=\"mm-by\">Philip Hofmann</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">33.7 MB</span><span class=\"mm-lic\">CC BY 4.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> What Best uses for illustrations since 0.6.0. It keeps flat colours, white paper, QR codes and fine line art.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Upscale</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>33.7 MB</dd></div><div><dt>Memory</dt><dd>About 1.8 GB</dd></div><div><dt>Runs on</dt><dd>Mac: can run on the Neural Engine. Runs on the Intel NPU too.</dd></div><div><dt>Author</dt><dd>Philip Hofmann</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/Phhofm/models/releases/tag/4xHFA2k\">github.com/Phhofm/models/releases/tag/4xHFA2k</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>33,676,982 bytes<code class=\"mm-hash\">74fa66be8d316a7db40292e9c1dd13ffced8e838bd4351284dc0d7422e1a0743</code></dd></div></dl>"
      },
      {
        "id": "m-realplksr-hfa2k",
        "group": "anime",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": true,
        "search": "realplksr ×4 hfa2k labs anime frames; can wash out colour on scans philip hofmann 4× 29.7 mb cc by 4.0 for. an experimental upscaler for anime frames. not for. it can soften fine lines and screentones, darken white paper and reduce colour saturation on manga and comic scans. that is why best no longer uses it. task upscale scale 4× download 29.7 mb memory about 0.8 gb runs on mac: apple gpu, through core ml. author philip hofmann source huggingface.co/phips/4xhfa2k_ludvae_realplksr_dysample licence cc by 4.0 commercial use allowed, with credit to the author. pinned file 29,715,988 bytes c6e44af18fd3159787b0dbf81d432a6c1ba12c736fc1184b107ed091e49e327c",
        "summaryHtml": "<span class=\"mm-name\">RealPLKSR ×4 HFA2k <span class=\"k-tag\">Labs</span></span><span class=\"mm-sum\">Anime frames; can wash out colour on scans</span><span class=\"mm-by\">Philip Hofmann</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">29.7 MB</span><span class=\"mm-lic\">CC BY 4.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> An experimental upscaler for anime frames.</p><p><strong>Not for.</strong> It can soften fine lines and screentones, darken white paper and reduce colour saturation on manga and comic scans. That is why Best no longer uses it.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Upscale</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>29.7 MB</dd></div><div><dt>Memory</dt><dd>About 0.8 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Apple GPU, through Core ML.</dd></div><div><dt>Author</dt><dd>Philip Hofmann</dd></div><div><dt>Source</dt><dd><a href=\"https://huggingface.co/Phips/4xHFA2k_ludvae_realplksr_dysample\">huggingface.co/Phips/4xHFA2k_ludvae_realplksr_dysample</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>29,715,988 bytes<code class=\"mm-hash\">c6e44af18fd3159787b0dbf81d432a6c1ba12c736fc1184b107ed091e49e327c</code></dd></div></dl>"
      }
    ]
  },
  {
    "id": "denoise",
    "title": "Noise",
    "desc": "Tick Noise. These keep the size of the picture.",
    "held": false,
    "rows": [
      {
        "id": "m-realplksr-denoise",
        "group": "denoise",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": false,
        "search": "realplksr denoise fast photo denoising philip hofmann 1× 29.6 mb cc by 4.0 for. fast, light denoising for photos. task noise fix scale same size download 29.6 mb memory about 1 gb runs on mac: apple gpu, through core ml. author philip hofmann source github.com/phhofm/models licence cc by 4.0 commercial use allowed, with credit to the author. pinned file 29,559,554 bytes f4774fbe13ceaa9df390343c2baaa980061458ef27292fa6aca6740d87608a8e",
        "summaryHtml": "<span class=\"mm-name\">RealPLKSR Denoise</span><span class=\"mm-sum\">Fast photo denoising</span><span class=\"mm-by\">Philip Hofmann</span><span class=\"mm-n\">1×</span><span class=\"mm-n\">29.6 MB</span><span class=\"mm-lic\">CC BY 4.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> Fast, light denoising for photos.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Noise fix</dd></div><div><dt>Scale</dt><dd>Same size</dd></div><div><dt>Download</dt><dd>29.6 MB</dd></div><div><dt>Memory</dt><dd>About 1 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Apple GPU, through Core ML.</dd></div><div><dt>Author</dt><dd>Philip Hofmann</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/Phhofm/models\">github.com/Phhofm/models</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>29,559,554 bytes<code class=\"mm-hash\">f4774fbe13ceaa9df390343c2baaa980061458ef27292fa6aca6740d87608a8e</code></dd></div></dl>"
      },
      {
        "id": "m-scunet",
        "group": "denoise",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": false,
        "search": "scunet color photos with unknown noise and mild compression kai zhang et al. 1× 72.0 mb apache-2.0 for. denoising for real photos with unknown noise and mild compression. it has no strength setting and keeps texture rather than inventing it. task noise fix scale same size download 72.0 mb memory about 1.5 gb runs on mac: apple gpu. author kai zhang et al. source github.com/cszn/scunet licence apache-2.0 commercial use allowed, with credit to the author. pinned file 71,982,841 bytes fa78899ba2caec9d235a900e91d96c689da71c42029230c2028b00f09f809c2e",
        "summaryHtml": "<span class=\"mm-name\">SCUNet Color</span><span class=\"mm-sum\">Photos with unknown noise and mild compression</span><span class=\"mm-by\">Kai Zhang et al.</span><span class=\"mm-n\">1×</span><span class=\"mm-n\">72.0 MB</span><span class=\"mm-lic\">Apache-2.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> Denoising for real photos with unknown noise and mild compression. It has no strength setting and keeps texture rather than inventing it.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Noise fix</dd></div><div><dt>Scale</dt><dd>Same size</dd></div><div><dt>Download</dt><dd>72.0 MB</dd></div><div><dt>Memory</dt><dd>About 1.5 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Apple GPU.</dd></div><div><dt>Author</dt><dd>Kai Zhang et al.</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/cszn/SCUNet\">github.com/cszn/SCUNet</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://www.apache.org/licenses/LICENSE-2.0\">Apache-2.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>71,982,841 bytes<code class=\"mm-hash\">fa78899ba2caec9d235a900e91d96c689da71c42029230c2028b00f09f809c2e</code></dd></div></dl>"
      },
      {
        "id": "m-nafnet-sidd",
        "group": "denoise",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": false,
        "search": "nafnet sidd width64 strongest camera-noise removal, large download liangyu chen, xiaojie chu, xiangyu zhang, and jian sun 1× 464.2 mb mit for. the strongest removal of real camera noise in the library, and a large download. not for. on some scanned documents its output turns unstable. localsr detects that and does not write the result. with directml on windows its results can differ from the cpu’s. task noise fix scale same size download 464.2 mb memory about 4 gb runs on mac: apple gpu. runs on the intel npu too. author liangyu chen, xiaojie chu, xiangyu zhang, and jian sun source github.com/megvii-research/nafnet licence mit commercial use allowed. pinned file 464,154,961 bytes cd685efaae01f7c4e9951f2deab05780079c8eb1e49ed664b72f6db04dabb445",
        "summaryHtml": "<span class=\"mm-name\">NAFNet SIDD Width64</span><span class=\"mm-sum\">Strongest camera-noise removal, large download</span><span class=\"mm-by\">Liangyu Chen, Xiaojie Chu, Xiangyu Zhang, and Jian Sun</span><span class=\"mm-n\">1×</span><span class=\"mm-n\">464.2 MB</span><span class=\"mm-lic\">MIT</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> The strongest removal of real camera noise in the library, and a large download.</p><p><strong>Not for.</strong> On some scanned documents its output turns unstable. LocalSR detects that and does not write the result. With DirectML on Windows its results can differ from the CPU’s.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Noise fix</dd></div><div><dt>Scale</dt><dd>Same size</dd></div><div><dt>Download</dt><dd>464.2 MB</dd></div><div><dt>Memory</dt><dd>About 4 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Apple GPU. Runs on the Intel NPU too.</dd></div><div><dt>Author</dt><dd>Liangyu Chen, Xiaojie Chu, Xiangyu Zhang, and Jian Sun</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/megvii-research/NAFNet\">github.com/megvii-research/NAFNet</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://opensource.org/license/mit\">MIT</a><small>Commercial use allowed.</small></dd></div><div><dt>Pinned file</dt><dd>464,154,961 bytes<code class=\"mm-hash\">cd685efaae01f7c4e9951f2deab05780079c8eb1e49ed664b72f6db04dabb445</code></dd></div></dl>"
      }
    ]
  },
  {
    "id": "deblur-jpeg",
    "title": "Blur and JPEG damage",
    "desc": "Tick Blur or JPEG artifacts. Each is repaired before the picture is enlarged.",
    "held": false,
    "rows": [
      {
        "id": "m-nafnet-deblur",
        "group": "deblur-jpeg",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": false,
        "search": "nafnet gopro deblur camera-shake blur liangyu chen et al. / megvii-research 1× 271.8 mb mit for. removes camera-motion blur from a single photo. the blur fix uses it. not for. it breaks on line art, screentone, qr codes and pictures that are already sharp. localsr never keeps such a result: it enlarges the picture without the fix and says so. task blur fix scale same size download 271.8 mb memory about 1.5 gb runs on mac: apple gpu. runs on the intel npu too. author liangyu chen et al. / megvii-research source github.com/megvii-research/nafnet licence mit commercial use allowed. pinned file 271,778,961 bytes 329d3ab4077b8d6b7ff61de376e483714667960bf85be027bf4335cda701196f",
        "summaryHtml": "<span class=\"mm-name\">NAFNet GoPro Deblur</span><span class=\"mm-sum\">Camera-shake blur</span><span class=\"mm-by\">Liangyu Chen et al. / megvii-research</span><span class=\"mm-n\">1×</span><span class=\"mm-n\">271.8 MB</span><span class=\"mm-lic\">MIT</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> Removes camera-motion blur from a single photo. The Blur fix uses it.</p><p><strong>Not for.</strong> It breaks on line art, screentone, QR codes and pictures that are already sharp. LocalSR never keeps such a result: it enlarges the picture without the fix and says so.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Blur fix</dd></div><div><dt>Scale</dt><dd>Same size</dd></div><div><dt>Download</dt><dd>271.8 MB</dd></div><div><dt>Memory</dt><dd>About 1.5 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Apple GPU. Runs on the Intel NPU too.</dd></div><div><dt>Author</dt><dd>Liangyu Chen et al. / megvii-research</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/megvii-research/NAFNet\">github.com/megvii-research/NAFNet</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://opensource.org/license/mit\">MIT</a><small>Commercial use allowed.</small></dd></div><div><dt>Pinned file</dt><dd>271,778,961 bytes<code class=\"mm-hash\">329d3ab4077b8d6b7ff61de376e483714667960bf85be027bf4335cda701196f</code></dd></div></dl>"
      },
      {
        "id": "m-fbcnn",
        "group": "deblur-jpeg",
        "held": false,
        "ane": true,
        "preset": false,
        "labs": false,
        "search": "fbcnn color jpeg blocks, before upscaling jiaxi jiang et al. 1× 287.8 mb apache-2.0 for. removes jpeg blocking before upscaling. the jpeg artifacts fix uses it. task jpeg artifacts fix scale same size download 287.8 mb memory about 2.5 gb runs on mac: neural engine. runs on the intel npu too. author jiaxi jiang et al. source github.com/jiaxi-jiang/fbcnn licence apache-2.0 commercial use allowed, with credit to the author. pinned file 287,755,111 bytes 8b0e4ef23d59cf7ac934a342cb31a17619e4fa4a0b3374a9d78c5174312387e8",
        "summaryHtml": "<span class=\"mm-name\">FBCNN Color</span><span class=\"mm-sum\">JPEG blocks, before upscaling</span><span class=\"mm-by\">Jiaxi Jiang et al.</span><span class=\"mm-n\">1×</span><span class=\"mm-n\">287.8 MB</span><span class=\"mm-lic\">Apache-2.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> Removes JPEG blocking before upscaling. The JPEG artifacts fix uses it.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>JPEG artifacts fix</dd></div><div><dt>Scale</dt><dd>Same size</dd></div><div><dt>Download</dt><dd>287.8 MB</dd></div><div><dt>Memory</dt><dd>About 2.5 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Neural Engine. Runs on the Intel NPU too.</dd></div><div><dt>Author</dt><dd>Jiaxi Jiang et al.</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/jiaxi-jiang/FBCNN\">github.com/jiaxi-jiang/FBCNN</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://www.apache.org/licenses/LICENSE-2.0\">Apache-2.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>287,755,111 bytes<code class=\"mm-hash\">8b0e4ef23d59cf7ac934a342cb31a17619e4fa4a0b3374a9d78c5174312387e8</code></dd></div></dl>"
      }
    ]
  },
  {
    "id": "colour",
    "title": "Colour",
    "desc": "Tick Colour for a black-and-white photo or clip.",
    "held": false,
    "rows": [
      {
        "id": "m-ddcolor",
        "group": "colour",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": false,
        "search": "ddcolor colour for black-and-white photos and video xiaoyang kang et al. · ddcolor 1× 911.9 mb apache-2.0 for. adds colour to black-and-white photos and to black-and-white video. it works on the brightness of the picture and keeps the original detail. not for. the colours are a guess. task colour fix scale same size download 911.9 mb memory about 2 gb runs on mac: apple gpu. on directml, openvino and npu devices it runs on the cpu. author xiaoyang kang et al. · ddcolor source huggingface.co/piddnad/ddcolor_modelscope licence apache-2.0 commercial use allowed, with credit to the author. pinned file 911,914,869 bytes d81711971ec59200da26d5e8a1afae8dd3778d495ea8ad7a7dadc769f403f7e7",
        "summaryHtml": "<span class=\"mm-name\">DDColor</span><span class=\"mm-sum\">Colour for black-and-white photos and video</span><span class=\"mm-by\">Xiaoyang Kang et al. · DDColor</span><span class=\"mm-n\">1×</span><span class=\"mm-n\">911.9 MB</span><span class=\"mm-lic\">Apache-2.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> Adds colour to black-and-white photos and to black-and-white video. It works on the brightness of the picture and keeps the original detail.</p><p><strong>Not for.</strong> The colours are a guess.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Colour fix</dd></div><div><dt>Scale</dt><dd>Same size</dd></div><div><dt>Download</dt><dd>911.9 MB</dd></div><div><dt>Memory</dt><dd>About 2 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Apple GPU. On DirectML, OpenVINO and NPU devices it runs on the CPU.</dd></div><div><dt>Author</dt><dd>Xiaoyang Kang et al. · DDColor</dd></div><div><dt>Source</dt><dd><a href=\"https://huggingface.co/piddnad/ddcolor_modelscope\">huggingface.co/piddnad/ddcolor_modelscope</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://www.apache.org/licenses/LICENSE-2.0\">Apache-2.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>911,914,869 bytes<code class=\"mm-hash\">d81711971ec59200da26d5e8a1afae8dd3778d495ea8ad7a7dadc769f403f7e7</code></dd></div></dl>"
      }
    ]
  },
  {
    "id": "background",
    "title": "Background",
    "desc": "Cut the subject out of a photo.",
    "held": true,
    "rows": [
      {
        "id": "m-birefnet",
        "group": "background",
        "held": true,
        "ane": false,
        "preset": false,
        "labs": false,
        "search": "birefnet background removal zhengpeng et al. 1× 444.5 mb mit for. removes the background of a photo and writes a transparent png, tiff or webp. task remove background scale same size download 444.5 mb runs on on directml, openvino and npu devices it runs on the cpu. author zhengpeng et al. source huggingface.co/zhengpeng7/birefnet licence mit commercial use allowed. pinned file 444,473,596 bytes 9ab37426bf4de0567af6b5d21b16151357149139362e6e8992021b8ce356a154",
        "summaryHtml": "<span class=\"mm-name\">BiRefNet</span><span class=\"mm-sum\">Background removal</span><span class=\"mm-by\">ZhengPeng et al.</span><span class=\"mm-n\">1×</span><span class=\"mm-n\">444.5 MB</span><span class=\"mm-lic\">MIT</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> Removes the background of a photo and writes a transparent PNG, TIFF or WebP.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Remove background</dd></div><div><dt>Scale</dt><dd>Same size</dd></div><div><dt>Download</dt><dd>444.5 MB</dd></div><div><dt>Runs on</dt><dd>On DirectML, OpenVINO and NPU devices it runs on the CPU.</dd></div><div><dt>Author</dt><dd>ZhengPeng et al.</dd></div><div><dt>Source</dt><dd><a href=\"https://huggingface.co/ZhengPeng7/BiRefNet\">huggingface.co/ZhengPeng7/BiRefNet</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://opensource.org/license/mit\">MIT</a><small>Commercial use allowed.</small></dd></div><div><dt>Pinned file</dt><dd>444,473,596 bytes<code class=\"mm-hash\">9ab37426bf4de0567af6b5d21b16151357149139362e6e8992021b8ce356a154</code></dd></div></dl>"
      }
    ]
  },
  {
    "id": "video",
    "title": "Video",
    "desc": "Ordinary video runs frame by frame with the photo models. These work on the clip itself.",
    "held": false,
    "rows": [
      {
        "id": "m-flashvsr",
        "group": "video",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": true,
        "search": "flashvsr v1.1 labs video upscaling over several frames at once junhao zhuang et al. · openimaginglab 4× 6.44 gb apache-2.0 for. video upscaling that looks at several frames at once, so detail stays steadier in motion. not for. large frames are tiled, so a job can take hours. sdr output only. task video scale 4× download 6.44 gb in 3 files memory 16 gb unified memory, or a 12 gb graphics card runs on apple silicon (mlx) and amd graphics on linux (rocm). a cuda engine for nvidia is available. not on directml, openvino or the cpu. author junhao zhuang et al. · openimaginglab source github.com/openimaginglab/flashvsr licence apache-2.0 commercial use allowed, with credit to the author. pinned file 3 files, each pinned by size and sha-256",
        "summaryHtml": "<span class=\"mm-name\">FlashVSR v1.1 <span class=\"k-tag\">Labs</span></span><span class=\"mm-sum\">Video upscaling over several frames at once</span><span class=\"mm-by\">Junhao Zhuang et al. · OpenImagingLab</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">6.44 GB</span><span class=\"mm-lic\">Apache-2.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> Video upscaling that looks at several frames at once, so detail stays steadier in motion.</p><p><strong>Not for.</strong> Large frames are tiled, so a job can take hours. SDR output only.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Video</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>6.44 GB in 3 files</dd></div><div><dt>Memory</dt><dd>16 GB unified memory, or a 12 GB graphics card</dd></div><div><dt>Runs on</dt><dd>Apple silicon (MLX) and AMD graphics on Linux (ROCm). A CUDA engine for NVIDIA is available. Not on DirectML, OpenVINO or the CPU.</dd></div><div><dt>Author</dt><dd>Junhao Zhuang et al. · OpenImagingLab</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/OpenImagingLab/FlashVSR\">github.com/OpenImagingLab/FlashVSR</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://www.apache.org/licenses/LICENSE-2.0\">Apache-2.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>3 files, each pinned by size and SHA-256</dd></div></dl>"
      },
      {
        "id": "m-seedvr2",
        "group": "video",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": true,
        "search": "seedvr2-3b labs video restoration for powerful hardware bytedance seed · numz 4× 7.28 gb apache-2.0 for. video restoration for powerful hardware. not for. a job can take hours or days, and 16 gb does not guarantee that a clip fits. sdr output only. task video scale 4× download 7.28 gb in 2 files memory 16 gb unified memory, or a 16 gb graphics card runs on apple silicon (metal) and amd graphics (rocm). a cuda engine for nvidia is available. not on directml. author bytedance seed · numz source github.com/numz/comfyui-seedvr2_videoupscaler licence apache-2.0 commercial use allowed, with credit to the author. pinned file 2 files, each pinned by size and sha-256",
        "summaryHtml": "<span class=\"mm-name\">SeedVR2-3B <span class=\"k-tag\">Labs</span></span><span class=\"mm-sum\">Video restoration for powerful hardware</span><span class=\"mm-by\">ByteDance Seed · numz</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">7.28 GB</span><span class=\"mm-lic\">Apache-2.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> Video restoration for powerful hardware.</p><p><strong>Not for.</strong> A job can take hours or days, and 16 GB does not guarantee that a clip fits. SDR output only.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Video</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>7.28 GB in 2 files</dd></div><div><dt>Memory</dt><dd>16 GB unified memory, or a 16 GB graphics card</dd></div><div><dt>Runs on</dt><dd>Apple silicon (Metal) and AMD graphics (ROCm). A CUDA engine for NVIDIA is available. Not on DirectML.</dd></div><div><dt>Author</dt><dd>ByteDance Seed · numz</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/numz/ComfyUI-SeedVR2_VideoUpscaler\">github.com/numz/ComfyUI-SeedVR2_VideoUpscaler</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://www.apache.org/licenses/LICENSE-2.0\">Apache-2.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>2 files, each pinned by size and SHA-256</dd></div></dl>"
      },
      {
        "id": "m-seedvr2-fp8",
        "group": "video",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": true,
        "search": "seedvr2-3b fp8 labs the same model in a smaller file bytedance seed · numz 4× 3.89 gb apache-2.0 for. the same model in a smaller file. not for. a job can still take hours or days. sdr output only. task video scale 4× download 3.89 gb in 2 files memory a 12 gb graphics card runs on only on amd graphics with rocm, or on the cuda engine for nvidia. author bytedance seed · numz source github.com/numz/comfyui-seedvr2_videoupscaler licence apache-2.0 commercial use allowed, with credit to the author. pinned file 2 files, each pinned by size and sha-256",
        "summaryHtml": "<span class=\"mm-name\">SeedVR2-3B FP8 <span class=\"k-tag\">Labs</span></span><span class=\"mm-sum\">The same model in a smaller file</span><span class=\"mm-by\">ByteDance Seed · numz</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">3.89 GB</span><span class=\"mm-lic\">Apache-2.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> The same model in a smaller file.</p><p><strong>Not for.</strong> A job can still take hours or days. SDR output only.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Video</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>3.89 GB in 2 files</dd></div><div><dt>Memory</dt><dd>A 12 GB graphics card</dd></div><div><dt>Runs on</dt><dd>Only on AMD graphics with ROCm, or on the CUDA engine for NVIDIA.</dd></div><div><dt>Author</dt><dd>ByteDance Seed · numz</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/numz/ComfyUI-SeedVR2_VideoUpscaler\">github.com/numz/ComfyUI-SeedVR2_VideoUpscaler</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://www.apache.org/licenses/LICENSE-2.0\">Apache-2.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>2 files, each pinned by size and SHA-256</dd></div></dl>"
      },
      {
        "id": "m-rife",
        "group": "video",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": true,
        "search": "rife 4.26 labs in-between frames for smoother motion hzwer · practical-rife – 24.6 mb mit for. makes in-between frames for smoother motion: twice or four times the frame rate, or 60 or 120 frames per second. not for. very fast motion can smear. scene cuts are kept as cuts. task frame interpolation download 24.6 mb memory 8 gb unified memory, or a 2 gb graphics card runs on apple, nvidia and amd graphics, and the cpu. author hzwer · practical-rife source github.com/hzwer/practical-rife licence mit commercial use allowed. pinned file 24,636,301 bytes 45c7f74156704769dc9f85cfcaf8552e1e926f9399dcfa3a553dee88fac6f53f",
        "summaryHtml": "<span class=\"mm-name\">RIFE 4.26 <span class=\"k-tag\">Labs</span></span><span class=\"mm-sum\">In-between frames for smoother motion</span><span class=\"mm-by\">hzwer · Practical-RIFE</span><span class=\"mm-n\">–</span><span class=\"mm-n\">24.6 MB</span><span class=\"mm-lic\">MIT</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> Makes in-between frames for smoother motion: twice or four times the frame rate, or 60 or 120 frames per second.</p><p><strong>Not for.</strong> Very fast motion can smear. Scene cuts are kept as cuts.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Frame interpolation</dd></div><div><dt>Download</dt><dd>24.6 MB</dd></div><div><dt>Memory</dt><dd>8 GB unified memory, or a 2 GB graphics card</dd></div><div><dt>Runs on</dt><dd>Apple, NVIDIA and AMD graphics, and the CPU.</dd></div><div><dt>Author</dt><dd>hzwer · Practical-RIFE</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/hzwer/Practical-RIFE\">github.com/hzwer/Practical-RIFE</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://opensource.org/license/mit\">MIT</a><small>Commercial use allowed.</small></dd></div><div><dt>Pinned file</dt><dd>24,636,301 bytes<code class=\"mm-hash\">45c7f74156704769dc9f85cfcaf8552e1e926f9399dcfa3a553dee88fac6f53f</code></dd></div></dl>"
      },
      {
        "id": "m-deepfilternet",
        "group": "video",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": false,
        "search": "deepfilternet3 background noise out of speech hendrik schröter · deepfilternet – 8.0 mb mit or apache-2.0 for. removes background noise such as hum, wind and hiss from speech in a video’s sound. not for. music may sound worse. task clean up audio download 8.0 mb runs on the cpu, through onnx runtime. author hendrik schröter · deepfilternet source github.com/rikorose/deepfilternet licence mit or apache-2.0 commercial use allowed. pinned file 7,983,136 bytes c94d91f70911001c946e0fabb4aa9adc37045f45a03b56008cb0c8244cb63616",
        "summaryHtml": "<span class=\"mm-name\">DeepFilterNet3</span><span class=\"mm-sum\">Background noise out of speech</span><span class=\"mm-by\">Hendrik Schröter · DeepFilterNet</span><span class=\"mm-n\">–</span><span class=\"mm-n\">8.0 MB</span><span class=\"mm-lic\">MIT OR Apache-2.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> Removes background noise such as hum, wind and hiss from speech in a video’s sound.</p><p><strong>Not for.</strong> Music may sound worse.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Clean up audio</dd></div><div><dt>Download</dt><dd>8.0 MB</dd></div><div><dt>Runs on</dt><dd>The CPU, through ONNX Runtime.</dd></div><div><dt>Author</dt><dd>Hendrik Schröter · DeepFilterNet</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/Rikorose/DeepFilterNet\">github.com/Rikorose/DeepFilterNet</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://opensource.org/license/mit\">MIT OR Apache-2.0</a><small>Commercial use allowed.</small></dd></div><div><dt>Pinned file</dt><dd>7,983,136 bytes<code class=\"mm-hash\">c94d91f70911001c946e0fabb4aa9adc37045f45a03b56008cb0c8244cb63616</code></dd></div></dl>"
      },
      {
        "id": "m-dpdfnet",
        "group": "video",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": false,
        "search": "dpdfnet stronger noise removal from speech ceva · dpdfnet – 14.9 mb apache-2.0 for. stronger removal of noise from speech. not for. music may sound worse. task clean up audio download 14.9 mb runs on the cpu, through onnx runtime. author ceva · dpdfnet source github.com/ceva-ip/dpdfnet licence apache-2.0 commercial use allowed, with credit to the author. pinned file 14,857,107 bytes 7b3afbb260a08fe9af3d16e3bda992971be1e7e951d1dee7c2d235f5c43f5631",
        "summaryHtml": "<span class=\"mm-name\">DPDFNet</span><span class=\"mm-sum\">Stronger noise removal from speech</span><span class=\"mm-by\">Ceva · DPDFNet</span><span class=\"mm-n\">–</span><span class=\"mm-n\">14.9 MB</span><span class=\"mm-lic\">Apache-2.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> Stronger removal of noise from speech.</p><p><strong>Not for.</strong> Music may sound worse.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Clean up audio</dd></div><div><dt>Download</dt><dd>14.9 MB</dd></div><div><dt>Runs on</dt><dd>The CPU, through ONNX Runtime.</dd></div><div><dt>Author</dt><dd>Ceva · DPDFNet</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/ceva-ip/DPDFNet\">github.com/ceva-ip/DPDFNet</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://www.apache.org/licenses/LICENSE-2.0\">Apache-2.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>14,857,107 bytes<code class=\"mm-hash\">7b3afbb260a08fe9af3d16e3bda992971be1e7e951d1dee7c2d235f5c43f5631</code></dd></div></dl>"
      }
    ]
  },
  {
    "id": "editing",
    "title": "Edit with a prompt",
    "desc": "Describe the change, and a new picture is made. Each bundle includes a language model that reads your words, also on your computer.",
    "held": false,
    "rows": [
      {
        "id": "m-flux2-klein",
        "group": "editing",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": true,
        "search": "flux.2 klein 4b experimental the default edit bundle for a 16 gb mac black forest labs 1× 5.29–8.92 gb apache-2.0 for. the default edit bundle for a 16 gb mac. four steps per edit. size download mac memory graphics card q4_0 5.29 gb 16 gb 8 gb q8_0 8.92 gb 16 gb 8 gb task edit with a prompt scale same size download 5.29–8.92 gb, 3 files per size steps 4 per edit author black forest labs source huggingface.co/black-forest-labs/flux.2-klein-4b licence apache-2.0 commercial use allowed, with credit to the author. pinned file 3 files per size, each pinned by size and sha-256",
        "summaryHtml": "<span class=\"mm-name\">FLUX.2 klein 4B <span class=\"k-tag\">Experimental</span></span><span class=\"mm-sum\">The default edit bundle for a 16 GB Mac</span><span class=\"mm-by\">Black Forest Labs</span><span class=\"mm-n\">1×</span><span class=\"mm-n\">5.29–8.92 GB</span><span class=\"mm-lic\">Apache-2.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> The default edit bundle for a 16 GB Mac. Four steps per edit.</p><div class=\"k-table-wrap mm-sizes\"><table class=\"k-table\"><thead><tr><th scope=\"col\">Size</th><th scope=\"col\" class=\"k-n\">Download</th><th scope=\"col\" class=\"k-n\">Mac memory</th><th scope=\"col\" class=\"k-n\">Graphics card</th></tr></thead><tbody><tr><th scope=\"row\">Q4_0</th><td class=\"k-n\">5.29 GB</td><td class=\"k-n\">16 GB</td><td class=\"k-n\">8 GB</td></tr><tr><th scope=\"row\">Q8_0</th><td class=\"k-n\">8.92 GB</td><td class=\"k-n\">16 GB</td><td class=\"k-n\">8 GB</td></tr></tbody></table></div></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Edit with a prompt</dd></div><div><dt>Scale</dt><dd>Same size</dd></div><div><dt>Download</dt><dd>5.29–8.92 GB, 3 files per size</dd></div><div><dt>Steps</dt><dd>4 per edit</dd></div><div><dt>Author</dt><dd>Black Forest Labs</dd></div><div><dt>Source</dt><dd><a href=\"https://huggingface.co/black-forest-labs/FLUX.2-klein-4B\">huggingface.co/black-forest-labs/FLUX.2-klein-4B</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://huggingface.co/black-forest-labs/FLUX.2-klein-4B/blob/main/LICENSE.md\">Apache-2.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>3 files per size, each pinned by size and SHA-256</dd></div></dl>"
      },
      {
        "id": "m-qwen-image-edit",
        "group": "editing",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": true,
        "search": "qwen image edit 2511 experimental the larger edit model, in six sizes qwen 1× 11.59–27.55 gb apache-2.0 for. the larger edit model, in six sizes for different amounts of memory. size download mac memory graphics card q2_k 11.59 gb 24 gb 8 gb q3_k_s 15.01 gb 24 gb 12 gb q4_k_m 19.03 gb 32 gb 16 gb q5_k_m 20.82 gb 32 gb 20 gb q6_k 22.64 gb 36 gb 20 gb q8_0 27.55 gb 48 gb 24 gb task edit with a prompt scale same size download 11.59–27.55 gb, 4 files per size steps 40 per edit author qwen source huggingface.co/qwen/qwen-image-edit-2511 licence apache-2.0 commercial use allowed, with credit to the author. pinned file 4 files per size, each pinned by size and sha-256",
        "summaryHtml": "<span class=\"mm-name\">Qwen Image Edit 2511 <span class=\"k-tag\">Experimental</span></span><span class=\"mm-sum\">The larger edit model, in six sizes</span><span class=\"mm-by\">Qwen</span><span class=\"mm-n\">1×</span><span class=\"mm-n\">11.59–27.55 GB</span><span class=\"mm-lic\">Apache-2.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> The larger edit model, in six sizes for different amounts of memory.</p><div class=\"k-table-wrap mm-sizes\"><table class=\"k-table\"><thead><tr><th scope=\"col\">Size</th><th scope=\"col\" class=\"k-n\">Download</th><th scope=\"col\" class=\"k-n\">Mac memory</th><th scope=\"col\" class=\"k-n\">Graphics card</th></tr></thead><tbody><tr><th scope=\"row\">Q2_K</th><td class=\"k-n\">11.59 GB</td><td class=\"k-n\">24 GB</td><td class=\"k-n\">8 GB</td></tr><tr><th scope=\"row\">Q3_K_S</th><td class=\"k-n\">15.01 GB</td><td class=\"k-n\">24 GB</td><td class=\"k-n\">12 GB</td></tr><tr><th scope=\"row\">Q4_K_M</th><td class=\"k-n\">19.03 GB</td><td class=\"k-n\">32 GB</td><td class=\"k-n\">16 GB</td></tr><tr><th scope=\"row\">Q5_K_M</th><td class=\"k-n\">20.82 GB</td><td class=\"k-n\">32 GB</td><td class=\"k-n\">20 GB</td></tr><tr><th scope=\"row\">Q6_K</th><td class=\"k-n\">22.64 GB</td><td class=\"k-n\">36 GB</td><td class=\"k-n\">20 GB</td></tr><tr><th scope=\"row\">Q8_0</th><td class=\"k-n\">27.55 GB</td><td class=\"k-n\">48 GB</td><td class=\"k-n\">24 GB</td></tr></tbody></table></div></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Edit with a prompt</dd></div><div><dt>Scale</dt><dd>Same size</dd></div><div><dt>Download</dt><dd>11.59–27.55 GB, 4 files per size</dd></div><div><dt>Steps</dt><dd>40 per edit</dd></div><div><dt>Author</dt><dd>Qwen</dd></div><div><dt>Source</dt><dd><a href=\"https://huggingface.co/Qwen/Qwen-Image-Edit-2511\">huggingface.co/Qwen/Qwen-Image-Edit-2511</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://huggingface.co/Qwen/Qwen-Image-Edit-2511/blob/main/LICENSE\">Apache-2.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>4 files per size, each pinned by size and SHA-256</dd></div></dl>"
      },
      {
        "id": "m-mage-flow",
        "group": "editing",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": true,
        "search": "mage-flow-edit-turbo experimental a fast edit model, optional microsoft 1× 6.68 gb mit for. a fast edit model, four steps per edit. optional: localsr never picks it by itself. on a mac it runs on the cpu, about 1.5 minutes at 512 pixels; on nvidia and amd graphics it uses the graphics card. size download mac memory graphics card q6_k 6.68 gb 16 gb 8 gb task edit with a prompt scale same size download 6.68 gb, 4 files per size steps 4 per edit author microsoft source github.com/microsoft/mage licence mit commercial use allowed. its text encoder is apache-2.0. pinned file 4 files per size, each pinned by size and sha-256",
        "summaryHtml": "<span class=\"mm-name\">Mage-Flow-Edit-Turbo <span class=\"k-tag\">Experimental</span></span><span class=\"mm-sum\">A fast edit model, optional</span><span class=\"mm-by\">Microsoft</span><span class=\"mm-n\">1×</span><span class=\"mm-n\">6.68 GB</span><span class=\"mm-lic\">MIT</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> A fast edit model, four steps per edit. Optional: LocalSR never picks it by itself.</p><p>On a Mac it runs on the CPU, about 1.5 minutes at 512 pixels; on NVIDIA and AMD graphics it uses the graphics card.</p><div class=\"k-table-wrap mm-sizes\"><table class=\"k-table\"><thead><tr><th scope=\"col\">Size</th><th scope=\"col\" class=\"k-n\">Download</th><th scope=\"col\" class=\"k-n\">Mac memory</th><th scope=\"col\" class=\"k-n\">Graphics card</th></tr></thead><tbody><tr><th scope=\"row\">Q6_K</th><td class=\"k-n\">6.68 GB</td><td class=\"k-n\">16 GB</td><td class=\"k-n\">8 GB</td></tr></tbody></table></div></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Edit with a prompt</dd></div><div><dt>Scale</dt><dd>Same size</dd></div><div><dt>Download</dt><dd>6.68 GB, 4 files per size</dd></div><div><dt>Steps</dt><dd>4 per edit</dd></div><div><dt>Author</dt><dd>Microsoft</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/microsoft/Mage\">github.com/microsoft/Mage</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://github.com/microsoft/Mage/blob/main/LICENSE\">MIT</a><small>Commercial use allowed. Its text encoder is Apache-2.0.</small></dd></div><div><dt>Pinned file</dt><dd>4 files per size, each pinned by size and SHA-256</dd></div></dl>"
      }
    ]
  },
  {
    "id": "faces",
    "title": "Face companions",
    "desc": "Two fine-tunes that LocalSR lists and does not download.",
    "held": false,
    "rows": [
      {
        "id": "m-hat-s-face",
        "group": "faces",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": true,
        "search": "hat-s ×4 face labs face companion for hat-s; bring your own file herrei / xpixel group 4× 40.5 mb rights unresolved for. a face companion for hat-s, fine-tuned for this project. not for. localsr does not download it: the rights to its training data and weights are unresolved. it can verify a copy you supply. the faces option left the fix list in 0.6.0. task face pass scale 4× download 40.5 mb, not downloaded by localsr memory about 2 gb runs on mac: apple gpu. author herrei / xpixel group licence checkpoint rights unverified unresolved. no claim about commercial use is made. pinned file 40,484,805 bytes 92277daf002214307bea6f1e06b4fa745acdb7690728a0a9a619076e7bc8d7f2",
        "summaryHtml": "<span class=\"mm-name\">HAT-S ×4 Face <span class=\"k-tag\">Labs</span></span><span class=\"mm-sum\">Face companion for HAT-S; bring your own file</span><span class=\"mm-by\">HerRei / XPixel Group</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">40.5 MB</span><span class=\"mm-lic\">Rights unresolved</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> A face companion for HAT-S, fine-tuned for this project.</p><p><strong>Not for.</strong> LocalSR does not download it: the rights to its training data and weights are unresolved. It can verify a copy you supply. The Faces option left the fix list in 0.6.0.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Face pass</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>40.5 MB, not downloaded by LocalSR</dd></div><div><dt>Memory</dt><dd>About 2 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Apple GPU.</dd></div><div><dt>Author</dt><dd>HerRei / XPixel Group</dd></div><div><dt>Licence</dt><dd>Checkpoint rights unverified<small>Unresolved. No claim about commercial use is made.</small></dd></div><div><dt>Pinned file</dt><dd>40,484,805 bytes<code class=\"mm-hash\">92277daf002214307bea6f1e06b4fa745acdb7690728a0a9a619076e7bc8d7f2</code></dd></div></dl>"
      },
      {
        "id": "m-hat-l-face",
        "group": "faces",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": true,
        "search": "hat-l ×4 face labs face companion for hat-l; bring your own file herrei / xpixel group 4× 165.7 mb rights unresolved for. a face companion for hat-l, fine-tuned for this project. not for. localsr does not download it: the rights to its training data and weights are unresolved. it can verify a copy you supply. the faces option left the fix list in 0.6.0. task face pass scale 4× download 165.7 mb, not downloaded by localsr memory about 6 gb runs on mac: apple gpu. author herrei / xpixel group licence checkpoint rights unverified unresolved. no claim about commercial use is made. pinned file 165,676,233 bytes 8a5548208310fcc7195abd4e1cf17ed87faaf3e5c38e2edeb63a45ac5b9c2af4",
        "summaryHtml": "<span class=\"mm-name\">HAT-L ×4 Face <span class=\"k-tag\">Labs</span></span><span class=\"mm-sum\">Face companion for HAT-L; bring your own file</span><span class=\"mm-by\">HerRei / XPixel Group</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">165.7 MB</span><span class=\"mm-lic\">Rights unresolved</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> A face companion for HAT-L, fine-tuned for this project.</p><p><strong>Not for.</strong> LocalSR does not download it: the rights to its training data and weights are unresolved. It can verify a copy you supply. The Faces option left the fix list in 0.6.0.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Face pass</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>165.7 MB, not downloaded by LocalSR</dd></div><div><dt>Memory</dt><dd>About 6 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Apple GPU.</dd></div><div><dt>Author</dt><dd>HerRei / XPixel Group</dd></div><div><dt>Licence</dt><dd>Checkpoint rights unverified<small>Unresolved. No claim about commercial use is made.</small></dd></div><div><dt>Pinned file</dt><dd>165,676,233 bytes<code class=\"mm-hash\">8a5548208310fcc7195abd4e1cf17ed87faaf3e5c38e2edeb63a45ac5b9c2af4</code></dd></div></dl>"
      }
    ]
  }
];

export const LICENCE_ROWS_HTML: string = "<tr><th scope=\"row\">CC BY 4.0</th><td data-label=\"Models\"><a href=\"#m-photo-s\">LocalSR Photo S</a>, <a href=\"#m-best\">RealPLKSR ×4 NomosWebPhoto</a>, <a href=\"#m-photo-m\">LocalSR Photo M</a>, <a href=\"#m-span\">SPAN ×4 NomosUni</a>, <a href=\"#m-dat2-bhi\">DAT2 ×4 BHI Real</a>, <a href=\"#m-dat2-realwebphoto\">DAT2 ×4 RealWebPhoto v4</a>, <a href=\"#m-esrgan-hfa2k\">ESRGAN ×4 HFA2k</a>, <a href=\"#m-realplksr-hfa2k\">RealPLKSR ×4 HFA2k</a>, <a href=\"#m-realplksr-denoise\">RealPLKSR Denoise</a></td><td data-label=\"Commercial use\">Allowed</td><td data-label=\"Credit to the author\">Required</td></tr>\n          <tr><th scope=\"row\">BSD-3-Clause</th><td data-label=\"Models\"><a href=\"#m-real-esrgan-x4\">Real-ESRGAN ×4</a>, <a href=\"#m-real-esrgan-x2\">Real-ESRGAN ×2</a>, <a href=\"#m-real-esrgan-anime\">Real-ESRGAN ×4 Anime</a></td><td data-label=\"Commercial use\">Allowed</td><td data-label=\"Credit to the author\">Required</td></tr>\n          <tr><th scope=\"row\">Apache-2.0</th><td data-label=\"Models\"><a href=\"#m-swinir\">SwinIR ×4 Real</a>, <a href=\"#m-hat-s\">HAT-S ×4</a>, <a href=\"#m-hat-l\">HAT-L ×4 ImageNet</a>, <a href=\"#m-scunet\">SCUNet Color</a>, <a href=\"#m-fbcnn\">FBCNN Color</a>, <a href=\"#m-ddcolor\">DDColor</a>, <a href=\"#m-flashvsr\">FlashVSR v1.1</a>, <a href=\"#m-seedvr2\">SeedVR2-3B</a>, <a href=\"#m-seedvr2-fp8\">SeedVR2-3B FP8</a>, <a href=\"#m-dpdfnet\">DPDFNet</a>, <a href=\"#m-flux2-klein\">FLUX.2 klein 4B</a>, <a href=\"#m-qwen-image-edit\">Qwen Image Edit 2511</a></td><td data-label=\"Commercial use\">Allowed</td><td data-label=\"Credit to the author\">Required</td></tr>\n          <tr><th scope=\"row\">MIT</th><td data-label=\"Models\"><a href=\"#m-nafnet-sidd\">NAFNet SIDD Width64</a>, <a href=\"#m-nafnet-deblur\">NAFNet GoPro Deblur</a>, <a href=\"#m-rife\">RIFE 4.26</a>, <a href=\"#m-mage-flow\">Mage-Flow-Edit-Turbo</a></td><td data-label=\"Commercial use\">Allowed</td><td data-label=\"Credit to the author\">Not required</td></tr>\n          <tr><th scope=\"row\">MIT OR Apache-2.0</th><td data-label=\"Models\"><a href=\"#m-deepfilternet\">DeepFilterNet3</a></td><td data-label=\"Commercial use\">Allowed</td><td data-label=\"Credit to the author\">Not required</td></tr>\n          <tr><th scope=\"row\">Rights unresolved</th><td data-label=\"Models\"><a href=\"#m-hat-s-face\">HAT-S ×4 Face</a>, <a href=\"#m-hat-l-face\">HAT-L ×4 Face</a></td><td data-label=\"Commercial use\">No claim is made</td><td data-label=\"Credit to the author\">–</td></tr>";
