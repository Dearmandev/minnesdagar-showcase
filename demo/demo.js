// Minnesdagar clickable demo: behaves like the iPad app, with made-up pictures.
// Nothing is stored or sent anywhere. Own pictures stay in this browser tab.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- Swedish calendar ----------
const COLORS = ['#6cc24a', '#73b8d9', '#f7f7f7', '#cc8054', '#faeb66', '#eb8cd1', '#eb6161']; // Mon..Sun, pedagogical
const WEEKDAYS = ['måndag', 'tisdag', 'onsdag', 'torsdag', 'fredag', 'lördag', 'söndag'];
const MONTHS = ['januari', 'februari', 'mars', 'april', 'maj', 'juni', 'juli', 'augusti', 'september', 'oktober', 'november', 'december'];
const wd = d => (d.getDay() + 6) % 7;
const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const sameDay = (a, b) => key(a) === key(b);
function isoWeek(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const n = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - n);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t - y0) / 864e5 + 1) / 7);
}

// ---------- Icons ----------
const I = {
  speak: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  stop: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
  prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
  pencil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7 12.5l3 3 7-7" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  mic: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
};

// ---------- Settings ----------
const settings = { speed: 1.10, pause: 3 };

// ---------- Demo data, like the app's "Lägg till demobilder" ----------
const SAMPLES = [
  ['Frukost', 'Vi åt gröt med blåbär till frukost.', '#e8892b', 'frukost'],
  ['Promenad', 'Promenad i parken. Vi såg ankor vid dammen.', '#3f9a4a', 'promenad'],
  ['Musik', 'Musikstund. Du spelade på trumman!', '#7d4fb5', 'musik'],
  ['Bad', 'Bad i varmvattenbassängen.', '#2f6fc4', 'bad'],
  ['Bakning', 'Vi bakade kanelbullar.', '#8a5a36', 'bakning'],
  ['Lunch', 'Lunch: köttbullar och potatismos.', '#c8433a', 'lunch'],
  ['Bussresa', 'Bussresa till biblioteket.', '#1f8a8a', 'bussresa'],
  ['Saga', 'Sagostund innan vilan.', '#4b4fb0', 'saga'],
  ['Snö', 'Det snöade! Vi var ute i snön.', '#3aa6c9', 'sno'],
  ['Fika', 'Fika med mormor.', '#d1567f', 'fika'],
];
let photos = [], nextId = 1;
const TODAY = new Date();
function seed() {
  photos.forEach(p => { if (p.img) URL.revokeObjectURL(p.img); if (p.audio) URL.revokeObjectURL(p.audio); });
  photos = []; nextId = 1;
  const y = TODAY.getFullYear(), m = TODAY.getMonth();
  let n = 0;
  for (let d = 1; d <= TODAY.getDate(); d++) {
    if (!(d % 2 === 1 || d % 5 === 0)) continue;
    const count = 2 + (d % 3);
    for (let i = 0; i < count; i++) {
      const s = SAMPLES[(n + i) % SAMPLES.length];
      photos.push({ id: nextId++, day: key(new Date(y, m, d)), order: i, title: s[0], col: s[2], art: `moppe/${s[3]}.svg`, caption: s[1], img: null, audio: null, binned: null });
    }
    n += count;
  }
  if (!photos.some(p => p.day === key(TODAY))) { // make sure today has pictures
    [0, 1, 4].forEach((s, i) => photos.push({ id: nextId++, day: key(TODAY), order: i, title: SAMPLES[s][0], col: SAMPLES[s][2], art: `moppe/${SAMPLES[s][3]}.svg`, caption: SAMPLES[s][1], img: null, audio: null, binned: null }));
  }
}
const dayPhotos = k => photos.filter(p => p.day === k && !p.binned).sort((a, b) => a.order - b.order);

// ---------- State ----------
let selected = new Date(TODAY), month = new Date(TODAY.getFullYear(), TODAY.getMonth(), 1);
let editing = false, viewIdx = 0, autoplay = false, advance = null, open = null;
const phone = () => matchMedia('(max-width:760px)').matches;

// ---------- Speaking ----------
// Order like the app: own recording first, then Minnesdagar's voice, browser voice only as a last resort.
let audio = null, speakingId = null, speakToken = 0, fileNoteShown = false;
function stopSpeaking() {
  speakToken++;
  if (audio) { audio.onended = audio.onerror = null; audio.pause(); audio = null; }
  try { speechSynthesis.cancel(); } catch (e) { }
  speakingId = null; refreshSpeakIcons();
}
function playUrl(url, token, done) {
  if (token !== speakToken) return;
  audio = new Audio(url);
  const end = () => { if (token !== speakToken) return; audio = null; speakingId = null; refreshSpeakIcons(); done && done(); };
  audio.onended = end; audio.onerror = end;
  audio.play().catch(end);
}
function browserVoice(text, token, done) {
  try {
    const u = new SpeechSynthesisUtterance(text); u.lang = 'sv-SE';
    const v = speechSynthesis.getVoices().find(x => /^sv/i.test(x.lang)); if (v) u.voice = v;
    u.rate = Math.min(1.5, Math.max(.6, settings.speed * .85));
    u.onend = u.onerror = () => { if (token !== speakToken) return; speakingId = null; refreshSpeakIcons(); done && done(); };
    speechSynthesis.speak(u);
  } catch (e) { done && setTimeout(done, 1200); }
}
async function speakText(text, id, done) {
  stopSpeaking();
  const token = speakToken;
  speakingId = id; refreshSpeakIcons();
  text = (text || '').trim();
  if (!text) { speakingId = null; refreshSpeakIcons(); done && done(); return; }
  if (Math.abs(settings.speed - 1.10) < 0.001 && PRERECORDED[text]) return playUrl(PRERECORDED[text], token, done);
  try {
    if (!MinnesdagarVoice.ready) await loadVoice();
    if (token !== speakToken) return;
    const blob = await MinnesdagarVoice.synthesize(text, settings.speed);
    if (token !== speakToken) return;
    playUrl(URL.createObjectURL(blob), token, done);
  } catch (e) {
    if (token !== speakToken) return;
    if (String(e.message) === 'file' && !fileNoteShown) { fileNoteShown = true; toast('Öppna demon från webben för att höra egna texter med Minnesdagars röst. Nu läser webbläsarens röst.', null, 6000); }
    browserVoice(text, token, done);
  }
}
function speakPhoto(p, done) {
  if (p.audio) { stopSpeaking(); const t = speakToken; speakingId = p.id; refreshSpeakIcons(); return playUrl(p.audio, t, done); }
  speakText(p.caption, p.id, done);
}
function toggleSpeak(p) { speakingId === p.id ? stopSpeaking() : speakPhoto(p); }

let voiceLoading = null;
function loadVoice() {
  if (!voiceLoading) {
    voiceLoading = MinnesdagarVoice.isCached().then(cached => {
      if (!cached) toast('Hämtar Minnesdagars röst till webbläsaren (första gången, ca 75 MB)…', 0);
      return MinnesdagarVoice.load(f => { if (!cached) toast(`Hämtar Minnesdagars röst… ${Math.round(f * 100)} %`, f); });
    }).then(() => { hideToast(); updateVoiceState(); }, e => { voiceLoading = null; hideToast(); updateVoiceState(); throw e; });
  }
  return voiceLoading;
}

// ---------- Toast ----------
let toastTimer = null;
function toast(text, progress, ms) {
  clearTimeout(toastTimer);
  $('toastt').textContent = text;
  $('toastbar').style.display = progress == null ? 'none' : 'block';
  if (progress != null) $('toastbar').firstChild.style.width = (progress * 100) + '%';
  $('toast').classList.add('on');
  if (ms) toastTimer = setTimeout(hideToast, ms);
}
function hideToast() { $('toast').classList.remove('on'); }

// ---------- Rendering ----------
// Demo pictures: Moppe, Long Arm Creative's own cat, acting out each caption. Own pictures show as they are.
function picSrc(p) { return p.img || p.art; }
function picStyle(p) { return picSrc(p) ? `background-image:url(${picSrc(p)});background-color:#eee` : `background:${p.col}`; }
function picLabel(p) { return p.img ? '' : `<small>DEMOBILD</small>`; }

function renderPanel() {
  const k = key(selected), list = dayPhotos(k), c = COLORS[wd(selected)];
  $('panel').style.background = c;
  $('dn').textContent = WEEKDAYS[wd(selected)];
  $('dd').textContent = `${selected.getDate()} ${MONTHS[selected.getMonth()]}`;
  $('dy').textContent = selected.getFullYear();
  $('count').textContent = list.length === 1 ? '1 bild' : `${list.length} bilder`;
  $('editbtn').innerHTML = editing ? I.check : I.pencil;
  $('editbtn').setAttribute('aria-label', editing ? 'Klar' : 'Ändra ordning och ta bort');
  $('list').classList.toggle('editing', editing);
  $('watch2').style.display = phone() ? '' : 'none';
  $('list').innerHTML = list.length ? list.map((p, i) => `
    <div class="card" data-open="${p.id}" role="button" tabindex="0" aria-label="Bild ${i + 1} av ${list.length}. ${esc(p.caption || 'Ingen bildtext')}">
      <div class="pic" style="${picStyle(p)}">${picLabel(p)}
        ${(p.caption || p.audio) ? `<button class="round" data-say="${p.id}" aria-label="${speakingId === p.id ? 'Sluta läsa' : 'Läs upp bildtexten'}">${speakingId === p.id ? I.stop : I.speak}</button>` : ''}
      </div>
      ${p.caption ? `<div class="capline">${esc(p.caption)}</div>` : ''}
      <div class="edit">
        <button class="sq" data-up="${p.id}" aria-label="Flytta upp">▲</button>
        <button class="sq" data-down="${p.id}" aria-label="Flytta ned">▼</button>
        <button class="sq" data-del="${p.id}" style="margin-left:auto;color:#b3261e">Ta bort</button>
      </div>
    </div>`).join('') : '<div style="opacity:.6;padding:12px 4px">Inga bilder den här dagen.</div>';
}

function renderMonth() {
  $('month').textContent = `${MONTHS[month.getMonth()]} ${month.getFullYear()}`;
  const first = new Date(month), days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = Array(wd(first)).fill(null);
  for (let d = 1; d <= days; d++) cells.push(new Date(month.getFullYear(), month.getMonth(), d));
  while (cells.length % 7) cells.push(null);
  let h = '';
  for (let r = 0; r < cells.length / 7; r++) {
    const row = cells.slice(r * 7, r * 7 + 7), firstDay = row.find(Boolean);
    h += `<div class="grid"><div class="wk" aria-label="Vecka ${isoWeek(firstDay)}">${isoWeek(firstDay)}</div>` + row.map((d, c) => {
      if (!d) return '<div></div>';
      const n = dayPhotos(key(d)).length, sel = sameDay(d, selected), tod = sameDay(d, TODAY);
      return `<button class="day${sel ? ' sel' : ''}${tod ? ' today' : ''}" style="background:${COLORS[c]}" data-day="${key(d)}" aria-label="${WEEKDAYS[c]} ${d.getDate()} ${MONTHS[d.getMonth()]}${tod ? ', idag' : ''}${n ? ', ' + n + (n === 1 ? ' bild' : ' bilder') : ''}" aria-pressed="${sel}">${d.getDate()}<i style="background:${n ? 'rgba(0,0,0,.75)' : 'transparent'}"></i></button>`;
    }).join('') + '</div>';
  }
  $('weeks').innerHTML = h;
}

function refreshSpeakIcons() {
  document.querySelectorAll('[data-say]').forEach(b => {
    const on = speakingId === +b.dataset.say;
    b.innerHTML = on ? I.stop : I.speak;
    b.setAttribute('aria-label', on ? 'Sluta läsa' : 'Läs upp bildtexten');
  });
  if (open) $('dsay').innerHTML = `${speakingId === open.id ? I.stop : I.speak} ${speakingId === open.id ? 'Sluta' : 'Läs upp'}`;
}
function render() { renderPanel(); renderMonth(); }

// ---------- Titta (viewing mode) ----------
function viewList() { return dayPhotos(key(selected)); }
function renderView() {
  const list = viewList(), c = COLORS[wd(selected)], p = list[viewIdx];
  $('view').style.background = c;
  $('vn').textContent = WEEKDAYS[wd(selected)];
  $('vd').textContent = `${selected.getDate()} ${MONTHS[selected.getMonth()]}`;
  $('big').setAttribute('style', p ? (picSrc(p) ? `background-image:url(${picSrc(p)})` : `background-color:${p.col}`) : '');
  $('big').innerHTML = '';
  $('cap').textContent = p ? (p.caption || ' ') : 'Inga bilder den här dagen.';
  $('pos').textContent = list.length ? `Bild ${viewIdx + 1} av ${list.length}` : '';
  $('prev').innerHTML = I.prev; $('next').innerHTML = I.next; $('vsay').innerHTML = I.speak;
  $('pp').innerHTML = autoplay ? I.pause : I.play;
  $('pp').setAttribute('aria-label', autoplay ? 'Pausa' : 'Spela upp dagen');
  $('prev').disabled = viewIdx === 0 || !list.length;
  $('next').disabled = viewIdx >= list.length - 1;
  $('pp').disabled = $('vsay').disabled = !list.length;
}
function stopAuto() { autoplay = false; clearTimeout(advance); }
function viewStep(d) {
  const list = viewList(), n = viewIdx + d;
  if (n < 0 || n >= list.length) return;
  $('end').classList.remove('on');
  stopSpeaking(); viewIdx = n; renderView();
  if (autoplay) viewSpeak();
}
function viewSpeak() {
  const p = viewList()[viewIdx]; if (!p) return;
  speakPhoto(p, () => {
    if (!autoplay) return;
    clearTimeout(advance);
    advance = setTimeout(() => {
      if (!autoplay) return;
      if (viewIdx < viewList().length - 1) viewStep(1);
      else { autoplay = false; renderView(); $('end').classList.add('on'); speakText('Det var din dag. Vad vill du göra nu?', -1); }
    }, settings.pause * 1000);
  });
}
function openView() { viewIdx = 0; stopAuto(); stopSpeaking(); $('end').classList.remove('on'); $('view').classList.add('on'); renderView(); }
function closeView() { stopAuto(); stopSpeaking(); $('view').classList.remove('on'); render(); }

// Hold for two seconds to close, so a stray tap doesn't throw anyone out.
(() => {
  const b = $('hold'), bar = $('holdbar'); let t = null, start = 0, raf = null;
  const tick = () => { const f = Math.min((performance.now() - start) / 2000, 1); bar.style.width = f * 100 + '%'; if (f >= 1) { cancel(); closeView(); } else raf = requestAnimationFrame(tick); };
  const begin = e => { e.preventDefault(); start = performance.now(); raf = requestAnimationFrame(tick); };
  const cancel = () => { cancelAnimationFrame(raf); bar.style.width = '0'; };
  b.addEventListener('pointerdown', begin); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, cancel));
  b.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) begin(e); });
  b.addEventListener('keyup', cancel);
})();

// ---------- Photo detail ----------
let recorder = null, recChunks = [];
function openDetail(p) {
  open = p;
  const d = fromKey(p.day);
  $('dtitle').textContent = `${WEEKDAYS[wd(d)]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
  $('dphoto').setAttribute('style', picSrc(p) ? `background-image:url(${picSrc(p)})` : `background-color:${p.col}`);
  $('dphoto').innerHTML = '';
  $('dcap').value = p.caption;
  $('ddate').value = p.day;
  updateRecButtons(); refreshSpeakIcons(); updateVoiceHint();
  $('detail').classList.add('on');
  setTimeout(() => $('dcap').focus(), 50);
}
function closeDetail() {
  if (!open) return;
  if (recorder) stopRecording();
  open.caption = $('dcap').value.trim();
  const nd = $('ddate').value;
  if (nd && nd !== open.day) { open.order = dayPhotos(nd).length; open.day = nd; }
  open = null; stopSpeaking();
  $('detail').classList.remove('on'); render();
}
function updateRecButtons() {
  const r = !!recorder;
  $('drec').className = 'btn ' + (r ? 'rec' : 'alt');
  $('drec').innerHTML = `${I.mic} ${r ? 'Stoppa inspelning' : (open && open.audio ? 'Spela in igen' : 'Spela in egen röst')}`;
  $('drecdel').style.display = open && open.audio && !r ? '' : 'none';
}
async function startRecording() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    recChunks = []; recorder = new MediaRecorder(stream);
    recorder.ondataavailable = e => recChunks.push(e.data);
    recorder.onstop = () => {
      stream.getTracks().forEach(t => t.stop());
      const p = recorder._photo; recorder = null;
      if (p) { if (p.audio) URL.revokeObjectURL(p.audio); p.audio = URL.createObjectURL(new Blob(recChunks, { type: recChunks[0]?.type || 'audio/webm' })); }
      updateRecButtons(); render();
    };
    recorder._photo = open; stopSpeaking(); recorder.start(); updateRecButtons();
  } catch (e) { toast('Mikrofonen är inte tillgänglig i den här webbläsaren.', null, 4000); }
}
function stopRecording() { if (recorder && recorder.state !== 'inactive') recorder.stop(); }
function updateVoiceHint() {
  $('dvoice').textContent = MinnesdagarVoice.ready ? 'Minnesdagars röst är redo. Skriv en text och tryck på Läs upp.'
    : location.protocol === 'file:' ? 'Öppna demon från webben för att höra egna texter med Minnesdagars röst.'
    : 'Första gången du läser upp en egen text hämtas Minnesdagars röst till webbläsaren (ca 75 MB). Sedan går det direkt.';
}

// ---------- Bin ----------
function renderBin() {
  const list = photos.filter(p => p.binned).sort((a, b) => b.binned - a.binned);
  $('bempty').disabled = !list.length;
  $('blist').innerHTML = list.length ? list.map(p => {
    const d = fromKey(p.day);
    return `<div class="binrow"><div class="t" style="${picStyle(p)}"></div>
      <div class="c">${esc(p.caption || 'Ingen bildtext')}<div class="hint">${WEEKDAYS[wd(d)]} ${d.getDate()} ${MONTHS[d.getMonth()]}</div></div>
      <button class="btn alt" data-restore="${p.id}">Återställ</button><button class="sq" data-purge="${p.id}" style="color:#b3261e">Radera</button></div>`;
  }).join('') + '<div class="hint" style="margin-top:8px">I appen raderas bilder i papperskorgen automatiskt efter 30 dagar.</div>'
    : '<div style="text-align:center;padding:30px;opacity:.7">Papperskorgen är tom</div>';
}
function toBin(p) { p.binned = Date.now(); if (speakingId === p.id) stopSpeaking(); }

// ---------- Settings ----------
async function updateVoiceState() {
  const ready = MinnesdagarVoice.ready, cached = ready || await MinnesdagarVoice.isCached();
  $('vstate').textContent = location.protocol === 'file:' ? 'Kräver att demon öppnas från webben' : ready ? 'Rösten är redo' : cached ? 'Rösten finns i webbläsaren' : 'Inte hämtad än';
  $('vget').style.display = ready || location.protocol === 'file:' ? 'none' : '';
  $('vget').textContent = cached ? 'Starta rösten' : 'Hämta rösten nu';
  if (open) updateVoiceHint();
}
function renderSettings() {
  $('speed').value = settings.speed; $('speedv').textContent = settings.speed.toFixed(2).replace('.', ',') + '×';
  $('pause').value = settings.pause; $('pausev').textContent = settings.pause + ' s';
  updateVoiceState();
}

// ---------- Events ----------
function move(id, dir) {
  const p = photos.find(x => x.id === id), list = dayPhotos(p.day), i = list.indexOf(p), j = i + dir;
  if (j < 0 || j >= list.length) return;
  list.splice(i, 1); list.splice(j, 0, p); list.forEach((x, n) => x.order = n); render();
}
document.addEventListener('click', e => {
  const b = e.target.closest('button,[data-open]'); if (!b) return;
  const ds = b.dataset, find = id => photos.find(p => p.id === +id);
  if (ds.say) { e.stopPropagation(); toggleSpeak(find(ds.say)); return; }
  if (ds.up) { e.stopPropagation(); move(+ds.up, -1); return; }
  if (ds.down) { e.stopPropagation(); move(+ds.down, 1); return; }
  if (ds.del) { e.stopPropagation(); toBin(find(ds.del)); render(); return; }
  if (ds.restore) { const p = find(ds.restore); p.binned = null; p.order = dayPhotos(p.day).length; renderBin(); render(); return; }
  if (ds.purge) { const p = find(ds.purge); photos = photos.filter(x => x !== p); renderBin(); return; }
  if (ds.open) { if (!editing) openDetail(find(ds.open)); return; }
  if (ds.day) {
    stopSpeaking(); selected = fromKey(ds.day); editing = false; render();
    if (phone()) $('screen').classList.add('dayopen');
    return;
  }
  switch (b.id) {
    case 'back': $('screen').classList.remove('dayopen'); stopSpeaking(); break;
    case 'today': selected = new Date(TODAY); month = new Date(TODAY.getFullYear(), TODAY.getMonth(), 1); render(); break;
    case 'pm': month = new Date(month.getFullYear(), month.getMonth() - 1, 1); renderMonth(); break;
    case 'nm': month = new Date(month.getFullYear(), month.getMonth() + 1, 1); renderMonth(); break;
    case 'open': case 'watch2': openView(); break;
    case 'editbtn': editing = !editing; renderPanel(); break;
    case 'binbtn': renderBin(); $('bin').classList.add('on'); break;
    case 'bclose': $('bin').classList.remove('on'); break;
    case 'bempty': if (confirm('Radera alla bilder i papperskorgen för alltid?')) { photos = photos.filter(p => !p.binned); renderBin(); } break;
    case 'setbtn': renderSettings(); $('settings').classList.add('on'); break;
    case 'sclose': $('settings').classList.remove('on'); stopSpeaking(); break;
    case 'vget': loadVoice().catch(() => toast('Rösten kunde inte startas i den här webbläsaren.', null, 4000)); break;
    case 'sample': speakText('Hej! Idag var vi på promenad i parken och såg ankor vid dammen.', -2); break;
    case 'reseed': if (confirm('Börja om med demobilderna? Egna ändringar försvinner.')) { stopSpeaking(); seed(); selected = new Date(TODAY); month = new Date(TODAY.getFullYear(), TODAY.getMonth(), 1); $('settings').classList.remove('on'); render(); } break;
    case 'prev': stopAuto(); viewStep(-1); renderView(); break;
    case 'next': stopAuto(); viewStep(1); renderView(); break;
    case 'vsay': viewSpeak(); break;
    case 'pp': if (autoplay) { stopAuto(); stopSpeaking(); } else if (viewList().length) { $('end').classList.remove('on'); autoplay = true; viewSpeak(); } renderView(); break;
    case 'again': $('end').classList.remove('on'); stopSpeaking(); viewIdx = 0; renderView(); break;
    case 'dclose': closeDetail(); break;
    case 'dsay': if (speakingId === open.id) stopSpeaking(); else { open.caption = $('dcap').value.trim(); speakPhoto(open); } break;
    case 'drec': recorder ? stopRecording() : startRecording(); break;
    case 'drecdel': if (open.audio) { URL.revokeObjectURL(open.audio); open.audio = null; } updateRecButtons(); break;
    case 'dbin': toBin(open); open.caption = $('dcap').value.trim(); open = null; $('detail').classList.remove('on'); render(); break;
  }
});
document.addEventListener('keydown', e => {
  const c = e.target.closest && e.target.closest('[data-open]');
  if (c && (e.key === 'Enter' || e.key === ' ') && e.target === c) { e.preventDefault(); c.click(); }
  if (e.key === 'Escape') { if (open) closeDetail(); $('bin').classList.remove('on'); $('settings').classList.remove('on'); }
});
$('dcap').addEventListener('input', () => { if (!MinnesdagarVoice.ready && location.protocol !== 'file:') loadVoice().catch(() => { }); });
$('speed').addEventListener('input', e => { settings.speed = +e.target.value; renderSettings(); });
$('pause').addEventListener('input', e => { settings.pause = +e.target.value; renderSettings(); });
$('addlbl').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('add').click(); } });
$('add').addEventListener('change', e => {
  const k = key(selected); let n = dayPhotos(k).length;
  for (const f of e.target.files) photos.push({ id: nextId++, day: k, order: n++, title: '', col: '#ccc', caption: '', img: URL.createObjectURL(f), audio: null, binned: null });
  e.target.value = ''; render();
});
matchMedia('(max-width:760px)').addEventListener('change', render);

seed(); render();
})();
