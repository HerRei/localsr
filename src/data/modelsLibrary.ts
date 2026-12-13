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
        "labs": false,
        "search": "realplksr ×4 nomoswebphoto best more photo detail than quick, and slower philip hofmann 4× 29.7 mb cc by 4.0 for. what the best preset uses for photos. trained on real-world jpeg damage; it brings out more detail than quick and takes longer. task upscale scale 4× download 29.7 mb memory about 1.2 gb runs on mac: apple gpu, through core ml. author philip hofmann source huggingface.co/phips/4xnomoswebphoto_realplksr licence cc by 4.0 commercial use allowed, with credit to the author. pinned file 29,683,482 bytes a9db66c9b674c6a5025b6ef3bee71a57c33b8605d8a2de0980470f89002efbbe",
        "summaryHtml": "<span class=\"mm-name\">RealPLKSR ×4 NomosWebPhoto <span class=\"k-tag k-tag-solid\">Best</span></span><span class=\"mm-sum\">More photo detail than Quick, and slower</span><span class=\"mm-by\">Philip Hofmann</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">29.7 MB</span><span class=\"mm-lic\">CC BY 4.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> What the Best preset uses for photos. Trained on real-world JPEG damage; it brings out more detail than Quick and takes longer.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Upscale</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>29.7 MB</dd></div><div><dt>Memory</dt><dd>About 1.2 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Apple GPU, through Core ML.</dd></div><div><dt>Author</dt><dd>Philip Hofmann</dd></div><div><dt>Source</dt><dd><a href=\"https://huggingface.co/Phips/4xNomosWebPhoto_RealPLKSR\">huggingface.co/Phips/4xNomosWebPhoto_RealPLKSR</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>29,683,482 bytes<code class=\"mm-hash\">a9db66c9b674c6a5025b6ef3bee71a57c33b8605d8a2de0980470f89002efbbe</code></dd></div></dl>"
      },
      {
        "id": "m-photo-m",
        "group": "upscale",
        "held": false,
        "ane": true,
        "preset": false,
        "labs": false,
        "search": "localsr photo m detailed photos and soft camera shots hermes reisner 4× 8.1 mb cc by 4.0 for. detailed photos and soft camera shots. trained on cc0 photos with an added lens-blur regime. quick picks it on graphics cards with 6 gb or more, and best picks it on the cpu; on macs and smaller cards, choose it in the library. not for. photos only: not trained for illustration, anime or pixel art. speed. 485 ms per input megapixel on an m1 pro’s neural engine. how it was trained and tested task upscale scale 4× download 8.1 mb memory about 0.7 gb runs on mac: neural engine, every operation. windows and linux: graphics card or cpu. with an intel npu selected it runs on the cpu. author hermes reisner source github.com/herrei/localsr-models licence cc by 4.0 commercial use allowed, with credit to the author. pinned file 8,142,848 bytes 5446207377284658a3c306dd5eac0aa2662f4f9344ee10f59ea3ab4ec67c18c1",
        "summaryHtml": "<span class=\"mm-name\">LocalSR Photo M</span><span class=\"mm-sum\">Detailed photos and soft camera shots</span><span class=\"mm-by\">Hermes Reisner</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">8.1 MB</span><span class=\"mm-lic\">CC BY 4.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> Detailed photos and soft camera shots. Trained on CC0 photos with an added lens-blur regime. Quick picks it on graphics cards with 6 GB or more, and Best picks it on the CPU; on Macs and smaller cards, choose it in the library.</p><p><strong>Not for.</strong> Photos only: not trained for illustration, anime or pixel art.</p><p><strong>Speed.</strong> 485 ms per input megapixel on an M1 Pro’s Neural Engine.</p><p><a class=\"k-link\" href=\"localsr/\">How it was trained and tested</a></p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Upscale</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>8.1 MB</dd></div><div><dt>Memory</dt><dd>About 0.7 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Neural Engine, every operation. Windows and Linux: graphics card or CPU. With an Intel NPU selected it runs on the CPU.</dd></div><div><dt>Author</dt><dd>Hermes Reisner</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/HerRei/localsr-models\">github.com/HerRei/localsr-models</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>8,142,848 bytes<code class=\"mm-hash\">5446207377284658a3c306dd5eac0aa2662f4f9344ee10f59ea3ab4ec67c18c1</code></dd></div></dl>"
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
        "search": "hat-s ×4 lighter hat for laptops and small graphics cards xpixel group 4× 81.1 mb apache-2.0 for. the lightest official hat variant. it fits laptops and smaller graphics cards, but takes about seven times as long as real-esrgan ×4. task upscale scale 4× download 81.1 mb memory about 2 gb runs on mac: apple gpu. author xpixel group source github.com/xpixelgroup/hat licence apache-2.0 commercial use allowed, with credit to the author. pinned file 81,089,561 bytes a92f81bd2c0c1aaa371a6e4d6cac69e749fde2e36196885ee47a4a3667542c9a",
        "summaryHtml": "<span class=\"mm-name\">HAT-S ×4</span><span class=\"mm-sum\">Lighter HAT for laptops and small graphics cards</span><span class=\"mm-by\">XPixel Group</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">81.1 MB</span><span class=\"mm-lic\">Apache-2.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> The lightest official HAT variant. It fits laptops and smaller graphics cards, but takes about seven times as long as Real-ESRGAN ×4.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Upscale</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>81.1 MB</dd></div><div><dt>Memory</dt><dd>About 2 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Apple GPU.</dd></div><div><dt>Author</dt><dd>XPixel Group</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/XPixelGroup/HAT\">github.com/XPixelGroup/HAT</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://www.apache.org/licenses/LICENSE-2.0\">Apache-2.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>81,089,561 bytes<code class=\"mm-hash\">a92f81bd2c0c1aaa371a6e4d6cac69e749fde2e36196885ee47a4a3667542c9a</code></dd></div></dl>"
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
        "search": "dat2 ×4 bhi real lettering, buildings and clean photos, very slow philip hofmann 4× 140.2 mb cc by 4.0 for. sharpest on lettering, masonry and clean photos. no preset picks it: choose it in the library. not for. foliage and fur can come out soft. on an m1 pro it takes about ten times as long as best: around 73 seconds per megapixel of input. speed. roughly twenty times slower than best, according to the catalogue; around 73 seconds per megapixel of input on an m1 pro. task upscale scale 4× download 140.2 mb memory about 4 gb runs on mac: apple gpu. author philip hofmann source huggingface.co/phips/4xbhi_dat2_real licence cc by 4.0 commercial use allowed, with credit to the author. pinned file 140,196,334 bytes 14d85e754935332e289d04ab9c29ca2ebaf33dcc8ead4a637d92fe3fbbaaa0b0",
        "summaryHtml": "<span class=\"mm-name\">DAT2 ×4 BHI Real</span><span class=\"mm-sum\">Lettering, buildings and clean photos, very slow</span><span class=\"mm-by\">Philip Hofmann</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">140.2 MB</span><span class=\"mm-lic\">CC BY 4.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> Sharpest on lettering, masonry and clean photos. No preset picks it: choose it in the library.</p><p><strong>Not for.</strong> Foliage and fur can come out soft. On an M1 Pro it takes about ten times as long as Best: around 73 seconds per megapixel of input.</p><p><strong>Speed.</strong> Roughly twenty times slower than Best, according to the catalogue; around 73 seconds per megapixel of input on an M1 Pro.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Upscale</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>140.2 MB</dd></div><div><dt>Memory</dt><dd>About 4 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Apple GPU.</dd></div><div><dt>Author</dt><dd>Philip Hofmann</dd></div><div><dt>Source</dt><dd><a href=\"https://huggingface.co/Phips/4xBHI_dat2_real\">huggingface.co/Phips/4xBHI_dat2_real</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>140,196,334 bytes<code class=\"mm-hash\">14d85e754935332e289d04ab9c29ca2ebaf33dcc8ead4a637d92fe3fbbaaa0b0</code></dd></div></dl>"
      },
      {
        "id": "m-dat2-realwebphoto",
        "group": "upscale",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": false,
        "search": "dat2 ×4 realwebphoto v4 noisy, compressed web and phone photos, very slow philip hofmann 4× 140.3 mb cc by 4.0 for. for photos that were resized, compressed and noisy before upscaling, such as web and phone copies. no preset picks it: choose it in the library. not for. on an m1 pro it takes about ten times as long as best: around 73 seconds per megapixel of input. speed. roughly twelve times slower than best, according to the catalogue; around 73 seconds per megapixel of input on an m1 pro. task upscale scale 4× download 140.3 mb memory about 4 gb runs on mac: apple gpu. author philip hofmann source huggingface.co/phips/4xrealwebphoto_v4_dat2 licence cc by 4.0 commercial use allowed, with credit to the author. pinned file 140,299,118 bytes 9b82f8f60826e59b9d2e56a6e6ad9a842b84d57a9ec5ed7377bf120032b2c4c9",
        "summaryHtml": "<span class=\"mm-name\">DAT2 ×4 RealWebPhoto v4</span><span class=\"mm-sum\">Noisy, compressed web and phone photos, very slow</span><span class=\"mm-by\">Philip Hofmann</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">140.3 MB</span><span class=\"mm-lic\">CC BY 4.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> For photos that were resized, compressed and noisy before upscaling, such as web and phone copies. No preset picks it: choose it in the library.</p><p><strong>Not for.</strong> On an M1 Pro it takes about ten times as long as Best: around 73 seconds per megapixel of input.</p><p><strong>Speed.</strong> Roughly twelve times slower than Best, according to the catalogue; around 73 seconds per megapixel of input on an M1 Pro.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Upscale</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>140.3 MB</dd></div><div><dt>Memory</dt><dd>About 4 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Apple GPU.</dd></div><div><dt>Author</dt><dd>Philip Hofmann</dd></div><div><dt>Source</dt><dd><a href=\"https://huggingface.co/Phips/4xRealWebPhoto_v4_dat2\">huggingface.co/Phips/4xRealWebPhoto_v4_dat2</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>140,299,118 bytes<code class=\"mm-hash\">9b82f8f60826e59b9d2e56a6e6ad9a842b84d57a9ec5ed7377bf120032b2c4c9</code></dd></div></dl>"
      },
      {
        "id": "m-kandinsky-imagesr",
        "group": "upscale",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": true,
        "search": "kandinsky imagesr 2.0 labs redraws a photo in one step, much slower kandinsky lab 1–4× 4.41–8.10 gb mit and apache-2.0 for. redraws a photo in one step, without a prompt: at the same size with more detail, or enlarged 2× or 4×. creativity has three stops: faithful, balanced (the start) and creative. it is listed under generative · labs in the model library. not for. it adds fine detail of its own (hairs, skin, fabric), made up to fit the photo and not recovered from it. at 4× it redraws faces at every stop, so they are not the real people, and at creative they look older. at creative, damaged lettering can turn into other letters (in one test \"903-a\" became \"9035a\"); the text step keeps the photo's own lettering. quick and best never choose it. not on the cpu, directml, intel or openvino devices, and not for video. speed. on a 16 gb m1 pro (q8): about 1 minute for a 1 mp photo at the same size, 3 minutes at 2× and 13 minutes at 4×. much slower than the other upscalers. size download mac memory graphics card q8 4.41 gb 16 gb 4 gb bf16 8.10 gb 24 gb 16 gb task upscale or enhance scale same size, 2× or 4× download 4.41–8.10 gb, 2 files per size runs on mac: apple gpu (16 gb of memory for q8, 24 gb for bf16). nvidia and amd graphics cards (4 gb or more for q8, streaming blocks below 8 gb; 16 gb for bf16). not the cpu. author kandinsky lab source github.com/kandinskylab/kandinsky-image-sr licence mit and apache-2.0 commercial use allowed, with credit to the author. the transformer is mit; the vae, from flux.1-schnell, is apache-2.0. pinned file 2 files per size, each pinned by size and sha-256",
        "summaryHtml": "<span class=\"mm-name\">Kandinsky ImageSR 2.0 <span class=\"k-tag\">Labs</span></span><span class=\"mm-sum\">Redraws a photo in one step, much slower</span><span class=\"mm-by\">Kandinsky Lab</span><span class=\"mm-n\">1–4×</span><span class=\"mm-n\">4.41–8.10 GB</span><span class=\"mm-lic\">MIT AND Apache-2.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> Redraws a photo in one step, without a prompt: at the same size with more detail, or enlarged 2× or 4×. Creativity has three stops: Faithful, Balanced (the start) and Creative. It is listed under Generative · Labs in the Model library.</p><p><strong>Not for.</strong> It adds fine detail of its own (hairs, skin, fabric), made up to fit the photo and not recovered from it. At 4× it redraws faces at every stop, so they are not the real people, and at Creative they look older. At Creative, damaged lettering can turn into other letters (in one test &quot;903-A&quot; became &quot;9035A&quot;); the Text step keeps the photo&#x27;s own lettering. Quick and Best never choose it. Not on the CPU, DirectML, Intel or OpenVINO devices, and not for video.</p><p><strong>Speed.</strong> On a 16 GB M1 Pro (Q8): about 1 minute for a 1 MP photo at the same size, 3 minutes at 2× and 13 minutes at 4×. Much slower than the other upscalers.</p><div class=\"k-table-wrap mm-sizes\"><table class=\"k-table\"><thead><tr><th scope=\"col\">Size</th><th scope=\"col\" class=\"k-n\">Download</th><th scope=\"col\" class=\"k-n\">Mac memory</th><th scope=\"col\" class=\"k-n\">Graphics card</th></tr></thead><tbody><tr><th scope=\"row\">Q8</th><td class=\"k-n\">4.41 GB</td><td class=\"k-n\">16 GB</td><td class=\"k-n\">4 GB</td></tr><tr><th scope=\"row\">BF16</th><td class=\"k-n\">8.10 GB</td><td class=\"k-n\">24 GB</td><td class=\"k-n\">16 GB</td></tr></tbody></table></div></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Upscale or enhance</dd></div><div><dt>Scale</dt><dd>Same size, 2× or 4×</dd></div><div><dt>Download</dt><dd>4.41–8.10 GB, 2 files per size</dd></div><div><dt>Runs on</dt><dd>Mac: Apple GPU (16 GB of memory for Q8, 24 GB for BF16). NVIDIA and AMD graphics cards (4 GB or more for Q8, streaming blocks below 8 GB; 16 GB for BF16). Not the CPU.</dd></div><div><dt>Author</dt><dd>Kandinsky Lab</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/kandinskylab/kandinsky-image-sr\">github.com/kandinskylab/kandinsky-image-sr</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://huggingface.co/kandinskylab/Kandinsky-ImageSR-2.0/blob/7b97cf49816622f60b1b5282dab0e1d24b553171/README.md#license\">MIT AND Apache-2.0</a><small>Commercial use allowed, with credit to the author. The transformer is MIT; the VAE, from FLUX.1-schnell, is Apache-2.0.</small></dd></div><div><dt>Pinned file</dt><dd>2 files per size, each pinned by size and SHA-256</dd></div></dl>"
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
        "search": "real-esrgan ×4 anime quick fast anime and illustration, clean lines and flat colour xintao wang et al. 4× 17.9 mb bsd-3-clause for. what quick uses for illustrations. a compact network for anime and drawings: crisp lines and flat colour, at about the speed of real-esrgan ×4. task upscale scale 4× download 17.9 mb memory about 0.9 gb runs on mac: neural engine. runs on the intel npu too. author xintao wang et al. source github.com/xinntao/real-esrgan licence bsd-3-clause commercial use allowed, with credit to the author. pinned file 17,938,799 bytes f872d837d3c90ed2e05227bed711af5671a6fd1c9f7d7e91c911a61f155e99da",
        "summaryHtml": "<span class=\"mm-name\">Real-ESRGAN ×4 Anime <span class=\"k-tag k-tag-solid\">Quick</span></span><span class=\"mm-sum\">Fast anime and illustration, clean lines and flat colour</span><span class=\"mm-by\">Xintao Wang et al.</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">17.9 MB</span><span class=\"mm-lic\">BSD-3-Clause</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> What Quick uses for illustrations. A compact network for anime and drawings: crisp lines and flat colour, at about the speed of Real-ESRGAN ×4.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Upscale</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>17.9 MB</dd></div><div><dt>Memory</dt><dd>About 0.9 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Neural Engine. Runs on the Intel NPU too.</dd></div><div><dt>Author</dt><dd>Xintao Wang et al.</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/xinntao/Real-ESRGAN\">github.com/xinntao/Real-ESRGAN</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://opensource.org/license/bsd-3-clause\">BSD-3-Clause</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>17,938,799 bytes<code class=\"mm-hash\">f872d837d3c90ed2e05227bed711af5671a6fd1c9f7d7e91c911a61f155e99da</code></dd></div></dl>"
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
        "id": "m-localsr-anime-s",
        "group": "anime",
        "held": false,
        "ane": true,
        "preset": false,
        "labs": false,
        "search": "localsr anime s anime, cel animation and cartoons hermes reisner 4× 2.5 mb cc by 4.0 for. anime, cel animation and cartoons. a compact 4× pulse network (0.62m parameters) trained on cc0, public-domain and cc by animation frames and line art. it is in the library; no preset picks it. task upscale scale 4× download 2.5 mb memory about 0.5 gb runs on mac: neural engine, every operation. windows and linux: graphics card or cpu. with an intel npu selected it runs on the cpu. author hermes reisner source github.com/herrei/localsr-models licence cc by 4.0 commercial use allowed, with credit to the author. pinned file 2,480,144 bytes ed1e2362b26ac17daa45fcf38b4dbe6681140692eace712e0a0e32debc62212a",
        "summaryHtml": "<span class=\"mm-name\">LocalSR Anime S</span><span class=\"mm-sum\">Anime, cel animation and cartoons</span><span class=\"mm-by\">Hermes Reisner</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">2.5 MB</span><span class=\"mm-lic\">CC BY 4.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> Anime, cel animation and cartoons. A compact 4× PULSE network (0.62M parameters) trained on CC0, public-domain and CC BY animation frames and line art. It is in the library; no preset picks it.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Upscale</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>2.5 MB</dd></div><div><dt>Memory</dt><dd>About 0.5 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Neural Engine, every operation. Windows and Linux: graphics card or CPU. With an Intel NPU selected it runs on the CPU.</dd></div><div><dt>Author</dt><dd>Hermes Reisner</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/HerRei/localsr-models\">github.com/HerRei/localsr-models</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>2,480,144 bytes<code class=\"mm-hash\">ed1e2362b26ac17daa45fcf38b4dbe6681140692eace712e0a0e32debc62212a</code></dd></div></dl>"
      },
      {
        "id": "m-localsr-illustration-s",
        "group": "anime",
        "held": false,
        "ane": true,
        "preset": false,
        "labs": false,
        "search": "localsr illustration s illustrations, vector art and prints hermes reisner 4× 2.5 mb cc by 4.0 for. illustrations, vector art and prints. a compact 4× pulse network (0.62m parameters) trained only on cc0 and public-domain illustrations, prints and vector art; keeps flat colours and crisp linework. it is in the library; no preset picks it. task upscale scale 4× download 2.5 mb memory about 0.5 gb runs on mac: neural engine, every operation. windows and linux: graphics card or cpu. with an intel npu selected it runs on the cpu. author hermes reisner source github.com/herrei/localsr-models licence cc by 4.0 commercial use allowed, with credit to the author. pinned file 2,480,120 bytes 841e1355950dee94b32d2bd1eb1d43e424f95f14ab4ce368987a6114b2d3630a",
        "summaryHtml": "<span class=\"mm-name\">LocalSR Illustration S</span><span class=\"mm-sum\">Illustrations, vector art and prints</span><span class=\"mm-by\">Hermes Reisner</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">2.5 MB</span><span class=\"mm-lic\">CC BY 4.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> Illustrations, vector art and prints. A compact 4× PULSE network (0.62M parameters) trained only on CC0 and public-domain illustrations, prints and vector art; keeps flat colours and crisp linework. It is in the library; no preset picks it.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Upscale</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>2.5 MB</dd></div><div><dt>Memory</dt><dd>About 0.5 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Neural Engine, every operation. Windows and Linux: graphics card or CPU. With an Intel NPU selected it runs on the CPU.</dd></div><div><dt>Author</dt><dd>Hermes Reisner</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/HerRei/localsr-models\">github.com/HerRei/localsr-models</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>2,480,120 bytes<code class=\"mm-hash\">841e1355950dee94b32d2bd1eb1d43e424f95f14ab4ce368987a6114b2d3630a</code></dd></div></dl>"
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
        "search": "realplksr denoise noisy photos philip hofmann 1× 29.6 mb cc by 4.0 for. a denoising model trained on nomosv2 to clean up noisy photos. it shares statistics across tiles, so noisy photos show no tone steps at tile borders. task noise fix scale same size download 29.6 mb memory about 1 gb runs on mac: apple gpu, through core ml. author philip hofmann source github.com/phhofm/models licence cc by 4.0 commercial use allowed, with credit to the author. pinned file 29,559,554 bytes f4774fbe13ceaa9df390343c2baaa980061458ef27292fa6aca6740d87608a8e",
        "summaryHtml": "<span class=\"mm-name\">RealPLKSR Denoise</span><span class=\"mm-sum\">Noisy photos</span><span class=\"mm-by\">Philip Hofmann</span><span class=\"mm-n\">1×</span><span class=\"mm-n\">29.6 MB</span><span class=\"mm-lic\">CC BY 4.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> A denoising model trained on Nomosv2 to clean up noisy photos. It shares statistics across tiles, so noisy photos show no tone steps at tile borders.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Noise fix</dd></div><div><dt>Scale</dt><dd>Same size</dd></div><div><dt>Download</dt><dd>29.6 MB</dd></div><div><dt>Memory</dt><dd>About 1 GB</dd></div><div><dt>Runs on</dt><dd>Mac: Apple GPU, through Core ML.</dd></div><div><dt>Author</dt><dd>Philip Hofmann</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/Phhofm/models\">github.com/Phhofm/models</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>29,559,554 bytes<code class=\"mm-hash\">f4774fbe13ceaa9df390343c2baaa980061458ef27292fa6aca6740d87608a8e</code></dd></div></dl>"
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
      },
      {
        "id": "m-treenet",
        "group": "denoise",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": true,
        "search": "treenet labs camera raw sensor denoise before development ryan mueller · rawforge 1× 10.1 mb mit for. cleans the sensor data of a bayer camera raw file before the photo is developed, keeping more shadow and fine detail than denoising the developed picture. used by raw denoise (labs). task raw denoise scale same size download 10.1 mb author ryan mueller · rawforge source github.com/rymuelle/rawforge licence mit commercial use allowed. pinned file 10,073,980 bytes 76a07047a33dba3fa27330cec483b43bb57ecb1c1f10db8d979355ce110e34c9",
        "summaryHtml": "<span class=\"mm-name\">TreeNet <span class=\"k-tag\">Labs</span></span><span class=\"mm-sum\">Camera RAW sensor denoise before development</span><span class=\"mm-by\">Ryan Mueller · RawForge</span><span class=\"mm-n\">1×</span><span class=\"mm-n\">10.1 MB</span><span class=\"mm-lic\">MIT</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> Cleans the sensor data of a Bayer camera RAW file before the photo is developed, keeping more shadow and fine detail than denoising the developed picture. Used by RAW denoise (Labs).</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>RAW denoise</dd></div><div><dt>Scale</dt><dd>Same size</dd></div><div><dt>Download</dt><dd>10.1 MB</dd></div><div><dt>Author</dt><dd>Ryan Mueller · RawForge</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/rymuelle/RawForge\">github.com/rymuelle/RawForge</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://opensource.org/license/mit\">MIT</a><small>Commercial use allowed.</small></dd></div><div><dt>Pinned file</dt><dd>10,073,980 bytes<code class=\"mm-hash\">76a07047a33dba3fa27330cec483b43bb57ecb1c1f10db8d979355ce110e34c9</code></dd></div></dl>"
      },
      {
        "id": "m-treenet-xtrans",
        "group": "denoise",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": true,
        "search": "treenet x-trans labs fujifilm x-trans raw sensor denoise ryan mueller · rawforge 1× 10.0 mb mit for. cleans the sensor data of fujifilm x-trans camera raw files before development. raw denoise (labs) uses it automatically in place of the bayer model. task raw denoise scale same size download 10.0 mb author ryan mueller · rawforge source github.com/rymuelle/rawforge licence mit commercial use allowed. pinned file 9,996,092 bytes 51c47cfcda0170ebb8d83ee76b92748016cb81a85ab811ab92af1cd0e1a20f55",
        "summaryHtml": "<span class=\"mm-name\">TreeNet X-Trans <span class=\"k-tag\">Labs</span></span><span class=\"mm-sum\">Fujifilm X-Trans RAW sensor denoise</span><span class=\"mm-by\">Ryan Mueller · RawForge</span><span class=\"mm-n\">1×</span><span class=\"mm-n\">10.0 MB</span><span class=\"mm-lic\">MIT</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> Cleans the sensor data of Fujifilm X-Trans camera RAW files before development. RAW denoise (Labs) uses it automatically in place of the Bayer model.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>RAW denoise</dd></div><div><dt>Scale</dt><dd>Same size</dd></div><div><dt>Download</dt><dd>10.0 MB</dd></div><div><dt>Author</dt><dd>Ryan Mueller · RawForge</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/rymuelle/RawForge\">github.com/rymuelle/RawForge</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://opensource.org/license/mit\">MIT</a><small>Commercial use allowed.</small></dd></div><div><dt>Pinned file</dt><dd>9,996,092 bytes<code class=\"mm-hash\">51c47cfcda0170ebb8d83ee76b92748016cb81a85ab811ab92af1cd0e1a20f55</code></dd></div></dl>"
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
        "id": "m-nafnet-reds-deblur",
        "group": "deblur-jpeg",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": false,
        "search": "nafnet reds deblur blur from camera or subject movement liangyu chen et al. / megvii-research 1× 271.8 mb mit for. a second model for the blur fix, beside nafnet gopro deblur. a single-image motion deblurring model trained on video frames. not for. it tends to leave a sharp picture alone and adds less texture than gopro deblur, which is stronger on a clean straight streak. task blur fix scale same size download 271.8 mb memory about 1.5 gb author liangyu chen et al. / megvii-research source github.com/megvii-research/nafnet licence mit commercial use allowed. pinned file 271,756,689 bytes 175fe8b3cdf3abedfbc87769779c3d9f491e05bb2e73ea9d627883f90a4b2df3",
        "summaryHtml": "<span class=\"mm-name\">NAFNet REDS Deblur</span><span class=\"mm-sum\">Blur from camera or subject movement</span><span class=\"mm-by\">Liangyu Chen et al. / megvii-research</span><span class=\"mm-n\">1×</span><span class=\"mm-n\">271.8 MB</span><span class=\"mm-lic\">MIT</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> A second model for the Blur fix, beside NAFNet GoPro Deblur. A single-image motion deblurring model trained on video frames.</p><p><strong>Not for.</strong> It tends to leave a sharp picture alone and adds less texture than GoPro Deblur, which is stronger on a clean straight streak.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Blur fix</dd></div><div><dt>Scale</dt><dd>Same size</dd></div><div><dt>Download</dt><dd>271.8 MB</dd></div><div><dt>Memory</dt><dd>About 1.5 GB</dd></div><div><dt>Author</dt><dd>Liangyu Chen et al. / megvii-research</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/megvii-research/NAFNet\">github.com/megvii-research/NAFNet</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://opensource.org/license/mit\">MIT</a><small>Commercial use allowed.</small></dd></div><div><dt>Pinned file</dt><dd>271,756,689 bytes<code class=\"mm-hash\">175fe8b3cdf3abedfbc87769779c3d9f491e05bb2e73ea9d627883f90a4b2df3</code></dd></div></dl>"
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
    "held": false,
    "rows": [
      {
        "id": "m-birefnet",
        "group": "background",
        "held": false,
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
    "id": "repair",
    "title": "Repair and light",
    "desc": "Fills for Dust & scratches and Remove objects, brighter dark photos, and glass reflections out.",
    "held": false,
    "rows": [
      {
        "id": "m-migan",
        "group": "repair",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": false,
        "search": "mi-gan fills wider marks and removed objects andranik sargsyan et al. · picsart ai research 1× 28.1 mb mit for. fills the wider marks you paint in dust & scratches by continuing what is around them. it is the gan fill of remove objects, at 512 px. thin marks are filled without it. task fill painted marks scale same size download 28.1 mb author andranik sargsyan et al. · picsart ai research source huggingface.co/andraniksargsyan/migan licence mit commercial use allowed. pinned file 28,079,181 bytes 6f1f3530a1a2324b19752018ce756088b07973cda8d7d890034ace5c8a48c40b",
        "summaryHtml": "<span class=\"mm-name\">MI-GAN</span><span class=\"mm-sum\">Fills wider marks and removed objects</span><span class=\"mm-by\">Andranik Sargsyan et al. · Picsart AI Research</span><span class=\"mm-n\">1×</span><span class=\"mm-n\">28.1 MB</span><span class=\"mm-lic\">MIT</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> Fills the wider marks you paint in Dust &amp; scratches by continuing what is around them. It is the GAN fill of Remove objects, at 512 px. Thin marks are filled without it.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Fill painted marks</dd></div><div><dt>Scale</dt><dd>Same size</dd></div><div><dt>Download</dt><dd>28.1 MB</dd></div><div><dt>Author</dt><dd>Andranik Sargsyan et al. · Picsart AI Research</dd></div><div><dt>Source</dt><dd><a href=\"https://huggingface.co/andraniksargsyan/migan\">huggingface.co/andraniksargsyan/migan</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://opensource.org/license/mit\">MIT</a><small>Commercial use allowed.</small></dd></div><div><dt>Pinned file</dt><dd>28,079,181 bytes<code class=\"mm-hash\">6f1f3530a1a2324b19752018ce756088b07973cda8d7d890034ace5c8a48c40b</code></dd></div></dl>"
      },
      {
        "id": "m-hvi-cidnet",
        "group": "repair",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": true,
        "search": "hvi-cidnet labs brightens dark photos qingsen yan, yixu feng et al. · hvi-cidnet 1× 7.9 mb mit for. brightens photos taken in too little light, for the low light fix. it looks at a reduced copy of the whole photo once and carries brightness and colour back to full size, so it works without tiles. not for. photos only, not video. brightening brings out some grain: tick noise if it shows. speed. a 12 mp photo takes about 1.6 seconds on an m1 pro and about 7 seconds on its cpu. task low light scale same size download 7.9 mb memory about 7.8 gb of graphics memory; a mac with 16 gb of memory or more runs on mac: apple gpu. graphics cards. on directml and openvino devices it runs on the cpu. author qingsen yan, yixu feng et al. · hvi-cidnet source huggingface.co/fediory/hvi-cidnet-generalization licence mit commercial use allowed. pinned file 7,920,332 bytes 2291407125e809cc9c0614cc2d010d21d309a66eb3da33e1ee2386a68fa05894",
        "summaryHtml": "<span class=\"mm-name\">HVI-CIDNet <span class=\"k-tag\">Labs</span></span><span class=\"mm-sum\">Brightens dark photos</span><span class=\"mm-by\">Qingsen Yan, Yixu Feng et al. · HVI-CIDNet</span><span class=\"mm-n\">1×</span><span class=\"mm-n\">7.9 MB</span><span class=\"mm-lic\">MIT</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> Brightens photos taken in too little light, for the Low light fix. It looks at a reduced copy of the whole photo once and carries brightness and colour back to full size, so it works without tiles.</p><p><strong>Not for.</strong> Photos only, not video. Brightening brings out some grain: tick Noise if it shows.</p><p><strong>Speed.</strong> A 12 MP photo takes about 1.6 seconds on an M1 Pro and about 7 seconds on its CPU.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Low light</dd></div><div><dt>Scale</dt><dd>Same size</dd></div><div><dt>Download</dt><dd>7.9 MB</dd></div><div><dt>Memory</dt><dd>About 7.8 GB of graphics memory; a Mac with 16 GB of memory or more</dd></div><div><dt>Runs on</dt><dd>Mac: Apple GPU. Graphics cards. On DirectML and OpenVINO devices it runs on the CPU.</dd></div><div><dt>Author</dt><dd>Qingsen Yan, Yixu Feng et al. · HVI-CIDNet</dd></div><div><dt>Source</dt><dd><a href=\"https://huggingface.co/Fediory/HVI-CIDNet-Generalization\">huggingface.co/Fediory/HVI-CIDNet-Generalization</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://opensource.org/license/mit\">MIT</a><small>Commercial use allowed.</small></dd></div><div><dt>Pinned file</dt><dd>7,920,332 bytes<code class=\"mm-hash\">2291407125e809cc9c0614cc2d010d21d309a66eb3da33e1ee2386a68fa05894</code></dd></div></dl>"
      },
      {
        "id": "m-windowseat",
        "group": "repair",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": true,
        "search": "windowseat reflections labs reflections out of photos taken through glass huawei bayer lab 1× 7.94–13.48 gb apache-2.0 for. removes what a pane of glass reflects in a photo taken through it: a shop window, a car window, a museum case or a picture frame. it needs no prompt. it comes in three sizes, chosen in the reflections row. not for. small can leave part of a strong reflection. a photo of a reflection itself, in a mirror or on water, is left mostly as it is. where a reflection was removed the picture is softer, and the brightness changes a little. photos only. mac and linux only for now: windows builds do not yet offer it, and large is not offered on a mac. speed. about 11 to 15 seconds per tile on a 16 gb rx 9060 xt and about 2 minutes 40 seconds per tile on a 16 gb m1 pro. most photos take two tiles. size download mac memory graphics card large (q4) 13.48 gb – 16 gb medium (q3) 10.21 gb 16 gb 12 gb small (q2) 7.94 gb 16 gb 8 gb task remove glass reflections scale same size download 7.94–13.48 gb, 3 files per size steps 1 per photo tile runs on a graphics card with 8 gb (small), 12 gb (medium) or 16 gb (large), or a mac with 16 gb (small and medium). author zakarin, wandel, obukhov, dai · huawei bayer lab (windowseat); qwen; merged by localsr source huggingface.co/huawei-bayerlab/windowseat-reflection-removal-v1-0 licence apache-2.0 commercial use allowed, with credit to the author. an add-on for qwen-image-edit-2509 (apache-2.0), merged into the model by localsr. pinned file 3 files per size, each pinned by size and sha-256",
        "summaryHtml": "<span class=\"mm-name\">WindowSeat Reflections <span class=\"k-tag\">Labs</span></span><span class=\"mm-sum\">Reflections out of photos taken through glass</span><span class=\"mm-by\">HUAWEI Bayer Lab</span><span class=\"mm-n\">1×</span><span class=\"mm-n\">7.94–13.48 GB</span><span class=\"mm-lic\">Apache-2.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> Removes what a pane of glass reflects in a photo taken through it: a shop window, a car window, a museum case or a picture frame. It needs no prompt. It comes in three sizes, chosen in the Reflections row.</p><p><strong>Not for.</strong> Small can leave part of a strong reflection. A photo of a reflection itself, in a mirror or on water, is left mostly as it is. Where a reflection was removed the picture is softer, and the brightness changes a little. Photos only. Mac and Linux only for now: Windows builds do not yet offer it, and Large is not offered on a Mac.</p><p><strong>Speed.</strong> About 11 to 15 seconds per tile on a 16 GB RX 9060 XT and about 2 minutes 40 seconds per tile on a 16 GB M1 Pro. Most photos take two tiles.</p><div class=\"k-table-wrap mm-sizes\"><table class=\"k-table\"><thead><tr><th scope=\"col\">Size</th><th scope=\"col\" class=\"k-n\">Download</th><th scope=\"col\" class=\"k-n\">Mac memory</th><th scope=\"col\" class=\"k-n\">Graphics card</th></tr></thead><tbody><tr><th scope=\"row\">Large (Q4)</th><td class=\"k-n\">13.48 GB</td><td class=\"k-n\">–</td><td class=\"k-n\">16 GB</td></tr><tr><th scope=\"row\">Medium (Q3)</th><td class=\"k-n\">10.21 GB</td><td class=\"k-n\">16 GB</td><td class=\"k-n\">12 GB</td></tr><tr><th scope=\"row\">Small (Q2)</th><td class=\"k-n\">7.94 GB</td><td class=\"k-n\">16 GB</td><td class=\"k-n\">8 GB</td></tr></tbody></table></div></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Remove glass reflections</dd></div><div><dt>Scale</dt><dd>Same size</dd></div><div><dt>Download</dt><dd>7.94–13.48 GB, 3 files per size</dd></div><div><dt>Steps</dt><dd>1 per photo tile</dd></div><div><dt>Runs on</dt><dd>A graphics card with 8 GB (Small), 12 GB (Medium) or 16 GB (Large), or a Mac with 16 GB (Small and Medium).</dd></div><div><dt>Author</dt><dd>Zakarin, Wandel, Obukhov, Dai · HUAWEI Bayer Lab (WindowSeat); Qwen; merged by LocalSR</dd></div><div><dt>Source</dt><dd><a href=\"https://huggingface.co/huawei-bayerlab/windowseat-reflection-removal-v1-0\">huggingface.co/huawei-bayerlab/windowseat-reflection-removal-v1-0</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://www.apache.org/licenses/LICENSE-2.0\">Apache-2.0</a><small>Commercial use allowed, with credit to the author. An add-on for Qwen-Image-Edit-2509 (Apache-2.0), merged into the model by LocalSR.</small></dd></div><div><dt>Pinned file</dt><dd>3 files per size, each pinned by size and SHA-256</dd></div></dl>"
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
        "search": "seedvr2-3b labs video restoration for powerful hardware bytedance seed · numz 4× 2.50–7.28 gb apache-2.0 for. video restoration for powerful hardware, in three sizes. light is the smallest download and needs the least memory, and gave the same result as full detail in our tests. not for. a job can take hours or days, and a smaller download does not guarantee that a clip fits. sdr output only. speed. 3b light at 1080p: about 93 seconds per new frame on a 16 gb m1 pro (6.6 to 7.2 gib) and about 22 seconds on a 16 gb rx 9060 xt. single measurements on short test clips. on amd cards the first run at a new size compiles gpu kernels for several minutes. size download mac memory graphics card full detail (fp16) 7.28 gb 16 gb 16 gb compact (fp8) 3.89 gb 24 gb 12 gb light (q4) 2.50 gb 16 gb 8 gb task video scale 4× download 2.50–7.28 gb, 2 files per size runs on light and full detail: apple silicon (metal), amd graphics (rocm) and nvidia (cuda). compact (fp8): only amd graphics with rocm, or nvidia cuda. not on directml. author bytedance seed · numz source github.com/numz/comfyui-seedvr2_videoupscaler licence apache-2.0 commercial use allowed, with credit to the author. pinned file 2 files per size, each pinned by size and sha-256",
        "summaryHtml": "<span class=\"mm-name\">SeedVR2-3B <span class=\"k-tag\">Labs</span></span><span class=\"mm-sum\">Video restoration for powerful hardware</span><span class=\"mm-by\">ByteDance Seed · numz</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">2.50–7.28 GB</span><span class=\"mm-lic\">Apache-2.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> Video restoration for powerful hardware, in three sizes. Light is the smallest download and needs the least memory, and gave the same result as Full detail in our tests.</p><p><strong>Not for.</strong> A job can take hours or days, and a smaller download does not guarantee that a clip fits. SDR output only.</p><p><strong>Speed.</strong> 3B Light at 1080p: about 93 seconds per new frame on a 16 GB M1 Pro (6.6 to 7.2 GiB) and about 22 seconds on a 16 GB RX 9060 XT. Single measurements on short test clips. On AMD cards the first run at a new size compiles GPU kernels for several minutes.</p><div class=\"k-table-wrap mm-sizes\"><table class=\"k-table\"><thead><tr><th scope=\"col\">Size</th><th scope=\"col\" class=\"k-n\">Download</th><th scope=\"col\" class=\"k-n\">Mac memory</th><th scope=\"col\" class=\"k-n\">Graphics card</th></tr></thead><tbody><tr><th scope=\"row\">Full detail (FP16)</th><td class=\"k-n\">7.28 GB</td><td class=\"k-n\">16 GB</td><td class=\"k-n\">16 GB</td></tr><tr><th scope=\"row\">Compact (FP8)</th><td class=\"k-n\">3.89 GB</td><td class=\"k-n\">24 GB</td><td class=\"k-n\">12 GB</td></tr><tr><th scope=\"row\">Light (Q4)</th><td class=\"k-n\">2.50 GB</td><td class=\"k-n\">16 GB</td><td class=\"k-n\">8 GB</td></tr></tbody></table></div></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Video</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>2.50–7.28 GB, 2 files per size</dd></div><div><dt>Runs on</dt><dd>Light and Full detail: Apple silicon (Metal), AMD graphics (ROCm) and NVIDIA (CUDA). Compact (FP8): only AMD graphics with ROCm, or NVIDIA CUDA. Not on DirectML.</dd></div><div><dt>Author</dt><dd>ByteDance Seed · numz</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/numz/ComfyUI-SeedVR2_VideoUpscaler\">github.com/numz/ComfyUI-SeedVR2_VideoUpscaler</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://www.apache.org/licenses/LICENSE-2.0\">Apache-2.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>2 files per size, each pinned by size and SHA-256</dd></div></dl>"
      },
      {
        "id": "m-seedvr2-7b",
        "group": "video",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": true,
        "search": "seedvr2-7b labs the larger seedvr2 model, in two sizes bytedance seed · cmeka · ainvfx 4× 5.26 gb apache-2.0 for. the larger seedvr2 model as 4.8 gb q4 downloads. sharp is bytedance's crisper checkpoint of the same model; both need the same memory. not for. a job can take hours or days. sdr output only. on a 29-frame test clip the 7b and the 3b looked nearly the same and sharp had slightly crisper edges, so the larger download and memory bought little there. on a 16 gb m1 pro both ran out of memory at 1080p; localsr lists 24 gb as the smallest mac and no 24 gb mac was measured. speed. on a 16 gb rx 9060 xt at 1080p: about 22 seconds per new frame, 5.8 gib of graphics memory and 11.3 gib of system memory. on a 16 gb m1 pro at 1280 × 720: about 51 seconds per new frame. size download mac memory graphics card balanced (q4) 5.26 gb 24 gb 8 gb high detail (sharp q4) 5.26 gb 24 gb 8 gb task video scale 4× download 5.26 gb, 2 files per size runs on nvidia (cuda), amd (rocm) and apple (metal) graphics. author bytedance seed · cmeka · ainvfx source huggingface.co/ainvfx/seedvr2_comfyui licence apache-2.0 commercial use allowed, with credit to the author. pinned file 2 files per size, each pinned by size and sha-256",
        "summaryHtml": "<span class=\"mm-name\">SeedVR2-7B <span class=\"k-tag\">Labs</span></span><span class=\"mm-sum\">The larger SeedVR2 model, in two sizes</span><span class=\"mm-by\">ByteDance Seed · cmeka · AInVFX</span><span class=\"mm-n\">4×</span><span class=\"mm-n\">5.26 GB</span><span class=\"mm-lic\">Apache-2.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> The larger SeedVR2 model as 4.8 GB Q4 downloads. Sharp is ByteDance&#x27;s crisper checkpoint of the same model; both need the same memory.</p><p><strong>Not for.</strong> A job can take hours or days. SDR output only. On a 29-frame test clip the 7B and the 3B looked nearly the same and Sharp had slightly crisper edges, so the larger download and memory bought little there. On a 16 GB M1 Pro both ran out of memory at 1080p; LocalSR lists 24 GB as the smallest Mac and no 24 GB Mac was measured.</p><p><strong>Speed.</strong> On a 16 GB RX 9060 XT at 1080p: about 22 seconds per new frame, 5.8 GiB of graphics memory and 11.3 GiB of system memory. On a 16 GB M1 Pro at 1280 × 720: about 51 seconds per new frame.</p><div class=\"k-table-wrap mm-sizes\"><table class=\"k-table\"><thead><tr><th scope=\"col\">Size</th><th scope=\"col\" class=\"k-n\">Download</th><th scope=\"col\" class=\"k-n\">Mac memory</th><th scope=\"col\" class=\"k-n\">Graphics card</th></tr></thead><tbody><tr><th scope=\"row\">Balanced (Q4)</th><td class=\"k-n\">5.26 GB</td><td class=\"k-n\">24 GB</td><td class=\"k-n\">8 GB</td></tr><tr><th scope=\"row\">High detail (Sharp Q4)</th><td class=\"k-n\">5.26 GB</td><td class=\"k-n\">24 GB</td><td class=\"k-n\">8 GB</td></tr></tbody></table></div></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Video</dd></div><div><dt>Scale</dt><dd>4×</dd></div><div><dt>Download</dt><dd>5.26 GB, 2 files per size</dd></div><div><dt>Runs on</dt><dd>NVIDIA (CUDA), AMD (ROCm) and Apple (Metal) graphics.</dd></div><div><dt>Author</dt><dd>ByteDance Seed · cmeka · AInVFX</dd></div><div><dt>Source</dt><dd><a href=\"https://huggingface.co/AInVFX/SeedVR2_comfyUI\">huggingface.co/AInVFX/SeedVR2_comfyUI</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://www.apache.org/licenses/LICENSE-2.0\">Apache-2.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>2 files per size, each pinned by size and SHA-256</dd></div></dl>"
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
        "search": "flux.2 klein 4b experimental the default edit bundle for a 16 gb mac black forest labs 1× 5.29–8.92 gb apache-2.0 for. the default edit bundle for a 16 gb mac. four steps per edit. size download mac memory graphics card q4_0 5.29 gb 16 gb 4 gb q8_0 8.92 gb 16 gb 6 gb task edit with a prompt scale same size download 5.29–8.92 gb, 3 files per size steps 4 per edit author black forest labs source huggingface.co/black-forest-labs/flux.2-klein-4b licence apache-2.0 commercial use allowed, with credit to the author. pinned file 3 files per size, each pinned by size and sha-256",
        "summaryHtml": "<span class=\"mm-name\">FLUX.2 klein 4B <span class=\"k-tag\">Experimental</span></span><span class=\"mm-sum\">The default edit bundle for a 16 GB Mac</span><span class=\"mm-by\">Black Forest Labs</span><span class=\"mm-n\">1×</span><span class=\"mm-n\">5.29–8.92 GB</span><span class=\"mm-lic\">Apache-2.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> The default edit bundle for a 16 GB Mac. Four steps per edit.</p><div class=\"k-table-wrap mm-sizes\"><table class=\"k-table\"><thead><tr><th scope=\"col\">Size</th><th scope=\"col\" class=\"k-n\">Download</th><th scope=\"col\" class=\"k-n\">Mac memory</th><th scope=\"col\" class=\"k-n\">Graphics card</th></tr></thead><tbody><tr><th scope=\"row\">Q4_0</th><td class=\"k-n\">5.29 GB</td><td class=\"k-n\">16 GB</td><td class=\"k-n\">4 GB</td></tr><tr><th scope=\"row\">Q8_0</th><td class=\"k-n\">8.92 GB</td><td class=\"k-n\">16 GB</td><td class=\"k-n\">6 GB</td></tr></tbody></table></div></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Edit with a prompt</dd></div><div><dt>Scale</dt><dd>Same size</dd></div><div><dt>Download</dt><dd>5.29–8.92 GB, 3 files per size</dd></div><div><dt>Steps</dt><dd>4 per edit</dd></div><div><dt>Author</dt><dd>Black Forest Labs</dd></div><div><dt>Source</dt><dd><a href=\"https://huggingface.co/black-forest-labs/FLUX.2-klein-4B\">huggingface.co/black-forest-labs/FLUX.2-klein-4B</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://huggingface.co/black-forest-labs/FLUX.2-klein-4B/blob/main/LICENSE.md\">Apache-2.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>3 files per size, each pinned by size and SHA-256</dd></div></dl>"
      },
      {
        "id": "m-qwen-image-edit",
        "group": "editing",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": true,
        "search": "qwen image edit 2511 experimental the larger edit model, in seven sizes qwen 1× 10.98–27.55 gb apache-2.0 for. the larger edit model, in seven sizes for different amounts of memory. quality has two settings: quick (4 steps, with the 850 mb lightning add-on) takes about a ninth of the time of best (the model's own 40 steps). small is our own quantisation of the same model, with the same picture quality in our blind comparison and about 0.5 gb less memory than compact. speed. quick: 24 seconds instead of 161 on a 16 gb graphics card, and 2.3 minutes instead of 20.6 on a 16 gb mac. size download mac memory graphics card compact (q2_k) 11.59 gb 16 gb 8 gb small (q2_k mix) 10.98 gb 16 gb 8 gb q3_k_s 15.01 gb 24 gb 12 gb q4_k_m 19.03 gb 32 gb 16 gb q5_k_m 20.82 gb 32 gb 20 gb q6_k 22.64 gb 36 gb 20 gb q8_0 27.55 gb 48 gb 24 gb task edit with a prompt scale same size download 10.98–27.55 gb, 4 files per size steps 40 per edit (best), 4 with the add-on (quick) quick add-on lightning 4-step lora by lightx2v, 849.6 mb, apache-2.0 author qwen source huggingface.co/qwen/qwen-image-edit-2511 licence apache-2.0 commercial use allowed, with credit to the author. pinned file 4 files per size, each pinned by size and sha-256",
        "summaryHtml": "<span class=\"mm-name\">Qwen Image Edit 2511 <span class=\"k-tag\">Experimental</span></span><span class=\"mm-sum\">The larger edit model, in seven sizes</span><span class=\"mm-by\">Qwen</span><span class=\"mm-n\">1×</span><span class=\"mm-n\">10.98–27.55 GB</span><span class=\"mm-lic\">Apache-2.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> The larger edit model, in seven sizes for different amounts of memory. Quality has two settings: Quick (4 steps, with the 850 MB Lightning add-on) takes about a ninth of the time of Best (the model&#x27;s own 40 steps). Small is our own quantisation of the same model, with the same picture quality in our blind comparison and about 0.5 GB less memory than Compact.</p><p><strong>Speed.</strong> Quick: 24 seconds instead of 161 on a 16 GB graphics card, and 2.3 minutes instead of 20.6 on a 16 GB Mac.</p><div class=\"k-table-wrap mm-sizes\"><table class=\"k-table\"><thead><tr><th scope=\"col\">Size</th><th scope=\"col\" class=\"k-n\">Download</th><th scope=\"col\" class=\"k-n\">Mac memory</th><th scope=\"col\" class=\"k-n\">Graphics card</th></tr></thead><tbody><tr><th scope=\"row\">Compact (Q2_K)</th><td class=\"k-n\">11.59 GB</td><td class=\"k-n\">16 GB</td><td class=\"k-n\">8 GB</td></tr><tr><th scope=\"row\">Small (Q2_K mix)</th><td class=\"k-n\">10.98 GB</td><td class=\"k-n\">16 GB</td><td class=\"k-n\">8 GB</td></tr><tr><th scope=\"row\">Q3_K_S</th><td class=\"k-n\">15.01 GB</td><td class=\"k-n\">24 GB</td><td class=\"k-n\">12 GB</td></tr><tr><th scope=\"row\">Q4_K_M</th><td class=\"k-n\">19.03 GB</td><td class=\"k-n\">32 GB</td><td class=\"k-n\">16 GB</td></tr><tr><th scope=\"row\">Q5_K_M</th><td class=\"k-n\">20.82 GB</td><td class=\"k-n\">32 GB</td><td class=\"k-n\">20 GB</td></tr><tr><th scope=\"row\">Q6_K</th><td class=\"k-n\">22.64 GB</td><td class=\"k-n\">36 GB</td><td class=\"k-n\">20 GB</td></tr><tr><th scope=\"row\">Q8_0</th><td class=\"k-n\">27.55 GB</td><td class=\"k-n\">48 GB</td><td class=\"k-n\">24 GB</td></tr></tbody></table></div></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Edit with a prompt</dd></div><div><dt>Scale</dt><dd>Same size</dd></div><div><dt>Download</dt><dd>10.98–27.55 GB, 4 files per size</dd></div><div><dt>Steps</dt><dd>40 per edit (Best), 4 with the add-on (Quick)</dd></div><div><dt>Quick add-on</dt><dd>Lightning 4-step LoRA by LightX2V, 849.6 MB, Apache-2.0</dd></div><div><dt>Author</dt><dd>Qwen</dd></div><div><dt>Source</dt><dd><a href=\"https://huggingface.co/Qwen/Qwen-Image-Edit-2511\">huggingface.co/Qwen/Qwen-Image-Edit-2511</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://www.apache.org/licenses/LICENSE-2.0\">Apache-2.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>4 files per size, each pinned by size and SHA-256</dd></div></dl>"
      },
      {
        "id": "m-mage-flow",
        "group": "editing",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": true,
        "search": "mage-flow-edit-turbo experimental a fast edit model, optional microsoft 1× 6.68 gb mit for. a fast edit model, four steps per edit. optional: localsr never picks it by itself. it runs on the cpu on every computer, because its gpu output was wrong on an amd card. it uses system memory instead of graphics memory, so an edit takes longer; on a mac about 1.5 minutes at 512 pixels. size download mac memory graphics card q6_k 6.68 gb 16 gb 4 gb task edit with a prompt scale same size download 6.68 gb, 4 files per size steps 4 per edit author microsoft source github.com/microsoft/mage licence mit commercial use allowed. its text encoder is apache-2.0. pinned file 4 files per size, each pinned by size and sha-256",
        "summaryHtml": "<span class=\"mm-name\">Mage-Flow-Edit-Turbo <span class=\"k-tag\">Experimental</span></span><span class=\"mm-sum\">A fast edit model, optional</span><span class=\"mm-by\">Microsoft</span><span class=\"mm-n\">1×</span><span class=\"mm-n\">6.68 GB</span><span class=\"mm-lic\">MIT</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> A fast edit model, four steps per edit. Optional: LocalSR never picks it by itself.</p><p>It runs on the CPU on every computer, because its GPU output was wrong on an AMD card. It uses system memory instead of graphics memory, so an edit takes longer; on a Mac about 1.5 minutes at 512 pixels.</p><div class=\"k-table-wrap mm-sizes\"><table class=\"k-table\"><thead><tr><th scope=\"col\">Size</th><th scope=\"col\" class=\"k-n\">Download</th><th scope=\"col\" class=\"k-n\">Mac memory</th><th scope=\"col\" class=\"k-n\">Graphics card</th></tr></thead><tbody><tr><th scope=\"row\">Q6_K</th><td class=\"k-n\">6.68 GB</td><td class=\"k-n\">16 GB</td><td class=\"k-n\">4 GB</td></tr></tbody></table></div></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Edit with a prompt</dd></div><div><dt>Scale</dt><dd>Same size</dd></div><div><dt>Download</dt><dd>6.68 GB, 4 files per size</dd></div><div><dt>Steps</dt><dd>4 per edit</dd></div><div><dt>Author</dt><dd>Microsoft</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/microsoft/Mage\">github.com/microsoft/Mage</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://github.com/microsoft/Mage/blob/main/LICENSE\">MIT</a><small>Commercial use allowed. Its text encoder is Apache-2.0.</small></dd></div><div><dt>Pinned file</dt><dd>4 files per size, each pinned by size and SHA-256</dd></div></dl>"
      }
    ]
  },
  {
    "id": "faces",
    "title": "Faces, text and suggestions",
    "desc": "Helpers for the Finish steps Faces and Text, and for Suggestions.",
    "held": false,
    "rows": [
      {
        "id": "m-localsr-faces",
        "group": "faces",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": true,
        "search": "localsr faces labs restores faces in the faces step hermes reisner 1× 68.5 mb polyform-shield-1.0.0 for. restores the faces of a photo for the faces step in finish. a nafnet of width 32 trained on public-domain portraits and z-image-turbo synthetic faces. it looks at each face on its own, aligned in a 512 px square, and its change is pasted back with the strength you set (70 % at first). not for. not for hdr video: faces runs on sdr video only. task faces step scale same size download 68.5 mb memory about 3.2 gb author hermes reisner source github.com/herrei/localsr-app-models licence polyform-shield-1.0.0 commercial use of your processed photos and videos allowed; competing apps, plugins and hosted services may not use or redistribute the weights. pinned file 68,510,420 bytes bd27f3bc34bd04a9b8b15435e4530947aa201ac8481cd131f0696ec71b689527",
        "summaryHtml": "<span class=\"mm-name\">LocalSR Faces <span class=\"k-tag\">Labs</span></span><span class=\"mm-sum\">Restores faces in the Faces step</span><span class=\"mm-by\">Hermes Reisner</span><span class=\"mm-n\">1×</span><span class=\"mm-n\">68.5 MB</span><span class=\"mm-lic\">PolyForm-Shield-1.0.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> Restores the faces of a photo for the Faces step in Finish. A NAFNet of width 32 trained on public-domain portraits and Z-Image-Turbo synthetic faces. It looks at each face on its own, aligned in a 512 px square, and its change is pasted back with the strength you set (70 % at first).</p><p><strong>Not for.</strong> Not for HDR video: Faces runs on SDR video only.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Faces step</dd></div><div><dt>Scale</dt><dd>Same size</dd></div><div><dt>Download</dt><dd>68.5 MB</dd></div><div><dt>Memory</dt><dd>About 3.2 GB</dd></div><div><dt>Author</dt><dd>Hermes Reisner</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/HerRei/localsr-app-models\">github.com/HerRei/localsr-app-models</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://github.com/HerRei/localsr-app-models/blob/main/NOTICE.md\">PolyForm-Shield-1.0.0</a><small>Commercial use of your processed photos and videos allowed; competing apps, plugins and hosted services may not use or redistribute the weights.</small></dd></div><div><dt>Pinned file</dt><dd>68,510,420 bytes<code class=\"mm-hash\">bd27f3bc34bd04a9b8b15435e4530947aa201ac8481cd131f0696ec71b689527</code></dd></div></dl>"
      },
      {
        "id": "m-face-landmarker",
        "group": "faces",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": false,
        "search": "face landmarker bundle finds faces for the faces step google · mediapipe – 3.8 mb apache-2.0 for. a small cpu face detector and landmarks (blazeface and a 478-point face mesh) that find and align the faces for the faces step. downloaded on first use. not for. it replaces the yunet detector of earlier builds, whose training data had non-commercial terms. task find faces download 3.8 mb runs on the cpu. author google · mediapipe source ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker licence apache-2.0 commercial use allowed, with credit to the author. pinned file 3,758,596 bytes 64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff",
        "summaryHtml": "<span class=\"mm-name\">Face Landmarker bundle</span><span class=\"mm-sum\">Finds faces for the Faces step</span><span class=\"mm-by\">Google · MediaPipe</span><span class=\"mm-n\">–</span><span class=\"mm-n\">3.8 MB</span><span class=\"mm-lic\">Apache-2.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> A small CPU face detector and landmarks (BlazeFace and a 478-point face mesh) that find and align the faces for the Faces step. Downloaded on first use.</p><p><strong>Not for.</strong> It replaces the YuNet detector of earlier builds, whose training data had non-commercial terms.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Find faces</dd></div><div><dt>Download</dt><dd>3.8 MB</dd></div><div><dt>Runs on</dt><dd>The CPU.</dd></div><div><dt>Author</dt><dd>Google · MediaPipe</dd></div><div><dt>Source</dt><dd><a href=\"https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker\">ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://www.apache.org/licenses/LICENSE-2.0\">Apache-2.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>3,758,596 bytes<code class=\"mm-hash\">64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff</code></dd></div></dl>"
      },
      {
        "id": "m-ppocr-text",
        "group": "faces",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": false,
        "search": "pp-ocrv4 text detector (mobile) finds lines of text for the text step paddlepaddle authors · rapidocr – 4.7 mb apache-2.0 for. a small cpu detector that finds the lines of text in a photo for the text step in finish (labs). after the main model, that step puts the photo's own lettering back, enlarged by plain resampling. downloaded on first use. not for. the text step stays off at same size and for a resize-only target. task find text download 4.7 mb runs on the cpu. author paddlepaddle authors · rapidocr source huggingface.co/swhl/rapidocr licence apache-2.0 commercial use allowed, with credit to the author. pinned file 4,745,517 bytes d2a7720d45a54257208b1e13e36a8479894cb74155a5efe29462512d42f49da9",
        "summaryHtml": "<span class=\"mm-name\">PP-OCRv4 Text Detector (mobile)</span><span class=\"mm-sum\">Finds lines of text for the Text step</span><span class=\"mm-by\">PaddlePaddle Authors · RapidOCR</span><span class=\"mm-n\">–</span><span class=\"mm-n\">4.7 MB</span><span class=\"mm-lic\">Apache-2.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> A small CPU detector that finds the lines of text in a photo for the Text step in Finish (Labs). After the main model, that step puts the photo&#x27;s own lettering back, enlarged by plain resampling. Downloaded on first use.</p><p><strong>Not for.</strong> The Text step stays off at Same size and for a resize-only target.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Find text</dd></div><div><dt>Download</dt><dd>4.7 MB</dd></div><div><dt>Runs on</dt><dd>The CPU.</dd></div><div><dt>Author</dt><dd>PaddlePaddle Authors · RapidOCR</dd></div><div><dt>Source</dt><dd><a href=\"https://huggingface.co/SWHL/RapidOCR\">huggingface.co/SWHL/RapidOCR</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://www.apache.org/licenses/LICENSE-2.0\">Apache-2.0</a><small>Commercial use allowed, with credit to the author.</small></dd></div><div><dt>Pinned file</dt><dd>4,745,517 bytes<code class=\"mm-hash\">d2a7720d45a54257208b1e13e36a8479894cb74155a5efe29462512d42f49da9</code></dd></div></dl>"
      },
      {
        "id": "m-localsr-photo-check",
        "group": "faces",
        "held": false,
        "ane": false,
        "preset": false,
        "labs": true,
        "search": "localsr photo check v2 labs scores a photo for noise and jpeg damage hermes reisner – 7.0 mb polyform-shield-1.0.0 for. a small cpu model that scores nine 224 px crops of a photo or video frame for noise and jpeg damage when suggestions (settings > labs) checks a file, without changing any pixels. downloaded on first use. task check photo download 7.0 mb runs on the cpu, through onnx runtime. author hermes reisner source github.com/herrei/localsr-app-models licence polyform-shield-1.0.0 commercial use of your processed photos and videos allowed; competing apps, plugins and hosted services may not use or redistribute the weights. pinned file 6,958,397 bytes 6dc4be40432b1f9f165e893b3f3981bdd5571f092225330e9e983ac3663f4d69",
        "summaryHtml": "<span class=\"mm-name\">LocalSR Photo Check v2 <span class=\"k-tag\">Labs</span></span><span class=\"mm-sum\">Scores a photo for noise and JPEG damage</span><span class=\"mm-by\">Hermes Reisner</span><span class=\"mm-n\">–</span><span class=\"mm-n\">7.0 MB</span><span class=\"mm-lic\">PolyForm-Shield-1.0.0</span>",
        "sheetHtml": "<div class=\"mm-text\"><p><strong>For.</strong> A small CPU model that scores nine 224 px crops of a photo or video frame for noise and JPEG damage when Suggestions (Settings &gt; Labs) checks a file, without changing any pixels. Downloaded on first use.</p></div><dl class=\"k-ledger\"><div><dt>Task</dt><dd>Check photo</dd></div><div><dt>Download</dt><dd>7.0 MB</dd></div><div><dt>Runs on</dt><dd>The CPU, through ONNX Runtime.</dd></div><div><dt>Author</dt><dd>Hermes Reisner</dd></div><div><dt>Source</dt><dd><a href=\"https://github.com/HerRei/localsr-app-models\">github.com/HerRei/localsr-app-models</a></dd></div><div><dt>Licence</dt><dd><a href=\"https://github.com/HerRei/localsr-app-models/blob/main/NOTICE.md\">PolyForm-Shield-1.0.0</a><small>Commercial use of your processed photos and videos allowed; competing apps, plugins and hosted services may not use or redistribute the weights.</small></dd></div><div><dt>Pinned file</dt><dd>6,958,397 bytes<code class=\"mm-hash\">6dc4be40432b1f9f165e893b3f3981bdd5571f092225330e9e983ac3663f4d69</code></dd></div></dl>"
      }
    ]
  }
];

export const LICENCE_ROWS_HTML: string = "<tr><th scope=\"row\">CC BY 4.0</th><td data-label=\"Models\"><a href=\"#m-photo-s\">LocalSR Photo S</a>, <a href=\"#m-best\">RealPLKSR ×4 NomosWebPhoto</a>, <a href=\"#m-photo-m\">LocalSR Photo M</a>, <a href=\"#m-span\">SPAN ×4 NomosUni</a>, <a href=\"#m-dat2-bhi\">DAT2 ×4 BHI Real</a>, <a href=\"#m-dat2-realwebphoto\">DAT2 ×4 RealWebPhoto v4</a>, <a href=\"#m-esrgan-hfa2k\">ESRGAN ×4 HFA2k</a>, <a href=\"#m-localsr-anime-s\">LocalSR Anime S</a>, <a href=\"#m-localsr-illustration-s\">LocalSR Illustration S</a>, <a href=\"#m-realplksr-hfa2k\">RealPLKSR ×4 HFA2k</a>, <a href=\"#m-realplksr-denoise\">RealPLKSR Denoise</a></td><td data-label=\"Commercial use\">Allowed</td><td data-label=\"Credit to the author\">Required</td></tr>\n          <tr><th scope=\"row\">BSD-3-Clause</th><td data-label=\"Models\"><a href=\"#m-real-esrgan-x4\">Real-ESRGAN ×4</a>, <a href=\"#m-real-esrgan-x2\">Real-ESRGAN ×2</a>, <a href=\"#m-real-esrgan-anime\">Real-ESRGAN ×4 Anime</a></td><td data-label=\"Commercial use\">Allowed</td><td data-label=\"Credit to the author\">Required</td></tr>\n          <tr><th scope=\"row\">Apache-2.0</th><td data-label=\"Models\"><a href=\"#m-swinir\">SwinIR ×4 Real</a>, <a href=\"#m-hat-s\">HAT-S ×4</a>, <a href=\"#m-hat-l\">HAT-L ×4 ImageNet</a>, <a href=\"#m-scunet\">SCUNet Color</a>, <a href=\"#m-fbcnn\">FBCNN Color</a>, <a href=\"#m-ddcolor\">DDColor</a>, <a href=\"#m-windowseat\">WindowSeat Reflections</a>, <a href=\"#m-flashvsr\">FlashVSR v1.1</a>, <a href=\"#m-seedvr2\">SeedVR2-3B</a>, <a href=\"#m-seedvr2-7b\">SeedVR2-7B</a>, <a href=\"#m-dpdfnet\">DPDFNet</a>, <a href=\"#m-flux2-klein\">FLUX.2 klein 4B</a>, <a href=\"#m-qwen-image-edit\">Qwen Image Edit 2511</a>, <a href=\"#m-face-landmarker\">Face Landmarker bundle</a>, <a href=\"#m-ppocr-text\">PP-OCRv4 Text Detector (mobile)</a></td><td data-label=\"Commercial use\">Allowed</td><td data-label=\"Credit to the author\">Required</td></tr>\n          <tr><th scope=\"row\">MIT AND Apache-2.0</th><td data-label=\"Models\"><a href=\"#m-kandinsky-imagesr\">Kandinsky ImageSR 2.0</a></td><td data-label=\"Commercial use\">Allowed</td><td data-label=\"Credit to the author\">Required</td></tr>\n          <tr><th scope=\"row\">MIT</th><td data-label=\"Models\"><a href=\"#m-nafnet-sidd\">NAFNet SIDD Width64</a>, <a href=\"#m-treenet\">TreeNet</a>, <a href=\"#m-treenet-xtrans\">TreeNet X-Trans</a>, <a href=\"#m-nafnet-deblur\">NAFNet GoPro Deblur</a>, <a href=\"#m-nafnet-reds-deblur\">NAFNet REDS Deblur</a>, <a href=\"#m-birefnet\">BiRefNet</a>, <a href=\"#m-migan\">MI-GAN</a>, <a href=\"#m-hvi-cidnet\">HVI-CIDNet</a>, <a href=\"#m-rife\">RIFE 4.26</a>, <a href=\"#m-mage-flow\">Mage-Flow-Edit-Turbo</a></td><td data-label=\"Commercial use\">Allowed</td><td data-label=\"Credit to the author\">Not required</td></tr>\n          <tr><th scope=\"row\">MIT OR Apache-2.0</th><td data-label=\"Models\"><a href=\"#m-deepfilternet\">DeepFilterNet3</a></td><td data-label=\"Commercial use\">Allowed</td><td data-label=\"Credit to the author\">Not required</td></tr>\n          <tr><th scope=\"row\">PolyForm-Shield-1.0.0</th><td data-label=\"Models\"><a href=\"#m-localsr-faces\">LocalSR Faces</a>, <a href=\"#m-localsr-photo-check\">LocalSR Photo Check v2</a></td><td data-label=\"Commercial use\">Allowed for your outputs (not in competing apps or services)</td><td data-label=\"Credit to the author\">Required</td></tr>";
