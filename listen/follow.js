/* Read along, in two views:
   - Muṣḥaf: the Madinah muṣḥaf pages (ʿUthmān Ṭāhā's script, served by mp3quran.net), the āyah being recited lit on the page;
   - Word by word: the text with the āyah shaded and the word being recited lit.
   Timings: text/NNN.json {b, bg (basmala words), a, g (words per āyah), t (āyah starts), e ([time, āyah, word]), p ([page, outline] per āyah)},
   made from the recording itself. Used by /listen/ and /parents/; needs the page's colour tokens. */
(function () {
  var BASE = document.currentScript.src.replace(/follow\.js.*$/, '');
  var PAGES = 'https://www.mp3quran.net/api/quran_pages_svg/';
  var font = document.createElement('link');
  font.rel = 'stylesheet'; font.href = 'https://fonts.googleapis.com/css2?family=Amiri+Quran&display=swap';
  document.head.appendChild(font);
  var css = document.createElement('style');
  css.textContent =
    '.rd{position:fixed;left:0;right:0;top:0;bottom:var(--rd-bottom,120px);z-index:20;background:var(--cell);display:flex;flex-direction:column;' +
    'transform:translateY(-100%);transition:transform .32s cubic-bezier(.32,.72,0,1);box-shadow:0 1px 0 var(--sep)}' +
    '.rd.open{transform:none}' +
    '.rd-head{display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 10px) 12px 8px 16px;border-bottom:.5px solid var(--sep)}' +
    '.rd-head .ti{flex:1;min-width:0}.rd-head b{display:block;font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rd-head span{font-size:12px;color:var(--label2)}' +
    '.rd-view{display:flex;background:var(--fill);border-radius:9px;padding:2px;flex:none}' +
    '.rd-view button{min-height:32px;padding:0 10px;border-radius:7px;font-size:13px;font-weight:500;color:var(--label2)}' +
    '.rd-view button[aria-pressed="true"]{background:var(--bg);color:var(--label);font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,.12)}' +
    '.rd-x{min-width:44px;height:44px;border-radius:22px;display:grid;place-items:center;font-size:15px;font-weight:600;color:var(--accent);flex:none}' +
    '.rd-body{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:16px 14px 40px;-webkit-overflow-scrolling:touch}' +
    /* muṣḥaf pages */
    '.mpw{width:min(100%,540px);margin:0 auto 18px;background:var(--pg,#fbf6e9);padding:8px 10px 6px;border-radius:3px;' +
    'box-shadow:inset 0 0 0 1.6px var(--gold),inset 0 0 0 4.5px var(--pg,#fbf6e9),inset 0 0 0 5.4px var(--gold),0 1px 4px rgba(0,0,0,.10)}' +
    '.mp-top,.mp-foot{display:flex;justify-content:space-between;align-items:center;font-family:"Amiri Quran","Amiri",serif;color:var(--gold-ink);font-size:14px;padding:2px 10px;direction:rtl}' +
    '.mp-foot{justify-content:center;padding:0 0 2px}' +
    '.mp-foot span{display:inline-grid;place-items:center;min-width:38px;height:30px;padding:0 6px;border-radius:15px;border:1.2px solid var(--gold);box-shadow:inset 0 0 0 2px var(--pg,#fbf6e9),inset 0 0 0 2.6px var(--gold);font-size:14px}' +
    '.mp-no{text-align:center;font:12px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--label2);margin:-8px 0 14px}' +
    '.mp{position:relative;width:100%;aspect-ratio:345/550;margin:2px 0}' +
    '.mp svg.under{z-index:0}.mp img{z-index:1}.mp svg.over{z-index:2}' +
    '.rd{--gold:#b38d4a;--gold-ink:#8a6a2f;--gold-soft:rgba(193,154,86,.16);--pg:#fbf6e9;--ink:#1f1a14}' +
    '.mp img{position:absolute;inset:0;width:100%;height:100%;display:block}' +
    '.mp .ros circle.f{fill:var(--pg)}.mp .ros .g{fill:var(--gold)}.mp .ros .r{fill:none;stroke:var(--gold)}.mp .ros text{fill:var(--ink);font-family:"Amiri Quran","Amiri",serif}' +
    '.mp .car .b{fill:var(--gold-soft);stroke:var(--gold)}.mp .car .l{fill:none;stroke:var(--gold)}.mp .car .g{fill:var(--gold)}' +
    '.mp svg{position:absolute;inset:0;width:100%;height:100%}' +
    '.mp .ros{pointer-events:none}' +
    '.mp polygon{fill:transparent;cursor:pointer;transition:fill .25s}' +
    '.mp polygon.on{fill:rgba(31,111,209,.22)}' +
    ':root[data-theme="dark"] .rd{--pg:#17150f;--ink:#efe6d2;--gold:#c9a464;--gold-ink:#d4b47a;--gold-soft:rgba(201,164,100,.14)}:root[data-theme="dark"] .mp img{filter:invert(1) hue-rotate(180deg) brightness(.92)}' +
    ':root[data-theme="dark"] .mp polygon.on{fill:rgba(91,155,232,.32)}' +
    '@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) .rd{--pg:#17150f;--ink:#efe6d2;--gold:#c9a464;--gold-ink:#d4b47a;--gold-soft:rgba(201,164,100,.14)}:root:not([data-theme="light"]) .mp img{filter:invert(1) hue-rotate(180deg) brightness(.92)}:root:not([data-theme="light"]) .mp polygon.on{fill:rgba(91,155,232,.32)}}' +
    /* word by word */
    '.rd-in{max-width:720px;margin:0 auto;font-family:"Amiri Quran","Amiri","Noto Naskh Arabic",serif;font-size:clamp(26px,6.4vw,34px);line-height:2.35;color:var(--label);text-align:justify;text-align-last:center}' +
    '.rd-bas{display:block;text-align:center;margin-bottom:6px;color:var(--label2)}' +
    '.rd-ay{border-radius:10px;padding:2px 4px;cursor:pointer;transition:background .25s;-webkit-box-decoration-break:clone;box-decoration-break:clone}' +
    '.rd-ay.on{background:var(--accent-soft)}' +
    '.rd-w{border-radius:8px;transition:color .12s,background .12s}' +
    '.rd-w.on{color:#fff;background:var(--accent);padding:0 .12em}' +
    '.rd-n{font-family:"Amiri Quran","Amiri",serif;color:var(--label2);font-size:.8em;white-space:nowrap}' +
    '.rd-ay.on .rd-n{color:var(--accent)}' +
    '.rd-tip{font:13px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--label2);text-align:center;margin:18px 0 0;text-wrap:pretty}' +
    '.rd-none{font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--label2);text-align:center;padding:40px 10px}' +
    '@media (prefers-reduced-motion: reduce){.rd{transition:none}.rd-ay,.mp polygon{transition:none}}';
  document.head.appendChild(css);

  var el = document.createElement('div');
  el.className = 'rd'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="rd-head"><div class="ti"><b id="rdT"></b><span>Tap an āyah to go to it</span></div>' +
    '<div class="rd-view" role="group" aria-label="View"><button data-v="mushaf">Muṣḥaf</button><button data-v="words">Text</button></div>' +
    '<button class="rd-x" id="rdX" aria-label="Close the text">Close</button></div><div class="rd-body" id="rdB"></div>';
  document.body.appendChild(el);

  var AN = '٠١٢٣٤٥٦٧٨٩';
  var ar = function (n) { return String(n).replace(/\d/g, function (d) { return AN[d]; }); };
  var PAGEDATA = null; fetch(BASE + 'text/pages.json?v=1').then(function (r) { return r.json(); }).then(function (d) { PAGEDATA = d; if (data && view === 'mushaf') draw(data); }).catch(function () {});
  var cache = {}, data = null, cur = -2, curW = '', au = null, num = 0, userScroll = 0;
  var view = 'mushaf'; try { view = localStorage.getItem('qs:view') || 'mushaf'; } catch (e) {}
  var body = el.querySelector('#rdB');
  body.addEventListener('touchstart', function () { userScroll = Date.now(); }, { passive: true });
  body.addEventListener('wheel', function () { userScroll = Date.now(); }, { passive: true });
  el.querySelector('#rdX').onclick = function () { Follow.close(); };
  function setView(v) {
    view = v; try { localStorage.setItem('qs:view', v); } catch (e) {}
    el.querySelectorAll('[data-v]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === v); });
    if (data) draw(data);
  }
  el.querySelectorAll('[data-v]').forEach(function (b) { b.onclick = function () { setView(b.getAttribute('data-v')); }; });
  setView(view);

  function fit() {                     // keep the panel above the player bar
    var p = document.getElementById('player');
    if (p) document.documentElement.style.setProperty('--rd-bottom', p.offsetHeight + 'px');
  }
  window.addEventListener('resize', fit);

  function inView(node) {
    if (!node || !el.classList.contains('open') || Date.now() - userScroll < 4000) return;
    var r = node.getBoundingClientRect(), b = body.getBoundingClientRect();
    if (r.top < b.top + 30 || r.bottom > b.bottom - 30) body.scrollTo({ top: body.scrollTop + r.top - b.top - b.height / 3, behavior: 'smooth' });
  }
  function tick() {
    if (!data) return;
    var i = window.Recite ? Recite.ayah() : -2;          // the āyah whose recording is playing (-1 = basmala)
    if (i === cur) return;
    cur = i;
    body.querySelectorAll('.rd-ay').forEach(function (s) { s.classList.toggle('on', +s.getAttribute('data-i') === i); });
    body.querySelectorAll('.mp polygon').forEach(function (s) { s.classList.toggle('on', +s.getAttribute('data-i') === i); });
    inView(body.querySelector(view === 'words' ? '.rd-ay.on' : '.mp polygon.on'));
  }
  function jump(i) { if (!window.Recite || i < -1) return; userScroll = 0; Recite.go(i); }
  function draw(d) {
    data = d; cur = -2; curW = '';
    var html = '';
    if (view === 'mushaf' && d.p) {
      var pages = [];
      d.p.forEach(function (x) { if (x && pages.indexOf(x[0]) < 0) pages.push(x[0]); });
      html = pages.map(function (pg) {
        var P = (PAGEDATA || {})[pg] || {};
        var polys = d.p.map(function (x, i) { return x && x[0] === pg ? '<polygon data-i="' + i + '" points="' + x[1] + '"><title>Āyah ' + (i + 1) + '</title></polygon>' : ''; }).join('');
        // framed sūrah headings, under the page's own lettering
        var heads = (P.h || []).map(function (h) {
          var y = h[0];
          return '<g class="car"><rect class="b" x="30" y="' + (y - 15) + '" width="285" height="30" rx="5" stroke-width=".9"/>' +
            '<rect class="l" x="33.5" y="' + (y - 11.5) + '" width="278" height="23" rx="3.5" stroke-width=".4"/>' +
            '<path class="g" d="M23 ' + y + 'l6-5 6 5-6 5z"/><path class="g" d="M310 ' + y + 'l6-5 6 5-6 5z"/></g>';
        }).join('');
        // ornate āyah markers over the page's plain numbers
        var ros = (P.m || []).map(function (m) {
          var pet = ''; for (var k = 0; k < 8; k++) pet += '<ellipse class="g" rx=".9" ry="1.7" transform="rotate(' + (k * 45) + ') translate(0 -7.3)"/>';
          return '<g class="ros" transform="translate(' + m[0] + ' ' + m[1] + ')"><circle class="f" r="6.3"/><circle class="r" r="6.3" stroke-width=".65"/><circle class="r" r="5" stroke-width=".3"/>' + pet +
            '<text y="2.3" text-anchor="middle" font-size="6.4">' + ar(m[3]) + '</text></g>';
        }).join('');
        var juz = P.j ? 'الجزء ' + ar(P.j) : '';
        return '<div class="mpw"><div class="mp-top"><span>' + (P.n ? P.n[0] : '') + '</span><span>' + juz + '</span></div>' +
          '<div class="mp"><svg class="under" viewBox="0 0 345 550" aria-hidden="true">' + heads + '</svg>' +
          '<img src="' + PAGES + ('00' + pg).slice(-3) + '.svg" alt="Muṣḥaf page ' + pg + '" loading="lazy">' +
          '<svg class="over" viewBox="0 0 345 550">' + polys + ros + '</svg></div>' +
          '<div class="mp-foot"><span>' + ar(pg) + '</span></div></div>';
      }).join('') + '<p class="rd-tip">The Madinah muṣḥaf. The āyah being recited is lit; Shaykh al-Minshāwī reads each part and the children repeat it.</p>';
    } else {
      var bas = d.b ? '<span class="rd-ay rd-bas" data-i="-1">' + (d.bg || d.b.split(' ')).map(function (w, k) { return '<span class="rd-w" data-k="' + k + '">' + w + '</span>'; }).join(' ') + '</span>' : '';
      html = '<div class="rd-in" dir="rtl" lang="ar">' + bas +
        d.a.map(function (x, i) {
          var words = d.g ? d.g[i].map(function (w, k) { return '<span class="rd-w" data-k="' + k + '">' + w + '</span>'; }).join(' ') : x;
          return '<span class="rd-ay" data-i="' + i + '">' + words + ' <span class="rd-n">﴿' + ar(i + 1) + '﴾</span></span> ';
        }).join('') + '</div><p class="rd-tip">Shaykh al-Minshāwī reads each āyah and the children repeat it.</p>';
    }
    body.innerHTML = html; body.scrollTop = 0;
    body.querySelectorAll('.rd-ay, .mp polygon').forEach(function (s) { s.addEventListener('click', function () { jump(+s.getAttribute('data-i')); }); });
    tick();
  }
  window.Follow = {
    attach: function (audio) { au = audio; document.addEventListener('recite-ayah', tick); },
    show: function (n, title) {        // load (once) and open the text for sūrah n
      num = n; fit();
      el.querySelector('#rdT').textContent = title || ('Sūrah ' + n);
      el.classList.add('open'); el.setAttribute('aria-hidden', 'false');
      if (cache[n]) return draw(cache[n]);
      data = null; body.innerHTML = '<div class="rd-none">Loading…</div>';
      fetch(BASE + 'text/' + ('00' + n).slice(-3) + '.json?v=3').then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (d) { cache[n] = d; if (num === n) draw(d); })
        .catch(function () { if (num === n) body.innerHTML = '<div class="rd-none">The text for this sūrah is not on here yet. Listen and repeat with the children.</div>'; });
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
