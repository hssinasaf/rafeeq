/* Everything drawn by code: backgrounds, gauge styles, cars. */
var Art = (function () {
  var TAU = Math.PI * 2;
  var COLORS = [['فيروزي', '#35d6cc'], ['كهرماني', '#ffb42e'], ['أحمر', '#ff4d4f'], ['أزرق', '#4c9dff'], ['أخضر', '#7ee04b'], ['وردي', '#ff5fa8'], ['أبيض', '#f2f5fa']];
  var STYLES = [['arc', 'قوس'], ['classic', 'كلاسيك'], ['road', 'الطريق'], ['zig', 'الزقورة'], ['digit', 'رقمي']];
  var BACKS = [['baghdad', 'ليل بغداد'], ['babil', 'طابوق بابل'], ['desert', 'غروب الصحراء'], ['ahwar', 'فجر الأهوار'], ['star', 'زخرفة نجمية'], ['carbon', 'كربون'], ['photo', 'صورتي']];
  var FONT = '"Plex","IBM Plex Sans Arabic",sans-serif';

  function mix(a, b, t) {
    function p(c) { c = c.replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
    var x = p(a), y = p(b); return 'rgb(' + x.map(function (v, i) { return Math.round(v + (y[i] - v) * t); }).join(',') + ')';
  }
  function rgba(h, a) { h = h.replace('#', ''); return 'rgba(' + parseInt(h.substr(0, 2), 16) + ',' + parseInt(h.substr(2, 2), 16) + ',' + parseInt(h.substr(4, 2), 16) + ',' + a + ')'; }
  function rnd(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function grad(g, x0, y0, x1, y1, st) { var q = g.createLinearGradient(x0, y0, x1, y1); st.forEach(function (s) { q.addColorStop(s[0], s[1]); }); return q; }

  /* ---------- backgrounds ---------- */
  var B = {
    baghdad: function (g, w, h) {
      var R = rnd(7), hz = h * .7, i, x, y;
      g.fillStyle = grad(g, 0, 0, 0, hz, [[0, '#070b22'], [.55, '#142158'], [1, '#4a3a78']]); g.fillRect(0, 0, w, hz);
      for (i = 0; i < 130; i++) { g.fillStyle = 'rgba(255,255,255,' + (.15 + R() * .6) + ')'; g.fillRect(R() * w, R() * hz * .75, 1.4, 1.4); }
      g.fillStyle = 'rgba(255,236,196,.16)'; g.beginPath(); g.arc(w * .17, h * .19, h * .1, 0, TAU); g.fill();
      g.fillStyle = '#ffeec9'; g.beginPath(); g.arc(w * .17, h * .19, h * .055, 0, TAU); g.fill();
      function city(base, col, lit, seed, sc) {
        var q = rnd(seed); x = -10;
        while (x < w) {
          var bw = (18 + q() * 42) * sc, bh = (24 + q() * 95) * sc; g.fillStyle = col; g.fillRect(x, base - bh, bw, bh + 2);
          if (q() > .82) { g.beginPath(); g.arc(x + bw / 2, base - bh, bw * .42, Math.PI, 0); g.fill(); g.fillRect(x + bw / 2 - 1, base - bh - bw * .62, 2, bw * .3); }
          for (var a = x + 5; a < x + bw - 5; a += 8) for (var b = base - bh + 7; b < base - 6; b += 11) if (q() > lit) { g.fillStyle = 'rgba(255,205,120,' + (.25 + q() * .5) + ')'; g.fillRect(a, b, 3, 4); }
          x += bw + q() * 7;
        }
      }
      city(hz, '#1a2050', .9, 11, 1.05); city(hz, '#0c1136', .8, 23, .72);
      /* palms on the bank */
      [.06, .31, .72, .9, .95].forEach(function (p, k) { palm(g, w * p, hz + 3, h * (.17 + (k % 3) * .035), '#060922'); });
      g.fillStyle = grad(g, 0, hz, 0, h, [[0, '#2d2a63'], [.4, '#111a4a'], [1, '#080c24']]); g.fillRect(0, hz, w, h - hz);
      for (i = 0; i < 90; i++) { x = R() * w; y = hz + 4 + R() * R() * (h - hz); g.fillStyle = 'rgba(255,205,130,' + (.05 + R() * .22) + ')'; g.fillRect(x, y, 8 + R() * 46, 1.3); }
    },
    babil: function (g, w, h) {
      g.fillStyle = '#0c2a6b'; g.fillRect(0, 0, w, h);
      var R = rnd(3), bw = 58, bh = 24, r = 0, y, x;
      for (y = 0; y < h; y += bh, r++) for (x = -(r % 2) * bw / 2; x < w; x += bw) { g.fillStyle = mix('#0b2560', '#1c56b4', R() * .75); g.fillRect(x + 1, y + 1, bw - 2, bh - 2); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(x + 1, y + 1, bw - 2, 3); }
      [h * .045, h * .955].forEach(function (cy) {
        g.fillStyle = '#c98f2d'; g.fillRect(0, cy - 25, w, 50); g.fillStyle = '#0d2c70'; g.fillRect(0, cy - 21, w, 42);
        for (var cx = 30; cx < w + 30; cx += 60) { for (var k = 0; k < 12; k++) { g.save(); g.translate(cx, cy); g.rotate(k * TAU / 12); g.fillStyle = '#f3ead2'; g.beginPath(); g.ellipse(0, -11, 2.7, 6.5, 0, 0, TAU); g.fill(); g.restore(); } g.fillStyle = '#e3a83c'; g.beginPath(); g.arc(cx, cy, 4.4, 0, TAU); g.fill(); }
      });
    },
    desert: function (g, w, h) {
      g.fillStyle = grad(g, 0, 0, 0, h * .7, [[0, '#23153f'], [.45, '#8a3553'], [.8, '#ee7f3e'], [1, '#ffc264']]); g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,240,190,.28)'; g.beginPath(); g.arc(w * .74, h * .55, h * .15, 0, TAU); g.fill(); g.fillStyle = '#ffeab0'; g.beginPath(); g.arc(w * .74, h * .55, h * .095, 0, TAU); g.fill();
      [['#a34a3a', .6, .05, 1.1], ['#6f2c37', .69, .06, 2.4], ['#43192f', .79, .055, .4], ['#220d20', .9, .04, 3.3]].forEach(function (d) {
        g.fillStyle = d[0]; g.beginPath(); g.moveTo(0, h); for (var x = 0; x <= w; x += 8) g.lineTo(x, h * (d[1] + d[2] * Math.sin(x / w * 5 + d[3]) + d[2] * .4 * Math.sin(x / w * 13 + d[3] * 2))); g.lineTo(w, h); g.fill();
      });
      palm(g, w * .1, h * .82, h * .27, '#1a0a1a'); palm(g, w * .145, h * .83, h * .2, '#1a0a1a');
    },
    ahwar: function (g, w, h) {
      var hz = h * .5, R = rnd(9), i;
      g.fillStyle = grad(g, 0, 0, 0, hz, [[0, '#0f3550'], [.6, '#4d8f98'], [1, '#f6d9a0']]); g.fillRect(0, 0, w, hz + 1);
      g.fillStyle = grad(g, 0, hz, 0, h, [[0, '#d9c795'], [.25, '#4c8a90'], [1, '#0a2b3c']]); g.fillRect(0, hz, w, h - hz);
      g.fillStyle = '#fff1c4'; g.beginPath(); g.arc(w * .3, hz, h * .07, Math.PI, 0); g.fill();
      for (i = 0; i < 26; i++) { g.fillStyle = 'rgba(255,241,196,' + (.4 - i * .013) + ')'; var lw = h * .13 * (1 - i / 34) * (.6 + R() * .7); g.fillRect(w * .3 - lw / 2, hz + 3 + i * 6, lw, 2); }
      /* mashoof boat */
      g.fillStyle = '#0b1c26'; var bx = w * .56, by = hz + h * .06, u = h * .2; g.beginPath(); g.moveTo(bx - u, by - u * .2); g.quadraticCurveTo(bx - u * .7, by + u * .08, bx, by + u * .09); g.quadraticCurveTo(bx + u * .7, by + u * .08, bx + u, by - u * .2); g.quadraticCurveTo(bx + u * .6, by - u * .02, bx, by - u * .02); g.quadraticCurveTo(bx - u * .6, by - u * .02, bx - u, by - u * .2); g.fill();
      g.fillRect(bx + u * .25, by - u * .42, u * .09, u * .42); g.beginPath(); g.arc(bx + u * .295, by - u * .48, u * .065, 0, TAU); g.fill(); g.lineWidth = 2; g.strokeStyle = '#0b1c26'; g.beginPath(); g.moveTo(bx + u * .52, by - u * .75); g.lineTo(bx + u * .2, by + u * .3); g.stroke();
      for (i = 0; i < 150; i++) { var x = R() < .5 ? R() * R() * w * .3 : w - R() * R() * w * .34, t = h * (.16 + R() * .34), y = h * 1.02; g.strokeStyle = R() > .5 ? '#0c2a26' : '#143d33'; g.lineWidth = 2 + R() * 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4, y - t * .6, x + (R() - .5) * 46, y - t); g.stroke(); }
    },
    star: function (g, w, h) {
      g.fillStyle = grad(g, 0, 0, w, h, [[0, '#0a2322'], [1, '#0a1220']]); g.fillRect(0, 0, w, h);
      var s = 92; g.lineWidth = 1.4; g.strokeStyle = 'rgba(214,176,98,.34)';
      for (var y = 0; y <= h + s; y += s) for (var x = 0; x <= w + s; x += s) {
        [0, Math.PI / 4].forEach(function (a) { g.save(); g.translate(x, y); g.rotate(a); g.strokeRect(-s * .27, -s * .27, s * .54, s * .54); g.restore(); });
        g.save(); g.translate(x + s / 2, y + s / 2); g.rotate(Math.PI / 4); g.strokeRect(-s * .13, -s * .13, s * .26, s * .26); g.restore();
        g.beginPath(); g.moveTo(x + s * .38, y); g.lineTo(x + s * .62, y); g.moveTo(x, y + s * .38); g.lineTo(x, y + s * .62); g.stroke();
      }
    },
    carbon: function (g, w, h) {
      g.fillStyle = '#0c0e12'; g.fillRect(0, 0, w, h);
      for (var y = 0, r = 0; y < h; y += 7, r++) for (var x = (r % 4) * 7 - 28; x < w; x += 28) { g.fillStyle = grad(g, x, 0, x + 14, 0, [[0, '#191d24'], [1, '#262c36']]); g.fillRect(x, y, 14, 7); }
    }
  };
  function palm(g, x, y, s, c) {
    g.strokeStyle = c; g.fillStyle = c; g.lineWidth = Math.max(2, s * .055); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + s * .06, y - s * .5, x, y - s * .8); g.stroke();
    for (var i = 0; i < 9; i++) { var a = Math.PI * (1.02 + i * .12), l = s * .42, ex = x + Math.cos(a) * l * (i % 8 ? 1 : .9), ey = y - s * .8 + Math.sin(a) * l * .55 + s * .14; g.beginPath(); g.moveTo(x, y - s * .8); g.quadraticCurveTo((x + ex) / 2, y - s * 1.12 + Math.abs(i - 4) * s * .03, ex, ey); g.quadraticCurveTo((x + ex) / 2 + s * .01, y - s * .98 + Math.abs(i - 4) * s * .03, x, y - s * .77); g.fill(); }
  }
  function back(cv, id, img) {
    var w = cv.width, h = cv.height, g = cv.getContext('2d');
    if (id === 'photo' && img && img.width) { var s = Math.max(w / img.width, h / img.height); g.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s); }
    else (B[id] || B.baghdad)(g, w, h);
    if (cv.getAttribute('data-raw')) return;
    g.fillStyle = grad(g, 0, 0, 0, h, [[0, 'rgba(4,7,20,.42)'], [.45, 'rgba(4,7,20,.3)'], [1, 'rgba(4,7,20,.78)']]); g.fillRect(0, 0, w, h);
  }

  /* ---------- cars (side view, facing left, 400 x 130 box) ---------- */
  var CAR = {
    sedan: ['M12 97C7 86 10 77 25 71C50 63 82 58 104 55C130 38 158 25 200 24C250 23 288 36 322 55C346 57 370 60 383 66C392 72 393 86 389 97Z', 'M124 54C146 40 168 32 196 31L196 54ZM204 31C246 31 274 39 304 54L204 54Z', 82, 317, 29],
    suv: ['M12 97C8 80 11 70 27 65C54 59 82 56 100 52C120 32 140 19 174 17L308 19C338 21 360 36 375 54C389 62 393 80 389 97Z', 'M117 51C133 36 150 27 176 25L202 25L202 51ZM210 25L274 26L274 51L210 51ZM282 26L306 27C328 29 343 39 355 51L282 51Z', 83, 315, 33],
    pickup: ['M14 99C10 82 14 68 30 63L92 54C108 34 124 19 150 17L222 17C234 19 240 36 244 54L384 54L388 99Z', 'M108 54C122 38 134 27 152 26L178 26L178 54ZM186 26L218 26C226 28 230 40 232 54L186 54Z', 90, 320, 29],
    hatch: ['M20 99C17 86 21 73 38 69L92 59C112 39 138 24 174 22L282 23C330 27 350 48 358 66L374 74C378 84 378 92 376 99Z', 'M110 59C130 43 150 33 176 31L200 31L200 59ZM208 31L278 32C306 35 324 46 334 59L208 59Z', 94, 308, 25],
    van: ['M14 99C10 78 18 62 40 54C62 28 86 10 124 9L370 9C383 11 388 22 388 40L388 99Z', 'M62 52C80 32 96 20 124 19L146 19L146 52ZM154 19L240 19L240 52L154 52ZM248 19L368 19C374 21 377 28 377 52L248 52Z', 84, 318, 26]
  };
  var ZONE = { engine: [58, 76], cool: [28, 84], gear: [148, 90], exhaust: [352, 104], fuel: [288, 82], battery: [78, 62], wheel: [0, 0] };
  function car(g, body, col, x, y, w, o) {
    o = o || {}; var c = CAR[body] || CAR.sedan, s = w / 400, p = new Path2D(c[0]), dark = col === '#20262f';
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(201, 126, 190, 7, 0, 0, TAU); g.fill();
    if (o.xray) {
      g.fillStyle = rgba(o.xray, .1); g.fill(p); g.strokeStyle = o.xray; g.lineWidth = 2; g.stroke(p); g.strokeStyle = rgba(o.xray, .5); g.lineWidth = 1.3; g.stroke(new Path2D(c[1]));
      /* skeleton: engine block, shaft, exhaust, tank */
      g.strokeRect(42, 72, 34, 20); g.beginPath(); for (var q = 0; q < 4; q++) { g.moveTo(47 + q * 8, 72); g.lineTo(47 + q * 8, 64); } g.moveTo(76, 88); g.lineTo(126, 88); g.moveTo(166, 88); g.lineTo(c[3] - 4, 92); g.moveTo(60, 98); g.lineTo(330, 106); g.lineTo(378, 104); g.stroke(); g.strokeRect(126, 80, 40, 15); g.strokeRect(262, 72, 48, 16);
    } else {
      g.fillStyle = grad(g, 0, 10, 0, 102, [[0, mix(col, '#ffffff', dark ? .3 : .45)], [.5, col], [.62, mix(col, '#000000', .16)], [1, mix(col, '#000000', .55)]]); g.fill(p);
      g.save(); g.clip(p); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(0, 66, 400, 2.2); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 93, 400, 10); g.fillStyle = '#fff4cf'; g.beginPath(); g.ellipse(27, 77, 13, 5, -.25, 0, TAU); g.fill(); g.fillStyle = '#e22b35'; g.beginPath(); g.ellipse(384, 75, 9, 6, .15, 0, TAU); g.fill(); g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(112, 62); g.lineTo(116, 94); g.moveTo(202, 60); g.lineTo(202, 94); g.stroke(); g.restore();
      g.fillStyle = grad(g, 0, 15, 0, 62, [[0, '#33465e'], [1, '#0d1520']]); g.fill(new Path2D(c[1]));
      g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(180, 70, 14, 3); g.fillRect(262, 70, 14, 3);
    }
    [c[2], c[3]].forEach(function (wx) {
      var r = c[4], wy = 126 - r;
      if (o.xray) { g.strokeStyle = o.xray; g.lineWidth = 2; [r, r * .62, r * .2].forEach(function (q) { g.beginPath(); g.arc(wx, wy, q, 0, TAU); g.stroke(); }); return; }
      g.fillStyle = '#05070b'; g.beginPath(); g.arc(wx, wy, r + 4, Math.PI, 0); g.fill(); g.fillStyle = '#12151b'; g.beginPath(); g.arc(wx, wy, r, 0, TAU); g.fill();
      g.fillStyle = '#aeb7c4'; g.beginPath(); g.arc(wx, wy, r * .64, 0, TAU); g.fill(); g.strokeStyle = '#2a303b'; g.lineWidth = r * .15; for (var k = 0; k < 5; k++) { var a = (o.spin || 0) + k * TAU / 5; g.beginPath(); g.moveTo(wx, wy); g.lineTo(wx + Math.cos(a) * r * .6, wy + Math.sin(a) * r * .6); g.stroke(); } g.fillStyle = '#d6dce5'; g.beginPath(); g.arc(wx, wy, r * .15, 0, TAU); g.fill();
    });
    (o.marks || []).forEach(function (m) {
      var z = m.zone === 'wheel' ? [c[2], 126 - c[4]] : ZONE[m.zone], pl = o.pulse || 0; if (!z) return;
      g.fillStyle = rgba(m.col, .25 * (1 - pl)); g.beginPath(); g.arc(z[0], z[1], 9 + pl * 17, 0, TAU); g.fill(); g.fillStyle = m.col; g.beginPath(); g.arc(z[0], z[1], 7, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
    });
    g.restore();
  }
  function rear(g, body, col, cx, by, w) {
    var tall = { sedan: .62, hatch: .7, suv: .84, pickup: .82, van: 1 }[body] || .62, h = w * tall, x = cx - w / 2, y = by - h, sh = h * .46;
    g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.ellipse(cx, by, w * .6, w * .07, 0, 0, TAU); g.fill();
    g.fillStyle = '#0b0d12'; g.fillRect(x + w * .05, by - w * .16, w * .17, w * .17); g.fillRect(x + w * .78, by - w * .16, w * .17, w * .17);
    g.fillStyle = grad(g, 0, y, 0, by, [[0, mix(col, '#ffffff', .4)], [.5, col], [1, mix(col, '#000000', .5)]]);
    g.beginPath(); g.moveTo(x + w * .2, y); g.quadraticCurveTo(cx, y - h * .06, x + w * .8, y); g.lineTo(x + w * .95, y + sh); g.quadraticCurveTo(x + w * 1.01, by - h * .3, x + w * .97, by - w * .08); g.lineTo(x + w * .03, by - w * .08); g.quadraticCurveTo(x - w * .01, by - h * .3, x + w * .05, y + sh); g.closePath(); g.fill();
    g.fillStyle = grad(g, 0, y, 0, y + sh, [[0, '#3c506a'], [1, '#0c131d']]); g.beginPath(); g.moveTo(x + w * .24, y + h * .07); g.lineTo(x + w * .76, y + h * .07); g.lineTo(x + w * .86, y + sh * .93); g.lineTo(x + w * .14, y + sh * .93); g.fill();
    g.shadowColor = '#ff2a35'; g.shadowBlur = w * .09; g.fillStyle = '#ff3b45'; g.fillRect(x + w * .06, y + sh + h * .07, w * .2, h * .08); g.fillRect(x + w * .74, y + sh + h * .07, w * .2, h * .08); g.shadowBlur = 0;
    g.fillStyle = '#eef1f5'; g.fillRect(cx - w * .13, y + sh + h * .1, w * .26, h * .1);
  }

  /* ---------- gauges ----------
     v: {kmh, max, limit, over, rpm, temp, brg, dist, t}  c: accent colour, car: {body, paint, img} */
  function txt(g, s, x, y, size, col, wt, al) { g.font = (wt || 700) + ' ' + size + 'px ' + FONT; g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); }
  function drawCar(g, k, cx, by, w, spin) {
    if (k.img && k.img.width) { var h = Math.min(w * k.img.height / k.img.width, w * .42), iw = h * k.img.width / k.img.height; g.drawImage(k.img, cx - iw / 2, by - h, iw, h); }
    else car(g, k.body, k.paint, cx - w / 2, by - w * .33, w, { spin: spin });
  }
  var G = {
    arc: function (g, w, h, v, c, k) {
      var r = Math.min(h * .43, w * .27), cx = w / 2, cy = h * .47, a0 = Math.PI * .8, a1 = Math.PI * 2.2, f = Math.min(1, v.kmh / v.max), a = a0 + (a1 - a0) * f, i;
      g.fillStyle = 'rgba(5,9,24,.6)'; g.beginPath(); g.arc(cx, cy, r * 1.1, 0, TAU); g.fill();
      g.lineCap = 'round'; g.lineWidth = r * .1; g.strokeStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke();
      if (f > .004) { g.shadowColor = c; g.shadowBlur = r * .16; g.strokeStyle = c; g.beginPath(); g.arc(cx, cy, r, a0, a); g.stroke(); g.shadowBlur = 0; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = r * .022; g.beginPath(); g.arc(cx, cy, r, a0, a); g.stroke(); }
      for (i = 0; i <= v.max; i += 20) { var t = a0 + (a1 - a0) * i / v.max; txt(g, i, cx + Math.cos(t) * r * .82, cy + Math.sin(t) * r * .82, r * .085, i <= v.kmh ? '#fff' : 'rgba(255,255,255,.5)', 600); }
      if (v.limit) { var l = a0 + (a1 - a0) * Math.min(1, v.limit / v.max); g.strokeStyle = '#ff4d4f'; g.lineWidth = r * .035; g.beginPath(); g.moveTo(cx + Math.cos(l) * r * .93, cy + Math.sin(l) * r * .93); g.lineTo(cx + Math.cos(l) * r * 1.08, cy + Math.sin(l) * r * 1.08); g.stroke(); }
      txt(g, Math.round(v.kmh), cx, cy - r * .1, r * .72, v.over ? '#ff5a5c' : '#fff'); txt(g, 'كم/س', cx, cy + r * .33, r * .13, 'rgba(255,255,255,.7)', 400);
      drawCar(g, k, cx, cy + r * 1.02, r * .95, v.dist);
      side(g, w, h, v, c, r, cx);
    },
    classic: function (g, w, h, v, c, k) {
      var r = Math.min(h * .4, w * .225), cy = h * .46, has = v.rpm !== null && v.rpm !== undefined;
      dial(g, w * .5 - r * 1.12, cy, r, v.kmh, v.max, 20, c, 'كم/س', Math.round(v.kmh), v.limit);
      if (has) dial(g, w * .5 + r * 1.12, cy, r, v.rpm / 1000, 8, 1, c, '×1000 دورة', (v.rpm / 1000).toFixed(1), 6.5);
      else compass(g, w * .5 + r * 1.12, cy, r, v.brg, c);
      drawCar(g, k, w / 2, h * .92, r * .82, v.dist);
    },
    road: function (g, w, h, v, c, k) {
      var hz = h * .4, cx = w / 2, bw = w * .62, tw = w * .05, i, n = 9, o = (v.dist / 14) % 1;
      g.fillStyle = grad(g, 0, hz, 0, h, [[0, 'rgba(6,8,20,.2)'], [.2, 'rgba(12,14,28,.9)'], [1, '#0b0d18']]); g.beginPath(); g.moveTo(cx - tw, hz); g.lineTo(cx + tw, hz); g.lineTo(cx + bw, h); g.lineTo(cx - bw, h); g.fill();
      [-1, 1].forEach(function (s) { g.shadowColor = c; g.shadowBlur = 16; g.fillStyle = c; g.beginPath(); g.moveTo(cx + s * tw, hz); g.lineTo(cx + s * (tw + 1.5), hz); g.lineTo(cx + s * (bw + 9), h); g.lineTo(cx + s * (bw - 5), h); g.fill(); g.shadowBlur = 0; });
      for (i = 0; i < n; i++) { var z = 1 / (1 + (i + 1 - o) * .75), z2 = 1 / (1 + (i + 1 - o + .42) * .75); if (i + 1 - o < 0) continue; [-.34, .34].forEach(function (s) { function X(q) { return cx + s * 2 * (tw + (bw - tw) * q) * .5 * 1; } function Y(q) { return hz + (h - hz) * q; } var q1 = z * 1.35 - .1, q2 = z2 * 1.35 - .1; if (q2 < 0) return; g.fillStyle = 'rgba(255,255,255,' + Math.min(.85, q1) + ')'; g.beginPath(); g.moveTo(X(q2) - 7 * q2, Y(q2)); g.lineTo(X(q2) + 7 * q2, Y(q2)); g.lineTo(X(q1) + 7 * q1, Y(q1)); g.lineTo(X(q1) - 7 * q1, Y(q1)); g.fill(); }); }
      rear(g, k.body, k.paint, cx, h * .93, Math.min(w * .22, h * .34));
      g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 14; txt(g, Math.round(v.kmh), cx, h * .2, Math.min(h * .32, w * .3), v.over ? '#ff5a5c' : '#fff'); g.shadowBlur = 0; txt(g, 'كم/س', cx, h * .385, h * .05, c, 600);
      side(g, w, h * .72, v, c, h * .36, cx);
    },
    zig: function (g, w, h, v, c) {
      /* A ziggurat that lights up terrace by terrace */
      var n = Math.round(v.max / 10), f = v.kmh / 10, cx = w / 2, bh = h * .86 / n, sz = Math.min(h, w * .62), i;
      for (i = 0; i < n; i++) {
        var ww = w * .9 * (1 - i * .6 / n), y = h * .95 - i * bh, on = Math.max(0, Math.min(1, f - i)), gap = Math.min(w * .17, h * .36) * (1 - i * .25 / n);
        [-1, 1].forEach(function (s) {
          var x0 = cx + s * gap, x1 = cx + s * ww / 2, a = Math.min(x0, x1), b = Math.abs(x1 - x0); if (s * (x1 - x0) <= 6) return;
          g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(a, y - bh * .74, b, bh * .74);
          if (on > 0) { var hot = v.limit && i * 10 >= v.limit; g.globalAlpha = .25 + .75 * on; g.fillStyle = grad(g, x1, 0, x0, 0, [[0, hot ? '#ff4d4f' : c], [1, rgba(hot ? '#ff4d4f' : c, .3)]]); g.fillRect(a, y - bh * .74, b, bh * .74); g.globalAlpha = 1; }
        });
        if (i % 2 === 0) txt(g, i * 10, cx - ww / 2 - 18, y - bh * .36, Math.max(11, h * .034), 'rgba(255,255,255,.6)', 600);
      }
      txt(g, Math.round(v.kmh), cx, h * .45, sz * .3, v.over ? '#ff5a5c' : '#fff'); txt(g, 'كم/س', cx, h * .64, sz * .055, c, 600);
      if (v.brg !== null) txt(g, dir(v.brg), cx, h * .75, sz * .05, 'rgba(255,255,255,.75)', 600);
    },
    digit: function (g, w, h, v, c, k) {
      var n = 48, f = v.kmh / v.max * n, i, x0 = w * .07, bw = w * .86 / n, sz = Math.min(h, w * .58);
      for (i = 0; i < n; i++) { var bh = h * (.1 + .2 * Math.pow(i / n, 1.6)), hot = v.limit && i / n * v.max >= v.limit; g.fillStyle = i < f ? (hot ? '#ff4d4f' : c) : 'rgba(255,255,255,.1)'; g.fillRect(x0 + i * bw, h * .34 - bh, bw * .62, bh); }
      for (i = 0; i <= v.max; i += 40) txt(g, i, x0 + w * .86 * i / v.max, h * .385, sz * .04, 'rgba(255,255,255,.65)', 600);
      txt(g, Math.round(v.kmh), w * .27, h * .66, sz * .42, v.over ? '#ff5a5c' : '#fff'); txt(g, 'كم/س', w * .27, h * .66 + sz * .25, sz * .05, c, 600);
      drawCar(g, k, w * .71, h * .84, Math.min(w * .43, h * .85), v.dist);
    }
  };
  function dir(b) { return ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب'][Math.round(b / 45) % 8]; }
  function side(g, w, h, v, c, r, cx) {
    var L = cx - r * 1.62, R = cx + r * 1.62, y = h * .47; if (cx - r * 1.62 < r * .42) return;
    if (v.temp !== null && v.temp !== undefined) { txt(g, v.temp + '°', L, y - r * .1, r * .28, v.temp >= 105 ? '#ff5a5c' : '#fff'); txt(g, 'حرارة المحرك', L, y + r * .13, r * .11, 'rgba(255,255,255,.7)', 400); }
    else if (v.brg !== null) { txt(g, dir(v.brg), L, y - r * .1, r * .19, '#fff'); txt(g, 'الاتجاه', L, y + r * .1, r * .11, 'rgba(255,255,255,.7)', 400); }
    if (v.limit) { g.fillStyle = '#fff'; g.strokeStyle = '#e02b34'; g.lineWidth = r * .06; g.beginPath(); g.arc(R, y, r * .24, 0, TAU); g.fill(); g.stroke(); txt(g, v.limit, R, y + r * .01, r * .2, '#111'); }
  }
  function dial(g, cx, cy, r, val, max, step, c, unit, label, red) {
    var a0 = Math.PI * .78, a1 = Math.PI * 2.22, i;
    g.fillStyle = grad(g, 0, cy - r, 0, cy + r, [[0, '#1a2136'], [1, '#070a14']]); g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); g.lineWidth = r * .035; g.strokeStyle = grad(g, cx - r, cy - r, cx + r, cy + r, [[0, '#cfd7e4'], [.5, '#4b556a'], [1, '#aab4c6']]); g.stroke();
    if (red) { g.strokeStyle = 'rgba(255,77,79,.8)'; g.lineWidth = r * .045; g.beginPath(); g.arc(cx, cy, r * .9, a0 + (a1 - a0) * Math.min(1, red / max), a1); g.stroke(); }
    for (i = 0; i <= max + .001; i += step / 2) { var t = a0 + (a1 - a0) * i / max, big = Math.abs(i / step - Math.round(i / step)) < .01; g.strokeStyle = big ? '#fff' : 'rgba(255,255,255,.4)'; g.lineWidth = big ? r * .022 : r * .011; g.beginPath(); g.moveTo(cx + Math.cos(t) * r * .9, cy + Math.sin(t) * r * .9); g.lineTo(cx + Math.cos(t) * r * (big ? .8 : .85), cy + Math.sin(t) * r * (big ? .8 : .85)); g.stroke(); if (big) txt(g, i, cx + Math.cos(t) * r * .67, cy + Math.sin(t) * r * .67, r * .115, '#e9edf5', 600); }
    var a = a0 + (a1 - a0) * Math.min(1, val / max); g.shadowColor = c; g.shadowBlur = r * .1; g.fillStyle = c; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * .84, cy + Math.sin(a) * r * .84); g.lineTo(cx + Math.cos(a + 1.5) * r * .035, cy + Math.sin(a + 1.5) * r * .035); g.lineTo(cx - Math.cos(a) * r * .14, cy - Math.sin(a) * r * .14); g.lineTo(cx + Math.cos(a - 1.5) * r * .035, cy + Math.sin(a - 1.5) * r * .035); g.fill(); g.shadowBlur = 0;
    g.fillStyle = '#2b344a'; g.beginPath(); g.arc(cx, cy, r * .085, 0, TAU); g.fill(); txt(g, label, cx, cy + r * .42, r * .27, '#fff'); txt(g, unit, cx, cy + r * .65, r * .1, 'rgba(255,255,255,.65)', 400);
  }
  function compass(g, cx, cy, r, b, c) {
    g.fillStyle = grad(g, 0, cy - r, 0, cy + r, [[0, '#1a2136'], [1, '#070a14']]); g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); g.lineWidth = r * .035; g.strokeStyle = grad(g, cx - r, cy - r, cx + r, cy + r, [[0, '#cfd7e4'], [.5, '#4b556a'], [1, '#aab4c6']]); g.stroke();
    var h = (b || 0) * Math.PI / 180; for (var i = 0; i < 36; i++) { var a = i * TAU / 36 - Math.PI / 2 - h; g.strokeStyle = i % 9 ? 'rgba(255,255,255,.35)' : '#fff'; g.lineWidth = r * (i % 9 ? .011 : .022); g.beginPath(); g.moveTo(cx + Math.cos(a) * r * .9, cy + Math.sin(a) * r * .9); g.lineTo(cx + Math.cos(a) * r * .82, cy + Math.sin(a) * r * .82); g.stroke(); }
    ['ش', 'ق', 'ج', 'غ'].forEach(function (s, i) { var a = i * TAU / 4 - Math.PI / 2 - h; txt(g, s, cx + Math.cos(a) * r * .66, cy + Math.sin(a) * r * .66, r * .17, i ? '#e9edf5' : c); });
    g.fillStyle = c; g.beginPath(); g.moveTo(cx, cy - r * .36); g.lineTo(cx + r * .1, cy - r * .16); g.lineTo(cx - r * .1, cy - r * .16); g.fill(); txt(g, b === null ? '—' : dir(b), cx, cy + r * .06, r * .16, '#fff');
  }
  function gauge(g, w, h, style, v, c, k) { (G[style] || G.arc)(g, w, h, v, c, k); }
  return { COLORS: COLORS, STYLES: STYLES, BACKS: BACKS, back: back, car: car, gauge: gauge, dir: dir, rgba: rgba };
})();
