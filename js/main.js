/* Контакты — единственное место, где их менять.
   telegram: имя пользователя без @ (например "primerka_sites") или номер с плюсом.
   По номеру Telegram не подставляет текст, поэтому форма копирует его в буфер.
   whatsapp: номер только цифрами, с 7 в начале. */
const CONTACT = {
  telegram: 'primerka_sites',
  whatsapp: '79833084035',
  email: 'hello@evgeniykliys.online',
};

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const tgByPhone = CONTACT.telegram.startsWith('+');

function tgUrl(text) {
  return 'https://t.me/' + CONTACT.telegram + (text && !tgByPhone ? '?text=' + encodeURIComponent(text) : '');
}
function waUrl(text) {
  return 'https://wa.me/' + CONTACT.whatsapp + (text ? '?text=' + encodeURIComponent(text) : '');
}
function mailUrl(subject, body) {
  return 'mailto:' + CONTACT.email + '?subject=' + encodeURIComponent(subject) + (body ? '&body=' + encodeURIComponent(body) : '');
}

/* Ссылки Telegram и WhatsApp */
if (CONTACT.telegram) {
  document.querySelectorAll('[data-tg]').forEach((a) => {
    a.href = tgUrl(a.dataset.tgText || '');
    a.target = '_blank';
    a.rel = 'noopener';
  });
}
document.querySelectorAll('[data-wa]').forEach((a) => {
  a.href = waUrl(a.dataset.waText || '');
});

/* Шапка: линия снизу после прокрутки */
const hdr = document.querySelector('.hdr');
const onScroll = () => hdr.classList.toggle('is-stuck', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Шторка «сайт сейчас / демо» */
const cmp = document.querySelector('.compare');
if (cmp) {
  const range = cmp.querySelector('.cmp-range');
  let anim = 0;
  const set = (v) => {
    cmp.style.setProperty('--pos', v + '%');
    cmp.toggleAttribute('data-pos-low', v < 14);
  };
  const stopIntro = () => { if (anim) { cancelAnimationFrame(anim); anim = 0; } };

  range.addEventListener('input', () => { stopIntro(); set(+range.value); });
  range.addEventListener('pointerdown', () => { stopIntro(); cmp.classList.add('is-drag'); });
  window.addEventListener('pointerup', () => cmp.classList.remove('is-drag'));

  const isPhone = window.matchMedia('(max-width: 767px)').matches;
  const rest = isPhone ? 28 : 34;
  range.value = rest;
  set(rest);

  /* Один раз при загрузке шторка сама отъезжает вправо, показывает старый сайт и возвращается. */
  if (!reduceMotion) {
    const keys = [[0, rest], [700, 74], [1600, rest]];
    const ease = (t) => 1 - Math.pow(1 - t, 4);
    const play = () => {
      const t0 = performance.now();
      const step = (now) => {
        const t = now - t0;
        let v = rest;
        for (let i = 1; i < keys.length; i++) {
          const [ta, va] = keys[i - 1];
          const [tb, vb] = keys[i];
          if (t <= tb) { v = va + (vb - va) * ease((t - ta) / (tb - ta)); break; }
        }
        set(v);
        if (t < keys[keys.length - 1][0]) anim = requestAnimationFrame(step);
        else { anim = 0; set(rest); range.value = rest; }
      };
      anim = requestAnimationFrame(step);
    };
    /* Пока посетитель сам не трогал шторку, она время от времени снова показывает «до и после». */
    let seen = false, inView = false, touched = false;
    ['pointerdown', 'keydown'].forEach((ev) => cmp.addEventListener(ev, () => { touched = true; }));
    new IntersectionObserver((entries) => {
      inView = entries[0].isIntersecting;
      if (inView && !seen) { seen = true; setTimeout(play, 500); }
    }, { threshold: 0.6 }).observe(cmp);
    setInterval(() => {
      if (inView && !touched && !anim && !document.hidden) play();
    }, 7000);
  }
}

function demoText(v) {
  return 'Здравствуйте! Хочу примерку сайта.\nМой сайт или компания: ' + v;
}

/* Форма «Сделать демо» → Telegram с готовым текстом (или почта) */
document.querySelectorAll('form[data-demo]').forEach((form) => {
  const input = form.querySelector('input[name="site"]');
  const consent = form.querySelector('input[name="consent"]');
  const note = form.querySelector('.form-note');
  const noteDefault = note.innerHTML;

  input.addEventListener('input', () => {
    if (form.classList.contains('is-err')) {
      form.classList.remove('is-err');
      input.removeAttribute('aria-invalid');
      note.innerHTML = noteDefault;
    }
  });
  consent.addEventListener('change', () => {
    if (form.classList.contains('is-err-c') && consent.checked) {
      form.classList.remove('is-err-c');
      consent.removeAttribute('aria-invalid');
      note.innerHTML = noteDefault;
    }
  });

  form.addEventListener('click', (e) => {
    const wa = e.target.closest('[data-wa-form]');
    if (wa) wa.href = waUrl(input.value.trim() ? demoText(input.value.trim()) : 'Здравствуйте! Хочу примерку сайта.');
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = input.value.trim();
    if (!v) {
      form.classList.add('is-err');
      form.classList.remove('is-ok');
      input.setAttribute('aria-invalid', 'true');
      note.textContent = 'Вставьте ссылку на сайт или название компании — так я пойму, что примерять.';
      input.focus();
      return;
    }
    if (!consent.checked) {
      form.classList.add('is-err-c');
      form.classList.remove('is-ok');
      consent.setAttribute('aria-invalid', 'true');
      note.textContent = 'Отметьте согласие на обработку данных — без него я не могу принять заявку.';
      consent.focus();
      return;
    }
    const text = demoText(v);
    const url = CONTACT.telegram ? tgUrl(text) : mailUrl('Примерка сайта', text);
    if (CONTACT.telegram && tgByPhone && navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
    /* без 'noopener' в параметрах: с ним window.open всегда возвращает null */
    const w = CONTACT.telegram ? window.open(url, '_blank') : null;
    if (w) w.opener = null;
    if (!w) window.location.href = url;
    form.classList.add('is-ok');
    const alt = ' Не открылся? Напишите в <a href="' + waUrl(text) + '" target="_blank" rel="noopener">WhatsApp</a> или на <a href="' + mailUrl('Примерка сайта', text) + '">' + CONTACT.email + '</a>.';
    note.innerHTML = !CONTACT.telegram
      ? 'Открываю почту\u00a0— письмо уже заполнено, осталось отправить.'
      : tgByPhone
        ? 'Открываю Telegram. Текст сообщения скопирован\u00a0— вставьте его в чат и отправьте.' + alt
        : 'Открываю Telegram\u00a0— отправьте сообщение.' + alt;
  });
});

/* ---------- Движение, которое оживляет страницу ---------- */
const motionOK = !reduceMotion && 'IntersectionObserver' in window;

/* Поле формы само показывает, что можно вставить: печатает примеры и стирает их. */
if (motionOK) {
  const examples = ['mysite.ru', 'Стоматология у дома', 'Автосервис на Северной', 'Кофейня у метро'];
  document.querySelectorAll('form[data-demo] input[name="site"]').forEach((input) => {
    const base = input.placeholder;
    let timer = 0, visible = false, ex = 0;
    const idle = () => !visible || document.activeElement === input || input.value;
    const stopTyping = () => { clearTimeout(timer); timer = 0; input.placeholder = base; };
    const typeWord = (word, i) => {
      if (idle()) return stopTyping();
      input.placeholder = word.slice(0, i) + '|';
      if (i < word.length) { timer = setTimeout(() => typeWord(word, i + 1), 75); return; }
      let blinks = 0;
      const hold = () => {
        if (idle()) return stopTyping();
        input.placeholder = word + (blinks % 2 ? '' : '|');
        if (++blinks < 5) { timer = setTimeout(hold, 420); return; }
        eraseWord(word, word.length);
      };
      timer = setTimeout(hold, 420);
    };
    const eraseWord = (word, i) => {
      if (idle()) return stopTyping();
      input.placeholder = word.slice(0, i) + '|';
      if (i > 0) { timer = setTimeout(() => eraseWord(word, i - 1), 32); return; }
      ex = (ex + 1) % examples.length;
      timer = setTimeout(() => typeWord(examples[ex], 1), 380);
    };
    const run = () => { if (!timer && !idle()) timer = setTimeout(() => typeWord(examples[ex], 1), 1600); };
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; visible ? run() : stopTyping(); }).observe(input);
    input.addEventListener('focus', stopTyping);
    input.addEventListener('blur', run);
  });
}

/* Переписка в «Как проходит» идёт как настоящий чат: «печатает…», потом сообщения по одному. */
if (motionOK) {
  const box = document.querySelector('.chat-box');
  if (box) {
    const items = [...box.querySelectorAll('.msg-in, .msg-pics, .msg-out')];
    const status = box.querySelector('.chat-who span');
    const statusText = status.textContent;
    const dots = document.createElement('p');
    dots.className = 'msg-typing';
    dots.setAttribute('aria-hidden', 'true');
    dots.innerHTML = '<i></i><i></i><i></i>';
    box.appendChild(dots);
    box.classList.add('is-script');
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const play = async () => {
      for (const el of items) {
        const mine = el.classList.contains('msg-out');
        if (mine) {
          await wait(900);
        } else {
          status.textContent = 'печатает…';
          dots.style.top = el.offsetTop + 'px';
          dots.classList.add('on');
          await wait(el.classList.contains('msg-pics') ? 700 : 1000);
          dots.classList.remove('on');
          status.textContent = statusText;
        }
        el.classList.add('is-shown');
        await wait(260);
      }
    };
    const io = new IntersectionObserver((en) => {
      if (en[0].isIntersecting) { io.disconnect(); play(); }
    }, { threshold: 0.45 });
    io.observe(box);
  }
}

/* Светлые панели ложатся в ленту, как листы бумаги на стол. */
if (motionOK) {
  const sheets = [...document.querySelectorAll('.panel')].filter((el) => el.getBoundingClientRect().top > window.innerHeight);
  sheets.forEach((el) => el.classList.add('will-settle'));
  const io = new IntersectionObserver((en) => {
    en.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-settled'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  sheets.forEach((el) => io.observe(el));
}

/* Буквы большого слова в подвале подпрыгивают под курсором. */
if (!reduceMotion) {
  const big = document.querySelector('.word-ftr');
  if (big) {
    big.innerHTML = [...big.textContent].map((ch) => '<span>' + ch + '</span>').join('');
    big.querySelectorAll('span').forEach((s) => {
      s.addEventListener('pointerenter', () => { s.classList.remove('hop'); void s.offsetWidth; s.classList.add('hop'); });
      s.addEventListener('animationend', () => s.classList.remove('hop'));
    });
  }
}

/* ---------- Живые блоки ---------- */
const below = (el) => el.getBoundingClientRect().top > window.innerHeight * 0.85;
const hoverOK = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* «Как проходит»: линия прогресса растёт с прокруткой, номера шагов загораются по очереди. */
if (motionOK) {
  const list = document.querySelector('.step-list');
  if (list) {
    const items = [...list.children];
    let r0 = 0, rh = 0, centers = [];
    const measureSteps = () => {
      centers = items.map((li) => li.offsetTop + parseFloat(getComputedStyle(li, '::before').top) + 17);
      r0 = centers[0]; rh = centers[centers.length - 1] - centers[0];
      list.style.setProperty('--r0', r0 + 'px');
      list.style.setProperty('--rh', rh + 'px');
    };
    let ticking = false;
    const update = () => {
      ticking = false;
      const top = list.getBoundingClientRect().top;
      const line = window.innerHeight * 0.6; // «читающая» линия экрана
      const p = Math.max(0, Math.min(1, (line - top - r0) / (rh || 1)));
      list.style.setProperty('--p', p.toFixed(3));
      items.forEach((li, i) => li.classList.toggle('is-on', top + centers[i] <= line + 2));
      // шаги выпадают сверху по очереди, когда до них докрутили; уже упавшие остаются на месте
      if (dropping) {
        let k = 0;
        items.forEach((li, i) => {
          if (!li.classList.contains('is-dropped') && top + centers[i] <= window.innerHeight * 0.88) {
            li.style.transitionDelay = (k++ * 120) + 'ms';
            li.classList.add('is-dropped');
          }
        });
      }
    };
    const dropping = below(list);
    if (dropping) list.classList.add('will-drop');
    list.classList.add('is-live');
    measureSteps(); update();
    /* раскрытый шаг сдвигает соседей — пересчитываем линию сразу и после анимации раскрытия */
    items.forEach((li) => li.querySelector('details')?.addEventListener('toggle', () => {
      measureSteps(); update();
      setTimeout(() => { measureSteps(); update(); }, 560);
    }));
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', () => { measureSteps(); update(); });
  }
}

/* «Работы»: скриншоты наклоняются за курсором, телефон отделяется от ноутбука и плывёт при прокрутке. */
if (motionOK) {
  const shots = [...document.querySelectorAll('.work-shots')];
  if (hoverOK) {
    shots.forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.classList.add('is-tilting');
        el.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg');
        el.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg');
        el.style.setProperty('--mx', (x * 22).toFixed(1) + 'px');
        el.style.setProperty('--my', (y * 16).toFixed(1) + 'px');
      });
      el.addEventListener('pointerleave', () => {
        el.classList.remove('is-tilting');
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
        el.style.setProperty('--mx', '0px');
        el.style.setProperty('--my', '0px');
      });
    });
  }
  let busy = false;
  const drift = () => {
    busy = false;
    shots.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      const k = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
      el.style.setProperty('--py', (k * -40).toFixed(1) + 'px');
    });
  };
  window.addEventListener('scroll', () => { if (!busy) { busy = true; requestAnimationFrame(drift); } }, { passive: true });
  drift();
}

/* Цифры в условиях и в первом экране досчитывают до своего значения. */
if (motionOK) {
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  document.querySelectorAll('[data-count]').forEach((el) => {
    const m = el.textContent.match(/\d[\d  ]*\d|\d/);
    if (!m) return;
    const target = parseInt(m[0].replace(/\D/g, ''), 10);
    const before = el.textContent.slice(0, m.index), after = el.textContent.slice(m.index + m[0].length);
    const run = () => {
      const t0 = performance.now(), dur = target > 100 ? 1100 : 800;
      const step = (now) => {
        const k = Math.min(1, (now - t0) / dur);
        el.textContent = before + fmt(Math.round(target * (1 - Math.pow(1 - k, 3)))) + after;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { io.disconnect(); run(); } }, { threshold: 0.8 });
    io.observe(el);
  });
}

/* «Студиям»: галочки рисуются по одной. Финал: под заголовком разматывается лента. */
if (motionOK) {
  const once = (el, pre, done, th, trigger = el) => {
    if (!el || !below(el)) return;
    el.classList.add(pre);
    const io = new IntersectionObserver((en) => {
      if (en[0].isIntersecting) { io.disconnect(); el.classList.add(done); }
    }, { threshold: th });
    io.observe(trigger);
  };
  once(document.querySelector('.check'), 'will-tick', 'is-ticked', 0.5);
  // у свёрнутой ленты clip-path оставляет ноль видимой площади, поэтому следим за заголовком над ней
  once(document.querySelector('.tape-strip'), 'will-unroll', 'is-unrolled', 0.6, document.querySelector('#final-h'));
}

/* Оранжевые кнопки слегка тянутся за курсором. */
if (motionOK && hoverOK) {
  document.querySelectorAll('.btn').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      b.classList.add('is-pulled');
      b.style.transform = 'translate(' + (x * 0.12).toFixed(1) + 'px, ' + (y * 0.25).toFixed(1) + 'px)';
    });
    b.addEventListener('pointerleave', () => { b.classList.remove('is-pulled'); b.style.transform = ''; });
  });
}

/* Финальная форма: собирает сообщение и открывает выбранный мессенджер или почту. Сервера нет. */
document.querySelectorAll('form[data-brief]').forEach((form) => {
  const site = form.querySelector('[name="site"]');
  const name = form.querySelector('[name="name"]');
  const task = form.querySelector('[name="task"]');
  const consent = form.querySelector('[name="consent"]');
  const note = form.querySelector('.form-note');
  const noteDefault = note.innerHTML;
  const reset = () => {
    form.classList.remove('is-err', 'is-err-c', 'is-ok');
    form.querySelectorAll('.b-field.err').forEach((f) => f.classList.remove('err'));
    site.removeAttribute('aria-invalid');
    consent.removeAttribute('aria-invalid');
    note.innerHTML = noteDefault;
  };
  form.addEventListener('input', () => {
    if (form.classList.contains('is-err') || form.classList.contains('is-err-c')) reset();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = site.value.trim();
    if (!v) {
      form.classList.add('is-err');
      site.closest('.b-field').classList.add('err');
      site.setAttribute('aria-invalid', 'true');
      note.textContent = 'Укажите сайт или название компании — так я пойму, что примерять.';
      site.focus();
      return;
    }
    if (!consent.checked) {
      form.classList.add('is-err-c');
      consent.setAttribute('aria-invalid', 'true');
      note.textContent = 'Отметьте согласие на обработку данных — без него я не могу принять заявку.';
      consent.focus();
      return;
    }
    const who = name.value.trim();
    const lines = ['Здравствуйте!' + (who ? ' Меня зовут ' + who + '.' : '') + ' Хочу примерку сайта.', 'Мой сайт или компания: ' + v];
    if (task.value.trim()) lines.push('Задача: ' + task.value.trim());
    const text = lines.join('\n');
    const way = form.querySelector('[name="way"]:checked').value;
    const url = way === 'wa' ? waUrl(text) : way === 'tg' && CONTACT.telegram ? tgUrl(text) : mailUrl('Примерка сайта', text);
    if (way === 'tg' && tgByPhone && navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
    if (way === 'mail') {
      window.location.href = url;
    } else {
      const w = window.open(url, '_blank');
      if (w) w.opener = null; else window.location.href = url;
    }
    form.classList.add('is-ok');
    note.textContent = way === 'mail'
      ? 'Открываю почту — письмо уже заполнено, осталось отправить.'
      : 'Открываю ' + (way === 'wa' ? 'WhatsApp' : 'Telegram') + ' — сообщение уже набрано, осталось отправить.';
  });
});
