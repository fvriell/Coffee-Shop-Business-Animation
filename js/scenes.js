(function (KS) {
  'use strict';

  var cl = KS.cl, sm = KS.sm, lp = KS.lp, eo = KS.eo, eio = KS.eio, eob = KS.eob,
      rng = KS.rng, mkc = KS.mkc, rr = KS.rr, fmt = KS.fmt, txt = KS.txt,
      SK = KS.SK, skyMix = KS.skyMix, glow = KS.glow, glowE = KS.glowE,
      cam = KS.cam, setCam = KS.setCam, scr = KS.scr,
      worldBack = KS.worldBack, person = KS.person, handPos = KS.handPos,
      coin = KS.coin, flick = KS.flick, stall = KS.stall,
      bokeh = KS.bokeh, tag = KS.tag, tally = KS.tally;

  /* ---------- ADEGAN 0: Subuh + Gelas Pertama (0 - 11.5s) ---------- */
  var CUP0 = -8, CUP1 = -34;

  function S0(t) {
    var ctx = KS.ctx, W = KS.W, BAR = KS.BAR, GY = KS.GY;
    var d = sm(0, 6.5, t),
        sk = skyMix(SK.night, SK.dawn, d),
        z, cx, cy;
    if (t < 5.5) {
      var u = sm(0, 5.5, t);
      z = lp(1, 1.5, u);
      cx = 640;
      cy = lp(330, 392, u);
    } else {
      var u2 = sm(5.5, 7.6, t);
      z = lp(1.5, 2.75, u2) + Math.max(0, t - 7.6) * 0.025;
      cx = lp(640, 612, u2);
      cy = lp(392, 428, u2);
    }
    cam(z, cx, cy, t, t < 5.5 ? 0.6 : 1);
    var amb = lp(0.4, 0.9, d),
        lit = flick(t, 2.8);
    worldBack({
      sk: sk,
      amb: amb,
      stars: (1 - d) * 0.95,
      sun: { x: 930, y: lp(560, 430, d), r: 34, a: d * 0.9 },
      winA: lp(0.95, 0.18, d),
      t: t
    });

    setCam(1);
    glowE('warm', 640, GY + 24, 280, 66, lit * 0.4 * (1 - amb * 0.5));
    var pf = sm(6.3, 8.4, t),
        pouring = t >= 6.3 && t < 8.4,
        cupX = t < 9.45 ? CUP0 : lp(CUP0, CUP1, eio((t - 9.45) / 0.4)),
        showCup = t >= 5.9 && t < 10.1;
    var cups = [{ x: cupX, fill: 0.34 + 0.5 * pf, vis: showCup, steam: t > 8.5 ? lit * (1 - sm(10, 10.1, t)) : 0 }];
    var kt = null;
    if (t >= 5.8 && t < 9.3) {
      var ka = lp(-0.05, -0.38, sm(6.2, 6.5, t)) * (1 - sm(8.4, 8.9, t));
      kt = {
        a: ka,
        tipX: CUP0 + 2,
        tipY: lp(-170, -124, sm(5.9, 6.3, t)) - sm(8.4, 8.9, t) * 30,
        pour: pouring ? 1 : 0,
        level: 0.34 + 0.5 * pf
      };
    }
    stall({ lit: lit, neon: lit, amb: amb, t: t, cups: cups, kettle: kt, busy: false, bx: 40 });

    /* Pelanggan pertama */
    var ex = lp(440, 552, eio((t - 7.0) / 1.8)),
        leaving = t > 10.1,
        px = leaving ? 552 - (t - 10.1) * 85 : ex;
    if (t >= 7.0) {
      var mv = (t < 8.9) || leaving,
          armA = 0.15;
      if (t >= 8.8 && t < 9.5) armA = lp(0.15, 1.55, sm(8.8, 9.0, t)) * (1 - sm(9.2, 9.5, t)) + 0.15 * sm(9.2, 9.5, t);
      if (t >= 9.6 && t < 10.1) armA = lp(0.15, 1.45, sm(9.6, 9.9, t));
      if (leaving) armA = 1.0;
      var py = GY + 14, s = 1.2;
      person(ctx, px, py, s, {
        col: [255, 143, 177],
        pants: [50, 44, 110],
        skin: [198, 140, 100],
        hair: [26, 20, 26],
        ph: px * 0.13,
        mv: mv,
        armA: armA,
        k: lp(0.7, 1, lit),
        flip: leaving,
        cup: leaving,
        t: t,
        id: 1,
        bag: [120, 90, 200]
      });
      if (t >= 8.95 && t < 9.55) {
        var h = handPos(552, py, s, 1.45, false),
            tx = 640 + CUP1,
            ty = GY - 80,
            u3 = cl((t - 8.95) / 0.17, 0, 1),
            cxp = u3 < 1 ? lp(h[0], tx, u3) : tx,
            cyp = u3 < 1 ? lp(h[1], ty, u3) - Math.sin(u3 * 3.14) * 26 : ty;
        coin(ctx, cxp, cyp, 6, t * 30, 1 - sm(9.3, 9.55, t));
      }
    }

    /* Teks mengambang transaksi pertama */
    if (t >= 9.1 && t < 10.8) {
      var u4 = (t - 9.1) / 1.5;
      txt('+Rp 18.000', 640 + CUP1, GY - 96 - eo(u4) * 44, 18, '#3fd0b0', {
        al: 'center',
        a: Math.min(1, eob(u4 * 3)) * (1 - sm(0.6, 1, u4)),
        glow: 'rgba(63,208,176,.8)',
        gb: 16
      });
    }
    if (t >= 9.1) glow('warm', 640 + CUP1, GY - 80, 60, 0.6 * (1 - sm(9.1, 10.2, t)));

    scr();
    bokeh(t, lit * 0.9 + 0.1, 0.6);
    var ta = sm(0.9, 1.7, t) * (1 - sm(4.4, 5.2, t));
    if (ta > 0.01) {
      var sl = (1 - ta) * 18;
      ctx.save();
      ctx.globalAlpha = ta;
      ctx.fillStyle = '#ffb43a';
      ctx.fillRect(64, 462 - sl, 54, 3);
      ctx.restore();
      txt('06.00', 60, 548 - sl, 118, '#f6efe2', { a: ta });
      txt('sebelum matahari terbit', 66, 580 - sl, 18, '#d7d1ff', { w: 400, f: 'b', ls: 2, a: ta * 0.9 });
    }
    tag('Subuh', t, 0.9);
    tag('Gelas pertama', t, 5.7);
    if (t >= 9.4) {
      var ta2 = sm(9.4, 9.9, t);
      tally('GELAS TERJUAL', 1, W - 64, BAR + 30, ta2);
    }
  }

  /* ---------- ADEGAN 1: Kabar Menyebar (11.5 - 18.5s) ---------- */
  var CU = [];

  function buildCu() {
    CU = [];
    var r = rng(5),
        skins = [[242, 201, 160], [198, 140, 100], [141, 95, 64], [255, 224, 196]],
        hairs = [[30, 22, 30], [70, 40, 25], [20, 20, 24], [120, 80, 40]],
        cols = [[255, 106, 77], [63, 208, 176], [255, 180, 58], [154, 140, 255], [255, 143, 177], [126, 224, 255], [235, 235, 235]],
        pants = [[40, 36, 90], [30, 50, 80], [70, 50, 50], [50, 50, 60]],
        prev = 11.6;
    for (var i = 0; i < 64; i++) {
      var tA = 11.2 + i * 0.3,
          tS = Math.max(prev + 0.33, tA + 1.3);
      prev = tS;
      CU.push({
        tA: tA,
        tS: tS,
        y: KS.GY + 10 + (i % 3) * 13 + r() * 4,
        col: cols[i % 7],
        skin: skins[(r() * 4) | 0],
        hair: hairs[(r() * 4) | 0],
        pants: pants[(r() * 4) | 0],
        s: 1.12 + r() * 0.1,
        spd: 105 + r() * 45,
        bag: r() < 0.3 ? cols[(r() * 7) | 0] : null
      });
    }
  }

  function tallyAt(t) {
    return 1 + 85 * Math.pow(cl((t - 11.5) / 6.7, 0, 1), 1.2);
  }

  function S1(t) {
    var ctx = KS.ctx, W = KS.W, BAR = KS.BAR, GY = KS.GY;
    var u = cl((t - 11.5) / 7, 0, 1),
        sk = u < 0.4 ? skyMix(SK.dawn, SK.day, sm(0, 0.4, u)) : skyMix(SK.day, SK.sunset, sm(0.45, 1, u));
    var amb = lp(0.55, 1, sm(0, 0.3, u)) * (1 - 0.35 * sm(0.6, 1, u));
    cam(lp(1.42, 1.22, eio(u)), 590 + Math.sin(t * 0.3) * 10, 392, t, 1.1);
    var sx = lp(140, 1140, u),
        sy = GY - 60 - Math.sin(u * 3.14) * 320;
    worldBack({
      sk: sk,
      amb: amb,
      stars: 0,
      sun: { x: sx, y: sy, r: 30, a: 1 },
      winA: lp(0.15, 0.7, sm(0.7, 1, u)),
      t: t
    });

    setCam(1);
    var lit = 1;
    glowE('warm', 640, GY + 24, 280, 66, 0.3 * (1 - amb * 0.5));
    var qx = 500, list = [];
    for (var i = 0; i < CU.length; i++) {
      var p = CU[i];
      if (t < p.tA) continue;
      var k = 0, shuf = false;
      for (var j = 0; j < i; j++) {
        k += cl((CU[j].tS - t) / 0.45, 0, 1);
        if (CU[j].tS > t - 0.45 && CU[j].tS < t) shuf = true;
      }
      var tgt = qx - k * 58,
          xf = -120 + (t - p.tA) * p.spd,
          x = Math.min(xf, tgt),
          mv = xf < tgt - 0.5 || shuf,
          y = p.y,
          a = 1;
      if (t > p.tS) {
        var dt = t - p.tS;
        x = qx + dt * 100;
        y = p.y + Math.min(dt * 20, 26);
        mv = true;
        a = 1 - sm(2.4, 3.2, dt);
        if (a <= 0.01) continue;
      }
      if (x < -150) continue;
      list.push({ p: p, x: x, y: y, mv: mv, a: a, i: i });
    }
    list.sort(function (a, b) { return a.y - b.y; });

    var cups = [0, 1, 2].map(function (n) {
      return { x: -60 + n * 34, fill: 0.34 + 0.5 * ((t * 0.45 + n * 0.33) % 1) * 0.95, vis: true };
    });
    var ka = -0.22 + Math.sin(t * 4.4) * 0.1;
    stall({
      lit: lit,
      neon: lit,
      amb: amb,
      t: t,
      cups: cups,
      kettle: {
        a: ka,
        tipX: -26,
        tipY: -126 + Math.sin(t * 4.4) * 6,
        pour: 1,
        level: 0.34 + 0.5 * ((t * 0.45 + 0.33) % 1) * 0.95
      },
      busy: true,
      bx: 40
    });

    list.forEach(function (q) {
      var p = q.p;
      person(ctx, 640 + (q.x - 640), q.y, p.s, {
        col: p.col,
        pants: p.pants,
        skin: p.skin,
        hair: p.hair,
        bag: p.bag,
        ph: q.x * 0.13,
        mv: q.mv,
        a: q.a,
        k: lp(0.62, 1, amb),
        t: t,
        id: q.i,
        cup: q.p.tS < t,
        armA: q.p.tS < t ? 1.0 : null
      });
    });

    scr();
    bokeh(t, 0.5, 1.4);
    var hh = 6 + u * 12,
        hr = Math.floor(hh),
        mm = Math.floor((hh - hr) * 60);
    txt('HARI KETIGA', W - 64, BAR + 32, 12, '#f6efe2', { w: 600, f: 'b', ls: 2.4, al: 'right', a: 0.85 });
    txt((hr < 10 ? '0' : '') + hr + '.' + (mm < 10 ? '0' : '') + mm, W - 64, BAR + 84, 58, '#f6efe2', {
      al: 'right',
      glow: 'rgba(255,255,255,.35)'
    });
    tally('GELAS TERJUAL', tallyAt(t), W - 64, BAR + 104, sm(11.8, 12.4, t));
    tag('Kabar menyebar', t, 11.8);
  }

  /* ---------- ADEGAN 2: Malam, Kurir Online (18.5 - 21.8s) ---------- */
  function scooter(c, x, y, s, o) {
    var DISP = KS.DISP,
        d = o.flip ? -1 : 1;
    c.save();
    c.translate(x, y);
    c.scale(s * d, s);
    var wr = 17, rot = x * 0.12 * d;

    c.fillStyle = 'rgba(0,0,0,.35)';
    c.beginPath();
    c.ellipse(0, 0, 66, 6, 0, 0, 6.283);
    c.fill();

    [-42, 42].forEach(function (wx) {
      c.fillStyle = '#0b0a1c';
      c.beginPath();
      c.arc(wx, -wr, wr, 0, 6.283);
      c.fill();
      c.strokeStyle = '#6a62a8';
      c.lineWidth = 3;
      c.stroke();
      c.strokeStyle = '#8f86d6';
      c.lineWidth = 1.5;
      for (var k = 0; k < 3; k++) {
        var a = rot + k * 1.047;
        c.beginPath();
        c.moveTo(wx - Math.cos(a) * 10, -wr - Math.sin(a) * 10);
        c.lineTo(wx + Math.cos(a) * 10, -wr + Math.sin(a) * 10);
        c.stroke();
      }
    });

    c.fillStyle = '#3fd0b0';
    rr(c, -58, -48, 42, 24, 9);
    c.fill();
    c.fillStyle = '#1f8f86';
    c.fillRect(-20, -32, 46, 8);
    c.fillStyle = '#3fd0b0';
    c.beginPath();
    c.moveTo(22, -26);
    c.lineTo(46, -30);
    c.lineTo(42, -72);
    c.lineTo(32, -72);
    c.closePath();
    c.fill();
    c.strokeStyle = '#cfc9f2';
    c.lineWidth = 4;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(35, -72);
    c.lineTo(28, -88);
    c.stroke();
    c.fillStyle = '#fff4e0';
    c.beginPath();
    c.arc(46, -54, 5, 0, 6.283);
    c.fill();

    c.fillStyle = '#ffb43a';
    rr(c, -92, -92, 46, 46, 7);
    c.fill();
    c.fillStyle = '#ff6a4d';
    c.fillRect(-92, -74, 46, 6);
    c.fillStyle = '#fff4e0';
    c.font = '800 11px ' + DISP;
    c.textAlign = 'center';
    c.fillText('KOPI', -69, -56);

    c.fillStyle = '#2a2360';
    rr(c, -26, -106, 26, 52, 9);
    c.fill();
    c.fillStyle = '#ff6a4d';
    rr(c, -26, -106, 26, 52, 9);
    c.fill();
    c.strokeStyle = '#2a2360';
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(-14, -62);
    c.lineTo(4, -42);
    c.lineTo(14, -28);
    c.stroke();
    c.strokeStyle = '#ff6a4d';
    c.lineWidth = 8;
    c.beginPath();
    c.moveTo(-8, -98);
    c.lineTo(30, -84);
    c.stroke();
    c.fillStyle = '#f2c9a0';
    c.beginPath();
    c.arc(-12, -120, 12, 0, 6.283);
    c.fill();
    c.fillStyle = '#ffb43a';
    c.beginPath();
    c.arc(-12, -122, 13.5, Math.PI * 1.05, Math.PI * 2.0);
    c.fill();
    rr(c, -8, -124, 18, 5, 2);
    c.fill();
    c.restore();

    var hx = x + 52 * s * d,
        hy = y - 54 * s,
        tx = x - 60 * s * d,
        ty = y - 38 * s;
    glow('warm', hx, hy, 80 * s, 0.95);
    glowE('white', hx + d * 150 * s, hy + 14 * s, 190 * s, 34 * s, 0.42);
    glow('hot', tx, ty, 36 * s, 0.9);
    c.save();
    c.globalCompositeOperation = 'lighter';
    var tg = c.createLinearGradient(tx, 0, tx - d * 340 * s, 0);
    tg.addColorStop(0, 'rgba(255,90,60,.5)');
    tg.addColorStop(1, 'rgba(255,90,60,0)');
    c.fillStyle = tg;
    c.fillRect(Math.min(tx, tx - d * 340 * s), ty - 3, 340 * s, 6);
    c.restore();
  }

  var CARDS = [
    ['Pesanan baru #1042', 'Kopi Susu Aren ×2 · Rp 36.000'],
    ['Pesanan baru #1043', 'Americano ×1 · Rp 17.000'],
    ['Pesanan baru #1044', 'Kopi Susu Aren ×3 · Rp 54.000']
  ];

  function S2(t) {
    var ctx = KS.ctx, W = KS.W, BAR = KS.BAR, GY = KS.GY;
    var u = cl((t - 18.5) / 3.3, 0, 1);
    cam(1.22, lp(520, 780, eio(u)), 404, t, 1.4);
    worldBack({ sk: SK.night, amb: 0.2, stars: 0.7, sun: null, winA: 1, t: t });
    setCam(1);
    glowE('warm', 640, GY + 24, 300, 72, 0.55);
    glowE('warm', 640, GY + 60, 320, 26, 0.2);
    stall({ lit: 1, neon: 1, amb: 0.2, t: t, cups: [{ x: -30, fill: 0.84 }, { x: 4, fill: 0.7 }, { x: 38, fill: 0.84 }], busy: true, bx: 40 });

    var ax = lp(-260, 1700, cl((t - 18.6) / 3.0, 0, 1)),
        bx2 = lp(1640, -300, cl((t - 19.5) / 3.0, 0, 1));
    setCam(1);
    scooter(ctx, bx2, GY + 44, 0.78, { flip: true });
    scooter(ctx, ax, GY + 70, 1.18, {});

    scr();
    bokeh(t, 1.5, 2.2);
    CARDS.forEach(function (cd, i) {
      var t0 = 19.2 + i * 0.7,
          a = eob((t - t0) / 0.55) * (1 - sm(21.3 + i * 0.12, 21.7 + i * 0.12, t));
      if (a <= 0.01) return;
      var x = W - 64 - 300 + (1 - eo((t - t0) / 0.5)) * 340,
          y = BAR + 30 + i * 74;
      ctx.save();
      ctx.globalAlpha = cl(a, 0, 1);
      ctx.fillStyle = 'rgba(246,239,226,.96)';
      rr(ctx, x, y, 300, 62, 12);
      ctx.fill();
      ctx.fillStyle = '#3fd0b0';
      ctx.beginPath();
      ctx.arc(x + 26, y + 31, 9, 0, 6.283);
      ctx.fill();
      ctx.restore();
      txt(cd[0], x + 46, y + 27, 15, '#1b1840', { w: 700, f: 'b', a: a });
      txt(cd[1], x + 46, y + 47, 13, '#5a5390', { w: 400, f: 'b', a: a });
      glow('mint', x + 26, y + 31, 50, a * 0.3 * (1 - sm(0, 0.6, t - t0)));
    });
    tag('Pesanan online', t, 18.7);
  }

  /* ---------- ADEGAN 3: Jaringan Pesanan (21.8 - 25.5s) ---------- */
  var NET = (function () {
    var r = rng(41), a = [], cx = 770, cy = 360;
    for (var i = 0; i < 38; i++) {
      var an = r() * 6.283,
          rad = 80 + Math.sqrt(r()) * 270,
          x = cx + Math.cos(an) * rad * 1.3,
          y = cy + Math.sin(an) * rad * 0.74,
          mx = (cx + x) / 2,
          my = (cy + y) / 2,
          dx = x - cx,
          dy = y - cy,
          len = Math.sqrt(dx * dx + dy * dy),
          off = (r() - 0.5) * 0.5 * len;
      a.push({ x: x, y: y, qx: mx - dy / len * off, qy: my + dx / len * off, len: len, t0: 22.0 + i * 0.075 + r() * 0.1, ph: r() });
    }
    a.sort(function (p, q) { return p.len - q.len; });
    a.forEach(function (n, i) { n.t0 = 21.95 + i * 0.065; });
    return a;
  })();

  function bez(p, u) {
    var cx = 770, cy = 360, v = 1 - u;
    return [v * v * cx + 2 * v * u * p.qx + u * u * p.x, v * v * cy + 2 * v * u * p.qy + u * u * p.y];
  }

  function S3(t) {
    var ctx = KS.ctx, W = KS.W, H = KS.H, BAR = KS.BAR, S = KS.S;
    var g = ctx.createRadialGradient(770, 360, 40, 770, 360, 720);
    g.addColorStop(0, '#1b1850');
    g.addColorStop(1, '#07061a');
    scr();
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    var z = lp(1.22, 1, eio((t - 21.8) / 3.7));
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(z, z);
    ctx.translate(-770, -360);
    ctx.setTransform(S * z, 0, 0, S * z, S * (W / 2 - 770 * z), S * (H / 2 - 360 * z));

    ctx.fillStyle = 'rgba(143,134,214,.16)';
    for (var x = -200; x < W + 200; x += 44) {
      for (var y = -100; y < H + 100; y += 44) {
        ctx.fillRect(x, y, 2, 2);
      }
    }

    NET.forEach(function (n) {
      var pr = cl((t - n.t0) / 0.55, 0, 1);
      if (pr <= 0) return;
      ctx.save();
      ctx.strokeStyle = 'rgba(255,180,58,.28)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([n.len * 1.08 * eo(pr), 9999]);
      ctx.beginPath();
      ctx.moveTo(770, 360);
      ctx.quadraticCurveTo(n.qx, n.qy, n.x, n.y);
      ctx.stroke();
      ctx.restore();

      if (pr >= 1) {
        var u = (t * 0.55 + n.ph) % 1,
            q = bez(n, u);
        glow('warm', q[0], q[1], 14, 0.9);
        ctx.fillStyle = '#fff4e0';
        ctx.beginPath();
        ctx.arc(q[0], q[1], 2.4, 0, 6.283);
        ctx.fill();
      }
      var pa = eob((t - n.t0 - 0.5) / 0.4);
      if (pa > 0) {
        glow('mint', n.x, n.y, 26 * pa, 0.55);
        ctx.fillStyle = '#3fd0b0';
        ctx.beginPath();
        ctx.arc(n.x, n.y, 5 * pa, 0, 6.283);
        ctx.fill();
        var rp = (t - n.t0 - 0.5) / 1.2;
        if (rp > 0 && rp < 1) {
          ctx.strokeStyle = 'rgba(63,208,176,' + (0.6 * (1 - rp)) + ')';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(n.x, n.y, 5 + rp * 26, 0, 6.283);
          ctx.stroke();
        }
      }
    });

    var pul = 1 + 0.08 * Math.sin(t * 5);
    glow('warm', 770, 360, 120 * pul, 0.9);
    ctx.fillStyle = '#ffb43a';
    ctx.beginPath();
    ctx.arc(770, 360, 13, 0, 6.283);
    ctx.fill();
    ctx.strokeStyle = '#fff4e0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(770, 360, 19, 0, 6.283);
    ctx.stroke();
    ctx.restore();
    scr();

    var a = sm(22, 22.7, t),
        n = 240 * eo((t - 22.2) / 2.9);
    txt('PESANAN ONLINE', 84, BAR + 150, 13, '#f6efe2', { w: 600, f: 'b', ls: 2.6, a: a * 0.85 });
    txt(fmt(n), 80, BAR + 250, 128, '#3fd0b0', { a: a, glow: 'rgba(63,208,176,.5)', gb: 28 });
    txt('lebih jauh dari satu kelurahan', 86, BAR + 292, 19, '#d7d1ff', { w: 400, f: 'b', a: a * 0.9 });
    tag('Pesanan online', t, 21.9);
  }

  /* ---------- ADEGAN 4: Grafik Omzet 12 Bulan (25.5 - 32.5s) ---------- */
  var VALS = [4, 6, 9, 14, 20, 28, 37, 49, 63, 80, 102, 128],
      MON = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
      CX0 = 170, CX1 = 1110, CYB = 545, CYT = 275;

  function spl(f) {
    f = cl(f, 0, 11);
    var i = Math.min(10, Math.floor(f)),
        u = f - i,
        p0 = VALS[Math.max(0, i - 1)],
        p1 = VALS[i],
        p2 = VALS[i + 1],
        p3 = VALS[Math.min(11, i + 2)];
    return 0.5 * (
      (2 * p1) +
      (-p0 + p2) * u +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u +
      (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u
    );
  }

  function px(f) {
    return CX0 + f * (CX1 - CX0) / 11;
  }

  function py(v) {
    return CYB - v / 128 * (CYB - CYT);
  }

  function S4(t) {
    var ctx = KS.ctx, W = KS.W, H = KS.H, BAR = KS.BAR, S = KS.S;
    var p = eio((t - 26) / 4.6),
        f = p * 11,
        tx = px(f),
        ty = py(spl(f));
    scr();
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0c0a2a');
    g.addColorStop(1, '#1b1650');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    var z = lp(1, 1.08, eio((t - 25.5) / 7)),
        ox = -(tx - 640) * 0.08 * z;
    ctx.setTransform(S * z, 0, 0, S * z, S * (W / 2 - W / 2 * z + ox), S * (H / 2 - H / 2 * z - (ty - 360) * 0.05));
    ctx.fillStyle = 'rgba(255,180,58,.05)';
    ctx.fillRect(0, CYT - 60, W, 6);

    for (var j = 0; j <= 4; j++) {
      var y = CYB - j * (CYB - CYT) / 4;
      ctx.strokeStyle = 'rgba(143,134,214,.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(CX0 - 20, y);
      ctx.lineTo(CX1 + 20, y);
      ctx.stroke();
      txt(String(j * 32), CX0 - 30, y + 4, 12, '#a9a3d9', { w: 400, f: 'b', al: 'right', a: 0.8 });
    }
    for (var m = 0; m < 12; m++) {
      txt(MON[m], px(m), CYB + 26, 12, '#a9a3d9', { w: 400, f: 'b', al: 'center', a: 0.85 });
    }

    var N = Math.max(2, Math.floor(p * 160)),
        pts = [];
    for (var i = 0; i <= N; i++) {
      var ff = f * i / N;
      pts.push([px(ff), py(spl(ff))]);
    }
    if (p > 0) {
      var ag = ctx.createLinearGradient(0, CYT, 0, CYB);
      ag.addColorStop(0, 'rgba(255,180,58,.4)');
      ag.addColorStop(1, 'rgba(255,180,58,0)');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], CYB);
      pts.forEach(function (q) { ctx.lineTo(q[0], q[1]); });
      ctx.lineTo(tx, CYB);
      ctx.closePath();
      ctx.fill();

      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(255,180,58,.25)';
      ctx.lineWidth = 12;
      ctx.beginPath();
      pts.forEach(function (q, i) { i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); });
      ctx.stroke();
      ctx.strokeStyle = '#ffd27a';
      ctx.lineWidth = 4;
      ctx.stroke();

      for (var k = 0; k < 16; k++) {
        var fk = f - k * 0.07 - 0.02;
        if (fk < 0) break;
        var qx = px(fk) + Math.sin(t * 9 + k * 3) * 4,
            qy = py(spl(fk)) + Math.cos(t * 7 + k * 2) * 5;
        glow('warm', qx, qy, 10, 0.6 * (1 - k / 16));
      }
      glow('warm', tx, ty, 56, 0.9);
      ctx.fillStyle = '#fff4e0';
      ctx.beginPath();
      ctx.arc(tx, ty, 6, 0, 6.283);
      ctx.fill();
    }

    [[2, 'Mar'], [5, 'Jun'], [8, 'Sep'], [11, 'Des']].forEach(function (mk) {
      var i = mk[0],
          a = eob((f - i + 0.05) / 0.5);
      if (f < i - 0.02) return;
      var x = px(i),
          y = py(VALS[i]),
          up = i === 11 ? 70 : 56,
          aa = cl(a, 0, 1);
      ctx.strokeStyle = 'rgba(255,244,224,' + (0.5 * aa) + ')';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x, y - 8);
      ctx.lineTo(x, y - up * aa);
      ctx.stroke();
      ctx.fillStyle = '#ffb43a';
      ctx.beginPath();
      ctx.arc(x, y, 6 * aa, 0, 6.283);
      ctx.fill();
      txt('Rp ' + VALS[i] + ' jt', x, y - up - 6, i === 11 ? 24 : 17, i === 11 ? '#3fd0b0' : '#f6efe2', {
        al: 'center',
        a: aa,
        glow: i === 11 ? 'rgba(63,208,176,.6)' : null
      });
    });

    scr();
    var cur = spl(f);
    txt('OMZET BULANAN', 84, BAR + 78, 12, '#f6efe2', { w: 600, f: 'b', ls: 2.6, a: 0.85 });
    txt('Rp ' + Math.round(cur) + ' jt', 80, BAR + 132, 60, '#ffb43a', { glow: 'rgba(255,180,58,.5)', gb: 22 });
    var ba = sm(30.4, 31.2, t);
    if (ba > 0) {
      txt('32×', 80, BAR + 260, 112, '#3fd0b0', { a: ba, glow: 'rgba(63,208,176,.6)', gb: 28 });
      txt('lipat dalam 12 bulan', 86, BAR + 296, 19, '#d7d1ff', { w: 400, f: 'b', a: ba * 0.9 });
      var rp = (t - 30.4) / 1.2;
      if (rp > 0 && rp < 1) {
        ctx.strokeStyle = 'rgba(63,208,176,' + (0.5 * (1 - rp)) + ')';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(190, BAR + 222, 40 + rp * 120, 0, 6.283);
        ctx.stroke();
      }
    }
    tag('Dua belas bulan', t, 25.7);
  }

  /* ---------- ADEGAN 5: Hari Ini - 1.000 Gelas Sehari (32.5 - 41s) ---------- */
  function shop(cx, w, h, name) {
    var c = KS.ctx, GY = KS.GY, DISP = KS.DISP,
        x0 = cx - w / 2, top = GY - h;
    c.save();
    c.fillStyle = 'rgba(0,0,0,.25)';
    c.beginPath();
    c.ellipse(cx, GY + 6, w * 0.62, 10, 0, 0, 6.283);
    c.fill();

    var g = c.createLinearGradient(0, top, 0, GY);
    g.addColorStop(0, '#4a3382');
    g.addColorStop(1, '#33245e');
    c.fillStyle = g;
    c.fillRect(x0, top, w, h);
    c.fillStyle = '#2a1d4e';
    c.fillRect(x0 - 6, top - 8, w + 12, 10);

    for (var i = 0; i < 3; i++) {
      var wx = x0 + 22 + i * ((w - 70) / 3),
          wy = top + 26;
      c.fillStyle = '#ffcf7a';
      rr(c, wx, wy, 34, 44, 4);
      c.fill();
      glow('warm', wx + 17, wy + 22, 52, 0.35);
    }

    var ay = top + h * 0.52;
    for (var k = 0; k < Math.round(w / 34); k++) {
      var xx = x0 + k * (w / Math.round(w / 34)),
          ww = w / Math.round(w / 34);
      c.fillStyle = k % 2 ? '#fff4e0' : '#ff6a4d';
      c.fillRect(xx, ay, ww, 28);
      c.beginPath();
      c.arc(xx + ww / 2, ay + 28, ww / 2, 0, Math.PI);
      c.fill();
    }

    var wy2 = ay + 52,
        wh = GY - wy2 - 8;
    var wg = c.createLinearGradient(0, wy2, 0, GY);
    wg.addColorStop(0, '#ffcf86');
    wg.addColorStop(1, '#ff9a4a');
    c.fillStyle = wg;
    rr(c, x0 + 14, wy2, w * 0.58, wh, 6);
    c.fill();
    glowE('warm', x0 + 14 + w * 0.29, wy2 + wh / 2, w * 0.6, wh * 0.8, 0.5);

    c.fillStyle = 'rgba(60,30,60,.55)';
    for (var q = 0; q < 3; q++) {
      c.beginPath();
      c.arc(x0 + 34 + q * (w * 0.18), wy2 + wh - 26, 9, 0, 6.283);
      c.fill();
      rr(c, x0 + 28 + q * (w * 0.18), wy2 + wh - 18, 12, 18, 4);
      c.fill();
    }

    c.fillStyle = '#1d1646';
    rr(c, x0 + w * 0.68, wy2, w * 0.24, wh, 5);
    c.fill();
    c.fillStyle = 'rgba(255,196,90,.9)';
    c.fillRect(x0 + w * 0.68 + 6, wy2 + 8, w * 0.24 - 12, wh * 0.45);

    c.fillStyle = '#1b1840';
    rr(c, cx - w * 0.3, top + h * 0.38 - 6, w * 0.6, 32, 7);
    c.fill();
    c.strokeStyle = 'rgba(255,180,58,.9)';
    c.lineWidth = 2;
    c.stroke();
    c.fillStyle = '#ffb43a';
    c.font = '800 ' + Math.round(w * 0.075) + 'px ' + DISP;
    c.textAlign = 'center';
    c.fillText(name, cx, top + h * 0.38 + 17);
    c.restore();
  }

  var CONF = (function () {
    var r = rng(21), a = [];
    for (var i = 0; i < 70; i++) {
      a.push({ x: r() * KS.W, v: 90 + r() * 150, s: r() * 6, sw: r() * 40, t0: r() * 2.5, r: 5 + r() * 3 });
    }
    return a;
  })();

  var CROWD = (function () {
    var r = rng(61), a = [],
        cols = [[255, 106, 77], [63, 208, 176], [255, 180, 58], [154, 140, 255], [255, 143, 177], [126, 224, 255], [235, 235, 235]],
        sk = [[242, 201, 160], [198, 140, 100], [141, 95, 64], [255, 224, 196]];
    for (var i = 0; i < 30; i++) {
      var side = i % 2 ? 1 : -1;
      a.push({
        x: 640 + side * (150 + Math.floor(i / 2) * 36 + r() * 14),
        y: KS.GY + 12 + r() * 30,
        col: cols[(r() * 7) | 0],
        skin: sk[(r() * 4) | 0],
        s: 1.1 + r() * 0.12,
        flip: side > 0
      });
    }
    return a;
  })();

  function S5(t) {
    var ctx = KS.ctx, W = KS.W, H = KS.H, GY = KS.GY;
    var u = eio((t - 32.5) / 4.4),
        sk = skyMix(SK.sunset, SK.gold, 0.8),
        amb = 0.8;
    cam(lp(2.3, 0.94, u), 640, lp(400, 372, u), t, lp(0.4, 1.2, u));
    var sunX = 1010, sunY = lp(470, 420, u);
    worldBack({ sk: sk, amb: amb, stars: 0, sun: { x: sunX, y: sunY, r: 46, a: 1 }, winA: 0.45, t: t });

    setCam(1);
    glowE('warm', 640, GY + 28, 520, 60, 0.4);
    shop(318, 300, 300, 'KOPI SORE', 1);
    shop(962, 300, 280, 'KOPI SORE II', 1);
    stall({ lit: 1, neon: 1, amb: amb, t: t, cups: [{ x: -30, fill: 0.84 }, { x: 4, fill: 0.7 }], busy: true, bx: 40 });

    var arr = CROWD.slice().sort(function (a, b) { return a.y - b.y; });
    arr.forEach(function (p, i) {
      person(ctx, p.x, p.y, p.s, {
        col: p.col,
        skin: p.skin,
        flip: p.flip,
        k: 0.95,
        t: t,
        id: i,
        cup: i % 3 === 0,
        armA: i % 3 === 0 ? 1 : 0.15
      });
    });

    scr();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var r = 0; r < 5; r++) {
      var an = 2.7 + r * 0.13 + Math.sin(t * 0.3 + r) * 0.02,
          len = 1100;
      ctx.fillStyle = 'rgba(255,196,120,' + (0.05 * sm(33, 35, t)) + ')';
      ctx.beginPath();
      ctx.moveTo(sunX, sunY);
      ctx.lineTo(sunX + Math.cos(an) * len, sunY + Math.sin(an) * len);
      ctx.lineTo(sunX + Math.cos(an + 0.05) * len, sunY + Math.sin(an + 0.05) * len);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    glowE('white', sunX, sunY, 520, 9, 0.5 * sm(33, 35, t));

    CONF.forEach(function (q) {
      var tt = t - 34.2 - q.t0;
      if (tt < 0 || tt > 9) return;
      var y = -30 + tt * q.v;
      if (y > H + 30) return;
      coin(ctx, q.x + Math.sin(tt * 2 + q.s) * q.sw, y, q.r, tt * 7 + q.s, sm(0, 0.5, tt));
    });

    bokeh(t, 0.8, 1);

    var na = sm(35.2, 36, t) * (1 - sm(37.1, 37.7, t));
    if (na > 0.01) {
      var g2 = ctx.createRadialGradient(W / 2, 300, 20, W / 2, 300, 420);
      g2.addColorStop(0, 'rgba(8,6,28,' + (0.55 * na) + ')');
      g2.addColorStop(1, 'rgba(8,6,28,0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, W, H);
      var n = 1000 * eo((t - 35.3) / 2),
          sc = 1 + 0.06 * (1 - eo((t - 35.3) / 0.8));
      ctx.save();
      ctx.translate(W / 2, 296);
      ctx.scale(sc, sc);
      txt(fmt(n), 0, 0, 168, '#ffb43a', { al: 'center', a: na, glow: 'rgba(255,180,58,.7)', gb: 34 });
      ctx.restore();
      txt('gelas sehari', W / 2, 350, 44, '#f6efe2', { al: 'center', a: na });
    }

    var da = sm(37.2, 38.3, t);
    if (da > 0) {
      ctx.fillStyle = 'rgba(8,6,28,' + (0.86 * da) + ')';
      ctx.fillRect(0, 0, W, H);
      glow('warm', W / 2, 330, 380, 0.35 * da);
      var ta = sm(37.8, 38.8, t),
          ls = lp(40, 16, eo((t - 37.6) / 2));
      txt('KOPI SORE', W / 2 + ls / 2, 350, 118, '#f6efe2', {
        al: 'center',
        a: ta,
        ls: ls,
        glow: 'rgba(255,180,58,.55)',
        gb: 30
      });
      var tb = sm(38.8, 39.6, t);
      ctx.fillStyle = 'rgba(255,180,58,' + tb + ')';
      ctx.fillRect(W / 2 - 30, 382, 60, 3);
      txt('Satu gelas. Seribu cerita.', W / 2, 430, 32, '#ffd27a', { al: 'center', f: 'b', w: 400, a: tb, ls: 1 });
      txt('Kisah fiktif. Semua nama dan angka rekaan.', W / 2, 598, 14, '#a9a3d9', {
        al: 'center',
        f: 'b',
        w: 400,
        a: sm(39.2, 40, t) * 0.9
      });
    }
    tag('Hari ini', t, 32.8);
  }

  /* ---------- Pasca-Produksi, Grain, Subtitel & Render Utama ---------- */
  var GR = [], tmpC = null;

  function buildGrain() {
    GR = [];
    for (var k = 0; k < 4; k++) {
      var c = mkc(160, 160),
          x = c.getContext('2d'),
          d = x.createImageData(160, 160),
          r = rng(100 + k);
      for (var i = 0; i < d.data.length; i += 4) {
        var v = r() * 255;
        d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
        d.data[i + 3] = 255;
      }
      x.putImageData(d, 0, 0);
      GR.push(KS.ctx.createPattern(c, 'repeat'));
    }
  }

  var CUTS = [11.5, 18.5, 21.8, 25.5, 32.5];

  function smear(t) {
    var cv = KS.cv, ctx = KS.ctx, S = KS.S;
    var amt = 0;
    CUTS.forEach(function (tc) {
      var d = t - tc;
      if (d > -0.14 && d < 0.3) {
        amt = Math.max(amt, d < 0 ? (1 + d / 0.14) * 70 : (1 - d / 0.3) * 90);
      }
    });
    if (amt < 2) return;
    if (!tmpC || tmpC.width !== cv.width) {
      tmpC = mkc(cv.width, cv.height);
    }
    var tc = tmpC.getContext('2d');
    tc.setTransform(1, 0, 0, 1, 0, 0);
    tc.clearRect(0, 0, tmpC.width, tmpC.height);
    tc.drawImage(cv, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 0.16;
    for (var k = -4; k <= 4; k++) {
      ctx.drawImage(tmpC, k * amt * S / 4, 0);
    }
    ctx.globalAlpha = 1;
    scr();
  }

  function post(t) {
    var ctx = KS.ctx, W = KS.W, H = KS.H, BAR = KS.BAR, DUR = KS.DUR;
    scr();
    ctx.globalCompositeOperation = 'overlay';
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(30,70,150,.3)');
    g.addColorStop(1, 'rgba(255,150,70,.22)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';

    var v = ctx.createRadialGradient(W / 2, H / 2, 240, W / 2, H / 2, 780);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,.62)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);

    if (GR.length) {
      var fi = Math.floor(t * 24),
          r = rng(fi);
      ctx.save();
      ctx.globalCompositeOperation = 'overlay';
      ctx.globalAlpha = 0.1;
      ctx.translate(r() * 160, r() * 160);
      ctx.fillStyle = GR[fi % 4];
      ctx.fillRect(-160, -160, W + 320, H + 320);
      ctx.restore();
    }

    CUTS.forEach(function (tc) {
      var d = t - tc;
      if (d > -0.04 && d < 0.28 && (tc === 18.5 || tc === 32.5)) {
        var flash = 1 - Math.abs(d - 0.06) / 0.24;
        ctx.fillStyle = 'rgba(255,236,200,' + (0.55 * (flash > 0 ? flash : 0)) + ')';
        ctx.fillRect(0, 0, W, H);
      }
    });

    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, BAR);
    ctx.fillRect(0, H - BAR, W, BAR);

    var fa = 1 - sm(0, 0.9, t) + sm(DUR - 1.1, DUR, t);
    if (fa > 0) {
      ctx.fillStyle = 'rgba(0,0,0,' + cl(fa, 0, 1) + ')';
      ctx.fillRect(0, 0, W, H);
    }
  }

  var CAPS = [
    [0.9, 4.8, '06.00. Warung kecil di sudut jalan bersiap buka.'],
    [5.4, 8.6, 'Satu gelas kopi susu aren, diseduh pelan-pelan.'],
    [8.9, 11.3, 'Pembeli pertama. Rp 18.000 masuk ke kas.'],
    [11.9, 15, 'Hari ketiga: kabar menyebar dari mulut ke mulut.'],
    [15.2, 18.3, 'Sebelum malam, 86 gelas habis terjual.'],
    [18.8, 21.6, 'Malam hari, pesanan mulai datang dari aplikasi.'],
    [22.1, 25.3, 'Kurir menjangkau satu kelurahan, lalu lebih jauh lagi.'],
    [25.9, 29.2, 'Dua belas bulan. Omzet naik dari Rp 4 juta ...'],
    [29.4, 32.3, '... menjadi Rp 128 juta per bulan.'],
    [33.2, 36.6, 'Warung yang sama. Pelanggan yang kembali lagi.']
  ];

  function captions(t) {
    var W = KS.W, H = KS.H, BAR = KS.BAR;
    for (var i = 0; i < CAPS.length; i++) {
      var c = CAPS[i],
          a = sm(c[0], c[0] + 0.4, t) * (1 - sm(c[1] - 0.4, c[1], t));
      if (a > 0.01) {
        txt(c[2], W / 2, H - BAR / 2 + 7, 20, '#f6efe2', { al: 'center', f: 'b', w: 400, a: a * 0.95, ls: 0.3 });
      }
    }
  }

  function draw(t) {
    var ctx = KS.ctx, W = KS.W, H = KS.H;
    scr();
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#05040f';
    ctx.fillRect(0, 0, W, H);

    if (t < 11.5) S0(t);
    else if (t < 18.5) S1(t);
    else if (t < 21.8) S2(t);
    else if (t < 25.5) S3(t);
    else if (t < 32.5) S4(t);
    else S5(t);

    scr();
    smear(t);
    post(t);
    captions(t);
  }

  /* Ekspor ke namespace global KS */
  KS.buildCu = buildCu;
  KS.buildGrain = buildGrain;
  KS.draw = draw;
})(window.KS = window.KS || {});
