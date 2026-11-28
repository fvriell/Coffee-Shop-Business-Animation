(function (KS) {
  'use strict';

  var cl = KS.cl, sm = KS.sm, rng = KS.rng, mc = KS.mc, rgb = KS.rgb, sh = KS.sh,
      mkc = KS.mkc, rr = KS.rr, fmt = KS.fmt, txt = KS.txt,
      glow = KS.glow, glowE = KS.glowE, setCam = KS.setCam, scr = KS.scr;

  /* ---------- Kota (Lapisan Paralaks) ---------- */
  var LAYERS = [];

  function mkLayer(seed, w, h, minH, maxH, b0, b1, dens) {
    var RS = 1.35,
        body = mkc(w * RS, h * RS),
        win = mkc(w * RS, h * RS),
        bc = body.getContext('2d'),
        wc = win.getContext('2d');
    bc.scale(RS, RS);
    wc.scale(RS, RS);
    var r = rng(seed),
        x = -20,
        cols = ['#ffd48a', '#ffb85c', '#fff0c4', '#9ee6ff'];
    bc.fillStyle = '#fff';
    while (x < w + 20) {
      var bw = b0 + r() * (b1 - b0),
          bh = minH + r() * (maxH - minH),
          top = h - bh;
      bc.fillRect(x, top, bw, bh);
      var k = r();
      if (k < 0.18) bc.fillRect(x + bw * 0.4, top - 14 - r() * 18, 3, 32);
      else if (k < 0.34) bc.fillRect(x + 4, top - 8, bw - 8, 8);
      for (var wy = top + 10; wy < h - 8; wy += 12) {
        for (var wx = x + 6; wx < x + bw - 8; wx += 10) {
          if (r() < dens) {
            wc.fillStyle = cols[(r() * cols.length) | 0];
            wc.fillRect(wx, wy, 5, 7);
          }
        }
      }
      x += bw + (r() < 0.35 ? 3 + r() * 10 : 1);
    }
    return { body: body, win: win, tmp: mkc(w * RS, h * RS), w: w, h: h, key: '' };
  }

  function buildCity() {
    LAYERS = [
      mkLayer(11, 1700, 330, 110, 300, 36, 80, 0.22),
      mkLayer(23, 1700, 300, 90, 250, 50, 100, 0.3),
      mkLayer(37, 1700, 260, 60, 190, 70, 130, 0.26)
    ];
  }

  function drawLayer(L, f, col, winA, xoff) {
    var ctx = KS.ctx, GY = KS.GY;
    setCam(f);
    var key = ((col[0] / 3) | 0) + ',' + ((col[1] / 3) | 0) + ',' + ((col[2] / 3) | 0);
    if (L.key !== key) {
      L.key = key;
      var tc = L.tmp.getContext('2d');
      tc.globalCompositeOperation = 'source-over';
      tc.clearRect(0, 0, L.tmp.width, L.tmp.height);
      tc.drawImage(L.body, 0, 0);
      tc.globalCompositeOperation = 'source-in';
      tc.fillStyle = rgb(col);
      tc.fillRect(0, 0, L.tmp.width, L.tmp.height);
    }
    ctx.drawImage(L.tmp, xoff, GY - L.h, L.w, L.h);
    ctx.fillStyle = rgb(col);
    ctx.fillRect(xoff, GY - 1, L.w, 520);
    if (winA > 0.01) {
      ctx.globalAlpha = cl(winA, 0, 1);
      ctx.drawImage(L.win, xoff, GY - L.h, L.w, L.h);
      ctx.globalAlpha = 1;
    }
  }

  var STARS = (function () {
    var r = rng(3), a = [];
    for (var i = 0; i < 90; i++) {
      a.push([r() * KS.W, r() * KS.H * 0.46, 0.6 + r() * 1.1, r() * 6]);
    }
    return a;
  })();

  /* Langit + kota + tanah */
  function worldBack(o) {
    var ctx = KS.ctx, W = KS.W, H = KS.H, GY = KS.GY;
    scr();
    var g = ctx.createLinearGradient(0, 0, 0, H * 0.82);
    g.addColorStop(0, rgb(o.sk.t));
    g.addColorStop(0.55, rgb(o.sk.m));
    g.addColorStop(1, rgb(o.sk.h));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    if (o.stars > 0.01) {
      for (var i = 0; i < STARS.length; i++) {
        var s = STARS[i];
        ctx.globalAlpha = o.stars * (0.45 + 0.55 * Math.sin(o.t * 1.6 + s[3]));
        ctx.fillStyle = '#fff4e0';
        ctx.fillRect(s[0], s[1], s[2], s[2]);
      }
      ctx.globalAlpha = 1;
    }

    if (o.sun && o.sun.a > 0.01) {
      var u = o.sun;
      glow('warm', u.x, u.y, u.r * 3.2, u.a * 0.8);
      glow('white', u.x, u.y, u.r * 1.5, u.a * 0.9);
      ctx.fillStyle = rgb([255, 236, 190], cl(u.a, 0, 1));
      ctx.beginPath();
      ctx.arc(u.x, u.y, u.r, 0, 6.283);
      ctx.fill();
    }

    var A = o.amb,
        dk = function (a, b) { return mc(a, b, A); };
    drawLayer(LAYERS[0], 0.22, mc(o.sk.h, dk([22, 18, 56], [70, 62, 120]), 0.66), o.winA * 0.7, -210);
    drawLayer(LAYERS[1], 0.45, mc(o.sk.h, dk([12, 10, 38], [46, 40, 96]), 0.82), o.winA, -260);
    drawLayer(LAYERS[2], 0.75, mc(o.sk.h, dk([8, 7, 26], [32, 28, 76]), 0.9), o.winA * 0.9, -180);

    setCam(1);
    var gc = mc([20, 17, 44], [86, 78, 112], A),
        gb = mc([10, 9, 28], [48, 42, 76], A);
    var gg = ctx.createLinearGradient(0, GY, 0, GY + 260);
    gg.addColorStop(0, rgb(gc));
    gg.addColorStop(1, rgb(gb));
    ctx.fillStyle = gg;
    ctx.fillRect(-900, GY, W + 1800, 900);
    ctx.fillStyle = rgb(mc(gc, [255, 200, 140], 0.14));
    ctx.fillRect(-900, GY, W + 1800, 5);
    ctx.fillStyle = rgb(mc(gc, [255, 255, 255], 0.1), 0.5);
    for (var x = -700; x < W + 700; x += 120) {
      ctx.fillRect(x, GY + 86, 64, 4);
    }
  }

  /* ---------- Karakter & Properti ---------- */
  function limb(c, x, y, len, ang, w, col) {
    var ex = x + Math.sin(ang) * len,
        ey = y + Math.cos(ang) * len;
    c.strokeStyle = rgb(col);
    c.lineWidth = w;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(ex, ey);
    c.stroke();
    return [ex, ey];
  }

  function person(c, x, y, s, o) {
    var ph = o.ph || 0,
        mv = o.mv ? 1 : 0,
        sw = Math.sin(ph) * mv,
        k = o.k == null ? 1 : o.k,
        col = o.col || [255, 106, 77];
    var shirt = sh(col, k),
        pants = sh(o.pants || [40, 36, 90], k),
        skin = sh(o.skin || [242, 201, 160], k),
        hair = sh(o.hair || [30, 22, 30], k),
        bob = mv ? Math.abs(Math.cos(ph)) * -2 : Math.sin((o.t || 0) * 2.2 + (o.id || 0)) * 0.7;

    c.save();
    c.translate(x, y);
    c.scale(s * (o.flip ? -1 : 1), s);
    if (o.a != null) c.globalAlpha = cl(o.a, 0, 1);

    c.fillStyle = 'rgba(0,0,0,.3)';
    c.beginPath();
    c.ellipse(0, 0, 24, 6, 0, 0, 6.283);
    c.fill();

    var e1 = limb(c, -6, -44 + bob, 46, -sw * 0.6, 11, sh(pants, 0.8)),
        e2 = limb(c, 6, -44 + bob, 46, sw * 0.6, 11, pants);
    c.fillStyle = rgb(sh([20, 18, 40], k));
    c.beginPath();
    c.ellipse(e1[0] + 3, e1[1], 8, 4, 0, 0, 6.283);
    c.ellipse(e2[0] + 3, e2[1], 8, 4, 0, 0, 6.283);
    c.fill();

    var aA = o.armA != null ? o.armA : sw * 0.6;
    limb(c, -10, -84 + bob, 34, -sw * 0.5, 9, sh(shirt, 0.78));

    var tg = c.createLinearGradient(0, -96, 0, -40);
    tg.addColorStop(0, rgb(mc(shirt, [255, 255, 255], 0.12)));
    tg.addColorStop(1, rgb(sh(shirt, 0.82)));
    c.fillStyle = tg;
    rr(c, -14, -94 + bob, 28, 52, 11);
    c.fill();

    if (o.bag) {
      c.fillStyle = rgb(sh(o.bag, k));
      rr(c, -20, -80 + bob, 11, 30, 4);
      c.fill();
    }

    var h = limb(c, 13, -84 + bob, 34, aA, 9, shirt);
    c.fillStyle = rgb(skin);
    c.beginPath();
    c.arc(h[0], h[1], 5, 0, 6.283);
    c.fill();

    if (o.cup) {
      cup(c, h[0] + 2, h[1] + 10, 0.75, 0.84, 0.34);
    }

    c.fillStyle = rgb(skin);
    c.beginPath();
    c.arc(0, -107 + bob, 13.5, 0, 6.283);
    c.fill();

    c.fillStyle = rgb(hair);
    c.beginPath();
    c.arc(0, -109 + bob, 14, Math.PI * 1.02, Math.PI * 2.0);
    c.lineTo(8, -108 + bob);
    c.lineTo(-14, -108 + bob);
    c.fill();

    c.fillStyle = rgb(sh([30, 20, 30], k));
    c.beginPath();
    c.arc(6, -106 + bob, 1.7, 0, 6.283);
    c.fill();
    c.restore();
  }

  function handPos(x, y, s, ang, flip) {
    var d = flip ? -1 : 1;
    return [x + d * (13 + Math.sin(ang) * 34) * s, y + (-84 + Math.cos(ang) * 34) * s];
  }

  /* Gelas kopi susu */
  function cup(c, x, y, s, fill, milk) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    var tw = 15, bw = 11, h = 42;
    c.beginPath();
    c.moveTo(-bw, 0);
    c.lineTo(bw, 0);
    c.lineTo(tw, -h);
    c.lineTo(-tw, -h);
    c.closePath();
    c.save();
    c.clip();
    c.fillStyle = 'rgba(255,255,255,.12)';
    c.fillRect(-20, -h, 40, h);
    var m = milk * h;
    c.fillStyle = '#f3e6cf';
    c.fillRect(-20, -m, 40, m);
    var f = fill * h;
    if (f > m) {
      var g = c.createLinearGradient(0, -f, 0, -m);
      g.addColorStop(0, '#4f2d14');
      g.addColorStop(1, '#8a5a30');
      c.fillStyle = g;
      c.fillRect(-20, -f, 40, f - m);
    }
    c.restore();
    c.strokeStyle = 'rgba(255,255,255,.6)';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(-bw, 0);
    c.lineTo(bw, 0);
    c.lineTo(tw, -h);
    c.lineTo(-tw, -h);
    c.closePath();
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,.4)';
    c.fillRect(-tw + 5, -h + 4, 2.5, h - 12);
    c.strokeStyle = '#ff6a4d';
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(6, -h + 2);
    c.lineTo(12, -h - 16);
    c.stroke();
    c.restore();
  }

  function coin(c, x, y, r, rot, a) {
    c.save();
    c.globalAlpha = cl(a == null ? 1 : a, 0, 1);
    var w = Math.max(0.15, Math.abs(Math.cos(rot))) * r;
    c.fillStyle = '#ffb43a';
    c.beginPath();
    c.ellipse(x, y, w, r, 0, 0, 6.283);
    c.fill();
    c.strokeStyle = '#c98a2b';
    c.lineWidth = 1.6;
    c.stroke();
    c.fillStyle = 'rgba(255,244,200,.8)';
    c.beginPath();
    c.ellipse(x - w * 0.25, y - r * 0.3, w * 0.25, r * 0.18, 0, 0, 6.283);
    c.fill();
    c.restore();
  }

  function steam(c, x, y, t, n, a) {
    for (var i = 0; i < n; i++) {
      var u = (t * 0.5 + i / n) % 1,
          yy = y - u * 46,
          xx = x + Math.sin(u * 6 + i * 2) * 5 + (i - 1) * 5;
      c.strokeStyle = 'rgba(255,244,225,' + (a * 0.55 * Math.sin(u * 3.14)) + ')';
      c.lineWidth = 2.4;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(xx, yy);
      c.quadraticCurveTo(xx + 5, yy - 8, xx, yy - 16);
      c.stroke();
    }
  }

  /* ---------- Warung Kopi ---------- */
  function flick(t, t0) {
    var x = t - t0;
    return x < 0 ? 0 : x < 0.08 ? 1 : x < 0.15 ? 0.08 : x < 0.24 ? 1 : x < 0.31 ? 0.2 : x < 0.37 ? 0.9 : 1;
  }

  function rgba2(c, a) {
    return rgb(c, a);
  }

  function stall(o) {
    var c = KS.ctx,
        GY = KS.GY,
        DISP = KS.DISP,
        BODY = KS.BODY,
        L = o.lit,
        A = o.amb,
        t = o.t,
        N = o.neon == null ? L : o.neon,
        lg = Math.max(L, A * 0.7),
        dkc = function (col) { return sh(col, 0.5 + 0.5 * lg); };

    c.save();
    c.translate(640, GY);
    c.fillStyle = 'rgba(0,0,0,.3)';
    c.beginPath();
    c.ellipse(0, 8, 200, 12, 0, 0, 6.283);
    c.fill();

    var g = c.createLinearGradient(0, -200, 0, -70);
    g.addColorStop(0, rgb(mc([36, 28, 62], [124, 68, 46], L)));
    g.addColorStop(1, rgb(mc([28, 22, 48], [182, 104, 54], L)));
    c.fillStyle = g;
    c.fillRect(-150, -200, 300, 130);

    var jc = [[255, 106, 77], [255, 180, 58], [63, 208, 176], [255, 244, 224], [150, 100, 60]];
    [-176, -138].forEach(function (y, r) {
      c.fillStyle = rgb(dkc([120, 76, 46]));
      c.fillRect(-146, y, 92, 4);
      for (var k = 0; k < 5; k++) {
        c.fillStyle = rgb(dkc(jc[(k + r * 2) % 5]));
        rr(c, -140 + k * 17, y - 17, 12, 17, 3);
        c.fill();
      }
    });

    c.fillStyle = rgb(dkc([28, 48, 42]));
    rr(c, -40, -196, 64, 70, 4);
    c.fill();
    c.strokeStyle = rgb(dkc([150, 100, 60]));
    c.lineWidth = 2;
    c.stroke();

    c.fillStyle = rgba2(dkc([255, 244, 224]), 0.85);
    c.font = '800 8px ' + DISP;
    c.textAlign = 'center';
    c.fillText('MENU', -8, -182);
    c.font = '400 6.5px ' + BODY;
    c.textAlign = 'left';
    c.fillText('Kopi Susu Aren   18', -34, -168);
    c.fillText('Americano         17', -34, -156);
    c.fillText('Latte Gula Aren  21', -34, -144);

    c.fillStyle = rgb(dkc([190, 184, 226]));
    rr(c, 72, -126, 58, 52, 6);
    c.fill();
    c.fillStyle = rgb(dkc([143, 134, 214]));
    rr(c, 78, -136, 46, 14, 4);
    c.fill();
    c.fillStyle = rgb(dkc([20, 18, 50]));
    c.beginPath();
    c.arc(90, -102, 6, 0, 6.283);
    c.fill();
    c.fillStyle = rgb(mc([90, 40, 40], [255, 106, 77], L));
    c.beginPath();
    c.arc(116, -106, 3, 0, 6.283);
    c.fill();

    c.strokeStyle = rgb(dkc([120, 116, 170]));
    c.lineWidth = 3;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(128, -94);
    c.lineTo(143, -82);
    c.stroke();
    if (o.busy) steam(c, 143, -82, t * 1.3, 2, L);

    glowE('warm', 0, -132, 210, 92, L * 0.55);

    var bx = o.bx == null ? 40 : o.bx,
        bb = o.busy ? Math.sin(t * 6) * 1.5 : Math.sin(t * 1.6) * 0.8;
    c.fillStyle = rgb(dkc([63, 208, 176]));
    rr(c, bx - 14, -140 + bb, 28, 70, 10);
    c.fill();
    c.fillStyle = rgb(dkc([255, 244, 224]));
    rr(c, bx - 11, -120 + bb, 22, 48, 6);
    c.fill();
    c.fillStyle = rgb(dkc([242, 201, 160]));
    c.beginPath();
    c.arc(bx, -158 + bb, 14, 0, 6.283);
    c.fill();
    c.fillStyle = rgb(dkc([255, 106, 77]));
    c.beginPath();
    c.arc(bx, -161 + bb, 14.5, Math.PI, 6.283);
    c.fill();
    rr(c, bx - 15, -164 + bb, 30, 5, 2);
    c.fill();
    c.fillStyle = '#2a1c24';
    c.beginPath();
    c.arc(bx - 4.5, -157 + bb, 1.6, 0, 6.283);
    c.arc(bx + 4.5, -157 + bb, 1.6, 0, 6.283);
    c.fill();
    c.strokeStyle = '#2a1c24';
    c.lineWidth = 1.4;
    c.beginPath();
    c.arc(bx, -153 + bb, 4, 0.2, 2.9);
    c.stroke();

    limb(c, bx + 12, -132 + bb, 38, -0.35, 10, dkc([63, 208, 176]));
    c.fillStyle = rgb(dkc([242, 201, 160]));
    c.beginPath();
    c.arc(bx + 25, -96 + bb, 5, 0, 6.283);
    c.fill();

    var kt = o.kettle;
    if (kt) {
      var a = kt.a,
          cs = Math.cos(a),
          sn = Math.sin(a),
          tipx = -30 * cs + 14 * sn,
          tipy = -30 * sn - 14 * cs,
          kx = kt.tipX - tipx,
          ky = kt.tipY - tipy;
      limb(c, bx - 12, -132 + bb, 0, 0, 1, [0, 0, 0]);
      var hx = kx + 19 * cs - 6 * sn,
          hy = ky + 19 * sn + 6 * cs;
      c.strokeStyle = rgb(dkc([63, 208, 176]));
      c.lineWidth = 10;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(bx - 12, -132 + bb);
      c.lineTo(hx, hy);
      c.stroke();
      c.fillStyle = rgb(dkc([242, 201, 160]));
      c.beginPath();
      c.arc(hx, hy, 5, 0, 6.283);
      c.fill();

      c.save();
      c.translate(kx, ky);
      c.rotate(a);
      c.fillStyle = rgb(dkc([200, 196, 224]));
      rr(c, -17, -6, 34, 24, 8);
      c.fill();
      c.fillStyle = rgb(dkc([150, 146, 190]));
      c.beginPath();
      c.arc(0, -8, 6, 0, 6.283);
      c.fill();
      c.strokeStyle = rgb(dkc([200, 196, 224]));
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(-14, 2);
      c.lineTo(-30, -14);
      c.stroke();
      c.strokeStyle = rgb(dkc([120, 116, 170]));
      c.lineWidth = 3;
      c.beginPath();
      c.arc(20, 5, 8, -1.2, 1.2);
      c.stroke();
      c.restore();

      if (kt.pour > 0) {
        var sy = -74 - 42 * (1 - kt.level) - 3;
        c.strokeStyle = '#5a3418';
        c.lineWidth = 3;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(kt.tipX, kt.tipY);
        c.lineTo(kt.tipX + Math.sin(t * 20) * 0.6, sy);
        c.stroke();
        c.fillStyle = 'rgba(138,90,48,.8)';
        for (var q = 0; q < 3; q++) {
          var u = (t * 3 + q / 3) % 1;
          c.beginPath();
          c.arc(kt.tipX + (q - 1) * 6 * u, sy - u * 8, 1.6 * (1 - u), 0, 6.283);
          c.fill();
        }
      }
    } else {
      limb(c, bx - 12, -132 + bb, 38, 0.35, 10, dkc([63, 208, 176]));
    }

    c.fillStyle = rgb(dkc([196, 132, 70]));
    c.fillRect(-162, -78, 324, 8);
    var cg = c.createLinearGradient(0, -70, 0, 0);
    cg.addColorStop(0, rgb(dkc([132, 78, 46])));
    cg.addColorStop(1, rgb(dkc([82, 48, 32])));
    c.fillStyle = cg;
    c.fillRect(-158, -70, 316, 70);
    c.fillStyle = 'rgba(0,0,0,.22)';
    for (var sx = -148; sx < 150; sx += 19) {
      c.fillRect(sx, -66, 2.5, 62);
    }

    (o.cups || []).forEach(function (q) {
      if (q.vis !== false) {
        cup(c, q.x, -78, q.s || 1, q.fill, q.milk == null ? 0.34 : q.milk);
        if (q.steam) steam(c, q.x, -124, t, 3, q.steam);
      }
    });

    c.fillStyle = rgb(dkc([92, 60, 42]));
    c.fillRect(-160, -224, 7, 224);
    c.fillRect(153, -224, 7, 224);
    var aw = function (i) { return i % 2 ? [255, 244, 224] : [255, 106, 77]; };
    for (var i = 0; i < 10; i++) {
      var x0 = -165 + i * 33;
      c.fillStyle = rgb(dkc(aw(i)));
      c.fillRect(x0, -226, 33, 38);
      c.beginPath();
      c.arc(x0 + 16.5, -188, 16.5, 0, Math.PI);
      c.fill();
    }

    c.fillStyle = rgb(dkc([86, 48, 84]));
    c.fillRect(-165, -234, 330, 10);
    var sg = c.createLinearGradient(0, -170, 0, -128);
    sg.addColorStop(0, 'rgba(0,0,0,.34)');
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = sg;
    c.fillRect(-160, -170, 320, 44);

    for (var b = 0; b < 10; b++) {
      var bxx = -165 + b * 33 + 16.5;
      c.fillStyle = 'rgba(255,226,160,' + (0.25 + 0.75 * L) + ')';
      c.beginPath();
      c.arc(bxx, -168, 3.2, 0, 6.283);
      c.fill();
      glow('warm', bxx, -168, 34, L * (0.62 + 0.25 * Math.sin(t * 3 + b * 1.7)));
    }

    c.fillStyle = rgb(dkc([30, 26, 70]));
    c.fillRect(-60, -250, 5, 18);
    c.fillRect(55, -250, 5, 18);
    glowE('warm', 0, -268, 170, 56, N * 0.5);
    c.fillStyle = rgb([24, 20, 56]);
    rr(c, -86, -294, 172, 48, 9);
    c.fill();
    c.strokeStyle = 'rgba(255,180,58,' + (0.3 + 0.7 * N) + ')';
    c.lineWidth = 3;
    c.stroke();
    c.fillStyle = 'rgba(255,196,90,' + (0.22 + 0.78 * N) + ')';
    c.font = '800 31px ' + DISP;
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    c.fillText('KOPI SORE', 0, -261);
    c.restore();
  }

  /* ---------- Bokeh Depan & HUD ---------- */
  var BOK = (function () {
    var r = rng(9), a = [];
    for (var i = 0; i < 16; i++) {
      a.push({
        x: r() * KS.W,
        y: r() * KS.H,
        r: 16 + r() * 54,
        k: (r() * 3) | 0,
        s: 8 + r() * 16,
        p: r() * 6,
        a: 0.07 + r() * 0.13
      });
    }
    return a;
  })();

  function bokeh(t, gain, sp) {
    var ctx = KS.ctx, W = KS.W, BK = KS.BK;
    for (var i = 0; i < BOK.length; i++) {
      var b = BOK[i],
          x = ((b.x + t * b.s * (sp || 1)) % (W + 160)) - 80,
          y = b.y + Math.sin(t * 0.5 + b.p) * 14;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = cl(b.a * gain, 0, 1);
      ctx.drawImage(BK[b.k], x - b.r, y - b.r, b.r * 2, b.r * 2);
      ctx.restore();
    }
  }

  function tag(text, t, t0) {
    var a = sm(t0, t0 + 0.5, t) * (1 - sm(t0 + 2.8, t0 + 3.4, t));
    if (a < 0.01) return;
    var ctx = KS.ctx, x = 64, y = KS.BAR + 34 + (1 - a) * -6;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = '#ffb43a';
    ctx.fillRect(x, y - 11, 26, 2);
    ctx.restore();
    txt(text.toUpperCase(), x + 36, y - 5, 13, '#f6efe2', { w: 600, f: 'b', ls: 2.6, a: a * 0.9 });
  }

  function tally(label, val, x, y, a) {
    if (a < 0.01) return;
    txt(label, x, y, 12, '#f6efe2', { w: 600, f: 'b', ls: 2.4, al: 'right', a: a * 0.85 });
    txt(fmt(val), x, y + 54, 58, '#ffb43a', { al: 'right', a: a, glow: 'rgba(255,180,58,.6)', gb: 22 });
  }

  /* Ekspor ke namespace global KS */
  KS.buildCity = buildCity;
  KS.worldBack = worldBack;
  KS.limb = limb;
  KS.person = person;
  KS.handPos = handPos;
  KS.cup = cup;
  KS.coin = coin;
  KS.steam = steam;
  KS.flick = flick;
  KS.stall = stall;
  KS.bokeh = bokeh;
  KS.tag = tag;
  KS.tally = tally;
})(window.KS = window.KS || {});
