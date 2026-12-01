/* Демо CRM/ERP сервисного центра. Все данные выдуманы и живут только в памяти страницы. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const plural = (n, one, few, many) => { const d = n % 10, h = n % 100; return d === 1 && h !== 11 ? one : d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many; };
  const rub = (n) => Math.round(n).toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₽';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (window.self !== window.top) document.body.classList.add('is-embed');

  /* ---------- данные ---------- */
  let seed = 20261201;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const hm = (h) => `${Math.floor(h)}:${h % 1 ? '30' : '00'}`;
  const nowH = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
  const dayDate = (off) => { const d = new Date(); d.setDate(d.getDate() + off); return d; };
  const dayName = (off, long) => off === 0 ? 'Сегодня' : off === -1 ? 'Вчера' : off === 1 ? 'Завтра'
    : dayDate(off).toLocaleDateString('ru-RU', long ? { weekday: 'long', day: 'numeric', month: 'long' } : { day: 'numeric', month: 'short' });
  const clock = () => new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

  const STATUS = [['new', 'Новая'], ['diag', 'Диагностика'], ['parts', 'Ждёт запчасть'], ['work', 'В ремонте'], ['done', 'Готово']];
  const stName = Object.fromEntries(STATUS);
  const chip = (s) => `<span class="chip st-${s}">${stName[s]}</span>`;
  const MASTERS = [
    { id: 'm1', name: 'Алексей Ковалёв', short: 'Алексей К.', ini: 'АК', skill: 'Стиральные машины', pct: 40 },
    { id: 'm2', name: 'Дмитрий Орлов', short: 'Дмитрий О.', ini: 'ДО', skill: 'Холодильники', pct: 40 },
    { id: 'm3', name: 'Сергей Лебедев', short: 'Сергей Л.', ini: 'СЛ', skill: 'Посудомойки и плиты', pct: 35 },
  ];
  const master = (id) => MASTERS.find((m) => m.id === id);
  const DEVICES = {
    m1: [['Стиральная машина Bosch', 'Не сливает воду'], ['Стиральная машина LG', 'Шумит при отжиме'], ['Стиральная машина Indesit', 'Не включается'], ['Стиральная машина Samsung', 'Течёт снизу']],
    m2: [['Холодильник Atlant', 'Не морозит'], ['Холодильник Samsung', 'Шумит компрессор'], ['Холодильник LG', 'Намерзает лёд в камере']],
    m3: [['Посудомойка Bosch', 'Не греет воду'], ['Посудомойка Electrolux', 'Ошибка E24'], ['Варочная панель Gorenje', 'Не работает конфорка'], ['Духовой шкаф Hansa', 'Не греет']],
  };
  const ALL_DEVICES = [...new Set(Object.values(DEVICES).flat().map((d) => d[0]))];
  const deviceMaster = (dev) => Object.keys(DEVICES).find((k) => DEVICES[k].some((d) => d[0] === dev)) || 'm1';
  const FIRST_F = ['Анна', 'Ирина', 'Ольга', 'Мария', 'Елена', 'Наталья', 'Татьяна', 'Юлия', 'Светлана', 'Екатерина'];
  const FIRST_M = ['Игорь', 'Павел', 'Андрей', 'Михаил', 'Николай', 'Виктор', 'Роман', 'Олег'];
  const LAST = ['Смирнов', 'Кузнецов', 'Попов', 'Васильев', 'Петров', 'Соколов', 'Михайлов', 'Новиков', 'Морозов', 'Волков', 'Алексеев', 'Семёнов', 'Егоров', 'Павлов'];
  const DISTRICTS = ['Ленинский', 'Октябрьский', 'Кировский', 'Центральный', 'Калининский', 'Заельцовский', 'Советский'];
  const SOURCES = ['Сайт', 'Telegram', 'Авито', 'WhatsApp', 'Звонок'];
  const PAY = ['Наличные', 'Карта', 'СБП'];
  const ini = (n) => n.split(' ').map((w) => w[0]).slice(0, 2).join('');

  const clients = Array.from({ length: 18 }, (_, i) => {
    const f = rnd() < 0.55;
    const name = (f ? pick(FIRST_F) : pick(FIRST_M)) + ' ' + pick(LAST) + (f ? 'а' : '');
    return { id: 'c' + (i + 1), name, phone: `+7 900 0${String(10 + i).padStart(2, '0')}-${String(Math.floor(rnd() * 90) + 10)}-${String(Math.floor(rnd() * 90) + 10)}`, district: pick(DISTRICTS), source: pick(SOURCES) };
  });
  const client = (id) => clients.find((c) => c.id === id);

  const orders = [];
  const SLOTS = [9, 10.5, 12, 13.5, 15, 16.5, 18];
  for (let off = -13; off <= 3; off++) {
    MASTERS.forEach((m) => {
      const n = 2 + Math.floor(rnd() * 3);
      const slots = SLOTS.filter(() => rnd() < 0.6).slice(0, n);
      slots.forEach((h) => {
        const [device, problem] = pick(DEVICES[m.id]);
        const end = h + (rnd() < 0.5 ? 1 : 1.5);
        let status = 'new';
        if (off < 0) status = rnd() < 0.9 ? 'done' : 'parts';
        else if (off === 0) {
          const nh = nowH();
          status = end <= nh ? (rnd() < 0.85 ? 'done' : 'parts') : h <= nh ? 'work' : rnd() < 0.3 ? 'diag' : 'new';
        } else status = rnd() < 0.2 ? 'diag' : 'new';
        const price = Math.round((1500 + rnd() * 6000) / 100) * 100;
        const paid = status === 'done';
        orders.push({ id: 0, day: off, start: h, dur: end - h, master: m.id, client: pick(clients).id, device, problem, status, price, type: rnd() < 0.75 ? 'Выезд' : 'В мастерской', source: pick(SOURCES), paid, pay: paid ? pick(PAY) : '', parts: [] });
      });
    });
  }
  orders.sort((a, b) => a.day - b.day || a.start - b.start).forEach((o, i) => { o.id = 1001 + i; });
  let nextId = 1001 + orders.length;
  const order = (id) => orders.find((o) => o.id === id);

  const stock = [
    ['Подшипник 6205', 'Bosch, Indesit', 8, 4, 450], ['Сливной насос Askoll', 'универсальный', 3, 3, 1600], ['Ремень привода 1192 J5', 'LG, Samsung', 6, 3, 520],
    ['ТЭН 1950 Вт', 'Bosch, Siemens', 2, 3, 1350], ['Манжета люка', 'Indesit, Ariston', 5, 2, 980], ['Термостат К59', 'Atlant', 4, 2, 870],
    ['Фреон R600a, баллон', 'холодильники', 7, 3, 690], ['Пусковое реле', 'Atlant, Stinol', 1, 2, 540], ['Циркуляционный насос', 'Bosch, Electrolux', 2, 1, 3900],
    ['Конфорка Hi-Light', 'Gorenje, Hansa', 3, 1, 2100],
  ].map(([name, fit, qty, min, price], i) => ({ id: 'p' + (i + 1), name, fit, qty, min, price }));
  const supplier = [];
  let supplierSent = false;
  const moves = [
    { t: 'вчера', text: 'Подшипник 6205 · списан в заявку', d: -1 },
    { t: 'вчера', text: 'Фреон R600a · приход от поставщика', d: +5 },
  ];
  const expenses = [{ t: '09:40', text: 'Бензин на выезды', sum: 1500 }, { t: '11:15', text: 'Закупка расходников', sum: 2300 }];

  const dialogs = [
    { c: 'c1', ch: 'tg', unread: 2, msgs: [[0, 'Здравствуйте! Стиральная машина не сливает воду, можно мастера сегодня?', '10:02'], [0, 'Bosch, лет шесть ей', '10:03']] },
    { c: 'c2', ch: 'wa', unread: 1, msgs: [[1, 'Добрый день! Мастер Алексей приедет к вам в 13:30.', '09:15'], [0, 'Хорошо. А он уже выехал?', '13:05']] },
    { c: 'c3', ch: 'site', unread: 1, msgs: [[0, 'Заявка с сайта: холодильник Atlant не морозит. Удобно после 18:00.', '11:40']] },
    { c: 'c4', ch: 'avito', unread: 0, msgs: [[0, 'Сколько стоит замена подшипника на LG?', 'вчера'], [1, 'От 3 500 ₽ с работой, точнее скажет мастер после диагностики.', 'вчера'], [0, 'Понял, спасибо', 'вчера']] },
    { c: 'c5', ch: 'tg', unread: 0, msgs: [[1, 'Ремонт готов, гарантия 6 месяцев. Спасибо, что выбрали нас!', 'вчера'], [0, 'Спасибо, всё работает', 'вчера']] },
    { c: 'c6', ch: 'wa', unread: 1, msgs: [[0, 'Посудомойка снова показывает ошибку E24', '12:20']] },
  ];
  const CH = { tg: ['Telegram', 'ch-tg'], wa: ['WhatsApp', 'ch-wa'], site: ['Сайт', 'ch-site'], avito: ['Авито', 'ch-avito'] };
  let activeChat = 0;

  const tasks = [
    { id: 1, text: 'Заказать ТЭНы и пусковые реле', who: 'Администратор', col: 'today', done: false },
    { id: 2, text: 'Перезвонить по гарантийной заявке Electrolux', who: 'Сергей Л.', col: 'today', done: false },
    { id: 3, text: 'Ответить на отзыв на Авито', who: 'Администратор', col: 'today', done: false },
    { id: 4, text: 'Сверить кассу за неделю', who: 'Администратор', col: 'later', done: false },
    { id: 5, text: 'Обновить прайс на сайте', who: 'Администратор', col: 'later', done: false },
    { id: 6, text: 'Забрать насос у поставщика', who: 'Дмитрий О.', col: 'today', done: true },
  ];
  let taskId = 7;
  const salaryPaid = new Set();

  /* ---------- оболочка ---------- */
  const view = $('#view');
  const title = $('#view-title');
  const q = $('#q');
  const toastEl = $('#toast');
  let toastT = 0;
  const toast = (t) => { toastEl.textContent = t; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2400); };
  const match = (...parts) => { const s = q.value.trim().toLowerCase(); return !s || parts.join(' ').toLowerCase().includes(s); };

  const ROUTES = { journal: ['Журнал', vJournal], board: ['Заявки', vBoard], clients: ['Клиенты', vClients], chats: ['Диалоги', vChats], stock: ['Склад', vStock], cash: ['Касса', vCash], salary: ['Зарплата', vSalary], tasks: ['Задачи', vTasks] };
  let route = 'journal';
  function go() {
    const r = location.hash.slice(1);
    route = ROUTES[r] ? r : 'journal';
    view.scrollTop = 0; // журнал прокручивается к текущему часу, другим разделам это не нужно
    render(true);
  }
  function render(focus) {
    const [t, fn] = ROUTES[route];
    title.textContent = t;
    document.title = t + ' — демо CRM сервисного центра';
    $$('.nav a').forEach((a) => a.classList.toggle('on', a.dataset.route === route));
    view.classList.toggle('is-journal', route === 'journal');
    view.innerHTML = '';
    fn();
    badges();
    if (focus) view.focus({ preventScroll: true });
  }
  function badges() {
    $('[data-unread]').textContent = dialogs.reduce((s, d) => s + d.unread, 0) || '';
    $('[data-low]').textContent = stock.filter((p) => p.qty <= p.min).length || '';
    $('[data-todo]').textContent = tasks.filter((t) => !t.done && t.col === 'today').length || '';
  }
  window.addEventListener('hashchange', go);
  q.addEventListener('input', () => render(false));

  /* ---------- шторка / модалка ---------- */
  const drawer = $('#drawer');
  const dbody = $('#drawer-body');
  let lastFocus = null, drawerFn = null;
  function openDrawer(fn, modal) {
    lastFocus = document.activeElement;
    drawerFn = fn;
    drawer.classList.toggle('is-modal', !!modal);
    drawer.hidden = false;
    fn(dbody);
    (dbody.querySelector('input, select, button') || $('.drawer-x')).focus();
  }
  const refreshDrawer = () => { if (!drawer.hidden && drawerFn) drawerFn(dbody); };
  function closeDrawer() { drawer.hidden = true; drawerFn = null; if (lastFocus) lastFocus.focus(); }
  drawer.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeDrawer(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !drawer.hidden) closeDrawer(); });

  /* ---------- журнал ---------- */
  let dayOff = 0;
  let fresh = 0;
  function vJournal() {
    const list = orders.filter((o) => o.day === dayOff);
    const sum = list.reduce((s, o) => s + o.price, 0);
    view.innerHTML = `<div class="bar">
        <button class="icon-btn" data-day="-1" aria-label="Предыдущий день"><svg><use href="#c-left"/></svg></button>
        <button class="btn" data-day="0">Сегодня</button>
        <button class="icon-btn" data-day="1" aria-label="Следующий день"><svg><use href="#c-right"/></svg></button>
        <span class="day-label">${esc(dayName(dayOff, true))}</span>
        <span class="muted num">${list.length} ${plural(list.length, 'заявка', 'заявки', 'заявок')} · ${rub(sum)}</span>
        <span class="grow"></span>
        <button class="btn primary" data-new><svg><use href="#c-plus"/></svg>Заявка</button>
      </div>
      <div class="card cal" style="--cols:${MASTERS.length};--h:56px"></div>`;
    const cal = $('.cal', view);
    const H = 56, from = 9, to = 20;
    let html = '<div class="cal-corner"></div>';
    MASTERS.forEach((m) => {
      html += `<div class="cal-head"><span class="ava">${m.ini}</span><div><b>${m.name}</b><small>${m.skill}</small></div><span class="cnt num">${list.filter((o) => o.master === m.id).length}</span></div>`;
    });
    html += `<div class="cal-times" style="height:${(to - from) * H}px">${Array.from({ length: to - from }, (_, i) => `<span style="top:${i * H}px">${from + i}:00</span>`).join('')}</div>`;
    const nh = nowH();
    MASTERS.forEach((m) => {
      html += `<div class="cal-col" style="height:${(to - from) * H}px">`;
      list.filter((o) => o.master === m.id).forEach((o) => {
        const c = client(o.client);
        const dim = match(c.name, c.phone, o.device, o.problem, o.id) ? '' : ' style="opacity:.25"';
        html += `<button class="appt st-${o.status}${o.id === fresh ? ' is-fresh' : ''}" data-order="${o.id}" style="top:${(o.start - from) * H + 2}px;height:${o.dur * H - 4}px"${dim ? ' data-dim' : ''}>
          <span class="t"><span>${hm(o.start)}–${hm(o.start + o.dur)}</span><span>${stName[o.status]}</span></span>
          <b>${esc(o.device)}</b><span>${esc(c.name)}</span>${o.dur > 1 ? `<span>${esc(o.problem)}</span>` : ''}</button>`;
      });
      if (dayOff === 0 && nh > from && nh < to) html += `<div class="now-line" style="top:${(nh - from) * H}px"></div>`;
      html += '</div>';
    });
    cal.innerHTML = html;
    $$('[data-dim]', cal).forEach((b) => { b.style.opacity = '.25'; });
    fresh = 0;
    view.querySelector('.bar').addEventListener('click', (e) => {
      const d = e.target.closest('[data-day]');
      if (d) { const v = +d.dataset.day; dayOff = v === 0 ? 0 : Math.max(-13, Math.min(3, dayOff + v)); render(false); }
      if (e.target.closest('[data-new]')) openNew({ day: dayOff });
    });
    cal.addEventListener('click', (e) => { const a = e.target.closest('[data-order]'); if (a) openOrder(+a.dataset.order); });
    // на текущий день прокручиваем к текущему часу
    if (dayOff === 0) { const y = Math.max(0, (nh - from - 1.5) * H); requestAnimationFrame(() => { cal.scrollTop = y; }); }
  }

  function openOrder(id) {
    openDrawer((box) => {
      const o = order(id), c = client(o.client), m = master(o.master);
      box.innerHTML = `<h2 id="drawer-title">Заявка №${o.id}</h2>${chip(o.status)} <span class="tag">${o.type}</span> <span class="tag">${esc(o.source)}</span>
        <dl class="dl">
          <dt>Клиент</dt><dd><a href="#" data-client="${c.id}" style="text-decoration:underline;text-underline-offset:3px">${esc(c.name)}</a></dd>
          <dt>Телефон</dt><dd class="num">${c.phone}</dd>
          <dt>Район</dt><dd>${c.district}</dd>
          <dt>Техника</dt><dd>${esc(o.device)}</dd>
          <dt>Проблема</dt><dd>${esc(o.problem)}</dd>
          <dt>Когда</dt><dd>${esc(dayName(o.day))}, ${hm(o.start)}–${hm(o.start + o.dur)}</dd>
          <dt>Мастер</dt><dd><select data-master aria-label="Мастер">${MASTERS.map((x) => `<option value="${x.id}"${x.id === m.id ? ' selected' : ''}>${x.name}</option>`).join('')}</select></dd>
          <dt>Сумма</dt><dd class="num"><b>${rub(o.price + o.parts.reduce((s, p) => s + p.price, 0))}</b>${o.parts.length ? ` <span class="muted">(работа ${rub(o.price)} + запчасти)</span>` : ''}</dd>
          <dt>Оплата</dt><dd>${o.paid ? 'Оплачено · ' + o.pay : '<span class="muted">не оплачено</span>'}</dd>
        </dl>
        <p class="sec-t">Статус</p>
        <div class="st-row">${STATUS.map(([k, v]) => `<button type="button" data-st="${k}" aria-pressed="${o.status === k}">${v}</button>`).join('')}</div>
        <p class="sec-t">Запчасти</p>
        <div class="st-row">${o.parts.map((p) => `<span class="tag">${esc(p.name)}</span>`).join('') || '<span class="muted">не списывали</span>'}</div>
        <div class="f" style="margin-top:10px"><label>Списать со склада<select data-part><option value="">Выберите запчасть</option>${stock.filter((p) => p.qty > 0).map((p) => `<option value="${p.id}">${esc(p.name)} · ${p.qty} шт · ${rub(p.price)}</option>`).join('')}</select></label></div>
        ${o.status === 'done' && !o.paid ? `<p class="sec-t">Принять оплату</p><div class="st-row">${PAY.map((p) => `<button type="button" data-pay="${p}">${p}</button>`).join('')}</div>` : ''}
        <div class="acts"><button class="btn" type="button" data-write>Написать клиенту</button></div>`;
      box.querySelectorAll('[data-st]').forEach((b) => b.addEventListener('click', () => {
        o.status = b.dataset.st;
        toast(`Заявка №${o.id}: ${stName[o.status].toLowerCase()}`);
        render(false); refreshDrawer();
      }));
      box.querySelector('[data-master]').addEventListener('change', (e) => { o.master = e.target.value; toast(`Заявка передана: ${master(o.master).name}`); render(false); refreshDrawer(); });
      box.querySelector('[data-part]').addEventListener('change', (e) => {
        const p = stock.find((x) => x.id === e.target.value);
        if (!p) return;
        p.qty--; o.parts.push({ name: p.name, price: p.price });
        moves.unshift({ t: clock(), text: `${p.name} · списан в заявку №${o.id}`, d: -1 });
        toast(`${p.name} списан со склада`);
        render(false); refreshDrawer();
      });
      box.querySelectorAll('[data-pay]').forEach((b) => b.addEventListener('click', () => {
        o.paid = true; o.pay = b.dataset.pay; o.paidAt = clock();
        toast(`Оплата ${rub(o.price + o.parts.reduce((s, p) => s + p.price, 0))} принята · ${o.pay}`);
        render(false); refreshDrawer();
      }));
      box.querySelector('[data-client]').addEventListener('click', (e) => { e.preventDefault(); openClient(c.id); });
      box.querySelector('[data-write]').addEventListener('click', () => writeTo(c.id));
    });
  }

  function freeSlots(mid, day) {
    const busy = orders.filter((o) => o.master === mid && o.day === day);
    const out = [];
    for (let h = 9; h <= 18.5; h += 0.5) {
      if (!busy.some((o) => h < o.start + o.dur && h + 1 > o.start)) out.push(h);
    }
    return out;
  }
  function openNew(pre = {}) {
    openDrawer((box) => {
      const c = pre.client ? client(pre.client) : null;
      const dev = pre.device || ALL_DEVICES[0];
      const mid = deviceMaster(dev);
      const day = pre.day ?? 0;
      box.innerHTML = `<h2 id="drawer-title">Новая заявка</h2><p class="muted">Попадёт в журнал выбранного мастера</p>
        <form class="f" novalidate>
          <label>Клиент<input name="name" list="cl-list" value="${c ? esc(c.name) : ''}" placeholder="Имя и фамилия" required></label>
          <datalist id="cl-list">${clients.map((x) => `<option value="${esc(x.name)}">`).join('')}</datalist>
          <label>Телефон<input name="phone" value="${c ? c.phone : ''}" placeholder="+7 900 000-00-00" inputmode="tel"></label>
          <div class="two"><label>Техника<select name="device">${ALL_DEVICES.map((d) => `<option${d === dev ? ' selected' : ''}>${d}</option>`).join('')}</select></label>
          <label>Мастер<select name="master">${MASTERS.map((m) => `<option value="${m.id}"${m.id === mid ? ' selected' : ''}>${m.short}</option>`).join('')}</select></label></div>
          <label>Проблема<input name="problem" placeholder="Например: не сливает воду" value="${esc(pre.problem || '')}"></label>
          <div class="two"><label>День<select name="day">${[0, 1, 2].map((d) => `<option value="${d}"${d === Math.max(0, Math.min(2, day)) ? ' selected' : ''}>${dayName(d)}</option>`).join('')}</select></label>
          <label>Время<select name="start"></select></label></div>
          <div class="acts"><button class="btn primary" type="submit">Создать заявку</button><button class="btn" type="button" data-close>Отмена</button></div>
        </form>`;
      const f = box.querySelector('form');
      const fName = f.elements.namedItem('name'); // f.name — это имя самой формы, не поле
      const fill = () => {
        const s = freeSlots(f.master.value, +f.day.value).filter((h) => +f.day.value > 0 || h > nowH());
        f.start.innerHTML = s.length ? s.map((h) => `<option value="${h}">${hm(h)}</option>`).join('') : '<option value="">нет свободного времени</option>';
      };
      fill();
      f.device.addEventListener('change', () => { f.master.value = deviceMaster(f.device.value); fill(); });
      f.master.addEventListener('change', fill);
      f.day.addEventListener('change', fill);
      fName.addEventListener('change', () => { const ex = clients.find((x) => x.name === fName.value.trim()); if (ex) f.phone.value = ex.phone; });
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = fName.value.trim();
        if (!name) { fName.focus(); fName.style.borderColor = '#C0392B'; return; }
        if (!f.start.value) { f.start.focus(); return; }
        let cl = clients.find((x) => x.name === name);
        if (!cl) { cl = { id: 'c' + (clients.length + 1), name, phone: f.phone.value || '+7 900 000-00-00', district: pick(DISTRICTS), source: 'Звонок' }; clients.push(cl); }
        const o = { id: nextId++, day: +f.day.value, start: +f.start.value, dur: 1, master: f.master.value, client: cl.id, device: f.device.value, problem: f.problem.value.trim() || 'Диагностика', status: 'new', price: 1500, type: 'Выезд', source: pre.source || 'Звонок', paid: false, pay: '', parts: [] };
        orders.push(o);
        fresh = o.id; dayOff = o.day;
        closeDrawer();
        toast(`Заявка №${o.id} создана · ${dayName(o.day).toLowerCase()} ${hm(o.start)}`);
        if (route !== 'journal') location.hash = '#journal'; else render(false);
      });
    }, true);
  }

  /* ---------- доска ---------- */
  function vBoard() {
    const list = orders.filter((o) => o.day >= -1 && match(client(o.client).name, o.device, o.problem, o.id));
    view.innerHTML = `<div class="bar"><span class="muted">Заявки со вчера и на ближайшие дни. Перетащите карточку в другую колонку, чтобы сменить статус.</span><span class="grow"></span><button class="btn primary" data-new><svg><use href="#c-plus"/></svg>Заявка</button></div>
      <div class="board">${STATUS.map(([k, v]) => {
        const col = list.filter((o) => o.status === k);
        return `<section class="col" data-col="${k}" aria-label="${v}"><div class="col-h">${chip(k)}<small class="num">${col.length} · ${rub(col.reduce((s, o) => s + o.price, 0))}</small></div>
          ${col.map((o) => `<article class="kcard" draggable="true" data-order="${o.id}" tabindex="0"><b>${esc(o.device)}</b><p>${esc(client(o.client).name)} · ${esc(o.problem)}</p>
            <div class="row"><span class="muted">${esc(dayName(o.day))}, ${hm(o.start)} · ${master(o.master).short}</span><span class="num">${rub(o.price)}</span></div></article>`).join('')}</section>`;
      }).join('')}</div>`;
    view.querySelector('[data-new]').addEventListener('click', () => openNew({ day: 0 }));
    const board = view.querySelector('.board');
    board.addEventListener('click', (e) => { const k = e.target.closest('[data-order]'); if (k) openOrder(+k.dataset.order); });
    board.addEventListener('keydown', (e) => { const k = e.target.closest('[data-order]'); if (k && e.key === 'Enter') openOrder(+k.dataset.order); });
    board.addEventListener('dragstart', (e) => { const k = e.target.closest('.kcard'); if (!k) return; e.dataTransfer.setData('text/plain', k.dataset.order); e.dataTransfer.effectAllowed = 'move'; k.classList.add('is-drag'); });
    board.addEventListener('dragend', (e) => { e.target.closest?.('.kcard')?.classList.remove('is-drag'); $$('.col', board).forEach((c) => c.classList.remove('is-over')); });
    $$('.col', board).forEach((col) => {
      col.addEventListener('dragover', (e) => { e.preventDefault(); col.classList.add('is-over'); });
      col.addEventListener('dragleave', (e) => { if (!col.contains(e.relatedTarget)) col.classList.remove('is-over'); });
      col.addEventListener('drop', (e) => {
        e.preventDefault();
        const o = order(+e.dataTransfer.getData('text/plain'));
        if (o && o.status !== col.dataset.col) { o.status = col.dataset.col; toast(`Заявка №${o.id} → ${stName[o.status]}`); }
        render(false);
      });
    });
  }

  /* ---------- клиенты ---------- */
  const stats = (cid) => {
    const list = orders.filter((o) => o.client === cid);
    const paid = list.filter((o) => o.paid);
    const past = list.filter((o) => o.day <= 0).sort((a, b) => b.day - a.day)[0];
    return { n: list.length, sum: paid.reduce((s, o) => s + o.price, 0), last: past ? dayName(past.day) : '—', list };
  };
  function vClients() {
    const rows = clients.filter((c) => match(c.name, c.phone, c.district, c.source));
    view.innerHTML = `<div class="bar"><span class="muted num">${rows.length} из ${clients.length} клиентов</span><span class="grow"></span><button class="btn primary" data-new><svg><use href="#c-plus"/></svg>Заявка</button></div>
      <div class="card table-wrap"><table class="t"><thead><tr><th>Клиент</th><th>Телефон</th><th>Район</th><th>Откуда</th><th class="r">Заявок</th><th class="r">Оплачено</th><th>Последний раз</th></tr></thead><tbody>
      ${rows.map((c) => { const s = stats(c.id); return `<tr class="click" data-client="${c.id}" tabindex="0"><td><span class="who"><span class="ava">${ini(c.name)}</span><b>${esc(c.name)}</b></span></td><td class="num">${c.phone}</td><td>${c.district}</td><td><span class="tag">${c.source}</span></td><td class="r">${s.n}</td><td class="r">${rub(s.sum)}</td><td>${s.last}</td></tr>`; }).join('') || '<tr><td colspan="7" class="empty">Никого не нашли. Попробуйте другое имя или телефон.</td></tr>'}
      </tbody></table></div>`;
    view.querySelector('[data-new]').addEventListener('click', () => openNew({}));
    view.querySelector('tbody').addEventListener('click', (e) => { const r = e.target.closest('[data-client]'); if (r) openClient(r.dataset.client); });
    view.querySelector('tbody').addEventListener('keydown', (e) => { const r = e.target.closest('[data-client]'); if (r && e.key === 'Enter') openClient(r.dataset.client); });
  }
  function openClient(cid) {
    openDrawer((box) => {
      const c = client(cid), s = stats(cid);
      box.innerHTML = `<h2 id="drawer-title">${esc(c.name)}</h2><span class="tag">${c.source}</span>
        <dl class="dl"><dt>Телефон</dt><dd class="num">${c.phone}</dd><dt>Район</dt><dd>${c.district}</dd><dt>Заявок</dt><dd>${s.n}</dd><dt>Оплачено</dt><dd class="num">${rub(s.sum)}</dd></dl>
        <p class="sec-t">История</p>
        <ul class="hist">${s.list.sort((a, b) => b.day - a.day || b.start - a.start).map((o) => `<li><span>${esc(dayName(o.day))} · ${esc(o.device)}</span>${chip(o.status)}</li>`).join('') || '<li class="muted">Заявок пока нет</li>'}</ul>
        <div class="acts"><button class="btn primary" type="button" data-new>Новая заявка</button><button class="btn" type="button" data-write>Написать</button></div>`;
      box.querySelector('[data-new]').addEventListener('click', () => openNew({ client: cid }));
      box.querySelector('[data-write]').addEventListener('click', () => writeTo(cid));
    });
  }

  /* ---------- диалоги ---------- */
  function writeTo(cid) {
    let i = dialogs.findIndex((d) => d.c === cid);
    if (i < 0) { dialogs.unshift({ c: cid, ch: 'wa', unread: 0, msgs: [] }); i = 0; }
    activeChat = i;
    closeDrawer();
    location.hash = '#chats';
    if (route === 'chats') render(false);
  }
  function vChats() {
    const list = dialogs.map((d, i) => ({ d, i })).filter(({ d }) => match(client(d.c).name, ...d.msgs.map((m) => m[1])));
    if (dialogs[activeChat]) dialogs[activeChat].unread = 0;
    const d = dialogs[activeChat];
    const c = client(d.c);
    view.innerHTML = `<div class="card chats">
      <div class="chat-list">${list.map(({ d: x, i }) => { const cc = client(x.c); const last = x.msgs[x.msgs.length - 1]; return `<button class="chat-item${i === activeChat ? ' on' : ''}" data-chat="${i}"><span class="ava">${ini(cc.name)}</span><span class="meta"><b><span>${esc(cc.name)}</span>${x.unread ? `<span class="unread">${x.unread}</span>` : `<span class="muted num" style="font-weight:400;font-size:11px">${last ? last[2] : ''}</span>`}</b><p><span class="tag ${CH[x.ch][1]}">${CH[x.ch][0]}</span> ${last ? esc(last[1]) : 'Новый диалог'}</p></span></button>`; }).join('') || '<p class="empty">Нет диалогов</p>'}</div>
      <div class="conv">
        <div class="conv-h"><span class="ava">${ini(c.name)}</span><div class="grow"><b>${esc(c.name)}</b><div class="muted num" style="font-size:12px">${c.phone} · <span class="tag ${CH[d.ch][1]}">${CH[d.ch][0]}</span></div></div><button class="btn small" data-mk>Создать заявку</button></div>
        <div class="msgs" role="log" aria-live="polite">${d.msgs.map((m) => `<div class="m${m[0] ? ' out' : ''}">${esc(m[1])}<small>${m[2]}</small></div>`).join('')}</div>
        <div class="tpls">${['Мастер выехал, будет через 30 минут', 'Ремонт готов, можно забирать', 'Пришлите, пожалуйста, фото шильдика'].map((t) => `<button type="button" data-tpl>${t}</button>`).join('')}</div>
        <form class="compose"><input name="m" placeholder="Сообщение клиенту" aria-label="Сообщение клиенту" autocomplete="off"><button class="btn primary">Отправить</button></form>
      </div></div>`;
    const msgs = $('.msgs', view);
    msgs.scrollTop = msgs.scrollHeight;
    $('.chat-list', view).addEventListener('click', (e) => { const b = e.target.closest('[data-chat]'); if (b) { activeChat = +b.dataset.chat; render(false); } });
    const send = (text) => {
      if (!text.trim()) return;
      d.msgs.push([1, text.trim(), clock()]);
      render(false);
      const my = d;
      setTimeout(() => {
        my.msgs.push([0, pick(['Спасибо!', 'Хорошо, жду', 'Отлично, договорились', 'Понял, спасибо']), clock()]);
        if (route === 'chats') { if (dialogs[activeChat] !== my) my.unread++; render(false); } else { my.unread++; badges(); }
      }, reduce ? 300 : 1800);
    };
    $('.compose', view).addEventListener('submit', (e) => { e.preventDefault(); send(e.target.m.value); setTimeout(() => $('.compose input', view)?.focus(), 0); });
    $$('[data-tpl]', view).forEach((b) => b.addEventListener('click', () => send(b.textContent)));
    $('[data-mk]', view).addEventListener('click', () => {
      const txt = d.msgs.filter((m) => !m[0]).map((m) => m[1]).join(' ');
      const dev = ALL_DEVICES.find((x) => txt.toLowerCase().includes(x.split(' ')[0].toLowerCase().slice(0, 6))) || ALL_DEVICES[0];
      openNew({ client: d.c, device: dev, problem: d.msgs.find((m) => !m[0])?.[1].slice(0, 60) || '', source: CH[d.ch][0] });
    });
  }

  /* ---------- склад ---------- */
  function vStock() {
    const rows = stock.filter((p) => match(p.name, p.fit));
    const low = stock.filter((p) => p.qty <= p.min);
    view.innerHTML = `<div class="tiles">
        <div class="card tile"><span>Позиций</span><b>${stock.length}</b></div>
        <div class="card tile"><span>На складе на сумму</span><b>${rub(stock.reduce((s, p) => s + p.qty * p.price, 0))}</b></div>
        <div class="card tile"><span>Заканчивается</span><b>${low.length}</b><small>остаток не выше минимума</small></div>
      </div>
      <div class="split">
        <div class="card table-wrap"><table class="t"><thead><tr><th>Запчасть</th><th>Остаток</th><th class="r">Мин.</th><th class="r">Цена</th><th></th></tr></thead><tbody>
        ${rows.map((p) => `<tr><td><b style="font-weight:500">${esc(p.name)}</b><div class="muted" style="font-size:12px">${esc(p.fit)}</div></td>
          <td><div style="display:flex;align-items:center;gap:10px"><span class="num" style="min-width:34px">${p.qty} шт</span><span class="lvl${p.qty <= p.min ? ' low' : ''}"><i style="width:${Math.min(100, (p.qty / (p.min * 3)) * 100)}%"></i></span>${p.qty <= p.min ? '<span class="low-chip">мало</span>' : ''}</div></td>
          <td class="r">${p.min}</td><td class="r">${rub(p.price)}</td>
          <td class="r" style="white-space:nowrap"><button class="btn small" data-take="${p.id}"${p.qty ? '' : ' disabled'}>Списать</button> <button class="btn small" data-order-p="${p.id}">Заказать</button></td></tr>`).join('')}
        </tbody></table></div>
        <div style="display:grid;gap:16px;align-content:start">
          <div class="card pane"><h3>Заказ поставщику</h3>${supplier.length ? `<ul class="moves">${supplier.map((s) => `<li><span>${esc(s.name)}</span><span class="num">${s.qty} шт</span></li>`).join('')}</ul>
            <div class="acts">${supplierSent ? '<button class="btn primary" data-receive>Принять поставку</button>' : '<button class="btn primary" data-send>Отправить поставщику</button>'}</div>` : '<p class="muted">Пусто. Нажмите «Заказать» у позиции&nbsp;— она попадёт сюда.</p>'}</div>
          <div class="card pane"><h3>Движения</h3><ul class="moves">${moves.slice(0, 7).map((m) => `<li><span>${esc(m.text)}</span><span class="muted num">${m.t}</span></li>`).join('')}</ul></div>
        </div>
      </div>`;
    $('.split', view).addEventListener('click', stockClick);
  }
  function stockClick(e) {
    const t = e.target.closest('[data-take]'), o = e.target.closest('[data-order-p]');
    if (t) { const p = stock.find((x) => x.id === t.dataset.take); p.qty--; moves.unshift({ t: clock(), text: `${p.name} · списан`, d: -1 }); toast(`${p.name}: осталось ${p.qty} шт`); }
    else if (o) {
      const p = stock.find((x) => x.id === o.dataset.orderP);
      const ex = supplier.find((s) => s.id === p.id);
      const need = Math.max(p.min * 2 - p.qty, 2);
      if (ex) ex.qty += 2; else supplier.push({ id: p.id, name: p.name, qty: need });
      supplierSent = false;
      toast(`${p.name} добавлен в заказ поставщику`);
    } else if (e.target.closest('[data-send]')) { supplierSent = true; toast('Заказ отправлен поставщику'); }
    else if (e.target.closest('[data-receive]')) {
      supplier.forEach((s) => { const p = stock.find((x) => x.id === s.id); p.qty += s.qty; moves.unshift({ t: clock(), text: `${p.name} · приход ${s.qty} шт`, d: s.qty }); });
      supplier.length = 0; supplierSent = false; toast('Поставка принята, остатки обновлены');
    }
    if (t || o || e.target.closest('[data-send], [data-receive]')) render(false);
  }

  /* ---------- касса ---------- */
  const total = (o) => o.price + o.parts.reduce((s, p) => s + p.price, 0);
  function vCash() {
    const today = orders.filter((o) => o.day === 0 && o.paid);
    const rev = today.reduce((s, o) => s + total(o), 0);
    const exp = expenses.reduce((s, e) => s + e.sum, 0);
    const byPay = PAY.map((p) => [p, today.filter((o) => o.pay === p).reduce((s, o) => s + total(o), 0)]);
    const days = Array.from({ length: 14 }, (_, i) => { const off = i - 13; const list = orders.filter((o) => o.day === off && o.paid); return { off, sum: list.reduce((s, o) => s + total(o), 0), n: list.length }; });
    view.innerHTML = `<div class="tiles">
        <div class="card tile"><span>Выручка сегодня</span><b>${rub(rev)}</b><small>${today.length} оплат</small></div>
        <div class="card tile"><span>Средний чек</span><b>${today.length ? rub(rev / today.length) : '—'}</b></div>
        <div class="card tile"><span>Способы оплаты</span><small style="display:block;margin-top:6px;line-height:1.7">${byPay.map(([p, s]) => `${p}: <b class="num" style="display:inline;font-size:13px">${rub(s)}</b>`).join('<br>')}</small></div>
        <div class="card tile"><span>Расходы сегодня</span><b>${rub(exp)}</b><small>в кассе ${rub(rev - exp)}</small></div>
      </div>
      <div class="split">
        <div class="card pane"><h3>Выручка за 14 дней, ₽</h3><div class="chart"><svg role="img" aria-label="Выручка за 14 дней"></svg><div class="tip" role="status"></div></div>
          <details style="margin-top:10px"><summary class="muted" style="cursor:pointer;font-size:12px">Показать таблицей</summary><table class="t" style="margin-top:8px"><thead><tr><th>День</th><th class="r">Оплат</th><th class="r">Выручка</th></tr></thead><tbody>${days.map((d) => `<tr><td>${esc(dayName(d.off))}</td><td class="r">${d.n}</td><td class="r">${rub(d.sum)}</td></tr>`).join('')}</tbody></table></details></div>
        <div class="card pane"><h3>Сегодня</h3>
          <ul class="moves">${today.sort((a, b) => b.start - a.start).map((o) => `<li><span>№${o.id} · ${esc(client(o.client).name)} <span class="tag">${o.pay}</span></span><b class="num">+${rub(total(o))}</b></li>`).join('')}
          ${expenses.map((e) => `<li><span>${esc(e.text)}</span><b class="num">−${rub(e.sum)}</b></li>`).join('')}</ul>
          <form class="f" data-exp><div class="two"><label>Расход<input name="t" placeholder="Например: запчасти"></label><label>Сумма, ₽<input name="s" inputmode="numeric" placeholder="1000"></label></div><button class="btn" type="submit">Добавить расход</button></form>
        </div>
      </div>`;
    chart($('.chart', view), days.map((d) => ({ label: d.off === 0 ? 'сег' : dayDate(d.off).getDate(), full: dayName(d.off), v: d.sum, n: d.n })));
    $('[data-exp]', view).addEventListener('submit', (e) => {
      e.preventDefault();
      const s = parseInt(String(e.target.s.value).replace(/\D/g, ''), 10);
      if (!s) { e.target.s.focus(); return; }
      expenses.push({ t: clock(), text: e.target.t.value.trim() || 'Расход', sum: s });
      toast(`Расход ${rub(s)} записан`);
      render(false);
    });
  }
  function chart(box, data) {
    const svg = $('svg', box), tip = $('.tip', box);
    const draw = () => {
      const W = svg.clientWidth || 500, H = 200, L = 48, B = 22, T = 6;
      const mx = Math.max(...data.map((d) => d.v), 1);
      const p = Math.pow(10, Math.floor(Math.log10(mx))), max = (mx / p <= 2 ? 2 : mx / p <= 5 ? 5 : 10) * p;
      const y = (v) => T + (H - T - B) * (1 - v / max);
      const slot = (W - L) / data.length, bw = Math.max(4, Math.min(36, slot - 2));
      let s = [0, max / 2, max].map((t) => `<line class="gl" x1="${L}" x2="${W}" y1="${y(t)}" y2="${y(t)}"/><text x="${L - 8}" y="${y(t) + 4}" text-anchor="end">${t >= 1000 ? Math.round(t / 1000) + ' тыс' : t}</text>`).join('');
      data.forEach((d, i) => { s += `<text x="${L + slot * i + slot / 2}" y="${H - 5}" text-anchor="middle">${d.label}</text>`; });
      s += '<g class="bars">' + data.map((d, i) => {
        const x = L + slot * i + (slot - bw) / 2, top = y(d.v), base = y(0), r = Math.min(4, bw / 2, Math.max(0, base - top));
        return d.v ? `<path class="bar-m" data-i="${i}" d="M${x},${base} V${top + r} Q${x},${top} ${x + r},${top} H${x + bw - r} Q${x + bw},${top} ${x + bw},${top + r} V${base} Z"/>` : '';
      }).join('') + '</g>';
      s += data.map((d, i) => `<rect data-i="${i}" x="${L + slot * i}" y="${T}" width="${slot}" height="${H - T - B}" fill="transparent"/>`).join('');
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.innerHTML = s;
      const bars = $('.bars', svg);
      $$('rect', svg).forEach((r) => r.addEventListener('pointerenter', () => {
        const i = +r.dataset.i, d = data[i];
        bars.classList.add('is-hover');
        $$('.bar-m', svg).forEach((b) => b.classList.toggle('on', +b.dataset.i === i));
        tip.innerHTML = `${esc(d.full)}: <b class="num">${rub(d.v)}</b> · ${d.n} оплат`;
        const k = svg.getBoundingClientRect().width / W;
        tip.style.left = Math.max(80, Math.min(box.clientWidth - 80, (L + slot * i + slot / 2) * k)) + 'px';
        tip.style.top = (y(d.v) * k - 6) + 'px';
        tip.style.opacity = 1;
      }));
      svg.onpointerleave = () => { bars.classList.remove('is-hover'); tip.style.opacity = 0; };
    };
    draw();
  }

  /* ---------- зарплата ---------- */
  let salaryDays = 7;
  function vSalary() {
    const rows = MASTERS.map((m) => {
      const list = orders.filter((o) => o.master === m.id && o.paid && o.day <= 0 && o.day > -salaryDays);
      const work = list.reduce((s, o) => s + o.price, 0);
      return { m, list, work, pay: Math.round(work * m.pct / 100) };
    });
    view.innerHTML = `<div class="bar"><div class="seg" role="group" aria-label="Период"><button type="button" data-sd="7" aria-pressed="${salaryDays === 7}">Неделя</button><button type="button" data-sd="14" aria-pressed="${salaryDays === 14}">2 недели</button></div>
      <span class="muted">Процент от стоимости работ без запчастей, по оплаченным заявкам</span></div>
      <div class="card table-wrap"><table class="t"><thead><tr><th>Мастер</th><th class="r">Закрыто заявок</th><th class="r">Работы на сумму</th><th class="r">Процент</th><th class="r">К выплате</th><th></th></tr></thead><tbody>
      ${rows.map((r) => `<tr><td><span class="who"><span class="ava">${r.m.ini}</span><span><b>${r.m.name}</b><div class="muted" style="font-size:12px">${r.m.skill}</div></span></span></td><td class="r">${r.list.length}</td><td class="r">${rub(r.work)}</td><td class="r">${r.m.pct}%</td><td class="r"><b>${rub(r.pay)}</b></td>
        <td class="r">${salaryPaid.has(r.m.id + salaryDays) ? '<span class="chip st-work">выплачено</span>' : `<button class="btn small" data-paym="${r.m.id}">Выплатить</button>`}</td></tr>`).join('')}
      <tr><td><b>Итого</b></td><td class="r">${rows.reduce((s, r) => s + r.list.length, 0)}</td><td class="r">${rub(rows.reduce((s, r) => s + r.work, 0))}</td><td></td><td class="r"><b>${rub(rows.reduce((s, r) => s + r.pay, 0))}</b></td><td></td></tr>
      </tbody></table></div>`;
    $('.bar', view).addEventListener('click', (e) => {
      const b = e.target.closest('[data-sd]');
      if (b) { salaryDays = +b.dataset.sd; render(false); }
    });
    $('.table-wrap', view).addEventListener('click', (e) => {
      const p = e.target.closest('[data-paym]');
      if (p) { salaryPaid.add(p.dataset.paym + salaryDays); toast(`Выплата: ${master(p.dataset.paym).name}`); render(false); }
    });
  }

  /* ---------- задачи ---------- */
  function vTasks() {
    const cols = [['today', 'Сегодня'], ['later', 'Позже'], ['done', 'Готово']];
    const inCol = (k) => tasks.filter((t) => match(t.text, t.who) && (k === 'done' ? t.done : !t.done && t.col === k));
    view.innerHTML = `<form class="add-task"><input name="t" placeholder="Новая задача, например: заказать ремни" aria-label="Новая задача"><select name="w" class="btn" aria-label="Исполнитель"><option>Администратор</option>${MASTERS.map((m) => `<option>${m.short}</option>`).join('')}</select><button class="btn primary">Добавить</button></form>
      <div class="tasks">${cols.map(([k, v]) => `<section><p class="sec-t" style="margin-top:0">${v} · ${inCol(k).length}</p><div style="display:grid;gap:8px">${inCol(k).map((t) => `<label class="task${t.done ? ' done' : ''}"><input type="checkbox" data-task="${t.id}"${t.done ? ' checked' : ''}><span>${esc(t.text)}<small>${esc(t.who)}</small></span></label>`).join('') || '<p class="muted" style="font-size:13px">Пусто</p>'}</div></section>`).join('')}</div>`;
    $('.add-task', view).addEventListener('submit', (e) => {
      e.preventDefault();
      const t = e.target.t.value.trim();
      if (!t) { e.target.t.focus(); return; }
      tasks.unshift({ id: taskId++, text: t, who: e.target.w.value, col: 'today', done: false });
      toast('Задача добавлена');
      render(false);
      $('.add-task input', view).focus();
    });
    $$('[data-task]', view).forEach((c) => c.addEventListener('change', () => {
      const t = tasks.find((x) => x.id === +c.dataset.task);
      t.done = c.checked;
      if (t.done) toast('Готово!');
      setTimeout(() => render(false), reduce ? 0 : 250);
    }));
  }

  go();
})();
