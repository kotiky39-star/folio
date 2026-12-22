#!/usr/bin/env python3
import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
p = root / 'assets/www/app.js'
s = p.read_text()
def rep(old, new):
    global s
    assert old in s, 'NOT FOUND: ' + old[:90]
    s = s.replace(old, new, 1)

# settings: align, margins, fonts, focus handled in reader
rep("""    <div class="set-row"><label>Шрифт текста</label>
      ${seg('font', [['serif','С засечками'],['sans','Без засечек']], s.font)}</div>""",
"""    <div class="set-row"><label>Шрифт текста</label>
      ${seg('font', [['serif','Антиква'],['sans','Гротеск'],['mono','Моно'],['large','Крупный']], s.font)}</div>
    <div class="set-row"><label>Выравнивание и поля</label>
      ${seg('align', [['justify','По ширине'],['left','Слева']], s.align || 'justify')}
      ${seg('margins', [['normal','Обычные поля'],['wide','Широкие'],['narrow','Узкие']], s.margins || 'normal')}</div>""")
rep("style=\"font-size:${s.fontSize}px;line-height:${s.leading};font-family:${s.font==='serif'?'var(--serif)':'var(--sans)'}\"",
"style=\"font-size:${s.font==='large'?s.fontSize+3:s.fontSize}px;line-height:${s.leading};font-family:${s.font==='sans'?'var(--sans)':s.font==='mono'?'var(--mono)':'var(--serif)'};text-align:${s.align||'justify'}\"")
rep("<article class=\"reader-body ${s.readerMode==='pages'?'pages':''}\" id=\"rbody\"",
"<article class=\"reader-body ${s.readerMode==='pages'?'pages':''} margins-${s.margins||'normal'}\" id=\"rbody\"")

# page flip animation + focus mode tap center
rep("""      body.addEventListener('click', e => {
        if (window.getSelection().toString().trim()) return;
        const x = e.clientX / window.innerWidth;""",
"""      body.addEventListener('click', e => {
        if (window.getSelection().toString().trim()) return;
        const x = e.clientX / window.innerWidth;
        body.classList.remove('flip'); void body.offsetWidth; body.classList.add('flip');""")
rep("""    const langBtn = document.getElementById('r-lang');""",
"""    body.addEventListener('dblclick', () => {
      document.body.classList.toggle('focus-mode');
      toast(document.body.classList.contains('focus-mode') ? 'Режим фокуса: панели скрыты' : 'Панели возвращены');
    });
    const langBtn = document.getElementById('r-lang');""")

# sleep timer + summary + characters in TOC sheet: add buttons under reader bottom pct tap
rep("""        <div class="pct" id="r-pct"></div>""",
"""        <button class="pct" id="r-pct" aria-label="Переход по книге"></button>""")
rep("""    document.getElementById('r-toc').addEventListener('click', () => {""",
"""    document.getElementById('r-pct').addEventListener('click', () => {
      const sheet = openSheet(`<h3>Переход по книге</h3>
        <input type="range" id="jump" min="0" max="100" value="${Math.round(((chapter)/data.chapters.length)*100)}">
        <p class="lede" id="jump-label"></p>
        <div class="chips">
          <button class="chip" data-sleep="15">Таймер сна 15 мин</button>
          <button class="chip" data-sleep="30">30 мин</button>
          <button class="chip" data-sleep="60">60 мин</button>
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
        chapter = Math.min(data.chapters.length-1, Math.floor(jump.value/100*data.chapters.length));
        closeSheet(); cleanup(); render(0);
      });
      sheet.querySelectorAll('[data-sleep]').forEach(b => b.addEventListener('click', () => {
        const mins = +b.dataset.sleep;
        closeSheet(); toast('Таймер сна: ' + mins + ' минут');
        setTimeout(() => {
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
          .map(x => (x.match(/^[^.!?]+[.!?]/) || [x.slice(0,160)])[0]);
        sheet.querySelector('#sheet-extra').innerHTML =
          '<h3>Пересказ главы</h3>' + picks.map(x => `<p class="dict-src">${esc(x)}</p>`).join('');
      });
      sheet.querySelector('#characters').addEventListener('click', () => {
        const counts = {};
        data.chapters.slice(0, chapter+1).forEach(ch => ch.paragraphs.forEach(para => {
          (para.match(/(?<![.!?]\\s|^)[A-ZА-ЯЁ][a-zа-яё]{2,}/g) || []).forEach(name => {
            counts[name] = (counts[name] || 0) + 1;
          });
        }));
        const top = Object.entries(counts).filter(([,n]) => n >= 3)
          .sort((a,b) => b[1]-a[1]).slice(0, 15);
        sheet.querySelector('#sheet-extra').innerHTML = '<h3>Персонажи и имена</h3>' +
          (top.length ? top.map(([name,n]) => `<p class="dict-src"><b>${esc(name)}</b> · упоминаний: ${n}</p>`).join('')
                      : '<p class="dict-src">Пока мало данных.</p>');
      });
    });
    document.getElementById('r-toc').addEventListener('click', () => {""")

# personal speed + forecast on book page
rep("""    <p class="blurb">${esc(book.blurb)}</p>""",
"""    <p class="blurb">${esc(book.blurb)}</p>
    ${(() => {
      const st = stats();
      const totalMin = Object.values(st.days).reduce((a,b) => a+b, 0) / 60;
      const readEquiv = Object.entries(state.progress).reduce((sum, [bid, pr]) => {
        const b = byId(bid); if (!b) return sum;
        return sum + progressPct(b, chapterCounts[bid]) / 100 * b.minutes;
      }, 0);
      const factor = (totalMin > 30 && readEquiv > 10) ? totalMin / readEquiv : 1;
      const left = Math.max(0, Math.round(book.minutes * (1 - pct/100) * factor));
      const days = Math.max(1, Math.ceil(left / Math.max(1, st.goal)));
      const finish = new Date(Date.now() + days * 86400000);
      return pct < 100 ? `<p class="source-note">По твоему темпу осталось примерно ${left} мин чтения · при цели ${st.goal} мин в день дочитаешь к ${finish.toLocaleDateString('ru-RU', {day:'numeric', month:'long'})}.</p>` : '';
    })()}""")

# widget update on progress save
rep("""        state.progress[id] = {chapter, ratio: ratioNow(), updated: Date.now()};
        save();""",
"""        state.progress[id] = {chapter, ratio: ratioNow(), updated: Date.now()};
        save();
        if (window.Android && Android.setWidget) {
          Android.setWidget(book.title,
            'Глава ' + (chapter+1) + ' из ' + data.chapters.length);
        }""")

# achievements + year report in stats
rep("""    <div class="set-row"><label>Цель на день</label>""",
"""    <div class="section-head"><h2>Достижения</h2></div>
    <div class="ach-grid">${(() => {
      const totalMinAll = Math.round(Object.values(st.days).reduce((a,b) => a+b, 0) / 60);
      const ach = [
        ['Первая книга', finishedCount >= 1], ['3 книги', finishedCount >= 3],
        ['10 книг', finishedCount >= 10], ['7 дней подряд', streakDays() >= 7],
        ['30 дней подряд', streakDays() >= 30], ['10 часов чтения', totalMinAll >= 600],
        ['50 часов чтения', totalMinAll >= 3000], ['Цель сегодня', todayMin >= st.goal],
      ];
      return ach.map(([label, got]) =>
        `<div class="ach ${got?'got':''}">${ICONS.sparkle}<span>${label}</span></div>`).join('');
    })()}</div>
    <div class="section-head"><h2>Годовой отчёт</h2></div>
    <p class="lede">За всё время: ${totalMin} минут чтения, дочитано книг: ${finishedCount},
    серия сейчас: ${streakDays()} дн.</p>
    <button class="btn" id="share-report">Поделиться отчётом</button>
    <div class="set-row"><label>Цель на день</label>""")
rep("""  document.querySelectorAll('[data-goal]').forEach(b => b.addEventListener('click', () => {""",
"""  document.getElementById('share-report').addEventListener('click', () => {
    const text = `Мой читательский год в «Свече»: ${totalMin} минут чтения, дочитано книг: ${finishedCount}, серия: ${streakDays()} дней подряд.`;
    if (window.Android && Android.shareQuoteImage) Android.shareQuoteImage('Свеча · отчёт чтения', text);
    else if (window.Android && Android.shareText) Android.shareText('Отчёт чтения', text);
  });
  document.querySelectorAll('[data-goal]').forEach(b => b.addEventListener('click', () => {""")

# reminders settings
rep("""    <div class="section-head"><h2>Резервная копия</h2></div>""",
"""    <div class="section-head"><h2>Напоминания</h2></div>
    <div class="actions">
      <button class="btn ${state.goalReminder?'':'ghost'}" id="goal-reminder" style="flex:1">Цель чтения в 20:00 ${state.goalReminder?'· вкл':'· выкл'}</button>
      <button class="btn ${state.quoteReminder?'':'ghost'}" id="quote-reminder" style="flex:1">Цитата дня в 9:00 ${state.quoteReminder?'· вкл':'· выкл'}</button>
    </div>
    <div class="section-head"><h2>Резервная копия</h2></div>""")
rep("""  document.getElementById('backup-export').addEventListener('click', () => {""",
"""  function syncReminders(){
    const quote = QUOTES[new Date().getDate() % QUOTES.length];
    if (window.Android && Android.setReminders) {
      Android.setReminders(!!state.goalReminder, !!state.quoteReminder,
        'Цель на сегодня: ' + stats().goal + ' минут чтения. Открой книгу ненадолго.',
        quote.text + ' ' + quote.cite);
    }
  }
  document.getElementById('goal-reminder').addEventListener('click', () => {
    state.goalReminder = !state.goalReminder; save(); syncReminders(); screenSettings();
  });
  document.getElementById('quote-reminder').addEventListener('click', () => {
    state.quoteReminder = !state.quoteReminder; save(); syncReminders(); screenSettings();
  });
  document.getElementById('backup-export').addEventListener('click', () => {""")

p.write_text(s)
print('patched v1.7a')
