#!/usr/bin/env python3
import pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
p = root / 'assets/www/app.js'
s = p.read_text()
def rep(old, new):
    global s
    assert old in s, 'NOT FOUND: ' + old[:90]
    s = s.replace(old, new, 1)

# ---------- stats helpers ----------
rep("/* ---------- helpers ---------- */",
r'''
/* ---------- reading stats ---------- */
function stats(){
  state.stats = state.stats || {days:{}, finished:{}, goal:20};
  return state.stats;
}
function todayKey(offsetDays){
  const d = new Date();
  d.setDate(d.getDate() - (offsetDays || 0));
  return d.toISOString().slice(0,10);
}
function streakDays(){
  const st = stats();
  let n = 0;
  for (let i = 0; i < 365; i++) {
    if ((st.days[todayKey(i)] || 0) >= 60) n++;
    else if (i === 0) continue;
    else break;
  }
  return n;
}
/* ---------- helpers ---------- */''')

# track reading time + finished in reader
rep("""    let saveTimer = 0;""",
"""    const statsTimer = setInterval(() => {
      if (document.hidden) return;
      const st = stats();
      st.days[todayKey()] = (st.days[todayKey()] || 0) + 15;
      save();
    }, 15000);
    let saveTimer = 0;""")
rep("readerCleanup = () => window.removeEventListener('scroll', onScroll);",
    "readerCleanup = () => { window.removeEventListener('scroll', onScroll); clearInterval(statsTimer); };")
rep("""      bar.style.width = total + '%';""",
"""      bar.style.width = total + '%';
      if (total >= 99 && !stats().finished[id]) { stats().finished[id] = Date.now(); save(); }""")

# stats screen + route + home entry
stats_screen = r'''
function screenStats(){
  document.body.classList.remove('reader-mode');
  renderTabs('#/settings');
  const st = stats();
  const todayMin = Math.round((st.days[todayKey()] || 0) / 60);
  const week = [...Array(7)].map((_,i) => {
    const sec = st.days[todayKey(6-i)] || 0;
    const d = new Date(); d.setDate(d.getDate() - (6-i));
    return {label:'вспнвтчпссб'[d.getDay()] || '', min: Math.round(sec/60)};
  });
  const maxMin = Math.max(st.goal, ...week.map(w => w.min), 1);
  const totalMin = Math.round(Object.values(st.days).reduce((a,b) => a+b, 0) / 60);
  const finishedCount = Object.keys(st.finished).length;
  app.innerHTML = `
    <div class="back-row"><button class="back-btn" id="back">${ICONS.back} Назад</button></div>
    <h1 class="page">Статистика чтения</h1>
    <div class="stat-row">
      <div class="stat"><b>${todayMin}</b><span>минут сегодня</span></div>
      <div class="stat"><b>${streakDays()}</b><span>дней подряд</span></div>
      <div class="stat"><b>${finishedCount}</b><span>книг дочитано</span></div>
    </div>
    <div class="section-head"><h2>Неделя</h2></div>
    <div class="week-chart">${week.map(w => `
      <div class="week-col"><span>${w.min || ''}</span>
        <i style="height:${Math.max(4, w.min / maxMin * 110)}px" class="${w.min >= st.goal ? 'goal-hit' : ''}"></i>
        <span>${w.label}</span></div>`).join('')}
    </div>
    <p class="lede">Цель: ${st.goal} минут в день. Всего прочитано за всё время: ${totalMin} минут.</p>
    <div class="set-row"><label>Цель на день</label>
      <div class="seg" id="goal-seg">${[10,20,30,60].map(g =>
        `<button data-goal="${g}" class="${st.goal===g?'on':''}">${g} мин</button>`).join('')}</div>
    </div>`;
  document.getElementById('back').addEventListener('click', () => history.back());
  document.querySelectorAll('[data-goal]').forEach(b => b.addEventListener('click', () => {
    stats().goal = +b.dataset.goal; save(); screenStats();
  }));
}
'''
rep("/* ---------- sheet ---------- */", stats_screen.strip() + "\n\n/* ---------- sheet ---------- */")
rep("else if (parts[0] === 'libraries') screenLibraries();",
    "else if (parts[0] === 'libraries') screenLibraries();\n  else if (parts[0] === 'stats') screenStats();")
rep("""      <div class="stat"><b>${totalMarks}</b><span>закладок</span></div>
    </div>`;""",
"""      <div class="stat"><b>${totalMarks}</b><span>закладок</span></div>
    </div>
    <button class="lib-entry" id="stats-entry">${ICONS.sparkle}
      <span class="meta"><b>Статистика чтения</b>
      <span>Сегодня ${Math.round((stats().days[todayKey()]||0)/60)} мин · серия ${streakDays()} дн. · цель ${stats().goal} мин</span></span>
      <span class="lib-arrow">${ICONS.back}</span></button>`;""")
rep("document.getElementById('lib-entry').addEventListener('click', () => go('#/libraries'));",
"""document.getElementById('lib-entry').addEventListener('click', () => go('#/libraries'));
  document.getElementById('stats-entry').addEventListener('click', () => go('#/stats'));""")

# ---------- highlights, notes, dictionary ----------
rep("""        ${(langMode==='ru' && cachedTranslation(chapter) ? cachedTranslation(chapter) : ch.paragraphs).map((p,i) => {
          const verse = p.includes('\\n');
          const drop = i === 0 && !verse && p.length > 90;
          return `<p class="${verse?'verse':''} ${drop?'drop':''}">${esc(p)}</p>`;
        }).join('')}""",
"""        ${(langMode==='ru' && cachedTranslation(chapter) ? cachedTranslation(chapter) : ch.paragraphs).map((p,i) => {
          const verse = p.includes('\\n');
          const drop = i === 0 && !verse && p.length > 90;
          let html = esc(p);
          (state.highlights || []).filter(h => h.bookId === id && h.chapter === chapter)
            .forEach(h => {
              const needle = esc(h.text);
              if (needle && html.includes(needle)) html = html.replace(needle, '<mark>' + needle + '</mark>');
            });
          return `<p class="${verse?'verse':''} ${drop?'drop':''}">${html}</p>`;
        }).join('')}""")
rep("""      <div class="reader-bottom"><div class="inner">""",
"""      <div class="sel-bar" id="sel-bar" hidden>
        <button id="sel-highlight">Выделить</button>
        <button id="sel-note">Заметка</button>
        <button id="sel-translate">Перевод</button>
      </div>
      <div class="reader-bottom"><div class="inner">""")
sel_js = r'''
    const selBar = document.getElementById('sel-bar');
    let selectedText = '';
    function onSelection(){
      const sel = window.getSelection();
      selectedText = sel ? sel.toString().trim() : '';
      selBar.hidden = !(selectedText.length >= 2 && selectedText.length <= 600);
    }
    document.addEventListener('selectionchange', onSelection);
    const prevCleanup = readerCleanup;
    readerCleanup = () => { document.removeEventListener('selectionchange', onSelection); if (prevCleanup) prevCleanup(); };
    function addHighlight(withNote){
      if (!selectedText) return;
      const note = withNote ? (prompt('Заметка к цитате:') || '') : '';
      state.highlights = state.highlights || [];
      state.highlights.unshift({id:Date.now(), bookId:id, chapter, text:selectedText, note, created:Date.now()});
      save(); selBar.hidden = true;
      window.getSelection().removeAllRanges();
      toast(withNote ? 'Цитата и заметка сохранены' : 'Цитата выделена');
      render(ratioNow());
    }
    document.getElementById('sel-highlight').addEventListener('click', () => addHighlight(false));
    document.getElementById('sel-note').addEventListener('click', () => addHighlight(true));
    document.getElementById('sel-translate').addEventListener('click', async () => {
      if (!selectedText) return;
      const sheet = openSheet(`<h3>Перевод</h3><p class="dict-src">${esc(selectedText)}</p><p class="loading">Переводим…</p>`);
      try {
        const url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=ru&dt=t&q=' + encodeURIComponent(selectedText);
        const res = await fetch(url);
        const json = await res.json();
        const text = (json[0] || []).map(seg => seg[0]).join('');
        sheet.innerHTML = `<div class="grab"></div><h3>Перевод</h3>
          <p class="dict-src">${esc(selectedText)}</p><p class="dict-tr">${esc(text)}</p>`;
      } catch(e) {
        sheet.innerHTML = `<div class="grab"></div><h3>Перевод</h3><p>Не удалось перевести: нужен интернет.</p>`;
      }
    });
'''
rep("    const langBtn = document.getElementById('r-lang');",
    sel_js.strip() + "\n    const langBtn = document.getElementById('r-lang');")

# marks screen: highlights + export
rep("""  if (favs.length) {""",
"""  const highlights = state.highlights || [];
  if (highlights.length) {
    html += `<div class="section-head"><h2>Цитаты и заметки</h2>
      <button id="export-quotes">Экспорт</button></div>` + highlights.map(h => {
      const book = byId(h.bookId);
      return `<div class="quote-card anim">
        <p>«${esc(h.text)}»</p>
        ${h.note ? `<p class="quote-note">${esc(h.note)}</p>` : ''}
        <p class="quote-src">${book ? esc(book.title) + ' · ' : ''}глава ${h.chapter+1}</p>
        <button class="mark-del" data-del-hl="${h.id}" aria-label="Удалить цитату">✕</button>
      </div>`;
    }).join('');
  }
  if (favs.length) {""")
rep("""  app.innerHTML = html;
  bindHeader();""",
"""  app.innerHTML = html;
  bindHeader();
  document.querySelectorAll('[data-del-hl]').forEach(b => b.addEventListener('click', () => {
    state.highlights = (state.highlights || []).filter(h => h.id !== +b.dataset.delHl);
    save(); screenMarks();
  }));
  const exportBtn = document.getElementById('export-quotes');
  if (exportBtn) exportBtn.addEventListener('click', () => {
    const text = (state.highlights || []).map(h => {
      const book = byId(h.bookId);
      return `«${h.text}»\\n— ${book ? book.title : ''}, глава ${h.chapter+1}` + (h.note ? `\\nЗаметка: ${h.note}` : '');
    }).join('\\n\\n');
    if (window.Android && Android.shareText) Android.shareText('Цитаты из «Свечи»', text);
    else toast('Экспорт доступен в приложении');
  });""", )

# ---------- backup export/import in settings ----------
rep("""    <button class="danger" id="reset">Сбросить прогресс, закладки и настройки</button>`;""",
"""    <div class="section-head"><h2>Резервная копия</h2></div>
    <p class="about">Прогресс, закладки, цитаты и статистика одним файлом. Сохрани его в Google Drive —
    на новом телефоне импортируй обратно, и всё вернётся.</p>
    <div class="actions">
      <button class="btn" id="backup-export">Экспорт копии</button>
      <button class="btn ghost" id="backup-import" style="flex:1">Импорт копии</button>
    </div>
    <input type="file" id="backup-file" accept=".json,.txt,application/json" hidden>
    <button class="danger" id="reset">Сбросить прогресс, закладки и настройки</button>`;""")
rep("""  document.getElementById('reset').addEventListener('click', () => {""",
"""  document.getElementById('backup-export').addEventListener('click', () => {
    const payload = JSON.stringify({app:'svecha', version:1, exportedAt:new Date().toISOString(), state});
    if (window.Android && Android.shareText) Android.shareText('Резервная копия «Свечи»', payload);
    else toast('Экспорт доступен в приложении');
  });
  const backupFile = document.getElementById('backup-file');
  document.getElementById('backup-import').addEventListener('click', () => backupFile.click());
  backupFile.addEventListener('change', async () => {
    const file = backupFile.files[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data.app !== 'svecha' || !data.state) throw new Error('bad file');
      state = Object.assign(defaults(), data.state);
      save(); applyTheme(); toast('Копия импортирована'); screenSettings();
    } catch(e) { toast('Не удалось прочитать файл копии'); }
  });
  document.getElementById('reset').addEventListener('click', () => {""")

# ---------- page mode ----------
rep("""    <div class="set-row"><label>Шрифт текста</label>
      ${seg('font', [['serif','С засечками'],['sans','Без засечек']], s.font)}</div>`;""",
"""    <div class="set-row"><label>Шрифт текста</label>
      ${seg('font', [['serif','С засечками'],['sans','Без засечек']], s.font)}</div>
    <div class="set-row"><label>Режим чтения</label>
      ${seg('readerMode', [['scroll','Прокрутка'],['pages','Страницы']], s.readerMode || 'scroll')}</div>`;""")
rep("""      <article class="reader-body" id="rbody\"""",
"""      <article class="reader-body ${s.readerMode==='pages'?'pages':''}" id="rbody\"""")
rep("""    function ratioNow(){
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return max <= 0 ? 0 : Math.min(1, Math.max(0, window.scrollY / max));
    }""",
"""    function ratioNow(){
      if (state.settings.readerMode === 'pages') {
        const max = body.scrollWidth - body.clientWidth;
        return max <= 0 ? 0 : Math.min(1, Math.max(0, body.scrollLeft / max));
      }
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return max <= 0 ? 0 : Math.min(1, Math.max(0, window.scrollY / max));
    }
    if (state.settings.readerMode === 'pages') {
      body.addEventListener('scroll', onScroll, {passive:true});
      body.addEventListener('click', e => {
        if (window.getSelection().toString().trim()) return;
        const x = e.clientX / window.innerWidth;
        if (x > 0.72) body.scrollBy({left: body.clientWidth, behavior:'smooth'});
        else if (x < 0.28) body.scrollBy({left: -body.clientWidth, behavior:'smooth'});
      });
    }""")
# onScroll defined after ratioNow? check order: ratioNow, paint, saveTimer, onScroll. body listener references onScroll before init -> TDZ error.
# Move page listeners after onScroll definition instead:
s = s.replace("""    if (state.settings.readerMode === 'pages') {
      body.addEventListener('scroll', onScroll, {passive:true});
      body.addEventListener('click', e => {
        if (window.getSelection().toString().trim()) return;
        const x = e.clientX / window.innerWidth;
        if (x > 0.72) body.scrollBy({left: body.clientWidth, behavior:'smooth'});
        else if (x < 0.28) body.scrollBy({left: -body.clientWidth, behavior:'smooth'});
      });
    }
""", "")
rep("    window.addEventListener('scroll', onScroll, {passive:true});",
"""    window.addEventListener('scroll', onScroll, {passive:true});
    if (state.settings.readerMode === 'pages') {
      body.addEventListener('scroll', onScroll, {passive:true});
      body.addEventListener('click', e => {
        if (window.getSelection().toString().trim()) return;
        const x = e.clientX / window.innerWidth;
        if (x > 0.72) body.scrollBy({left: body.clientWidth, behavior:'smooth'});
        else if (x < 0.28) body.scrollBy({left: -body.clientWidth, behavior:'smooth'});
      });
    }""")

# ---------- DOAJ + arXiv categories ----------
rep("const sources = [['all','Все'],['ia','Internet Archive'],['ol','Open Library'],['arxiv','Наука · arXiv'],['wiki','Викитека']];",
    "const sources = [['all','Все'],['ia','Internet Archive'],['ol','Open Library'],['arxiv','Наука · arXiv'],['doaj','Наука · DOAJ'],['wiki','Викитека']];")
rep("""    <div class="chips">${presets.map(p =>
      `<button class="chip ghost-chip" data-preset="${p}">${p}</button>`).join('')}</div>""",
"""    <div class="chips">${presets.map(p =>
      `<button class="chip ghost-chip" data-preset="${p}">${p}</button>`).join('')}</div>
    <div class="chips">${[['cat:physics','arXiv · физика'],['cat:math','arXiv · математика'],['cat:cs','arXiv · информатика'],['cat:q-bio','arXiv · биология'],['cat:econ','arXiv · экономика']].map(([q,label]) =>
      `<button class="chip ghost-chip" data-arxiv-cat="${q}">${label}</button>`).join('')}</div>""")
rep("""  if (libState.q.trim()) runLibrarySearch();""",
"""  document.querySelectorAll('[data-arxiv-cat]').forEach(b => b.addEventListener('click', () => {
    libState.source = 'arxiv';
    libState.q = b.dataset.arxivCat;
    input.value = libState.q;
    document.querySelectorAll('[data-source]').forEach(x => x.classList.toggle('on', x.dataset.source === 'arxiv'));
    runLibrarySearch();
  }));
  if (libState.q.trim()) runLibrarySearch();""")
rep("  const url = 'https://export.arxiv.org/api/query?search_query=all:' + encodeURIComponent(query)",
    "  const url = 'https://export.arxiv.org/api/query?search_query=' + encodeURIComponent(query.startsWith('cat:') ? query : 'all:' + query)")
doaj = r'''
async function searchDOAJ(q){
  const url = 'https://doaj.org/api/search/articles/' + encodeURIComponent(q) + '?pageSize=10';
  const data = JSON.parse(await nativeFetch(url));
  return (data.results || []).map(r => {
    const b = r.bibjson || {};
    const link = (b.link || []).find(l => l.type === 'fulltext');
    return {
      kind:'arxiv', title:b.title || 'Без названия',
      author:(b.author || []).map(a => a.name).slice(0,3).join(', '),
      year:b.year || '', summary:(b.abstract || '').replace(/\s+/g,' ').trim(),
      pdfUrl: link ? link.url : '', source:'DOAJ',
    };
  });
}
'''
rep("async function searchWiki(q){", doaj.strip() + "\nasync function searchWiki(q){")
rep("  if (libState.source === 'all' || libState.source === 'wiki') jobs.push(['Викитека', searchWiki(q)]);",
"""  if (libState.source === 'all' || libState.source === 'doaj') jobs.push(['DOAJ · научные статьи', searchDOAJ(q)]);
  if (libState.source === 'all' || libState.source === 'wiki') jobs.push(['Викитека', searchWiki(q)]);""")

p.write_text(s)
print('patched v1.5')
