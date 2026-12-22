#!/usr/bin/env python3
import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
p = root / 'assets/www/app.js'
s = p.read_text()
def rep(old, new):
    global s
    assert old in s, 'NOT FOUND: ' + old[:90]
    s = s.replace(old, new, 1)

# auto theme by time of day
rep("function applyTheme(){ document.body.dataset.theme = state.settings.theme; }",
"""function applyTheme(){
  let theme = state.settings.theme;
  if (state.settings.autoTheme) {
    const h = new Date().getHours();
    theme = (h >= 7 && h < 20) ? 'paper' : 'night';
  }
  document.body.dataset.theme = theme;
}""")

# warmth overlay + reader active + volume keys
rep("""async function screenReader(id, chapterIdx){
  document.body.classList.add('reader-mode');""",
"""async function screenReader(id, chapterIdx){
  document.body.classList.add('reader-mode');
  if (window.Android && Android.setReaderActive) Android.setReaderActive(true);""")
rep("""  function cleanup(){ if (readerCleanup) { readerCleanup(); readerCleanup = null; } }""",
"""  function cleanup(){
    if (readerCleanup) { readerCleanup(); readerCleanup = null; }
    if (window.Android && Android.setReaderActive) Android.setReaderActive(false);
    window.onVolumeKey = null;
  }
  window.onVolumeKey = dir => {
    const body = document.getElementById('rbody');
    if (!body) return;
    if (state.settings.readerMode === 'pages') {
      body.scrollBy({left: (dir === 'down' ? 1 : -1) * body.clientWidth, behavior:'smooth'});
    } else {
      window.scrollBy({top: (dir === 'down' ? 1 : -1) * window.innerHeight * 0.85, behavior:'smooth'});
    }
  };""")
rep("""      <div class="reader-progress" id="rprog" style="width:0%"></div>""",
"""      <div class="warmth" style="opacity:${(s.warmth || 0) / 100}"></div>
      <div class="reader-progress" id="rprog" style="width:0%"></div>""")

# settings: warmth slider + auto theme
rep("""    <div class="set-row"><label>Режим чтения</label>
      ${seg('readerMode', [['scroll','Прокрутка'],['pages','Страницы']], s.readerMode || 'scroll')}</div>`;""",
"""    <div class="set-row"><label>Режим чтения</label>
      ${seg('readerMode', [['scroll','Прокрутка'],['pages','Страницы']], s.readerMode || 'scroll')}</div>
    <div class="set-row"><label>Тёплый фильтр для глаз · <span class="range-val" id="warm-val">${s.warmth || 0}%</span></label>
      <input type="range" id="warm" min="0" max="45" step="5" value="${s.warmth || 0}"></div>
    <div class="set-row"><label>Тема по времени суток</label>
      ${seg('autoTheme', [['','Вручную'],['1','Авто: день/ночь']], s.autoTheme ? '1' : '')}</div>`;""")
rep("""      state.settings[name] = name === 'leading' ? +b.dataset.val : b.dataset.val;""",
"""      state.settings[name] = name === 'leading' ? +b.dataset.val
        : name === 'autoTheme' ? !!b.dataset.val : b.dataset.val;
      if (name === 'autoTheme') applyTheme();""")
# bind warmth slider next to font size binding
m_anchor = "  const fs = root.querySelector('#fs');"
assert m_anchor in s
rep(m_anchor, """  const warm = root.querySelector('#warm');
  if (warm) warm.addEventListener('input', () => {
    state.settings.warmth = +warm.value; save();
    const v = root.querySelector('#warm-val'); if (v) v.textContent = warm.value + '%';
    const overlay = document.querySelector('.warmth');
    if (overlay) overlay.style.opacity = warm.value / 100;
  });
""" + m_anchor)

# delete downloaded book from book page
rep("""    <div class="section-head"><h2>Главы</h2></div>""",
"""    ${id.startsWith('ext:') ? '<button class="danger" id="delete-ext">Удалить скачанную книгу с устройства</button>' : ''}
    <div class="section-head"><h2>Главы</h2></div>""")
rep("""  document.getElementById('read-btn').addEventListener('click', () =>""",
"""  const delBtn = document.getElementById('delete-ext');
  if (delBtn) delBtn.addEventListener('click', async () => {
    if (!confirm('Удалить эту книгу с устройства? Прогресс чтения тоже удалится.')) return;
    const db = await idb();
    await new Promise(resolve => {
      const tx = db.transaction('books','readwrite');
      tx.objectStore('books').delete(id);
      tx.oncomplete = resolve; tx.onerror = resolve;
    });
    delete extBooks[id];
    delete state.progress[id];
    save(); toast('Книга удалена'); go('#/');
  });
  document.getElementById('read-btn').addEventListener('click', () =>""")

# recent searches
rep("""  if (searchQuery.trim()) runSearch(searchQuery);
  else document.getElementById('search-results').innerHTML =
    `<div class="empty"><span class="big">${ICONS.search}</span>Начни вводить — покажу книги и места в тексте.</div>`;""",
"""  if (searchQuery.trim()) runSearch(searchQuery);
  else {
    const recent = state.recentSearches || [];
    document.getElementById('search-results').innerHTML = recent.length
      ? `<div class="section-head"><h2>Недавние запросы</h2></div>
         <div class="chips">${recent.map(q => `<button class="chip" data-recent="${esc(q)}">${esc(q)}</button>`).join('')}</div>`
      : `<div class="empty"><span class="big">${ICONS.search}</span>Начни вводить — покажу книги и места в тексте.</div>`;
    document.querySelectorAll('[data-recent]').forEach(b => b.addEventListener('click', () => {
      searchQuery = b.dataset.recent;
      input.value = searchQuery;
      runSearch(searchQuery);
    }));
  }""")
rep("""  const bookHits = BOOKS.filter(b => bookHaystack(b).includes(norm(q)));""",
"""  state.recentSearches = [raw.trim(), ...(state.recentSearches || []).filter(x => x !== raw.trim())].slice(0, 8);
  save();
  const bookHits = [...BOOKS, ...Object.values(extBooks)].filter(b => bookHaystack(b).includes(norm(q)));""")

# catalog sort
rep("let catalogFilter = {q:'', genre:'Все'};",
    "let catalogFilter = {q:'', genre:'Все', sort:'default'};")
rep("""    <div class="chips">${genres.map(g =>
      `<button class="chip ${catalogFilter.genre===g?'on':''}" data-genre="${g}">${g}</button>`).join('')}</div>""",
"""    <div class="chips">${genres.map(g =>
      `<button class="chip ${catalogFilter.genre===g?'on':''}" data-genre="${g}">${g}</button>`).join('')}</div>
    <div class="chips">${[['default','Сначала мои'],['title','По названию'],['author','По автору'],['short','Сначала короткие'],['long','Сначала длинные']].map(([v,label]) =>
      `<button class="chip ghost-chip ${catalogFilter.sort===v?'on':''}" data-sort="${v}">${label}</button>`).join('')}</div>""")
rep("""  drawGrid();
  function drawGrid(){""",
"""  document.querySelectorAll('[data-sort]').forEach(b => b.addEventListener('click', () => {
    catalogFilter.sort = b.dataset.sort;
    document.querySelectorAll('[data-sort]').forEach(x => x.classList.toggle('on', x === b));
    drawGrid();
  }));
  drawGrid();
  function drawGrid(){""")
rep("""    const grid = document.getElementById('catalog-grid');""",
"""    if (catalogFilter.sort === 'title') visible.sort((a,b) => a.title.localeCompare(b.title));
    else if (catalogFilter.sort === 'author') visible.sort((a,b) => a.author.localeCompare(b.author));
    else if (catalogFilter.sort === 'short') visible.sort((a,b) => a.minutes - b.minutes);
    else if (catalogFilter.sort === 'long') visible.sort((a,b) => b.minutes - a.minutes);
    const grid = document.getElementById('catalog-grid');""")
# catalog includes downloaded books
rep("    const visible = BOOKS.filter(b => {",
    "    const visible = [...BOOKS, ...Object.values(extBooks)].filter(b => {")

p.write_text(s)
print('patched v1.6')
