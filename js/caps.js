/* Возможности: строки раскрываются, внутри живые примеры.
   Пример собирается при первом открытии строки. Все данные в примерах выдуманы. */
(() => {
  const caps = [...document.querySelectorAll('.cap')];
  if (!caps.length) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const built = new WeakSet();

  const el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? Math.min(ms, 60) : ms));
  const rub = (n) => Math.round(n).toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₽';

  function setOpen(cap, open) {
    cap.classList.toggle('is-open', open);
    cap.querySelector('.cap-head').setAttribute('aria-expanded', String(open));
    cap.querySelector('.cap-body').inert = !open;
    if (open && !built.has(cap)) {
      built.add(cap);
      const box = cap.querySelector('.cap-demo');
      const make = { sites, bot, ai, crm, flow, dash }[cap.dataset.demo];
      if (box && make) make(box);
    }
  }

  caps.forEach((cap) => {
    cap.querySelector('.cap-head').addEventListener('click', () => {
      const open = !cap.classList.contains('is-open');
      caps.forEach((c) => { if (c !== cap && c.classList.contains('is-open')) setOpen(c, false); });
      setOpen(cap, open);
      if (open) {
        // соседняя строка схлопывается 0,6 с — после этого подтягиваем открытую строку к верху экрана
        setTimeout(() => {
          const top = cap.getBoundingClientRect().top;
          if (top < 70 || top > window.innerHeight * 0.45) window.scrollBy({ top: top - 96, behavior: reduce ? 'auto' : 'smooth' });
        }, reduce ? 0 : 620);
      }
    });
  });

  /* ---------- 1. Сайты: ниша и устройство ---------- */
  function sites(box) {
    const set = {
      remont: { d: 'img/remont-d.webp', m: 'img/remont-m.webp', name: 'лендинг ремонта квартир' },
      tech: { d: 'img/stiralki-d.webp', m: 'img/stiralki-m.webp', name: 'сайт ремонта стиральных машин' },
    };
    box.innerHTML = `<div class="d-sites" data-dev="d">
      <div class="d-bar">
        <div class="seg" role="group" aria-label="Ниша"><button type="button" data-n="remont" aria-pressed="true">Ремонт квартир</button><button type="button" data-n="tech" aria-pressed="false">Ремонт техники</button></div>
        <div class="seg" role="group" aria-label="Устройство"><button type="button" data-d="d" aria-pressed="true">Компьютер</button><button type="button" data-d="m" aria-pressed="false">Телефон</button></div>
      </div>
      <div class="d-stage">
        <div class="d-browser"><div class="d-browser-top" aria-hidden="true"><i></i><i></i><i></i><span>ваш-сайт.ru</span></div><img width="1440" height="900" alt=""></div>
        <div class="d-phone"><img width="780" height="1688" alt=""></div>
      </div></div>`;
    const root = box.firstElementChild;
    const stage = root.querySelector('.d-stage');
    const [imgD, imgM] = stage.querySelectorAll('img');
    let niche = 'remont';
    const show = (n, swap) => {
      const put = () => {
        imgD.src = set[n].d; imgD.alt = 'Демо на компьютере: ' + set[n].name;
        imgM.src = set[n].m; imgM.alt = 'Демо на телефоне: ' + set[n].name;
        stage.classList.remove('is-swap');
      };
      if (!swap || reduce) return put();
      stage.classList.add('is-swap');
      setTimeout(put, 280);
    };
    show(niche, false);
    root.querySelectorAll('[data-n]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.n === niche) return;
      niche = b.dataset.n;
      root.querySelectorAll('[data-n]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      show(niche, true);
    }));
    root.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => {
      root.dataset.dev = b.dataset.d;
      root.querySelectorAll('[data-d]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    }));
  }

  /* ---------- 2. Бот записи ---------- */
  function bot(box) {
    box.innerHTML = `<div class="d-bot"><div class="bot-phone">
      <div class="bot-top"><span class="bot-ava" aria-hidden="true">С</span><div><b>Сервис · запись</b><span>бот</span></div></div>
      <div class="bot-feed" role="log" aria-live="polite"></div>
      <div class="bot-keys"></div></div></div>`;
    const feed = box.querySelector('.bot-feed');
    const keys = box.querySelector('.bot-keys');
    let run = 0;
    const down = () => { feed.scrollTop = feed.scrollHeight; };
    const say = async (text, who, my) => {
      if (who === 'bot') {
        const d = el('div', 'bm dots', '<i></i><i></i><i></i>');
        feed.append(d); down();
        await wait(700);
        d.remove();
      }
      if (my !== run) return false;
      feed.append(el('div', who === 'me' ? 'bm me' : who === 'sys' ? 'bm sys' : 'bm', text));
      down();
      return true;
    };
    const ask = (opts, cb) => {
      keys.innerHTML = '';
      opts.forEach((o) => {
        const b = el('button', o.pay ? 'pay' : '', o.t);
        b.type = 'button';
        b.addEventListener('click', () => { keys.innerHTML = ''; cb(o); });
        keys.append(b);
      });
    };
    const days = () => {
      const d = new Date();
      d.setDate(d.getDate() + 2);
      return ['Сегодня', 'Завтра', d.toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'short' })];
    };
    async function start() {
      const my = ++run;
      feed.innerHTML = ''; keys.innerHTML = '';
      if (!await say('Здравствуйте! Запишу вас на ремонт техники. Что сломалось?', 'bot', my)) return;
      ask([{ t: 'Стиральная машина' }, { t: 'Холодильник' }, { t: 'Посудомойка' }], async (dev) => {
        await say(dev.t, 'me', my);
        if (!await say('Когда удобно, чтобы приехал мастер?', 'bot', my)) return;
        ask(days().map((t) => ({ t })), async (day) => {
          await say(day.t, 'me', my);
          if (!await say('Свободное время&nbsp;— ' + day.t.toLowerCase() + ':', 'bot', my)) return;
          ask([{ t: '10:00' }, { t: '13:30' }, { t: '17:00' }], async (time) => {
            await say(time.t, 'me', my);
            const msg = `Записал: ${dev.t.toLowerCase()}, ${day.t.toLowerCase()} в ${time.t}. Выезд и диагностика&nbsp;— 500&nbsp;₽, можно оплатить сейчас.`;
            if (!await say(msg, 'bot', my)) return;
            ask([{ t: 'Оплатить 500 ₽', pay: true }, { t: 'Оплачу мастеру' }], async (pay) => {
              await say(pay.t, 'me', my);
              if (pay.pay) { await wait(500); await say('Оплата прошла', 'sys', my); }
              if (!await say('Готово, заявка №1042. Напомню за 2 часа до визита.', 'bot', my)) return;
              await wait(300);
              await say('Заявка ушла мастеру и в CRM', 'sys', my);
              ask([{ t: 'Записаться ещё раз' }], () => start());
            });
          });
        });
      });
    }
    start();
  }

  /* ---------- 3. AI-консультант ---------- */
  function ai(box) {
    const docs = [
      ['price', 'Прайс.pdf', 'Диагностика, работы, запчасти'],
      ['sched', 'Расписание мастеров', 'Свободные окна на неделю'],
      ['terms', 'Условия.docx', 'Гарантия, оплата, выезд'],
    ];
    const qa = [
      { q: 'Сколько стоит ремонт стиральной машины?', src: 'price', a: 'Диагностика с выездом — 500 ₽, при ремонте она бесплатна. Замена подшипников — от 3 500 ₽, насоса — от 2 200 ₽. Точную сумму мастер назовёт после диагностики.' },
      { q: 'Можете приехать сегодня?', src: 'sched', a: 'Сегодня есть окна в 13:30 и 17:00. Записать вас на одно из них?' },
      { q: 'Даёте гарантию?', src: 'terms', a: 'Да: на работу и установленные запчасти — 6 месяцев. Гарантийный талон мастер оставит после ремонта.' },
      { q: 'Почините ноутбук?', src: null, a: 'Ноутбуков в прайсе нет, поэтому придумывать не буду. Могу передать вопрос менеджеру — он подскажет.' },
      { q: 'Хочу заказать ремонт', src: null, hand: true, a: 'Отлично! Передаю переписку менеджеру — он напишет вам в рабочее время.' },
    ];
    const names = Object.fromEntries(docs.map((d) => [d[0], d[1]]));
    box.innerHTML = `<div class="d-ai">
      <div class="ai-src"><h4>Материалы консультанта</h4>${docs.map((d) => `<div class="ai-doc" data-k="${d[0]}"><b>${d[1]}</b><span>${d[2]}</span></div>`).join('')}
        <p>Консультант отвечает только по этим материалам. Чего в них нет&nbsp;— не придумывает и зовёт менеджера.</p></div>
      <div class="ai-chat"><div class="ai-top"><b>Консультант сервиса</b><span>отвечает по прайсу и условиям</span></div>
        <div class="ai-feed" role="log" aria-live="polite"><div class="bm">Здравствуйте! Спросите про цены, сроки или гарантию.</div></div>
        <div class="ai-qs">${qa.map((x, i) => `<button type="button" data-i="${i}">${x.q}</button>`).join('')}</div></div></div>`;
    const feed = box.querySelector('.ai-feed');
    const qs = box.querySelector('.ai-qs');
    const btns = [...qs.querySelectorAll('button')];
    const asked = new Set();
    const down = () => { feed.scrollTop = feed.scrollHeight; };
    qs.addEventListener('click', async (e) => {
      const b = e.target.closest('button[data-i]');
      if (!b || b.disabled) return;
      const item = qa[+b.dataset.i];
      asked.add(b);
      btns.forEach((x) => { x.disabled = true; });
      feed.append(el('div', 'bm me', item.q)); down();
      const dots = el('div', 'bm dots', '<i></i><i></i><i></i>');
      await wait(300); feed.append(dots); down();
      box.querySelectorAll('.ai-doc').forEach((d) => d.classList.toggle('is-used', d.dataset.k === item.src));
      await wait(900);
      dots.remove();
      const msg = el('div', 'bm', '');
      feed.append(msg);
      const words = item.a.split(' ');
      for (let i = 0; i < words.length; i++) {
        msg.textContent = words.slice(0, i + 1).join(' ');
        down();
        await wait(38);
      }
      msg.append(el('small', '', item.src ? 'Источник: ' + names[item.src] : 'В материалах этого нет'));
      down();
      if (item.hand) { await wait(400); feed.append(el('div', 'bm sys', 'Заявка с перепиской ушла менеджеру в Telegram')); down(); }
      btns.forEach((x) => { x.disabled = asked.has(x); });
      if (asked.size === btns.length) {
        const again = el('button', '', 'Начать сначала');
        again.type = 'button';
        again.addEventListener('click', () => {
          asked.clear(); again.remove();
          feed.innerHTML = '<div class="bm">Здравствуйте! Спросите про цены, сроки или гарантию.</div>';
          box.querySelectorAll('.ai-doc').forEach((d) => d.classList.remove('is-used'));
          btns.forEach((x) => { x.disabled = false; });
        });
        qs.append(again);
      }
    });
  }

  /* ---------- 4. CRM во фрейме ---------- */
  function crm(box) {
    const narrow = window.matchMedia('(max-width: 767px)').matches;
    if (narrow) {
      box.innerHTML = '<div class="crm-cover"><a class="mini-btn" href="demo/crm/#journal" target="_blank" rel="noopener">Открыть демо CRM</a><p>На телефоне демо откроется в новой вкладке</p></div>';
      return;
    }
    box.innerHTML = '<iframe class="crm-frame" title="Демо CRM сервисного центра" src="demo/crm/#journal" tabindex="-1"></iframe>'
      + '<div class="crm-cover"><button type="button" class="mini-btn">Попробовать демо здесь</button><p>Журнал, заявки, клиенты, склад, касса</p></div>';
    box.querySelector('.crm-cover button').addEventListener('click', () => {
      box.classList.add('is-live');
      const f = box.querySelector('iframe');
      f.removeAttribute('tabindex');
      f.focus();
    });
  }

  /* ---------- 5. Путь заявки ---------- */
  function flow(box) {
    box.innerHTML = `<div class="d-flow">
      <svg class="fl-lines" aria-hidden="true"></svg>
      <div class="fl-node fl-src"><b>Форма на сайте</b><span>сервисный центр</span>
        <div class="fl-form" aria-hidden="true"><i class="fl-name">Иван</i><i>+7 900 000-00-00</i><i class="fl-what">Стиральная машина не сливает</i></div>
        <button type="button" class="mini-btn">Отправить заявку</button></div>
      <div class="fl-node fl-hub"><div><b>n8n</b><span>сценарий</span></div></div>
      <div class="fl-dst">
        <div class="fl-node" data-k="b24"><b>Битрикс24</b><span>сделка и задача</span><ul class="fl-log" aria-live="polite"></ul></div>
        <div class="fl-node" data-k="tg"><b>Telegram</b><span>сообщение менеджеру</span><ul class="fl-log" aria-live="polite"></ul></div>
        <div class="fl-node" data-k="sheet"><b>Google Таблица</b><span>журнал заявок</span><ul class="fl-log" aria-live="polite"></ul></div>
      </div></div>`;
    const root = box.firstElementChild;
    const svg = root.querySelector('.fl-lines');
    const src = root.querySelector('.fl-src');
    const hub = root.querySelector('.fl-hub');
    const dsts = [...root.querySelectorAll('.fl-dst .fl-node')];
    const btn = src.querySelector('button');
    const people = [['Иван', 'Стиральная машина не сливает'], ['Ольга', 'Холодильник не морозит'], ['Пётр', 'Посудомойка шумит'], ['Анна', 'Духовка не греет']];
    let n = 0;
    let paths = [];

    const draw = () => {
      const r = root.getBoundingClientRect();
      const pt = (e, side) => {
        const b = e.getBoundingClientRect();
        const x = { l: b.left, r: b.right, c: b.left + b.width / 2 }[side[0]] - r.left;
        const y = { t: b.top, b: b.bottom, c: b.top + b.height / 2 }[side[1]] - r.top;
        return [x, y];
      };
      const row = hub.getBoundingClientRect().left > src.getBoundingClientRect().right;
      const curve = ([x1, y1], [x2, y2]) => row
        ? `M${x1},${y1} C${(x1 + x2) / 2},${y1} ${(x1 + x2) / 2},${y2} ${x2},${y2}`
        : `M${x1},${y1} C${x1},${(y1 + y2) / 2} ${x2},${(y1 + y2) / 2} ${x2},${y2}`;
      const d = [curve(pt(src, row ? 'rc' : 'cb'), pt(hub, row ? 'lc' : 'ct'))];
      dsts.forEach((t) => d.push(curve(pt(hub, row ? 'rc' : 'cb'), row ? pt(t, 'lc') : pt(t, 'lc'))));
      if (!row) {
        // в столбик: от хаба вниз и к левому краю каждой карточки
        d.length = 1;
        const [hx, hy] = pt(hub, 'cb');
        dsts.forEach((t) => {
          const [, ty] = pt(t, 'lc');
          const lx = t.getBoundingClientRect().left - r.left - 10;
          d.push(`M${hx},${hy} C${hx},${hy + 30} ${lx},${hy + 10} ${lx},${Math.min(ty, hy + 40)} L${lx},${ty} L${lx + 10},${ty}`);
        });
      }
      svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
      svg.innerHTML = d.map((p) => `<path d="${p}"/>`).join('');
      paths = [...svg.querySelectorAll('path')];
    };
    draw();
    new ResizeObserver(draw).observe(root);

    const travel = (path, ms) => new Promise((res) => {
      path.classList.add('is-hot');
      if (reduce) { setTimeout(() => { path.classList.remove('is-hot'); res(); }, 120); return; }
      const dot = el('span', 'fl-dot');
      root.append(dot);
      const len = path.getTotalLength();
      const t0 = performance.now();
      const step = (now) => {
        const k = Math.min(1, (now - t0) / ms);
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        const p = path.getPointAtLength(e * len);
        dot.style.left = p.x + 'px'; dot.style.top = p.y + 'px';
        if (k < 1) requestAnimationFrame(step);
        else { dot.remove(); path.classList.remove('is-hot'); res(); }
      };
      requestAnimationFrame(step);
    });
    const hit = (node) => { node.classList.add('is-hit'); setTimeout(() => node.classList.remove('is-hit'), 650); };
    const log = (node, text) => {
      const ul = node.querySelector('.fl-log');
      ul.prepend(el('li', '', text));
      while (ul.children.length > 2) ul.lastElementChild.remove();
    };

    btn.addEventListener('click', async () => {
      btn.disabled = true;
      const [name, what] = people[n % people.length];
      n++;
      src.querySelector('.fl-name').textContent = name;
      src.querySelector('.fl-what').textContent = what;
      hit(src);
      await travel(paths[0], 650);
      hit(hub);
      await wait(250);
      const texts = [`Сделка #${1041 + n} · ${name}`, `Новая заявка: ${name}, ${what.toLowerCase()}`, `Строка ${57 + n} добавлена`];
      await Promise.all(dsts.map((t, i) => travel(paths[i + 1], 700 + i * 120).then(() => { hit(t); log(t, texts[i]); })));
      btn.disabled = false;
      btn.textContent = 'Отправить ещё одну';
    });
  }

  /* ---------- 6. Дашборд ---------- */
  function dash(box) {
    // выдуманные данные: 30 дней, детерминированный генератор, будни выше выходных
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const today = new Date();
    const days = Array.from({ length: 30 }, (_, i) => {
      const d = new Date(today); d.setDate(today.getDate() - (29 - i));
      const wk = d.getDay() === 0 || d.getDay() === 6;
      const orders = Math.round((wk ? 5 : 9) + rnd() * 6);
      return { d, orders, rev: Math.round(orders * (3200 + rnd() * 1800) / 100) * 100 };
    });
    const fmtDay = (d, long) => d.toLocaleDateString('ru-RU', long ? { weekday: 'short', day: 'numeric', month: 'long' } : { day: 'numeric', month: 'short' }).replace('.', '');
    box.innerHTML = `<div class="d-dash">
      <div class="dash-top"><div><b>Сервисный центр</b><span>CRM, касса и сайт · обновлено 5 минут назад</span></div>
        <div class="seg" role="group" aria-label="Период"><button type="button" data-p="7" aria-pressed="true">Неделя</button><button type="button" data-p="30" aria-pressed="false">Месяц</button></div></div>
      <div class="kpis">
        <div class="kpi"><span>Заявки</span><b data-k="o"></b></div>
        <div class="kpi"><span>Выручка</span><b data-k="r"></b></div>
        <div class="kpi"><span>Средний чек</span><b data-k="a"></b></div>
      </div>
      <div class="chart"><h4>Выручка по дням, ₽</h4><svg role="img"></svg><div class="chart-tip" role="status"></div>
        <div class="dash-tablewrap" hidden><table class="dash-table"><thead><tr><th>День</th><th>Заявки</th><th>Выручка</th></tr></thead><tbody></tbody></table></div></div>
      <div class="dash-foot"><button type="button" class="mini-btn ghosty" data-view>Таблица</button><button type="button" class="mini-btn ghosty" data-csv>Скачать CSV</button></div></div>`;
    const root = box.firstElementChild;
    const svg = root.querySelector('svg');
    const tip = root.querySelector('.chart-tip');
    const chart = root.querySelector('.chart');
    const tableWrap = root.querySelector('.dash-tablewrap');
    let period = 7;

    const nice = (v) => { const p = Math.pow(10, Math.floor(Math.log10(v))); const m = v / p; return (m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; };
    function render(animate) {
      const rows = days.slice(-period);
      const o = rows.reduce((s, x) => s + x.orders, 0);
      const r = rows.reduce((s, x) => s + x.rev, 0);
      root.querySelector('[data-k="o"]').textContent = o;
      root.querySelector('[data-k="r"]').textContent = rub(r);
      root.querySelector('[data-k="a"]').textContent = rub(r / o);
      root.querySelector('tbody').innerHTML = rows.map((x) => `<tr><td>${fmtDay(x.d, true)}</td><td>${x.orders}</td><td>${rub(x.rev)}</td></tr>`).join('');
      const W = svg.clientWidth || 600, H = 220, L = 52, B = 24, T = 6;
      const max = nice(Math.max(...rows.map((x) => x.rev)));
      const y = (v) => T + (H - T - B) * (1 - v / max);
      const slot = (W - L) / rows.length;
      const bw = Math.max(3, Math.min(42, slot - 2));
      const ticks = [0, max / 2, max];
      let s = `<g class="grid">${ticks.map((t) => `<line x1="${L}" x2="${W}" y1="${y(t)}" y2="${y(t)}"/>`).join('')}</g>`;
      s += `<g class="axis">${ticks.map((t) => `<text x="${L - 8}" y="${y(t) + 4}" text-anchor="end">${t >= 1000 ? Math.round(t / 1000) + ' тыс' : t}</text>`).join('')}`;
      rows.forEach((x, i) => {
        if (period === 7 || i % 5 === 4 || i === rows.length - 1) {
          s += `<text x="${L + slot * i + slot / 2}" y="${H - 6}" text-anchor="middle">${period === 7 ? x.d.toLocaleDateString('ru-RU', { weekday: 'short' }) : fmtDay(x.d)}</text>`;
        }
      });
      s += '</g><g class="bars">';
      rows.forEach((x, i) => {
        const bx = L + slot * i + (slot - bw) / 2, by = y(x.rev), base = y(0), rr = Math.min(4, bw / 2, base - by);
        const delay = animate && !reduce ? `style="animation-delay:${Math.min(i * 18, 400)}ms"` : '';
        s += `<path class="bar${animate && !reduce ? ' grow' : ''}" ${delay} data-i="${i}" d="M${bx},${base} V${by + rr} Q${bx},${by} ${bx + rr},${by} H${bx + bw - rr} Q${bx + bw},${by} ${bx + bw},${by + rr} V${base} Z"/>`;
      });
      s += '</g><g class="hits">';
      rows.forEach((x, i) => { s += `<rect data-i="${i}" x="${L + slot * i}" y="${T}" width="${slot}" height="${H - T - B}" fill="transparent"/>`; });
      s += '</g>';
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.setAttribute('aria-label', `Выручка по дням за ${period === 7 ? 'неделю' : 'месяц'}: всего ${rub(r)}`);
      svg.innerHTML = s;
      const bars = svg.querySelector('.bars');
      svg.querySelectorAll('.hits rect').forEach((h) => {
        h.addEventListener('pointerenter', () => {
          const i = +h.dataset.i, x = rows[i];
          bars.classList.add('is-hover');
          bars.querySelectorAll('.bar').forEach((b) => b.classList.toggle('on', +b.dataset.i === i));
          tip.innerHTML = `${fmtDay(x.d, true)}<br><b>${rub(x.rev)}</b> · ${x.orders} заявок`;
          const cr = chart.getBoundingClientRect(), sr = svg.getBoundingClientRect();
          const left = sr.left - cr.left + (L + slot * i + slot / 2) * (sr.width / W);
          tip.style.left = Math.max(70, Math.min(cr.width - 70, left)) + 'px';
          tip.style.top = (sr.top - cr.top + y(x.rev) * (sr.height / H) - 8) + 'px';
          tip.style.opacity = 1;
        });
      });
    }
    render(true);
    svg.addEventListener('pointerleave', () => { svg.querySelector('.bars')?.classList.remove('is-hover'); tip.style.opacity = 0; });
    // первый вызов наблюдателя приходит сразу — пропускаем его, чтобы не сбить анимацию роста
    let firstSize = true;
    new ResizeObserver(() => { if (firstSize) { firstSize = false; return; } render(false); }).observe(svg);
    root.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => {
      period = +b.dataset.p;
      root.querySelectorAll('[data-p]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      render(true);
    }));
    root.querySelector('[data-view]').addEventListener('click', (e) => {
      const toTable = tableWrap.hidden;
      tableWrap.hidden = !toTable;
      svg.style.display = toTable ? 'none' : '';
      e.currentTarget.textContent = toTable ? 'График' : 'Таблица';
    });
    root.querySelector('[data-csv]').addEventListener('click', () => {
      const rows = days.slice(-period);
      const csv = '﻿Дата;Заявки;Выручка, ₽\n' + rows.map((x) => `${x.d.toLocaleDateString('ru-RU')};${x.orders};${x.rev}`).join('\n');
      const a = el('a');
      a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      a.download = 'vyruchka-demo.csv';
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
  }
})();
