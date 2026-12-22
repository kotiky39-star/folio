#!/usr/bin/env python3
import pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
p = root / 'assets/www/app.js'
s = p.read_text()
def rep(old, new):
    global s
    assert old in s, 'NOT FOUND: ' + old[:90]
    s = s.replace(old, new, 1)

# header search goes to real search screen
rep("if (b) b.addEventListener('click', () => go('#/catalog'));",
    "if (b) b.addEventListener('click', () => go('#/search'));")

# --- modern app-like home ---
home = r'''
function shelfHTML(title, books, link){
  if (!books.length) return '';
  return `<div class="section-head"><h2>${title}</h2>${link?`<button data-go="${link}">Все</button>`:''}</div>
    <div class="shelf">${books.map((b,i) => `
      <button class="shelf-item pop" style="--d:${(i%6)*0.055}s" data-book="${b.id}">${coverHTML(b,'md')}
        <p><b>${esc(b.title)}</b><span>${esc(b.author)}</span></p></button>`).join('')}
    </div>`;
}
function screenHome(){
  document.body.classList.remove('reader-mode');
  renderTabs('#/');
  const recent = recentBook();
  const favs = state.favorites.map(byId).filter(Boolean);
  const started = BOOKS.filter(b => state.progress[b.id]);
  const shelf = [...new Map([...started, ...favs].map(b => [b.id,b])).values()];
  const quote = QUOTES[new Date().getDate() % QUOTES.length];
  const totalMarks = Object.values(state.bookmarks).reduce((n,a) => n + a.length, 0);
  let html = headerHTML();
  html += `
    <button class="searchbar anim" id="home-search">${ICONS.search}
      <span>Поиск книг, авторов и текста…</span></button>
    <div class="banner anim" style="--d:.06s"><canvas id="hero-canvas"></canvas>
      <div class="banner-text">
        <span class="eyebrow">библиотека · офлайн</span>
        <h1>${BOOKS.length} книг классики</h1>
        <p>Русская и зарубежная, с настоящими обложками</p>
      </div>
      <span class="banner-spark">${ICONS.sparkle}</span>
    </div>`;
  if (recent) {
    const pr = state.progress[recent.id];
    const pct = progressPct(recent, chapterCounts[recent.id]);
    html += `<button class="continue-card anim" style="--d:.1s" data-book="${recent.id}" data-read="1">
      ${coverHTML(recent,'sm')}
      <span class="meta">
        <span class="eyebrow">Продолжить чтение</span>
        <h3>${esc(recent.title)}</h3>
        <p>${esc(recent.author)} · глава ${(pr.chapter||0)+1} из ${chapterCounts[recent.id]} · прочитано ${pct}%</p>
        <span class="progress"><i style="width:${pct}%"></i></span>
      </span>
    </button>`;
  }
  html += shelfHTML('Моя полка', shelf, '#/marks');
  html += shelfHTML('Зарубежная классика', BOOKS.filter(b => b.lang === 'en'), '#/catalog');
  html += shelfHTML('Русская классика', BOOKS.filter(b => b.lang === 'ru'), '#/catalog');
  html += `<div class="quote anim"><p>${esc(quote.text)}</p><cite>${esc(quote.cite)}</cite></div>
    <div class="stat-row">
      <div class="stat"><b>${BOOKS.length}</b><span>книг офлайн</span></div>
      <div class="stat"><b>${started.length}</b><span>начато читать</span></div>
      <div class="stat"><b>${totalMarks}</b><span>закладок</span></div>
    </div>`;
  app.innerHTML = html;
  bindHeader(); bindBookButtons(); startHero();
  document.getElementById('home-search').addEventListener('click', () => go('#/search'));
  document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => go(b.dataset.go)));
}
'''
s = re.sub(r"function screenHome\(\)\{.*?\n\}\n(?=function bindBookButtons)",
           home.strip() + "\n", s, flags=re.S)
assert 'searchbar' in s

# --- catalog filters: Russian / foreign ---
rep("const genres = ['Все','Рассказ','Повесть','Роман','Сказка','English'];",
    "const genres = ['Все','Русская','Зарубежная','Рассказ','Повесть','Роман','Сказка'];")
rep("""      if (catalogFilter.genre === 'English' && b.lang !== 'en') return false;
      if (!['Все','English'].includes(catalogFilter.genre) && b.genre !== catalogFilter.genre) return false;""",
"""      if (catalogFilter.genre === 'Зарубежная' && b.lang !== 'en') return false;
      if (catalogFilter.genre === 'Русская' && b.lang !== 'ru') return false;
      if (!['Все','Русская','Зарубежная'].includes(catalogFilter.genre) && b.genre !== catalogFilter.genre) return false;""")
rep("<p class=\"lede\">Классика общественного достояния. Все тексты уже на устройстве.</p>",
    "<p class=\"lede\">${BOOKS.length} книг: русская и зарубежная классика. Все тексты уже на устройстве.</p>")

# --- full-text search screen ---
search_screen = r'''
/* ---------- search: books + full text ---------- */
let searchQuery = '';
function screenSearch(){
  document.body.classList.remove('reader-mode');
  renderTabs('#/catalog');
  app.innerHTML = `
    <div class="back-row"><button class="back-btn" id="back">${ICONS.back} Назад</button></div>
    <h1 class="page">Поиск</h1>
    <p class="lede">Ищет по названиям, авторам и внутри текстов всех ${BOOKS.length} книг.</p>
    <div class="search">${ICONS.search}<input id="sq" type="search" placeholder="Например: нос, Darcy, вампир…"
      value="${esc(searchQuery)}" autocomplete="off"></div>
    <div id="search-results"></div>`;
  document.getElementById('back').addEventListener('click', () => history.back());
  const input = document.getElementById('sq');
  let timer = 0;
  input.addEventListener('input', () => {
    searchQuery = input.value;
    clearTimeout(timer);
    timer = setTimeout(() => runSearch(searchQuery), 280);
  });
  setTimeout(() => input.focus(), 60);
  if (searchQuery.trim()) runSearch(searchQuery);
  else document.getElementById('search-results').innerHTML =
    `<div class="empty"><span class="big">${ICONS.search}</span>Начни вводить — покажу книги и места в тексте.</div>`;
}
async function runSearch(raw){
  const box = document.getElementById('search-results');
  if (!box) return;
  const q = raw.trim().toLowerCase();
  if (q.length < 2) { box.innerHTML = ''; return; }
  const bookHits = BOOKS.filter(b =>
    (b.title + ' ' + b.author + ' ' + b.genre).toLowerCase().includes(q));
  box.innerHTML = `<p class="loading">Ищем по текстам…</p>`;
  const textHits = [];
  for (const book of BOOKS) {
    try {
      const data = await loadBook(book.id);
      data.chapters.forEach((ch, ci) => {
        ch.paragraphs.forEach((para, pi) => {
          const idx = para.toLowerCase().indexOf(q);
          if (idx >= 0 && textHits.length < 40) {
            const from = Math.max(0, idx - 55);
            textHits.push({book, chapter: ci, ratio: ch.paragraphs.length ? pi / ch.paragraphs.length : 0,
              chapterTitle: chapterLabel(ch.title),
              snippet: (from ? '…' : '') + para.slice(from, idx + q.length + 75) + '…'});
          }
        });
      });
    } catch(e) {}
  }
  if (!document.getElementById('search-results')) return;
  let html = '';
  if (bookHits.length) {
    html += `<div class="section-head"><h2>Книги</h2></div><div class="grid">${bookHits.map((b,i) => `
      <button class="book-card pop" style="--d:${i*0.05}s" data-book="${b.id}">${coverHTML(b,'md')}
        <h3>${esc(b.title)}</h3><p>${esc(b.author)}, ${b.year}</p></button>`).join('')}</div>`;
  }
  if (textHits.length) {
    html += `<div class="section-head"><h2>В тексте</h2></div>` + textHits.map((h,i) => `
      <div class="mark-row anim" style="--d:${Math.min(i,8)*0.04}s" data-hit="${h.book.id}:${h.chapter}:${h.ratio}">
        ${coverHTML(h.book,'sm')}
        <div class="meta"><h3>${esc(h.book.title)}</h3>
        <p>${esc(h.chapterTitle)}<br>${esc(h.snippet)}</p></div>
      </div>`).join('');
  }
  box.innerHTML = html || `<div class="empty">Ничего не нашлось по запросу «${esc(raw.trim())}».</div>`;
  bindBookButtons();
  box.querySelectorAll('[data-hit]').forEach(el => el.addEventListener('click', () => {
    const [id, ch, ratio] = el.dataset.hit.split(':');
    state.progress[id] = {chapter:+ch, ratio:+ratio, updated:Date.now()};
    save(); go(`#/read/${id}/${ch}`);
  }));
}
'''
rep("/* ---------- sheet ---------- */", search_screen.strip() + "\n\n/* ---------- sheet ---------- */")
rep("else if (parts[0] === 'catalog') screenCatalog();",
    "else if (parts[0] === 'catalog') screenCatalog();\n  else if (parts[0] === 'search') screenSearch();")

# --- settings: updates + about ---
rep("""    <div class="section-head"><h2>О приложении</h2></div>
    <p class="about">«Свеча» — маленькая офлайн-библиотека классики. Все девять книг уже внутри,
    приложение не ходит в интернет и не просит аккаунт. Прогресс чтения, закладки и настройки
    хранятся только на этом телефоне.</p>""",
"""    <div class="section-head"><h2>Обновления</h2></div>
    <div class="update-card">
      <div class="meta"><b>«Свеча» <span id="app-version">1.2</span></b>
      <p id="update-status">Нажми кнопку — приложение проверит, есть ли новая версия, скачает её и предложит установить.</p></div>
      <button class="btn update-btn" id="check-update">${ICONS.download}<span>Проверить обновление</span></button>
    </div>
    <div class="section-head"><h2>О приложении</h2></div>
    <p class="about">«Свеча» — офлайн-библиотека классики: ${BOOKS.length} книг русской и зарубежной
    литературы с настоящими обложками. Тексты и обложки уже внутри, интернет нужен только для
    проверки обновлений. Прогресс чтения, закладки и настройки хранятся только на этом телефоне.
    Обложки — Open Library, тексты — Викитека и Project Gutenberg.</p>""")
rep("""  bindHeader();
  bindSettings(document.getElementById('settings-box'));""",
"""  bindHeader();
  bindSettings(document.getElementById('settings-box'));
  bindUpdater();""")

updater = r'''
/* ---------- self-update (native bridge) ---------- */
function bindUpdater(){
  const btn = document.getElementById('check-update');
  const status = document.getElementById('update-status');
  const verEl = document.getElementById('app-version');
  if (window.Android && Android.getVersion) {
    try { verEl.textContent = Android.getVersion().split('|')[1]; } catch(e) {}
  }
  window.onUpdateResult = (json) => {
    let r; try { r = JSON.parse(json); } catch(e) { r = {status:'error'}; }
    btn.disabled = false;
    if (r.status === 'latest') {
      status.textContent = 'У тебя последняя версия. Обновлений нет.';
      toast('Обновлений нет');
    } else if (r.status === 'available') {
      status.textContent = `Доступна версия ${r.versionName}. ${r.notes || ''} Нажми ещё раз, чтобы скачать и установить.`;
      btn.querySelector('span').textContent = 'Скачать и установить ' + r.versionName;
      btn.onclick = () => {
        btn.disabled = true;
        status.textContent = 'Скачиваю обновление…';
        if (window.Android && Android.downloadUpdate) Android.downloadUpdate(r.apkUrl);
      };
    } else if (r.status === 'downloading') {
      status.textContent = 'Скачиваю обновление… ' + (r.percent || 0) + '%';
    } else if (r.status === 'installing') {
      status.textContent = 'Скачано. Подтверди установку в окне Android.';
      btn.disabled = false;
    } else if (r.status === 'not_configured') {
      status.textContent = 'Канал обновлений ещё не подключён: Скифу нужно один раз подключить хранилище (Google Drive или GitHub), куда он будет заливать новые версии.';
    } else {
      status.textContent = 'Не удалось проверить обновление. Проверь интернет и попробуй ещё раз.';
    }
  };
  btn.addEventListener('click', () => {
    if (btn.onclick) return; // second tap handled by onclick (download)
    if (window.Android && Android.checkUpdate) {
      btn.disabled = true;
      status.textContent = 'Проверяю обновления…';
      Android.checkUpdate();
    } else {
      status.textContent = 'Проверка обновлений работает в установленном приложении.';
    }
  });
}
'''
rep("/* ---------- sheet ---------- */", updater.strip() + "\n\n/* ---------- sheet ---------- */")

p.write_text(s)
print('patched part 2')
