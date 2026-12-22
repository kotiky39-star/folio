#!/usr/bin/env python3
import pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
p = root / 'assets/www/app.js'
s = p.read_text()
def rep(old, new):
    global s
    assert old in s, 'NOT FOUND: ' + old[:90]
    s = s.replace(old, new, 1)

# --- Russian titles/authors for foreign books ---
ru = {
 'alice': ('Алиса в Стране чудес', 'Льюис Кэрролл'),
 'pride': ('Гордость и предубеждение', 'Джейн Остин'),
 'frankenstein': ('Франкенштейн', 'Мэри Шелли'),
 'dracula': ('Дракула', 'Брэм Стокер'),
 'sherlock': ('Приключения Шерлока Холмса', 'Артур Конан Дойл'),
 'dorian': ('Портрет Дориана Грея', 'Оскар Уайльд'),
 'treasure': ('Остров сокровищ', 'Роберт Льюис Стивенсон'),
 'gatsby': ('Великий Гэтсби', 'Фрэнсис Скотт Фицджеральд'),
}
for bid, (rt, ra) in ru.items():
    pat = re.compile(r"(\{id:'" + bid + r"'[^}]*?lang:'en')")
    s2 = pat.sub(r"\1, ruTitle:'%s', ruAuthor:'%s'" % (rt, ra), s, count=1)
    assert s2 != s, bid
    s = s2

# --- search normalization + matching incl. Russian names ---
rep("const esc = s =>",
"""function norm(s){ return (s||'').toLowerCase().replace(/ё/g,'е'); }
function bookHaystack(b){
  return norm([b.title,b.author,b.genre,b.ruTitle||'',b.ruAuthor||''].join(' '));
}
function esc(s){""")
rep("return (b.title + ' ' + b.author + ' ' + b.genre).toLowerCase().includes(q);",
    "return bookHaystack(b).includes(norm(q));")
rep("""  const bookHits = BOOKS.filter(b =>
    (b.title + ' ' + b.author + ' ' + b.genre).toLowerCase().includes(q));""",
"""  const bookHits = BOOKS.filter(b => bookHaystack(b).includes(norm(q)));""")

# --- show Russian title under English books ---
rep("<p><b>${esc(b.title)}</b><span>${esc(b.author)}</span></p></button>`).join('')}",
    "<p><b>${esc(b.title)}</b><span>${b.ruTitle ? esc(b.ruTitle) + ' · ' : ''}${esc(b.author)}</span></p></button>`).join('')}")
rep("<div class=\"meta\"><h1>${esc(book.title)}</h1><p class=\"author\">${esc(book.author)}</p>",
    "<div class=\"meta\"><h1>${esc(book.title)}</h1>${book.ruTitle?`<p class=\"ru-title\">${esc(book.ruTitle)} · ${esc(book.ruAuthor)}</p>`:''}<p class=\"author\">${esc(book.author)}</p>")
rep("${book.lang==='en'?'<span class=\"badge\">на английском</span>':''}",
    "${book.lang==='en'?'<span class=\"badge\">EN · есть перевод RU в читалке</span>':''}")

# --- banner glitch fix: self-healing canvas size, no entrance transform ---
rep('<div class="banner anim" style="--d:.06s">', '<div class="banner">')
rep("""  function resize(){
    const r = canvas.parentElement.getBoundingClientRect();
    W = r.width; H = r.height;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  resize();""",
"""  function resize(){
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return false;
    if (Math.abs(w - W) < 1 && Math.abs(h - H) < 1) return true;
    W = w; H = h;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    return true;
  }""")
rep("""  function frame(now){
    if (!document.body.contains(canvas)) { heroRaf = 0; return; }""",
"""  function frame(now){
    if (!document.body.contains(canvas)) { heroRaf = 0; return; }
    if (!resize()) { heroRaf = requestAnimationFrame(frame); return; }""")

# --- reader EN/RU toggle with on-demand translation + cache ---
rep("""  let chapter = Math.max(0, Math.min(chapterIdx|0, data.chapters.length - 1));""",
"""  let chapter = Math.max(0, Math.min(chapterIdx|0, data.chapters.length - 1));
  state.readerLang = state.readerLang || {};
  let langMode = (book.lang === 'en' && state.readerLang[id] === 'ru') ? 'ru' : 'en';
  const trCache = {};
  function trKey(ch){ return 'svecha.tr.' + id + '.' + ch; }
  function cachedTranslation(ch){
    if (trCache[ch]) return trCache[ch];
    try {
      const raw = localStorage.getItem(trKey(ch));
      if (raw) { trCache[ch] = JSON.parse(raw); return trCache[ch]; }
    } catch(e) {}
    return null;
  }
  async function translateParagraphs(paras){
    const out = [];
    let batch = [], size = 0;
    async function flush(){
      if (!batch.length) return;
      const q = batch.join('\\n\\n');
      const url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ru&dt=t&q=' + encodeURIComponent(q);
      const res = await fetch(url);
      if (!res.ok) throw new Error('translate ' + res.status);
      const json = await res.json();
      const text = (json[0] || []).map(seg => seg[0]).join('');
      const parts = text.split(/\\n\\s*\\n/);
      if (parts.length === batch.length) out.push(...parts);
      else out.push(text);
      batch = []; size = 0;
    }
    for (const para of paras) {
      if (size + para.length > 3200 && batch.length) await flush();
      batch.push(para); size += para.length + 2;
    }
    await flush();
    return out;
  }""")

rep("""        <button class="icon-btn" id="r-mark" aria-label="Закладка">${ICONS.mark}</button>""",
"""        ${book.lang==='en' ? `<button class="icon-btn lang-btn" id="r-lang" aria-label="Язык текста">${langMode==='ru'?'EN':'RU'}</button>` : ''}
        <button class="icon-btn" id="r-mark" aria-label="Закладка">${ICONS.mark}</button>""")

rep("""        ${ch.paragraphs.map((p,i) => {""",
"""        ${(langMode==='ru' && cachedTranslation(chapter) ? cachedTranslation(chapter) : ch.paragraphs).map((p,i) => {""")

# bind toggle after render bindings: hook into r-settings binding if present
m = re.search(r"document\.getElementById\('r-settings'\)\.addEventListener\('click'.*?\n", s)
assert m, 'r-settings binding not found'
toggle = """
    const langBtn = document.getElementById('r-lang');
    if (langBtn) langBtn.addEventListener('click', async () => {
      if (langMode === 'ru') {
        langMode = 'en'; state.readerLang[id] = 'en'; save();
        render(ratioNow()); return;
      }
      if (cachedTranslation(chapter)) {
        langMode = 'ru'; state.readerLang[id] = 'ru'; save();
        render(ratioNow()); return;
      }
      langBtn.disabled = true; langBtn.textContent = '…';
      try {
        const translated = await translateParagraphs(data.chapters[chapter].paragraphs);
        trCache[chapter] = translated;
        try { localStorage.setItem(trKey(chapter), JSON.stringify(translated)); } catch(e) {}
        langMode = 'ru'; state.readerLang[id] = 'ru'; save();
        render(ratioNow());
        toast('Глава переведена на русский');
      } catch(e) {
        langBtn.disabled = false; langBtn.textContent = 'RU';
        toast('Не удалось перевести: нужен интернет');
      }
    });
"""
s = s[:m.end()] + toggle + s[m.end():]

p.write_text(s)
print('patched v1.3')
