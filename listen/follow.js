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
    '.mp-no{text-align:center;font:12px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--label2);margin:-8px 0 14px}' +
    '.mp{position:relative;width:min(100%,520px);aspect-ratio:345/550;margin:0 auto 12px;background:#fffdf8;border-radius:6px;box-shadow:0 0 0 .5px var(--sep)}' +
    '.mp img{position:absolute;inset:0;width:100%;height:100%;display:block}' +
    '.mp svg{position:absolute;inset:0;width:100%;height:100%}' +
    '.mp polygon{fill:transparent;cursor:pointer;transition:fill .25s}' +
    '.mp polygon.on{fill:rgba(31,111,209,.22)}' +
    ':root[data-theme="dark"] .mp{background:#141416}:root[data-theme="dark"] .mp img{filter:invert(1) hue-rotate(180deg) brightness(.92)}' +
    ':root[data-theme="dark"] .mp polygon.on{fill:rgba(91,155,232,.32)}' +
    '@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) .mp{background:#141416}:root:not([data-theme="light"]) .mp img{filter:invert(1) hue-rotate(180deg) brightness(.92)}:root:not([data-theme="light"]) .mp polygon.on{fill:rgba(91,155,232,.32)}}' +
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
    '<div class="rd-view" role="group" aria-label="View"><button data-v="mushaf">Muṣḥaf</button><button data-v="words">Word by word</button></div>' +
    '<button class="rd-x" id="rdX" aria-label="Close the text">Close</button></div><div class="rd-body" id="rdB"></div>';
  document.body.appendChild(el);

  var AN = '٠١٢٣٤٥٦٧٨٩';
  var ar = function (n) { return String(n).replace(/\d/g, function (d) { return AN[d]; }); };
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
    if (!data || !au) return;
    var t = au.currentTime, i = -1, w = -1;
    if (data.e && data.e.length) {            // the last word heard at or before now
      var lo = 0, hi = data.e.length - 1, f = -1;
      while (lo <= hi) { var mid = (lo + hi) >> 1; if (data.e[mid][0] <= t) { f = mid; lo = mid + 1; } else hi = mid - 1; }
      if (f >= 0) { i = data.e[f][1]; w = data.e[f][2]; }
    } else if (data.t) {
      for (var k = 0; k < data.t.length; k++) { if (t >= data.t[k]) i = k; else break; }
    }
    if (view === 'words') {
      var key = i + ':' + w;
      if (key !== curW) {
        curW = key;
        var old = body.querySelector('.rd-w.on'); if (old) old.classList.remove('on');
        var nw = body.querySelector('.rd-ay[data-i="' + i + '"] .rd-w[data-k="' + w + '"]'); if (nw) nw.classList.add('on');
      }
    }
    if (i === cur) return;
    cur = i;
    if (view === 'words') {
      body.querySelectorAll('.rd-ay').forEach(function (s) { s.classList.toggle('on', +s.getAttribute('data-i') === i); });
      inView(body.querySelector('.rd-ay.on'));
    } else {
      body.querySelectorAll('.mp polygon').forEach(function (s) { s.classList.toggle('on', +s.getAttribute('data-i') === i); });
      inView(body.querySelector('.mp polygon.on'));
    }
  }
  function jump(i) { if (!au || !data.t || i < 0) return; au.currentTime = data.t[i] + 0.05; userScroll = 0; au.play().catch(function () {}); }
  function draw(d) {
    data = d; cur = -2; curW = '';
    var html = '';
    if (view === 'mushaf' && d.p) {
      var pages = [];
      d.p.forEach(function (x) { if (x && pages.indexOf(x[0]) < 0) pages.push(x[0]); });
      html = pages.map(function (pg) {
        var polys = d.p.map(function (x, i) { return x && x[0] === pg ? '<polygon data-i="' + i + '" points="' + x[1] + '"><title>Āyah ' + (i + 1) + '</title></polygon>' : ''; }).join('');
        return '<div class="mp"><img src="' + PAGES + ('00' + pg).slice(-3) + '.svg" alt="Muṣḥaf page ' + pg + '" loading="lazy"><svg viewBox="0 0 345 550" aria-hidden="false">' + polys + '</svg></div><div class="mp-no">Page ' + pg + '</div>';
      }).join('') + '<p class="rd-tip">The Madinah muṣḥaf. The āyah being recited is lit; Shaykh al-Minshāwī reads each part and the children repeat it.</p>';
    } else {
      var bas = d.b ? '<span class="rd-ay rd-bas" data-i="-1">' + (d.bg || d.b.split(' ')).map(function (w, k) { return '<span class="rd-w" data-k="' + k + '">' + w + '</span>'; }).join(' ') + '</span>' : '';
      html = '<div class="rd-in" dir="rtl" lang="ar">' + bas +
        d.a.map(function (x, i) {
          var words = d.g ? d.g[i].map(function (w, k) { return '<span class="rd-w" data-k="' + k + '">' + w + '</span>'; }).join(' ') : x;
          return '<span class="rd-ay" data-i="' + i + '">' + words + ' <span class="rd-n">﴿' + ar(i + 1) + '﴾</span></span> ';
        }).join('') + '</div><p class="rd-tip">Shaykh al-Minshāwī reads each part and the children repeat it. Each word lights up as it is read.</p>';
    }
    body.innerHTML = html; body.scrollTop = 0;
    body.querySelectorAll('.rd-ay, .mp polygon').forEach(function (s) { s.addEventListener('click', function () { jump(+s.getAttribute('data-i')); }); });
    tick();
  }
  window.Follow = {
    attach: function (audio) { au = audio; au.addEventListener('timeupdate', tick); au.addEventListener('seeked', tick); },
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
})();
