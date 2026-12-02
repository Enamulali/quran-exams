/* Read along, the way Quran.com draws the muṣḥaf:
   - Muṣḥaf: the Madinah page (King Fahd Complex QPC V2 page fonts, loaded from Quran Foundation), whole page fitted to the screen;
   - Text: the same letters from the same muṣḥaf fonts, flowing large for children.
   The āyah being recited (the file playing, see Recite below) is lit; tap a word to go to its āyah.
   Page data: qpc/NNN.json {p, l: [[line, 'w', [[glyph, surah, ayah, isEnd]...]] | [line, 'h', surah] | [line, 'b', surah]]},
   qpc/index.json {surah: [pages]}, qpc/basmala.json. Used by /listen/ and /parents/. */
(function () {
  var BASE = document.currentScript.src.replace(/follow\.js.*$/, '');
  var FONTS = 'https://verses.quran.foundation/fonts/quran/';
  var css = document.createElement('style');
  css.textContent =
    '@font-face{font-family:qsn;src:url(' + FONTS + 'surah-names/v1/sura_names.woff2) format("woff2");font-display:block}' +
    '@font-face{font-family:quh;src:url(' + FONTS + 'hafs/uthmanic_hafs/UthmanicHafs1Ver18.woff2) format("woff2");font-display:block}' +
    '.rd{--qbg:#fffdf7;position:fixed;left:0;right:0;top:0;bottom:var(--rd-bottom,120px);z-index:20;background:var(--bg,#f2f2f7);display:flex;flex-direction:column;' +
    'transform:translateY(-100%);transition:transform .32s cubic-bezier(.32,.72,0,1)}' +
    ':root[data-theme="dark"] .rd{--qbg:#121212}' +
    '@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) .rd{--qbg:#121212}}' +
    '.rd.open{transform:none}' +
    '.rd-head{display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 8px) 12px 8px 16px;background:var(--cell);border-bottom:.5px solid var(--sep)}' +
    '.rd-head .ti{flex:1;min-width:0}.rd-head b{display:block;font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rd-head span{font-size:12px;color:var(--label2)}' +
    '.rd-view{display:flex;background:var(--fill);border-radius:9px;padding:2px;flex:none}' +
    '.rd-view button{min-height:32px;padding:0 12px;border-radius:7px;font-size:13px;font-weight:500;color:var(--label2)}' +
    '.rd-view button[aria-pressed="true"]{background:var(--cell);color:var(--label);font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,.12)}' +
    '.rd-x{min-width:44px;height:44px;border-radius:22px;display:grid;place-items:center;font-size:15px;font-weight:600;color:var(--accent);flex:none}' +
    '.rd-body{flex:1;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}' +
    '.rd-body.mus{scroll-snap-type:y mandatory}' +
    /* a muṣḥaf page */
    '.qpw{height:100%;display:flex;align-items:center;justify-content:center;scroll-snap-align:start;padding:8px 0;box-sizing:border-box}' +
    '.qp{background:var(--qbg);color:var(--label);border-radius:6px;box-shadow:0 0 0 .5px var(--sep),0 1px 3px rgba(0,0,0,.06);padding:.55em .7em .3em;box-sizing:border-box}' +
    '.qp .ln{height:1.86em;display:flex;align-items:center;justify-content:center;direction:rtl;white-space:nowrap;gap:.18em}' +
    '.qp .ln.j{justify-content:space-between;gap:0}' +
    /* sūrah heading: "سورة" on the right, then the name — two glyphs from the sūrah-names font, laid out right to left */
    '.sh{display:flex;flex-direction:row;direction:rtl;justify-content:center;align-items:center;gap:.32em;font-family:qsn;line-height:1;white-space:nowrap}' +
    '.qp .ln.h{font-size:1.3em;height:1.6em}' +
    '.qp .ln.b{font-family:quh;font-size:.9em;height:2.06em}' +
    '.qp .no{text-align:center;font:12px/2.2 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--label2)}' +
    /* words, in both views */
    '.qw{border-radius:.18em;cursor:pointer;transition:background .2s,color .2s;padding:0 .02em}' +
    '.qw.on{background:var(--accent-soft);color:var(--accent)}' +
    '.lit{color:var(--accent)}' +
    /* text view: the same muṣḥaf letters, large, flowing */
    '.qt{max-width:980px;margin:0 auto;padding:18px 16px 60px;color:var(--label);direction:rtl;text-align:justify;text-align-last:center;font-size:clamp(30px,7.2vw,52px);line-height:2.15}' +
    '.qt .th{font-size:1.25em;padding:.25em 0 .2em}' +
    '.qt .tb{display:block;text-align:center;font-family:quh;font-size:.85em;margin-bottom:.2em}' +
    '.rd-tip{font:12px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--label2);text-align:center;margin:6px 16px 18px;text-wrap:pretty;direction:ltr}' +
    '.rd-none{font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--label2);text-align:center;padding:40px 10px}' +
    '@media (prefers-reduced-motion: reduce){.rd{transition:none}.qw{transition:none}}';
  document.head.appendChild(css);

  var el = document.createElement('div');
  el.className = 'rd'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="rd-head"><div class="ti"><b id="rdT"></b><span>Tap a word to go to its āyah</span></div>' +
    '<div class="rd-view" role="group" aria-label="View"><button data-v="mushaf">Muṣḥaf</button><button data-v="words">Text</button></div>' +
    '<button class="rd-x" id="rdX" aria-label="Close">Close</button></div><div class="rd-body" id="rdB"></div>';
  document.body.appendChild(el);
  var body = el.querySelector('#rdB');

  var view = 'mushaf'; try { view = localStorage.getItem('qs:view') || 'mushaf'; } catch (e) {}
  var num = 0, cur = '', userScroll = 0, INDEX = null, BAS = '', pages = {}, fontsAsked = {};
  body.addEventListener('touchstart', function () { userScroll = Date.now(); }, { passive: true });
  body.addEventListener('wheel', function () { userScroll = Date.now(); }, { passive: true });
  el.querySelector('#rdX').onclick = function () { Follow.close(); };
  el.querySelectorAll('[data-v]').forEach(function (b) {
    b.onclick = function () { view = b.getAttribute('data-v'); try { localStorage.setItem('qs:view', view); } catch (e) {} mark(); if (num) draw(); };
  });
  function mark() { el.querySelectorAll('[data-v]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === view); }); }
  mark();

  function json(u) { return fetch(BASE + u).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  function pageFont(pg) {                     // each page has its own muṣḥaf font
    if (!fontsAsked[pg]) {
      fontsAsked[pg] = 1;
      var s = document.createElement('style');
      s.textContent = '@font-face{font-family:p' + pg + ';src:url(' + FONTS + 'hafs/v2/woff2/p' + pg + '.woff2) format("woff2");font-display:block}';
      document.head.appendChild(s);
    }
    return document.fonts ? document.fonts.load('20px p' + pg) : Promise.resolve();
  }
  function getPage(pg) { return pages[pg] ? Promise.resolve(pages[pg]) : json('qpc/' + ('00' + pg).slice(-3) + '.json').then(function (d) { pages[pg] = d; return d; }); }
  function fit() {
    var p = document.getElementById('player');
    if (p) document.documentElement.style.setProperty('--rd-bottom', p.offsetHeight + 'px');
  }
  window.addEventListener('resize', function () { fit(); if (num && view === 'mushaf') sizePages(); });

  function word(w, pg) {
    return '<span class="qw" data-s="' + w[1] + '" data-a="' + w[2] + '" style="font-family:p' + pg + '">' + w[0] + '</span>';
  }
  function heading(n) { return '<span>surah</span><span>' + ('00' + n).slice(-3) + '</span>'; }
  // One card per muṣḥaf page, holding only this sūrah's lines (its own line breaks kept);
  // the first card opens with the sūrah's heading and the basmala, as the apps show it.
  function pageHtml(d, n, first) {
    var rows = [];
    if (first) {
      rows.push('<div class="ln h sh">' + heading(n) + '</div>');
      if (n !== 1 && n !== 9) rows.push('<div class="ln b" data-bs="' + n + '">' + BAS + '</div>');
    }
    d.l.forEach(function (x) {
      if (x[1] !== 'w') return;
      var ws = x[2].filter(function (w) { return w[1] === n; });
      if (ws.length) rows.push('<div class="ln w">' + ws.map(function (w) { return word(w, d.p); }).join('') + '</div>');
    });
    if (rows.length === (first ? (n !== 1 && n !== 9 ? 2 : 1) : 0)) return '';
    return '<div class="qpw"><div class="qp" data-p="' + d.p + '">' + rows.join('') + '<div class="no">' + d.p + '</div></div></div>';
  }
  // Fit each page to the screen: as large as possible while the whole page shows.
  function sizePages() {
    var W = body.clientWidth - 16, H = body.clientHeight - 16;
    body.querySelectorAll('.qp').forEach(function (p) {
      p.style.fontSize = '20px'; p.style.width = 'auto';
      p.querySelectorAll('.ln').forEach(function (l) { l.classList.remove('j'); });
      var widest = 0, lines = p.querySelectorAll('.ln.w');
      lines.forEach(function (l) { var w = 0; l.querySelectorAll('.qw').forEach(function (s) { w += s.getBoundingClientRect().width; }); l._w = w; if (w > widest) widest = w; });
      var padX = 20 * 1.4, h20 = p.getBoundingClientRect().height;
      var f = Math.max(12, Math.min(20 * (W - padX * 1.05) / (widest * 1.04 + padX), 20 * H / h20, 60));
      p.style.fontSize = f.toFixed(2) + 'px';
      p.style.width = ((widest * 1.04 + padX) * f / 20) + 'px';
      lines.forEach(function (l) { if (l._w > widest * 0.8) l.classList.add('j'); });   // full lines edge to edge; short last lines centred
    });
  }
  function draw() {
    var n = num;
    var want = (INDEX && INDEX[n]) || [];
    if (!want.length) { body.className = 'rd-body'; body.innerHTML = '<div class="rd-none">The muṣḥaf for this sūrah is not on here yet. Listen and repeat with the children.</div>'; return; }
    body.innerHTML = '<div class="rd-none">Loading the muṣḥaf…</div>';
    Promise.all(want.map(function (pg) { return getPage(pg); })).then(function (ds) {
      return Promise.all(want.map(pageFont).concat([document.fonts ? document.fonts.load('20px qsn') : 0, document.fonts ? document.fonts.load('20px quh') : 0])).then(function () { return ds; });
    }).then(function (ds) {
      if (num !== n) return;
      cur = '';
      if (view === 'mushaf') {
        body.className = 'rd-body mus';
        var started = false;
        body.innerHTML = ds.map(function (d) { var h = pageHtml(d, n, !started); if (h) started = true; return h; }).join('') + '<p class="rd-tip">The Madinah muṣḥaf · Quran fonts provided by Quran Foundation</p>';
        sizePages();
      } else {
        body.className = 'rd-body';
        var words = [];
        ds.forEach(function (d) { d.l.forEach(function (x) { if (x[1] === 'w') x[2].forEach(function (w) { if (w[1] === n) words.push(word(w, d.p)); }); }); });
        body.innerHTML = '<div class="qt"><div class="th sh">' + heading(n) + '</div>' +
          (n !== 1 && n !== 9 ? '<span class="tb" data-bs="' + n + '">' + BAS + '</span>' : '') + words.join(' ') + '</div>' +
          '<p class="rd-tip">Quran fonts provided by Quran Foundation</p>';
      }
      body.scrollTop = 0;
      body.querySelectorAll('.qw').forEach(function (s) {
        s.addEventListener('click', function () {
          if (+s.getAttribute('data-s') === (window.Recite && Recite.surah())) { userScroll = 0; Recite.go(+s.getAttribute('data-a') - 1); }
        });
      });
      tick(true);
    }).catch(function () { if (num === n) body.innerHTML = '<div class="rd-none">The muṣḥaf could not load. Check the signal and try again.</div>'; });
  }
  function tick(force) {
    if (!num || !window.Recite) return;
    var i = Recite.ayah(), s = Recite.surah(), key = s + ':' + i;
    if (key === cur && force !== true) return;
    cur = key;
    body.querySelectorAll('.qw.on').forEach(function (w) { w.classList.remove('on'); });
    body.querySelectorAll('.lit').forEach(function (w) { w.classList.remove('lit'); });
    var first = null;
    if (i >= 0) body.querySelectorAll('.qw[data-s="' + s + '"][data-a="' + (i + 1) + '"]').forEach(function (w) { w.classList.add('on'); if (!first) first = w; });
    else if (i === -1) { first = body.querySelector('[data-bs="' + s + '"]'); if (first) first.classList.add('lit'); }
    if (first && el.classList.contains('open') && Date.now() - userScroll > 4000) {
      var r = first.getBoundingClientRect(), b = body.getBoundingClientRect();
      if (r.top < b.top + 20 || r.bottom > b.bottom - 20) {
        if (view === 'mushaf') { var pw = first.closest('.qpw'); if (pw) body.scrollTo({ top: pw.offsetTop - body.offsetTop, behavior: 'smooth' }); }
        else body.scrollTo({ top: body.scrollTop + r.top - b.top - b.height / 3, behavior: 'smooth' });
      }
    }
  }
  window.Follow = {
    attach: function () { document.addEventListener('recite-ayah', function () { tick(); }); },
    show: function (n, title) {
      num = n; fit();
      el.querySelector('#rdT').textContent = title || ('Sūrah ' + n);
      el.classList.add('open'); el.setAttribute('aria-hidden', 'false');
      var ready = INDEX ? Promise.resolve() : Promise.all([json('qpc/index.json?v=1'), json('qpc/basmala.json')]).then(function (r) { INDEX = r[0]; BAS = r[1].basmala; });
      ready.then(draw).catch(function () { body.innerHTML = '<div class="rd-none">The muṣḥaf could not load. Check the signal and try again.</div>'; });
    },
    close: function () { el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); },
    isOpen: function () { return el.classList.contains('open'); }
  };

  /* Recite: the with-children recording cut into one file per āyah (everyayah.com, Minshawy_Teacher_128kbps).
     Plays the basmala, then each āyah in turn; the next file is fetched early so the gap is tiny. */
  var EA = 'https://everyayah.com/data/Minshawy_Teacher_128kbps/';
  var pre = new Audio(); pre.preload = 'auto';
  var R = { n: 0, count: 0, i: -1, list: [], a: null };
  function file(n, ay) { return EA + ('00' + n).slice(-3) + ('00' + ay).slice(-3) + '.mp3'; }
  function fire(name, detail) { document.dispatchEvent(new CustomEvent(name, { detail: detail })); }
  function setTrack(k, go) {
    R.k = k; R.i = R.list[k][0];
    R.a.src = R.list[k][1];
    if (R.list[k + 1]) pre.src = R.list[k + 1][1];
    fire('recite-ayah', { i: R.i, k: k, of: R.count });
    progress();
    if (go) R.a.play().catch(function () {});
  }
  function progress() {
    var a = R.a, part = a && a.duration ? Math.min(1, a.currentTime / a.duration) : 0;
    fire('recite-progress', { f: R.list.length ? (R.k + part) / R.list.length : 0, i: R.i, of: R.count });
  }
  window.Recite = {
    attach: function (audio) {
      R.a = audio;
      audio.addEventListener('timeupdate', progress);
      audio.addEventListener('ended', function () {
        if (R.k < R.list.length - 1) setTrack(R.k + 1, true); else fire('recite-end', { n: R.n });
      });
    },
    load: function (n, count, go) {      // sūrah n with `count` āyāt; basmala first except al-Fātiḥah and at-Tawbah
      R.n = n; R.count = count; R.list = [];
      if (n !== 1 && n !== 9) R.list.push([-1, file(1, 1)]);
      for (var k = 1; k <= count; k++) R.list.push([k - 1, file(n, k)]);
      setTrack(0, go);
    },
    play: function () { if (R.a) R.a.play().catch(function () {}); },
    go: function (i) { var k = R.list.findIndex(function (x) { return x[0] === i; }); if (k >= 0) setTrack(k, true); },
    seek: function (f) { if (!R.list.length) return; setTrack(Math.min(R.list.length - 1, Math.max(0, Math.floor(f * R.list.length))), !R.a.paused); },
    ayah: function () { return R.list.length ? R.i : -2; },
    surah: function () { return R.n; }
  };
})();
