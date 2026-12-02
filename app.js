/* Hamada Autocue v2 — one codebase for the Mac app (WKWebView wrapper) and the iPad home-screen app (PWA).
   Native bridge (Mac only): window.webkit.messageHandlers.autocue  ⇄  window.autocueRemote / autocuePDF / autocueRemoteInfo */
(() => {
  const $ = id => document.getElementById(id);
  const native = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.autocue;
  const post = msg => native && native.postMessage(msg);
  const doc = $('doc'), text = $('text'), flip = $('flip');

  /* ================= language (Arabic / English) =================
     The page is written in Arabic; EN maps each Arabic UI string to English. The script itself is never translated. */
  const EN = {
    'أوتوكيو للتصوير والبث':'Teleprompter for shoots & broadcast', '📶 الريموت':'📶 Remote', 'الريموت':'Remote', 'ابدأ القراءة ▶':'Start reading ▶',
    '📄 فتح ملف':'📄 Open file', 'فتح ملف نص أو Word':'Open a text or Word file',
    'احفظ الملف بصيغة Word (.docx) أو نص (.txt) ثم افتحه':'Save the file as Word (.docx) or text (.txt), then open it',
    'تم فتح الملف':'File opened', 'تعذّر قراءة الملف':'Could not read the file', '💾 حفظ نص':'💾 Save text', 'حفظ النص كملف':'Save the text as a file',
    '🖼 صورة':'🖼 Image', 'إضافة صورة (أو الصق صورة مباشرة)':'Add an image (or paste one)', 'إضافة ملف PDF':'Add a PDF file',
    'عريض':'Bold', 'أبيض':'White', 'أصفر':'Yellow', 'أحمر':'Red', 'سماوي':'Cyan', 'أخضر':'Green',
    '🖍 تظليل':'🖍 Highlight', 'تظليل الكلمة المهمة':'Highlight important words', '◆ قسم':'◆ Section', 'اجعل السطر علامة قسم':'Make this line a section marker',
    '⌫ مسح التنسيق':'⌫ Clear formatting', 'مسح التنسيق':'Clear formatting',
    'الصق نص الأوتوكيو هنا… ويمكنك إضافة صور أو PDF من الشريط بالأعلى':'Paste your script here… You can also add images or a PDF from the bar above',
    'الإعدادات':'Settings', 'حجم الخط':'Font size', 'السرعة':'Speed', 'المسافة بين السطور':'Line spacing', 'عرض النص':'Text width', '➕ جديد':'➕ New', '🗂 الأخيرة':'🗂 Recent', 'نص جديد (القديم يفضل في الأخيرة)':'New script (the current one stays in Recent)', 'النصوص والملفات الأخيرة':'Recent scripts and files', '🗂 النصوص الأخيرة':'🗂 Recent scripts', 'كل نص أو ملف بتفتحه بيتحفظ هنا لوحده. افتح أي واحد تكمل عليه، أو امسح اللي مش محتاجه.':'Every script or file you open is kept here. Open one to carry on, or remove what you no longer need.', '➕ نص جديد':'➕ New script', 'فتح':'Open', 'مسح':'Remove', 'متأكد؟':'Sure?', 'مفتوح الآن':'Open now', 'بدون اسم':'Untitled', 'اتمسح من الأخيرة':'Removed from Recent', 'نص جديد':'New script', 'العرض':'Width', 'تضييق':'Narrower', 'توسيع':'Wider',
    'حجم الصور':'Image size', 'خط القراءة':'Reading line', 'نوع الخط':'Font', 'SF Arabic (النظام)':'SF Arabic (system)',
    'المحاذاة':'Alignment', 'وسط':'Center', 'يمين':'Right', 'يسار':'Left', 'ضبط':'Justify', 'لون الخط':'Text color', 'الخلفية':'Background',
    'عكس أفقي (مراية)':'Mirror horizontally', 'عكس رأسي':'Flip vertically', 'عدّ تنازلي 3':'3-second countdown', 'إظهار الوقت':'Show timer',
    'ملء الشاشة تلقائيًا عند القراءة':'Full screen when reading',
    'رجوع للنص':'Back to the script', '▶ تشغيل':'▶ Play', '❚❚ إيقاف':'❚❚ Pause', 'البداية':'Beginning', 'القسم السابق':'Previous section',
    'القسم التالي':'Next section', 'الخط':'Font', '⇋ مراية':'⇋ Mirror', 'ملء الشاشة':'Full screen', '📶 ريموت متصل':'📶 Remote connected',
    'مسافة/Enter تشغيل · ↑↓ السرعة · ←→ رجوع/تقديم · ] [ الأقسام · +/− الخط · W/w العرض · M مراية · F ملء الشاشة · Esc مرتين للخروج':
      'Space/Enter play · ↑↓ speed · ←→ back/forward · [ ] sections · +/− font · W/w width · M mirror · F full screen · Esc twice to exit',
    'ريموت الموبايل (واي فاي)':'Phone remote (Wi‑Fi)',
    'الموبايل لازم يكون على نفس شبكة الواي فاي. امسح الكود بكاميرا الموبايل:':'Your phone must be on the same Wi‑Fi. Scan the code with the phone camera:',
    'الرمز السري (مكتوب داخل الرابط تلقائيًا)':'PIN (already included in the link)',
    'ريموت الواي فاي متاح في تطبيق الماك والآيباد فقط. في هذه النسخة استخدم ريموت البلوتوث.':'The Wi‑Fi remote is in the Mac and iPad apps only. Here, use a Bluetooth remote.',
    'ريموت البلوتوث / كليكر الباوربوينت':'Bluetooth remote / PowerPoint clicker',
    'وصّل الكليكر أو البدّال من إعدادات البلوتوث في الجهاز، ثم اختر وظيفة الأزرار:':'Pair the clicker or pedal in the device’s Bluetooth settings, then choose what the buttons do:',
    'زر «التالي»':'“Next” button', 'زر «السابق»':'“Previous” button', 'تشغيل / إيقاف':'Play / pause', 'تقديم شاشة':'Forward one screen',
    'زيادة السرعة':'Faster', 'رجوع شاشة':'Back one screen', 'تقليل السرعة':'Slower',
    'زر الشاشة السوداء (B) وزر بدء العرض (F5) في الكليكر = تشغيل / إيقاف. البدّالات وريموت الكاميرا (Enter / مسافة / الأسهم) مدعومة أيضًا.':
      'The clicker’s black-screen (B) and slideshow (F5) buttons = play / pause. Pedals and camera remotes (Enter / Space / arrows) work too.',
    'تم':'Done', '📑 إضافة PDF':'📑 Add PDF', 'كيف تريد إضافة ملف الـ PDF؟':'How do you want to add the PDF?',
    'صفحات كصور (كما هي)':'Pages as images (as they are)', 'استخراج النص فقط':'Extract text only', 'إلغاء':'Cancel',
    'ملاحظة: استخراج النص العربي من بعض ملفات الـ PDF قد يخرج بترتيب حروف غير صحيح؛ وقتها استخدم «صفحات كصور».':
      'Note: Arabic text extracted from some PDFs may come out in the wrong letter order; if so, use “Pages as images”.',
    // messages
    'المساحة ممتلئة — قلّل عدد الصور أو احفظ النص':'Storage is full — use fewer images or save the text',
    'جاري فتح ملف الـ PDF…':'Opening the PDF…',
    'الملف ده مفيهوش نص — استخدم «صفحات كصور»':'This PDF has no text — use “Pages as images”',
    'تمت إضافة أول 200 صفحة فقط':'Only the first 200 pages were added',
    'تمت إضافة النص':'Text added', 'اكتب النص أولًا':'Write the script first', 'لا يوجد قسم بعد ذلك':'No more sections',
    'اضغط Esc مرة ثانية للخروج':'Press Esc again to exit', 'تعذّر فتح ملف الـ PDF':'Could not open the PDF',
    'لا توجد شبكة واي فاي متصلة على الماك — وصّل الماك بالواي فاي ثم افتح النافذة مرة ثانية.':'The Mac is not on Wi‑Fi — connect it, then open this window again.',
    'الآيباد غير متصل بشبكة واي فاي — اتصل بالواي فاي ثم افتح النافذة مرة ثانية.':'The iPad is not on Wi‑Fi — connect it, then open this window again.',
  };
  let lang = (() => { try { return localStorage.getItem('hamada-autocue-lang') || 'ar'; } catch (e) { return 'ar'; } })();
  const t = s => lang === 'en' ? (EN[s] || s) : s;
  const ATTRS = ['title', 'placeholder', 'data-placeholder', 'alt'];
  function translateTree(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n =>
      n.parentElement && n.parentElement.closest('#doc, #text, #countdown, #timer, style, script') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    for (let n; (n = walker.nextNode());) {
      if (n.__ar == null) n.__ar = n.nodeValue;
      const key = n.__ar.trim(); if (!key) continue;
      n.nodeValue = lang === 'en' && EN[key] ? n.__ar.replace(key, EN[key]) : n.__ar;
    }
    root.querySelectorAll('*').forEach(el => ATTRS.forEach(a => {
      if (!el.hasAttribute(a) || (el !== doc && el.closest('#doc'))) return;
      const store = 'ar' + a.replace(/-/g, '');
      if (el.dataset[store] == null) el.dataset[store] = el.getAttribute(a);
      const ar = el.dataset[store]; el.setAttribute(a, lang === 'en' && EN[ar] ? EN[ar] : ar);
    }));
  }
  function applyLang() {
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    translateTree(document.body);
    $('langLabel').textContent = lang === 'ar' ? 'EN' : 'ع';
  }
  $('langBtn').onclick = () => {
    lang = lang === 'ar' ? 'en' : 'ar';
    try { localStorage.setItem('hamada-autocue-lang', lang); } catch (e) {}
    applyLang(); labels();
  };
  const SETTINGS = ['size','speed','lineH','width','imgSize','guidePos','font','align','fg','bg','mirrorH','mirrorV','cd','showTimer','autoFull','nextAct','prevAct'];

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
  let lastHTML = null;
  async function saveNow() {
    const ce = curEntry(); if (ce && doc.innerHTML !== lastHTML) { if (lastHTML !== null) ce.updated = Date.now(); lastHTML = doc.innerHTML; }
    const s = { html: doc.innerHTML, settings: {}, curId, scripts: scripts.map(e => e.id === curId ? { ...e, html: null } : e) };
    SETTINGS.forEach(k => { const el = $(k); s.settings[k] = el.type === 'checkbox' ? el.checked : el.value; });
    if (native) { post({ action: 'store', json: JSON.stringify(s) }); return; }
    try { await IDB.set('state', s); return; } catch (e) {}
    try { localStorage.setItem('hamada-autocue-v2', JSON.stringify(s)); }
    catch (e) { toast(t('المساحة ممتلئة — قلّل عدد الصور أو احفظ النص')); }
  }

  /* ================= recent scripts =================
     scripts = every script kept on this device (newest first). The open one lives in #doc; its stored html is null. */
  let scripts = [], curId = null;
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const curEntry = () => scripts.find(e => e.id === curId);
  function plainText(html) { // text of a stored script, one line per paragraph (it is not on screen, so innerText cannot be used)
    const d = document.createElement('div'); d.innerHTML = (html || '').replace(/<(br|\/?div|\/?p|\/?h\d|\/?li)\b[^>]*>/gi, '\n$&'); return d.textContent; }
  function firstLine(html) { const l = plainText(html).split('\n').map(x => x.trim()).find(Boolean); return l ? l.slice(0, 48) : ''; }
  function ensureCurrent() { if (!curEntry()) { curId = uid(); scripts.unshift({ id: curId, name: '', html: null, updated: Date.now() }); } }
  function stashCurrent() { // keep the open script in the list (an empty, never-named one is just dropped)
    const e = curEntry(); if (!e) return;
    if (!doc.innerText.trim() && !doc.querySelector('img') && !e.name) scripts = scripts.filter(x => x !== e);
    else e.html = doc.innerHTML;
  }
  function openScript(html, name) { // a new file or a new empty script becomes the open one
    stashCurrent(); curId = uid(); scripts.unshift({ id: curId, name: name || '', html: null, updated: Date.now() });
    doc.innerHTML = html || ''; labels(); saveNow();
  }
  function switchScript(id) {
    if (id === curId) return; stashCurrent();
    const e = scripts.find(x => x.id === id); if (!e) return;
    curId = id; e.updated = Date.now(); doc.innerHTML = e.html || ''; e.html = null;
    scripts = [e, ...scripts.filter(x => x !== e)]; labels(); saveNow();
  }
  function removeScript(id) {
    if (id === curId) { // removing the open one: show the next one, or a new empty script
      const next = scripts.find(x => x.id !== id); scripts = scripts.filter(x => x.id !== id); curId = null;
      if (next) { curId = next.id; doc.innerHTML = next.html || ''; next.html = null; } else { doc.innerHTML = ''; ensureCurrent(); }
    } else scripts = scripts.filter(x => x.id !== id);
    ensureCurrent(); labels(); saveNow(); toast(t('اتمسح من الأخيرة'));
  }
  function showRecent() {
    const list = $('recentList'); list.innerHTML = '';
    const dateFmt = ts => new Date(ts).toLocaleString(lang === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    scripts.forEach(e => {
      const html = e.id === curId ? doc.innerHTML : e.html;
      const words = (plainText(html).match(/\S+/g) || []).length, imgs = ((html || '').match(/<img\b/gi) || []).length;
      const row = document.createElement('div'); row.className = 'rec' + (e.id === curId ? ' cur' : '');
      const nm = document.createElement('div'); nm.className = 'nm';
      const b = document.createElement('b'); b.textContent = e.name || firstLine(html) || t('بدون اسم');
      const sm = document.createElement('small');
      sm.textContent = (e.id === curId ? t('مفتوح الآن') + ' · ' : '') + dateFmt(e.updated) + ' · ' + (lang === 'en' ? `${words} words` : `${words} كلمة`) + (imgs ? (lang === 'en' ? ` · ${imgs} images` : ` · ${imgs} صورة`) : '');
      nm.append(b, sm); row.append(nm);
      if (e.id !== curId) { const o = document.createElement('button'); o.className = 'primary'; o.textContent = t('فتح');
        o.onclick = () => { switchScript(e.id); $('recentModal').hidden = true; }; row.append(o); }
      const del = document.createElement('button'); del.className = 'del'; del.textContent = t('مسح');
      del.onclick = () => { // two taps: the first one asks
        if (!del.classList.contains('sure')) { del.classList.add('sure'); del.textContent = t('متأكد؟'); setTimeout(() => { del.classList.remove('sure'); del.textContent = t('مسح'); }, 3000); return; }
        removeScript(e.id); showRecent(); };
      row.append(del); list.append(row);
    });
  }
  $('recentBtn').onclick = () => { ensureCurrent(); showRecent(); $('recentModal').hidden = false; };
  $('recentClose').onclick = () => $('recentModal').hidden = true;
  $('newScript').onclick = () => { openScript('', ''); doc.focus(); toast(t('نص جديد')); };
  $('recentNew').onclick = () => { openScript('', ''); $('recentModal').hidden = true; doc.focus(); };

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
    $('docMeta').textContent = lang === 'en'
      ? `${words} words` + (imgs ? ` · ${imgs} images` : '') + (words ? ` · reading time ≈ ${fmt(words / 130 * 60)}` : '')
      : `${words} كلمة` + (imgs ? ` · ${imgs} صورة` : '') + (words ? ` · مدة القراءة ≈ ${fmt(words / 130 * 60)}` : '');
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
    else if (files.some(f => f.type === 'application/pdf' || /\.pdf$/i.test(f.name))) { e.preventDefault();
      pendingPDF = files.find(f => f.type === 'application/pdf' || /\.pdf$/i.test(f.name)); $('pdfModal').hidden = false; }
  });
  doc.addEventListener('click', e => { doc.querySelectorAll('img.sel').forEach(i => i.classList.remove('sel'));
    if (e.target.tagName === 'IMG') e.target.classList.add('sel'); });
  doc.addEventListener('keydown', e => { // delete a selected image
    const sel = doc.querySelector('img.sel'); if (sel && (e.key === 'Backspace' || e.key === 'Delete')) { e.preventDefault(); sel.remove(); saveSoon(); labels(); } });

  // PDF — the Mac/iPad apps read it natively (PDFKit); browsers, phones and dropped files use pdf.js (Web/lib, loaded on first use)
  let pdfMode = 'pages', pendingPDF = null, pdfjsReady = null;
  $('addPDF').onclick = () => { pendingPDF = null; $('pdfModal').hidden = false; };
  $('pdfCancel').onclick = () => { pendingPDF = null; $('pdfModal').hidden = true; };
  $('pdfPages').onclick = () => pickPDF('pages');
  $('pdfText').onclick = () => pickPDF('text');
  function pickPDF(mode) {
    $('pdfModal').hidden = true; pdfMode = mode;
    if (pendingPDF) { const f = pendingPDF; pendingPDF = null; return importPDF(f); }
    if (native) post({ action: 'pdf', mode });
    else $('pdfIn').click(); // must run inside the tap, or iPhone/iPad Safari will not open the Files picker
  }
  $('pdfIn').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) importPDF(f); };
  function loadPdfJs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    return pdfjsReady || (pdfjsReady = new Promise((ok, bad) => {
      const inl = window.__PDFJS_INLINE__; // the single-file build carries the library inside the page
      const url = n => inl ? URL.createObjectURL(new Blob([inl[n]], { type: 'text/javascript' })) : 'lib/' + (n === 'main' ? 'pdf.min.js' : 'pdf.worker.min.js');
      const sc = document.createElement('script'); sc.src = url('main');
      sc.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = url('worker'); ok(window.pdfjsLib); };
      sc.onerror = () => { pdfjsReady = null; bad(new Error('pdf.js did not load')); };
      document.head.appendChild(sc);
    }));
  }
  /* Page text in reading order. pdf.js flips Arabic ligature glyphs (لا، لأ، الله) inside words, and keeps
     the left-to-right item order on lines that mix Arabic with numbers. Rebuild both from the glyphs and item positions. */
  async function pdfPageText(lib, p) {
    const [tc, ol] = await Promise.all([p.getTextContent(), p.getOperatorList()]);
    const RTL = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/, fix = new Map();
    const core = w => w.normalize('NFKC').replace(/^[^\u0600-\u06FF]+|[^\u0600-\u06FF]+$/g, ''); // word without brackets/punctuation
    ol.fnArray.forEach((fn, i) => {
      if (fn !== lib.OPS.showText) return;
      let word = []; // glyph texts of one word, left to right as drawn
      const flush = () => {
        if (word.some(u => u.length > 1 && RTL.test(u))) {
          const bad = core([...word.join('')].reverse().join('')), good = core(word.slice().reverse().join(''));
          if (bad && bad !== good) fix.set(bad, good);
        }
        word = [];
      };
      for (const g of ol.argsArray[i][0]) {
        if (!g || typeof g !== 'object' || typeof g.unicode !== 'string') continue;
        if (g.isSpace || !g.unicode.trim()) flush(); else word.push(g.unicode);
      }
      flush();
    });
    const fixWord = w => { if (!w.trim()) return w;
      w = w.replace(/^([\u064B-\u065F\u0670]+)([\u0600-\u06FF]+)$/, '$2$1'); // a mark (ً) that slipped to the word start
      const m = fix.size && w.match(/^([^\u0600-\u06FF]*)([\s\S]*?)([^\u0600-\u06FF]*)$/);
      return m && fix.has(m[2]) ? m[1] + fix.get(m[2]) + m[3] : w; };
    const lines = []; let cur = null;
    for (const it of tc.items) {
      const x = it.transform[4], y = it.transform[5], h = it.height || Math.abs(it.transform[3]) || 10;
      if (!cur || Math.abs(y - cur.y) > h * 0.5) lines.push(cur = { y, items: [] });
      const str = it.str.replace(/\u0000/g, ''); // a glyph the PDF gives no letter for (often a dash): leave a gap, not a guess
      if (str) cur.items.push({ x, w: it.width || 0, h, s: str.split(/(\s+)/).map(fixWord).join('') });
    }
    return lines.map(l => {
      const txt = l.items.map(i => i.s).join(''), ar = (txt.match(/[\u0600-\u06FF]/g) || []).length, la = (txt.match(/[A-Za-z]/g) || []).length;
      const rtl = ar > la; l.items.sort((a, b) => rtl ? b.x - a.x : a.x - b.x);
      // a mark drawn on its own (like ً): join it to the word it sits on
      l.items = l.items.filter(m => { if (!/^[\u064B-\u065F\u0670]+$/.test(m.s)) return true;
        const host = l.items.find(i => i !== m && !/^[\u064B-\u065F\u0670]+$/.test(i.s) && m.x >= i.x - 2 && m.x <= i.x + i.w + 2);
        if (host) host.s = host.s.replace(/(\S)(\s*)$/, '$1' + m.s + '$2'); return !host; });
      return l.items.reduce((t, i, k) => { // separate table cells that touch nothing but a gap
        const prev = l.items[k - 1], gap = !prev ? 0 : rtl ? prev.x - (i.x + i.w) : i.x - (prev.x + prev.w);
        return t + (prev && gap > i.h * 0.25 && !/\s$/.test(t) && !/^\s/.test(i.s) ? ' ' : '') + i.s; }, '')
        .replace(/[ \t]+/g, ' ').trim();
    }).filter(Boolean).join('\n');
  }
  async function importPDF(f) {
    toast(t('جاري فتح ملف الـ PDF…'));
    try {
      const lib = await loadPdfJs();
      const pdf = await lib.getDocument({ data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false }).promise;
      const n = Math.min(pdf.numPages, 200), out = { pages: [], text: '' };
      for (let i = 1; i <= n; i++) {
        const p = await pdf.getPage(i);
        if (pdfMode === 'text') {
          out.text += await pdfPageText(lib, p) + '\n\n';
        } else { // same size as the apps: 1500 px wide JPEG
          const vp = p.getViewport({ scale: 1500 / p.getViewport({ scale: 1 }).width });
          const c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
          const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
          await p.render({ canvasContext: ctx, viewport: vp }).promise;
          out.pages.push(c.toDataURL('image/jpeg', .85)); c.width = c.height = 0; // free phone memory
        }
        p.cleanup();
        if (n > 2) toast(lang === 'en' ? `Reading page ${i} of ${n}…` : `جاري قراءة صفحة ${i} من ${n}…`);
      }
      const total = pdf.numPages; await pdf.destroy();
      if (pdfMode === 'text' && !out.text.trim()) return toast(t('الملف ده مفيهوش نص — استخدم «صفحات كصور»'));
      window.autocuePDF(pdfMode === 'text' ? { text: out.text.replace(/\n{3,}/g, '\n\n').trim() } : { pages: out.pages });
      if (total > 200) setTimeout(() => toast(t('تمت إضافة أول 200 صفحة فقط')), 2700);
    } catch (err) { console.warn(err); toast(t('تعذّر فتح ملف الـ PDF')); }
  }
  window.autocuePDF = p => {
    if (p.error) return toast(t(p.error));
    if (p.text != null) insertHTML(textToHTML(p.text));
    if (p.pages) insertHTML(p.pages.map(src => `<img src="${src}">`).join('') + '<div><br></div>');
    toast(p.pages ? (lang === 'en' ? `${p.pages.length} pages added` : `تمت إضافة ${p.pages.length} ${p.pages.length >= 3 && p.pages.length <= 10 ? 'صفحات' : 'صفحة'}`) : t('تمت إضافة النص'));
  };

  // text and Word files
  $('openFile').onclick = () => $('fileIn').click();
  $('fileIn').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      if (/\.(doc|pages|rtf)$/i.test(f.name)) return toast(t('احفظ الملف بصيغة Word (.docx) أو نص (.txt) ثم افتحه'));
      const html = /\.docx$/i.test(f.name) ? await docxToHTML(await f.arrayBuffer()) : textToHTML(await f.text());
      openScript(html, f.name.replace(/\.[^.]+$/, '')); toast(t('تم فتح الملف'));
    } catch (err) { toast(t('تعذّر قراءة الملف')); }
  };

  /* Word .docx reader — no library: a .docx is a zip; read word/document.xml and keep paragraphs, bold,
     list bullets, section headings and pictures. */
  async function unzipEntry(buf, wanted, binary) {
    const v = new DataView(buf), u8 = new Uint8Array(buf);
    let eocd = -1; for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 66000); i--) if (v.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('not a zip');
    let p = v.getUint32(eocd + 16, true); const n = v.getUint16(eocd + 10, true);
    for (let k = 0; k < n; k++) {
      if (v.getUint32(p, true) !== 0x02014b50) break;
      const method = v.getUint16(p + 10, true), csize = v.getUint32(p + 20, true);
      const nlen = v.getUint16(p + 28, true), xlen = v.getUint16(p + 30, true), clen = v.getUint16(p + 32, true), loc = v.getUint32(p + 42, true);
      const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nlen));
      if (name === wanted) {
        const start = loc + 30 + v.getUint16(loc + 26, true) + v.getUint16(loc + 28, true), data = u8.subarray(start, start + csize);
        const res = method === 0 ? new Response(data) : new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')));
        return binary ? await res.blob() : await res.text();
      }
      p += 46 + nlen + xlen + clen;
    }
    throw new Error('missing ' + wanted);
  }
  async function docxToHTML(buf) {
    const xml = new DOMParser().parseFromString(await unzipEntry(buf, 'word/document.xml'), 'application/xml');
    const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
    const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    const val = el => el && (el.getAttributeNS(W, 'val') || el.getAttribute('w:val') || '');
    // picture id → file inside the zip
    const rels = {};
    try {
      const rx = new DOMParser().parseFromString(await unzipEntry(buf, 'word/_rels/document.xml.rels'), 'application/xml');
      for (const r of rx.getElementsByTagName('Relationship')) rels[r.getAttribute('Id')] = 'word/' + r.getAttribute('Target').replace(/^\/?word\//, '').replace(/^\//, '');
    } catch (e) {}
    const picture = async id => {
      if (!rels[id]) return '';
      try { const blob = await unzipEntry(buf, rels[id], true); const ext = rels[id].split('.').pop().toLowerCase();
        if (!/^(png|jpe?g|gif|webp|bmp)$/.test(ext)) return '';
        return `<img src="${await imageToDataURL(new File([blob], 'p.' + ext, { type: 'image/' + (ext === 'jpg' ? 'jpeg' : ext) }))}">`;
      } catch (e) { return ''; }
    };
    const out = [];
    for (const para of xml.getElementsByTagNameNS(W, 'p')) {
      let up = para.parentNode, nested = false;   // text boxes inside a paragraph are read with that paragraph
      while (up && up.nodeType === 1) { if (up.localName === 'p' && up.namespaceURI === W) { nested = true; break; } up = up.parentNode; }
      if (nested) continue;
      const isHeading = /heading|title|عنوان/i.test(val(para.getElementsByTagNameNS(W, 'pStyle')[0]));
      const isList = para.getElementsByTagNameNS(W, 'numPr').length > 0;
      let html = '', pics = '';
      for (const run of para.getElementsByTagNameNS(W, 'r')) {
        for (const blip of run.getElementsByTagNameNS('http://schemas.openxmlformats.org/drawingml/2006/main', 'blip'))
          pics += await picture(blip.getAttributeNS(R, 'embed') || blip.getAttribute('r:embed'));
        let txt = '';
        for (const node of run.childNodes) {
          if (node.localName === 't') txt += node.textContent;
          else if (node.localName === 'tab') txt += '\t';
          else if (node.localName === 'br') txt += '\n';
        }
        if (!txt) continue;
        const b = run.getElementsByTagNameNS(W, 'b')[0], bold = b && !/^(0|false)$/.test(val(b));
        html += bold ? `<b>${esc(txt)}</b>` : esc(txt);
      }
      if (html && isList) html = '• ' + html;
      if (html) out.push(isHeading ? `<h3>${html}</h3>` : `<div>${html}</div>`);
      if (pics) out.push(pics);
      if (!html && !pics) out.push('<div><br></div>');
    }
    return out.join('');
  }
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
    $('hSpeed').textContent = speed; $('hSize').textContent = size; $('hWidth').textContent = $('width').value + '%';
    $('bMirror').classList.toggle('on', mirrorH);
    $('timer').hidden = !$('showTimer').checked;
  }
  let lastMax = 1;
  // which line/picture is on the reading line, so a reflow (rotation, width, font size) can return to it exactly
  function anchorAt() {
    const kids = text.children; let lo = 0, hi = kids.length - 1, el = null;
    while (lo <= hi) { const m = (lo + hi) >> 1, k = kids[m]; if (k.offsetTop <= y) { el = k; lo = m + 1; } else hi = m - 1; }
    return el && el.offsetHeight ? { el, f: (y - el.offsetTop) / el.offsetHeight, r: y / lastMax } : { r: y / lastMax };
  }
  const restoreAnchor = a => { y = a.el && a.el.isConnected ? a.el.offsetTop + a.f * a.el.offsetHeight : a.r * text.scrollHeight; };
  let anchor = { r: 0 };
  function render() {
    const max = text.scrollHeight; lastMax = Math.max(1, max);
    if (y < 0) y = 0;
    if (y >= max) { y = max; if (playing) setPlaying(false); }
    text.style.transform = `translateY(${+$('guidePos').value / 100 * innerHeight - y}px)`;
    $('progress').style.width = Math.min(100, y / Math.max(1, max) * 100) + '%';
    anchor = anchorAt();
    $('timer').textContent = `${fmt(elapsed)}  ·  ${lang === 'en' ? 'left' : 'باقي'} ${fmt((max - y) / pxps())}`;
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

  function setPlaying(p) { playing = p; last = 0; $('bPlay').textContent = t(p ? '❚❚ إيقاف' : '▶ تشغيل'); showHud(); if (p) autoHide(); pushState(true); }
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
  // Full screen: entered automatically when reading starts (needs the click/key that started it),
  // left automatically when going back to the editor, so the browser returns to normal.
  const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  function setFull(on) {
    if (native) return post({ action: 'fullscreen', on });
    const d = document, el = d.documentElement;
    try {
      if (on && !isFull()) { const req = el.requestFullscreen || el.webkitRequestFullscreen; const p = req && req.call(el); if (p && p.catch) p.catch(() => {}); }
      if (!on && isFull()) { const p = (d.exitFullscreen || d.webkitExitFullscreen).call(d); if (p && p.catch) p.catch(() => {}); }
    } catch (e) {}   // iPhone Safari has no page full screen: the home-screen app is full screen already
  }
  function toggleFull() { if (native) return post({ action: 'fullscreen' }); setFull(!isFull()); }

  function startPrompter() {
    if (!doc.innerText.trim() && !doc.querySelector('img')) { doc.focus(); toast(t('اكتب النص أولًا')); return; }
    if ($('autoFull').checked) setFull(true);   // must run first, while the click/key still counts as the user's action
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
    setFull(false);
    $('stage').hidden = true; $('editor').hidden = false; pushState(true);
  }
  $('startBtn').onclick = startPrompter;

  function sectionJump(dir) {
    const secs = [...text.querySelectorAll('h3')].map(h => h.offsetTop - 10);
    if (dir > 0) { const n = secs.find(t => t > y + 5); if (n != null) y = n; else toast(t('لا يوجد قسم بعد ذلك')); }
    else { const p = secs.filter(t => t < y - 5).pop(); y = p != null ? p : 0; }
  }

  /* ================= actions (keys, buttons, remotes) ================= */
  const act = {
    play: togglePlay,
    faster: () => speed = Math.min(60, speed + 1),
    slower: () => speed = Math.max(1, speed - 1),
    bigger: () => size = Math.min(250, size + 5),
    smaller: () => size = Math.max(20, size - 5),
    wider: () => $('width').value = Math.min(100, +$('width').value + 5),
    narrower: () => $('width').value = Math.max(40, +$('width').value - 5),
    mirror: () => mirrorH = !mirrorH,
    home: () => { y = 0; elapsed = 0; },
    back: () => y -= size * 1.45 * 3,
    fwd: () => y += size * 1.45 * 3,
    pgUp: () => y -= innerHeight * .6,
    pgDn: () => y += innerHeight * .6,
    nextSec: () => sectionJump(1),
    prevSec: () => sectionJump(-1),
  };
  function run(name) { if (!act[name]) return; const a = anchor; act[name](); applyLook();
    if (/^(bigger|smaller|wider|narrower)$/.test(name)) restoreAnchor(a); // stay on the same words when the text reflows
    render(); poke(); }

  const btn = { bPlay:'play', bFast:'faster', bSlow:'slower', bBig:'bigger', bSmall:'smaller', bWide:'wider', bNarrow:'narrower', bMirror:'mirror', bHome:'home', bPrevSec:'prevSec', bNextSec:'nextSec' };
  Object.entries(btn).forEach(([id, a]) => $(id).addEventListener('click', e => { e.stopPropagation(); run(a); }));
  $('bExit').addEventListener('click', e => { e.stopPropagation(); backToEditor(); });
  $('bFull').addEventListener('click', e => { e.stopPropagation(); toggleFull(); });

  // keyboard + Bluetooth clickers (PowerPoint clickers send PageUp/PageDown, B or ".", F5 / Shift+F5 / Esc)
  const keymap = { ' ':'play', 'Enter':'play', 'ArrowUp':'faster', 'ArrowDown':'slower', 'ArrowLeft':'back', 'ArrowRight':'fwd',
    '+':'bigger', '=':'bigger', '-':'smaller', '_':'smaller', 'm':'mirror', 'M':'mirror', 'ة':'mirror', 'Home':'home', 'W':'wider', 'w':'narrower',
    ']':'nextSec', '[':'prevSec', 'b':'play', 'B':'play', 'لا':'play', '.':'play', 'F5':'play' };
  let lastEsc = 0;
  document.addEventListener('keydown', e => {
    if (!inPrompter()) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); startPrompter(); }
      if (e.key === 'Escape') { $('remoteModal').hidden = true; $('pdfModal').hidden = true; $('recentModal').hidden = true; }
      return;
    }
    if (e.key === 'Escape') { // clickers fire Esc from their "slideshow" button: one press pauses, two quick presses exit
      e.preventDefault(); const now = Date.now();
      if (now - lastEsc < 700) backToEditor(); else { if (playing) setPlaying(false); toast(t('اضغط Esc مرة ثانية للخروج')); }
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
  // rotating the phone/iPad (or resizing the window) reflows the text: keep reading from the same words
  let reflowTimer;
  const reflow = () => { if (!inPrompter()) return; const a = anchor; applyLook(); restoreAnchor(a); render(); };
  addEventListener('resize', reflow);
  addEventListener('orientationchange', () => { clearTimeout(reflowTimer); reflowTimer = setTimeout(reflow, 350); }); // iOS reports the new size late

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
    if (info.error) { $('wifiOff').hidden = false; $('wifiOff').textContent = t(info.error); }
  };
  $('remoteBtn').onclick = () => {
    $('remoteModal').hidden = false;
    if (native) post({ action: 'remoteInfo' }); else { $('wifiOn').hidden = true; $('wifiOff').hidden = false; }
  };
  $('remoteClose').onclick = () => $('remoteModal').hidden = true;

  /* ================= boot ================= */
  applyLang();
  if (matchMedia('(max-width:700px)').matches) $('settings').open = false;   // phones: give the screen to the text
  loadState().then(s => {
    if (s) {
      if (s.html) doc.innerHTML = s.html;
      if (Array.isArray(s.scripts)) { scripts = s.scripts; curId = s.curId; }
      Object.entries(s.settings || {}).forEach(([k, v]) => { const el = $(k); if (!el) return; el.type === 'checkbox' ? el.checked = v : el.value = v; });
    }
    ensureCurrent(); // older saves had one script only: it becomes the first entry
    // once: pictures and PDF pages used to default to 70% of the text width; they now fill it
    if (!localStorage.getItem('hamada-autocue-img100')) { if ($('imgSize').value === '70') { $('imgSize').value = 100; saveSoon(); } localStorage.setItem('hamada-autocue-img100', '1'); }
    labels();
  });
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    // When a newer version takes over, reload once so the new screen shows right away (not while reading).
    const hadController = !!navigator.serviceWorker.controller; let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloaded || inPrompter()) return; reloaded = true; saveNow().finally(() => location.reload());
    });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => {});
  }
})();
