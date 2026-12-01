/* Сантиметровая лента вокруг слова «ПРИМЕРКА».
   Лента — спираль вокруг горизонтальной оси слова. Задняя половина рисуется
   на холсте за буквами, передняя — на холсте над ними, поэтому лента
   по-настоящему обвивает слово. Шкала нанесена на внешнюю сторону.
   При reduced motion рисуется один неподвижный кадр. */
(() => {
  const stage = document.querySelector('.word-stage');
  if (!stage) return;
  const back = stage.querySelector('.tape-back');
  const front = stage.querySelector('.tape-front');
  const word = stage.querySelector('.word-hero');
  const bctx = back.getContext && back.getContext('2d');
  const fctx = front.getContext && front.getContext('2d');
  if (!bctx || !fctx) return;

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hover = window.matchMedia('(hover: hover)').matches;

  let W = 0, H = 0, dpr = 1;
  let axisY = 0, R = 0, tapeW = 0, unit = 0, x0 = 0, x1 = 0, turns = 2.4, f = 0;
  let fontReady = false;

  const N = 260; // сегментов вдоль ленты

  function measure() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = back.getBoundingClientRect();
    const wr = word.getBoundingClientRect();
    W = rect.width; H = rect.height;
    for (const c of [back, front]) {
      c.width = Math.round(W * dpr);
      c.height = Math.round(H * dpr);
    }
    const fs = parseFloat(getComputedStyle(word).fontSize);
    // ось — середина заглавных букв (line-height .8 у слова)
    axisY = wr.top - rect.top + wr.height * 0.5;
    const narrow = W < 700;
    R = fs * (narrow ? 0.5 : 0.43);
    tapeW = fs * (narrow ? 0.25 : 0.17);
    unit = tapeW * (narrow ? 0.3 : 0.2); // на телефоне деления реже, иначе сливаются
    x0 = -0.04 * W;
    x1 = W * 1.04;
    turns = W < 700 ? 1.7 : 2.4;
    f = R * 7;
  }

  // точки и нормали ленты для текущего кадра
  const P = new Float32Array((N + 1) * 9); // c(3) b(3) n(3)
  const S = new Float32Array(N + 1);       // длина по ленте

  function build(phase, ax, ay) {
    const L = x1 - x0;
    const k = (turns * Math.PI * 2) / L;
    const cax = Math.cos(ax), sax = Math.sin(ax), cay = Math.cos(ay), say = Math.sin(ay);
    const midX = (x0 + x1) / 2;
    let s = 0, px = 0, py = 0, pz = 0;
    for (let i = 0; i <= N; i++) {
      const x = x0 + (L * i) / N;
      const th = k * (x - x0) + phase;
      const sn = Math.sin(th), cs = Math.cos(th);
      // центр и радиальная нормаль
      let cx = x - midX, cy = R * sn, cz = R * cs;
      let nx = 0, ny = sn, nz = cs;
      // касательная и направление ширины (поперёк ленты на поверхности цилиндра)
      let tx = 1, ty = R * k * cs, tz = -R * k * sn;
      const tl = Math.hypot(tx, ty, tz); tx /= tl; ty /= tl; tz /= tl;
      let bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx;
      // наклон всей сцены: вокруг X (ax), потом вокруг Y (ay)
      const rot = (x, y, z) => {
        const y1 = y * cax - z * sax, z1 = y * sax + z * cax;
        return [x * cay + z1 * say, y1, -x * say + z1 * cay];
      };
      [cx, cy, cz] = rot(cx, cy, cz);
      [nx, ny, nz] = rot(nx, ny, nz);
      [bx, by, bz] = rot(bx, by, bz);
      const o = i * 9;
      P[o] = cx; P[o + 1] = cy; P[o + 2] = cz;
      P[o + 3] = bx; P[o + 4] = by; P[o + 5] = bz;
      P[o + 6] = nx; P[o + 7] = ny; P[o + 8] = nz;
      if (i > 0) s += Math.hypot(cx - px, cy - py, cz - pz);
      S[i] = s; px = cx; py = cy; pz = cz;
    }
  }

  function proj(x, y, z) {
    const sc = f / (f - z);
    return [W / 2 + x * sc, axisY + y * sc];
  }

  function edge(i, side) {
    const o = i * 9, h = (tapeW / 2) * side;
    return proj(P[o] + P[o + 3] * h, P[o + 1] + P[o + 4] * h, P[o + 2] + P[o + 5] * h);
  }

  // цвет грани: снаружи оранжевая, изнутри тёмно-оранжевая; яркость по повороту к зрителю
  function shade(facing, outer) {
    const a = Math.abs(facing);
    if (outer) {
      const l = 0.62 + 0.38 * Math.pow(a, 0.7);
      let r = 254 * l, g = 100 * l, b = 51 * l;
      if (a > 0.86) { const h = (a - 0.86) / 0.14 * 0.35; r += (255 - r) * h; g += (190 - g) * h; b += (160 - b) * h; }
      return `rgb(${r | 0},${g | 0},${b | 0})`;
    }
    const l = 0.55 + 0.35 * a;
    return `rgb(${(150 * l) | 0},${(52 * l) | 0},${(24 * l) | 0})`;
  }

  function draw(phase, ax, ay, reveal, tickShift) {
    build(phase, ax, ay);
    for (const c of [bctx, fctx]) {
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      c.lineJoin = 'round';
    }
    const last = Math.max(1, Math.floor(N * reveal));
    for (let i = 0; i < last; i++) {
      const o = i * 9, o2 = (i + 1) * 9;
      const zc = (P[o + 2] + P[o2 + 2]) / 2;
      const nz = (P[o + 8] + P[o2 + 8]) / 2;
      const ctx = zc >= 0 ? fctx : bctx;
      const [ax1, ay1] = edge(i, 1), [bx1, by1] = edge(i, -1);
      const [ax2, ay2] = edge(i + 1, 1), [bx2, by2] = edge(i + 1, -1);
      const col = shade(nz, nz >= 0);
      ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(ax1, ay1); ctx.lineTo(ax2, ay2); ctx.lineTo(bx2, by2); ctx.lineTo(bx1, by1);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ticks(last, tickShift);
  }

  // шкала: короткие деления по обоим краям, длинные — каждые 5 и 10, цифры у десятков
  function ticks(last, shift) {
    const total = S[last];
    const startN = Math.ceil(shift / unit);
    let seg = 0;
    fctx.lineCap = 'butt';
    const showNums = fontReady && tapeW > 13;
    if (showNums) {
      fctx.font = `600 ${Math.max(8, tapeW * 0.3).toFixed(1)}px Onest, sans-serif`;
      fctx.textAlign = 'center'; fctx.textBaseline = 'middle';
    }
    for (let n = startN; ; n++) {
      const s = n * unit - shift;
      if (s > total) break;
      if (s < 0) continue;
      while (seg < last - 1 && S[seg + 1] < s) seg++;
      const o = seg * 9, o2 = (seg + 1) * 9;
      const span = S[seg + 1] - S[seg] || 1;
      const t = (s - S[seg]) / span;
      const lerp = (j) => P[o + j] + (P[o2 + j] - P[o + j]) * t;
      const cx = lerp(0), cy = lerp(1), cz = lerp(2), bx = lerp(3), by = lerp(4), bz = lerp(5), nz = lerp(8);
      if (cz < 0 || nz < 0.12) continue; // только внешняя видимая сторона
      const at = (h) => proj(cx + bx * h, cy + by * h, cz + bz * h);
      const half = tapeW / 2;
      const major = n % 10 === 0, mid = n % 5 === 0;
      const len = major ? 0.46 : mid ? 0.32 : 0.2;
      fctx.strokeStyle = `rgba(10,10,10,${(0.35 + 0.55 * nz).toFixed(2)})`;
      fctx.lineWidth = major ? 1.5 : 1;
      for (const side of [1, -1]) {
        if (!major && !mid && side === -1 && n % 2) continue;
        const [x1p, y1p] = at(half * side * 0.96);
        const [x2p, y2p] = at(half * side * (0.96 - len * 2));
        fctx.beginPath(); fctx.moveTo(x1p, y1p); fctx.lineTo(x2p, y2p); fctx.stroke();
      }
      if (major && showNums && nz > 0.35) {
        const [tx, ty] = at(-half * 0.05);
        const o3 = Math.min(seg + 1, last) * 9;
        const [qx, qy] = proj(P[o3], P[o3 + 1], P[o3 + 2]);
        const [px2, py2] = proj(P[o], P[o + 1], P[o + 2]);
        let ang = Math.atan2(qy - py2, qx - px2);
        if (ang > Math.PI / 2 || ang < -Math.PI / 2) ang += Math.PI;
        fctx.save(); fctx.translate(tx, ty); fctx.rotate(ang);
        fctx.fillStyle = `rgba(10,10,10,${(0.4 + 0.5 * nz).toFixed(2)})`;
        fctx.fillText(String(((n / 10) % 100 + 100) % 100), 0, 0);
        fctx.restore();
      }
    }
  }

  // состояние анимации
  let phase = 0.9, ax = 0.12, ay = 0, tAx = 0.12, tAy = 0;
  let reveal = still ? 1 : 0;
  let running = false, raf = 0, t0 = 0, prev = 0;
  const INTRO = 1500;
  const ease = (t) => 1 - Math.pow(1 - t, 3);

  function frame(now) {
    if (!t0) { t0 = now; prev = now; }
    const dt = Math.min(64, now - prev) / 1000; prev = now;
    const el = now - t0;
    reveal = Math.min(1, ease(Math.min(1, el / INTRO)));
    phase += dt * 0.42;
    if (!hover) { tAy = Math.sin(now / 2600) * 0.16; tAx = 0.12 + Math.sin(now / 3400) * 0.07; }
    ax += (tAx - ax) * Math.min(1, dt * 4);
    ay += (tAy - ay) * Math.min(1, dt * 4);
    // лента вращается как целое: деления закреплены на ней и едут вместе с витками
    draw(phase, ax, ay, reveal, 0);
    if (running) raf = requestAnimationFrame(frame);
  }

  function start() {
    if (still || running) return;
    running = true; prev = 0;
    raf = requestAnimationFrame((n) => { prev = n; if (!t0) t0 = n; frame(n); });
  }
  function stop() { running = false; cancelAnimationFrame(raf); }

  function redrawStill() { draw(phase, ax, ay, 1, 0); }

  measure();
  if (still) redrawStill();

  if (hover && !still) {
    window.addEventListener('pointermove', (e) => {
      tAy = ((e.clientX / window.innerWidth) - 0.5) * 0.5;
      tAx = 0.12 + ((e.clientY / window.innerHeight) - 0.5) * 0.3;
    }, { passive: true });
  }

  let visible = true;
  new IntersectionObserver((en) => {
    visible = en[0].isIntersecting;
    if (visible && !document.hidden) start(); else stop();
  }).observe(stage);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop(); else if (visible) start();
  });

  let rt = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => { measure(); if (still || !running) redrawStill(); }, 120);
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      fontReady = true; measure();
      if (still || !running) redrawStill();
    });
  }
})();
