(function (KS) {
  'use strict';

  var W = KS.W, DUR = KS.DUR, $ = KS.$, cv = KS.cv, cl = KS.cl,
      buildCity = KS.buildCity, buildCu = KS.buildCu, buildGrain = KS.buildGrain,
      draw = KS.draw, initAudio = KS.initAudio, schedAudio = KS.schedAudio, resync = KS.resync;

  /* ---------- State Pemutar ---------- */
  var t = 3.9,
      playing = false,
      last = 0,
      dirty = true,
      started = false;

  var pp = $('#pp'),
      tm = $('#tm'),
      sk = $('#sk'),
      poster = $('#poster'),
      muBtn = $('#mu'),
      stage = $('#stage');

  var CHAP = [
    ['Subuh', 0],
    ['Gelas pertama', 5.5],
    ['Ramai', 11.5],
    ['Online', 18.5],
    ['Tumbuh', 25.5],
    ['Hari ini', 32.5]
  ];

  var chapEls = [];
  CHAP.forEach(function (c) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = c[0];
    b.addEventListener('click', function () {
      seek(c[1]);
      if (!playing) play();
    });
    $('#chap').appendChild(b);
    chapEls.push(b);
  });

  function mmss(x) {
    x = Math.floor(x);
    return Math.floor(x / 60) + ':' + (x % 60 < 10 ? '0' : '') + (x % 60);
  }

  function ui() {
    pp.textContent = t >= DUR ? 'Putar ulang' : playing ? 'Jeda' : 'Putar';
    tm.textContent = mmss(t) + ' / ' + mmss(DUR);
    sk.value = Math.round(t * 100);
    var ci = 0;
    CHAP.forEach(function (c, i) {
      if (t >= c[1]) ci = i;
    });
    chapEls.forEach(function (b, i) {
      b.classList.toggle('act', started && i === ci);
    });
  }

  function seek(x) {
    t = cl(x, 0, DUR);
    dirty = true;
    resync(t);
    ui();
  }

  function play() {
    if (!started) {
      started = true;
      poster.hidden = true;
      t = 0;
      resync(0);
    }
    if (t >= DUR - 0.05) {
      t = 0;
      resync(0);
    }
    initAudio();
    if (KS.AC && KS.AC.state === 'suspended') KS.AC.resume();
    playing = true;
    last = performance.now();
    ui();
  }

  function pause() {
    playing = false;
    if (KS.AC && KS.AC.state === 'running') KS.AC.suspend();
    ui();
  }

  function toggle() {
    playing ? pause() : play();
  }

  /* ---------- Event Listeners Kontrol & Pintasan Keyboard ---------- */
  pp.addEventListener('click', toggle);
  $('#big').addEventListener('click', play);

  cv.addEventListener('click', function () {
    if (started) toggle();
    else play();
  });

  sk.addEventListener('input', function () {
    if (!started) {
      started = true;
      poster.hidden = true;
    }
    seek(sk.value / 100);
  });

  muBtn.addEventListener('click', function () {
    KS.muted = !KS.muted;
    muBtn.textContent = KS.muted ? 'Suara: mati' : 'Suara: nyala';
    if (KS.master) KS.master.gain.value = KS.muted ? 0 : 0.9;
  });

  $('#fs').addEventListener('click', function () {
    try {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (stage.requestFullscreen) stage.requestFullscreen();
    } catch (e) {}
  });

  document.addEventListener('keydown', function (e) {
    if (e.target && e.target.tagName === 'INPUT' && e.target.type !== 'range') return;
    if (e.code === 'Space' && e.target.tagName !== 'BUTTON') {
      e.preventDefault();
      started ? toggle() : play();
    } else if (e.code === 'ArrowRight') {
      seek(t + 5);
    } else if (e.code === 'ArrowLeft') {
      seek(t - 5);
    }
  });

  /* ---------- Responsivitas Canvas & Loop Utama ---------- */
  function fit() {
    var r = cv.getBoundingClientRect(),
        dpr = Math.min(window.devicePixelRatio || 1, 2),
        w = Math.max(480, Math.min(1920, Math.round(r.width * dpr)));
    if (cv.width !== w) {
      cv.width = w;
      cv.height = Math.round(w * 9 / 16);
    }
    KS.S = cv.width / W;
    dirty = true;
  }

  if (window.ResizeObserver) new ResizeObserver(fit).observe(cv);
  window.addEventListener('resize', fit);

  function loop(now) {
    var dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (playing) {
      t += dt;
      if (t >= DUR) {
        t = DUR;
        playing = false;
        if (KS.AC && KS.AC.state === 'running') KS.AC.suspend();
        ui();
      }
      schedAudio(t);
      dirty = true;
    }
    if (dirty) {
      draw(t);
      dirty = false;
      if (started) ui();
    }
    requestAnimationFrame(loop);
  }

  function boot() {
    buildCity();
    buildCu();
    buildGrain();
    fit();
    draw(t);
    ui();
    requestAnimationFrame(function (n) {
      last = n;
      loop(n);
    });
  }

  window.__seek = function (x) {
    t = x;
    draw(t);
  };

  boot();

  if (document.fonts && document.fonts.load) {
    Promise.all([
      document.fonts.load('800 40px "Bricolage Grotesque"'),
      document.fonts.load('400 20px "DM Sans"'),
      document.fonts.load('600 14px "DM Sans"')
    ]).then(function () {
      dirty = true;
    }).catch(function () {});
  }
})(window.KS = window.KS || {});
