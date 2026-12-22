#!/usr/bin/env python3
import pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
p = root / 'assets/www/app.js'
s = p.read_text()
def rep(old, new):
    global s
    assert old in s, 'NOT FOUND: ' + old[:90]
    s = s.replace(old, new, 1)

# ---------- design fixes: squished elements ----------
rep("""<button class="btn ghost ${fav?'on':''}" id="fav-btn" aria-label="В избранное">${fav?'♥':'♡'}</button>""",
    """<button class="btn ghost fav-btn ${fav?'on':''}" id="fav-btn" aria-label="В избранное">${ICONS.heart}</button>""")
rep("pctEl.textContent = `Глава ${chapter+1} из ${data.chapters.length} · ${total}% книги`;",
    "pctEl.innerHTML = `<span>Глава ${chapter+1} из ${data.chapters.length}</span><span>${total}% книги</span>`;")
rep("${book.lang==='en'?'<span class=\"badge\">EN · есть перевод RU в читалке</span>':''}",
    "${book.lang==='en'?'<span class=\"badge\">EN · перевод RU</span>':''}")

# ---------- external (downloaded) books registry + IndexedDB ----------
rep("async function loadBook(id){",
r'''
/* ---------- downloaded books from libraries (IndexedDB) ---------- */
const extBooks = {};
function idb(){
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('svecha-lib', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('books', {keyPath:'id'});
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function idbPut(value){
  const db = await idb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('books','readwrite');
    tx.objectStore('books').put(value);
    tx.oncomplete = resolve; tx.onerror = () => reject(tx.error);
  });
}
async function idbGet(id){
  const db = await idb();
  return new Promise((resolve, reject) => {
    const req = db.transaction('books').objectStore('books').get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}
async function idbAll(){
  const db = await idb();
  return new Promise((resolve, reject) => {
    const req = db.transaction('books').objectStore('books').getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}
function registerExtBook(meta, chaptersCount){
  extBooks[meta.id] = meta;
  chapterCounts[meta.id] = chaptersCount;
}
async function loadExtBooks(){
  try {
    const all = await idbAll();
    all.forEach(rec => registerExtBook(rec.meta, rec.chapters.length));
  } catch(e) {}
}
async function loadBook(id){''')
rep("""  let data;
  if (window.Android && Android.getBook) {""",
"""  let data;
  if (id.startsWith('ext:')) {
    const rec = await idbGet(id);
    if (!rec) throw new Error('Книга не найдена на устройстве');
    data = {id, chapters: rec.chapters};
  } else if (window.Android && Android.getBook) {""")

# byId fallback to downloaded books
m = re.search(r"const byId = [^\n]*\n|function byId\([^)]*\)\{[^\n]*\}\n", s)
assert m, 'byId not found'
s = s[:m.start()] + "function byId(id){ return BOOKS.find(b => b.id === id) || extBooks[id] || null; }\n" + s[m.end():]

# cover from URL for external books
rep('<img src="covers/${book.id}.jpg"',
    '<img src="${book.coverUrl || (\'covers/\' + book.id + \'.jpg\')}"')

# home: libraries entry + downloaded shelf
rep("  html += shelfHTML('Моя полка', shelf, '#/marks');",
"""  html += `<button class="lib-entry anim" id="lib-entry">${ICONS.catalog}
      <span class="meta"><b>Библиотеки мира</b>
      <span>Internet Archive, Open Library, arXiv и Викитека: классика, наука, философия — скачивай и читай в приложении</span></span>
      <span class="lib-arrow">${ICONS.back}</span></button>`;
  const downloaded = Object.values(extBooks);
  if (downloaded.length) html += shelfHTML('Скачанные из библиотек', downloaded, '#/libraries');
  html += shelfHTML('Моя полка', shelf, '#/marks');""")
rep("document.getElementById('home-search').addEventListener('click', () => go('#/search'));",
"""document.getElementById('home-search').addEventListener('click', () => go('#/search'));
  document.getElementById('lib-entry').addEventListener('click', () => go('#/libraries'));""")

# ---------- libraries screen ----------
libraries = r'''
/* ---------- libraries: Internet Archive, Open Library, arXiv, Wikisource ---------- */
const fetchCallbacks = {};
let fetchSeq = 0;
window.__nativeFetch = (id, payload) => {
  const cb = fetchCallbacks[id];
  if (!cb) return;
  delete fetchCallbacks[id];
  try {
    const r = JSON.parse(payload);
    if (r.ok) cb.resolve(r.text); else cb.reject(new Error(r.error || 'fetch failed'));
  } catch(e) { cb.reject(e); }
};
function nativeFetch(url){
  if (window.Android && Android.fetchText) {
    return new Promise((resolve, reject) => {
      const id = 'f' + (++fetchSeq);
      fetchCallbacks[id] = {resolve, reject};
      setTimeout(() => {
        if (fetchCallbacks[id]) { delete fetchCallbacks[id]; reject(new Error('timeout')); }
      }, 90000);
      Android.fetchText(url, id);
    });
  }
  return fetch(url).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); });
}
function openExternal(url){
  if (window.Android && Android.openUrl) Android.openUrl(url);
  else window.open(url, '_blank');
}
function parsePlainText(text){
  let t = text.replace(/\r\n?/g, '\n');
  const start = t.search(/\*\*\* START OF (THE|THIS) PROJECT GUTENBERG[^\n]*\n/);
  if (start >= 0) t = t.slice(t.indexOf('\n', start) + 1);
  const end = t.search(/\*\*\* END OF (THE|THIS) PROJECT GUTENBERG/);
  if (end >= 0) t = t.slice(0, end);
  const paras = t.split(/\n\s*\n/).map(x => x.replace(/\s*\n\s*/g, ' ').trim())
    .filter(x => x.length > 1 && !/^\[Illustration/i.test(x));
  const headingRe = /^(CHAPTER|Chapter|PART|Part|BOOK|Book|ГЛАВА|Глава|ЧАСТЬ|Часть)\s+([IVXLCDM\d]+)\.?(\s+.*)?$/;
  const chapters = [];
  let current = {title:'Начало', paragraphs:[]};
  for (const para of paras) {
    if (para.length < 90 && headingRe.test(para) && current.paragraphs.length > 3) {
      chapters.push(current);
      current = {title: para, paragraphs: []};
    } else current.paragraphs.push(para);
  }
  if (current.paragraphs.length) chapters.push(current);
  const usable = chapters.filter(c => c.paragraphs.length);
  if (usable.length >= 2) return usable;
  // no headings: chunk into parts of ~350 paragraphs
  const parts = [];
  for (let i = 0; i < paras.length; i += 350) {
    parts.push({title:'Часть ' + (parts.length + 1), paragraphs: paras.slice(i, i + 350)});
  }
  return parts.length ? parts : [{title:'Текст', paragraphs: paras}];
}
async function saveAndOpenBook(meta, chapters){
  await idbPut({id: meta.id, meta, chapters});
  registerExtBook(meta, chapters.length);
  toast('Книга сохранена в приложении');
  go('#/read/' + meta.id + '/0');
}
async function downloadFromIA(item, btn){
  btn.disabled = true; btn.textContent = 'Скачиваю…';
  try {
    const meta = JSON.parse(await nativeFetch('https://archive.org/metadata/' + item.iaId));
    const files = (meta.files || []).filter(f => /\.txt$/i.test(f.name) && !/_files\.xml$/i.test(f.name));
    files.sort((a,b) => {
      const score = f => (/_djvu\.txt$/i.test(f.name) ? 0 : /-8\.txt$|-0\.txt$/i.test(f.name) ? 1 : 2);
      return score(a) - score(b) || (+(b.size||0)) - (+(a.size||0));
    });
    if (!files.length) throw new Error('no text file');
    const text = await nativeFetch('https://archive.org/download/' + item.iaId + '/' + encodeURIComponent(files[0].name));
    const chapters = parsePlainText(text);
    await saveAndOpenBook({
      id: 'ext:ia:' + item.iaId, title: item.title, author: item.author || 'Неизвестен',
      year: item.year || '', genre: 'Библиотека', lang: item.lang || 'en',
      minutes: Math.max(1, Math.round(text.split(/\s+/).length / 170)),
      coverUrl: item.coverUrl || ('https://archive.org/services/img/' + item.iaId),
      blurb: '', source: item.source || 'Internet Archive',
    }, chapters);
  } catch(e) {
    btn.disabled = false; btn.textContent = 'Читать в приложении';
    toast('Не удалось скачать текст книги');
  }
}
let libState = {q:'', source:'all'};
function screenLibraries(){
  document.body.classList.remove('reader-mode');
  renderTabs('#/catalog');
  const sources = [['all','Все'],['ia','Internet Archive'],['ol','Open Library'],['arxiv','Наука · arXiv'],['wiki','Викитека']];
  const presets = ['Классика','Наука','Философия','История','Поэзия','Детская литература'];
  app.innerHTML = `
    <div class="back-row"><button class="back-btn" id="back">${ICONS.back} Назад</button></div>
    <h1 class="page">Библиотеки</h1>
    <p class="lede">Миллионы книг и научных работ: Internet Archive с коллекцией Project Gutenberg,
    Open Library, научные статьи arXiv и русская Викитека. Книги скачиваются в приложение и читаются офлайн.</p>
    <div class="search">${ICONS.search}<input id="lq" type="search"
      placeholder="Автор, название, тема…" value="${esc(libState.q)}" autocomplete="off"></div>
    <div class="chips">${sources.map(([id,label]) =>
      `<button class="chip ${libState.source===id?'on':''}" data-source="${id}">${label}</button>`).join('')}</div>
    <div class="chips">${presets.map(p =>
      `<button class="chip ghost-chip" data-preset="${p}">${p}</button>`).join('')}</div>
    <div id="lib-results"></div>`;
  document.getElementById('back').addEventListener('click', () => history.back());
  const input = document.getElementById('lq');
  let timer = 0;
  input.addEventListener('input', () => {
    libState.q = input.value;
    clearTimeout(timer);
    timer = setTimeout(runLibrarySearch, 450);
  });
  document.querySelectorAll('[data-source]').forEach(b => b.addEventListener('click', () => {
    libState.source = b.dataset.source;
    document.querySelectorAll('[data-source]').forEach(x => x.classList.toggle('on', x === b));
    runLibrarySearch();
  }));
  document.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => {
    libState.q = b.dataset.preset;
    input.value = libState.q;
    runLibrarySearch();
  }));
  if (libState.q.trim()) runLibrarySearch();
  else document.getElementById('lib-results').innerHTML =
    `<div class="empty"><span class="big">${ICONS.catalog}</span>Введи запрос или выбери раздел выше.<br>Например: Darwin, Пушкин, квантовая физика, Plato.</div>`;
}
const PRESET_QUERIES = {
  'Классика': {ia:'collection:gutenberg AND language:eng', ol:'classic literature', arxiv:'', wiki:'Классическая литература'},
  'Наука': {ia:'collection:gutenberg AND subject:science', ol:'science', arxiv:'science', wiki:'Наука'},
  'Философия': {ia:'collection:gutenberg AND subject:philosophy', ol:'philosophy', arxiv:'philosophy of science', wiki:'Философия'},
  'История': {ia:'collection:gutenberg AND subject:history', ol:'history', arxiv:'history', wiki:'История'},
  'Поэзия': {ia:'collection:gutenberg AND subject:poetry', ol:'poetry', arxiv:'', wiki:'Поэзия'},
  'Детская литература': {ia:'collection:gutenberg AND subject:children', ol:'children stories', arxiv:'', wiki:'Детская литература'},
};
async function searchIA(q){
  const preset = PRESET_QUERIES[q];
  const query = preset ? preset.ia : `(${q}) AND mediatype:texts`;
  const url = 'https://archive.org/advancedsearch.php?q=' + encodeURIComponent(query)
    + '&fl[]=identifier,title,creator,date,language,downloads&sort[]=downloads desc&rows=12&output=json';
  const data = JSON.parse(await nativeFetch(url));
  return (data.response.docs || []).map(d => ({
    kind:'ia', iaId:d.identifier, title:d.title || d.identifier,
    author: Array.isArray(d.creator) ? d.creator[0] : (d.creator || ''),
    year: (d.date || '').slice(0,4), source:'Internet Archive',
    coverUrl:'https://archive.org/services/img/' + d.identifier,
  }));
}
async function searchOL(q){
  const preset = PRESET_QUERIES[q];
  const url = 'https://openlibrary.org/search.json?q=' + encodeURIComponent(preset ? preset.ol : q)
    + '&fields=key,title,author_name,first_publish_year,cover_i,ia,ebook_access&limit=12';
  const data = JSON.parse(await nativeFetch(url));
  return (data.docs || []).map(d => ({
    kind:'ol', title:d.title, author:(d.author_name || [])[0] || '',
    year:d.first_publish_year || '', source:'Open Library',
    iaId: d.ebook_access === 'public' && d.ia ? d.ia[0] : null,
    pageUrl:'https://openlibrary.org' + d.key,
    coverUrl: d.cover_i ? 'https://covers.openlibrary.org/b/id/' + d.cover_i + '-M.jpg' : '',
  }));
}
async function searchArxiv(q){
  const preset = PRESET_QUERIES[q];
  const query = preset ? preset.arxiv : q;
  if (!query) return [];
  const url = 'https://export.arxiv.org/api/query?search_query=all:' + encodeURIComponent(query)
    + '&start=0&max_results=10&sortBy=relevance';
  const xml = await nativeFetch(url);
  const doc = new DOMParser().parseFromString(xml, 'text/xml');
  return [...doc.querySelectorAll('entry')].map(e => {
    const pdf = [...e.querySelectorAll('link')].find(l => l.getAttribute('type') === 'application/pdf');
    return {
      kind:'arxiv',
      title:(e.querySelector('title') || {}).textContent?.replace(/\s+/g,' ').trim() || 'Без названия',
      author:[...e.querySelectorAll('author name')].map(n => n.textContent).slice(0,3).join(', '),
      year:((e.querySelector('published') || {}).textContent || '').slice(0,4),
      summary:((e.querySelector('summary') || {}).textContent || '').replace(/\s+/g,' ').trim(),
      pdfUrl: pdf ? pdf.getAttribute('href') : '',
      source:'arXiv',
    };
  });
}
async function searchWiki(q){
  const preset = PRESET_QUERIES[q];
  const url = 'https://ru.wikisource.org/w/api.php?action=query&format=json&list=search&srnamespace=0&srlimit=12&srsearch='
    + encodeURIComponent(preset ? preset.wiki : q);
  const data = JSON.parse(await nativeFetch(url));
  return ((data.query || {}).search || []).map(d => ({
    kind:'wiki', title:d.title, author:'', year:'', source:'Викитека',
    snippet:(d.snippet || '').replace(/<[^>]+>/g,''),
  }));
}
async function runLibrarySearch(){
  const box = document.getElementById('lib-results');
  if (!box) return;
  const q = libState.q.trim();
  if (q.length < 2) { box.innerHTML = ''; return; }
  box.innerHTML = `<p class="loading">Ищем по библиотекам…</p>`;
  const jobs = [];
  if (libState.source === 'all' || libState.source === 'ia') jobs.push(['Internet Archive', searchIA(q)]);
  if (libState.source === 'all' || libState.source === 'ol') jobs.push(['Open Library', searchOL(q)]);
  if (libState.source === 'all' || libState.source === 'arxiv') jobs.push(['arXiv', searchArxiv(q)]);
  if (libState.source === 'all' || libState.source === 'wiki') jobs.push(['Викитека', searchWiki(q)]);
  const settled = await Promise.allSettled(jobs.map(j => j[1]));
  if (!document.getElementById('lib-results')) return;
  let html = '';
  settled.forEach((res, i) => {
    const label = jobs[i][0];
    if (res.status !== 'fulfilled' || !res.value.length) return;
    html += `<div class="section-head"><h2>${label}</h2></div>` + res.value.map((item, idx) => `
      <div class="lib-card anim" style="--d:${Math.min(idx,8)*0.04}s">
        ${item.coverUrl ? `<img class="lib-cover" src="${esc(item.coverUrl)}" alt="" loading="lazy" onerror="this.remove()">` : `<div class="lib-cover lib-cover-empty">${ICONS.catalog}</div>`}
        <div class="meta">
          <h3>${esc(item.title)}</h3>
          <p>${esc([item.author, item.year].filter(Boolean).join(' · '))}</p>
          ${item.summary ? `<p class="lib-summary">${esc(item.summary.slice(0, 260))}…</p>` : ''}
          ${item.snippet ? `<p class="lib-summary">${esc(item.snippet.slice(0, 200))}</p>` : ''}
          <div class="lib-actions">
            ${item.kind === 'arxiv' && item.pdfUrl ? `<button class="chip on" data-pdf="${esc(item.pdfUrl)}">Открыть PDF</button>` : ''}
            ${(item.kind === 'ia' || (item.kind === 'ol' && item.iaId)) ? `<button class="chip on" data-read-ia="${i}:${idx}">Читать в приложении</button>` : ''}
            ${item.kind === 'wiki' ? `<button class="chip on" data-read-wiki="${i}:${idx}">Читать в приложении</button>` : ''}
            ${item.kind === 'ol' && item.pageUrl ? `<button class="chip" data-page="${esc(item.pageUrl)}">Страница книги</button>` : ''}
          </div>
        </div>
      </div>`).join('');
    box._groups = box._groups || {};
    box._groups[i] = res.value;
  });
  box.innerHTML = html || `<div class="empty">Ничего не нашлось. Попробуй запрос на английском для зарубежных библиотек.</div>`;
  box.querySelectorAll('[data-pdf]').forEach(b => b.addEventListener('click', () => openExternal(b.dataset.pdf)));
  box.querySelectorAll('[data-page]').forEach(b => b.addEventListener('click', () => openExternal(b.dataset.page)));
  box.querySelectorAll('[data-read-ia]').forEach(b => b.addEventListener('click', () => {
    const [g, idx] = b.dataset.readIa.split(':').map(Number);
    downloadFromIA(box._groups[g][idx], b);
  }));
  box.querySelectorAll('[data-read-wiki]').forEach(b => b.addEventListener('click', async () => {
    const [g, idx] = b.dataset.readWiki.split(':').map(Number);
    const item = box._groups[g][idx];
    b.disabled = true; b.textContent = 'Скачиваю…';
    try {
      const url = 'https://ru.wikisource.org/w/api.php?action=query&format=json&prop=extracts&explaintext=1&titles='
        + encodeURIComponent(item.title);
      const data = JSON.parse(await nativeFetch(url));
      const page = Object.values(data.query.pages)[0];
      if (!page.extract || page.extract.length < 200) throw new Error('short');
      await saveAndOpenBook({
        id:'ext:wiki:' + item.title, title:item.title, author:'Викитека', year:'',
        genre:'Библиотека', lang:'ru', minutes:Math.max(1, Math.round(page.extract.split(/\s+/).length / 170)),
        coverUrl:'', blurb:'', source:'Викитека',
      }, parsePlainText(page.extract));
    } catch(e) {
      b.disabled = false; b.textContent = 'Читать в приложении';
      toast('Не удалось получить текст из Викитеки');
    }
  }));
}
'''
rep("/* ---------- sheet ---------- */", libraries.strip() + "\n\n/* ---------- sheet ---------- */")
rep("else if (parts[0] === 'search') screenSearch();",
    "else if (parts[0] === 'search') screenSearch();\n  else if (parts[0] === 'libraries') screenLibraries();")
# init: load downloaded books before first route
rep("window.addEventListener('hashchange', route);\nroute();",
    "window.addEventListener('hashchange', route);\nloadExtBooks().then(route);")

p.write_text(s)
print('patched v1.4')
