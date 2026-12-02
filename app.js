/* Hamada Autocue v2 — one codebase for the Mac app (WKWebView wrapper) and the iPad home-screen app (PWA).
   Native bridge (Mac only): window.webkit.messageHandlers.autocue  ⇄  window.autocueRemote / autocuePDF / autocueRemoteInfo */
(() => {
  const $ = id => document.getElementById(id);
  const native = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.autocue;
  const post = msg => native && native.postMessage(msg);
  const doc = $('doc'), text = $('text'), flip = $('flip');
  const SETTINGS = ['size','speed','lineH','width','imgSize','guidePos','font','align','fg','bg','mirrorH','mirrorV','cd','showTimer','nextAct','prevAct'];

  /* ================= storage ================= */
  const IDB = { db: null,
    open() { return new Promise((ok, no) => { const r = indexedDB.open('hamada-autocue', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(this.db = r.result); r.onerror = () => no(r.error); }); },
    async get(k) { const db = this.db || await this.open(); return new Promise((ok, no) => {
      const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); },
    async set(k, v) { const db = this.db || await this.open(); return new Promise((ok, no) => {
      const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = ok; t.onerror = () => no(t.error); }); },
  };
  async function loadState() {
    if (native && window.__AUTOCUE_SAVED__) return window.__AUTOCUE_SAVED__;
    if (!native) { try { const v = await IDB.get('state'); if (v) return v; } catch (e) {} }
    try { const v2 = JSON.parse(localStorage.getItem('hamada-autocue-v2') || 'null'); if (v2) return v2; } catch (e) {}
    try { // migrate v1 (plain text)
      const v1 = JSON.parse(localStorage.getItem('hamada-autocue-v1') || 'null');
      if (v1) { const s = { html: textToHTML(v1.script || ''), settings: {} };
        SETTINGS.forEach(k => { if (v1[k] != null) s.settings[k] = v1[k]; }); return s; }
    } catch (e) {}
    return null;
  }
  let saveTimer;
  function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 400); }
  async function saveNow() {
    const s = { html: doc.innerHTML, settings: {} };
    SETTINGS.forEach(k => { const el = $(k); s.settings[k] = el.type === 'checkbox' ? el.checked : el.value; });
    if (native) { post({ action: 'store', json: JSON.stringify(s) }); return; }
    try { await IDB.set('state', s); return; } catch (e) {}
    try { localStorage.setItem('hamada-autocue-v2', JSON.stringify(s)); }
    catch (e) { toast('المساحة ممتلئة — قلّل عدد الصور أو احفظ النص'); }
  }

  /* ================= helpers ================= */
  const esc = s => s.replace(/[&<>]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;' }[c]));
  function textToHTML(t) { return t.split(/\r?\n/).map(l => l.trim() ? `<div>${esc(l)}</div>` : '<div><br></div>').join(''); }
  const hasArabic = s => /[؀-ۿ]/.test(s);
  const fmt = sec => { sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); };
  let toastTimer;
  function toast(msg) { let t = document.querySelector('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => t.hidden = true, 2600); }
  function openURL(u) { native ? post({ action: 'open', url: u }) : window.open(u, '_blank'); }
  document.querySelectorAll('[data-url]').forEach(b => b.onclick = () => openURL(b.dataset.url));

  /* ================= settings UI ================= */
  function labels() {
    $('sizeV').textContent = $('size').value; $('speedV').textContent = $('speed').value;
    $('lineHV').textContent = ($('lineH').value / 100).toFixed(2); $('widthV').textContent = $('width').value + '%';
    $('imgSizeV').textContent = $('imgSize').value + '%'; $('guidePosV').textContent = $('guidePos').value + '%';
    const words = (doc.innerText.match(/\S+/g) || []).length, imgs = doc.querySelectorAll('img').length;
    $('docMeta').textContent = `${words} كلمة` + (imgs ? ` · ${imgs} صورة` : '') + (words ? ` · مدة القراءة ≈ ${fmt(words / 130 * 60)}` : '');
  }
  document.querySelectorAll('#settings input, #settings select, #remoteModal select').forEach(el =>
    el.addEventListener('input', () => { labels(); saveSoon(); }));

  /* ================= editor: selection, insert ================= */
  let savedRange = null;
  document.addEventListener('selectionchange', () => {
    const s = getSelection(); if (s.rangeCount && doc.contains(s.anchorNode)) savedRange = s.getRangeAt(0).cloneRange();
  });
  function restoreCaret() {
    doc.focus(); const s = getSelection(); s.removeAllRanges();
    if (savedRange && doc.contains(savedRange.startContainer)) s.addRange(savedRange);
    else { const r = document.createRange(); r.selectNodeContents(doc); r.collapse(false); s.addRange(r); }
  }
  function insertHTML(html) { restoreCaret(); document.execCommand('insertHTML', false, html); labels(); saveSoon(); }
  doc.addEventListener('input', () => { labels(); saveSoon(); });
  document.execCommand('styleWithCSS', false, true);

  // formatting
  document.querySelectorAll('[data-cmd]').forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));
  document.querySelectorAll('[data-cmd]').forEach(b => b.onclick = () => {
    restoreCaret(); const c = b.dataset.cmd;
    if (c === 'bold') document.execCommand('bold');
    if (c === 'hilite') document.execCommand('hiliteColor', false, 'rgba(139,124,255,.45)');
    if (c === 'marker') { const blk = closestBlock(); document.execCommand('formatBlock', false, blk && blk.tagName === 'H3' ? 'div' : 'h3'); }
    if (c === 'clear') { document.execCommand('removeFormat'); document.execCommand('formatBlock', false, 'div'); }
    labels(); saveSoon();
  });
  document.querySelectorAll('[data-color]').forEach(b => { b.addEventListener('mousedown', e => e.preventDefault());
    b.onclick = () => { restoreCaret(); document.execCommand('foreColor', false, b.dataset.color); saveSoon(); }; });
  function closestBlock() { let n = getSelection().anchorNode; while (n && n !== doc) { if (n.nodeType === 1 && /^(DIV|H3|P)$/.test(n.tagName)) return n; n = n.parentNode; } return null; }

  // images: shrink big photos so the script stays light
  function imageToDataURL(file) {
    return new Promise(ok => { const r = new FileReader(); r.onload = () => {
      const img = new Image(); img.onload = () => {
        const max = 1800, k = Math.min(1, max / Math.max(img.width, img.height));
        if (k === 1 && file.size < 1.5e6) return ok(r.result);
        const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        ok(c.toDataURL(file.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.88));
      }; img.src = r.result; }; r.readAsDataURL(file); });
  }
  async function insertImages(files) {
    for (const f of files) if (f.type.startsWith('image/')) insertHTML(`<img src="${await imageToDataURL(f)}"><div><br></div>`);
  }
  $('addImage').onclick = () => $('imgIn').click();
  $('imgIn').onchange = e => { insertImages([...e.target.files]); e.target.value = ''; };
  doc.addEventListener('paste', e => {
    const files = [...(e.clipboardData.files || [])].filter(f => f.type.startsWith('image/'));
    e.preventDefault();
    if (files.length) return insertImages(files);
    const t = e.clipboardData.getData('text/plain'); if (t) document.execCommand('insertText', false, t);
  });
  doc.addEventListener('drop', e => {
    const files = [...e.dataTransfer.files];
    if (files.some(f => f.type.startsWith('image/'))) { e.preventDefault(); insertImages(files); }
    else if (files.some(f => f.type === 'application/pdf')) { e.preventDefault(); toast('استخدم زر PDF في الشريط'); }
  });
  doc.addEventListener('click', e => { doc.querySelectorAll('img.sel').forEach(i => i.classList.remove('sel'));
    if (e.target.tagName === 'IMG') e.target.classList.add('sel'); });
  doc.addEventListener('keydown', e => { // delete a selected image
    const sel = doc.querySelector('img.sel'); if (sel && (e.key === 'Backspace' || e.key === 'Delete')) { e.preventDefault(); sel.remove(); saveSoon(); labels(); } });

  // PDF
  let pdfMode = 'pages';
  $('addPDF').onclick = () => $('pdfModal').hidden = false;
  $('pdfCancel').onclick = () => $('pdfModal').hidden = true;
  $('pdfPages').onclick = () => pickPDF('pages');
  $('pdfText').onclick = () => pickPDF('text');
  function pickPDF(mode) {
    $('pdfModal').hidden = true; pdfMode = mode;
    if (native) post({ action: 'pdf', mode });
    else if (window.pdfjsLib) $('pdfIn').click();
    else toast('إضافة PDF متاحة في تطبيق الماك — على الآيباد أضف الصفحات كصور');
  }
  $('pdfIn').onchange = async e => { // browser path (only if pdf.js is bundled later)
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    const pdf = await window.pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise; const out = { pages: [], text: '' };
    for (let i = 1; i <= pdf.numPages; i++) { const p = await pdf.getPage(i);
      if (pdfMode === 'text') out.text += (await p.getTextContent()).items.map(x => x.str).join(' ') + '\n\n';
      else { const vp = p.getViewport({ scale: 2 }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
        await p.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise; out.pages.push(c.toDataURL('image/jpeg', .85)); } }
    window.autocuePDF(pdfMode === 'text' ? { text: out.text } : { pages: out.pages });
  };
  window.autocuePDF = p => {
    if (p.error) return toast(p.error);
    if (p.text != null) insertHTML(textToHTML(p.text));
    if (p.pages) insertHTML(p.pages.map(src => `<img src="${src}">`).join('') + '<div><br></div>');
    toast(p.pages ? `تمت إضافة ${p.pages.length} صفحة` : 'تمت إضافة النص');
  };

  // text files
  $('openFile').onclick = () => $('fileIn').click();
  $('fileIn').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    const r = new FileReader(); r.onload = () => { doc.innerHTML = textToHTML(r.result); labels(); saveSoon(); }; r.readAsText(f, 'utf-8'); };
  $('saveFile').onclick = async () => {
    const txt = doc.innerText;
    if (native) return post({ action: 'save', text: txt });
    const file = new File([txt], 'autocue.txt', { type: 'text/plain' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = 'autocue.txt'; a.click();
  };

  /* ================= prompter ================= */
  let y = 0, playing = false, last = 0, speed = 12, size = 80, mirrorH = false, hudTimer, wakeLock = null, elapsed = 0;
  const inPrompter = () => !$('stage').hidden;
  const pxps = () => speed * 6 * (size / 80);

  function applyLook() {
    text.style.fontSize = size + 'px'; text.style.lineHeight = $('lineH').value / 100;
    text.style.width = $('width').value + '%'; text.style.textAlign = $('align').value;
    text.style.color = $('fg').value; text.style.fontFamily = $('font').value;
    text.querySelectorAll('img').forEach(i => i.style.width = $('imgSize').value + '%');
    const bg = $('bg').value; $('stage').style.background = bg;
    $('shadeTop').style.background = `linear-gradient(${bg} 0%, transparent 100%)`;
    $('shadeBot').style.background = `linear-gradient(transparent 0%, ${bg} 100%)`;
    flip.style.transform = `scale(${mirrorH ? -1 : 1},${$('mirrorV').checked ? -1 : 1})`;
    const gp = +$('guidePos').value;
    $('guide').style.top = gp + 'vh';
    $('shadeTop').style.top = 0; $('shadeTop').style.height = Math.max(0, gp - 8) + 'vh';
    $('shadeBot').style.bottom = 0; $('shadeBot').style.height = Math.max(0, 100 - gp - 45) + 'vh';
    $('hSpeed').textContent = speed; $('hSize').textContent = size;
    $('bMirror').classList.toggle('on', mirrorH);
    $('timer').hidden = !$('showTimer').checked;
  }
  function render() {
    const max = text.scrollHeight;
    if (y < 0) y = 0;
    if (y >= max) { y = max; if (playing) setPlaying(false); }
    text.style.transform = `translateY(${+$('guidePos').value / 100 * innerHeight - y}px)`;
    $('progress').style.width = Math.min(100, y / Math.max(1, max) * 100) + '%';
    $('timer').textContent = `${fmt(elapsed)}  ·  باقي ${fmt((max - y) / pxps())}`;
    pushState();
  }
  function loop(t) {
    if (playing) { const dt = last ? Math.min(.1, (t - last) / 1000) : 0; y += pxps() * dt; elapsed += dt; render(); }
    last = t; requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  async function keepAwake(on) {
    try {
      if (on && 'wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => wakeLock = null); }
      else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
    } catch (e) {}
    post({ action: 'awake', on });
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && inPrompter()) keepAwake(true); });

  function setPlaying(p) { playing = p; last = 0; $('bPlay').textContent = p ? '❚❚ إيقاف' : '▶ تشغيل'; showHud(); if (p) autoHide(); pushState(true); }
  function showHud() { $('hud').classList.remove('hide'); $('timer').classList.remove('hide'); clearTimeout(hudTimer); }
  function autoHide() { clearTimeout(hudTimer); if (playing) hudTimer = setTimeout(() => $('hud').classList.add('hide'), 2500); }
  const poke = () => { showHud(); autoHide(); };

  let counting = false;
  function countdown(n, done) {
    const c = $('countdown'); c.style.display = 'flex'; counting = true;
    const tick = () => { if (n === 0) { c.style.display = 'none'; counting = false; done(); return; } c.firstChild.textContent = n--; setTimeout(tick, 1000); };
    tick();
  }
  function togglePlay() {
    if (counting) return;
    if (playing) return setPlaying(false);
    if ($('cd').checked && y === 0) countdown(3, () => setPlaying(true)); else setPlaying(true);
  }
  function toggleFull() {
    if (native) return post({ action: 'fullscreen' });
    const d = document, el = d.documentElement;
    if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else { const req = el.requestFullscreen || el.webkitRequestFullscreen; if (req) req.call(el); }
  }

  function startPrompter() {
    if (!doc.innerText.trim() && !doc.querySelector('img')) { doc.focus(); toast('اكتب النص أولًا'); return; }
    saveNow();
    speed = +$('speed').value; size = +$('size').value; mirrorH = $('mirrorH').checked;
    text.innerHTML = doc.innerHTML; text.querySelectorAll('.sel').forEach(i => i.classList.remove('sel'));
    text.dir = hasArabic(doc.innerText) ? 'rtl' : 'ltr';
    y = 0; elapsed = 0;
    $('editor').hidden = true; $('stage').hidden = false; $('remoteModal').hidden = true;
    applyLook(); render(); setPlaying(false); keepAwake(true);
  }
  function backToEditor() {
    setPlaying(false); keepAwake(false);
    $('speed').value = speed; $('size').value = size; $('mirrorH').checked = mirrorH; labels(); saveSoon();
    const d = document; if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    $('stage').hidden = true; $('editor').hidden = false; pushState(true);
  }
  $('startBtn').onclick = startPrompter;

  function sectionJump(dir) {
    const secs = [...text.querySelectorAll('h3')].map(h => h.offsetTop - 10);
    if (dir > 0) { const n = secs.find(t => t > y + 5); if (n != null) y = n; else toast('لا يوجد قسم بعد ذلك'); }
    else { const p = secs.filter(t => t < y - 5).pop(); y = p != null ? p : 0; }
  }

  /* ================= actions (keys, buttons, remotes) ================= */
  const act = {
    play: togglePlay,
    faster: () => speed = Math.min(60, speed + 1),
    slower: () => speed = Math.max(1, speed - 1),
    bigger: () => size = Math.min(250, size + 5),
    smaller: () => size = Math.max(20, size - 5),
    mirror: () => mirrorH = !mirrorH,
    home: () => { y = 0; elapsed = 0; },
    back: () => y -= size * 1.45 * 3,
    fwd: () => y += size * 1.45 * 3,
    pgUp: () => y -= innerHeight * .6,
    pgDn: () => y += innerHeight * .6,
    nextSec: () => sectionJump(1),
    prevSec: () => sectionJump(-1),
  };
  function run(name) { if (!act[name]) return; act[name](); applyLook(); render(); poke(); }

  const btn = { bPlay:'play', bFast:'faster', bSlow:'slower', bBig:'bigger', bSmall:'smaller', bMirror:'mirror', bHome:'home', bPrevSec:'prevSec', bNextSec:'nextSec' };
  Object.entries(btn).forEach(([id, a]) => $(id).addEventListener('click', e => { e.stopPropagation(); run(a); }));
  $('bExit').addEventListener('click', e => { e.stopPropagation(); backToEditor(); });
  $('bFull').addEventListener('click', e => { e.stopPropagation(); toggleFull(); });

  // keyboard + Bluetooth clickers (PowerPoint clickers send PageUp/PageDown, B or ".", F5 / Shift+F5 / Esc)
  const keymap = { ' ':'play', 'Enter':'play', 'ArrowUp':'faster', 'ArrowDown':'slower', 'ArrowLeft':'back', 'ArrowRight':'fwd',
    '+':'bigger', '=':'bigger', '-':'smaller', '_':'smaller', 'm':'mirror', 'M':'mirror', 'ة':'mirror', 'Home':'home',
    ']':'nextSec', '[':'prevSec', 'b':'play', 'B':'play', 'لا':'play', '.':'play', 'F5':'play' };
  let lastEsc = 0;
  document.addEventListener('keydown', e => {
    if (!inPrompter()) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); startPrompter(); }
      if (e.key === 'Escape') { $('remoteModal').hidden = true; $('pdfModal').hidden = true; }
      return;
    }
    if (e.key === 'Escape') { // clickers fire Esc from their "slideshow" button: one press pauses, two quick presses exit
      e.preventDefault(); const now = Date.now();
      if (now - lastEsc < 700) backToEditor(); else { if (playing) setPlaying(false); toast('اضغط Esc مرة ثانية للخروج'); }
      lastEsc = now; return;
    }
    if (e.key === 'f' || e.key === 'F' || e.key === 'ب') { e.preventDefault(); toggleFull(); return; }
    let a = keymap[e.key];
    if (e.key === 'PageDown') a = $('nextAct').value;
    if (e.key === 'PageUp') a = $('prevAct').value;
    if (!a) return;
    e.preventDefault(); run(a);
  });

  // touch / mouse: drag scrolls, tap toggles play
  let drag = null; const stage = $('stage');
  stage.addEventListener('pointerdown', e => { if (e.target.closest('#hud')) return; drag = { y0: e.clientY, last: e.clientY, moved: false }; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', e => {
    if (!drag) { if (e.pointerType === 'mouse') poke(); return; }
    const dy = e.clientY - drag.last; drag.last = e.clientY;
    if (Math.abs(e.clientY - drag.y0) > 8) drag.moved = true;
    if (drag.moved) { y -= dy * ($('mirrorV').checked ? -1 : 1); render(); }
  });
  stage.addEventListener('pointerup', () => { if (!drag) return; if (!drag.moved) togglePlay(); drag = null; });
  stage.addEventListener('pointercancel', () => drag = null);
  stage.addEventListener('wheel', e => { y += e.deltaY; render(); poke(); }, { passive: true });
  addEventListener('resize', () => { if (inPrompter()) { applyLook(); render(); } });

  /* ================= Wi-Fi remote (Mac app) ================= */
  let lastPush = 0, remoteSeen = 0;
  function pushState(force) {
    if (!native) return; const now = Date.now(); if (!force && now - lastPush < 300) return; lastPush = now;
    const max = Math.max(1, text.scrollHeight);
    post({ action: 'state', state: { prompter: inPrompter(), playing, speed, size, mirror: mirrorH,
      progress: Math.round(y / max * 100), remaining: fmt((max - y) / pxps()), elapsed: fmt(elapsed) } });
  }
  window.autocueRemote = cmd => {
    remoteSeen = Date.now(); $('remoteDot').hidden = false;
    if (!inPrompter()) { if (cmd === 'play' || cmd === 'start') startPrompter(); return; }
    if (cmd === 'exit') return backToEditor();
    run(cmd);
  };
  setInterval(() => { if (Date.now() - remoteSeen > 15000) $('remoteDot').hidden = true; }, 3000);
  window.autocueRemoteInfo = info => {
    $('wifiOn').hidden = !info.url; $('wifiOff').hidden = !!info.url;
    if (info.url) { $('remoteUrl').textContent = info.url; $('remotePin').textContent = info.pin; $('qr').src = info.qr; }
    if (info.error) { $('wifiOff').hidden = false; $('wifiOff').textContent = info.error; }
  };
  $('remoteBtn').onclick = () => {
    $('remoteModal').hidden = false;
    if (native) post({ action: 'remoteInfo' }); else { $('wifiOn').hidden = true; $('wifiOff').hidden = false; }
  };
  $('remoteClose').onclick = () => $('remoteModal').hidden = true;

  /* ================= boot ================= */
  if (matchMedia('(max-width:700px)').matches) $('settings').open = false;   // phones: give the screen to the text
  loadState().then(s => {
    if (s) {
      if (s.html) doc.innerHTML = s.html;
      Object.entries(s.settings || {}).forEach(([k, v]) => { const el = $(k); if (!el) return; el.type === 'checkbox' ? el.checked = v : el.value = v; });
    }
    labels();
  });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
})();
