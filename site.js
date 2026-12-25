/* Live preview: draws with the same art.js and art2.js the app uses. */
(function () {
  var $ = function (i) { return document.getElementById(i); }, S = { st: 'royal', bk: 'auto', co: 0, v: 0, to: 86, d: 0 }, last = 0, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function size(c) { var d = Math.min(2, devicePixelRatio || 1); c.width = Math.round(c.clientWidth * d); c.height = Math.round(c.clientHeight * d); return d; }
  function back() { size($('bg')); Art.back($('bg'), S.bk, null, S.st); }
  function row(i, l, v, u, f) { return { i: i, l: l, v: String(v), u: u, f: f === undefined ? null : f }; }
  /* sample numbers for the preview only */
  function vals() {
    var n = new Date(), rpm = 800 + S.v * 24;
    return { kmh: S.v, max: 180, limit: 120, over: S.v > 123, rpm: rpm, temp: 91, gfuel: .62, brg: 45, dist: S.d, head: { clock: (n.getHours() % 12 || 12) + ':' + ('0' + n.getMinutes()).slice(-2) + (n.getHours() < 12 ? ' ص' : ' م'), status: 'معاينة', ok: true },
      left: { title: 'المحرك', rows: [row('temp', 'حرارة المحرك', 91, '°', .64), row('bolt', 'البطارية', '14.1', 'فولت', .78), row('fuel', 'الوقود', 62, '%', .62)] },
      right: { title: 'مشواري', rows: [row('coin', 'كلفة المشوار', 663, 'د.ع'), row('route', 'المسافة', '18.4', 'كم'), row('temp', 'حرارة الجو', 24, '°')] } };
  }
  function draw(t) {
    var dt = Math.min(.1, (t - last) / 1000 || 0); last = t; S.v += (S.to - S.v) * (still ? 1 : Math.min(1, dt * 3)); if (!still) S.d += S.v / 3.6 * dt;
    var c = $('cl'), d = size(c), g = c.getContext('2d'); var k = Math.max(1, 720 / c.clientWidth); g.scale(d / k, d / k); /* small phones get the full car layout, scaled down */
    Art.gauge(g, c.clientWidth * k, c.clientHeight * k, S.st, vals(), (S.co === 0 && Art.accent[S.st]) || Art.COLORS[S.co][1], { body: 'sedan', paint: '#e9edf2' });
    if (!still && seen) requestAnimationFrame(draw); else running = false;
  }
  var seen = true, running = false; function go() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(draw); } }
  function chips(id, list, key, dot) { list.forEach(function (x, i) { var b = document.createElement('button'), v = dot ? i : x[0]; b.type = 'button'; if (dot) { b.className = 'dot'; b.style.background = x[1]; b.setAttribute('aria-label', x[0]); } else b.textContent = x[1]; b.setAttribute('aria-pressed', S[key] === v); b.onclick = function () { S[key] = v; [].forEach.call($(id).children, function (q) { q.setAttribute('aria-pressed', q === b); }); if (dot) document.documentElement.style.setProperty('--c', x[1]); if (key !== 'co') back(); go(); }; $(id).appendChild(b); }); }
  chips('st', Art.STYLES.filter(function (s) { return s[0] !== 'split'; }), 'st'); chips('bk', Art.BACKS.filter(function (b) { return b[0] !== 'photo'; }), 'bk'); chips('co', Art.COLORS, 'co', true);
  $('sp').oninput = function () { S.to = +this.value; go(); };
  addEventListener('resize', function () { back(); go(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen) go(); }).observe($('cl'));
  back(); go(); if (document.fonts) document.fonts.ready.then(go);
})();
