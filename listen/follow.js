/* Read along: the sūrah's text, with the āyah being recited highlighted and kept in view.
   Timings come from text/NNN.json ({b: basmala, a: [āyāt], t: [start seconds]}), made from the recording itself.
   Used by /listen/ and /parents/. Needs the page's colour tokens (--cell, --label, --label2, --accent, --accent-soft, --sep). */
(function () {
  var BASE = document.currentScript.src.replace(/follow\.js.*$/, '');
  var font = document.createElement('link');
  font.rel = 'stylesheet'; font.href = 'https://fonts.googleapis.com/css2?family=Amiri+Quran&display=swap';
  document.head.appendChild(font);
  var css = document.createElement('style');
  css.textContent =
    '.rd{position:fixed;left:0;right:0;top:0;bottom:var(--rd-bottom,120px);z-index:20;background:var(--cell);display:flex;flex-direction:column;' +
    'transform:translateY(-100%);transition:transform .32s cubic-bezier(.32,.72,0,1);box-shadow:0 1px 0 var(--sep)}' +
    '.rd.open{transform:none}' +
    '.rd-head{display:flex;align-items:center;gap:12px;padding:calc(env(safe-area-inset-top,0px) + 12px) 16px 10px;border-bottom:.5px solid var(--sep)}' +
    '.rd-head div{flex:1;min-width:0}.rd-head b{display:block;font-size:17px}.rd-head span{font-size:13px;color:var(--label2)}' +
    '.rd-x{width:44px;height:44px;border-radius:22px;display:grid;place-items:center;font-size:15px;font-weight:600;color:var(--accent)}' +
    '.rd-body{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:18px 18px 40px;-webkit-overflow-scrolling:touch}' +
    '.rd-in{max-width:720px;margin:0 auto;font-family:"Amiri Quran","KFGQPC Uthmanic Script HAFS","Amiri","Noto Naskh Arabic",serif;font-size:clamp(26px,6.4vw,34px);line-height:2.35;color:var(--label);text-align:justify;text-align-last:center}' +
    '.rd-bas{text-align:center;margin-bottom:6px;color:var(--label2)}' +
    '.rd-ay{border-radius:10px;padding:2px 4px;cursor:pointer;transition:background .25s,color .25s;-webkit-box-decoration-break:clone;box-decoration-break:clone}' +
    '.rd-ay.on{background:var(--accent-soft)}' +
    '.rd-w{border-radius:8px;transition:color .12s,background .12s}' +
    '.rd-w.on{color:#fff;background:var(--accent);padding:0 .12em}' +
    '.rd-n{font-family:"Amiri Quran","Amiri",serif;color:var(--label2);font-size:.8em;white-space:nowrap}' +
    '.rd-ay.on .rd-n{color:var(--accent)}' +
    '.rd-tip{font:13px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--label2);text-align:center;margin:22px 0 0}' +
    '.rd-none{font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--label2);text-align:center;padding:40px 10px}' +
    '@media (prefers-reduced-motion: reduce){.rd{transition:none}.rd-ay{transition:none}}';
  document.head.appendChild(css);

  var el = document.createElement('div');
  el.className = 'rd'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="rd-head"><div><b id="rdT"></b><span id="rdS">Follow along · tap an āyah to go to it</span></div><button class="rd-x" id="rdX" aria-label="Close the text">Close</button></div><div class="rd-body" id="rdB"></div>';
  document.body.appendChild(el);

  var AN = '٠١٢٣٤٥٦٧٨٩';
  var ar = function (n) { return String(n).replace(/\d/g, function (d) { return AN[d]; }); };
  var cache = {}, data = null, cur = -2, curW = '', au = null, num = 0, userScroll = 0;
  var body = el.querySelector('#rdB');
  body.addEventListener('touchstart', function () { userScroll = Date.now(); }, { passive: true });
  body.addEventListener('wheel', function () { userScroll = Date.now(); }, { passive: true });
  el.querySelector('#rdX').onclick = function () { Follow.close(); };

  function fit() {                     // keep the panel above the player bar
    var p = document.getElementById('player');
    if (p) document.documentElement.style.setProperty('--rd-bottom', p.offsetHeight + 'px');
  }
  window.addEventListener('resize', fit);

  function tick() {
    if (!data || !au || !data.t) return;
    var t = au.currentTime, i = -1, w = -1;
    if (data.e && data.e.length) {            // word by word: the last word heard at or before now
      var lo = 0, hi = data.e.length - 1, f = -1;
      while (lo <= hi) { var mid = (lo + hi) >> 1; if (data.e[mid][0] <= t) { f = mid; lo = mid + 1; } else hi = mid - 1; }
      if (f >= 0) { i = data.e[f][1]; w = data.e[f][2]; }
    } else {
      for (var k = 0; k < data.t.length; k++) { if (t >= data.t[k]) i = k; else break; }
    }
    var key = i + ':' + w;
    if (key !== curW) {
      curW = key;
      var old = body.querySelector('.rd-w.on'); if (old) old.classList.remove('on');
      var nw = body.querySelector('.rd-ay[data-i="' + i + '"] .rd-w[data-k="' + w + '"]'); if (nw) nw.classList.add('on');
    }
    if (i === cur) return;
    cur = i;
    body.querySelectorAll('.rd-ay').forEach(function (s) { s.classList.toggle('on', +s.getAttribute('data-i') === i); });
    var on = body.querySelector('.rd-ay.on');
    if (on && el.classList.contains('open') && Date.now() - userScroll > 4000) {
      var r = on.getBoundingClientRect(), b = body.getBoundingClientRect();
      if (r.top < b.top + 40 || r.bottom > b.bottom - 40) body.scrollTo({ top: body.scrollTop + r.top - b.top - b.height / 3, behavior: 'smooth' });
    }
  }
  function draw(d) {
    data = d; cur = -2; curW = '';
    var html = '<div class="rd-in" dir="rtl" lang="ar">' + (d.b ? '<div class="rd-bas">' + d.b + '</div>' : '') +
      d.a.map(function (x, i) {
        var words = d.g ? d.g[i].map(function (w, k) { return '<span class="rd-w" data-k="' + k + '">' + w + '</span>'; }).join(' ') : x;
        return '<span class="rd-ay" data-i="' + i + '">' + words + ' <span class="rd-n">﴿' + ar(i + 1) + '﴾</span></span> ';
      }).join('') + '</div>' +
      '<p class="rd-tip">Shaykh al-Minshāwī reads each part and the children repeat it.</p>';
    body.innerHTML = html; body.scrollTop = 0;
    body.querySelectorAll('.rd-ay').forEach(function (s) {
      s.onclick = function () { if (!au || !data.t) return; au.currentTime = data.t[+s.getAttribute('data-i')] + 0.05; userScroll = 0; au.play().catch(function () {}); };
    });
    tick();
  }
  window.Follow = {
    attach: function (audio) { au = audio; au.addEventListener('timeupdate', tick); au.addEventListener('seeked', tick); },
    show: function (n, title) {        // load (once) and open the text for sūrah n
      num = n; fit();
      el.querySelector('#rdT').textContent = title || ('Sūrah ' + n);
      el.classList.add('open'); el.setAttribute('aria-hidden', 'false');
      if (cache[n]) return draw(cache[n]);
      data = null; body.innerHTML = '<div class="rd-none">Loading the text…</div>';
      fetch(BASE + 'text/' + ('00' + n).slice(-3) + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (d) { cache[n] = d; if (num === n) draw(d); })
        .catch(function () { if (num === n) body.innerHTML = '<div class="rd-none">The text for this sūrah is not on here yet. Listen and repeat with the children.</div>'; });
    },
    close: function () { el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); document.dispatchEvent(new Event('follow-closed')); },
    isOpen: function () { return el.classList.contains('open'); },
    has: function (n) { return !!(window.FOLLOW_SURAHS && window.FOLLOW_SURAHS.indexOf(n) >= 0); }
  };
})();
