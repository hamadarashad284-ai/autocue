/* Hamada Autocue v2 — one codebase for the Mac app (WKWebView wrapper) and the iPad home-screen app (PWA).
   Native bridge (Mac only): window.webkit.messageHandlers.autocue  ⇄  window.autocueRemote / autocuePDF / autocueRemoteInfo */
(() => {
  const $ = id => document.getElementById(id);
  const native = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.autocue;
  const post = msg => native && native.postMessage(msg);
  const doc = $('doc'), text = $('text'), flip = $('flip');
  const icon = n => '<svg class="ic"><use href="#i-' + n + '"/></svg>';
  // this page opened as the glass / second-screen window: it only shows what the main window sends
  const isOutput = location.hash === '#output';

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
    'الإعدادات':'Settings', 'حجم الخط':'Font size', 'السرعة':'Speed', 'المسافة بين السطور':'Line spacing', 'عرض النص':'Text width', '➕ جديد':'➕ New', '🗂 الأخيرة':'🗂 Recent', 'نص جديد (القديم يفضل في الأخيرة)':'New script (the current one stays in Recent)', 'النصوص والملفات الأخيرة':'Recent scripts and files', '🗂 النصوص الأخيرة':'🗂 Recent scripts', 'اضغط على أي نص تفتحه، و ✕ تشيله من القايمة.':'Tap a script to open it, ✕ to remove it from the list.', '➕ نص جديد':'➕ New script', 'فتح':'Open', 'مسح':'Remove', 'اضغط ✕ مرة ثانية للمسح':'Tap ✕ again to remove', 'مفتوح الآن':'Open now', 'بدون اسم':'Untitled', 'اتمسح من الأخيرة':'Removed from Recent', 'نص جديد':'New script', 'العرض':'Width', 'تضييق':'Narrower', 'توسيع':'Wider',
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
    'تم':'Done', 'تراجع':'Undo', 'إعادة':'Redo', '📑 إضافة PDF':'📑 Add PDF', 'كيف تريد إضافة ملف الـ PDF؟':'How do you want to add the PDF?',
    'صفحات كصور (كما هي)':'Pages as images (as they are)', 'استخراج النص فقط':'Extract text only', 'إلغاء':'Cancel',
    'ملاحظة: استخراج النص العربي من بعض ملفات الـ PDF قد يخرج بترتيب حروف غير صحيح؛ وقتها استخدم «صفحات كصور».':
      'Note: Arabic text extracted from some PDFs may come out in the wrong letter order; if so, use “Pages as images”.',
    // v3 interface
    'ملف':'File', 'إدراج':'Insert', 'النصوص الأخيرة':'Recent scripts', 'فتح ملف نص أو Word…':'Open a text or Word file…', 'حفظ النص كملف…':'Save the text as a file…',
    'صورة':'Image', 'أو الصق صورة مباشرة':'or paste one', 'ملف PDF':'PDF file', 'ملاحظة للمذيع':'Presenter note', 'بين [ ] — تظهر باهتة':'in [ ] — shown dim',
    'لون الكلام':'Text colour', 'ابدأ القراءة':'Start reading', 'عن البرنامج':'About', 'تشغيل':'Play', 'إيقاف':'Pause', 'أبطأ':'Slower', 'أسرع':'Faster',
    'المزيد':'More', 'تصغير الخط':'Smaller text', 'تكبير الخط':'Bigger text', 'مراية':'Mirror', 'تعديل':'Edit', 'تعديل سريع':'Quick edit',
    'شاشة ثانية':'Second screen', 'شاشة الزجاج (شاشة ثانية)':'Glass display (second screen)', 'تعديل سريع — اكتب على النص مباشرة':'Quick edit — type straight onto the script',
    'شاشة الزجاج جاهزة':'Glass display ready', 'ابدأ القراءة من الشاشة الأساسية':'Start reading on the main screen', 'ريموت متصل':'Remote connected',
    'أوتوكيو للتصوير والبث — من Hamada Studio':'Teleprompter for shoots & broadcast — by Hamada Studio', 'إضافة PDF':'Add PDF',
    'الصق نص الأوتوكيو هنا… ويمكنك إضافة صور أو PDF من قائمة «إدراج»':'Paste your script here… Add images or a PDF from the Insert menu',
    'مسافة/Enter تشغيل · ↑↓ السرعة · ←→ رجوع/تقديم · ] [ الأقسام · +/− الخط · W/w العرض · M مراية · E تعديل · F ملء الشاشة · Esc مرتين للخروج':
      'Space/Enter play · ↑↓ speed · ←→ back/forward · [ ] sections · +/− font · W/w width · M mirror · E edit · F full screen · Esc twice to exit',
    'ملاحظة':'note', 'شاشة الزجاج اتفتحت':'Glass display opened', 'شاشة الزجاج اتقفلت':'Glass display closed',
    'وصّل شاشة خارجية (HDMI أو AirPlay) الأول':'Connect an external display (HDMI or AirPlay) first',
    'المتصفح منع فتح النافذة — اسمح بالنوافذ المنبثقة':'The browser blocked the window — allow pop-ups',
    'اسحب النافذة للشاشة التانية واضغط F لملء الشاشة':'Drag the window to the second screen and press F for full screen',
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
  const devClass = (() => { const m = Math.min(screen.width, screen.height);
    return m < 600 ? 'phone' : (matchMedia('(pointer:coarse)').matches || m < 900) ? 'tablet' : 'desktop'; })();
  const SIZE_DEFAULT = { phone: 46, tablet: 68, desktop: 80 };
  let sizes = {};
  const SETTINGS = ['size','speed','lineH','width','imgSize','guidePos','font','align','fg','bg','mirrorH','mirrorV','cd','showTimer','autoFull','nextAct','prevAct'];

  /* ================= storage =================
     meta (small): settings + the list of scripts. Each script's text is stored on its own, so typing rewrites only the open script.
     Browser: IndexedDB ('meta', 'script:<id>'), localStorage if IndexedDB is missing.
     Mac / iPad app: state.json + Scripts/<id>.html, through the native bridge. */
  const IDB = { db: null,
    open() { return new Promise((ok, no) => { const r = indexedDB.open('hamada-autocue', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(this.db = r.result); r.onerror = () => no(r.error); }); },
    async tx(mode, fn) { const db = this.db || await this.open(); return new Promise((ok, no) => {
      const t = db.transaction('kv', mode), q = fn(t.objectStore('kv')); t.oncomplete = () => ok(q && q.result); t.onerror = () => no(t.error); }); },
    get(k) { return this.tx('readonly', st => st.get(k)); },
    set(k, v) { return this.tx('readwrite', st => st.put(v, k)); },
    del(k) { return this.tx('readwrite', st => st.delete(k)); },
  };
  const LS = { get: k => { try { return JSON.parse(localStorage.getItem('hamada-autocue-' + k) || 'null'); } catch (e) { return null; } },
    set: (k, v) => localStorage.setItem('hamada-autocue-' + k, JSON.stringify(v)), del: k => localStorage.removeItem('hamada-autocue-' + k) };
  let useLS = false;
  const kv = {
    async get(k) { if (!useLS) try { return await IDB.get(k); } catch (e) { useLS = true; } return LS.get(k); },
    async set(k, v) { if (!useLS) try { return await IDB.set(k, v); } catch (e) { if (e && e.name === 'QuotaExceededError') throw e; useLS = true; } LS.set(k, v); },
    async del(k) { if (!useLS) try { return await IDB.del(k); } catch (e) { useLS = true; } LS.del(k); },
  };
  // native requests that answer (loadScript): the app calls window.autocueReply(id, value)
  const replies = new Map(); let replySeq = 0;
  window.autocueReply = (id, v) => { const f = replies.get(id); if (f) { replies.delete(id); f(v); } };
  const ask = msg => new Promise(ok => { const id = ++replySeq; replies.set(id, ok); post({ ...msg, req: id }); setTimeout(() => window.autocueReply(id, null), 8000); });
  const storageFull = () => toast(t('المساحة ممتلئة — قلّل عدد الصور أو احفظ النص'));
  const Store = {
    setMeta(m) { if (native) return post({ action: 'store', json: JSON.stringify(m) }); return kv.set('meta', m).catch(storageFull); },
    async getScript(id) { return (native ? await ask({ action: 'loadScript', id }) : await kv.get('script:' + id)) || ''; },
    setScript(id, html) { if (native) return post({ action: 'storeScript', id, html }); return kv.set('script:' + id, html).catch(storageFull); },
    delScript(id) { if (native) return post({ action: 'deleteScript', id }); return kv.del('script:' + id).catch(() => {}); },
  };

  /* ================= scripts (Recent) =================
     scripts = the list shown in Recent, most recently opened first: {id, name, updated, words, imgs, first}.
     The open one lives in #doc. */
  let scripts = [], curId = null, booted = false, lastSaved = null;
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const curEntry = () => scripts.find(e => e.id === curId);
  function plainText(html) { // text of a script that is not on screen, one line per paragraph
    const d = document.createElement('div'); d.innerHTML = (html || '').replace(/<(br|\/?div|\/?p|\/?h\d|\/?li)\b[^>]*>/gi, '\n$&'); return d.textContent; }
  function firstLine(html) { const l = plainText(html).split('\n').map(x => x.trim()).find(Boolean); return l ? l.slice(0, 48) : ''; }
  const describe = html => ({ words: (plainText(html).match(/\S+/g) || []).length, imgs: ((html || '').match(/<img\b/gi) || []).length, first: firstLine(html) });
  function ensureCurrent() { if (!curEntry()) { curId = uid(); scripts.unshift({ id: curId, name: '', updated: Date.now(), words: 0, imgs: 0, first: '' }); } }

  let saveTimer;
  function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 400); }
  async function saveNow() {
    clearTimeout(saveTimer);
    if (!booted) return;   // never overwrite saved work before it has been loaded
    const e = curEntry(), html = doc.innerHTML;
    if (e && html !== lastSaved) { Object.assign(e, describe(html), { updated: Date.now() }); lastSaved = html; Store.setScript(e.id, html); }
    const m = { v: 3, settings: {}, curId, scripts };
    SETTINGS.forEach(k => { const el = $(k); m.settings[k] = el.type === 'checkbox' ? el.checked : el.value; });
    sizes[devClass] = +$('size').value; m.settings.sizes = sizes;
    return Store.setMeta(m);
  }
  async function leaveCurrent() { // save the open script; an empty one that was never named is dropped
    const e = curEntry(); if (!e) return;
    if (!doc.innerText.trim() && !doc.querySelector('img') && !e.name) { scripts = scripts.filter(x => x !== e); Store.delScript(e.id); curId = null; lastSaved = null; }
    else await saveNow();
  }
  async function openScript(html, name) { // a new file or a new empty script becomes the open one
    await leaveCurrent(); curId = uid(); scripts.unshift({ id: curId, name: name || '', updated: Date.now(), words: 0, imgs: 0, first: '' });
    doc.innerHTML = html || ''; lastSaved = null; labels(); saveNow();
  }
  async function switchScript(id) {
    if (id === curId) return; await leaveCurrent();
    const e = scripts.find(x => x.id === id); if (!e) return;
    const html = await Store.getScript(id);
    curId = id; doc.innerHTML = html; lastSaved = doc.innerHTML;
    scripts = [e, ...scripts.filter(x => x !== e)]; labels(); saveNow();
  }
  async function removeScript(id) {
    scripts = scripts.filter(x => x.id !== id); Store.delScript(id);
    if (id === curId) { // the open one: show the next one, or a new empty script
      curId = null; const next = scripts[0];
      if (next) { curId = next.id; doc.innerHTML = await Store.getScript(next.id); lastSaved = doc.innerHTML; } else doc.innerHTML = '';
    }
    ensureCurrent(); labels(); saveNow(); toast(t('اتمسح من الأخيرة'));
  }
  function showRecent() {
    saveNow(); // so the open script's words and date are current
    const list = $('recentList'); list.innerHTML = '';
    const dateFmt = ts => new Date(ts).toLocaleString(lang === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    scripts.forEach(e => {
      const row = document.createElement('div'); row.className = 'rec' + (e.id === curId ? ' cur' : '');
      const nm = document.createElement('div'); nm.className = 'nm';
      const b = document.createElement('b'); b.textContent = e.name || e.first || t('بدون اسم');
      const sm = document.createElement('small'), w = e.words || 0, im = e.imgs || 0;
      sm.textContent = (e.id === curId ? t('مفتوح الآن') + ' · ' : '') + dateFmt(e.updated) + ' · ' + (lang === 'en' ? `${w} words` : `${w} كلمة`) + (im ? (lang === 'en' ? ` · ${im} images` : ` · ${im} صورة`) : '');
      nm.append(b, sm); row.append(nm);
      row.onclick = () => { $('recentModal').hidden = true; switchScript(e.id); }; // tap the row to open it
      const del = document.createElement('button'); del.className = 'del'; del.innerHTML = icon('x'); del.title = t('مسح');
      del.onclick = ev => { ev.stopPropagation(); // two taps, so one slip never removes a script
        if (!del.classList.contains('sure')) { del.classList.add('sure'); toast(t('اضغط ✕ مرة ثانية للمسح'));
          setTimeout(() => del.classList.remove('sure'), 3000); return; }
        removeScript(e.id).then(showRecent); };
      row.append(del); list.append(row);
    });
  }

  // older saves: one object with the open script's html (and, briefly, every script's html inside it)
  async function migrate(old) {
    const list = Array.isArray(old.scripts) ? old.scripts : [];
    let cur = old.curId && list.find(e => e.id === old.curId);
    if (!cur) { cur = { id: uid(), name: '' }; list.unshift(cur); }
    const out = [];
    for (const e of list) {
      const html = e.id === cur.id ? (old.html || '') : (e.html || '');
      await Store.setScript(e.id, html);
      out.push({ id: e.id, name: e.name || '', updated: e.updated || Date.now(), ...describe(html) });
    }
    const m = { v: 3, settings: old.settings || {}, curId: cur.id, scripts: out };
    await Store.setMeta(m);
    if (!native) { kv.del('state'); LS.del('v2'); }
    return m;
  }
  async function loadMeta() {
    if (native) { const s = window.__AUTOCUE_SAVED__; return !s ? null : s.v === 3 ? s : migrate(s); }
    const m = await kv.get('meta'); if (m) return m;
    const old = (await kv.get('state')) || LS.get('v2'); if (old) return migrate(old);
    try { // v1: plain text in localStorage
      const v1 = JSON.parse(localStorage.getItem('hamada-autocue-v1') || 'null');
      if (v1) { const o = { html: textToHTML(v1.script || ''), settings: {} }; SETTINGS.forEach(k => { if (v1[k] != null) o.settings[k] = v1[k]; }); return migrate(o); }
    } catch (e) {}
    return null;
  }

  $('recentBtn').onclick = () => { ensureCurrent(); showRecent(); $('recentModal').hidden = false; };
  $('recentClose').onclick = () => $('recentModal').hidden = true;
  $('newScript').onclick = () => openScript('', '').then(() => { doc.focus(); toast(t('نص جديد')); });
  $('recentNew').onclick = () => { $('recentModal').hidden = true; openScript('', '').then(() => doc.focus()); };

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

  const NOTE_RE = /\[[^\[\]\n]{1,300}\]/g;   // [presenter notes] are shown dim and are not counted as reading
  const stripNotes = s => s.replace(NOTE_RE, ' ');

  /* ================= settings UI ================= */
  function labels() {
    $('sizeV').textContent = $('size').value; $('speedV').textContent = $('speed').value;
    $('lineHV').textContent = ($('lineH').value / 100).toFixed(2); $('widthV').textContent = $('width').value + '%';
    $('imgSizeV').textContent = $('imgSize').value + '%'; $('guidePosV').textContent = $('guidePos').value + '%';
    const words = (stripNotes(doc.innerText).match(/\S+/g) || []).length, imgs = doc.querySelectorAll('img').length;
    const ce = curEntry(); $('docName').textContent = ce ? (ce.name || firstLine(doc.innerHTML) || '') : '';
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

  /* ================= undo / redo =================
     Our own history of the script (each script has its own), because opening files, adding pictures/PDF pages
     and quick edits while reading replace the text in ways the browser's built-in undo does not follow. */
  const hist = { id: null, stack: [], i: -1, timer: 0, size: 0 };
  function histPush() {
    clearTimeout(hist.timer); hist.timer = 0;
    const h = doc.innerHTML;
    if (hist.id !== curId) { hist.id = curId; hist.stack = [h]; hist.i = 0; hist.size = h.length; return histButtons(); }  // another script: start fresh
    if (h === hist.stack[hist.i]) return;
    hist.stack.length = hist.i + 1; hist.stack.push(h); hist.i++; hist.size = hist.stack.reduce((n, s) => n + s.length, 0);
    // keep up to 100 steps, and not more than ~60 MB (scripts with many pictures are big)
    while (hist.stack.length > 2 && (hist.stack.length > 100 || hist.size > 6e7)) { hist.size -= hist.stack.shift().length; hist.i--; }
    histButtons();
  }
  function histButtons() { $('undoBtn').disabled = hist.i <= 0; $('redoBtn').disabled = hist.i >= hist.stack.length - 1; }
  new MutationObserver(() => { clearTimeout(hist.timer); hist.timer = setTimeout(histPush, 500); })
    .observe(doc, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['style', 'src', 'width'] });
  function histGo(d) {
    if (hist.timer) histPush();   // a change still waiting counts as a step
    const j = hist.i + d; if (hist.id !== curId || j < 0 || j >= hist.stack.length) return;
    hist.i = j; doc.innerHTML = hist.stack[j]; histButtons(); labels(); saveSoon();
    doc.focus(); const r = document.createRange(); r.selectNodeContents(doc); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  }
  const undo = () => histGo(-1), redo = () => histGo(1);
  for (const [id, f] of [['undoBtn', undo], ['redoBtn', redo]]) { $(id).addEventListener('mousedown', e => e.preventDefault()); $(id).addEventListener('click', f); }
  // ⌘Z / Ctrl+Z, ⇧⌘Z / Ctrl+Y — in the script, or anywhere on the editor screen that is not a settings field
  document.addEventListener('keydown', e => {
    if (!(e.metaKey || e.ctrlKey) || e.altKey || !$('stage').hidden || isOutput) return;
    if (e.target.closest && e.target.closest('input, textarea, select')) return;
    const k = e.code === 'KeyZ' ? 'z' : e.code === 'KeyY' ? 'y' : e.key.toLowerCase();   // e.code: same key on an Arabic keyboard
    if (k === 'z') { e.preventDefault(); e.stopPropagation(); e.shiftKey ? redo() : undo(); }
    else if (k === 'y') { e.preventDefault(); e.stopPropagation(); redo(); }
  }, true);
  document.execCommand('styleWithCSS', false, true);

  // drop-down menus (File / Insert / colour). mousedown is cancelled so the cursor stays where it was in the script.
  if (native && /Mac/.test(navigator.platform) && !('ontouchend' in document)) document.documentElement.classList.add('mac');
  const closeMenus = except => document.querySelectorAll('.dd .menu').forEach(m => { if (m !== except) m.hidden = true; });
  document.querySelectorAll('.dd').forEach(dd => {
    const b = dd.querySelector('.dd-btn'), m = dd.querySelector('.menu');
    dd.addEventListener('mousedown', e => e.preventDefault());
    b.addEventListener('click', e => { e.stopPropagation(); closeMenus(m); m.hidden = !m.hidden; });
    m.addEventListener('click', () => { m.hidden = true; });
  });
  document.addEventListener('click', e => { if (!e.target.closest('.dd')) closeMenus(); });
  $('aboutBtn').onclick = () => $('aboutModal').hidden = false;
  $('aboutClose').onclick = () => $('aboutModal').hidden = true;
  $('addNote').onclick = () => { // [ | ] with the cursor inside
    restoreCaret(); document.execCommand('insertText', false, '[' + t('ملاحظة') + ']');
    const sel = getSelection(); sel.modify('move', 'backward', 'character'); sel.modify('extend', 'backward', 'word'); labels(); saveSoon(); };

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
  $('fileIn').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) openFile(f); };
  // Mac app ⌘O: the app reads the file and passes its bytes
  window.autocueOpenFile = (name, b64) => { const bin = atob(b64), u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); openFile(new File([u8], name)); };
  async function openFile(f) {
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
    // with a glass display attached, this screen stays readable for the operator and the glass gets the mirror
    const mir = !outActive && !editing;
    flip.style.transform = `scale(${mir && mirrorH ? -1 : 1},${mir && $('mirrorV').checked ? -1 : 1})`;
    const gp = +$('guidePos').value;
    $('guide').style.top = gp + 'vh';
    $('shadeTop').style.top = 0; $('shadeTop').style.height = Math.max(0, gp - 8) + 'vh';
    $('shadeBot').style.bottom = 0; $('shadeBot').style.height = Math.max(0, 100 - gp - 45) + 'vh';
    $('hSpeed').textContent = speed; $('hSize').textContent = size; $('hWidth').textContent = $('width').value + '%';
    $('bMirror').classList.toggle('on', mirrorH);
    $('bOutput').classList.toggle('on', outActive);
    $('timer').hidden = !$('showTimer').checked;
    // words per minute at this speed: words on screen ÷ the height they take × pixels per second
    const h = text.scrollHeight, w = readWords;
    $('hWpm').textContent = h && w ? `≈ ${Math.round(pxps() * 60 * w / h)} ${lang === 'en' ? 'wpm' : 'ك/د'}` : '';
    sendOut({ t: 'look', look: lookState() });
  }
  let readWords = 0;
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
    if (outActive) sendPos();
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

  function setPlaying(p) {
    playing = p; last = 0;
    $('bPlay').querySelector('use').setAttribute('href', p ? '#i-pause' : '#i-play'); $('playLbl').textContent = t(p ? 'إيقاف' : 'تشغيل');
    showHud(); if (p) autoHide(); pushState(true);
  }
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
    fillText(doc.innerHTML);
    y = 0; elapsed = 0;
    $('editor').hidden = true; $('stage').hidden = false; $('remoteModal').hidden = true; $('hud').classList.remove('open');
    applyLook(); render(); setPlaying(false); keepAwake(true);
    sendOut({ t: 'load', html: text.innerHTML, dir: text.dir, look: lookState() }); sendPos();
  }
  // the reading copy: same script, with [notes] wrapped so they show small and dim
  function fillText(html) {
    text.innerHTML = html; text.querySelectorAll('.sel').forEach(i => i.classList.remove('sel'));
    wrapNotes(text); text.dir = hasArabic(text.innerText) ? 'rtl' : 'ltr';
    readWords = (stripNotes(text.innerText).match(/\S+/g) || []).length;
  }
  function wrapNotes(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), hits = [];
    for (let n; (n = w.nextNode());) if (NOTE_RE.test(n.nodeValue)) hits.push(n);
    hits.forEach(n => { NOTE_RE.lastIndex = 0; const f = document.createDocumentFragment(); let at = 0, m;
      while ((m = NOTE_RE.exec(n.nodeValue))) { f.append(n.nodeValue.slice(at, m.index)); const sp = document.createElement('span'); sp.className = 'note'; sp.textContent = m[0]; f.append(sp); at = m.index + m[0].length; }
      f.append(n.nodeValue.slice(at)); n.replaceWith(f); });
    NOTE_RE.lastIndex = 0;
  }
  function backToEditor() {
    if (editing) finishEdit();
    setPlaying(false); keepAwake(false); sendOut({ t: 'stop' });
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

  /* ================= quick edit while reading ================= */
  let editing = false;
  function startEdit() {
    if (editing) return; setPlaying(false); editing = true;
    text.contentEditable = 'true'; text.classList.add('editing'); stage.classList.add('editing');
    $('editBar').hidden = false; $('hud').classList.add('hide'); applyLook(); render();
    const r = document.createRange(), g = anchor.el || text.firstChild; if (g) { r.selectNodeContents(g); r.collapse(false); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(r); }
    text.focus();
  }
  function finishEdit() {
    if (!editing) return; editing = false;
    const a = anchor;
    text.contentEditable = 'false'; text.classList.remove('editing'); stage.classList.remove('editing'); $('editBar').hidden = true;
    const copy = text.cloneNode(true); copy.querySelectorAll('span.note').forEach(n => n.replaceWith(n.textContent));
    doc.innerHTML = copy.innerHTML; labels(); saveNow();
    fillText(doc.innerHTML); applyLook(); restoreAnchor(a); render(); showHud();
    sendOut({ t: 'load', html: text.innerHTML, dir: text.dir, look: lookState() }); sendPos();
  }
  $('editDone').addEventListener('click', e => { e.stopPropagation(); finishEdit(); });
  $('bEdit').addEventListener('click', e => { e.stopPropagation(); startEdit(); });
  $('bMore').addEventListener('click', e => { e.stopPropagation(); $('hud').classList.toggle('open'); poke(); });

  /* ================= second screen (the glass / teleprompter monitor) =================
     Mac app: a second window on the external display. iPad app: the HDMI / AirPlay display.
     Browser: a second window the user drags to the other screen. The glass copies this screen's text,
     line breaks and position; it gets the mirror, this screen does not. */
  let outActive = false, outWin = null, lastPos = 0;
  const lookState = () => ({ size, lineH: $('lineH').value, width: $('width').value, align: $('align').value, fg: $('fg').value, bg: $('bg').value,
    font: $('font').value, imgSize: $('imgSize').value, guidePos: $('guidePos').value, mirrorH, mirrorV: $('mirrorV').checked, mainW: innerWidth });
  function sendOut(msg) {
    if (!outActive || isOutput) return;
    if (native) post({ action: 'output', msg }); else if (outWin && !outWin.closed) outWin.postMessage({ autocue: msg }, '*');
  }
  function sendPos() { // the glass is a different size: send which line is on the reading line, not pixels
    const now = performance.now(); if (playing && now - lastPos < 30) return; lastPos = now;
    const a = anchor; sendOut({ t: 'pos', i: a.el ? [...text.children].indexOf(a.el) : -1, f: a.f || 0, r: a.r || 0, progress: y / lastMax });
  }
  function outputOpened() { outActive = true; toast(t('شاشة الزجاج اتفتحت')); applyLook();
    if (inPrompter()) { sendOut({ t: 'load', html: text.innerHTML, dir: text.dir, look: lookState() }); sendPos(); } }
  function outputClosed() { if (!outActive) return; outActive = false; outWin = null; toast(t('شاشة الزجاج اتقفلت')); if (inPrompter()) applyLook(); }
  $('bOutput').addEventListener('click', e => {
    e.stopPropagation();
    if (outActive) { if (native) post({ action: 'outputClose' }); else if (outWin) outWin.close(); return outputClosed(); }
    if (native) return post({ action: 'outputOpen' });
    outWin = window.open(location.href.split('#')[0] + '#output', 'autocue-glass', 'popup,width=960,height=600');
    if (!outWin) return toast(t('المتصفح منع فتح النافذة — اسمح بالنوافذ المنبثقة'));
    toast(t('اسحب النافذة للشاشة التانية واضغط F لملء الشاشة'));
    const watch = setInterval(() => { if (!outWin || outWin.closed) { clearInterval(watch); outputClosed(); } }, 1500);
  });
  // messages from the glass side (or about it, from the app)
  function fromOutput(m) {
    if (!m) return;
    if (m.t === 'hello') outputOpened();
    if (m.t === 'closed') outputClosed();
    if (m.t === 'error') toast(t(m.msg));
  }
  window.autocueFromOutput = fromOutput;
  addEventListener('message', e => { if (e.data && e.data.autocueOut && e.source === outWin) fromOutput(e.data.autocueOut); });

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
    if (isOutput) { if (e.key === 'f' || e.key === 'F') { e.preventDefault(); document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); } return; }
    if (!inPrompter()) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); startPrompter(); }
      if (e.key === 'Escape') { ['remoteModal', 'pdfModal', 'recentModal', 'aboutModal'].forEach(id => $(id).hidden = true); closeMenus(); }
      return;
    }
    if (editing) { if (e.key === 'Escape') { e.preventDefault(); finishEdit(); } return; }
    if (e.key === 'e' || e.key === 'E' || e.key === 'ث') { e.preventDefault(); startEdit(); return; }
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
  stage.addEventListener('pointerdown', e => { if (editing || e.target.closest('#hud, #editBar')) return; drag = { y0: e.clientY, last: e.clientY, moved: false }; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', e => {
    if (!drag) { if (e.pointerType === 'mouse') poke(); return; }
    const dy = e.clientY - drag.last; drag.last = e.clientY;
    if (Math.abs(e.clientY - drag.y0) > 8) drag.moved = true;
    if (drag.moved) { y -= dy * ($('mirrorV').checked ? -1 : 1); render(); }
  });
  stage.addEventListener('pointerup', () => { if (!drag) return; if (!drag.moved) togglePlay(); drag = null; });
  stage.addEventListener('pointercancel', () => drag = null);
  stage.addEventListener('wheel', e => { y += e.deltaY * ($('mirrorV').checked ? -1 : 1); render(); poke(); }, { passive: true });
  // rotating the phone/iPad (or resizing the window) reflows the text: keep reading from the same words
  let reflowTimer;
  const reflow = () => { if (!inPrompter()) return; const a = anchor; applyLook(); restoreAnchor(a); render(); };
  addEventListener('resize', reflow);
  addEventListener('orientationchange', () => { clearTimeout(reflowTimer); reflowTimer = setTimeout(reflow, 350); }); // iOS reports the new size late

  /* ================= Wi-Fi remote (Mac app) ================= */
  let lastPush = 0, remoteSeen = 0;
  function pushState(force) {
    if (!native || isOutput) return; const now = Date.now(); if (!force && now - lastPush < 300) return; lastPush = now;
    const max = Math.max(1, text.scrollHeight);
    post({ action: 'state', state: { lang, prompter: inPrompter(), playing, speed, size, mirror: mirrorH,
      progress: Math.round(y / max * 100), remaining: fmt((max - y) / pxps()), elapsed: fmt(elapsed) } });
  }
  window.autocueRemote = cmd => {
    remoteSeen = Date.now(); $('remoteDot').hidden = false;
    if (editing) return;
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

  // Mac app menu bar (⌘N, ⌘R, ⌘S, ⌘↩)
  window.autocueMenu = cmd => {
    if (cmd === 'start') return inPrompter() ? togglePlay() : startPrompter();
    if (inPrompter()) return;
    if (cmd === 'new') $('newScript').click();
    if (cmd === 'recent') $('recentBtn').click();
    if (cmd === 'save') $('saveFile').click();
    if (cmd === 'output') $('bOutput').click();
    if (cmd === 'undo' || cmd === 'redo') {   // Mac Edit menu: settings fields keep their own undo
      const a = document.activeElement;
      if (a && a.matches && a.matches('input, textarea') || !$('stage').hidden) document.execCommand(cmd); else cmd === 'undo' ? undo() : redo();
    }
  };

  /* ================= glass side ================= */
  function toMain(msg) { if (native) post({ action: 'output', msg }); else if (window.opener) window.opener.postMessage({ autocueOut: msg }, '*'); }
  function applyLookFrom(l) {
    ['lineH', 'width', 'align', 'fg', 'bg', 'font', 'imgSize', 'guidePos'].forEach(k => { if (l[k] != null) $(k).value = l[k]; });
    // same text width in % and font scaled to this screen's width, so lines break exactly like the operator's screen
    size = l.size * innerWidth / (l.mainW || innerWidth); mirrorH = l.mirrorH; $('mirrorV').checked = l.mirrorV; outLook = l;
    applyLook();
  }
  let outLook = null, outPos = null;
  function placeFrom(m) {
    outPos = m; const el = m.i >= 0 ? text.children[m.i] : null;
    y = el ? el.offsetTop + m.f * el.offsetHeight : m.r * text.scrollHeight; render();
  }
  function outputMsg(m) {
    if (!m) return;
    if (m.t === 'load') { fillText(m.html); text.dir = m.dir; $('outWait').hidden = true; $('stage').hidden = false; applyLookFrom(m.look); }
    else if (m.t === 'look' && m.look) { applyLookFrom(m.look); if (outPos) placeFrom(outPos); }
    else if (m.t === 'pos') placeFrom(m);
    else if (m.t === 'stop') { $('stage').hidden = true; $('outWait').hidden = false; }
  }
  if (isOutput) {
    document.body.classList.add('output'); $('editor').hidden = true; $('outWait').hidden = false;
    window.autocueOutputMsg = outputMsg;
    addEventListener('message', e => { if (e.data && e.data.autocue && e.source === window.opener) outputMsg(e.data.autocue); });
    addEventListener('resize', () => { if (outLook) { applyLookFrom(outLook); if (outPos) placeFrom(outPos); } });
    addEventListener('beforeunload', () => toMain({ t: 'closed' }));
    applyLang(); toMain({ t: 'hello' });
    return;   // nothing else runs here: no saving, no editor, no remote
  }

  /* ================= boot ================= */
  applyLang();
  if (matchMedia('(max-width:700px)').matches) $('settings').open = false;   // phones: give the screen to the text
  (async () => {
    let m = null;
    try { m = await loadMeta(); } catch (e) { console.warn(e); }
    m = m || { v: 3, settings: {}, curId: null, scripts: [] };
    const st = m.settings || {};
    Object.entries(st).forEach(([k, v]) => { const el = $(k); if (!el || k === 'sizes') return; el.type === 'checkbox' ? el.checked = v : el.value = v; });
    // font size is remembered per kind of device (phone / iPad / computer): one size never fits all three
    sizes = st.sizes || {}; if (sizes[devClass] == null) sizes[devClass] = st.sizes ? SIZE_DEFAULT[devClass] : (+st.size || SIZE_DEFAULT[devClass]);
    $('size').value = sizes[devClass];
    scripts = Array.isArray(m.scripts) ? m.scripts : []; curId = m.curId;
    if (curEntry()) { doc.innerHTML = await Store.getScript(curId); lastSaved = doc.innerHTML; }
    ensureCurrent();
    // once: pictures and PDF pages used to default to 70% of the text width; they now fill it
    try { if (!localStorage.getItem('hamada-autocue-img100')) { if ($('imgSize').value === '70') $('imgSize').value = 100; localStorage.setItem('hamada-autocue-img100', '1'); } } catch (e) {}
    booted = true; labels(); saveNow();
  })();
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    // When a newer version takes over, reload once so the new screen shows right away (not while reading).
    const hadController = !!navigator.serviceWorker.controller; let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloaded || inPrompter()) return; reloaded = true; saveNow().finally(() => location.reload());
    });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => {});
  }
})();
