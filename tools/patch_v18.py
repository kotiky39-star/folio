#!/usr/bin/env python3
import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
p = root / 'assets/www/app.js'
s = p.read_text()
def rep(old, new):
    global s
    assert old in s, 'NOT FOUND: ' + old[:90]
    s = s.replace(old, new, 1)

# genre pixel icons
rep("const ICONS = {",
"""const GENRE_ICONS = { 'Роман':'heart', 'Рассказ':'sparkle', 'Повесть':'catalog', 'Сказка':'flame' };
const ICONS = {""")

# colored fallback spines + progress ring in shelf
rep("""    <div class="cover-fallback"><span>${esc(book.author)}</span><b>${esc(book.title)}</b></div>""",
"""    <div class="cover-fallback" style="background:linear-gradient(160deg,hsl(${[...book.title].reduce((a,c)=>a+c.charCodeAt(0),0)%360} 45% 32%),#101010)"><span>${esc(book.author)}</span><b>${esc(book.title)}</b></div>""")
rep("""      <button class="shelf-item pop" style="--d:${(i%6)*0.055}s" data-book="${b.id}">${coverHTML(b,'md')}""",
"""      <button class="shelf-item pop" style="--d:${(i%6)*0.055}s" data-book="${b.id}">
        <span class="cover-ring" style="--pct:${progressPct(b, chapterCounts[b.id] || 1)}">${coverHTML(b,'md')}</span>
        <span class="genre-badge">${ICONS[GENRE_ICONS[b.genre] || 'sparkle']}</span>""")

# greeting, mascot, book of day, marquee quote, dividers on home
rep("""  let html = headerHTML();
  html += `
    <button class="searchbar anim" id="home-search">""",
"""  let html = headerHTML();
  const hour = new Date().getHours();
  const greet = hour < 5 ? 'Доброй ночи' : hour < 12 ? 'Доброе утро' : hour < 18 ? 'Добрый день' : 'Добрый вечер';
  const dayBook = BOOKS[new Date().getDate() % BOOKS.length];
  html += `
    <div class="greeting anim">
      <span class="mascot ${hour >= 23 || hour < 6 ? 'sleepy' : ''}">${ICONS.flame}</span>
      <div><h2>${greet}, Максим</h2>
      <p>${new Date().toLocaleDateString('ru-RU', {weekday:'long', day:'numeric', month:'long'})}</p></div>
    </div>
    <button class="searchbar anim" id="home-search">""")
rep("""  html += shelfHTML('Моя полка', shelf, '#/marks');""",
"""  html += `<div class="wave-divider"></div>
    <button class="day-book anim" data-book="${dayBook.id}">
      ${coverHTML(dayBook,'lg')}
      <span class="meta"><span class="eyebrow">Книга дня</span>
      <h3>${esc(dayBook.title)}</h3>
      <p>${esc(dayBook.author)}${dayBook.ruTitle ? ' · ' + esc(dayBook.ruTitle) : ''}</p>
      <p>${esc(dayBook.blurb)}</p></span>
    </button>
    <div class="wave-divider"></div>`;
  html += shelfHTML('Моя полка', shelf, '#/marks');""")
rep("""    <button class="lib-entry" id="stats-entry">""",
"""    <div class="quote-marquee"><span>${esc(quote.text)} ${esc(quote.cite)} · ${esc(quote.text)} ${esc(quote.cite)} · </span></div>
    <button class="lib-entry" id="stats-entry">""")

# themes parchment/newspaper/oled + accent + large UI + sound/haptics/icon settings
rep("""        <button class="swatch ${s.theme==='paper'?'on':''}" data-theme="paper" style="background:#f4f4f4;color:#0a0a0a"><b>Белая</b><span>дневная</span></button>""",
"""        <button class="swatch ${s.theme==='paper'?'on':''}" data-theme="paper" style="background:#f4f4f4;color:#0a0a0a"><b>Белая</b><span>дневная</span></button>
        <button class="swatch ${s.theme==='parchment'?'on':''}" data-theme="parchment" style="background:#efe3c8;color:#3a2c18"><b>Пергамент</b><span>тёплая</span></button>
        <button class="swatch ${s.theme==='news'?'on':''}" data-theme="news" style="background:#e8e8e6;color:#111"><b>Газета</b><span>контрастная</span></button>
        <button class="swatch ${s.theme==='oled'?'on':''}" data-theme="oled" style="background:#000;color:#fff"><b>OLED</b><span>чистый чёрный</span></button>""")
rep("""    <div class="set-row"><label>Тема по времени суток</label>""",
"""    <div class="set-row"><label>Акцентный цвет</label>
      ${seg('accent', [['','Ч/б'],['#e8b34b','Золото'],['#7fb069','Зелень'],['#5b8e7d','Мята'],['#bc4b51','Терракота']], s.accent || '')}</div>
    <div class="set-row"><label>Интерфейс и эффекты</label>
      ${seg('largeUi', [['','Обычный размер'],['1','Крупный интерфейс']], s.largeUi ? '1' : '')}
      ${seg('soundFx', [['','Без звука'],['1','Звуки страниц']], s.soundFx ? '1' : '')}
      ${seg('haptics', [['','Без вибрации'],['1','Вибрация при листании']], s.haptics ? '1' : '')}</div>
    <div class="set-row"><label>Иконка приложения</label>
      ${seg('iconVariant', [['flame','Свеча'],['book','Книга'],['moon','Луна']], s.iconVariant || 'flame')}</div>
    <div class="set-row"><label>Тема по времени суток</label>""")
rep("""      state.settings[name] = name === 'leading' ? +b.dataset.val
        : name === 'autoTheme' ? !!b.dataset.val : b.dataset.val;
      if (name === 'autoTheme') applyTheme();""",
"""      state.settings[name] = name === 'leading' ? +b.dataset.val
        : ['autoTheme','largeUi','soundFx','haptics'].includes(name) ? !!b.dataset.val : b.dataset.val;
      if (name === 'autoTheme') applyTheme();
      if (name === 'accent') applyAccent();
      if (name === 'largeUi') document.body.classList.toggle('large-ui', !!b.dataset.val);
      if (name === 'iconVariant' && window.Android && Android.setIconVariant) {
        Android.setIconVariant(b.dataset.val);
        toast('Иконка приложения изменена');
      }""")
rep("function applyTheme(){",
"""function applyAccent(){
  document.documentElement.style.setProperty('--accent', state.settings.accent || '');
  document.body.classList.toggle('has-accent', !!state.settings.accent);
}
function fx(kind){
  if (state.settings.haptics && navigator.vibrate) navigator.vibrate(kind === 'page' ? 12 : 25);
  if (!state.settings.soundFx) return;
  try {
    const ctx = fx.ctx || (fx.ctx = new (window.AudioContext || window.webkitAudioContext)());
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = kind === 'page' ? 320 : 640;
    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12);
    osc.connect(gain).connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.13);
  } catch(e) {}
}
function applyTheme(){""")
rep("applyTheme();\n\nconst bookCache = {};",
"""applyTheme(); applyAccent();
document.body.classList.toggle('large-ui', !!state.settings.largeUi);
document.body.classList.add('season-' + ['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][new Date().getMonth()]);

const bookCache = {};""")

# welcome overlay first launch
rep("loadExtBooks().then(route);",
"""loadExtBooks().then(() => {
  route();
  if (!state.welcomed) {
    const welcome = document.createElement('div');
    welcome.className = 'welcome';
    welcome.innerHTML = `<div class="welcome-flame">${ICONS.flame}</div>
      <h1>Свеча</h1><p>Классика и наука офлайн.<br>Читать в темноте при свече.</p>
      <button>Начать читать</button>`;
    document.body.appendChild(welcome);
    welcome.querySelector('button').addEventListener('click', () => {
      state.welcomed = true; save(); welcome.remove();
    });
  }
});""")

# gestures: swipe down close reader, edge swipe back; bookmark ribbon; fx on page turn
rep("""    body.addEventListener('dblclick', () => {""",
"""    let touchStart = null;
    body.addEventListener('touchstart', e => {
      touchStart = {x:e.touches[0].clientX, y:e.touches[0].clientY};
    }, {passive:true});
    body.addEventListener('touchend', e => {
      if (!touchStart) return;
      const dx = e.changedTouches[0].clientX - touchStart.x;
      const dy = e.changedTouches[0].clientY - touchStart.y;
      if (dy > 110 && Math.abs(dx) < 60 && window.scrollY < 40) history.back();
      else if (touchStart.x < 24 && dx > 80) history.back();
      touchStart = null;
    }, {passive:true});
    body.addEventListener('dblclick', () => {""")
rep("        body.classList.remove('flip'); void body.offsetWidth; body.classList.add('flip');",
"        body.classList.remove('flip'); void body.offsetWidth; body.classList.add('flip'); fx('page');")
rep("""      save(); paint();
    });""",
"""      save(); paint(); fx('mark');
      const ribbon = document.createElement('div');
      ribbon.className = 'bookmark-ribbon';
      document.body.appendChild(ribbon);
      setTimeout(() => ribbon.remove(), 900);
    });""")

# long-press context menu on book cards/shelf
rep("""function bindBookButtons(){
  document.querySelectorAll('[data-book]').forEach(el =>
    el.addEventListener('click', () => {""",
"""function bindBookButtons(){
  document.querySelectorAll('[data-book]').forEach(el => {
    let pressTimer = 0;
    el.addEventListener('touchstart', () => {
      pressTimer = setTimeout(() => {
        const book = byId(el.dataset.book);
        if (!book) return;
        fx('mark');
        const sheet = openSheet(`<h3>${esc(book.title)}</h3>
          <div class="chips">
            <button class="chip on" data-menu="read">Читать</button>
            <button class="chip" data-menu="fav">В избранное</button>
            <button class="chip" data-menu="collection">В коллекцию</button>
            <button class="chip" data-menu="share">Поделиться</button>
          </div>`);
        sheet.querySelectorAll('[data-menu]').forEach(b => b.addEventListener('click', () => {
          closeSheet();
          if (b.dataset.menu === 'read') go('#/read/' + book.id + '/' + ((state.progress[book.id]||{}).chapter || 0));
          else if (b.dataset.menu === 'fav') {
            if (!state.favorites.includes(book.id)) state.favorites.push(book.id);
            save(); toast('В избранном');
          } else if (b.dataset.menu === 'collection') {
            const name = prompt('Название коллекции:', 'Мои книги');
            if (name) {
              state.collections = state.collections || {};
              state.collections[name] = [...new Set([...(state.collections[name]||[]), book.id])];
              save(); toast('Добавлено в коллекцию');
            }
          } else if (window.Android && Android.shareText) {
            Android.shareText(book.title, `${book.title} — ${book.author}. Читаю в «Свече».`);
          }
        }));
      }, 550);
    }, {passive:true});
    el.addEventListener('touchend', () => clearTimeout(pressTimer));
    el.addEventListener('touchmove', () => clearTimeout(pressTimer));
    el.addEventListener('click', () => {""")
# fix bindBookButtons closing: original ends with })); need extra }
rep("""      } else go('#/book/' + id);
    }));
}""",
"""      } else go('#/book/' + id);
    });
  });
}""")

# 3D tilt on shelf scroll
rep("""  document.getElementById('stats-entry').addEventListener('click', () => go('#/stats'));""",
"""  document.getElementById('stats-entry').addEventListener('click', () => go('#/stats'));
  document.querySelectorAll('.shelf').forEach(shelfEl => {
    const tilt = () => {
      const center = shelfEl.scrollLeft + shelfEl.clientWidth / 2;
      shelfEl.querySelectorAll('.shelf-item').forEach(item => {
        const itemCenter = item.offsetLeft + item.clientWidth / 2;
        const k = Math.max(-1, Math.min(1, (itemCenter - center) / shelfEl.clientWidth));
        item.style.transform = `perspective(700px) rotateY(${-k * 14}deg)`;
      });
    };
    shelfEl.addEventListener('scroll', tilt, {passive:true});
    tilt();
  });""")

# pixel empty states
s = s.replace('<span class="big">🔖</span>', '<span class="big">${ICONS.mark}</span>')
s = s.replace('<span class="flame-pulse">🕯️</span>', '<span class="flame-pulse">${ICONS.flame}</span>')

p.write_text(s)
print('patched v1.8')
