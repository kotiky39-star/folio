'use strict';
/* «Свеча» — офлайн-читалка классики. Все данные внутри приложения, сеть не нужна. */

const BOOKS = [
  {id:'dama', title:'Дама с собачкой', author:'Антон Чехов', year:1899, genre:'Рассказ', lang:'ru', minutes:29,
   blurb:'Гуров и Анна Сергеевна встречаются в Ялте. Короткий отпуск становится историей, которую нельзя закрыть.',
   colors:['#3a3a3a','#101010'], motif:'wave', source:'Викитека, общественное достояние'},
  {id:'pikovaya', title:'Пиковая дама', author:'Александр Пушкин', year:1834, genre:'Повесть', lang:'ru', minutes:39,
   blurb:'Германн хочет выведать у старой графини секрет трёх карт и платит за это дороже, чем ставил.',
   colors:['#262626','#050505'], motif:'spade', source:'Викитека, общественное достояние'},
  {id:'mumu', title:'Муму', author:'Иван Тургенев', year:1854, genre:'Рассказ', lang:'ru', minutes:47,
   blurb:'Немой дворник Герасим и дворняжка, которую ему не позволяют оставить.',
   colors:['#444444','#161616'], motif:'leaf', source:'Викитека, общественное достояние'},
  {id:'nos', title:'Нос', author:'Николай Гоголь', year:1836, genre:'Повесть', lang:'ru', minutes:43,
   blurb:'У коллежского асессора Ковалёва пропал нос — и нашёлся в чине статского советника.',
   colors:['#555555','#1c1c1c'], motif:'sun', source:'Викитека, общественное достояние'},
  {id:'belie', title:'Белые ночи', author:'Фёдор Достоевский', year:1848, genre:'Повесть', lang:'ru', minutes:95,
   blurb:'Мечтатель встречает Настеньку на петербургской набережной. Четыре ночи и одно утро.',
   colors:['#323232','#0d0d0d'], motif:'moon', source:'Викитека, общественное достояние'},
  {id:'kashtanka', title:'Каштанка', author:'Антон Чехов', year:1887, genre:'Рассказ', lang:'ru', minutes:33,
   blurb:'Рыжая собака теряется в городе и попадает в цирковой номер к незнакомцу.',
   colors:['#4d4d4d','#181818'], motif:'paw', source:'Викитека, общественное достояние'},
  {id:'kavkaz', title:'Кавказский пленник', author:'Лев Толстой', year:1872, genre:'Рассказ', lang:'ru', minutes:37,
   blurb:'Офицер Жилин в плену в ауле и его попытка выбраться вместе с Костылиным.',
   colors:['#383838','#121212'], motif:'peak', source:'Викитека, общественное достояние'},
  {id:'alice', title:'Alice’s Adventures in Wonderland', author:'Lewis Carroll', year:1865, genre:'Сказка', lang:'en', ruTitle:'Алиса в Стране чудес', ruAuthor:'Льюис Кэрролл', minutes:152,
   blurb:'Алиса падает в кроличью нору. Полный текст на английском.',
   colors:['#2a2a2a','#080808'], motif:'key', source:'Project Gutenberg, общественное достояние'},
  {id:'pride', title:'Pride and Prejudice', author:'Jane Austen', year:1813, genre:'Роман', lang:'en', ruTitle:'Гордость и предубеждение', ruAuthor:'Джейн Остин', minutes:719,
   blurb:'Элизабет Беннет и мистер Дарси. Полный текст романа на английском, все 61 глава.',
   colors:['#505050','#1a1a1a'], motif:'rose', source:'Project Gutenberg, общественное достояние'},
  {id:'frankenstein', title:'Frankenstein', author:'Mary Shelley', year:1818, genre:'Роман', lang:'en', ruTitle:'Франкенштейн', ruAuthor:'Мэри Шелли', minutes:441,
   blurb:'Виктор Франкенштейн оживляет существо из мёртвой материи — и бросает его. Готика, с которой началась научная фантастика.',
   colors:['#333333','#0d0d0d'], motif:'key', source:'Project Gutenberg, общественное достояние'},
  {id:'dracula', title:'Dracula', author:'Bram Stoker', year:1897, genre:'Роман', lang:'en', ruTitle:'Дракула', ruAuthor:'Брэм Стокер', minutes:947,
   blurb:'Дневники, письма и газетные вырезки: граф из Трансильвании едет в Лондон. Полный текст на английском.',
   colors:['#262626','#050505'], motif:'moon', source:'Project Gutenberg, общественное достояние'},
  {id:'sherlock', title:'The Adventures of Sherlock Holmes', author:'Arthur Conan Doyle', year:1892, genre:'Рассказ', lang:'en', ruTitle:'Приключения Шерлока Холмса', ruAuthor:'Артур Конан Дойл', minutes:614,
   blurb:'Двенадцать дел Холмса и Ватсона: от скандала в Богемии до пёстрой ленты.',
   colors:['#3d3d3d','#141414'], motif:'key', source:'Project Gutenberg, общественное достояние'},
  {id:'dorian', title:'The Picture of Dorian Gray', author:'Oscar Wilde', year:1890, genre:'Роман', lang:'en', ruTitle:'Портрет Дориана Грея', ruAuthor:'Оскар Уайльд', minutes:462,
   blurb:'Портрет стареет вместо хозяина. Единственный роман Оскара Уайльда, полный текст.',
   colors:['#454545','#171717'], motif:'rose', source:'Project Gutenberg, общественное достояние'},
  {id:'treasure', title:'Treasure Island', author:'Robert Louis Stevenson', year:1883, genre:'Роман', lang:'en', ruTitle:'Остров сокровищ', ruAuthor:'Роберт Льюис Стивенсон', minutes:398,
   blurb:'Карта капитана Флинта, одноногий Сильвер и «Йо-хо-хо, и бутылка рома».',
   colors:['#2e2e2e','#0b0b0b'], motif:'wave', source:'Project Gutenberg, общественное достояние'},
  {id:'gatsby', title:'The Great Gatsby', author:'F. Scott Fitzgerald', year:1925, genre:'Роман', lang:'en', ruTitle:'Великий Гэтсби', ruAuthor:'Фрэнсис Скотт Фицджеральд', minutes:283,
   blurb:'Вечеринки, зелёный огонёк и американская мечта в эпоху джаза.',
   colors:['#383838','#101010'], motif:'sun', source:'Project Gutenberg, общественное достояние'},
];
function byId(id){ return BOOKS.find(b => b.id === id) || extBooks[id] || null; }

const QUOTES = [
  {text:'«Говорили, что на набережной появилось новое лицо: дама с собачкой».', cite:'Антон Чехов, «Дама с собачкой»'},
  {text:'«Была уже полночь, когда я возвращался домой».', cite:'Фёдор Достоевский, «Белые ночи»'},
  {text:'«Марта 25 числа случилось в Петербурге необыкновенно странное происшествие».', cite:'Николай Гоголь, «Нос»'},
  {text:'«Alice was beginning to get very tired of sitting by her sister on the bank».', cite:'Lewis Carroll, Alice’s Adventures in Wonderland'},
];

/* ---------- state ---------- */
const LS_KEY = 'svecha.v1';
const defaults = () => ({
  progress:{}, bookmarks:{}, favorites:[],
  settings:{theme:'night', fontSize:19, leading:1.65, font:'serif'},
});
let state = defaults();
function sanitizeState(st){
  const d = defaults();
  if (!st || typeof st !== 'object' || Array.isArray(st)) return d;
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v)) ? v : {};
  const arr = v => Array.isArray(v) ? v : [];
  st.progress = obj(st.progress); st.bookmarks = obj(st.bookmarks);
  st.favorites = arr(st.favorites).filter(x => typeof x === 'string');
  st.highlights = arr(st.highlights); st.cards = arr(st.cards);
  st.collections = obj(st.collections); st.recentSearches = arr(st.recentSearches);
  st.followAuthors = arr(st.followAuthors); st.achievements = obj(st.achievements);
  st.followSeen = arr(st.followSeen);
  Object.keys(st.bookmarks).forEach(k => { if (!Array.isArray(st.bookmarks[k])) delete st.bookmarks[k]; });
  Object.keys(st.collections).forEach(k => { if (!Array.isArray(st.collections[k])) delete st.collections[k]; });
  st.settings = Object.assign(d.settings, obj(st.settings));
  if (st.stats && typeof st.stats === 'object') {
    st.stats.days = obj(st.stats.days); st.stats.finished = obj(st.stats.finished);
    if (!(st.stats.goal > 0)) st.stats.goal = 20;
  }
  return st;
}
try {
  const raw = localStorage.getItem(LS_KEY);
  if (raw) state = sanitizeState(Object.assign(defaults(), JSON.parse(raw)));
} catch(e) { state = defaults(); }
let saveWarned = false;
function save(){
  state.updatedAt = Date.now();
  try { localStorage.setItem(LS_KEY, JSON.stringify(state)); }
  catch(e) {
    if (!saveWarned) { saveWarned = true; setTimeout(() => toast('Хранилище переполнено: прогресс может не сохраняться'), 300); }
  }
  if (typeof scheduleCloudPush === 'function') scheduleCloudPush();
}
function plural(n, forms){ const a=Math.abs(n)%100, b=a%10; return (a>10&&a<20)?forms[2]:(b>1&&b<5)?forms[1]:(b===1)?forms[0]:forms[2]; }
function applyAccent(){
  document.documentElement.style.setProperty('--accent', state.settings.accent || '');
  document.body.classList.toggle('has-accent', !!state.settings.accent);
}
function fx(kind){
  if (state.settings.haptics && navigator.vibrate) navigator.vibrate(kind === 'page' ? 12 : 25);
  if (!state.settings.soundFx) return;
  try {
    const ctx = fx.ctx || (fx.ctx = new (window.AudioContext || window.webkitAudioContext)());
    if (ctx.resume) ctx.resume();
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
function applyTheme(){
  let theme = state.settings.theme;
  if (state.settings.autoTheme) {
    const h = new Date().getHours();
    theme = (h >= 7 && h < 20) ? 'paper' : 'night';
  }
  document.body.dataset.theme = theme;
}
if (state.design !== 2) { state.design = 2; if (!state.settings.theme) state.settings.theme = 'night'; save(); }
applyTheme(); applyAccent();
setInterval(() => { if (state.settings.autoTheme) applyTheme(); }, 60000);
document.body.classList.toggle('large-ui', !!state.settings.largeUi);
document.body.classList.add('season-' + ['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][new Date().getMonth()]);

const bookCache = {};

/* ---------- downloaded books from libraries (IndexedDB) ---------- */
const extBooks = {};
let idbPromise = null;
function idb(){
  if (!idbPromise) idbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open('svecha-lib', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('books', {keyPath:'id'});
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => { idbPromise = null; reject(req.error); };
    req.onblocked = () => { idbPromise = null; reject(new Error('База книг заблокирована')); };
  });
  return idbPromise;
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
  if (!meta || !meta.id) return;
  meta.title = meta.title || 'Без названия'; meta.author = meta.author || 'Неизвестен';
  meta.genre = meta.genre || 'Библиотека'; meta.lang = meta.lang || 'en';
  meta.year = meta.year || ''; meta.minutes = meta.minutes || 0;
  meta.blurb = meta.blurb || ''; meta.source = meta.source || 'Библиотека';
  extBooks[meta.id] = meta;
  chapterCounts[meta.id] = chaptersCount || 1;
}
async function loadExtBooks(){
  try {
    const all = await idbAll();
    all.forEach(rec => { try { if (rec && rec.meta && Array.isArray(rec.chapters)) registerExtBook(rec.meta, rec.chapters.length); } catch(e) {} });
  } catch(e) {}
}
async function loadBook(id){
  if (bookCache[id]) return bookCache[id];
  let data;
  if (id.startsWith('ext:')) {
    const rec = await idbGet(id);
    if (!rec) throw new Error('Книга не найдена на устройстве');
    data = {id, chapters: rec.chapters};
  } else if (window.Android && Android.getBook) {
    data = JSON.parse(Android.getBook(id));
    if (!data.chapters || !data.chapters.length) throw new Error('Текст книги повреждён');
  } else {
    const res = await fetch('books/' + id + '.json');
    if (!res.ok) throw new Error('Не удалось открыть текст');
    data = await res.json();
  }
  bookCache[id] = data;
  return data;
}
function chapterLabel(t){
  t = String(t || '');
  if (/^(I|II|III|IV|V|VI|VII|VIII|IX|X|XI|XII|XIII|XIV|XV|XVI|XVII|XVIII|XIX|XX|L|C)$/.test(t)) return 'Глава ' + t;
  return t;
}
function progressPct(book, chaptersCount){
  const p = state.progress[book.id];
  if (!p || !chaptersCount) return 0;
  return Math.max(0, Math.min(100, Math.round((((p.chapter||0) + Math.max(0, Math.min(1, p.ratio||0))) / chaptersCount) * 100)));
}
const chapterCounts = {dama:4,pikovaya:7,mumu:1,nos:3,belie:7,kashtanka:7,kavkaz:6,alice:12,pride:61,frankenstein:28,dracula:27,sherlock:12,dorian:20,treasure:34,gatsby:9};


/* ---------- reading stats ---------- */
function stats(){
  if (!state.stats || typeof state.stats !== 'object') state.stats = {days:{}, finished:{}, goal:20};
  if (!state.stats.days) state.stats.days = {};
  if (!state.stats.finished) state.stats.finished = {};
  if (!(state.stats.goal > 0)) state.stats.goal = 20;
  return state.stats;
}
function todayKey(offsetDays){
  const d = new Date();
  d.setDate(d.getDate() - (offsetDays || 0));
  const pad = n => String(n).padStart(2,'0');
  return d.getFullYear() + '-' + pad(d.getMonth()+1) + '-' + pad(d.getDate());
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
/* ---------- helpers ---------- */
const app = document.getElementById('app');
function norm(s){ return (s||'').toLowerCase().replace(/ё/g,'е'); }
function bookHaystack(b){
  return norm([b.title,b.author,b.genre,b.ruTitle||'',b.ruAuthor||''].join(' '));
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let toastTimer = 0;
function toast(msg){
  const el = document.getElementById('toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}
/* Пиксельные иконки, нарисованные мной попиксельно (карты 16×16), без чужих наборов. */
function pixIcon(rows){
  let rects = '';
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++)
      if (row[x] === '#') rects += `<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`;
  });
  return `<svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
}
const GENRE_ICONS = { 'Роман':'heart', 'Рассказ':'sparkle', 'Повесть':'catalog', 'Сказка':'flame' };
const ICONS = {
  flame: pixIcon([
    '.......##.......','......####......','......####......','.....######.....',
    '.....######.....','....########....','....########....','...##########...',
    '...###....###...','...##..##..##...','...##..##..##...','...###....###...',
    '....########....','.....######.....','..############..','................']),
  home: pixIcon([
    '.......##.......','......####......','.....######.....','....########....',
    '...##########...','..############..','.##############.','..############..',
    '..###......###..','..###..##..###..','..###..##..###..','..###..##..###..',
    '..###..##..###..','..############..','................','................']),
  catalog: pixIcon([
    '...##########...','..############..','..###......###..','..###..##..###..',
    '..###......###..','..###..##..###..','..###......###..','..###......###..',
    '..###..##..###..','..###......###..','..###..##..###..','..###......###..',
    '..############..','...##########...','................','................']),
  mark: pixIcon([
    '....########....','....########....','....##....##....','....##....##....',
    '....##....##....','....##....##....','....##....##....','....##....##....',
    '....##....##....','....##....##....','....##....##....','....###..###....',
    '....####.###....','....#####.##....','....###...#.....','................']),
  gear: pixIcon([
    '.......##.......','.......##.......','..##...##...##..','...##.####.##...',
    '....########....','..############..','..###......###..','.###...##...###.',
    '.###...##...###.','..###......###..','..############..','....########....',
    '...##.####.##...','..##...##...##..','.......##.......','.......##.......']),
  search: pixIcon([
    '....######......','..##......##....','.##........##...','.##........##...',
    '##..........##..','##..........##..','.##........##...','.##........##...',
    '..##......##....','....######......','.........##.....','..........##....',
    '...........##...','............##..','.............##.','..............##']),
  back: pixIcon([
    '.......##.......','......###.......','.....####.......','....#####.......',
    '...######.......','..#######.......','.###############','################',
    '################','.###############','..#######.......','...######.......',
    '....#####.......','.....####.......','......###.......','.......##.......']),
  heart: pixIcon([
    '..####....####..','.######..######.','################','################',
    '################','.##############.','.##############.','..############..',
    '...##########...','....########....','.....######.....','......####......',
    '.......##.......','................','................','................']),
  download: pixIcon([
    '.......##.......','.......##.......','.......##.......','.......##.......',
    '.......##.......','.##....##....##.','..##...##...##..','...##..##..##...',
    '....##.##.##....','.....#####......','......###.......','.......#........',
    '..############..','..############..','................','................']),
  check: pixIcon([
    '..............##','.............###','............###.','...........###..',
    '..........###...','.........###....','..##....###.....','.####..###......',
    '######.###......','.########.......','..######........','...####.........','................','................','................','................']),
  sparkle: pixIcon([
    '.......##.......','.......##.......','......####......','......####......',
    '.....######.....','..############..','################','################',
    '..############..','.....######.....','......####......','......####......',
    '.......##.......','.......##.......','................','................']),
};
const MOTIFS = {
  wave:'<svg viewBox="0 0 100 60" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"><path d="M4 18q12-12 24 0t24 0 24 0 20 0"/><path d="M4 36q12-12 24 0t24 0 24 0 20 0" opacity=".65"/><path d="M4 54q12-12 24 0t24 0 24 0 20 0" opacity=".35"/></svg>',
  spade:'<svg viewBox="0 0 100 100" fill="#ffffff"><path d="M50 8C62 30 84 42 84 62a17 17 0 0 1-29 12c1 8 4 13 8 18H37c4-5 7-10 8-18A17 17 0 0 1 16 62c0-20 22-32 34-54Z"/></svg>',
  leaf:'<svg viewBox="0 0 100 100" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"><path d="M82 18C50 20 24 38 20 72c-1 8 2 12 10 11 34-4 52-30 52-65Z"/><path d="M24 78C38 58 56 40 78 24"/></svg>',
  sun:'<svg viewBox="0 0 100 100" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"><circle cx="50" cy="50" r="17" fill="#ffffff" stroke="none"/><path d="M50 8v12M50 80v12M8 50h12M80 50h12M20 20l9 9M71 71l9 9M80 20l-9 9M29 71l-9 9"/></svg>',
  moon:'<svg viewBox="0 0 100 100" fill="#ffffff"><path d="M68 8a40 40 0 1 0 24 58A32 32 0 0 1 68 8Z"/></svg>',
  paw:'<svg viewBox="0 0 100 100" fill="#ffffff"><ellipse cx="50" cy="66" rx="22" ry="17"/><ellipse cx="20" cy="44" rx="10" ry="14" transform="rotate(-18 20 44)"/><ellipse cx="40" cy="30" rx="10" ry="15" transform="rotate(-6 40 30)"/><ellipse cx="62" cy="30" rx="10" ry="15" transform="rotate(6 62 30)"/><ellipse cx="82" cy="44" rx="10" ry="14" transform="rotate(18 82 44)"/></svg>',
  peak:'<svg viewBox="0 0 100 80" fill="none" stroke="#ffffff" stroke-width="4" stroke-linejoin="round"><path d="M4 74 38 18l16 26 12-16 30 46Z"/><path d="M38 18l-7 12 7 5 7-6" fill="#ffffff" stroke="none"/></svg>',
  key:'<svg viewBox="0 0 100 100" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"><circle cx="34" cy="34" r="20"/><path d="M48 48 86 86M72 72l12-12M60 60l10-10"/></svg>',
  rose:'<svg viewBox="0 0 100 100" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"><circle cx="50" cy="38" r="20"/><path d="M50 58v34M50 74c-10 0-16-6-17-14 9 0 15 5 17 14Zm0 6c10 0 16-6 17-14-9 0-15 5-17 14Z"/></svg>',
};
function coverHTML(book, size){
  return `<div class="cover cover-${size}">
    <img src="${esc(book.coverUrl || ('covers/' + book.id + '.jpg'))}" alt="Обложка: ${esc(book.title)}" loading="lazy"
      onerror="this.remove()">
    <div class="cover-fallback" style="background:linear-gradient(160deg,hsl(${[...book.title].reduce((a,c)=>a+c.charCodeAt(0),0)%360} 45% 32%),#101010)"><span>${esc(book.author)}</span><b>${esc(book.title)}</b></div>
  </div>`;
}
function go(hash){ location.hash = hash; }

/* ---------- tab bar ---------- */
function renderTabs(active){
  const tabs = [
    ['#/','home','Полка'], ['#/catalog','catalog','Каталог'],
    ['#/marks','mark','Закладки'], ['#/settings','gear','Настройки'],
  ];
  document.getElementById('tabbar').innerHTML =
    '<div class="inner">' + tabs.map(([href,icon,label]) =>
      `<button class="tab ${active===href?'on':''}" data-go="${href}" ${active===href?'aria-current="page"':''}>${ICONS[icon]}<span>${label}</span></button>`
    ).join('') + '</div>';
  document.querySelectorAll('#tabbar [data-go]').forEach(b =>
    b.addEventListener('click', () => go(b.dataset.go)));
}
function headerHTML(){
  return `<div class="topbar">
    <div class="logo">${ICONS.flame}</div>
    <div class="brand">Свеча<small>классика офлайн</small></div>
    <div class="spacer"></div>
    <button class="icon-btn" id="hdr-search" aria-label="Поиск">${ICONS.search}</button>
  </div>`;
}
function bindHeader(){
  const b = document.getElementById('hdr-search');
  if (b) b.addEventListener('click', () => go('#/search'));
}

/* ---------- screens ---------- */
function recentBook(){
  const entries = Object.entries(state.progress).sort((a,b) => (b[1].updated||0)-(a[1].updated||0));
  for (const [id] of entries) {
    const b = byId(id);
    if (b && !(stats().finished || {})[id]) return b;
  }
  return entries.length ? byId(entries[0][0]) : null;
}
function dayOfYear(){ const n=new Date(); return Math.floor((n - new Date(n.getFullYear(),0,0)) / 86400000); }
function shelfHTML(title, books, link){
  if (!books.length) return '';
  return `<div class="section-head"><h2>${esc(title)}</h2>${link?`<button data-go="${link}">Все</button>`:''}</div>
    <div class="shelf">${books.map((b,i) => `
      <button class="shelf-item pop" style="--d:${(i%6)*0.055}s" data-book="${b.id}">
        <span class="cover-ring" style="--pct:${progressPct(b, chapterCounts[b.id] || 1)}">${coverHTML(b,'md')}</span>
        <span class="genre-badge">${ICONS[GENRE_ICONS[b.genre] || 'sparkle']}</span>
        <p><b>${esc(b.title)}</b><span>${b.ruTitle ? esc(b.ruTitle) + ' · ' : ''}${esc(b.author)}</span></p></button>`).join('')}
    </div>`;
}
function gridHTML(title, books, moreHash){
  if (!books.length) return '';
  return `<div class="section-head"><h2>${esc(title)}</h2>${moreHash ? `<a href="${moreHash}">Все</a>` : ''}</div>
  <div class="grid home-grid">${books.slice(0,6).map(b => {
    const pct = progressPct(b, chapterCounts[b.id]);
    return `<button class="book-card" data-book="${b.id}">${coverHTML(b,'md')}
      ${pct ? `<span class="progress mini"><i style="width:${pct}%"></i></span>` : ''}
      <h3>${esc(b.title)}</h3><p>${esc(b.author)}</p></button>`;
  }).join('')}</div>`;
}
function screenHome(){
  document.body.classList.remove('reader-mode');
  renderTabs('#/');
  const recent = recentBook();
  const favs = state.favorites.map(byId).filter(Boolean);
  const started = [...BOOKS, ...Object.values(extBooks)].filter(b => state.progress[b.id]);
  const shelf = [...new Map([...started, ...favs].map(b => [b.id,b])).values()];
  const quote = QUOTES[dayOfYear() % QUOTES.length];
  const totalMarks = Object.values(state.bookmarks).reduce((n,a) => n + a.length, 0);
  let html = `<div class="topbar"><span class="topbar-logo">${ICONS.flame}</span>
    <span class="topbar-name">Свеча</span>
    <button class="icon-btn" id="home-lib-top" aria-label="Библиотеки">${ICONS.catalog}</button>
    <button class="icon-btn" id="home-search-top" aria-label="Поиск">${ICONS.search}</button></div>`;
  const hour = new Date().getHours();
  const greet = hour < 5 ? 'Доброй ночи' : hour < 12 ? 'Доброе утро' : hour < 18 ? 'Добрый день' : 'Добрый вечер';
  const dayCandidates = BOOKS.filter(b => !(stats().finished || {})[b.id]);
  const dayBook = (dayCandidates.length ? dayCandidates : BOOKS)[dayOfYear() % (dayCandidates.length || BOOKS.length)];
  html += `
    <div class="greeting anim">
      <span class="mascot ${hour >= 23 || hour < 6 ? 'sleepy' : ''}">${ICONS.flame}</span>
      <div><h2>${greet}</h2>
      <p>${new Date().toLocaleDateString('ru-RU', {weekday:'long', day:'numeric', month:'long'})} · серия ${streakDays()} дн.</p></div>
    </div>
`;
  const downloaded = Object.values(extBooks);
  html += gridHTML('Книга дня', [dayBook, ...BOOKS.filter(b => b.id !== dayBook.id).slice(dayOfYear() % 10, dayOfYear() % 10 + 2)], '#/catalog');
  html += gridHTML('Продолжить', [...shelf, ...downloaded, ...BOOKS.filter(b => !shelf.includes(b))].slice(0,3), '#/marks');
  const readIds = new Set(Object.keys(state.progress));
  const likedGenres = {};
  [...readIds, ...state.favorites].map(byId).filter(Boolean).forEach(b => likedGenres[b.genre] = (likedGenres[b.genre]||0)+1);
  const finishedIds = stats().finished || {};
  const recommended = BOOKS.filter(b => !readIds.has(b.id) && !finishedIds[b.id])
    .sort((a,b) => ((likedGenres[b.genre]||0) + (state.favorites.includes(b.id)?2:0)) - ((likedGenres[a.genre]||0) + (state.favorites.includes(a.id)?2:0))).slice(0, 8);
  if (recommended.length) html += shelfHTML('Что почитать дальше', recommended, '#/libraries');
  Object.entries(state.collections || {}).forEach(([name, ids]) => {
    const books = ids.map(byId).filter(Boolean);
    if (books.length) html += shelfHTML('Коллекция · ' + name, books, '#/collection/' + encodeURIComponent(name));
  });
  html += shelfHTML('Зарубежная классика', BOOKS.filter(b => b.lang === 'en'), '#/catalog');
  html += shelfHTML('Русская классика', BOOKS.filter(b => b.lang === 'ru'), '#/catalog');
  html += `<div class="quote anim"><p>${esc(quote.text)}</p><cite>${esc(quote.cite)}</cite></div>
    <div class="stat-row">
      <div class="stat"><b>${BOOKS.length + Object.keys(extBooks).length}</b><span>книг офлайн</span></div>
      <div class="stat"><b>${started.length}</b><span>начато читать</span></div>
      <div class="stat"><b>${totalMarks}</b><span>закладок</span></div>
    </div>
    <div class="quote-marquee"><span>${esc(quote.text)} ${esc(quote.cite)} · ${esc(quote.text)} ${esc(quote.cite)} · </span></div>
    <button class="lib-entry" id="stats-entry">${ICONS.sparkle}
      <span class="meta"><b>Статистика чтения</b>
      <span>Сегодня ${Math.round((stats().days[todayKey()]||0)/60)} мин · серия ${streakDays()} дн. · цель ${stats().goal} мин</span></span>
      <span class="lib-arrow">${ICONS.back}</span></button>`;
  app.innerHTML = html;
  bindHeader();
bindBookButtons(); startHero();
  const homeSearch = document.getElementById('home-search'); if (homeSearch) homeSearch.addEventListener('click', () => go('#/search'));
  const topSearch = document.getElementById('home-search-top');
  if (topSearch) topSearch.addEventListener('click', () => go('#/search'));
  const libEntry = document.getElementById('home-lib-top'); if (libEntry) libEntry.addEventListener('click', () => go('#/libraries'));
  document.getElementById('stats-entry').addEventListener('click', () => go('#/stats'));
  document.querySelectorAll('.shelf').forEach(shelfEl => {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let tiltQueued = false;
    const tilt = () => {
      if (tiltQueued) return; tiltQueued = true;
      requestAnimationFrame(() => { tiltQueued = false; tiltNow(); });
    };
    const tiltNow = () => {
      const center = shelfEl.scrollLeft + shelfEl.clientWidth / 2;
      shelfEl.querySelectorAll('.shelf-item').forEach(item => {
        const itemCenter = item.offsetLeft + item.clientWidth / 2;
        const k = Math.max(-1, Math.min(1, (itemCenter - center) / shelfEl.clientWidth));
        item.style.transform = `perspective(700px) rotateY(${-k * 14}deg)`;
      });
    };
    shelfEl.addEventListener('scroll', tilt, {passive:true});
    tilt();
  });
  document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => go(b.dataset.go)));
}
function addToCollection(bookId){
  const raw = prompt('Название коллекции:', 'Мои книги');
  if (raw === null) return;
  const name = raw.trim();
  if (!name) { toast('Название коллекции пустое'); return; }
  state.collections = state.collections || {};
  const existing = Object.keys(state.collections).find(k => k.toLowerCase() === name.toLowerCase());
  const key = existing || name;
  state.collections[key] = [...new Set([...(state.collections[key]||[]), bookId])];
  save(); toast('Добавлено в коллекцию «' + key + '»');
}
function bindBookButtons(){
  document.querySelectorAll('[data-book]').forEach(el => {
    let pressTimer = 0, longPressed = false;
    el.addEventListener('touchstart', () => {
      pressTimer = setTimeout(() => {
        longPressed = true;
        const book = byId(el.dataset.book);
        if (!book) return;
        fx('mark');
        const sheet = openSheet(`<h3>${esc(book.title)}</h3>
          <div class="chips">
            <button class="chip on" data-menu="read">Читать</button>
            <button class="chip" data-menu="fav">${state.favorites.includes(book.id) ? 'Убрать из избранного' : 'В избранное'}</button>
            <button class="chip" data-menu="collection">В коллекцию</button>
            <button class="chip" data-menu="share">Поделиться</button>
          </div>`);
        sheet.querySelectorAll('[data-menu]').forEach(b => b.addEventListener('click', () => {
          closeSheet();
          if (b.dataset.menu === 'read') go('#/read/' + book.id + '/' + ((state.progress[book.id]||{}).chapter || 0));
          else if (b.dataset.menu === 'fav') {
            const i = state.favorites.indexOf(book.id);
            if (i >= 0) { state.favorites.splice(i,1); toast('Убрано из избранного'); }
            else { state.favorites.push(book.id); toast('В избранном'); }
            save();
          } else if (b.dataset.menu === 'collection') {
            addToCollection(book.id);
          } else if (window.Android && Android.shareText) {
            Android.shareText(book.title, `${book.title} — ${book.author}. Читаю в «Свече».`);
          } else toast('Поделиться можно из приложения');
        }));
      }, 550);
    }, {passive:true});
    el.addEventListener('touchend', () => clearTimeout(pressTimer));
    el.addEventListener('touchmove', () => clearTimeout(pressTimer));
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('click', () => {
      if (longPressed) { longPressed = false; return; }
      const id = el.dataset.book;
      if (el.dataset.read) {
        const p = state.progress[id];
        go(`#/read/${id}/${p ? p.chapter||0 : 0}`);
      } else go('#/book/' + id);
    });
  });
}

let catalogFilter = {q:'', genre:'Все', sort:'default'};
function screenCatalog(){
  document.body.classList.remove('reader-mode');
  renderTabs('#/catalog');
  const extGenres = [...new Set(Object.values(extBooks).map(b => b.genre).filter(Boolean))];
  const genres = ['Все','Русская','Зарубежная','Рассказ','Повесть','Роман','Сказка', ...extGenres.filter(g => !['Рассказ','Повесть','Роман','Сказка'].includes(g))];
  app.innerHTML = headerHTML() + `
    <h1 class="page">Каталог</h1>
    <div class="search">${ICONS.search}<input id="q" type="search" placeholder="Автор или название"
      value="${esc(catalogFilter.q)}" autocomplete="off"></div>
    <div class="chips">${genres.map(g =>
      `<button class="chip ${catalogFilter.genre===g?'on':''}" data-genre="${g}">${g}</button>`).join('')}</div>
    <div class="chips">${[['default','Сначала мои'],['title','По названию'],['author','По автору'],['short','Сначала короткие'],['long','Сначала длинные']].map(([v,label]) =>
      `<button class="chip ghost-chip ${catalogFilter.sort===v?'on':''}" data-sort="${v}">${label}</button>`).join('')}
      <button class="chip ghost-chip ${state.settings.catalogView==='grid'?'on':''}" data-view="grid">Сетка</button>
      <button class="chip ghost-chip ${state.settings.catalogView!=='grid'?'on':''}" data-view="list">Список</button></div>
    <div id="catalog-grid"></div>`;
  bindHeader();
  const input = document.getElementById('q');
  let catalogTimer = 0;
  input.addEventListener('input', () => { catalogFilter.q = input.value; clearTimeout(catalogTimer); catalogTimer = setTimeout(drawGrid, 160); });
  document.querySelectorAll('[data-genre]').forEach(b => b.addEventListener('click', () => {
    catalogFilter.genre = b.dataset.genre;
    document.querySelectorAll('[data-genre]').forEach(x => x.classList.toggle('on', x === b));
    drawGrid();
  }));
  document.querySelectorAll('[data-sort]').forEach(b => b.addEventListener('click', () => {
    catalogFilter.sort = b.dataset.sort;
    document.querySelectorAll('[data-sort]').forEach(x => x.classList.toggle('on', x === b));
    drawGrid();
  }));
  document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => {
    state.settings.catalogView = b.dataset.view; save();
    document.querySelectorAll('[data-view]').forEach(x => x.classList.toggle('on', x === b));
    drawGrid();
  }));
  drawGrid();
  function drawGrid(){
    const q = catalogFilter.q.trim().toLowerCase();
    const visible = [...BOOKS, ...Object.values(extBooks)].filter(b => {
      if (catalogFilter.genre === 'Зарубежная' && b.lang !== 'en') return false;
      if (catalogFilter.genre === 'Русская' && b.lang !== 'ru') return false;
      if (!['Все','Русская','Зарубежная'].includes(catalogFilter.genre) && b.genre !== catalogFilter.genre) return false;
      if (!q) return true;
      return bookHaystack(b).includes(norm(q));
    });
    if (catalogFilter.sort === 'title') visible.sort((a,b) => a.title.localeCompare(b.title));
    else if (catalogFilter.sort === 'author') visible.sort((a,b) => a.author.localeCompare(b.author));
    else if (catalogFilter.sort === 'short') visible.sort((a,b) => (a.minutes||99999) - (b.minutes||99999));
    else if (catalogFilter.sort === 'long') visible.sort((a,b) => (b.minutes||0) - (a.minutes||0));
    const grid = document.getElementById('catalog-grid');
    if (!visible.length) {
      grid.innerHTML = `<div class="empty"><span class="big">${ICONS.flame}</span>Ничего не нашлось.<br>Попробуй другой запрос или фильтр.</div>`;
      return;
    }
    if (state.settings.catalogView !== 'grid') {
      grid.innerHTML = `<div class="book-list">${visible.map(b => {
        const pct = progressPct(b, chapterCounts[b.id]);
        return `<button class="book-row" data-book="${b.id}">${coverHTML(b,'sm')}
          <span class="row-meta"><b>${esc(b.title)}</b>
          <span>${esc(b.author)}${b.year ? ' · ' + b.year : ''}${chapterCounts[b.id] ? ' · ' + chapterCounts[b.id] + ' ' + plural(chapterCounts[b.id], ['глава','главы','глав']) : ''}</span></span>
          <span class="row-pct">${pct ? pct + '%' : '—'}</span></button>`;
      }).join('')}</div>`;
      bindBookButtons();
      return;
    }
    grid.innerHTML = `<div class="grid">${visible.map((b, vi) => {
      const pct = progressPct(b, chapterCounts[b.id]);
      return `<button class="book-card pop" style="--d:${(vi%6)*0.055}s" data-book="${b.id}">${coverHTML(b,'md')}
        <h3>${esc(b.title)}</h3><p>${esc(b.author)}${b.year ? ', ' + b.year : ''}</p>
        <span class="badges">${b.genre ? `<span class="badge">${esc(b.genre)}</span>` : ''}${b.minutes ? `<span class="badge">${b.minutes} мин</span>` : ''}
        ${b.lang==='en'?'<span class="badge">EN</span>':''}
        ${pct?`<span class="badge done">прочитано ${pct}%</span>`:''}</span></button>`;
    }).join('')}</div>`;
    bindBookButtons();
  }
}

async function screenBook(id){
  document.body.classList.remove('reader-mode');
  renderTabs('#/catalog');
  const book = byId(id);
  if (!book) { go('#/catalog'); return; }
  const fav = state.favorites.includes(id);
  const p = state.progress[id];
  const pct = progressPct(book, chapterCounts[id]);
  app.innerHTML = `
    <div class="back-row"><button class="back-btn" id="back">${ICONS.back} Каталог</button></div>
    <div class="book-hero">${coverHTML(book,'lg')}
      <div class="meta"><h1>${esc(book.title)}</h1>${book.ruTitle?`<p class="ru-title">${esc(book.ruTitle)} · ${esc(book.ruAuthor)}</p>`:''}<p class="author">${esc(book.author)}</p>
        <div class="meta-chips">
          ${book.genre ? `<span class="badge">${esc(book.genre)}</span>` : ''}${book.year ? `<span class="badge">${book.year} год</span>` : ''}
          ${book.minutes ? `<span class="badge">≈ ${book.minutes} мин чтения</span>` : ''}
          <span class="badge">${chapterCounts[id]} ${plural(chapterCounts[id], ['глава','главы','глав'])}</span>
          ${book.lang==='en'?'<span class="badge">EN · перевод RU</span>':''}
        </div>
        ${pct ? `<div class="progress"><i style="width:${pct}%"></i></div>
                 <p class="source-note">Прочитано ${pct}% · глава ${(p.chapter||0)+1}</p>` : ''}
      </div>
    </div>
    <p class="blurb">${esc(book.blurb)}</p>
    ${(() => {
      const st = stats();
      const totalMin = Object.values(st.days).reduce((a,b) => a+b, 0) / 60;
      const readEquiv = Object.entries(state.progress).reduce((sum, [bid, pr]) => {
        const b = byId(bid); if (!b) return sum;
        return sum + progressPct(b, chapterCounts[bid]) / 100 * b.minutes;
      }, 0);
      const factor = (totalMin > 30 && readEquiv > 10) ? totalMin / readEquiv : 1;
      const left = Math.max(0, Math.round(book.minutes * (1 - pct/100) * factor));
      const days = left <= 0 ? 0 : Math.max(1, Math.ceil(left / Math.max(1, st.goal)));
      const finish = new Date(Date.now() + days * 86400000);
      return (pct < 100 && left > 0) ? `<p class="source-note">По твоему темпу осталось примерно ${left} мин чтения · при цели ${st.goal} мин в день дочитаешь к ${finish.toLocaleDateString('ru-RU', {day:'numeric', month:'long'})}.</p>` : '';
    })()}
    <p class="source-note">Источник: ${esc(book.source)}. Текст хранится в приложении и доступен без сети.</p>
    <div class="actions">
      <button class="btn" id="read-btn">${p ? 'Продолжить чтение' : 'Читать'}</button>
      <button class="btn ghost fav-btn ${fav?'on':''}" id="fav-btn" aria-label="В избранное">${ICONS.heart}</button>
    </div>
    <div class="actions">
      <button class="btn ghost" id="add-collection" style="flex:1">В коллекцию</button>
      <button class="btn ghost" id="follow-author" style="flex:1">${(state.followedAuthors||[]).includes(book.author) ? 'Вы подписаны на автора' : 'Подписаться на автора'}</button>
    </div>
    ${id.startsWith('ext:ia:') ? '<div id="illustrations"></div>' : ''}
    ${id.startsWith('ext:') ? '<button class="danger" id="delete-ext">Удалить скачанную книгу с устройства</button>' : ''}
    <div class="section-head"><h2>Главы</h2></div>
    <div id="chapters"><p class="loading"><span class="flame-pulse">${ICONS.flame}</span><br>Открываем книгу…</p></div>`;
  document.getElementById('back').addEventListener('click', () => { if (history.length > 1) history.back(); else go('#/catalog'); });
  document.getElementById('add-collection').addEventListener('click', () => addToCollection(id));
  document.getElementById('follow-author').addEventListener('click', e => {
    state.followedAuthors = state.followedAuthors || [];
    const i = state.followedAuthors.indexOf(book.author);
    if (i >= 0) state.followedAuthors.splice(i, 1);
    else state.followedAuthors.push(book.author);
    save(); e.currentTarget.textContent = state.followedAuthors.includes(book.author) ? 'Вы подписаны на автора' : 'Подписаться на автора';
  });
  const illBox = document.getElementById('illustrations');
  if (illBox) {
    const iaId = id.slice('ext:ia:'.length);
    nativeFetch('https://archive.org/metadata/' + encodeURIComponent(iaId)).then(raw => {
      const meta = JSON.parse(raw);
      const images = (meta.files || [])
        .filter(f => /\.(jpe?g|png)$/i.test(f.name) && !/thumb/i.test(f.name) && (!f.size || +f.size < 3000000))
        .slice(0, 12);
      if (!images.length || !document.getElementById('illustrations') || location.hash !== '#/book/' + id) return;
      illBox.innerHTML = '<div class="section-head"><h2>Иллюстрации издания</h2></div>' +
        '<div class="ill-row">' + images.map(f =>
          `<img src="https://archive.org/download/${encodeURIComponent(iaId)}/${encodeURIComponent(f.name)}" loading="lazy" alt="" onerror="this.remove()">`).join('') + '</div>';
    }).catch(() => {});
  }
  const delBtn = document.getElementById('delete-ext');
  if (delBtn) delBtn.addEventListener('click', async () => {
    if (!confirm('Удалить эту книгу с устройства? Прогресс чтения тоже удалится.')) return;
    try {
      const db = await idb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction('books','readwrite');
        tx.objectStore('books').delete(id);
        tx.oncomplete = resolve; tx.onerror = () => reject(tx.error);
      });
    } catch(e) { toast('Не удалось удалить книгу'); return; }
    delete extBooks[id]; delete bookCache[id]; delete chapterCounts[id];
    delete state.progress[id]; delete state.bookmarks[id];
    state.favorites = state.favorites.filter(x => x !== id);
    state.highlights = (state.highlights || []).filter(h => h.bookId !== id);
    Object.keys(state.collections || {}).forEach(k => {
      state.collections[k] = state.collections[k].filter(x => x !== id);
      if (!state.collections[k].length) delete state.collections[k];
    });
    if (stats().finished) delete stats().finished[id];
    Object.keys(localStorage).filter(k => k.startsWith('svecha.tr.' + id + '.')).forEach(k => localStorage.removeItem(k));
    save(); toast('Книга удалена'); go('#/');
  });
  document.getElementById('read-btn').addEventListener('click', () =>
    go(`#/read/${id}/${p ? p.chapter||0 : 0}`));
  document.getElementById('fav-btn').addEventListener('click', e => {
    const i = state.favorites.indexOf(id);
    if (i >= 0) { state.favorites.splice(i,1); toast('Убрано из избранного'); }
    else { state.favorites.push(id); toast('Добавлено в избранное'); }
    save(); e.currentTarget.classList.toggle('on', state.favorites.includes(id));
  });
  try {
    const data = await loadBook(id);
    if (location.hash !== '#/book/' + id) return;
    const box = document.getElementById('chapters');
    if (!box) return;
    box.innerHTML = `<div class="chapter-list">${data.chapters.map((ch,i) => `
      <button class="chapter-row ${p && p.chapter===i?'current':''}" data-ch="${i}">
        <span class="num">${i+1}</span><span class="t">${esc(chapterLabel(ch.title))}</span>
        ${p && i < p.chapter ? '<span class="done-mark">✓</span>' : ''}
      </button>`).join('')}</div>`;
    box.querySelectorAll('[data-ch]').forEach(b =>
      b.addEventListener('click', () => go(`#/read/${id}/${b.dataset.ch}`)));
  } catch(e) {
    const box = document.getElementById('chapters');
    if (box) box.innerHTML = `<p class="empty">Не удалось открыть текст книги.</p>`;
  }
}

function screenMarks(){
  document.body.classList.remove('reader-mode');
  renderTabs('#/marks');
  const rows = [];
  for (const [bookId, marks] of Object.entries(state.bookmarks)) {
    const book = byId(bookId);
    if (!book) continue;
    for (const m of marks) rows.push({book, m});
  }
  rows.sort((a,b) => (b.m.created||0)-(a.m.created||0));
  const favs = state.favorites.map(byId).filter(Boolean);
  let html = headerHTML() + `<h1 class="page">Закладки</h1>
    <p class="lede">Места, к которым хочется вернуться, и избранные книги.</p>
    <button class="lib-entry" id="cards-entry">${ICONS.sparkle}
      <span class="meta"><b>Карточки слов</b><span>${(state.cards||[]).filter(c => !c.known).length} слов для повторения</span></span>
      <span class="lib-arrow">${ICONS.back}</span></button>`;
  if (rows.length) {
    html += rows.map(({book,m},i) => `
      <div class="mark-row anim" role="button" tabindex="0" data-open-book="${esc(book.id)}" data-open-ch="${m.chapter}" data-open-ratio="${m.ratio}">
        ${coverHTML(book,'sm')}
        <div class="meta"><h3>${esc(book.title)}</h3>
        <p>Глава ${m.chapter+1} · ${Math.round((m.ratio||0)*100)}% главы<br>${esc(m.excerpt||'')}</p></div>
        <button class="mark-del" data-del-book="${esc(book.id)}" data-del-id="${esc(m.id)}" aria-label="Удалить закладку">✕</button>
      </div>`).join('');
  } else {
    html += `<div class="empty"><span class="big">${ICONS.mark}</span>Закладок пока нет.<br>Во время чтения нажми значок закладки вверху страницы.</div>`;
  }
  const highlights = state.highlights || [];
  if (highlights.length) {
    html += `<div class="section-head"><h2>Цитаты и заметки</h2>
      <button id="export-quotes">Экспорт</button></div>` + highlights.map(h => {
      const book = byId(h.bookId);
      return `<div class="quote-card anim">
        <p>«${esc(h.text)}»</p>
        ${h.note ? `<p class="quote-note">${esc(h.note)}</p>` : ''}
        <p class="quote-src">${book ? esc(book.title) + ' · ' : ''}глава ${h.chapter+1}${h.tag ? ' · #' + esc(h.tag) : ''}</p>
        <div class="lib-actions">
          <button class="chip" data-tag-hl="${h.id}">Тег</button>
          <button class="chip" data-img-hl="${h.id}">Картинкой</button>
        </div>
        <button class="mark-del" data-del-hl="${h.id}" aria-label="Удалить цитату">✕</button>
      </div>`;
    }).join('');
  }
  if (favs.length) {
    html += `<div class="section-head"><h2>Избранное</h2></div>
      <div class="shelf">${favs.map(b => `
        <button class="shelf-item" data-book="${b.id}">${coverHTML(b,'md')}
          <p><b>${esc(b.title)}</b><span>${esc(b.author)}</span></p></button>`).join('')}</div>`;
  }
  app.innerHTML = html;
  bindHeader(); bindBookButtons();
  document.querySelectorAll('[data-tag-hl]').forEach(b => b.addEventListener('click', () => {
    const h = (state.highlights || []).find(x => x.id === +b.dataset.tagHl);
    if (!h) return;
    const tag = prompt('Тег для цитаты:', h.tag || '');
    if (tag === null) return;
    h.tag = tag.trim();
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
  document.querySelectorAll('[data-del-hl]').forEach(b => b.addEventListener('click', () => {
    if (!confirm('Удалить эту цитату?')) return;
    state.highlights = (state.highlights || []).filter(h => h.id !== +b.dataset.delHl);
    save(); screenMarks();
  }));
  document.getElementById('cards-entry').addEventListener('click', () => go('#/cards'));
  const exportBtn = document.getElementById('export-quotes');
  if (exportBtn) exportBtn.addEventListener('click', () => {
    const text = (state.highlights || []).map(h => {
      const book = byId(h.bookId);
      return `«${h.text}»\n— ${book ? book.title : 'Скачанная книга'}, глава ${h.chapter+1}` + (h.tag ? ` #${h.tag}` : '') + (h.note ? `\nЗаметка: ${h.note}` : '');
    }).join('\n\n');
    if (window.Android && Android.shareText) Android.shareText('Цитаты из «Свечи»', text);
    else toast('Экспорт доступен в приложении');
  });
  document.querySelectorAll('[data-open-book]').forEach(el => {
    const open = e => {
      if (e.target.closest('[data-del-book]')) return;
      const id = el.dataset.openBook, ch = +el.dataset.openCh;
      state.progress[id] = {chapter:ch, ratio:+el.dataset.openRatio, updated:Date.now()};
      save(); go(`#/read/${id}/${ch}`);
    };
    el.addEventListener('click', open);
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(e); } });
  });
  document.querySelectorAll('[data-del-book]').forEach(el => el.addEventListener('click', e => {
    e.stopPropagation();
    if (!confirm('Удалить эту закладку?')) return;
    const id = el.dataset.delBook;
    state.bookmarks[id] = (state.bookmarks[id]||[]).filter(m => String(m.id) !== el.dataset.delId);
    save(); toast('Закладка удалена'); screenMarks();
  }));
}

function settingsHTML(){
  const s = state.settings;
  const seg = (name, options, value) =>
    `<div class="seg" data-seg="${name}">${options.map(([v,label]) =>
      `<button data-val="${v}" aria-pressed="${String(value)===String(v)}" class="${String(value)===String(v)?'on':''}">${label}</button>`).join('')}</div>`;
  return `
    <div class="set-row"><label>Тема</label>
      <div class="swatches">
        <button class="swatch ${s.theme==='night'?'on':''}" data-theme="night" style="background:#050505;color:#f4f4f4"><b>Чёрная</b><span>как референсы</span></button>
        <button class="swatch ${s.theme==='sepia'?'on':''}" data-theme="sepia" style="background:#2c2c2c;color:#f0f0f0"><b>Серая</b><span>мягче контраст</span></button>
        <button class="swatch ${s.theme==='paper'?'on':''}" data-theme="paper" style="background:#f4f4f4;color:#0a0a0a"><b>Белая</b><span>дневная</span></button>
        <button class="swatch ${s.theme==='parchment'?'on':''}" data-theme="parchment" style="background:#efe3c8;color:#3a2c18"><b>Пергамент</b><span>тёплая</span></button>
        <button class="swatch ${s.theme==='news'?'on':''}" data-theme="news" style="background:#e8e8e6;color:#111"><b>Газета</b><span>контрастная</span></button>
        <button class="swatch ${s.theme==='oled'?'on':''}" data-theme="oled" style="background:#000;color:#fff"><b>OLED</b><span>чистый чёрный</span></button>
      </div>
    </div>
    <div class="set-row"><label>Размер шрифта · <span class="range-val" id="fs-val">${s.fontSize} px</span></label>
      <input type="range" id="fs" min="16" max="25" step="1" value="${s.fontSize}"></div>
    <div class="set-row"><label>Межстрочный интервал</label>
      ${seg('leading', [[1.45,'Плотнее'],[1.65,'Обычный'],[1.9,'Свободнее']], s.leading)}</div>
    <div class="set-row"><label>Шрифт текста</label>
      ${seg('font', [['serif','Антиква'],['sans','Гротеск'],['mono','Моно'],['large','Крупный']], s.font)}</div>
    <div class="set-row"><label>Выравнивание и поля</label>
      ${seg('align', [['justify','По ширине'],['left','Слева']], s.align || 'justify')}
      ${seg('margins', [['normal','Обычные поля'],['wide','Широкие'],['narrow','Узкие']], s.margins || 'normal')}</div>
    <div class="set-row"><label>Режим чтения</label>
      ${seg('readerMode', [['scroll','Прокрутка'],['pages','Страницы']], s.readerMode || 'scroll')}</div>
    <div class="set-row"><label>Тёплый фильтр для глаз · <span class="range-val" id="warm-val">${s.warmth || 0}%</span></label>
      <input type="range" id="warm" min="0" max="45" step="5" value="${s.warmth || 0}"></div>
    <div class="set-row"><label>Акцентный цвет</label>
      ${seg('accent', [['','Ч/б'],['#e8b34b','Золото'],['#7fb069','Зелень'],['#5b8e7d','Мята'],['#bc4b51','Терракота']], s.accent || '')}</div>
    <div class="set-row"><label>Интерфейс и эффекты</label>
      ${seg('largeUi', [['','Обычный размер'],['1','Крупный интерфейс']], s.largeUi ? '1' : '')}
      ${seg('soundFx', [['','Без звука'],['1','Звуки страниц']], s.soundFx ? '1' : '')}
      ${seg('haptics', [['','Без вибрации'],['1','Вибрация при листании']], s.haptics ? '1' : '')}</div>
    <div class="set-row"><label>Иконка приложения</label>
      ${seg('iconVariant', [['flame','Свеча'],['book','Книга'],['moon','Луна']], s.iconVariant || 'flame')}</div>
    <div class="set-row"><label>Тема по времени суток</label>
      ${seg('autoTheme', [['','Вручную'],['1','Авто: день/ночь']], s.autoTheme ? '1' : '')}</div>`;
}
function bindSettings(root, onChange){
  root.querySelectorAll('[data-theme]').forEach(b => b.addEventListener('click', () => {
    state.settings.theme = b.dataset.theme;
    if (state.settings.autoTheme) { state.settings.autoTheme = false; toast('Автотема выключена: тема выбрана вручную'); }
    save(); applyTheme();
    root.querySelectorAll('[data-theme]').forEach(x => x.classList.toggle('on', x===b));
    if (onChange) onChange();
  }));
  const warm = root.querySelector('#warm');
  if (warm) warm.addEventListener('input', () => {
    state.settings.warmth = +warm.value; save();
    const v = root.querySelector('#warm-val'); if (v) v.textContent = warm.value + '%';
    const overlay = document.querySelector('.warmth');
    if (overlay) overlay.style.opacity = warm.value / 100;
  });
  const fs = root.querySelector('#fs');
  if (fs) fs.addEventListener('input', () => {
    state.settings.fontSize = +fs.value; save();
    const v = root.querySelector('#fs-val'); if (v) v.textContent = fs.value + ' px';
    if (onChange) onChange();
  });
  root.querySelectorAll('[data-seg]').forEach(segEl => {
    segEl.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      const name = segEl.dataset.seg;
      state.settings[name] = name === 'leading' ? +b.dataset.val
        : ['autoTheme','largeUi','soundFx','haptics'].includes(name) ? !!b.dataset.val : b.dataset.val;
      if (name === 'autoTheme') applyTheme();
      if (name === 'accent') applyAccent();
      if (name === 'largeUi') document.body.classList.toggle('large-ui', !!b.dataset.val);
      if (name === 'iconVariant' && window.Android && Android.setIconVariant) {
        Android.setIconVariant(b.dataset.val);
        toast('Иконка приложения изменена');
      }
      save();
      segEl.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x===b); x.setAttribute('aria-pressed', String(x===b)); });
      if (onChange) onChange();
    }));
  });
}
function groupSettingsSections(){
  const subtitles = {
    'Вид': 'Тема, шрифт, поля, иконка, крупный интерфейс',
    'Аккаунт и облако': cloudStatus,
    'Обновления': 'Проверка и установка новых версий',
    'Данные': 'Резервная копия, напоминания, о приложении',
  };
  const box = document.getElementById('settings-box');
  if (box && !box.closest('details.acc')) {
    const d = document.createElement('details'); d.className = 'acc';
    d.innerHTML = '<summary><span>Вид<small>' + subtitles['Вид'] + '</small></span></summary>';
    box.parentNode.insertBefore(d, box); d.appendChild(box);
  }
  const heads = [...app.querySelectorAll('.section-head')];
  heads.forEach(head => {
    const title = head.textContent.trim();
    const details = document.createElement('details');
    details.className = 'acc';
    if (/Аккаунт|Обновления/.test(title)) details.open = true;
    const summary = document.createElement('summary');
    const label = /О приложении|Напоминания|Резервная копия/.test(title) ? 'Данные' : title;
    summary.innerHTML = '<span>' + label + (subtitles[label] ? '<small>' + esc(subtitles[label]) + '</small>' : '') + '</span>';
    details.appendChild(summary);
    head.parentNode.insertBefore(details, head);
    let node = head;
    while (node && !(node !== head && node.classList && node.classList.contains('section-head'))) {
      const next = node.nextSibling;
      details.appendChild(node);
      node = next;
    }
  });
}
/* ---------- cloud account & sync (Supabase, same project as «Тушь») ---------- */
const SUPABASE_URL = 'https://juqwksdlxzhhyydudkek.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_GpyKKK0dgOqsH0tPQJKsCg_MlMK2TR5';
let cloudAuth = null;
try { cloudAuth = JSON.parse(localStorage.getItem('svecha.auth') || 'null'); } catch(e) {}
let cloudStatus = cloudAuth ? 'Вход выполнен: ' + (cloudAuth.email || '') : 'Не выполнен вход';
let cloudPushTimer = 0, cloudSyncing = false;
function saveCloudAuth(){
  try {
    if (cloudAuth) localStorage.setItem('svecha.auth', JSON.stringify(cloudAuth));
    else localStorage.removeItem('svecha.auth');
  } catch(e) {}
}
async function supabaseRequest(method, path, body, useToken){
  const headers = {apikey: SUPABASE_ANON_KEY, 'Content-Type':'application/json',
    Authorization: 'Bearer ' + (useToken && cloudAuth ? cloudAuth.accessToken : SUPABASE_ANON_KEY)};
  if (method === 'POST' && path.startsWith('/rest/')) headers.Prefer = 'resolution=merge-duplicates,return=minimal';
  const ctrl = window.AbortController ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), 20000) : 0;
  try {
    const res = await fetch(SUPABASE_URL + path, {method, headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl ? ctrl.signal : undefined});
    const text = await res.text();
    let json = null; try { json = text ? JSON.parse(text) : null; } catch(e) {}
    return {status: res.status, ok: res.ok, json, text};
  } finally { clearTimeout(timer); }
}
async function cloudRefresh(){
  if (!cloudAuth || !cloudAuth.refreshToken) return false;
  const res = await supabaseRequest('POST', '/auth/v1/token?grant_type=refresh_token',
    {refresh_token: cloudAuth.refreshToken}, false);
  if (!res.ok || !res.json || !res.json.access_token) return false;
  cloudAuth.accessToken = res.json.access_token;
  cloudAuth.refreshToken = res.json.refresh_token || cloudAuth.refreshToken;
  if (res.json.user) { cloudAuth.userId = res.json.user.id; cloudAuth.email = res.json.user.email; }
  saveCloudAuth();
  return true;
}
async function cloudRequest(method, path, body){
  let res = await supabaseRequest(method, path, body, true);
  if (res.status === 401 && await cloudRefresh()) res = await supabaseRequest(method, path, body, true);
  return res;
}
function cloudPayload(){
  const copy = JSON.parse(JSON.stringify(state));
  delete copy.welcomed;
  return copy;
}
async function cloudPull(){
  if (!cloudAuth) return false;
  const res = await cloudRequest('GET',
    '/rest/v1/svecha_state?user_id=eq.' + encodeURIComponent(cloudAuth.userId) + '&select=state,updated_at', null);
  if (!res.ok) throw new Error('pull ' + res.status);
  const row = Array.isArray(res.json) ? res.json[0] : null;
  if (!row || !row.state) return false;
  const remote = sanitizeState(Object.assign(defaults(), row.state));
  const localAt = state.updatedAt || 0, remoteAt = remote.updatedAt || 0;
  if (remoteAt > localAt) {
    const welcomed = state.welcomed;
    state = remote; state.welcomed = welcomed; state.design = 2;
    save(); applyTheme(); applyAccent();
    document.body.classList.toggle('large-ui', !!state.settings.largeUi);
    return true;
  }
  return false;
}
async function cloudPush(){
  if (!cloudAuth) return false;
  const res = await cloudRequest('POST', '/rest/v1/svecha_state',
    {user_id: cloudAuth.userId, state: cloudPayload(), updated_at: new Date().toISOString()});
  if (!res.ok) throw new Error('push ' + res.status);
  return true;
}
async function cloudSync(manual){
  if (!cloudAuth || cloudSyncing) return;
  cloudSyncing = true;
  try {
    const pulled = await cloudPull();
    await cloudPush();
    cloudStatus = 'Синхронизировано · ' + new Date().toLocaleTimeString('ru-RU', {hour:'2-digit', minute:'2-digit'});
    if (manual) toast(pulled ? 'Данные из облака применены' : 'Облако обновлено');
    if (pulled && location.hash.startsWith('#/settings')) screenSettings();
    else if (pulled) route();
  } catch(e) {
    cloudStatus = 'Нет связи с облаком, данные только на телефоне';
    if (manual) toast('Не удалось синхронизироваться: проверь интернет');
  } finally {
    cloudSyncing = false;
    const el = document.getElementById('cloud-status');
    if (el) el.textContent = cloudStatus;
  }
}
function scheduleCloudPush(){
  if (!cloudAuth) return;
  clearTimeout(cloudPushTimer);
  cloudPushTimer = setTimeout(() => cloudSync(false), 5000);
}
async function cloudSignIn(email, password, register){
  const path = register ? '/auth/v1/signup' : '/auth/v1/token?grant_type=password';
  const res = await supabaseRequest('POST', path, {email, password}, false);
  if (!res.ok) {
    const msg = (res.json && (res.json.msg || res.json.message || res.json.error_description)) || '';
    throw new Error(msg || ('Ошибка входа ' + res.status));
  }
  const data = res.json || {};
  const session = data.access_token ? data : (data.session || null);
  if (!session || !session.access_token) {
    throw new Error('Аккаунт создан, но вход не выполнен. Попробуй войти с тем же паролем.');
  }
  cloudAuth = {
    accessToken: session.access_token,
    refreshToken: session.refresh_token,
    userId: (session.user || data.user || {}).id,
    email: (session.user || data.user || {}).email || email,
  };
  saveCloudAuth();
  cloudStatus = 'Вход выполнен: ' + cloudAuth.email;
  await cloudSync(false);
}
function screenSettings(){
  document.body.classList.remove('reader-mode');
  renderTabs('#/settings');
  app.innerHTML = headerHTML() + `
    <h1 class="page">Настройки</h1>
    <p class="lede">Вид страницы применяется сразу, в том числе в читалке.</p>
    <div id="settings-box">${settingsHTML()}</div>
    <div class="section-head"><h2>Аккаунт и облако</h2></div>
    <div class="update-card">
      <div class="meta"><b>Облачная синхронизация</b>
      <p id="cloud-status">${esc(cloudStatus)}</p>
      <p>Тот же аккаунт, что в «Туши»: прогресс, закладки, цитаты, карточки и статистика
      хранятся в облаке и восстанавливаются на другом телефоне. Скачанные книги остаются на устройстве.</p></div>
      ${cloudAuth ? `
      <div class="actions">
        <button class="btn" id="cloud-sync" style="flex:1">Синхронизировать</button>
        <button class="btn ghost" id="cloud-logout" style="flex:1">Выйти</button>
      </div>` : `
      <div class="search"><input id="cloud-email" type="email" placeholder="Почта" autocomplete="email"></div>
      <div class="search"><input id="cloud-password" type="password" placeholder="Пароль" autocomplete="current-password"></div>
      <div class="actions">
        <button class="btn" id="cloud-login" style="flex:1">Войти</button>
        <button class="btn ghost" id="cloud-register" style="flex:1">Создать аккаунт</button>
      </div>`}
    </div>
    <div class="section-head"><h2>Обновления</h2></div>
    <div class="update-card">
      <div class="meta"><b>«Свеча» <span id="app-version"></span></b>
      <p id="update-status">Нажми кнопку — приложение проверит, есть ли новая версия, скачает её и предложит установить.</p></div>
      <button class="btn update-btn" id="check-update">${ICONS.download}<span>Проверить обновление</span></button>
    </div>
    <div class="section-head"><h2>О приложении</h2></div>
    <p class="about">«Свеча» — офлайн-библиотека классики: ${BOOKS.length} книг русской и зарубежной
    литературы с настоящими обложками. Встроенные тексты и обложки уже внутри; интернет нужен для
    библиотек, перевода глав, словаря и проверки обновлений. Прогресс чтения, закладки и настройки хранятся только на этом телефоне.
    Обложки — Open Library, тексты — Викитека и Project Gutenberg.</p>
    <div class="section-head"><h2>Напоминания</h2></div>
    <div class="actions">
      <button class="btn ${state.goalReminder?'':'ghost'}" id="goal-reminder" style="flex:1">Цель чтения в 20:00 ${state.goalReminder?'· вкл':'· выкл'}</button>
      <button class="btn ${state.quoteReminder?'':'ghost'}" id="quote-reminder" style="flex:1">Цитата дня в 9:00 ${state.quoteReminder?'· вкл':'· выкл'}</button>
    </div>
    <div class="section-head"><h2>Резервная копия</h2></div>
    <p class="about">Прогресс, закладки, цитаты и статистика одним файлом. Сохрани его в Google Drive —
    на новом телефоне импортируй обратно, и всё вернётся.</p>
    <div class="actions">
      <button class="btn" id="backup-export">Экспорт копии</button>
      <button class="btn ghost" id="backup-import" style="flex:1">Импорт копии</button>
    </div>
    <input type="file" id="backup-file" accept=".json,.txt,application/json" hidden>
    <button class="danger" id="reset">Сбросить прогресс, закладки и настройки</button>`;
  bindHeader();
  bindSettings(document.getElementById('settings-box'));
  bindUpdater();
  const cloudLogin = document.getElementById('cloud-login');
  if (cloudLogin) {
    const doAuth = async register => {
      const email = document.getElementById('cloud-email').value.trim();
      const password = document.getElementById('cloud-password').value;
      if (!email || password.length < 6) { toast('Нужны почта и пароль от 6 символов'); return; }
      cloudLogin.disabled = true;
      try {
        await cloudSignIn(email, password, register);
        toast(register ? 'Аккаунт создан, облако подключено' : 'Вход выполнен, облако подключено');
        screenSettings();
      } catch(e) {
        cloudLogin.disabled = false;
        toast(e.message || 'Не удалось войти');
      }
    };
    cloudLogin.addEventListener('click', () => doAuth(false));
    document.getElementById('cloud-register').addEventListener('click', () => doAuth(true));
  }
  const cloudSyncBtn = document.getElementById('cloud-sync');
  if (cloudSyncBtn) cloudSyncBtn.addEventListener('click', () => cloudSync(true));
  const cloudLogout = document.getElementById('cloud-logout');
  if (cloudLogout) cloudLogout.addEventListener('click', async () => {
    try { await supabaseRequest('POST', '/auth/v1/logout', {}, true); } catch(e) {}
    cloudAuth = null; saveCloudAuth();
    cloudStatus = 'Не выполнен вход';
    toast('Вы вышли из аккаунта. Данные на телефоне остались.');
    screenSettings();
  });
  groupSettingsSections();
  function syncReminders(){
    const quote = QUOTES[dayOfYear() % QUOTES.length];
    if (window.Android && Android.setReminders) {
      Android.setReminders(!!state.goalReminder, !!state.quoteReminder,
        'Цель на сегодня: ' + stats().goal + ' минут чтения. Открой книгу ненадолго.',
        quote.text + ' ' + quote.cite);
    }
  }
  const bindReminder = (id, key, label) => {
    const btn = document.getElementById(id);
    btn.addEventListener('click', () => {
      state[key] = !state[key]; save(); syncReminders();
      btn.className = 'btn ' + (state[key] ? '' : 'ghost');
      btn.textContent = label + (state[key] ? ' · вкл' : ' · выкл');
    });
  };
  bindReminder('goal-reminder', 'goalReminder', 'Цель чтения в 20:00');
  bindReminder('quote-reminder', 'quoteReminder', 'Цитата дня в 9:00');
  document.getElementById('backup-export').addEventListener('click', async () => {
    let ext = [];
    try { ext = await idbAll(); } catch(e) {}
    const payload = JSON.stringify({app:'svecha', version:2, exportedAt:new Date().toISOString(), state, extBooks: ext});
    if (window.Android && Android.shareFile) Android.shareFile('svecha-backup.json', payload);
    else if (window.Android && Android.shareText) Android.shareText('Резервная копия «Свечи»', payload);
    else toast('Экспорт доступен в приложении');
  });
  const backupFile = document.getElementById('backup-file');
  document.getElementById('backup-import').addEventListener('click', () => backupFile.click());
  backupFile.addEventListener('change', async () => {
    const file = backupFile.files[0];
    backupFile.value = '';
    if (!file) return;
    if (file.size > 60 * 1024 * 1024) { toast('Файл копии слишком большой'); return; }
    try {
      const data = JSON.parse(await file.text());
      if (data.app !== 'svecha' || !data.state || typeof data.state !== 'object') throw new Error('bad file');
      if (!confirm('Импорт заменит текущие прогресс, закладки и настройки данными из копии. Продолжить?')) return;
      state = sanitizeState(Object.assign(defaults(), data.state));
      if (Array.isArray(data.extBooks)) {
        for (const rec of data.extBooks) {
          if (rec && rec.id && rec.meta && Array.isArray(rec.chapters)) {
            await idbPut(rec); registerExtBook(rec.meta, rec.chapters.length); delete bookCache[rec.id];
          }
        }
      }
      save(); applyTheme(); applyAccent();
      document.body.classList.toggle('large-ui', !!state.settings.largeUi);
      syncReminders();
      toast('Копия импортирована'); screenSettings();
    } catch(e) { toast('Не удалось прочитать файл копии'); }
  });
  document.getElementById('reset').addEventListener('click', async () => {
    if (!confirm('Сбросить всё: прогресс, закладки, настройки, скачанные книги и кэш переводов?')) return;
    try {
      const db = await idb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction('books','readwrite');
        tx.objectStore('books').clear();
        tx.oncomplete = resolve; tx.onerror = () => reject(tx.error);
      });
    } catch(e) {}
    Object.keys(extBooks).forEach(k => { delete extBooks[k]; delete bookCache[k]; delete chapterCounts[k]; });
    Object.keys(localStorage).filter(k => k.startsWith('svecha.tr.')).forEach(k => localStorage.removeItem(k));
    state = defaults(); state.design = 2; save(); applyTheme(); applyAccent();
    document.body.classList.remove('large-ui');
    if (window.Android && Android.setReminders) Android.setReminders(false, false, '', '');
    if (window.Android && Android.setWidget) Android.setWidget('Свеча', 'Открой книгу', '', 0);
    toast('Всё сброшено'); screenSettings();
  });
}

/* ---------- search: books + full text ---------- */
let searchQuery = '';
function screenSearch(){
  document.body.classList.remove('reader-mode');
  renderTabs('#/catalog');
  app.innerHTML = `
    <div class="back-row"><button class="back-btn" id="back">${ICONS.back} Назад</button></div>
    <h1 class="page">Поиск</h1>
    <p class="lede">Ищет по названиям, авторам и внутри текстов всех ${BOOKS.length + Object.keys(extBooks).length} книг.</p>
    <div class="search">${ICONS.search}<input id="sq" type="search" placeholder="Например: нос, Darcy, вампир…"
      value="${esc(searchQuery)}" autocomplete="off"></div>
    <div id="search-results"></div>`;
  document.getElementById('back').addEventListener('click', () => { if (history.length > 1) history.back(); else go('#/catalog'); });
  const input = document.getElementById('sq');
  let timer = 0;
  input.addEventListener('input', () => {
    searchQuery = input.value;
    clearTimeout(timer);
    timer = setTimeout(() => runSearch(searchQuery), 280);
  });
  setTimeout(() => input.focus(), 60);
  if (searchQuery.trim()) runSearch(searchQuery);
  else {
    const recent = state.recentSearches || [];
    document.getElementById('search-results').innerHTML = recent.length
      ? `<div class="section-head"><h2>Недавние запросы</h2><button id="clear-recent">Очистить</button></div>
         <div class="chips">${recent.map(q => `<button class="chip" data-recent="${esc(q)}">${esc(q)}</button>`).join('')}</div>`
      : `<div class="empty"><span class="big">${ICONS.search}</span>Начни вводить — покажу книги и места в тексте.</div>`;
    const clearBtn = document.getElementById('clear-recent');
    if (clearBtn) clearBtn.addEventListener('click', () => { state.recentSearches = []; save(); screenSearch(); });
    document.querySelectorAll('[data-recent]').forEach(b => b.addEventListener('click', () => {
      searchQuery = b.dataset.recent;
      input.value = searchQuery;
      runSearch(searchQuery);
    }));
  }
}
let searchSeq = 0, recentTimer = 0;
async function runSearch(raw){
  const box = document.getElementById('search-results');
  if (!box) return;
  const seq = ++searchSeq;
  const q = norm(raw.trim());
  if (q.length < 2) { box.innerHTML = ''; return; }
  clearTimeout(recentTimer);
  recentTimer = setTimeout(() => {
    const term = raw.trim();
    if (term.length >= 3) {
      state.recentSearches = [term, ...(state.recentSearches || []).filter(x => norm(x) !== norm(term))].slice(0, 8);
      save();
    }
  }, 1500);
  const bookHits = [...BOOKS, ...Object.values(extBooks)].filter(b => bookHaystack(b).includes(q));
  box.innerHTML = (bookHits.length
    ? `<div class="section-head"><h2>Книги</h2></div><div class="grid">${bookHits.map((b,i) => `
      <button class="book-card pop" style="--d:${i*0.05}s" data-book="${b.id}">${coverHTML(b,'md')}
        <h3>${esc(b.title)}</h3><p>${esc(b.author)}${b.year ? ', ' + b.year : ''}</p></button>`).join('')}</div>`
    : '') + `<p class="loading">Ищем по текстам…</p>`;
  bindBookButtons();
  const textHits = [];
  for (const book of [...BOOKS, ...Object.values(extBooks)]) {
    try {
      const data = await loadBook(book.id);
      data.chapters.forEach((ch, ci) => {
        ch.paragraphs.forEach((para, pi) => {
          const idx = norm(para).indexOf(q);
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
  if (seq !== searchSeq || !document.getElementById('search-results')) return;
  let html = '';
  if (bookHits.length) {
    html += `<div class="section-head"><h2>Книги</h2></div><div class="grid">${bookHits.map((b,i) => `
      <button class="book-card pop" style="--d:${i*0.05}s" data-book="${b.id}">${coverHTML(b,'md')}
        <h3>${esc(b.title)}</h3><p>${esc(b.author)}${b.year ? ', ' + b.year : ''}</p></button>`).join('')}</div>`;
  }
  if (textHits.length) {
    html += `<div class="section-head"><h2>В тексте</h2></div>` + textHits.map((h,i) => `
      <div class="mark-row anim" role="button" tabindex="0" style="--d:${Math.min(i,8)*0.04}s" data-hit-book="${esc(h.book.id)}" data-hit-ch="${h.chapter}" data-hit-ratio="${h.ratio}">
        ${coverHTML(h.book,'sm')}
        <div class="meta"><h3>${esc(h.book.title)}</h3>
        <p>${esc(h.chapterTitle)}<br>${esc(h.snippet)}</p></div>
      </div>`).join('');
  }
  box.innerHTML = html || `<div class="empty">Ничего не нашлось по запросу «${esc(raw.trim())}».</div>`;
  bindBookButtons();
  box.querySelectorAll('[data-hit-book]').forEach(el => el.addEventListener('click', () => {
    const id = el.dataset.hitBook, ch = +el.dataset.hitCh;
    state.progress[id] = {chapter:ch, ratio:+el.dataset.hitRatio, updated:Date.now()};
    save(); go(`#/read/${id}/${ch}`);
  }));
}

/* ---------- self-update (native bridge) ---------- */
function bindUpdater(){
  const btn = document.getElementById('check-update');
  const status = document.getElementById('update-status');
  const verEl = document.getElementById('app-version');
  if (window.Android && Android.getVersion) {
    try { verEl.textContent = Android.getVersion().split('|')[1]; } catch(e) {}
  }
  let pendingApkUrl = null, downloading = false;
  window.onUpdateResult = (json) => {
    let r; try { r = JSON.parse(json); } catch(e) { r = {status:'error'}; }
    if (r.status !== 'downloading') btn.disabled = false;
    if (r.status === 'latest') {
      status.textContent = 'У тебя последняя версия. Обновлений нет.';
      toast('Обновлений нет');
    } else if (r.status === 'available') {
      status.textContent = `Доступна версия ${r.versionName}. ${r.notes || ''} Нажми ещё раз, чтобы скачать и установить.`;
      btn.querySelector('span').textContent = 'Скачать и установить ' + r.versionName;
      pendingApkUrl = r.apkUrl;
    } else if (r.status === 'downloading') {
      downloading = true; btn.disabled = true;
      status.textContent = 'Скачиваю обновление… ' + Math.min(100, r.percent || 0) + '%';
    } else if (r.status === 'installing') {
      downloading = false; pendingApkUrl = null;
      btn.querySelector('span').textContent = 'Проверить обновление';
      status.textContent = 'Скачано. Подтверди установку в окне Android.';
      btn.disabled = false;
    } else if (r.status === 'not_configured') {
      status.textContent = 'Канал обновлений ещё не подключён: Скифу нужно один раз подключить хранилище (Google Drive или GitHub), куда он будет заливать новые версии.';
    } else {
      downloading = false; pendingApkUrl = null;
      btn.querySelector('span').textContent = 'Проверить обновление';
      status.textContent = 'Не удалось проверить обновление. Проверь интернет и попробуй ещё раз.'
        + (r.message ? ' (' + r.message + ')' : '');
      // Запасной путь: манифест напрямую из JS, если нативный запрос не прошёл.
      if (!window.__updFallbackTried) {
        window.__updFallbackTried = true;
        fetch('https://drive.usercontent.google.com/download?id=1U8GqNV7EiUuLJUqhfvGeXuiAMKrC82T2&export=download&confirm=t')
          .then(res => res.json())
          .then(m => {
            const cur = parseInt((window.Android && Android.getVersion ? Android.getVersion() : '0').split('|')[0], 10) || 0;
            if (m.versionCode > cur) {
              status.textContent = 'Доступна версия ' + m.versionName + '. ' + (m.notes || '') + ' Нажми ещё раз, чтобы скачать и установить.';
              btn.querySelector('span').textContent = 'Скачать и установить ' + m.versionName;
              pendingApkUrl = m.apkUrl;
            } else {
              status.textContent = 'У тебя последняя версия. Обновлений нет.';
            }
          })
          .catch(() => {});
      }
    }
  };
  btn.addEventListener('click', () => {
    if (downloading) return;
    if (pendingApkUrl) {
      downloading = true; btn.disabled = true;
      status.textContent = 'Скачиваю обновление…';
      if (window.Android && Android.downloadUpdate) Android.downloadUpdate(pendingApkUrl);
      return;
    }
    if (window.Android && Android.checkUpdate) {
      btn.disabled = true;
      status.textContent = 'Проверяю обновления…';
      Android.checkUpdate();
    } else {
      status.textContent = 'Проверка обновлений работает в установленном приложении.';
    }
  });
}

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
      }, 65000);
      Android.fetchText(url, id);
    });
  }
  const ctrl = window.AbortController ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), 30000) : 0;
  return fetch(url, ctrl ? {signal: ctrl.signal} : undefined)
    .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
    .finally(() => clearTimeout(timer));
}
function openExternal(url){
  if (url && url.startsWith('http://')) url = 'https://' + url.slice(7);
  if (window.Android && Android.openUrl) Android.openUrl(url);
  else window.open(url, '_blank');
}
function parsePlainText(text){
  let t = text.replace(/\r\n?/g, '\n');
  const start = t.search(/\*\*\*\s*START OF (THE|THIS) PROJECT GUTENBERG[^\n]*\n/);
  if (start >= 0) t = t.slice(t.indexOf('\n', start) + 1);
  const end = t.search(/\*\*\*\s*END OF (THE|THIS) PROJECT GUTENBERG/);
  if (end >= 0) t = t.slice(0, end);
  const paras = t.split(/\n\s*\n/).map(x => {
      const lines = x.split('\n').map(l => l.trim()).filter(Boolean);
      const verse = lines.length > 2 && lines.every(l => l.length < 70);
      return verse ? lines.join('\n') : lines.join(' ');
    }).map(x => x.replace(/^\[Illustration:?\s*/i, '').replace(/\]$/, '').trim())
    .filter(x => x.length > 1 || /^\d+$/.test(x))
    .filter(x => !/^\d{1,4}$/.test(x) || x.length > 2);
  const headingRe = /^(CHAPTER|Chapter|PART|Part|BOOK|Book|LETTER|Letter|ACT|Act|SCENE|Scene|CANTO|Canto|ГЛАВА|Глава|ЧАСТЬ|Часть|ПИСЬМО|Письмо|ДЕЙСТВИЕ|Действие|ЯВЛЕНИЕ|Явление|ПЕСНЯ|Песня)\s+([IVXLCDM\d]+|[A-Za-zА-Яа-я]+)\.?(\s+.*)?$/;
  const chapters = [];
  let current = {title:'Начало', paragraphs:[]};
  for (const para of paras) {
    if (para.length < 90 && headingRe.test(para) && current.paragraphs.length > 0) {
      chapters.push(current);
      current = {title: para, paragraphs: []};
    } else current.paragraphs.push(para);
  }
  if (current.paragraphs.length) chapters.push(current);
  const usable = chapters.filter(c => c.paragraphs.length);
  if (usable.length >= 2) return usable;
  const parts = [];
  for (let i = 0; i < paras.length; i += 120) {
    parts.push({title:'Часть ' + (parts.length + 1), paragraphs: paras.slice(i, i + 120)});
  }
  return parts.length ? parts : [{title:'Текст', paragraphs: paras}];
}
async function saveAndOpenBook(meta, chapters, silent){
  await idbPut({id: meta.id, meta, chapters});
  registerExtBook(meta, chapters.length);
  delete bookCache[meta.id];
  if (!silent) {
    toast('Книга сохранена в приложении');
    if (location.hash === '#/libraries') go('#/read/' + meta.id + '/0');
  }
  return true;
}
function detectLang(text){
  const sample = text.slice(0, 4000);
  const cyr = (sample.match(/[а-яё]/gi) || []).length;
  const lat = (sample.match(/[a-z]/gi) || []).length;
  return cyr > lat ? 'ru' : 'en';
}
async function cacheCover(meta){
  if (!meta.coverUrl || meta.coverUrl.startsWith('data:')) return;
  try {
    const res = await fetch(meta.coverUrl);
    if (!res.ok) return;
    const blob = await res.blob();
    if (blob.size > 400000 || !blob.type.startsWith('image/')) return;
    meta.coverUrl = await new Promise(resolve => {
      const r = new FileReader();
      r.onload = () => resolve(r.result); r.onerror = () => resolve(meta.coverUrl);
      r.readAsDataURL(blob);
    });
  } catch(e) {}
}
const downloadingIds = new Set();
async function downloadFromIA(item, btn, silent){
  const bookId = 'ext:ia:' + item.iaId;
  if (downloadingIds.has(bookId)) return false;
  downloadingIds.add(bookId);
  btn.disabled = true; btn.textContent = 'Скачиваю…';
  try {
    const meta = JSON.parse(await nativeFetch('https://archive.org/metadata/' + encodeURIComponent(item.iaId)));
    const files = (meta.files || []).filter(f => /\.txt$/i.test(f.name)
      && !/_files\.xml$|_meta\.txt$|_scandata/i.test(f.name)
      && (!f.size || +f.size < 12000000));
    files.sort((a,b) => {
      const score = f => (/-8\.txt$/i.test(f.name) ? 0 : /-0\.txt$/i.test(f.name) ? 1 : /_djvu\.txt$/i.test(f.name) ? 2 : 3);
      return score(a) - score(b) || (+(b.size||0)) - (+(a.size||0));
    });
    if (!files.length) throw new Error('no text file');
    const text = await nativeFetch('https://archive.org/download/' + encodeURIComponent(item.iaId) + '/' + encodeURIComponent(files[0].name));
    if (!text || text.trim().length < 200 || /^\s*<(html|!doctype)/i.test(text)) throw new Error('bad text');
    const chapters = parsePlainText(text);
    if (!chapters.length || !chapters[0].paragraphs.length) throw new Error('empty');
    const bookMeta = {
      id: bookId, title: item.title, author: item.author || 'Неизвестен',
      year: item.year || '', genre: item.genre || 'Библиотека', lang: item.lang || detectLang(text),
      minutes: Math.max(1, Math.round(text.split(/\s+/).length / 170)),
      coverUrl: item.coverUrl || ('https://archive.org/services/img/' + encodeURIComponent(item.iaId)),
      blurb: '', source: item.source || 'Internet Archive',
    };
    await cacheCover(bookMeta);
    await saveAndOpenBook(bookMeta, chapters, silent);
    return true;
  } catch(e) {
    btn.disabled = false; btn.textContent = 'Читать в приложении';
    if (!silent) toast('Не удалось скачать текст книги');
    return false;
  } finally { downloadingIds.delete(bookId); }
}
let libState = {q:'', source:'all'};
function screenLibraries(){
  document.body.classList.remove('reader-mode');
  renderTabs('#/catalog');
  const sources = [['all','Все'],['ia','Internet Archive'],['ol','Open Library'],['arxiv','Наука · arXiv'],['doaj','Наука · DOAJ'],['wiki','Викитека']];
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
    <div class="chips">${[['cat:physics','arXiv · физика'],['cat:math','arXiv · математика'],['cat:cs','arXiv · информатика'],['cat:q-bio','arXiv · биология'],['cat:econ','arXiv · экономика']].map(([q,label]) =>
      `<button class="chip ghost-chip" data-arxiv-cat="${q}">${label}</button>`).join('')}</div>
    <div class="chips">
      <button class="chip on" data-pack="collection:gutenberg AND language:rus">Офлайн-пак: русская классика</button>
      <button class="chip on" data-pack="collection:gutenberg AND subject:science">Офлайн-пак: наука</button>
      <button class="chip on" data-pack="collection:gutenberg AND subject:children">Офлайн-пак: детская</button>
      ${(state.followedAuthors||[]).length ? '<button class="chip" id="check-authors">Новое у любимых авторов</button>' : ''}
    </div>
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
  document.querySelectorAll('[data-arxiv-cat]').forEach(b => b.addEventListener('click', () => {
    libState.source = 'arxiv';
    libState.q = b.dataset.arxivCat;
    input.value = libState.q;
    document.querySelectorAll('[data-source]').forEach(x => x.classList.toggle('on', x.dataset.source === 'arxiv'));
    runLibrarySearch();
  }));
  document.querySelectorAll('[data-pack]').forEach(b => b.addEventListener('click', async () => {
    if (b.dataset.busy) { b.dataset.cancel = '1'; b.textContent = 'Отменяю…'; return; }
    b.dataset.busy = '1'; delete b.dataset.cancel;
    const originalLabel = b.textContent;
    b.textContent = 'Скачиваю пак… нажми, чтобы отменить';
    try {
      const url = 'https://archive.org/advancedsearch.php?q=' + encodeURIComponent(b.dataset.pack)
        + '&fl[]=identifier,title,creator,date,language&sort[]=downloads desc&rows=5&output=json';
      const data = JSON.parse(await nativeFetch(url));
      let done = 0, skipped = 0;
      for (const d of data.response.docs || []) {
        if (b.dataset.cancel) break;
        if (extBooks['ext:ia:' + d.identifier]) { skipped++; continue; }
        const fakeBtn = {disabled:false, textContent:''};
        const ok = await downloadFromIA({iaId:d.identifier, title:d.title,
          author:Array.isArray(d.creator) ? d.creator.join(', ') : d.creator,
          year:(d.date||'').slice(0,4), source:'Internet Archive',
          lang: /rus/i.test(d.language || '') ? 'ru' : undefined}, fakeBtn, true);
        if (ok) done++;
        b.textContent = 'Скачано книг: ' + done + ' · нажми, чтобы отменить';
      }
      toast(b.dataset.cancel ? 'Скачивание пака отменено' :
        'Офлайн-пак готов: скачано ' + done + (skipped ? ', уже было ' + skipped : ''));
    } catch(e) { toast('Не удалось скачать пак'); }
    delete b.dataset.busy; delete b.dataset.cancel;
    b.disabled = false; b.textContent = originalLabel;
  }));
  const checkAuthors = document.getElementById('check-authors');
  if (checkAuthors) checkAuthors.addEventListener('click', () => {
    libState.source = 'ia';
    libState.q = (state.followedAuthors || []).map(a => 'creator:("' + a.replace(/"/g,'') + '")').join(' OR ');
    input.value = libState.q;
    runLibrarySearch();
  });
  if (libState.q.trim()) runLibrarySearch();
  else document.getElementById('lib-results').innerHTML =
    `<div class="empty"><span class="big">${ICONS.catalog}</span>Введи запрос или выбери раздел выше.<br>Например: Darwin, Пушкин, квантовая физика, Plato.</div>`;
}
const PRESET_QUERIES = {
  'Классика': {ia:'collection:gutenberg AND (language:rus OR language:eng) AND mediatype:texts', ol:'classic literature', arxiv:'', wiki:'Классическая литература'},
  'Наука': {ia:'collection:gutenberg AND subject:science AND mediatype:texts', ol:'science', arxiv:'science', wiki:'Наука'},
  'Философия': {ia:'collection:gutenberg AND subject:philosophy AND mediatype:texts', ol:'philosophy', arxiv:'philosophy of science', wiki:'Философия'},
  'История': {ia:'collection:gutenberg AND subject:history AND mediatype:texts', ol:'history', arxiv:'history', wiki:'История'},
  'Поэзия': {ia:'collection:gutenberg AND subject:poetry AND mediatype:texts', ol:'poetry', arxiv:'', wiki:'Поэзия'},
  'Детская литература': {ia:'collection:gutenberg AND subject:children AND mediatype:texts', ol:'children stories', arxiv:'', wiki:'Детская литература'},
};
async function searchIA(q){
  const preset = PRESET_QUERIES[q];
  const isRawQuery = /creator:|collection:|subject:|language:/.test(q);
  const query = preset ? preset.ia : isRawQuery ? `(${q}) AND mediatype:texts`
    : `(title:("${q.replace(/"/g,'')}") OR creator:("${q.replace(/"/g,'')}") OR (${q.replace(/[():"^~]/g,' ')})) AND mediatype:texts`;
  const url = 'https://archive.org/advancedsearch.php?q=' + encodeURIComponent(query)
    + '&fl[]=identifier,title,creator,date,language,downloads&sort[]=downloads desc&rows=24&output=json';
  const data = JSON.parse(await nativeFetch(url));
  return (data.response.docs || []).map(d => ({
    kind:'ia', iaId:d.identifier, title:d.title || d.identifier,
    author: Array.isArray(d.creator) ? d.creator.join(', ') : (d.creator || ''),
    year: (d.date || '').slice(0,4), source:'Internet Archive',
    lang: /rus/i.test(d.language || '') ? 'ru' : 'en',
    coverUrl:'https://archive.org/services/img/' + encodeURIComponent(d.identifier),
  }));
}
async function searchOL(q){
  const preset = PRESET_QUERIES[q];
  const url = 'https://openlibrary.org/search.json?q=' + encodeURIComponent(preset ? preset.ol : q)
    + '&fields=key,title,author_name,first_publish_year,cover_i,ia,ebook_access,language&limit=24';
  const data = JSON.parse(await nativeFetch(url));
  return (data.docs || []).map(d => ({
    kind:'ol', title:d.title, author:(d.author_name || []).join(', '),
    year:d.first_publish_year || '', source:'Open Library',
    lang: (d.language || []).includes('rus') ? 'ru' : 'en',
    iaId: d.ebook_access === 'public' && d.ia && d.ia.length ? d.ia[0] : null,
    pageUrl: d.key ? 'https://openlibrary.org' + d.key : '',
    coverUrl: d.cover_i ? 'https://covers.openlibrary.org/b/id/' + d.cover_i + '-M.jpg' : '',
  }));
}
async function searchArxiv(q){
  const preset = PRESET_QUERIES[q];
  const query = preset ? preset.arxiv : q;
  if (!query) return [];
  const url = 'https://export.arxiv.org/api/query?search_query=' + encodeURIComponent(query.startsWith('cat:') ? query : 'all:"' + query.replace(/"/g,'') + '"')
    + '&start=0&max_results=10&sortBy=relevance';
  const xml = await nativeFetch(url);
  const doc = new DOMParser().parseFromString(xml, 'text/xml');
  if (doc.querySelector('parsererror')) throw new Error('arXiv: битый ответ');
  return [...doc.querySelectorAll('entry')]
    .filter(e => !/arxiv\.org\/errors/i.test((e.querySelector('id') || {}).textContent || ''))
    .map(e => {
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
const DOAJ_PRESETS = {'Наука':'science','Философия':'philosophy','История':'history','Поэзия':'poetry','Классика':'classic literature','Детская литература':'children literature'};
async function searchDOAJ(q){
  const query = DOAJ_PRESETS[q] || q;
  const url = 'https://doaj.org/api/search/articles/' + encodeURIComponent(query.replace(/\//g,' ')) + '?pageSize=10';
  const data = JSON.parse(await nativeFetch(url));
  return (data.results || []).map(r => {
    const b = r.bibjson || {};
    const link = (b.link || []).find(l => l.type === 'fulltext');
    return {
      kind:'article', title:b.title || 'Без названия',
      author:(b.author || []).map(a => a.name).slice(0,3).join(', '),
      year:b.year || '', summary:(b.abstract || '').replace(/\s+/g,' ').trim(),
      pdfUrl: link ? link.url : '', source:'DOAJ',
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
    snippet:(d.snippet || '').replace(/<[^>]+>/g,'').replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&#39;/g,"'"),
  }));
}
let libSearchSeq = 0;
async function runLibrarySearch(){
  const box = document.getElementById('lib-results');
  if (!box) return;
  const seq = ++libSearchSeq;
  const q = libState.q.trim();
  if (q.length < 2) { box.innerHTML = ''; return; }
  box.innerHTML = `<p class="loading">Ищем по библиотекам…</p>`;
  const jobs = [];
  if (libState.source === 'all' || libState.source === 'ia') jobs.push(['Internet Archive', () => searchIA(q)]);
  if (libState.source === 'all' || libState.source === 'ol') jobs.push(['Open Library', () => searchOL(q)]);
  if (libState.source === 'all' || libState.source === 'arxiv') jobs.push(['arXiv', () => searchArxiv(q)]);
  if (libState.source === 'all' || libState.source === 'doaj') jobs.push(['DOAJ · научные статьи', () => searchDOAJ(q)]);
  if (libState.source === 'all' || libState.source === 'wiki') jobs.push(['Викитека', () => searchWiki(q)]);
  const settled = await Promise.all(jobs.map(async ([label, fn]) => {
    try { return {status:'fulfilled', value: await fn()}; }
    catch(e) { return {status:'rejected', reason:e}; }
  }));
  if (seq !== libSearchSeq || !document.getElementById('lib-results')) return;
  const failed = settled.filter(r => r.status === 'rejected').length;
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
            ${item.kind === 'article' && item.pdfUrl ? `<button class="chip on" data-pdf="${esc(item.pdfUrl)}">Открыть статью</button>` : ''}
            ${(item.kind === 'ia' || (item.kind === 'ol' && item.iaId)) ? (extBooks['ext:ia:' + item.iaId]
              ? `<button class="chip on" data-open-ext="${esc('ext:ia:' + item.iaId)}">Уже скачана · читать</button>`
              : `<button class="chip on" data-read-ia="${i}:${idx}">Читать в приложении</button>`) : ''}
            ${item.kind === 'wiki' ? `<button class="chip on" data-read-wiki="${i}:${idx}">Читать в приложении</button>` : ''}
            ${item.kind === 'ol' && item.pageUrl ? `<button class="chip" data-page="${esc(item.pageUrl)}">Страница книги</button>` : ''}
          </div>
        </div>
      </div>`).join('');
    box._groups = box._groups || {};
    box._groups[i] = res.value;
  });
  box.innerHTML = (html || (failed === jobs.length
    ? `<div class="empty">Библиотеки не отвечают. Проверь интернет и попробуй ещё раз.</div>`
    : `<div class="empty">Ничего не нашлось. Попробуй запрос на английском для зарубежных библиотек.</div>`))
    + (failed && failed < jobs.length ? `<p class="source-note">Часть источников не ответила (${failed} из ${jobs.length}), показаны остальные.</p>` : '');
  box.querySelectorAll('[data-open-ext]').forEach(b => b.addEventListener('click', () =>
    go('#/read/' + b.dataset.openExt + '/' + ((state.progress[b.dataset.openExt]||{}).chapter || 0))));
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
      const url = 'https://ru.wikisource.org/w/api.php?action=query&format=json&prop=extracts&explaintext=1&redirects=1&titles='
        + encodeURIComponent(item.title);
      const data = JSON.parse(await nativeFetch(url));
      const page = Object.values(data.query.pages)[0];
      if (!page.extract || page.extract.trim().length < 50) throw new Error('short');
      await saveAndOpenBook({
        id:'ext:wiki:' + encodeURIComponent(item.title), title:item.title, author:'Викитека', year:'',
        genre:'Библиотека', lang:'ru', minutes:Math.max(1, Math.round(page.extract.split(/\s+/).length / 170)),
        coverUrl:'', blurb:'', source:'Викитека',
      }, parsePlainText(page.extract));
    } catch(e) {
      b.disabled = false; b.textContent = 'Читать в приложении';
      toast('Не удалось получить текст из Викитеки');
    }
  }));
}

function screenStats(){
  document.body.classList.remove('reader-mode');
  renderTabs('#/settings');
  const st = stats();
  const todayMin = Math.round((st.days[todayKey()] || 0) / 60);
  const week = [...Array(7)].map((_,i) => {
    const sec = st.days[todayKey(6-i)] || 0;
    const d = new Date(); d.setDate(d.getDate() - (6-i));
    return {label:'вс пн вт ср чт пт сб'.split(' ')[d.getDay()] || '', min: Math.round(sec/60)};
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
    <div class="section-head"><h2>Достижения</h2></div>
    <div class="ach-grid">${(() => {
      const totalMinAll = Math.round(Object.values(st.days).reduce((a,b) => a+b, 0) / 60);
      state.achievements = state.achievements || {};
      const ach = [
        ['Первая книга', finishedCount >= 1], ['3 книги', finishedCount >= 3],
        ['10 книг', finishedCount >= 10], ['7 дней подряд', streakDays() >= 7],
        ['30 дней подряд', streakDays() >= 30], ['10 часов чтения', totalMinAll >= 600],
        ['50 часов чтения', totalMinAll >= 3000], ['Цель сегодня', todayMin >= st.goal],
      ].map(([label, got]) => {
        if (got && !state.achievements[label]) { state.achievements[label] = todayKey(); save(); }
        return [label, got || !!state.achievements[label]];
      });
      return ach.map(([label, got]) =>
        `<div class="ach ${got?'got':''}">${ICONS.sparkle}<span>${label}</span></div>`).join('');
    })()}</div>
    <div class="section-head"><h2>Отчёт за ${new Date().getFullYear()} год</h2></div>
    <p class="lede">${(() => { const y = String(new Date().getFullYear());
      const ym = Math.round(Object.entries(st.days).filter(([k]) => k.startsWith(y)).reduce((a,[,v]) => a+v, 0) / 60);
      return 'В этом году: ' + ym + ' минут чтения. За всё время: ' + totalMin + ' минут, дочитано книг: ' + finishedCount + ', серия сейчас: ' + streakDays() + ' дн.'; })()}</p>
    <button class="btn" id="share-report">Поделиться отчётом</button>
    <div class="set-row"><label>Цель на день</label>
      <div class="seg" id="goal-seg">${[10,20,30,60].map(g =>
        `<button data-goal="${g}" class="${st.goal===g?'on':''}">${g} мин</button>`).join('')}</div>
    </div>`;
  document.getElementById('back').addEventListener('click', () => history.back());
  document.getElementById('share-report').addEventListener('click', () => {
    const text = `Мой читательский год в «Свече»: ${totalMin} минут чтения, дочитано книг: ${finishedCount}, серия: ${streakDays()} дней подряд.`;
    if (window.Android && Android.shareQuoteImage) Android.shareQuoteImage('Свеча · отчёт чтения', text);
    else if (window.Android && Android.shareText) Android.shareText('Отчёт чтения', text);
    else toast('Поделиться можно из приложения');
  });
  document.querySelectorAll('[data-goal]').forEach(b => b.addEventListener('click', () => {
    stats().goal = +b.dataset.goal; save();
    document.querySelectorAll('[data-goal]').forEach(x => x.classList.toggle('on', x === b));
    if (state.goalReminder && window.Android && Android.setReminders) {
      const quote = QUOTES[dayOfYear() % QUOTES.length];
      Android.setReminders(true, !!state.quoteReminder,
        'Цель на сегодня: ' + stats().goal + ' минут чтения. Открой книгу ненадолго.',
        quote.text + ' ' + quote.cite);
    }
    toast('Цель: ' + stats().goal + ' минут в день');
  }));
}

function screenCards(){
  document.body.classList.remove('reader-mode');
  renderTabs('#/marks');
  let cards = (state.cards || []).filter(c => !c.known);
  let idx = 0, flipped = false, doneCount = 0;
  function draw(){
    const card = cards[idx];
    app.innerHTML = `
      <div class="back-row"><button class="back-btn" id="back">${ICONS.back} Назад</button></div>
      <h1 class="page">Карточки слов</h1>
      <p class="lede">${cards.length ? `Карточка ${Math.min(idx+1, cards.length)} из ${cards.length} · выучено за проход: ${doneCount}` : (doneCount ? 'Колода пройдена. Все слова на сегодня повторены.' : 'Пока пусто или все слова выучены. Выдели слово в книге и нажми «В карточки слов» в переводе.')}</p>
      ${card ? `<button class="flashcard" id="flip">
          <span>${flipped ? esc(card.translation) : esc(card.word)}</span>
          <small>${flipped ? 'перевод' : 'нажми, чтобы перевернуть'}</small>
        </button>
        <div class="actions">
          <button class="btn ghost" id="card-unknown" style="flex:1">Ещё учу</button>
          <button class="btn" id="card-known" style="flex:1">Знаю</button>
        </div>
        <div class="actions">
          <button class="btn ghost" id="card-shuffle" style="flex:1">Перемешать</button>
          <button class="btn ghost" id="card-delete" style="flex:1">Удалить карточку</button>
        </div>` : ''}`;
    document.getElementById('back').addEventListener('click', () => history.back());
    if (!card) return;
    document.getElementById('flip').addEventListener('click', () => { flipped = !flipped; draw(); });
    const next = known => {
      card.known = known;
      card.due = Date.now() + (known ? 3 : 1) * 86400000;
      save();
      if (known) { doneCount++; cards.splice(idx, 1); if (idx >= cards.length) idx = 0; }
      else idx = (idx + 1) % cards.length;
      flipped = false; draw();
    };
    document.getElementById('card-known').addEventListener('click', () => next(true));
    document.getElementById('card-unknown').addEventListener('click', () => next(false));
    document.getElementById('card-shuffle').addEventListener('click', () => {
      cards.sort(() => Math.random() - 0.5); idx = 0; flipped = false; draw();
    });
    document.getElementById('card-delete').addEventListener('click', () => {
      state.cards = (state.cards || []).filter(c => c !== card);
      cards.splice(idx, 1); if (idx >= cards.length) idx = 0;
      save(); flipped = false; draw();
    });
  }
  draw();
}

/* ---------- sheet ---------- */
function openSheet(html){
  const root = document.getElementById('sheet-root');
  root.innerHTML = `<div class="sheet-backdrop"><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div></div>`;
  document.body.style.overflow = 'hidden';
  root.querySelector('.sheet-backdrop').addEventListener('click', e => {
    if (e.target.classList.contains('sheet-backdrop')) closeSheet();
  });
  const first = root.querySelector('.sheet button, .sheet input');
  if (first) setTimeout(() => first.focus(), 50);
  return root.querySelector('.sheet');
}
function closeSheet(){
  document.getElementById('sheet-root').innerHTML = '';
  document.body.style.overflow = '';
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });

/* ---------- reader ---------- */
let readerCleanup = null, readerExit = null;
async function screenReader(id, chapterIdx){
  const book = byId(id);
  if (!book) { go('#/catalog'); return; }
  document.body.classList.add('reader-mode');
  document.body.classList.remove('focus-mode');
  if (window.Android && Android.setReaderActive) Android.setReaderActive(true);
  app.innerHTML = `<p class="loading"><span class="flame-pulse">${ICONS.flame}</span><br>Открываем «${esc(book.title)}»…</p>`;
  let data;
  try { data = await loadBook(id); }
  catch(e){
    document.body.classList.remove('reader-mode');
    if (window.Android && Android.setReaderActive) Android.setReaderActive(false);
    app.innerHTML = `<div class="back-row"><button class="back-btn" id="back">${ICONS.back} Каталог</button></div>
      <p class="empty">Не удалось открыть текст книги.</p>`;
    document.getElementById('back').addEventListener('click', () => go('#/catalog'));
    return;
  }
  let chapter = Math.max(0, Math.min(chapterIdx|0, data.chapters.length - 1));
  state.readerLang = state.readerLang || {};
  let langMode = (book.lang !== 'ru' && state.readerLang[id] === 'ru') ? 'ru' : 'en';
  let parallel = !!(state.parallelText || {})[id];
  const trCache = {};
  function trKey(ch){ return 'svecha.tr.' + id + '.' + ch; }
  function storeTranslation(ch, translated){
    trCache[ch] = translated;
    try {
      localStorage.setItem(trKey(ch), JSON.stringify(translated));
      const idxKey = 'svecha.tr.index';
      let idx = [];
      try { idx = JSON.parse(localStorage.getItem(idxKey) || '[]'); } catch(e) {}
      idx = idx.filter(k => k !== trKey(ch)); idx.push(trKey(ch));
      while (idx.length > 40) localStorage.removeItem(idx.shift());
      localStorage.setItem(idxKey, JSON.stringify(idx));
    } catch(e) {
      Object.keys(localStorage).filter(k => k.startsWith('svecha.tr.') && k !== trKey(ch))
        .slice(0, 10).forEach(k => localStorage.removeItem(k));
      try { localStorage.setItem(trKey(ch), JSON.stringify(translated)); } catch(e2) {}
    }
  }
  function cachedTranslation(ch){
    if (trCache[ch]) return trCache[ch];
    try {
      const raw = localStorage.getItem(trKey(ch));
      if (raw) { trCache[ch] = JSON.parse(raw); return trCache[ch]; }
    } catch(e) {}
    return null;
  }
  const translateInFlight = {};
  function translateChapter(chIdx){
    if (cachedTranslation(chIdx)) return Promise.resolve(cachedTranslation(chIdx));
    if (translateInFlight[chIdx]) return translateInFlight[chIdx];
    translateInFlight[chIdx] = translateParagraphs(data.chapters[chIdx].paragraphs)
      .then(translated => { storeTranslation(chIdx, translated); return translated; })
      .finally(() => { delete translateInFlight[chIdx]; });
    return translateInFlight[chIdx];
  }
  async function translateParagraphs(paras){
    const pieces = [];
    paras.forEach((para, pi) => {
      if (para.length <= 2800) { pieces.push({pi, text:para}); return; }
      const sentences = para.match(/[^.!?…]+[.!?…]+\s*/g) || [para];
      let buf = '';
      sentences.forEach(sent => {
        if (buf.length + sent.length > 2800 && buf) { pieces.push({pi, text:buf}); buf = ''; }
        if (sent.length > 2800) {
          for (let i = 0; i < sent.length; i += 2800) pieces.push({pi, text:sent.slice(i, i+2800)});
        } else buf += sent;
      });
      if (buf) pieces.push({pi, text:buf});
    });
    const out = paras.map(() => '');
    let batch = [], size = 0;
    async function flush(){
      if (!batch.length) return;
      const q = batch.map(x => x.text).join('\n\n');
      const url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=ru&dt=t&q=' + encodeURIComponent(q);
      const ctrl = window.AbortController ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), 30000) : 0;
      let res;
      try { res = await fetch(url, ctrl ? {signal: ctrl.signal} : undefined); }
      finally { clearTimeout(timer); }
      if (!res.ok) throw new Error('translate ' + res.status);
      const json = await res.json();
      if (!Array.isArray(json) || !Array.isArray(json[0])) throw new Error('translate bad response');
      const text = json[0].map(seg => (seg && seg[0]) || '').join('');
      const parts = text.split(/\n\s*\n/);
      if (parts.length === batch.length) {
        batch.forEach((piece, i) => { out[piece.pi] += (out[piece.pi] ? ' ' : '') + parts[i].trim(); });
      } else {
        batch.forEach(piece => { out[piece.pi] += (out[piece.pi] ? ' ' : '') + text.trim(); });
      }
      batch = []; size = 0;
    }
    for (const piece of pieces) {
      if (size + piece.text.length > 3200 && batch.length) await flush();
      batch.push(piece); size += piece.text.length + 2;
    }
    await flush();
    return out;
  }
  const saved = state.progress[id];
  const restoreRatio = (saved && saved.chapter === chapter) ? (saved.ratio || 0) : 0;

  let translatingChapter = -1, sleepTimer = 0;
  function render(ratioToRestore){
    if (readerCleanup) { const c = readerCleanup; readerCleanup = null; c(); }
    if (window.Android && Android.setReaderActive) Android.setReaderActive(true);
    window.onVolumeKey = volumeHandler;
    const ch = data.chapters[chapter];
    if (langMode === 'ru' && !cachedTranslation(chapter) && translatingChapter !== chapter) {
      translatingChapter = chapter;
      const chIdx = chapter;
      translateChapter(chIdx).then(() => {
        translatingChapter = -1;
        if (chapter === chIdx && langMode === 'ru' && location.hash.startsWith('#/read/' + id)) render(ratioNow());
      }).catch(() => {
        translatingChapter = -1;
        toast('Не удалось перевести главу: нужен интернет');
      });
    }
    const s = state.settings;
    app.innerHTML = `
      <div class="warmth" style="opacity:${(s.warmth || 0) / 100}"></div>
      <div class="reader-progress" id="rprog" style="width:0%"></div>
      <div class="reader-top">
        <button class="icon-btn" id="r-back" aria-label="Назад">${ICONS.back}</button>
        <div class="rt-title">${esc(book.title)}</div>
        ${book.lang!=='ru' ? `<button class="icon-btn lang-btn" id="r-lang" aria-label="Язык текста">${langMode==='ru'?'EN':'RU'}</button>
        <button class="icon-btn lang-btn" id="r-parallel" aria-label="Параллельный текст">⇄</button>` : ''}
        <button class="icon-btn" id="r-mark" aria-label="Закладка">${ICONS.mark}</button>
        <button class="icon-btn" id="r-settings" aria-label="Вид страницы" style="font-family:var(--serif);font-weight:700">Аа</button>
      </div>
      <article class="reader-body ${s.readerMode==='pages'?'pages':''} margins-${s.margins||'normal'}" id="rbody"
        style="font-size:${s.font==='large'?s.fontSize+3:s.fontSize}px;line-height:${s.leading};font-family:${s.font==='sans'?'var(--sans)':s.font==='mono'?'var(--mono)':'var(--serif)'};text-align:${s.align||'justify'}">
        <p class="chapter-label">${esc(chapterLabel(ch.title))}</p>
        ${(parallel && cachedTranslation(chapter)
          ? ch.paragraphs.flatMap((p,i) => [p, cachedTranslation(chapter)[i] || ''])
          : (langMode==='ru' && cachedTranslation(chapter) ? cachedTranslation(chapter) : ch.paragraphs)).map((p,i) => {
          const verse = p.includes('\n');
          const drop = i === 0 && !verse && p.length > 90;
          let html = esc(p);
          (state.highlights || []).filter(h => h.bookId === id && h.chapter === chapter)
            .forEach(h => {
              const needle = esc(h.text);
              if (needle && html.includes(needle) && !html.includes('<mark>' + needle))
                html = html.split(needle).join('<mark>' + needle + '</mark>');
            });
          return `<p class="${verse?'verse':''} ${drop?'drop':''}">${html}</p>`;
        }).join('')}
        <div class="chapter-end">· · ·</div>
      </article>
      <div class="sel-bar" id="sel-bar" hidden>
        <button id="sel-highlight">Выделить</button>
        <button id="sel-note">Заметка</button>
        <button id="sel-translate">Перевод</button>
        <button id="sel-ask">Спросить Скифа</button>
      </div>
      <div class="reader-bottom"><div class="inner">
        <button class="nav-btn" id="r-prev" ${chapter===0?'disabled':''}>← Глава</button>
        <button class="pct" id="r-pct" aria-label="Переход по книге"></button>
        <button class="nav-btn" id="r-toc">Оглавление</button>
        <button class="nav-btn primary" id="r-next" ${chapter>=data.chapters.length-1?'disabled':''}>Глава →</button>
      </div></div>`;
    const body = document.getElementById('rbody');
    const pctEl = document.getElementById('r-pct');
    const bar = document.getElementById('rprog');
    function ratioNow(){
      if (state.settings.readerMode === 'pages') {
        const max = body.scrollWidth - body.clientWidth;
        return max <= 0 ? 0 : Math.min(1, Math.max(0, body.scrollLeft / max));
      }
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return max <= 0 ? 0 : Math.min(1, Math.max(0, window.scrollY / max));
    }
    function paint(){
      const r = ratioNow();
      const total = Math.round(((chapter + r) / data.chapters.length) * 100);
      pctEl.innerHTML = `<span>Глава ${chapter+1} из ${data.chapters.length}</span><span>${total}% книги</span>`;
      bar.style.width = total + '%';
      if (chapter === data.chapters.length - 1 && r > 0.95 && !stats().finished[id]) { stats().finished[id] = Date.now(); save(); }
      const marked = (state.bookmarks[id]||[]).some(m => m.chapter === chapter && Math.abs(m.ratio - r) < 0.03);
      const markBtn = document.getElementById('r-mark');
      if (markBtn) markBtn.classList.toggle('on', marked);
    }
    const statsTimer = setInterval(() => {
      if (document.hidden || document.querySelector('.sheet')) return;
      const st = stats();
      st.days[todayKey()] = (st.days[todayKey()] || 0) + 15;
      save();
    }, 15000);
    let saveTimer = 0;
    function onScroll(){
      paint();
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        state.progress[id] = {chapter, ratio: ratioNow(), updated: Date.now()};
        save();
        if (window.Android && Android.setWidget) {
          Android.setWidget(book.title,
            'Глава ' + (chapter+1) + ' из ' + data.chapters.length, id, chapter);
        }
      }, 250);
    }
    window.addEventListener('scroll', onScroll, {passive:true});
    if (state.settings.readerMode === 'pages') {
      body.addEventListener('scroll', onScroll, {passive:true});
      body.addEventListener('click', e => {
        if (window.getSelection().toString().trim()) return;
        const x = e.clientX / window.innerWidth;
        if (x >= 0.28 && x <= 0.72) { document.body.classList.toggle('focus-mode'); return; }
        body.classList.remove('flip'); void body.offsetWidth; body.classList.add('flip'); fx('page');
        const step = body.clientWidth;
        const maxScroll = body.scrollWidth - body.clientWidth;
        if (x > 0.72) {
          if (body.scrollLeft >= maxScroll - 4 && chapter < data.chapters.length - 1) { chapter++; cleanup(); render(0); }
          else body.scrollBy({left: step, behavior:'auto'});
        } else if (body.scrollLeft <= 4 && chapter > 0) { chapter--; cleanup(); render(1); }
        else body.scrollBy({left: -step, behavior:'auto'});
      });
    }
    readerCleanup = () => {
      window.removeEventListener('scroll', onScroll);
      clearInterval(statsTimer); clearTimeout(saveTimer);
    };
    requestAnimationFrame(() => {
      if (state.settings.readerMode === 'pages') {
        const max = body.scrollWidth - body.clientWidth;
        body.scrollLeft = max * (ratioToRestore || 0);
      } else {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        window.scrollTo(0, max * (ratioToRestore || 0));
      }
      paint();
    });
    document.getElementById('r-back').addEventListener('click', () => go('#/book/' + id));
    document.getElementById('r-prev').addEventListener('click', () => {
      if (chapter > 0) { chapter--; cleanup(); render(0); }
    });
    document.getElementById('r-next').addEventListener('click', () => {
      if (chapter < data.chapters.length - 1) { chapter++; cleanup(); render(0); }
      else toast('Книга дочитана. Поздравляю!');
    });
    document.getElementById('r-mark').addEventListener('click', () => {
      const r = ratioNow();
      const list = state.bookmarks[id] = state.bookmarks[id] || [];
      const existing = list.findIndex(m => m.chapter === chapter && Math.abs(m.ratio - r) < 0.03);
      if (existing >= 0) { list.splice(existing,1); toast('Закладка убрана'); }
      let added = false;
      if (existing < 0) {
        added = true;
        const paras = ch.paragraphs;
        const paraEls = body.querySelectorAll('p:not(.chapter-label)');
        let idx = Math.min(paras.length - 1, Math.floor(r * paras.length));
        paraEls.forEach((el, i) => {
          const rect = el.getBoundingClientRect();
          if (rect.top <= window.innerHeight * 0.4 && rect.bottom > 0) idx = Math.min(i, paras.length - 1);
        });
        list.push({id: chapter + '-' + Math.round(r*100) + '-' + Date.now(),
          chapter, ratio:r, created:Date.now(),
          excerpt:(paras[idx]||'').replace(/\s+/g,' ').slice(0,110)});
        toast('Закладка поставлена');
      }
      save(); paint(); fx('mark');
      if (added && !document.querySelector('.bookmark-ribbon')) {
        const ribbon = document.createElement('div');
        ribbon.className = 'bookmark-ribbon';
        document.body.appendChild(ribbon);
        setTimeout(() => ribbon.remove(), 900);
      }
    });
const selBar = document.getElementById('sel-bar');
    let selectedText = '';
    function onSelection(){
      const sel = window.getSelection();
      selectedText = sel ? sel.toString().trim() : '';
      selBar.hidden = !(selectedText.length >= 2 && selectedText.length <= 600);
      if (selectedText.length > 600 && !onSelection.warned) {
        onSelection.warned = true;
        toast('Фрагмент слишком длинный для цитаты (больше 600 символов)');
        setTimeout(() => onSelection.warned = false, 3000);
      }
    }
    document.addEventListener('selectionchange', onSelection);
    const prevCleanup = readerCleanup;
    readerCleanup = () => { document.removeEventListener('selectionchange', onSelection); if (prevCleanup) prevCleanup(); };
    function addHighlight(withNote){
      if (!selectedText) return;
      let note = '';
      if (withNote) {
        note = prompt('Заметка к цитате:');
        if (note === null) return;
      }
      state.highlights = state.highlights || [];
      state.highlights.unshift({id:Date.now() + Math.floor(Math.random()*1000), bookId:id, chapter, text:selectedText, note, created:Date.now()});
      save(); selBar.hidden = true;
      window.getSelection().removeAllRanges();
      toast(withNote ? 'Цитата и заметка сохранены' : 'Цитата выделена');
      render(ratioNow());
    }
    document.getElementById('sel-highlight').addEventListener('click', () => addHighlight(false));
    document.getElementById('sel-note').addEventListener('click', () => addHighlight(true));
    document.getElementById('sel-ask').addEventListener('click', () => {
      const text = `Скиф, объясни этот фрагмент из книги «${book.title}», глава ${chapter+1}:\n\n«${selectedText}»`;
      if (window.Android && Android.shareText) Android.shareText('Вопрос Скифу', text);
      else toast('Доступно в приложении');
    });
    document.getElementById('sel-translate').addEventListener('click', async () => {
      if (!selectedText) return;
      const word = selectedText;
      const sheet = openSheet(`<h3>Перевод</h3><p class="dict-src">${esc(word)}</p><p class="loading">Переводим…</p>`);
      try {
        const url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=ru&dt=t&q=' + encodeURIComponent(word);
        const res = await fetch(url);
        if (!res.ok) throw new Error('translate ' + res.status);
        const json = await res.json();
        if (!Array.isArray(json) || !Array.isArray(json[0])) throw new Error('bad response');
        const text = json[0].map(seg => (seg && seg[0]) || '').join('');
        if (!document.body.contains(sheet)) return;
        sheet.innerHTML = `<div class="grab"></div><h3>Перевод</h3>
          <p class="dict-src">${esc(word)}</p><p class="dict-tr">${esc(text)}</p>
          <div class="chips">
            <button class="chip on" id="dict-speak">Прослушать</button>
            <button class="chip on" id="dict-card">В карточки слов</button>
          </div>`;
        sheet.querySelector('#dict-speak').addEventListener('click', () => {
          if (window.Android && Android.speak) Android.speak(word, /[а-яё]/i.test(word) ? 'ru' : 'en');
          else toast('Озвучка доступна в приложении');
        });
        sheet.querySelector('#dict-card').addEventListener('click', () => {
          state.cards = state.cards || [];
          if (state.cards.some(c => norm(c.word) === norm(word))) { toast('Это слово уже в карточках'); return; }
          state.cards.unshift({id:Date.now() + Math.floor(Math.random()*1000), word, translation:text, known:false});
          save(); toast('Слово добавлено в карточки');
        });
      } catch(e) {
        sheet.innerHTML = `<div class="grab"></div><h3>Перевод</h3><p>Не удалось перевести: нужен интернет.</p>`;
      }
    });
    let touchStart = null;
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
    body.addEventListener('touchcancel', () => { touchStart = null; }, {passive:true});
    body.addEventListener('dblclick', () => {
      if (window.getSelection().toString().trim()) return;
      document.body.classList.toggle('focus-mode');
      toast(document.body.classList.contains('focus-mode') ? 'Режим фокуса: панели скрыты' : 'Панели возвращены');
    });
    const parallelBtn = document.getElementById('r-parallel');
    if (parallelBtn) parallelBtn.addEventListener('click', async () => {
      if (!cachedTranslation(chapter)) {
        parallelBtn.disabled = true; parallelBtn.textContent = '…';
        const chAtStart = chapter;
        try { await translateChapter(chAtStart); }
        catch(e) { toast('Нужен интернет для перевода'); parallelBtn.disabled = false; parallelBtn.textContent = '⇄'; return; }
        if (chapter !== chAtStart) return;
      }
      parallel = !parallel;
      state.parallelText = state.parallelText || {};
      state.parallelText[id] = parallel; save();
      render(ratioNow());
      toast(parallel ? 'Параллельный текст включён' : 'Параллельный текст выключен');
    });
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
      const chAtStart = chapter;
      try {
        await translateChapter(chAtStart);
        if (chapter !== chAtStart) return;
        langMode = 'ru'; state.readerLang[id] = 'ru'; save();
        render(ratioNow());
        toast('Глава переведена на русский');
      } catch(e) {
        langBtn.disabled = false; langBtn.textContent = 'RU';
        toast('Не удалось перевести: нужен интернет');
      }
    });
    document.getElementById('r-settings').addEventListener('click', () => {

      const sheet = openSheet(`<h3>Вид страницы</h3><div id="sheet-settings">${settingsHTML()}</div>`);
      let rerenderTimer = 0;
      bindSettings(sheet.querySelector('#sheet-settings'), () => {
        const s2 = state.settings;
        body.style.fontSize = (s2.font === 'large' ? s2.fontSize + 3 : s2.fontSize) + 'px';
        body.style.lineHeight = s2.leading;
        body.style.fontFamily = s2.font === 'sans' ? 'var(--sans)' : s2.font === 'mono' ? 'var(--mono)' : 'var(--serif)';
        body.style.textAlign = s2.align || 'justify';
        body.className = 'reader-body ' + (s2.readerMode === 'pages' ? 'pages' : '') + ' margins-' + (s2.margins || 'normal');
        clearTimeout(rerenderTimer);
        rerenderTimer = setTimeout(() => { if (!document.querySelector('.sheet')) render(ratioNow()); }, 600);
      });
    });
    document.getElementById('r-pct').addEventListener('click', () => {
      const sheet = openSheet(`<h3>Переход по книге</h3>
        <input type="range" id="jump" min="0" max="100" value="${Math.round(((chapter + ratioNow())/data.chapters.length)*100)}">
        <p class="lede" id="jump-label"></p>
        <div class="chips">
          <button class="chip" data-sleep="15">Таймер сна 15 мин</button>
          <button class="chip" data-sleep="30">30 мин</button>
          <button class="chip" data-sleep="60">60 мин</button>
          <button class="chip" data-sleep="0">Отменить таймер</button>
        </div>
        <div class="chips">
          <button class="chip on" id="chapter-summary">Пересказ главы</button>
          <button class="chip on" id="characters">Персонажи</button>
        </div>
        <div id="sheet-extra"></div>`);
      const jump = sheet.querySelector('#jump');
      const label = sheet.querySelector('#jump-label');
      const paintJump = () => label.textContent = 'Глава ' + Math.min(data.chapters.length, Math.floor(jump.value/100*data.chapters.length)+1) + ' из ' + data.chapters.length + ' · ' + jump.value + '%';
      paintJump();
      jump.addEventListener('input', paintJump);
      jump.addEventListener('change', () => {
        const pos = jump.value / 100 * data.chapters.length;
        chapter = Math.min(data.chapters.length - 1, Math.floor(pos));
        const ratio = jump.value >= 100 ? 1 : pos - Math.floor(pos);
        closeSheet(); cleanup(); render(ratio);
      });
      sheet.querySelectorAll('[data-sleep]').forEach(b => b.addEventListener('click', () => {
        const mins = +b.dataset.sleep;
        clearTimeout(sleepTimer);
        closeSheet();
        if (!mins) { toast('Таймер сна отменён'); return; }
        toast('Таймер сна: ' + mins + ' минут');
        sleepTimer = setTimeout(() => {
          if (!location.hash.startsWith('#/read/' + id)) return;
          const dim = document.createElement('div');
          dim.className = 'sleep-dim';
          dim.innerHTML = '<p>Пора отдыхать.<br>Место чтения сохранено.</p><button>Ещё почитать</button>';
          document.body.appendChild(dim);
          dim.querySelector('button').addEventListener('click', () => dim.remove());
        }, mins * 60000);
      }));
      sheet.querySelector('#chapter-summary').addEventListener('click', () => {
        const paras = data.chapters[chapter].paragraphs;
        const picks = paras.filter(x => x.length > 80).slice(0, 6)
          .map(x => (x.replace(/\b(т\. е\.|т\. д\.|т\. п\.|г\.|стр\.|Mr\.|Mrs\.|Dr\.)/g, m => m.replace(/\./g,'')).match(/^[^.!?]+[.!?]/) || [x.slice(0,160)])[0]);
        sheet.querySelector('#sheet-extra').innerHTML =
          '<h3>Пересказ главы</h3>' + picks.map(x => `<p class="dict-src">${esc(x)}</p>`).join('');
      });
      sheet.querySelector('#characters').addEventListener('click', () => {
        if (sheet._charactersHtml) { sheet.querySelector('#sheet-extra').innerHTML = sheet._charactersHtml; return; }
        const counts = {};
        data.chapters.slice(0, chapter+1).forEach(ch => ch.paragraphs.forEach(para => {
          (para.match(/(?<![.!?]\s|^)[A-ZА-ЯЁ][a-zа-яё]{2,}/g) || []).forEach(name => {
            counts[name] = (counts[name] || 0) + 1;
          });
        }));
        const top = Object.entries(counts).filter(([,n]) => n >= 3)
          .sort((a,b) => b[1]-a[1]).slice(0, 15);
        sheet._charactersHtml = '<h3>Персонажи и имена</h3>' +
          (top.length ? top.map(([name,n]) => `<p class="dict-src"><b>${esc(name)}</b> · упоминаний: ${n}</p>`).join('')
                      : '<p class="dict-src">Пока мало данных.</p>');
        sheet.querySelector('#sheet-extra').innerHTML = sheet._charactersHtml;
      });
    });
    document.getElementById('r-toc').addEventListener('click', () => {
      const sheet = openSheet(`<h3>Оглавление</h3><div class="chapter-list">${
        data.chapters.map((c,i) => `<button class="chapter-row ${i===chapter?'current':''}" data-ch="${i}">
          <span class="num">${i+1}</span><span class="t">${esc(chapterLabel(c.title))}</span>
          ${i < chapter ? '<span class="done-mark">✓</span>' : ''}</button>`).join('')}</div>`);
      sheet.querySelectorAll('[data-ch]').forEach(b => b.addEventListener('click', () => {
        chapter = +b.dataset.ch; closeSheet(); cleanup(); render(0);
      }));
    });
  }
  function cleanup(){
    if (readerCleanup) { readerCleanup(); readerCleanup = null; }
    clearTimeout(sleepTimer);
    if (window.Android && Android.setReaderActive) Android.setReaderActive(false);
    window.onVolumeKey = null;
  }
  readerExit = cleanup;
  function volumeHandler(dir){
    const bar = document.getElementById('sel-bar'); if (bar) bar.hidden = true;
    if (window.getSelection) window.getSelection().removeAllRanges();
    const body = document.getElementById('rbody');
    if (!body) return;
    fx('page');
    if (state.settings.readerMode === 'pages') {
      const maxScroll = body.scrollWidth - body.clientWidth;
      if (dir === 'down' && body.scrollLeft >= maxScroll - 4 && chapter < data.chapters.length - 1) { chapter++; cleanup(); render(0); }
      else if (dir === 'up' && body.scrollLeft <= 4 && chapter > 0) { chapter--; cleanup(); render(1); }
      else body.scrollBy({left: (dir === 'down' ? 1 : -1) * body.clientWidth, behavior:'auto'});
    } else {
      window.scrollBy({top: (dir === 'down' ? 1 : -1) * window.innerHeight * 0.85, behavior:'auto'});
    }
  };
  render(restoreRatio);
}


/* ---------- animated halftone hero (canvas) ---------- */
let heroRaf = 0;
function stopHero(){ if (heroRaf) cancelAnimationFrame(heroRaf); heroRaf = 0; }
function startHero(){
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  let W = 0, H = 0, touch = null;
  function resize(){
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return false;
    if (Math.abs(w - W) < 1 && Math.abs(h - H) < 1) return true;
    W = w; H = h;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    return true;
  }
  const stars = Array.from({length:70}, () => ({
    x:Math.random(), y:Math.random()*0.75, r:Math.random()*1.4+0.4, p:Math.random()*6.28}));
  canvas.parentElement.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    touch = {x:e.clientX-r.left, y:e.clientY-r.top};
  });
  canvas.parentElement.addEventListener('pointerleave', () => touch = null);
  const t0 = performance.now();
  function frame(now){
    if (!document.body.contains(canvas)) { heroRaf = 0; return; }
    if (document.hidden) { heroRaf = requestAnimationFrame(frame); return; }
    if (!resize()) { heroRaf = requestAnimationFrame(frame); return; }
    const t = (now - t0) / 1000;
    ctx.fillStyle = '#000'; ctx.fillRect(0,0,W,H);
    // stars
    for (const st of stars){
      const a = 0.25 + 0.75 * Math.abs(Math.sin(t*1.4 + st.p));
      ctx.fillStyle = `rgba(255,255,255,${a*0.85})`;
      ctx.beginPath(); ctx.arc(st.x*W, st.y*H, st.r, 0, 6.29); ctx.fill();
    }
    // halftone waves: dot grid, brightness from layered sines (clouds / dunes)
    const gap = 9;
    for (let y = gap/2; y < H; y += gap){
      for (let x = gap/2; x < W; x += gap){
        const nx = x / W, ny = y / H;
        let v = Math.sin(nx*5.2 + t*0.55 + Math.sin(ny*4.0 - t*0.35)*1.6)
              + Math.sin((nx+ny)*7.5 - t*0.42)
              + Math.sin(Math.hypot(nx-0.78, ny-0.25)*11 - t*0.8);
        v = v / 3 * 0.5 + 0.5;                       // 0..1
        v = Math.pow(v, 2.4) * (0.25 + ny*0.95);    // denser toward bottom
        if (touch){
          const d = Math.hypot(x-touch.x, y-touch.y);
          if (d < 110) v += (1 - d/110) * 0.85;      // glow under finger
        }
        if (v < 0.045) continue;
        const r = Math.min(3.4, 0.5 + v*3.1);
        ctx.fillStyle = `rgba(255,255,255,${Math.min(1, 0.16 + v)})`;
        ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.fill();
      }
    }
    // drifting sparkle crosses
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.4;
    for (let i=0;i<3;i++){
      const sx = W*(0.18+0.3*i) + Math.sin(t*0.5+i*2.1)*16;
      const sy = H*0.30 + Math.cos(t*0.7+i*1.7)*13;
      const s = 5 + 3.5*Math.abs(Math.sin(t*1.8+i));
      ctx.beginPath();
      ctx.moveTo(sx-s,sy); ctx.lineTo(sx+s,sy);
      ctx.moveTo(sx,sy-s); ctx.lineTo(sx,sy+s);
      ctx.stroke();
    }
    heroRaf = requestAnimationFrame(frame);
  }
  heroRaf = requestAnimationFrame(frame);
}

/* ---------- router ---------- */
function screenCollection(name){
  document.body.classList.remove('reader-mode');
  renderTabs('#/marks');
  const ids = (state.collections || {})[name] || [];
  const books = ids.map(byId).filter(Boolean);
  app.innerHTML = `<div class="back-row"><button class="back-btn" id="back">${ICONS.back} Назад</button></div>
    <h1 class="page">Коллекция · ${esc(name)}</h1>
    <p class="lede">${books.length} ${plural(books.length, ['книга','книги','книг'])}</p>
    <div class="actions">
      <button class="btn ghost" id="rename-collection" style="flex:1">Переименовать</button>
      <button class="btn ghost" id="delete-collection" style="flex:1">Удалить коллекцию</button>
    </div>
    ${books.length ? `<div class="grid">${books.map((b,i) => `
      <button class="book-card pop" style="--d:${(i%6)*0.055}s" data-book="${b.id}">${coverHTML(b,'md')}
        <h3>${esc(b.title)}</h3><p>${esc(b.author)}</p></button>`).join('')}</div>`
      : '<div class="empty">В коллекции пока пусто.</div>'}`;
  bindBookButtons();
  document.getElementById('back').addEventListener('click', () => history.back());
  document.getElementById('rename-collection').addEventListener('click', () => {
    const raw = prompt('Новое название коллекции:', name);
    if (raw === null || !raw.trim()) return;
    state.collections[raw.trim()] = state.collections[name];
    delete state.collections[name]; save();
    go('#/collection/' + encodeURIComponent(raw.trim()));
  });
  document.getElementById('delete-collection').addEventListener('click', () => {
    if (!confirm('Удалить коллекцию «' + name + '»? Сами книги останутся.')) return;
    delete state.collections[name]; save(); go('#/');
  });
}
function route(){
  closeSheet(); stopHero();
  if (readerExit) { readerExit(); readerExit = null; }
  else if (readerCleanup) { readerCleanup(); readerCleanup = null; }
  document.body.classList.remove('focus-mode');
  const hash = location.hash || '#/';
  const parts = hash.replace(/^#\//,'').split('/').map(x => { try { return decodeURIComponent(x); } catch(e) { return x; } });
  window.scrollTo(0,0);
  if (parts[0] === '' ) screenHome();
  else if (parts[0] === 'catalog') screenCatalog();
  else if (parts[0] === 'search') screenSearch();
  else if (parts[0] === 'libraries') screenLibraries();
  else if (parts[0] === 'stats') screenStats();
  else if (parts[0] === 'cards') screenCards();
  else if (parts[0] === 'book') screenBook(parts[1]);
  else if (parts[0] === 'read') screenReader(parts[1], +(parts[2]||0));
  else if (parts[0] === 'marks') screenMarks();
  else if (parts[0] === 'settings') screenSettings();
  else if (parts[0] === 'collection') screenCollection(parts[1] || '');
  else { try { history.replaceState(null, '', '#/'); } catch(e) {} screenHome(); }
}
window.addEventListener('hashchange', route);
Promise.race([loadExtBooks(), new Promise(r => setTimeout(r, 3000))]).then(() => {
  if (window.Android && Android.setReminders && (state.goalReminder || state.quoteReminder)) {
    const quote = QUOTES[dayOfYear() % QUOTES.length];
    Android.setReminders(!!state.goalReminder, !!state.quoteReminder,
      'Цель на сегодня: ' + stats().goal + ' минут чтения. Открой книгу ненадолго.',
      quote.text + ' ' + quote.cite);
  }
  const openStartBook = () => {
    if (window.Android && Android.getStartBook) {
      try {
        const start = Android.getStartBook();
        if (start) {
          const [bid, bch] = start.split('|');
          if (bid && byId(bid)) { go('#/read/' + bid + '/' + (+bch || 0)); return true; }
        }
      } catch(e) {}
    }
    return false;
  };
  window.onStartBook = openStartBook;
  if (!openStartBook()) route();
  if (cloudAuth) setTimeout(() => cloudSync(false), 800);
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
});
