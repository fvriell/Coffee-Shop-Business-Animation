(function (KS) {
  'use strict';

  var sm = KS.sm;

  /* ---------- Web Audio API Synthesizer & Efek Suara ---------- */
  KS.AC = null;
  KS.master = null;
  KS.muted = false;

  var MB, SB, REV, NB,
      STEP = 60 / 92 / 2,
      nextStep = 0,
      nextEv = 0;

  function mtof(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  function initAudio() {
    if (KS.AC) return;
    try {
      var C = window.AudioContext || window.webkitAudioContext;
      var AC = new C();
      KS.AC = AC;

      var comp = AC.createDynamicsCompressor();
      var master = AC.createGain();
      master.gain.value = KS.muted ? 0 : 0.9;
      master.connect(comp);
      comp.connect(AC.destination);
      KS.master = master;

      var rv = AC.createConvolver(),
          n = AC.sampleRate * 2.4,
          b = AC.createBuffer(2, n, AC.sampleRate);
      for (var ch = 0; ch < 2; ch++) {
        var d = b.getChannelData(ch);
        for (var i = 0; i < n; i++) {
          d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6);
        }
      }
      rv.buffer = b;
      var rg = AC.createGain();
      rg.gain.value = 0.4;
      rv.connect(rg);
      rg.connect(master);
      REV = rv;

      var nb = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate),
          nd = nb.getChannelData(0);
      for (var j = 0; j < nd.length; j++) {
        nd[j] = Math.random() * 2 - 1;
      }
      NB = nb;
      newBus();
    } catch (e) {
      KS.AC = null;
    }
  }

  function newBus() {
    var AC = KS.AC, master = KS.master;
    var oM = MB, oS = SB;
    MB = AC.createGain();
    MB.gain.value = 0.5;
    MB.connect(master);
    SB = AC.createGain();
    SB.gain.value = 0.95;
    SB.connect(master);
    [oM, oS].forEach(function (o) {
      if (o) {
        o.gain.setTargetAtTime(0, AC.currentTime, 0.04);
        setTimeout(function () {
          try { o.disconnect(); } catch (e) {}
        }, 500);
      }
    });
  }

  function tone(f, when, dur, type, vol, dest, o) {
    var AC = KS.AC;
    o = o || {};
    var osc = AC.createOscillator(),
        g = AC.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f, when);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, when + dur);

    var a = o.a || 0.005;
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(vol, when + a);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);

    if (o.lp) {
      var fl = AC.createBiquadFilter();
      fl.type = 'lowpass';
      fl.frequency.value = o.lp;
      osc.connect(fl);
      fl.connect(g);
    } else {
      osc.connect(g);
    }
    g.connect(dest);

    if (o.rev) {
      var s = AC.createGain();
      s.gain.value = o.rev;
      g.connect(s);
      s.connect(REV);
    }
    osc.start(when);
    osc.stop(when + dur + 0.05);
  }

  function noise(when, dur, vol, type, f1, f2, dest, pan) {
    var AC = KS.AC;
    var src = AC.createBufferSource();
    src.buffer = NB;
    var fl = AC.createBiquadFilter();
    fl.type = type;
    fl.frequency.setValueAtTime(f1, when);
    fl.frequency.exponentialRampToValueAtTime(f2, when + dur);
    fl.Q.value = type === 'bandpass' ? 1.1 : 0.7;

    var g = AC.createGain();
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(vol, when + dur * 0.3);
    g.gain.linearRampToValueAtTime(0, when + dur);

    src.connect(fl);
    fl.connect(g);
    var out = g;
    if (pan && AC.createStereoPanner) {
      var p = AC.createStereoPanner();
      p.pan.setValueAtTime(pan[0], when);
      p.pan.linearRampToValueAtTime(pan[1], when + dur);
      g.connect(p);
      out = p;
    }
    out.connect(dest);
    src.start(when, Math.random() * 1.5, dur + 0.05);
  }

  /* Progresi Akor & Melodi Latar */
  var CH = [
        [48, 60, 64, 67, 71],
        [43, 59, 62, 67, 69],
        [45, 57, 60, 64, 67],
        [41, 57, 60, 65, 69]
      ],
      PAT = [0, 2, 1, 3, 2, 1, 3, 2],
      MEL = [76, 79, 81, 79, 76, 74, 72, 74];

  function lvl(ft) {
    return ft < 5.5 ? 0 : ft < 11.5 ? 1 : ft < 25.5 ? 2 : ft < 32.5 ? 3 : 4;
  }

  function mvol(ft) {
    return Math.min(1, ft / 2.5) * (1 - sm(38.5, 41, ft));
  }

  function playStep(s, when) {
    var ft = s * STEP,
        l = lvl(ft),
        ch = CH[Math.floor(s / 8) % 4],
        sp = s % 8,
        v = mvol(ft);
    if (v <= 0.01) return;

    if (sp === 0) {
      for (var i = 1; i < 5; i++) {
        tone(mtof(ch[i]), when, 3.0, 'sine', 0.05 * v, MB, { a: 0.7, rev: 0.6, lp: 1800 });
        tone(mtof(ch[i]) * 1.004, when, 3.0, 'triangle', 0.02 * v, MB, { a: 0.7, lp: 1400 });
      }
    }
    tone(mtof(ch[1 + PAT[sp] % 4] + 12), when, 0.55, 'triangle', (0.05 + 0.012 * l) * v, MB, { lp: 3200, rev: 0.5 });

    if (l >= 2 && (sp === 0 || sp === 5)) {
      tone(mtof(ch[0]), when, 0.62, 'sine', 0.26 * v, MB, { lp: 420, a: 0.01 });
    }
    if (l >= 2 && sp % 2 === 1) {
      noise(when, 0.05, 0.05 * v, 'highpass', 7000, 9000, MB);
    }
    if (l >= 3 && sp % 2 === 0) {
      tone(115, when, 0.26, 'sine', 0.46 * v, MB, { f2: 42, a: 0.002 });
    }
    if (l >= 4 && (sp === 0 || sp === 4)) {
      var mn = MEL[Math.floor(s / 4) % 8];
      tone(mtof(mn), when, 1.6, 'sine', 0.07 * v, MB, { rev: 0.9, a: 0.01 });
      tone(mtof(mn) * 2, when, 1.1, 'triangle', 0.02 * v, MB, { rev: 0.9, a: 0.01 });
    }
  }

  /* Timeline Efek Suara (SFX) */
  var EV = [
    [2.8, 'buzz'], [6.3, 'pour'], [9.1, 'ding'], [11.4, 'whoosh'],
    [18.4, 'whoosh'], [18.7, 'scoot'], [19.2, 'ping'], [19.9, 'ping'],
    [20.6, 'ping'], [19.6, 'scoot2'], [21.7, 'whoosh'], [22.3, 'ping'],
    [22.8, 'ping2'], [23.3, 'ping'], [23.8, 'ping2'], [24.3, 'ping'],
    [25.4, 'whoosh'], [26, 'rise'], [30.9, 'ding'], [30.8, 'riser2'],
    [32.4, 'whoosh'], [32.5, 'boom']
  ];
  for (var q = 0; q < 14; q++) {
    EV.push([34.2 + q * 0.28, 'coinTink']);
  }
  EV.sort(function (a, b) { return a[0] - b[0]; });

  function fire(e, when) {
    var k = e[1];
    if (k === 'buzz') {
      tone(110, when, 0.07, 'square', 0.12, SB, { lp: 600 });
      tone(110, when + 0.16, 0.07, 'square', 0.1, SB, { lp: 600 });
      tone(80, when + 0.3, 0.2, 'sawtooth', 0.06, SB, { lp: 300 });
    } else if (k === 'pour') {
      noise(when, 2.1, 0.07, 'lowpass', 900, 1500, SB);
    } else if (k === 'ding') {
      tone(1318, when, 1.2, 'sine', 0.2, SB, { rev: 0.7 });
      tone(1976, when, 0.9, 'sine', 0.12, SB, { rev: 0.7 });
      tone(2637, when + 0.01, 0.5, 'sine', 0.05, SB, { rev: 0.7 });
    } else if (k === 'whoosh') {
      noise(when, 0.7, 0.2, 'bandpass', 300, 3500, SB, [-0.6, 0.6]);
    } else if (k === 'scoot') {
      noise(when, 2.6, 0.11, 'bandpass', 180, 420, SB, [-0.9, 0.9]);
      tone(85, when, 2.6, 'sawtooth', 0.03, SB, { lp: 500, f2: 120 });
    } else if (k === 'scoot2') {
      noise(when, 2.4, 0.07, 'bandpass', 420, 160, SB, [0.8, -0.8]);
    } else if (k === 'ping') {
      tone(880, when, 0.5, 'sine', 0.1, SB, { rev: 0.6 });
      tone(1320, when + 0.09, 0.6, 'sine', 0.09, SB, { rev: 0.6 });
    } else if (k === 'ping2') {
      tone(988, when, 0.5, 'sine', 0.08, SB, { rev: 0.6 });
      tone(1568, when + 0.09, 0.6, 'sine', 0.07, SB, { rev: 0.6 });
    } else if (k === 'rise') {
      tone(196, when, 4.8, 'sine', 0.06, SB, { f2: 880, a: 1.5, rev: 0.5 });
    } else if (k === 'riser2') {
      noise(when, 1.7, 0.14, 'bandpass', 300, 6500, SB);
    } else if (k === 'boom') {
      tone(70, when, 1.4, 'sine', 0.5, SB, { f2: 30, a: 0.003 });
      noise(when, 0.6, 0.16, 'lowpass', 2500, 200, SB);
      tone(mtof(60), when, 3, 'sine', 0.07, SB, { rev: 1 });
    } else if (k === 'coinTink') {
      var f = 1800 + Math.random() * 1800;
      tone(f, when, 0.35, 'sine', 0.05, SB, { rev: 0.7 });
    }
  }

  function schedAudio(t) {
    var AC = KS.AC;
    if (!AC || AC.state !== 'running') return;
    var base = AC.currentTime - t;
    while (nextStep * STEP < t + 0.25) {
      var ft = nextStep * STEP;
      if (ft >= t - 0.04) playStep(nextStep, base + ft + 0.03);
      nextStep++;
    }
    while (nextEv < EV.length && EV[nextEv][0] < t + 0.25) {
      if (EV[nextEv][0] >= t - 0.04) fire(EV[nextEv], base + EV[nextEv][0] + 0.03);
      nextEv++;
    }
  }

  function resync(t) {
    nextStep = Math.ceil(t / STEP);
    nextEv = 0;
    while (nextEv < EV.length && EV[nextEv][0] < t) {
      nextEv++;
    }
    if (KS.AC) newBus();
  }

  /* Ekspor ke namespace global KS */
  KS.initAudio = initAudio;
  KS.schedAudio = schedAudio;
  KS.resync = resync;
})(window.KS = window.KS || {});
