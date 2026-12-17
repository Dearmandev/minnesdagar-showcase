// Minnesdagar's Swedish voice, running entirely in the browser.
// Same voice as the iPad app: Piper sv_SE NST (KBLab, CC0 data), run with
// onnxruntime-web; text is turned into sounds by espeak-ng (piper-phonemize, WebAssembly).
// Nothing is sent anywhere: every file is loaded from this site and kept in the browser's cache.
const MinnesdagarVoice = (() => {
  const BASE = new URL('voice/', document.baseURI).href;
  const MODEL = BASE + 'sv_SE-nst-medium.onnx';
  const CACHE = 'minnesdagar-voice-v1';
  let session = null, config = null, loading = null;

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src; s.onload = resolve; s.onerror = () => reject(new Error('Kunde inte ladda ' + src));
      document.head.appendChild(s);
    });
  }

  // Downloads with progress, and keeps the file in the browser so the next visit is instant.
  async function fetchCached(url, onProgress) {
    let cache = null;
    try { cache = await caches.open(CACHE); const hit = await cache.match(url); if (hit) { onProgress && onProgress(1); return await hit.arrayBuffer(); } } catch (e) { cache = null; }
    const res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const total = +res.headers.get('Content-Length') || 63104683;
    const reader = res.body.getReader();
    const chunks = []; let got = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value); got += value.length;
      onProgress && onProgress(Math.min(got / total, 0.99));
    }
    const buf = new Uint8Array(got); let o = 0;
    for (const c of chunks) { buf.set(c, o); o += c.length; }
    if (cache) { try { await cache.put(url, new Response(buf.slice().buffer)); } catch (e) { /* storage full: fine */ } }
    onProgress && onProgress(1);
    return buf.buffer;
  }

  async function isCached() {
    try { return !!(await (await caches.open(CACHE)).match(MODEL)); } catch (e) { return false; }
  }

  function load(onProgress) {
    if (session) return Promise.resolve();
    if (!loading) loading = (async () => {
      if (location.protocol === 'file:') throw new Error('file');
      if (!window.ort) await loadScript(BASE + 'ort.wasm.min.js');
      if (!window.createPiperPhonemize) await loadScript(BASE + 'piper_phonemize.js');
      ort.env.wasm.wasmPaths = BASE;
      ort.env.wasm.numThreads = 1;   // GitHub Pages can't enable shared memory; one thread is fine
      config = await (await fetch(BASE + 'voice.json')).json();
      const model = await fetchCached(MODEL, onProgress);
      session = await ort.InferenceSession.create(model, { executionProviders: ['wasm'] });
    })().catch(e => { loading = null; throw e; });
    return loading;
  }

  function phonemize(text) {
    return new Promise((resolve, reject) => {
      let done = false;
      createPiperPhonemize({
        print: line => { if (done) return; try { done = true; resolve(JSON.parse(line).phoneme_ids); } catch (e) { reject(e); } },
        printErr: msg => console.warn('[phonemize]', msg),
        locateFile: f => BASE + f,
      }).then(m => {
        m.callMain(['-l', config.espeak.voice, '--input', JSON.stringify([{ text }]), '--espeak_data', '/espeak-ng-data']);
      }).catch(reject);
    });
  }

  function wav(pcm, rate) {
    const v = new DataView(new ArrayBuffer(44 + pcm.length * 2));
    const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + pcm.length * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    w(36, 'data'); v.setUint32(40, pcm.length * 2, true);
    for (let i = 0; i < pcm.length; i++) { const s = Math.max(-1, Math.min(1, pcm[i])); v.setInt16(44 + i * 2, s * 32767, true); }
    return new Blob([v.buffer], { type: 'audio/wav' });
  }

  // Returns a WAV blob of the text read at `speed` (1.10 = the app's default).
  async function synthesize(text, speed = 1.10) {
    await load();
    const sentences = text.match(/[^.!?]+[.!?]*/g)?.map(s => s.trim()).filter(Boolean) || [];
    if (!sentences.length) return null;
    const rate = config.audio.sample_rate, gap = new Float32Array(Math.round(rate * 0.25));
    const parts = [];
    for (const s of sentences) {
      const ids = await phonemize(s);
      const feeds = {
        input: new ort.Tensor('int64', BigInt64Array.from(ids.map(BigInt)), [1, ids.length]),
        input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1]),
        scales: new ort.Tensor('float32', Float32Array.from([config.inference.noise_scale, config.inference.length_scale / speed, config.inference.noise_w]), [3]),
      };
      const out = await session.run(feeds);
      parts.push(out[session.outputNames[0]].data, gap);
    }
    const pcm = new Float32Array(parts.reduce((n, p) => n + p.length, 0));
    let o = 0; for (const p of parts) { pcm.set(p, o); o += p.length; }
    return wav(pcm, rate);
  }

  return { load, synthesize, isCached, get ready() { return !!session; } };
})();
