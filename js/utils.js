(function (KS) {
  'use strict';

  /* ---------- Konstanta & Konfigurasi Canvas ---------- */
  KS.W = 1280;
  KS.H = 720;
  KS.BAR = 84;
  KS.DUR = 41;
  KS.GY = 500;
  KS.DISP = '"Bricolage Grotesque","Trebuchet MS",system-ui,sans-serif';
  KS.BODY = '"DM Sans",system-ui,-apple-system,"Segoe UI",sans-serif';

  KS.$ = function (s) {
    return document.querySelector(s);
  };

  KS.cv = KS.$('#cv');
  KS.ctx = KS.cv.getContext('2d');
  KS.S = 1;

  /* ---------- Fungsi Matematika, Easing & Warna ---------- */
  function cl(x, a, b) {
    return x < a ? a : x > b ? b : x;
  }

  function sm(a, b, x) {
    x = cl((x - a) / (b - a), 0, 1);
    return x * x * (3 - 2 * x);
  }

  function lp(a, b, x) {
    return a + (b - a) * x;
  }

  function eo(x) {
    x = cl(x, 0, 1);
    return 1 - Math.pow(1 - x, 3);
  }

  function eio(x) {
    x = cl(x, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function eob(x) {
    x = cl(x, 0, 1);
    var c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }

  function rng(a) {
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function mc(a, b, x) {
    return [
      a[0] + (b[0] - a[0]) * x,
      a[1] + (b[1] - a[1]) * x,
      a[2] + (b[2] - a[2]) * x
    ];
  }

  function rgb(c, a) {
    return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (a == null ? 1 : a) + ')';
  }

  function sh(c, k) {
    return [c[0] * k, c[1] * k, c[2] * k];
  }

  function mkc(w, h) {
    var c = document.createElement('canvas');
    c.width = Math.ceil(w);
    c.height = Math.ceil(h);
    return c;
  }

  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function fmt(n) {
    return Math.round(n).toLocaleString('id-ID');
  }

  function txt(s, x, y, size, col, o) {
    var ctx = KS.ctx;
    o = o || {};
    ctx.save();
    ctx.font = (o.w || 800) + ' ' + size + 'px ' + (o.f === 'b' ? KS.BODY : KS.DISP);
    ctx.textAlign = o.al || 'left';
    ctx.textBaseline = o.bl || 'alphabetic';
    if ('letterSpacing' in ctx) ctx.letterSpacing = (o.ls || 0) + 'px';
    ctx.globalAlpha = cl(o.a == null ? 1 : o.a, 0, 1);
    if (o.glow) {
      ctx.shadowColor = o.glow;
      ctx.shadowBlur = (o.gb || 18) * KS.S;
    }
    ctx.fillStyle = col;
    ctx.fillText(s, x, y);
    ctx.restore();
  }

  /* ---------- Palet Warna Langit ---------- */
  var SK = {
    night:  { t: [7, 9, 34],    m: [20, 18, 66],   h: [64, 38, 104] },
    dawn:   { t: [16, 22, 64],  m: [78, 58, 134],  h: [246, 140, 94] },
    day:    { t: [46, 118, 206], m: [112, 178, 232], h: [255, 226, 176] },
    sunset: { t: [54, 40, 122], m: [216, 94, 110], h: [255, 172, 72] },
    gold:   { t: [64, 44, 132], m: [255, 128, 92], h: [255, 202, 112] }
  };

  function skyMix(a, b, x) {
    return {
      t: mc(a.t, b.t, x),
      m: mc(a.m, b.m, x),
      h: mc(a.h, b.h, x)
    };
  }

  /* ---------- Sprite Cahaya & Bokeh ---------- */
  function glowSprite(col) {
    var c = mkc(256, 256),
        x = c.getContext('2d'),
        g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, rgb(col, 1));
    g.addColorStop(0.22, rgb(col, 0.5));
    g.addColorStop(0.55, rgb(col, 0.12));
    g.addColorStop(1, rgb(col, 0));
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
    return c;
  }

  function bokehSprite(col) {
    var c = mkc(128, 128),
        x = c.getContext('2d'),
        g = x.createRadialGradient(64, 64, 0, 64, 64, 62);
    g.addColorStop(0, rgb(col, 0.35));
    g.addColorStop(0.8, rgb(col, 0.5));
    g.addColorStop(0.93, rgb(col, 0.95));
    g.addColorStop(1, rgb(col, 0));
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    return c;
  }

  var GL = {
    warm:  glowSprite([255, 176, 70]),
    hot:   glowSprite([255, 90, 60]),
    cool:  glowSprite([110, 170, 255]),
    white: glowSprite([255, 244, 225]),
    mint:  glowSprite([63, 208, 176]),
    pink:  glowSprite([255, 110, 160])
  };

  var BK = [
    bokehSprite([255, 190, 90]),
    bokehSprite([255, 120, 90]),
    bokehSprite([120, 180, 255])
  ];

  function glow(k, x, y, r, a) {
    if (a <= 0.003) return;
    var ctx = KS.ctx;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = cl(a, 0, 1);
    ctx.drawImage(GL[k], x - r, y - r, r * 2, r * 2);
    ctx.restore();
  }

  function glowE(k, x, y, rx, ry, a) {
    if (a <= 0.003) return;
    var ctx = KS.ctx;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = cl(a, 0, 1);
    ctx.drawImage(GL[k], x - rx, y - ry, rx * 2, ry * 2);
    ctx.restore();
  }

  /* ---------- Kamera Sinematik ---------- */
  var CAM = { z: 1, cx: 640, cy: 360 },
      SHK = { x: 0, y: 0 };

  function cam(z, cx, cy, t, shake) {
    var k = shake == null ? 1 : shake;
    CAM.z = z;
    CAM.cx = cx;
    CAM.cy = cy;
    SHK.x = (Math.sin(t * 1.7) * 0.8 + Math.sin(t * 4.3 + 1) * 0.5) * k;
    SHK.y = (Math.sin(t * 1.3 + 2) * 0.7 + Math.sin(t * 5.1) * 0.4) * k;
  }

  function setCam(f) {
    var z = 1 + (CAM.z - 1) * f,
        cx = KS.W / 2 + (CAM.cx - KS.W / 2) * f,
        cy = KS.H / 2 + (CAM.cy - KS.H / 2) * f;
    KS.ctx.setTransform(
      KS.S * z, 0, 0, KS.S * z,
      KS.S * (KS.W / 2 - cx * z + SHK.x),
      KS.S * (KS.H / 2 - cy * z + SHK.y)
    );
  }

  function scr() {
    KS.ctx.setTransform(KS.S, 0, 0, KS.S, 0, 0);
  }

  /* Ekspor ke namespace global KS */
  KS.cl = cl;
  KS.sm = sm;
  KS.lp = lp;
  KS.eo = eo;
  KS.eio = eio;
  KS.eob = eob;
  KS.rng = rng;
  KS.mc = mc;
  KS.rgb = rgb;
  KS.sh = sh;
  KS.mkc = mkc;
  KS.rr = rr;
  KS.fmt = fmt;
  KS.txt = txt;
  KS.SK = SK;
  KS.skyMix = skyMix;
  KS.GL = GL;
  KS.BK = BK;
  KS.glow = glow;
  KS.glowE = glowE;
  KS.CAM = CAM;
  KS.SHK = SHK;
  KS.cam = cam;
  KS.setCam = setCam;
  KS.scr = scr;
})(window.KS = window.KS || {});
