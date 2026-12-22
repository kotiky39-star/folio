#!/usr/bin/env python3
import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
p = root / 'assets/www/app.js'
s = p.read_text()
def rep(old, new):
    global s
    assert old in s, 'NOT FOUND: ' + old[:90]
    s = s.replace(old, new, 1)

# recommendations + collections on home
rep("  html += shelfHTML('Моя полка', shelf, '#/marks');",
"""  html += shelfHTML('Моя полка', shelf, '#/marks');
  const readIds = new Set([...Object.keys(state.progress), ...state.favorites]);
  const likedGenres = {};
  [...readIds].map(byId).filter(Boolean).forEach(b => likedGenres[b.genre] = (likedGenres[b.genre]||0)+1);
  const recommended = BOOKS.filter(b => !readIds.has(b.id))
    .sort((a,b) => (likedGenres[b.genre]||0) - (likedGenres[a.genre]||0)).slice(0, 8);
  if (recommended.length) html += shelfHTML('Что почитать дальше', recommended, '#/libraries');
  Object.entries(state.collections || {}).forEach(([name, ids]) => {
    const books = ids.map(byId).filter(Boolean);
    if (books.length) html += shelfHTML('Коллекция · ' + name, books, '#/catalog');
  });""")

# collection + follow author buttons on book page
rep("""    ${id.startsWith('ext:') ? '<button class="danger" id="delete-ext">Удалить скачанную книгу с устройства</button>' : ''}""",
"""    <div class="actions">
      <button class="btn ghost" id="add-collection" style="flex:1">В коллекцию</button>
      <button class="btn ghost" id="follow-author" style="flex:1">${(state.followedAuthors||[]).includes(book.author) ? 'Вы подписаны на автора' : 'Подписаться на автора'}</button>
    </div>
    ${id.startsWith('ext:ia:') ? '<div id="illustrations"></div>' : ''}
    ${id.startsWith('ext:') ? '<button class="danger" id="delete-ext">Удалить скачанную книгу с устройства</button>' : ''}""")
rep("""  const delBtn = document.getElementById('delete-ext');""",
"""  document.getElementById('add-collection').addEventListener('click', () => {
    const name = prompt('Название коллекции:', 'Мои книги');
    if (!name) return;
    state.collections = state.collections || {};
    state.collections[name] = [...new Set([...(state.collections[name] || []), id])];
    save(); toast('Добавлено в коллекцию «' + name + '»');
  });
  document.getElementById('follow-author').addEventListener('click', e => {
    state.followedAuthors = state.followedAuthors || [];
    const i = state.followedAuthors.indexOf(book.author);
    if (i >= 0) state.followedAuthors.splice(i, 1);
    else state.followedAuthors.push(book.author);
    save(); screenBook(id);
  });
  const illBox = document.getElementById('illustrations');
  if (illBox) {
    const iaId = id.slice('ext:ia:'.length);
    nativeFetch('https://archive.org/metadata/' + iaId).then(raw => {
      const meta = JSON.parse(raw);
      const images = (meta.files || [])
        .filter(f => /\\.(jpe?g|png)$/i.test(f.name) && !/thumb/i.test(f.name))
        .slice(0, 12);
      if (!images.length || !document.getElementById('illustrations')) return;
      illBox.innerHTML = '<div class="section-head"><h2>Иллюстрации издания</h2></div>' +
        '<div class="ill-row">' + images.map(f =>
          `<img src="https://archive.org/download/${iaId}/${encodeURIComponent(f.name)}" loading="lazy" alt="">`).join('') + '</div>';
    }).catch(() => {});
  }
  const delBtn = document.getElementById('delete-ext');""")

# parallel text toggle
rep("""        ${book.lang==='en' ? `<button class="icon-btn lang-btn" id="r-lang" aria-label="Язык текста">${langMode==='ru'?'EN':'RU'}</button>` : ''}""",
"""        ${book.lang==='en' ? `<button class="icon-btn lang-btn" id="r-lang" aria-label="Язык текста">${langMode==='ru'?'EN':'RU'}</button>
        <button class="icon-btn lang-btn" id="r-parallel" aria-label="Параллельный текст">⇄</button>` : ''}""")
rep("""  let langMode = (book.lang === 'en' && state.readerLang[id] === 'ru') ? 'ru' : 'en';""",
"""  let langMode = (book.lang === 'en' && state.readerLang[id] === 'ru') ? 'ru' : 'en';
  let parallel = !!(state.parallelText || {})[id];""")
rep("""        ${(langMode==='ru' && cachedTranslation(chapter) ? cachedTranslation(chapter) : ch.paragraphs).map((p,i) => {""",
"""        ${(parallel && cachedTranslation(chapter)
          ? ch.paragraphs.flatMap((p,i) => [p, cachedTranslation(chapter)[i] || ''])
          : (langMode==='ru' && cachedTranslation(chapter) ? cachedTranslation(chapter) : ch.paragraphs)).map((p,i) => {""")
rep("""    const langBtn = document.getElementById('r-lang');""",
"""    const parallelBtn = document.getElementById('r-parallel');
    if (parallelBtn) parallelBtn.addEventListener('click', async () => {
      if (!cachedTranslation(chapter)) {
        parallelBtn.disabled = true; parallelBtn.textContent = '…';
        try {
          const translated = await translateParagraphs(data.chapters[chapter].paragraphs);
          trCache[chapter] = translated;
          try { localStorage.setItem(trKey(chapter), JSON.stringify(translated)); } catch(e) {}
        } catch(e) { toast('Нужен интернет для перевода'); parallelBtn.disabled = false; parallelBtn.textContent = '⇄'; return; }
      }
      parallel = !parallel;
      state.parallelText = state.parallelText || {};
      state.parallelText[id] = parallel; save();
      render(ratioNow());
      toast(parallel ? 'Параллельный текст включён' : 'Параллельный текст выключен');
    });
    const langBtn = document.getElementById('r-lang');""")

# dictionary: speak + flashcards; ask Skif in selection bar
rep("""        <button id="sel-translate">Перевод</button>""",
"""        <button id="sel-translate">Перевод</button>
        <button id="sel-ask">Спросить Скифа</button>""")
rep("""        sheet.innerHTML = `<div class="grab"></div><h3>Перевод</h3>
          <p class="dict-src">${esc(selectedText)}</p><p class="dict-tr">${esc(text)}</p>`;""",
"""        sheet.innerHTML = `<div class="grab"></div><h3>Перевод</h3>
          <p class="dict-src">${esc(selectedText)}</p><p class="dict-tr">${esc(text)}</p>
          <div class="chips">
            <button class="chip on" id="dict-speak">Прослушать</button>
            <button class="chip on" id="dict-card">В карточки слов</button>
          </div>`;
        sheet.querySelector('#dict-speak').addEventListener('click', () => {
          if (window.Android && Android.speak) Android.speak(selectedText);
        });
        sheet.querySelector('#dict-card').addEventListener('click', () => {
          state.cards = state.cards || [];
          state.cards.unshift({id:Date.now(), word:selectedText, translation:text, known:false});
          save(); toast('Слово добавлено в карточки');
        });""")
rep("""    document.getElementById('sel-translate').addEventListener('click', async () => {""",
"""    document.getElementById('sel-ask').addEventListener('click', () => {
      const text = `Скиф, объясни этот фрагмент из книги «${book.title}», глава ${chapter+1}:\\n\\n«${selectedText}»`;
      if (window.Android && Android.shareText) Android.shareText('Вопрос Скифу', text);
      else toast('Доступно в приложении');
    });
    document.getElementById('sel-translate').addEventListener('click', async () => {""")

# flashcards screen + entry in marks
cards_screen = r'''
function screenCards(){
  document.body.classList.remove('reader-mode');
  renderTabs('#/marks');
  const cards = state.cards || [];
  let idx = 0, flipped = false;
  function draw(){
    const card = cards[idx];
    app.innerHTML = `
      <div class="back-row"><button class="back-btn" id="back">${ICONS.back} Назад</button></div>
      <h1 class="page">Карточки слов</h1>
      <p class="lede">${cards.length ? `Карточка ${idx+1} из ${cards.length} · знаю: ${cards.filter(c=>c.known).length}` : 'Пока пусто. Выдели слово в книге и нажми «В карточки слов» в переводе.'}</p>
      ${card ? `<button class="flashcard" id="flip">
          <span>${flipped ? esc(card.translation) : esc(card.word)}</span>
          <small>${flipped ? 'перевод' : 'нажми, чтобы перевернуть'}</small>
        </button>
        <div class="actions">
          <button class="btn ghost" id="card-unknown" style="flex:1">Ещё учу</button>
          <button class="btn" id="card-known" style="flex:1">Знаю</button>
        </div>` : ''}`;
    document.getElementById('back').addEventListener('click', () => history.back());
    if (!card) return;
    document.getElementById('flip').addEventListener('click', () => { flipped = !flipped; draw(); });
    const next = known => {
      card.known = known; save();
      idx = (idx + 1) % cards.length; flipped = false; draw();
    };
    document.getElementById('card-known').addEventListener('click', () => next(true));
    document.getElementById('card-unknown').addEventListener('click', () => next(false));
  }
  draw();
}
'''
rep("/* ---------- sheet ---------- */", cards_screen.strip() + "\n\n/* ---------- sheet ---------- */")
rep("else if (parts[0] === 'stats') screenStats();",
    "else if (parts[0] === 'stats') screenStats();\n  else if (parts[0] === 'cards') screenCards();")
rep("""  let html = headerHTML() + `<h1 class="page">Закладки</h1>
    <p class="lede">Места, к которым хочется вернуться, и избранные книги.</p>`;""",
"""  let html = headerHTML() + `<h1 class="page">Закладки</h1>
    <p class="lede">Места, к которым хочется вернуться, и избранные книги.</p>
    <button class="lib-entry" id="cards-entry">${ICONS.sparkle}
      <span class="meta"><b>Карточки слов</b><span>${(state.cards||[]).length} слов для повторения</span></span>
      <span class="lib-arrow">${ICONS.back}</span></button>`;""")
rep("""  const exportBtn = document.getElementById('export-quotes');""",
"""  document.getElementById('cards-entry').addEventListener('click', () => go('#/cards'));
  const exportBtn = document.getElementById('export-quotes');""")

# quote tags + export image
rep("""        <p class="quote-src">${book ? esc(book.title) + ' · ' : ''}глава ${h.chapter+1}</p>""",
"""        <p class="quote-src">${book ? esc(book.title) + ' · ' : ''}глава ${h.chapter+1}${h.tag ? ' · #' + esc(h.tag) : ''}</p>
        <div class="lib-actions">
          <button class="chip" data-tag-hl="${h.id}">Тег</button>
          <button class="chip" data-img-hl="${h.id}">Картинкой</button>
        </div>""")
rep("""  document.querySelectorAll('[data-del-hl]').forEach(b => b.addEventListener('click', () => {""",
"""  document.querySelectorAll('[data-tag-hl]').forEach(b => b.addEventListener('click', () => {
    const h = (state.highlights || []).find(x => x.id === +b.dataset.tagHl);
    if (!h) return;
    h.tag = prompt('Тег для цитаты:', h.tag || '') || '';
    save(); screenMarks();
  }));
  document.querySelectorAll('[data-img-hl]').forEach(b => b.addEventListener('click', () => {
    const h = (state.highlights || []).find(x => x.id === +b.dataset.imgHl);
    if (!h) return;
    const book = byId(h.bookId);
    if (window.Android && Android.shareQuoteImage) {
      Android.shareQuoteImage('Свеча · ' + (book ? book.title : ''), '«' + h.text + '»');
    }
  }));
  document.querySelectorAll('[data-del-hl]').forEach(b => b.addEventListener('click', () => {""")

# full-text search includes downloaded books
rep("  for (const book of BOOKS) {\n    try {\n      const data = await loadBook(book.id);",
    "  for (const book of [...BOOKS, ...Object.values(extBooks)]) {\n    try {\n      const data = await loadBook(book.id);")

# offline packs + followed authors in libraries
rep("""    <div id="lib-results"></div>`;""",
"""    <div class="chips">
      <button class="chip on" data-pack="collection:gutenberg AND language:rus">Офлайн-пак: русская классика</button>
      <button class="chip on" data-pack="collection:gutenberg AND subject:science">Офлайн-пак: наука</button>
      <button class="chip on" data-pack="collection:gutenberg AND subject:children">Офлайн-пак: детская</button>
      ${(state.followedAuthors||[]).length ? '<button class="chip" id="check-authors">Новое у любимых авторов</button>' : ''}
    </div>
    <div id="lib-results"></div>`;""")
rep("""  if (libState.q.trim()) runLibrarySearch();""",
"""  document.querySelectorAll('[data-pack]').forEach(b => b.addEventListener('click', async () => {
    b.disabled = true; b.textContent = 'Скачиваю пак…';
    try {
      const url = 'https://archive.org/advancedsearch.php?q=' + encodeURIComponent(b.dataset.pack)
        + '&fl[]=identifier,title,creator,date,language&sort[]=downloads desc&rows=5&output=json';
      const data = JSON.parse(await nativeFetch(url));
      let done = 0;
      for (const d of data.response.docs || []) {
        if (extBooks['ext:ia:' + d.identifier]) continue;
        const fakeBtn = {disabled:false, textContent:''};
        await downloadFromIA({iaId:d.identifier, title:d.title,
          author:Array.isArray(d.creator) ? d.creator[0] : d.creator,
          year:(d.date||'').slice(0,4), source:'Internet Archive'}, fakeBtn);
        done++;
        b.textContent = 'Скачано книг: ' + done;
        if (location.hash !== '#/libraries') return;
      }
      toast('Офлайн-пак готов: ' + done + ' книг');
    } catch(e) { toast('Не удалось скачать пак'); }
    b.disabled = false;
  }));
  const checkAuthors = document.getElementById('check-authors');
  if (checkAuthors) checkAuthors.addEventListener('click', () => {
    libState.source = 'ia';
    libState.q = (state.followedAuthors || []).join(' OR ');
    input.value = libState.q;
    runLibrarySearch();
  });
  if (libState.q.trim()) runLibrarySearch();""")

p.write_text(s)
print('patched v1.7b')
