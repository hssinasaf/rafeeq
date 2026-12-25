/* Second generation gauges. Static parts are drawn once and cached, so weak car screens only repaint the moving parts. */
(function () {
  var TAU = Math.PI * 2, PI = Math.PI, AR = '"Plex",sans-serif', NU = '"Exo","Plex",sans-serif', rgba = Art.rgba, cache = {}, order = [];
  var ICON = {
    temp: 'M10 4a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM12 9v7M17 6h3M17 10h2', bolt: 'M13 3 5 14h6l-1 7 8-11h-6z', fuel: 'M5 20V5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v15M4 20h11M7 8h5M14 11h2a1 1 0 0 1 1 1v4a1.500 1.500 0 0 0 3 0V9l-3-3',
    load: 'M4 17a8 8 0 1 1 16 0M12 16l4-5', route: 'M6 19a2 2 0 1 0 0-.1M18 5a2 2 0 1 0 0 .1M8 19h7a3.500 3.500 0 0 0 0-7H9a3.500 3.500 0 0 1 0-7h7', coin: 'M12 4a8 8 0 1 0 .1 0M12 8v8M9.500 10.500c0-1.500 5-1.500 5 0s-5 1.500-5 3 5 1.500 5 0',
    clock: 'M12 4a8 8 0 1 0 .1 0M12 8v4l3 2', compass: 'M12 4a8 8 0 1 0 .1 0M15 9l-2 4-4 2 2-4z', moon: 'M18 14a7 7 0 1 1-8-9 6 6 0 0 0 8 9z', avg: 'M4 18l5-6 4 3 7-9M15 6h5v5', turbo: 'M12 8a4 4 0 1 0 .1 0M12 8c0-3 3-4 8-4v5h-4', oil: 'M4 11h9l5-3 2 2-5 7H6zM7 11V8h4', gas: 'M12 4c4 5 5 7 5 10a5 5 0 0 1-10 0c0-3 1-5 5-10z'
  };
  for (var k in ICON) ICON[k] = ICON[k].replace(/\.500/g, '.5');
  function icon(g, n, x, y, s, col) { if (!ICON[n]) return; g.save(); g.translate(x - s / 2, y - s / 2); g.scale(s / 24, s / 24); g.strokeStyle = col; g.lineWidth = 1.7; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(ICON[n])); g.restore(); }
  function t(g, s, x, y, z, col, al, wt, f) { s = String(s); g.font = (wt || 600) + ' ' + z + 'px ' + (f || AR); g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.direction = /[\u0600-\u06ff]/.test(s) ? 'rtl' : 'ltr'; g.fillStyle = col; g.fillText(s, x, y); return g.measureText(s).width; }
  function fit(g, s, x, y, z, max, col, al, wt) { g.font = (wt || 600) + ' ' + z + 'px ' + AR; var w = g.measureText(s).width; t(g, s, x, y, w > max ? z * max / w : z, col, al, wt); }
  function lin(g, x0, y0, x1, y1, a) { var q = g.createLinearGradient(x0, y0, x1, y1); a.forEach(function (s) { q.addColorStop(s[0], s[1]); }); return q; }
  function layer(g, key, w, h, fn) {
    var d = Math.min(2, window.devicePixelRatio || 1), id = key + '|' + Math.round(w) + 'x' + Math.round(h), c = cache[id];
    if (!c) { c = document.createElement('canvas'); c.width = Math.ceil(w * d); c.height = Math.ceil(h * d); var q = c.getContext('2d'); q.scale(d, d); fn(q); cache[id] = c; order.push(id); if (order.length > 8) delete cache[order.shift()]; }
    g.drawImage(c, 0, 0, c.width / d, c.height / d);
  }
  function arc(g, x, y, r, a, b, w, col, cap) { if (b <= a) return; g.lineCap = cap || 'butt'; g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); }
  /* cheap glow: wide transparent strokes instead of shadowBlur */
  function glow(g, x, y, r, a, b, w, hex) { arc(g, x, y, r, a, b, w * 2.9, rgba(hex, .1)); arc(g, x, y, r, a, b, w * 1.9, rgba(hex, .16)); arc(g, x, y, r, a, b, w, hex); }
  function needle(g, x, y, r0, r1, a, w, hex, tip) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = rgba(hex, .22); g.beginPath(); g.moveTo(r0, -w * 1.6); g.lineTo(r1, -w * .7); g.lineTo(r1, w * .7); g.lineTo(r0, w * 1.6); g.fill(); g.fillStyle = tip || hex; g.beginPath(); g.moveTo(r0, -w / 2); g.lineTo(r1, -w * .12); g.lineTo(r1, w * .12); g.lineTo(r0, w / 2); g.fill(); g.restore(); }
  function star(g, x, y, r, col, lw) { g.strokeStyle = col; g.lineWidth = lw; [0, PI / 4].forEach(function (a) { g.save(); g.translate(x, y); g.rotate(a); g.strokeRect(-r * .7, -r * .7, r * 1.4, r * 1.4); g.restore(); }); }
  function emblem(g, x, y, r) { star(g, x, y, r, '#e6b04a', r * .13); star(g, x, y, r * .62, '#2fd0c0', r * .11); g.fillStyle = '#f7e2ae'; g.beginPath(); g.moveTo(x, y - r * .4); g.lineTo(x + r * .28, y + r * .3); g.lineTo(x, y + r * .12); g.lineTo(x - r * .28, y + r * .3); g.fill(); }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  /* ---- shared layout ---- */
  function geo(w, h) {
    var por = h > w * .92, hh = Math.max(34, Math.min(58, h * .115));
    if (por) { var r = Math.min(w * .4, h * .255), cy = hh + r * 1.12, py = cy + r * 1.06; return { por: 1, hh: hh, r: r, cx: w / 2, cy: cy, L: [w * .035, py, w * .455, h - py - 8], R: [w * .51, py, w * .455, h - py - 8], f: Math.max(12, Math.min(16, w * .035)) }; }
    var pw = Math.min(w * .275, 330), rr0 = Math.min((h - hh) * .47, w * .205); return { hh: hh, r: rr0, cx: w / 2, cy: hh + (h - hh) * .515, L: [w * .02, hh + h * .045, pw, h - hh - h * .085], R: [w * .98 - pw, hh + h * .045, pw, h - hh - h * .085], f: Math.max(11.5, Math.min(17, h * .034)) };
  }
  function head(g, w, h, G, edge, fill, title, emb) {
    var nw = Math.min(w * (G.por ? .4 : .27), 300), c = w / 2, y = G.hh; g.fillStyle = fill; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, y * .74); g.lineTo(c + nw * .62, y * .74); g.lineTo(c + nw * .5, y * 1.06); g.lineTo(c - nw * .5, y * 1.06); g.lineTo(c - nw * .62, y * .74); g.lineTo(0, y * .74); g.fill();
    g.strokeStyle = lin(g, 0, 0, w, 0, [[0, rgba(edge, 0)], [.3, rgba(edge, .55)], [.5, edge], [.7, rgba(edge, .55)], [1, rgba(edge, 0)]]); g.lineWidth = 1.6; g.shadowColor = edge; g.shadowBlur = 9; g.beginPath(); g.moveTo(0, y * .74); g.lineTo(c - nw * .62, y * .74); g.lineTo(c - nw * .5, y * 1.06); g.lineTo(c + nw * .5, y * 1.06); g.lineTo(c + nw * .62, y * .74); g.lineTo(w, y * .74); g.stroke(); g.shadowBlur = 0;
    var z = y * .43, tw = 0; g.font = '700 ' + z + 'px ' + AR; tw = g.measureText(title).width; t(g, title, c - (emb ? y * .32 : 0), y * .5, z, '#fff', 'center', 700); if (emb) emblem(g, c + tw / 2 + y * .12, y * .5, y * .23);
  }
  function headLive(g, w, G, v, col) { var y = G.hh * .38, z = Math.max(12, G.hh * .29); t(g, v.head.clock, 16, y, z * 1.15, '#fff', 'left', 700); g.fillStyle = v.head.ok ? '#3fe08f' : v.head.warn ? '#ffb42e' : 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(w - 18, y, 4.5, 0, TAU); g.fill(); fit(g, v.head.status, w - 30, y, z, w * .25, 'rgba(255,255,255,.8)', 'right', 600); }
  /* rows of a side panel: icon, label, value, bar */
  function rows(g, b, p, f, o) {
    var n = p.rows.length; if (!n) return; var x = b[0] + f * 1.1 + (o.dx || 0), w = b[2] - f * 2.2 - (o.cut || 0), y = b[1] + f * 2.9 + (o.dy || 0), sh = Math.min((b[3] - f * 3.4 - (o.dy || 0) * 1.7) / n, f * 5.6);
    p.rows.forEach(function (q, i) {
      var cy = y + sh * i + sh * .34, right = x + w, c = q.bad ? '#ff5a5c' : o.col(i); icon(g, q.i, right - f * .75, cy, f * 1.6, rgba(q.bad ? '#ff5a5c' : o.icon, .95));
      var vz = f * (/[\u0600-\u06ff]/.test(q.v) ? .95 : 1.28); g.font = '700 ' + vz + 'px ' + AR; var vw = g.measureText(q.v).width; t(g, q.v, x, cy, vz, q.bad ? '#ff7678' : '#fff', 'left', 700); if (q.u) t(g, q.u, x + vw + f * .35, cy + f * .08, f * .82, 'rgba(255,255,255,.62)', 'left', 400);
      fit(g, q.l, right - f * 1.9, cy, f * .98, w - vw - f * (q.u ? 4.4 : 2.6), 'rgba(255,255,255,.82)', 'right', 600);
      if (q.f !== undefined && q.f !== null && sh > f * 2.4) { var by = cy + f * 1.3, bh = Math.max(4, f * .42), fw = Math.max(bh, w * Math.max(0, Math.min(1, q.f))); if (o.slant) { g.fillStyle = 'rgba(255,255,255,.1)'; para(g, x, by, w, bh); g.fillStyle = lin(g, x, 0, x + w, 0, [[0, '#f1f1f1'], [.45, '#ffb066'], [1, c]]); para(g, x, by, fw, bh); } else { g.fillStyle = 'rgba(255,255,255,.1)'; rr(g, x, by, w, bh, bh / 2); g.fill(); g.fillStyle = q.bad ? c : lin(g, x, 0, x + w, 0, o.bar); rr(g, x, by, fw, bh, bh / 2); g.fill(); g.fillStyle = '#fff'; g.fillRect(x + fw - 1.5, by - 2, 3, bh + 4); } }
      if (i < n - 1 && !o.slant) { g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x, y + sh * (i + 1) - f * .55, w, 1); }
    });
  }
  function para(g, x, y, w, h) { g.beginPath(); g.moveTo(x + h * .7, y); g.lineTo(x + w + h * .7, y); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.fill(); }
  function speedNum(g, v, x, y, z, f) { t(g, Math.round(v.kmh), x, y, z, v.over ? '#ff5a5c' : '#fff', 'center', 700, f || AR); }
  function limit(g, n, x, y, r) { g.fillStyle = '#fff'; g.strokeStyle = '#e02b34'; g.lineWidth = r * .24; g.beginPath(); g.arc(x, y, r * .88, 0, TAU); g.fill(); g.stroke(); t(g, n, x, y + r * .05, r * .82, '#111', 'center', 700); }

  /* ================= 1. Babylonian: gold and glazed turquoise ================= */
  function royal(g, w, h, v, col) {
    var G = geo(w, h), r = G.r, x = G.cx, y = G.cy, GO = '#e8b04b', A0 = PI * .86, A1 = PI * 2.14, B0 = PI * .75, B1 = PI * 1.25, has = v.rpm !== null && v.rpm !== undefined, ro = r * 1.2, i, a;
    layer(g, 'royal' + col + v.max + has + v.left.title + v.right.title + v.left.rows.length + v.right.rows.length, w, h, function (g) {
      if (!G.por) { g.save(); g.beginPath(); g.arc(x, y, r * 1.62, 0, TAU); g.arc(x, y, r * 1.1, 0, TAU, true); g.clip(); for (var yy = y - r * 1.7; yy < y + r * 1.7; yy += r * .34) for (var xx = x - r * 1.7; xx < x + r * 1.7; xx += r * .34) star(g, xx, yy, r * .15, 'rgba(232,176,75,.17)', 1); g.restore(); }
      [[G.L, v.left, 1], [G.R, v.right, -1]].forEach(function (q) { panel(g, q[0], q[1].title, q[2], G, col, GO); });
      head(g, w, h, G, GO, 'rgba(18,27,44,.92)', 'رفيق', true);
      /* dial body */
      g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 24; g.fillStyle = lin(g, 0, y - r, 0, y + r, [[0, '#1d2940'], [1, '#080d18']]); g.beginPath(); g.arc(x, y, r * 1.04, 0, TAU); g.fill(); g.shadowBlur = 0;
      arc(g, x, y, r * 1.02, 0, TAU, r * .035, lin(g, x - r, y - r, x + r, y + r, [[0, '#51617e'], [.5, '#182236'], [1, '#51617e']])); arc(g, x, y, r * .95, A0, A1, r * .014, GO); arc(g, x, y, r * .855, A0, A1, r * .15, rgba(GO, .16)); arc(g, x, y, r * .75, A0 - .05, A1 + .05, r * .012, rgba(GO, .8));
      for (i = 0; i <= v.max; i += 10) { a = A0 + (A1 - A0) * i / v.max; var big = i % 20 === 0; g.strokeStyle = big ? GO : rgba(GO, .5); g.lineWidth = big ? r * .018 : r * .008; g.beginPath(); g.moveTo(x + Math.cos(a) * r * .94, y + Math.sin(a) * r * .94); g.lineTo(x + Math.cos(a) * r * (big ? .78 : .86), y + Math.sin(a) * r * (big ? .78 : .86)); g.stroke(); if (i % 40 === 0) t(g, i, x + Math.cos(a) * r * .655, y + Math.sin(a) * r * .655, r * .083, 'rgba(255,255,255,.62)', 'center', 600); }
      /* side arcs */
      arc(g, x, y, ro, B0, B1, r * .012, rgba(GO, .75)); arc(g, x, y, ro, -PI * .25, PI * .25, r * .012, rgba(GO, .75));
      if (has) for (i = 0; i <= 8; i++) { a = B0 + (B1 - B0) * i / 8; g.strokeStyle = i > 6 ? '#ff5a5c' : 'rgba(255,255,255,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + Math.cos(a) * ro * .985, y + Math.sin(a) * ro * .985); g.lineTo(x + Math.cos(a) * ro * .95, y + Math.sin(a) * ro * .95); g.stroke(); t(g, i, x + Math.cos(a) * r * 1.095, y + Math.sin(a) * r * 1.095, r * .062, i > 6 ? '#ff7678' : 'rgba(255,255,255,.75)', 'center', 700); }
    });
    var f = Math.min(1, v.kmh / v.max); a = A0 + (A1 - A0) * f; arc(g, x, y, r * .855, A0, a, r * .15, lin(g, x - r, y + r, x + r, y - r, [[0, rgba(col, .5)], [1, col]])); arc(g, x, y, r * .855, Math.max(A0, a - .5), a, r * .2, rgba(col, .16)); needle(g, x, y, r * .7, r * 1, a, r * .04, GO, '#fff1c9');
    speedNum(g, v, x, y - r * .06, r * .5); t(g, 'كم/س', x, y + r * .27, r * .115, 'rgba(255,255,255,.72)', 'center', 400); if (v.limit) limit(g, v.limit, x, y + r * .56, r * .16);
    if (has) { a = B0 + (B1 - B0) * Math.min(1, v.rpm / 8000); glow(g, x, y, ro * .965, B0, a, r * .035, v.rpm > 6300 ? '#ff5a5c' : col); }
    var fu = v.gfuel; if (fu !== null && fu !== undefined) glow(g, x, y, ro * .965, PI * .25 - PI * .5 * fu, PI * .25, r * .035, fu < .12 ? '#ff5a5c' : GO); if (v.brg !== null) { g.fillStyle = '#141d30'; g.strokeStyle = GO; g.lineWidth = 1.6; g.beginPath(); g.arc(x + r * .92, y + r * .84, r * .2, 0, TAU); g.fill(); g.stroke(); fit(g, Art.dir(v.brg), x + r * .92, y + r * .85, r * .12, r * .34, '#fff', 'center', 700); }
    side2(g, G, v, { icon: '#9fb0cc', col: function () { return col; }, bar: [[0, '#4c86b8'], [.7, col], [1, GO]] }); headLive(g, w, G, v, col);
  }
  function panel(g, b, title, s, G, col, GO) {
    var x = b[0], y = b[1], w = b[2], h = b[3], q = G.por ? 0 : w * .17, R = 14; g.beginPath();
    if (s > 0) { g.moveTo(x + R, y); g.lineTo(x + w, y); g.quadraticCurveTo(x + w - q * 1.9, y + h / 2, x + w, y + h); g.lineTo(x + R, y + h); g.arcTo(x, y + h, x, y, R); g.arcTo(x, y, x + w, y, R); } else { g.moveTo(x, y); g.lineTo(x + w - R, y); g.arcTo(x + w, y, x + w, y + h, R); g.arcTo(x + w, y + h, x, y + h, R); g.lineTo(x, y + h); g.quadraticCurveTo(x + q * 1.9, y + h / 2, x, y); }
    g.closePath(); g.fillStyle = lin(g, 0, y, 0, y + h, [[0, 'rgba(34,46,70,.88)'], [1, 'rgba(12,18,32,.88)']]); g.fill(); g.strokeStyle = lin(g, x, y, x + w, y + h, [[0, rgba(GO, .85)], [.5, 'rgba(120,140,180,.35)'], [1, rgba(col, .6)]]); g.lineWidth = 1.4; g.stroke();
    fit(g, title, x + w - G.f * 1.1, y + G.f * 1.35, G.f * 1.08, w * .8, GO, 'right', 700); g.fillStyle = lin(g, x, 0, x + w, 0, [[0, rgba(GO, 0)], [1, rgba(GO, .6)]]); g.fillRect(x + 12, y + G.f * 2.3, w - 24, 1);
  }
  function side2(g, G, v, o) { var c = G.por ? 0 : G.L[2] * .2; o.cut = c; o.dx = 0; rows(g, G.L, v.left, G.f, o); o.dx = c; rows(g, G.R, v.right, G.f, o); }

  /* ================= 2. Sport ================= */
  function sport(g, w, h, v, col) {
    var G = geo(w, h), r = G.r * 1.02, x = G.cx, y = G.cy, A0 = PI * .74, A1 = PI * 2.02, has = v.rpm !== null && v.rpm !== undefined, max = has ? 8 : v.max, st = has ? 1 : 20, val = has ? v.rpm / 1000 : v.kmh, red = has ? 6.5 : (v.limit || v.max * .8), i, a;
    layer(g, 'sport' + col + max + red + has + v.left.title + v.right.title, w, h, function (g) {
      slab(g, G.L, 1, col, v.left.title, G); slab(g, G.R, -1, col, v.right.title, G); head(g, w, h, G, col, 'rgba(24,24,30,.95)', 'سبورت', false);
      g.fillStyle = 'rgba(8,8,12,.86)'; g.beginPath(); g.arc(x, y, r * 1.04, 0, TAU); g.fill(); g.shadowColor = col; g.shadowBlur = 16; arc(g, x, y, r, A0, A1, r * .022, col); g.shadowBlur = 0; arc(g, x, y, r * .965, A0, A1, r * .008, '#ffa24d');
      var ar = A0 + (A1 - A0) * red / max; arc(g, x, y, r * .8, ar, A1, r * .3, rgba('#ff2a35', .2)); arc(g, x, y, r * .62, A0, A1, r * .012, rgba(col, .9));
      for (i = 0; i <= max + .001; i += st / 5) { a = A0 + (A1 - A0) * i / max; var big = Math.abs(i / st - Math.round(i / st)) < .01, hot = i >= red - .01; g.strokeStyle = hot ? '#ff4a50' : big ? '#fff' : 'rgba(255,255,255,.4)'; g.lineWidth = big ? r * .026 : r * .008; g.beginPath(); g.moveTo(x + Math.cos(a) * r * .94, y + Math.sin(a) * r * .94); g.lineTo(x + Math.cos(a) * r * (big ? .84 : .89), y + Math.sin(a) * r * (big ? .84 : .89)); g.stroke(); if (big) t(g, Math.round(i), x + Math.cos(a) * r * .74, y + Math.sin(a) * r * .74, r * (has ? .14 : .1), hot ? '#ff5a5c' : '#fff', 'center', 700, '"ExoI",' + AR); }
      g.fillStyle = lin(g, 0, y - r * .6, 0, y + r * .6, [[0, '#1a1a21'], [1, '#08080c']]); g.beginPath(); g.arc(x, y, r * .56, 0, TAU); g.fill();
    });
    a = A0 + (A1 - A0) * Math.min(1, val / max); glow(g, x, y, r * .605, A0, a, r * .045, val >= red ? '#ff2a35' : col); needle(g, x, y, r * .58, r * .95, a, r * .06, col, '#ffd9c2');
    speedNum(g, v, x, y - r * .06, r * .46, '"ExoI",' + AR); t(g, 'كم/س', x, y + r * .26, r * .11, 'rgba(255,255,255,.72)', 'center', 400);
    if (has) t(g, String(Math.round(v.rpm / 10) * 10).replace(/\B(?=(\d{3})+$)/, ',') + ' rpm', x, y - r * .36, r * .1, col, 'center', 700, '"ExoI",' + AR);
    var bx = x, by = y + r * .84, bw = r * .34, bh = r * .22; g.beginPath(); g.moveTo(bx - bw * .72, by - bh); g.lineTo(bx + bw * .72, by - bh); g.lineTo(bx + bw, by); g.lineTo(bx + bw * .72, by + bh); g.lineTo(bx - bw * .72, by + bh); g.lineTo(bx - bw, by); g.closePath(); g.fillStyle = lin(g, 0, by - bh, 0, by + bh, [[0, '#2a0d12'], [1, '#12060a']]); g.fill(); g.strokeStyle = v.over ? '#fff' : col; g.lineWidth = 2; g.stroke(); if (v.limit) { t(g, v.limit, bx, by - bh * .15, bh * 1.05, '#fff', 'center', 700, '"ExoI",' + AR); t(g, 'حد السرعة', bx, by + bh * .62, bh * .42, 'rgba(255,255,255,.72)', 'center', 400); } else fit(g, v.brg === null ? 'رفيق' : Art.dir(v.brg), bx, by, bh * .8, bw * 1.5, '#fff', 'center', 700);
    rows(g, G.L, v.left, G.f, { icon: '#c9c9d2', slant: 1, dy: G.por ? 0 : G.L[3] * .06, cut: G.por ? 0 : G.L[2] * .1, dx: G.por ? 0 : G.L[2] * .04, col: function () { return col; } }); rows(g, G.R, v.right, G.f, { icon: '#c9c9d2', slant: 1, dy: G.por ? 0 : G.L[3] * .06, cut: G.por ? 0 : G.R[2] * .1, dx: G.por ? 0 : G.R[2] * .06, col: function () { return col; } }); headLive(g, w, G, v, col);
  }
  function slab(g, b, s, col, title, G) {
    var x = b[0], y = b[1], w = b[2], h = b[3], k = G.por ? 0 : h * .07, e = G.por ? 0 : w * .07; g.beginPath(); if (s > 0) { g.moveTo(x + e, y); g.lineTo(x + w, y + k); g.lineTo(x + w - e, y + h / 2); g.lineTo(x + w, y + h - k); g.lineTo(x + e, y + h); g.lineTo(x, y + h / 2); } else { g.moveTo(x, y + k); g.lineTo(x + w - e, y); g.lineTo(x + w, y + h / 2); g.lineTo(x + w - e, y + h); g.lineTo(x, y + h - k); g.lineTo(x + e, y + h / 2); } g.closePath();
    g.fillStyle = lin(g, 0, y, 0, y + h, [[0, 'rgba(38,36,44,.92)'], [1, 'rgba(14,13,18,.92)']]); g.fill(); g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 1.5; g.stroke(); g.shadowColor = col; g.shadowBlur = 12; g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); if (s > 0) { g.moveTo(x + e + w * .4, y + k * .4); g.lineTo(x + e, y); g.lineTo(x, y + h / 2); g.lineTo(x + e, y + h); g.lineTo(x + e + w * .4, y + h - k * .4); } else { g.moveTo(x + w - e - w * .4, y + k * .4); g.lineTo(x + w - e, y); g.lineTo(x + w, y + h / 2); g.lineTo(x + w - e, y + h); g.lineTo(x + w - e - w * .4, y + h - k * .4); } g.stroke(); g.shadowBlur = 0; fit(g, title, x + w - e - G.f, y + k + G.f * 1.3, G.f * 1.08, w * .75, col, 'right', 700);
  }

  /* ================= 3. Neon twin dials ================= */
  function twin(g, w, h, v, col) {
    var por = h > w * .92, hh = Math.max(34, Math.min(58, h * .115)), G = { hh: hh, por: por }, has = v.rpm !== null && v.rpm !== undefined, all = v.left.rows.concat(v.right.rows), bars = all.filter(function (q) { return q.f !== undefined && q.f !== null; }).slice(0, 4), txts = all.filter(function (q) { return bars.indexOf(q) < 0; }).slice(0, 4), f = por ? Math.max(12, w * .036) : Math.max(11.5, Math.min(17, h * .034)), bz = bars.length ? f * 4 : f, r = por ? Math.min(w * .39, h * .25) : Math.min((h - hh - bz) * .47, w * .2), y = por ? hh + r * 1.15 : hh + (h - hh - bz) * .52, x1 = por ? w / 2 : w * .78, x2 = w * .22, B = '#4fa8ff', GR = '#3fe08f', A0 = PI * .75, A1 = PI * 2.25;
    layer(g, 'twin' + col + v.max + has + (v.limit || 0) + bars.length, w, h, function (g) { head(g, w, h, G, col, 'rgba(20,30,46,.95)', 'رفيق', true); ring(g, x1, y, r, col, v.max, 20, v.limit || v.max * .8); if (!por) ring(g, x2, y, r, GR, has ? 8 : 0, 1, 6.2); });
    var a = A0 + (A1 - A0) * Math.min(1, v.kmh / v.max); arc(g, x1, y, r * .86, A0, a, r * .12, lin(g, x1 - r, y + r, x1 + r, y - r, [[0, B], [1, col]])); arc(g, x1, y, r * .86, A0, a, r * .22, rgba(col, .1)); needle(g, x1, y, r * .56, r * .92, a, r * .05, col, '#e6fffb'); speedNum(g, v, x1, y - r * .04, r * .44, NU); t(g, 'كم/س', x1, y + r * .28, r * .12, 'rgba(255,255,255,.72)', 'center', 400); if (v.limit) limit(g, v.limit, x1, y + r * .72, r * .16);
    if (!por) {
      if (has) { a = A0 + (A1 - A0) * Math.min(1, v.rpm / 8000); needle(g, x2, y, -r * .16, r * .84, a, r * .07, v.rpm > 6200 ? '#ff5a5c' : GR, '#d8ffe9'); g.fillStyle = '#182338'; g.beginPath(); g.arc(x2, y, r * .13, 0, TAU); g.fill(); t(g, Math.round(v.rpm / 10) * 10, x2, y + r * .52, r * .21, '#fff', 'center', 700, NU); t(g, 'دورة/دقيقة', x2, y + r * .7, r * .095, 'rgba(255,255,255,.7)', 'center', 400); }
      else { var b = (v.brg || 0) * PI / 180; for (var i = 0; i < 24; i++) { var q = i * TAU / 24 - PI / 2 - b; g.strokeStyle = i % 6 ? 'rgba(255,255,255,.3)' : GR; g.lineWidth = i % 6 ? 1.5 : 3; g.beginPath(); g.moveTo(x2 + Math.cos(q) * r * .9, y + Math.sin(q) * r * .9); g.lineTo(x2 + Math.cos(q) * r * .8, y + Math.sin(q) * r * .8); g.stroke(); } ['ش', 'ق', 'ج', 'غ'].forEach(function (s, i) { var q = i * TAU / 4 - PI / 2 - b; t(g, s, x2 + Math.cos(q) * r * .64, y + Math.sin(q) * r * .64, r * .17, i ? '#dfe7f5' : GR, 'center', 700); }); fit(g, v.brg === null ? 'الاتجاه' : Art.dir(v.brg), x2, y, r * .2, r * .8, '#fff', 'center', 700); g.fillStyle = GR; g.beginPath(); g.moveTo(x2, y - r * .42); g.lineTo(x2 + r * .07, y - r * .27); g.lineTo(x2 - r * .07, y - r * .27); g.fill(); }
      var gap = (x1 - r * 1.1) - (x2 + r * 1.1), cx = w / 2, sh = Math.min(f * 3.7, r * .5), y0 = y - sh * (txts.length - 1) / 2; if (gap > 80) txts.forEach(function (q, i) { var yy = y0 + i * sh; fit(g, q.v + (q.u ? ' ' + q.u : ''), cx, yy - f * .5, f * 1.4, gap, q.bad ? '#ff7678' : '#fff', 'center', 700); fit(g, q.l, cx, yy + f * .8, f * .9, gap, 'rgba(255,255,255,.62)', 'center', 400); });
      var bw = w * .96 / Math.max(1, bars.length); bars.forEach(function (q, i) { bar1(g, w * .02 + i * bw + 10, h - bz * .78, bw - 20, q, f, col); });
    } else { var yy0 = y + r * 1.2, list = bars.concat(txts).slice(0, 8), rh = Math.min((h - yy0) / Math.ceil(list.length / 2), f * 4.6); list.forEach(function (q, i) { bar1(g, (i % 2 ? .035 : .52) * w, yy0 + Math.floor(i / 2) * rh + f, w * .445, q, f, col); }); }
    headLive(g, w, G, v, col);
  }
  function bar1(g, x, y, w, q, f, col) { g.font = '700 ' + f * 1.18 + 'px ' + AR; var vw = g.measureText(q.v).width; t(g, q.v, x, y, f * 1.18, q.bad ? '#ff7678' : '#fff', 'left', 700); if (q.u) t(g, q.u, x + vw + 5, y, f * .8, 'rgba(255,255,255,.6)', 'left', 400); fit(g, q.l, x + w, y, f * .95, w - vw - f * 3, 'rgba(255,255,255,.8)', 'right', 600); if (q.f === undefined || q.f === null) return; var by = y + f * 1.1, bh = Math.max(5, f * .5), fw = Math.max(bh, w * Math.min(1, q.f)); g.fillStyle = 'rgba(255,255,255,.1)'; rr(g, x, by, w, bh, bh / 2); g.fill(); g.fillStyle = q.bad ? '#ff5a5c' : lin(g, x, 0, x + w, 0, [[0, '#4fa8ff'], [.6, col], [1, '#ffb42e']]); rr(g, x, by, fw, bh, bh / 2); g.fill(); g.fillStyle = '#fff'; g.fillRect(x + fw - 2, by - 3, 3, bh + 6); }
  function ring(g, x, y, r, col, max, st, red) {
    var A0 = PI * .75, A1 = PI * 2.25, i, a; g.fillStyle = lin(g, 0, y - r, 0, y + r, [[0, '#17253a'], [1, '#080d17']]); g.beginPath(); g.arc(x, y, r * 1.06, 0, TAU); g.fill(); arc(g, x, y, r * 1.05, 0, TAU, r * .035, lin(g, x - r, y - r, x + r, y + r, [[0, '#7f97b5'], [.5, '#22324a'], [1, '#7f97b5']])); g.shadowColor = col; g.shadowBlur = 20; arc(g, x, y, r * .985, A0, A1, r * .012, col); g.shadowBlur = 0; [-1, 1].forEach(function (s) { arc(g, x, y, r * 1.17, s > 0 ? -.55 : PI - .55, s > 0 ? .55 : PI + .55, r * .012, rgba(col, .7)); });
    if (!max) return; if (st === 20) arc(g, x, y, r * .86, A0, A1, r * .12, 'rgba(255,255,255,.08)');
    for (i = 0; i <= max + .001; i += st / 4) { a = A0 + (A1 - A0) * i / max; var big = Math.abs(i / st - Math.round(i / st)) < .01, hot = i >= red; var o = st === 20 ? .76 : .95; g.strokeStyle = hot ? '#ff9a3d' : big ? col : rgba(col, .45); g.lineWidth = big ? r * .018 : r * .008; g.beginPath(); g.moveTo(x + Math.cos(a) * r * o, y + Math.sin(a) * r * o); g.lineTo(x + Math.cos(a) * r * (o - (big ? .09 : .05)), y + Math.sin(a) * r * (o - (big ? .09 : .05))); g.stroke(); if (big && (st === 1 || i % 40 === 0)) t(g, Math.round(i), x + Math.cos(a) * r * (o - .2), y + Math.sin(a) * r * (o - .2), r * (st === 1 ? .125 : .085), hot ? '#ffae62' : 'rgba(255,255,255,.75)', 'center', 600); }
  }

  /* ================= 4. Compact dial for the split map screen (light and dark) ================= */
  function split(g, w, h, v, col, k, light) {
    var tx = light ? '#121a2b' : '#fff', mu = light ? '#5b6880' : 'rgba(255,255,255,.65)', ln = light ? '#d5dce8' : 'rgba(255,255,255,.14)', c = light ? '#1d6bff' : col, wide = w > h * 1.35, all = v.left.rows.concat(v.right.rows), r = wide ? Math.min(h * .4, w * .2) : Math.min(w * .39, h * .3), x = wide ? w - r * 1.35 : w / 2, y = wide ? h * .53 : r * 1.2 + 6, A0 = PI * .78, A1 = PI * 2.22, a = A0 + (A1 - A0) * Math.min(1, v.kmh / v.max), i;
    arc(g, x, y, r * .92, A0, A1, r * .15, ln); arc(g, x, y, r * .92, A0, a, r * .15, lin(g, x - r, y + r, x + r, y - r, [[0, c], [1, light ? '#5fb0ff' : '#fff']])); for (i = 0; i <= v.max; i += 20) { var q = A0 + (A1 - A0) * i / v.max; g.strokeStyle = light ? '#fff' : 'rgba(10,16,30,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + Math.cos(q) * r * .97, y + Math.sin(q) * r * .97); g.lineTo(x + Math.cos(q) * r * .88, y + Math.sin(q) * r * .88); g.stroke(); }
    g.fillStyle = light ? '#fff' : '#152036'; g.shadowColor = light ? 'rgba(40,60,110,.25)' : 'rgba(0,0,0,.6)'; g.shadowBlur = r * .14; g.beginPath(); g.arc(x, y, r * .7, 0, TAU); g.fill(); g.shadowBlur = 0; t(g, Math.round(v.kmh), x, y - r * .05, r * .54, v.over ? '#e5383b' : tx, 'center', 700); t(g, 'كم/س', x, y + r * .33, r * .14, mu, 'center', 400);
    if (v.limit) { g.fillStyle = v.over ? '#e5383b' : c; g.strokeStyle = light ? '#fff' : '#0d1526'; g.lineWidth = 3; g.beginPath(); g.arc(x + r * .74, y - r * .72, r * .25, 0, TAU); g.fill(); g.stroke(); t(g, v.limit, x + r * .74, y - r * .71, r * .21, light ? '#fff' : '#06101f', 'center', 700); }
    var f = Math.max(12, Math.min(16, (wide ? h * .062 : w * .042))), lx = 12, lw = wide ? w - r * 2.7 - 30 : w - 24, y0 = wide ? 10 : y + r * .95, n = Math.min(all.length, Math.floor((h - y0 - 6) / (f * 2.75))), sh = Math.min(f * 3.6, (h - y0 - 8) / Math.max(1, n)); all.slice(0, n).forEach(function (q, i) { var yy = y0 + i * sh; g.fillStyle = light ? '#fff' : 'rgba(255,255,255,.055)'; rr(g, lx, yy, lw, sh - 7, 10); g.fill(); g.strokeStyle = ln; g.lineWidth = 1; g.stroke(); var m = yy + (sh - 7) / 2; icon(g, q.i, lx + lw - f * 1.3, m, f * 1.6, light ? '#50607d' : '#a9bad6'); g.font = '700 ' + f * 1.15 + 'px ' + AR; var vw = g.measureText(q.v).width; t(g, q.v, lx + 12, m, f * 1.15, q.bad ? '#e5383b' : tx, 'left', 700); if (q.u) t(g, q.u, lx + 17 + vw, m, f * .8, mu, 'left', 400); fit(g, q.l, lx + lw - f * 2.6, m, f, lw - vw - f * 6, mu, 'right', 600); });
  }

  /* matching backdrops */
  var B2 = {
    split: function (g, w, h) { g.clearRect(0, 0, w, h); },
    royal: function (g, w, h) { g.fillStyle = lin(g, 0, 0, w, h, [[0, '#0b1424'], [.5, '#0f1d30'], [1, '#080d18']]); g.fillRect(0, 0, w, h); var q = g.createRadialGradient(w / 2, h * .5, 0, w / 2, h * .5, w * .5); q.addColorStop(0, 'rgba(47,208,192,.16)'); q.addColorStop(1, 'rgba(47,208,192,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); var s = h * .034; for (var x = s; x < w; x += s * 1.7) star(g, x, h - s, s * .55, 'rgba(232,176,75,.35)', 1.2); },
    sport: function (g, w, h) { g.fillStyle = '#0b0b0f'; g.fillRect(0, 0, w, h); var s = Math.max(6, h / 95), i, y; for (y = 0; y < h; y += s) for (i = ((y / s) % 4) * s - 4 * s; i < w; i += 4 * s) { g.fillStyle = 'rgba(255,255,255,.028)'; g.fillRect(i, y, 2 * s, s); } var hz = h * .66; g.fillStyle = lin(g, 0, hz, 0, h, [[0, 'rgba(255,40,50,0)'], [1, 'rgba(255,40,50,.17)']]); g.fillRect(0, hz, w, h - hz); g.strokeStyle = 'rgba(255,60,66,.28)'; g.lineWidth = 1.2; g.beginPath(); for (i = 0; i < 9; i++) { y = hz + Math.pow(i / 8, 1.9) * (h - hz); g.moveTo(0, y); g.lineTo(w, y); } for (i = -16; i <= 16; i++) { g.moveTo(w / 2 + i * w * .03, hz); g.lineTo(w / 2 + i * w * .12, h); } g.stroke(); },
    twin: function (g, w, h) { g.fillStyle = lin(g, 0, 0, 0, h, [[0, '#101a28'], [1, '#070b12']]); g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(110,160,210,.09)'; g.lineWidth = 1; g.beginPath(); var s = h / 7; for (var x = (w / 2) % s; x < w; x += s) { g.moveTo(x, 0); g.lineTo(x, h); } for (var y = 0; y < h; y += s) { g.moveTo(0, y); g.lineTo(w, y); } g.stroke(); }
  };
  Art.STYLES = [['royal', 'بابلي'], ['sport', 'سبورت'], ['twin', 'نيون'], ['split', 'خريطة وعداد']].concat(Art.STYLES);
  Art.BACKS = [['auto', 'حسب العداد']].concat(Art.BACKS);
  var g0 = Art.gauge, b0 = Art.back, NEW = { royal: royal, sport: sport, twin: twin, split: split };
  Art.isNew = function (s) { return !!NEW[s]; }; Art.accent = { royal: '#35d6cc', sport: '#ff3b41', twin: '#4fe3d5', split: '#35d6cc' }; Art.emblem = emblem; Art.flush = function () { cache = {}; order = []; };
  Art.gauge = function (g, w, h, s, v, c, k, light) { if (NEW[s]) NEW[s](g, w, h, v, c, k, light); else g0(g, w, h, s, v, c, k); };
  Art.back = function (cv, id, im, style) { if (id === 'auto') { if (B2[style]) { B2[style](cv.getContext('2d'), cv.width, cv.height); return; } id = 'baghdad'; } b0(cv, id, im); };
})();
