# Licences for the in-browser voice

| File | What it is | Licence | Source |
|---|---|---|---|
| `sv_SE-nst-medium.onnx`, `voice.json` | Piper Swedish voice "NST", trained by KBLab (National Library of Sweden) on the NST dataset | Model released with Piper voices; NST data is CC0 | https://huggingface.co/rhasspy/piper-voices (sv/sv_SE/nst/medium) |
| `ort.wasm.min.js`, `ort-wasm-simd-threaded.*` | onnxruntime-web 1.31.1 | MIT | https://github.com/microsoft/onnxruntime |
| `piper_phonemize.*` | piper-phonemize compiled to WebAssembly (@diffusionstudio/piper-wasm 1.0.0), including espeak-ng and its data (trimmed to Swedish and English) | espeak-ng: GPL-3.0-or-later; package: MIT | https://github.com/rhasspy/piper-phonemize, https://github.com/espeak-ng/espeak-ng, https://github.com/diffusionstudio/piper-wasm |
| `captions.js` | The demo captions, pre-recorded with the voice above | Same as the demo | — |

espeak-ng is free software under the GNU General Public License v3. Its complete source code is available at the link above.
