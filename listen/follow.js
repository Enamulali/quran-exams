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
    '.rd{touch-action:pinch-zoom;overscroll-behavior:contain}html.rd-lock,html.rd-lock body{overflow:hidden}' +
    '.rd-head{display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 8px) 12px 8px 16px;background:var(--cell);border-bottom:.5px solid var(--sep)}' +
    '.rd-head .ti{flex:1;min-width:0;display:flex;align-items:center;gap:2px}.rd-head .ti b{min-width:0;flex:0 1 auto}' +
    '.rd-nv{flex:none;width:34px;height:34px;border:0;border-radius:17px;display:grid;place-items:center;background:none;color:var(--accent);padding:0}.rd-nv[hidden]{display:none}' +
    '#rdT.two .dot{display:none}#rdT.two [lang=ar]{display:block}' +
    '@media (max-width:640px){.rd-head{gap:6px;padding-right:10px}.rd-view button{padding:0 9px}.rd-head .ti b{overflow-wrap:normal;word-break:normal;white-space:normal;font-size:16px;line-height:1.25;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}}' +
    '.rd-nv svg{width:20px;height:20px}.rd-nv:disabled{color:var(--label3,#c7c7cc)}.rd-nv:active:not(:disabled){background:var(--fill)}#rdPrev{margin-left:-8px}' +
    '.rd-head b{display:block;font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.ti2{display:flex;align-items:center;gap:8px;margin-top:3px;min-width:0}' +
    '.tip{font-size:12px;color:var(--label2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.tip{display:none}' +   // no hint line (owner: no grey helper text); Test me shows a toast instead
    '.tstb{flex:none;display:flex;align-items:center;gap:6px;height:40px;padding:0 13px 0 11px;border:0;border-radius:20px;background:var(--fill);color:var(--label);font:600 15px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;white-space:nowrap;transition:background .15s,color .15s,transform .1s}' +
    '.tstb svg{width:20px;height:20px;flex:none}html:not(.rd-lock) #player .tstb{display:none}' +
    '@media (max-width:359px){.tstb span{display:none}.tstb{padding:0 10px}}' +   // the smallest phones: the eye alone
    '.tstb:active{transform:scale(.96)}.tstb[aria-pressed="true"]{background:var(--accent);color:#fff}' +
    /* hidden words: blank bars where the words were; āyah markers stay */
    '.qw.hid{color:transparent!important;background:var(--fill);border-radius:.35em}' +
    '.dp .qw.hid{background:rgba(11,74,116,.11)}' +
    '.bx.hid{background:#e4f2fa;box-shadow:inset 0 0 0 1px rgba(11,74,116,.10);border-radius:.6%}' +
    ':root[data-theme="dark"] .bx.hid{background:#c9dde8}' +
    '@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) .bx.hid{background:#c9dde8}}' +
    '.toast{position:absolute;left:50%;bottom:12px;transform:translate(-50%,8px);max-width:calc(100% - 32px);background:rgba(28,28,30,.92);color:#fff;font-size:14px;line-height:1.35;' +
    'padding:9px 14px;border-radius:12px;text-align:center;opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;z-index:5}' +
    '.toast.show{opacity:1;transform:translate(-50%,0)}' +
    '.rd-view{display:flex;background:var(--fill);border-radius:9px;padding:2px;flex:none}' +
    '.rd-view button{min-height:32px;padding:0 12px;border-radius:7px;font-size:13px;font-weight:500;color:var(--label2)}' +
    '.rd-view button[aria-pressed="true"]{background:var(--cell);color:var(--label);font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,.12)}' +
    ':root[data-theme="dark"] .rd-view button[aria-pressed="true"]{background:#636366}' +
    '@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) .rd-view button[aria-pressed="true"]{background:#636366}}' +
    '.rd-x{min-width:44px;height:44px;border-radius:22px;display:grid;place-items:center;font-size:15px;font-weight:600;color:var(--accent);flex:none}' +
    '.rd-body{flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden}' +
    '.pgr{flex:1;min-height:0;position:relative;overflow:hidden;touch-action:pinch-zoom}' +
    '.trk{display:flex;flex-direction:row-reverse;height:100%;transition:transform .38s cubic-bezier(.32,.72,0,1);will-change:transform}' +
    '.trk.now{transition:none}' +
    '.pnav{flex:none;display:flex;flex-direction:column;align-items:center;gap:0;padding:2px 12px 4px}' +
    '.pnav .pnr{display:flex;align-items:center;gap:6px}' +
    '.pnav button{width:44px;height:36px;border-radius:18px;display:grid;place-items:center;color:var(--accent)}' +
    '.pnav button:disabled{color:var(--label3)}.pnav button svg{width:20px;height:20px}' +
    '.pnav .pc{min-width:96px;text-align:center;font:13px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--label2);font-variant-numeric:tabular-nums}' +
    '.pnav .cr{font:10.5px/1.3 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--label3);text-align:center}' +
    '@media (hover: hover) and (pointer: fine){.pnav button:not(:disabled):hover{background:var(--fill)}}' +
    /* a muṣḥaf page */
    '.qpw{flex:0 0 100%;height:100%;display:flex;align-items:center;justify-content:center;padding:8px;box-sizing:border-box;min-width:0}' +
    '.two .qpw{flex-basis:50%}.two .qpw.r{justify-content:flex-start;padding-left:2px}.two .qpw.l{justify-content:flex-end;padding-right:2px}' +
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
    /* the light-blue Madinah muṣḥaf page: the printed page image, each āyah a box over it */
    '.bp{position:relative;flex:none;border-radius:4px;overflow:hidden;box-shadow:0 0 0 .5px var(--sep),0 1px 4px rgba(0,0,0,.1);background:#fff}' +
    '.bp img{display:block;width:100%;height:100%;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}' +
    '.bx{position:absolute;border-radius:.4%;cursor:pointer;transition:background .2s}' +
    '.bx.on,.bx.lit{background:rgba(255,204,0,.34);mix-blend-mode:multiply}' +
    '.bx.out{background:rgba(255,255,255,.62)}' +
    '.dl{position:absolute;display:flex;flex-direction:row;direction:rtl;align-items:center;justify-content:center;white-space:nowrap;color:#111;line-height:1;pointer-events:none;transform:translateY(-.05em)}' +   /* the font sits its letters a little low */
    '.dl.j{justify-content:space-between}' +
    '.dl .qw{pointer-events:auto;padding:0;border-radius:0}.dp .qw.on{background:none;color:inherit}' +
    '.dhl{position:absolute;border-radius:.4%;background:rgba(255,204,0,.34);mix-blend-mode:multiply;pointer-events:none}' +
    /* our own digital blue page (comparison): the same muṣḥaf letters inside a light-blue frame */
    '.dgf{--pat:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2724%27 height=%2724%27 viewBox=%270 0 24 24%27%3E%3Crect width=%2724%27 height=%2724%27 fill=%27%233a9bd2%27/%3E%3Cpath d=%27M12 3c2.2 3 2.2 6 0 9-2.2-3-2.2-6 0-9zM12 21c-2.2-3-2.2-6 0-9 2.2 3 2.2 6 0 9zM3 12c3-2.2 6-2.2 9 0-3 2.2-6 2.2-9 0zM21 12c-3 2.2-6 2.2-9 0 3-2.2 6-2.2 9 0z%27 fill=%27%23d6f0fb%27/%3E%3Ccircle cx=%2712%27 cy=%2712%27 r=%271.6%27 fill=%27%230b4a74%27/%3E%3Cpath d=%27M0 0l4 4M24 0l-4 4M0 24l4-4M24 24l-4-4%27 stroke=%27%2385cbeb%27 stroke-width=%271.4%27/%3E%3C/svg%3E");background:var(--pat) 0 0/1.25em 1.25em;padding:.95em;border-radius:3px;box-shadow:0 0 0 .14em #0b4a74,inset 0 0 0 .1em #0b4a74,0 2px 8px rgba(0,0,0,.12);flex:none}' +
    '.dgf .qp{background:#e9f5fb;color:#111;border-radius:0;box-shadow:0 0 0 .1em #0b4a74,0 0 0 .26em #e9f5fb,0 0 0 .34em #0b4a74}' +
    '.dgf .qp .ln.h{position:relative;margin:.12em -.3em;height:1.62em;background:var(--pat) 0 0/1.1em 1.1em;box-shadow:inset 0 0 0 .07em #0b4a74;font-size:1em}' +
    '.dgf .qp .ln.h .cart{display:flex;flex-direction:row;direction:rtl;gap:.3em;align-items:center;justify-content:center;height:1.2em;padding:0 1.4em;background:#f3fafe;border:.06em solid #0b4a74;border-radius:1em;font-size:1.22em}' +
    '.dgf .qp .no{color:#0b4a74}' +
    '.dgf .qw.on{background:rgba(255,204,0,.38);color:inherit}' +
    '.dgf .lit{color:#1f6fd1}' +
    ':root[data-theme="dark"] .dgf{filter:brightness(.88)}' +
    '@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) .dgf{filter:brightness(.88)}}' +
    ':root[data-theme="dark"] .bp img{filter:brightness(.86)}' +
    '@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) .bp img{filter:brightness(.86)}}' +
    /* text view: the same muṣḥaf letters, large, flowing */
    '.qt{max-width:980px;margin:0 auto;padding:18px 16px 60px;color:var(--label);direction:rtl;text-align:justify;text-align-last:center;font-size:clamp(30px,7.2vw,52px);line-height:2.15}' +
    '.qt .th{font-size:1.25em;padding:.25em 0 .2em}' +
    '.qt .tb{display:block;text-align:center;font-family:quh;font-size:.85em;margin-bottom:.2em}' +
    '.rd-tip{font:12px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--label2);text-align:center;margin:6px 16px 18px;text-wrap:pretty;direction:ltr}' +
    '.rd-none{font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--label2);text-align:center;padding:40px 10px}' +
    '@media (prefers-reduced-motion: reduce){.rd{transition:none}.qw{transition:none}}';
  document.head.appendChild(css);

  var REP_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12"/><path d="M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/></svg>';
  var el = document.createElement('div');
  el.className = 'rd'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="rd-head"><div class="ti"><button class="rd-nv" id="rdPrev" aria-label="Previous sūrah" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><b id="rdT"></b>' +
    '<button class="rd-nv" id="rdNext" aria-label="Next sūrah" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div>' +
    '<div class="rd-view" role="group" aria-label="View"><button data-v="text">Text</button><button data-v="page">Muṣḥaf</button></div>' +
    '<button class="rd-x" id="rdX" aria-label="Close">Close</button></div>' +
    // one row (owner chose option B, 14 Dec 2026): Āyāt · Repeat āyah · Repeat sūrah, in words
    '<div class="rd-rng"><div class="rg-ay"><button class="rg-rep" id="rgAy" aria-haspopup="dialog" aria-expanded="false"><span id="rgAyT">All āyāt</span><svg class="dn" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>' +
    '<div class="ay-pop" id="ayPop" role="dialog" aria-label="Choose the āyāt"><div class="ay-row">Āyāt <select id="rgFrom" aria-label="From āyah"></select> to <select id="rgTo" aria-label="To āyah"></select></div>' +
    '<button class="ay-all" id="rgAll">Whole sūrah</button></div></div>' +
    '<label class="rg-rep" id="rgRepW"><span id="rgRepT">Repeat āyah</span>' +
    '<select id="rgRep" aria-label="Repeat each āyah"><option value="1">Off</option><option value="5">5 times</option><option value="10">10 times</option><option value="20">20 times</option></select></label>' +
    '<button class="rg-rep" id="rgLoop" aria-pressed="false"><span id="rgLoopT">Repeat sūrah</span></button></div>' +
    '<div class="rd-body" id="rdB"></div>';
  document.body.appendChild(el);
  var body = el.querySelector('#rdB');

  var view = 'text'; try { view = localStorage.getItem('qs:view2') === 'page' ? 'page' : 'text'; } catch (e) {}   // Text = this sūrah on its own (first); Muṣḥaf = the whole printed page
  var MUS = 'digital'; try { MUS = /[?&]mus=real/.test(location.search) ? 'blue' : 'digital'; } catch (e) {}   // owner's choice: the digital page; ?mus=real shows the printed page
  var BINDEX = null, blue = {}, num = 0, cur = '', userScroll = 0, K = 0, PER = 1, NS = 0, INDEX = null, BAS = '', pages = {}, fontsAsked = {};
  el.querySelector('#rdX').onclick = function () { Follow.close(); };
  function fitTitle() {                          // a name too long for one line: English above, Arabic below, no dot
    var tb = el.querySelector('#rdT'); tb.classList.remove('two');
    var a = tb.querySelector('[lang=ar]'), e = tb.firstChild; if (!a || !e) return;
    if (a.getBoundingClientRect().top - e.getBoundingClientRect().top > 4) tb.classList.add('two');
  }
  window.addEventListener('resize', fitTitle);
  el.querySelector('#rdPrev').onclick = function () { if (Follow.nav) Follow.nav.step(-1); };
  el.querySelector('#rdNext').onclick = function () { if (Follow.nav) Follow.nav.step(1); };
  el.querySelectorAll('[data-v]').forEach(function (b) {
    b.onclick = function () { view = b.getAttribute('data-v'); try { localStorage.setItem('qs:view2', view); } catch (e) {} mark(); if (num) draw(); };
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
  window.addEventListener('resize', function () { fit(); if (num) { layout(); if (body.querySelector('.dp')) digitalHi(); } });

  function word(w, pg) {
    return '<span class="qw" data-s="' + w[1] + '" data-a="' + w[2] + '"' + (w[3] ? ' data-e="1"' : '') + ' style="font-family:p' + pg + '">' + w[0] + '</span>';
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
  // The whole printed page: its 15 lines as printed, every sūrah on it (only the sūrah playing lights up)
  function fullPage(d) {
    var rows = [], last = d.p === 1 ? 8 : 15;
    for (var ln = 1; ln <= last; ln++) {
      var x = null;
      for (var k = 0; k < d.l.length; k++) if (d.l[k][0] === ln) { x = d.l[k]; break; }
      var o = !x ? '' : (x[1] === 'w' ? (x[2][0] || [])[1] : x[2]) !== num ? ' oth' : '';   // another sūrah on this page: faded
      if (!x) rows.push('<div class="ln"></div>');
      else if (x[1] === 'h') rows.push(MUS === 'digital' ? '<div class="ln h' + o + '"><span class="cart sh">' + heading(x[2]) + '</span></div>' : '<div class="ln h sh' + o + '">' + heading(x[2]) + '</div>');
      else if (x[1] === 'b') rows.push('<div class="ln b' + o + '" data-bs="' + x[2] + '">' + BAS + '</div>');
      else rows.push('<div class="ln w' + o + '">' + x[2].map(function (w) { return word(w, d.p); }).join('') + '</div>');
    }
    var pg = '<div class="qp" data-p="' + d.p + '">' + rows.join('') + '<div class="no">' + d.p + '</div></div>';
    return '<div class="qpw">' + (MUS === 'digital' ? '<div class="dgf">' + pg + '</div>' : pg) + '</div>';
  }
  function getBlue(pg) { return blue[pg] ? Promise.resolve(blue[pg]) : json('blue/' + ('00' + pg).slice(-3) + '.json?v=4').then(function (d) { blue[pg] = d; return d; }); }
  function bluePage(d) {
    var pc = function (v, of) { return (v / of * 100).toFixed(3) + '%'; };
    var bx = d.b.filter(function (x) { return !d.dd || x[1] === 0; }).map(function (x) {
      var st = 'left:' + pc(x[2], d.w) + ';top:' + pc(x[3], d.h) + ';width:' + pc(x[4] - x[2], d.w) + ';height:' + pc(x[5] - x[3], d.h);
      return x[1] ? '<i class="bx" data-s="' + x[0] + '" data-a="' + x[1] + '" style="' + st + '"></i>' : '<i class="bx" data-bs="' + x[0] + '" style="' + st + '"></i>';
    }).join('');
    var src = 'blue/' + ('00' + d.p).slice(-3) + '.webp?v=4', txt = '';
    if (d.dd) {                                   // digital: repainted page + lettering in the printed places
      src = 'blue/d' + ('00' + d.p).slice(-3) + '.webp?v=4';
      var words = {}; d.q.l.forEach(function (x) { if (x[1] === 'w') words[x[0]] = x[2]; });
      txt = d.dd.lines.map(function (L) {
        var st = 'left:' + pc(L[1], d.w) + ';top:' + pc(L[2], d.h) + ';width:' + pc(L[3] - L[1], d.w) + ';height:' + pc(L[4] - L[2], d.h) + ';font-family:p' + d.p;
        return '<div class="dl" style="' + st + '">' + (words[L[0]] || []).map(function (w) { return '<span class="qw" data-s="' + w[1] + '" data-a="' + w[2] + '"' + (w[3] ? ' data-e="1"' : '') + '>' + w[0] + '</span>'; }).join('') + '</div>';
      }).join('');
    }
    return '<div class="qpw"><div class="bp' + (d.dd ? ' dp' : '') + '" data-p="' + d.p + '" data-r="' + (d.h / d.w) + '"><img src="' + BASE + src + '" alt="Page ' + d.p + '" decoding="async">' + txt + bx + veils(d) + '</div></div>';
  }
  // Other sūrahs on the same page (heading band, basmala and words) sit under a veil of the page's own colour,
  // so only the sūrah being listened to stands out (owner, 14 Dec 2026). Which sūrah owns each line comes from the
  // QPC page data; where each line sits comes from the page's āyah boxes.
  function veils(d) {
    if (!d.q || !d.b || !num) return '';
    var top = {}, bot = {}, x0 = Infinity, x1 = -Infinity;
    d.b.forEach(function (x) {
      var l = x[6]; top[l] = Math.min(top[l] === undefined ? Infinity : top[l], x[3]); bot[l] = Math.max(bot[l] === undefined ? -Infinity : bot[l], x[5]);
      x0 = Math.min(x0, x[2]); x1 = Math.max(x1, x[4]);
    });
    var known = Object.keys(top).map(Number).sort(function (a, b) { return a - b; });
    if (!known.length) return '';
    var gaps = [], hts = known.map(function (l) { return bot[l] - top[l]; }).sort(function (a, b) { return a - b; });
    for (var i = 1; i < known.length; i++) if (known[i] === known[i - 1] + 1) gaps.push(top[known[i]] - top[known[i - 1]]);
    gaps.sort(function (a, b) { return a - b; });
    var step = gaps.length ? gaps[gaps.length >> 1] : d.h * 0.061, lh = hts[hts.length >> 1];
    function lineTop(l) {                       // a line with no box (a heading band): from the nearest line that has one
      if (top[l] !== undefined) return top[l];
      var k = known.reduce(function (a, b) { return Math.abs(b - l) < Math.abs(a - l) ? b : a; });
      return top[k] + (l - k) * step;
    }
    var owner = {}, kind = {};
    d.q.l.forEach(function (x) {
      kind[x[0]] = x[1];
      if (x[1] === 'w') { if (x[2].length) owner[x[0]] = x[2][0][1]; } else owner[x[0]] = x[2];
    });
    var runs = [], run = null;
    for (var ln = 1; ln <= 15; ln++) {
      if (owner[ln] === undefined) { run = null; continue; }
      if (owner[ln] === num) { run = null; continue; }
      if (run && run.s === owner[ln] && run.b === ln - 1) run.b = ln; else runs.push(run = { s: owner[ln], a: ln, b: ln });
    }
    var pad = (step - lh) / 2, pc = function (v, of) { return (v / of * 100).toFixed(3) + '%'; };
    return runs.map(function (r) {
      var y0 = lineTop(r.a) - pad - (kind[r.a] === 'h' ? step * 0.12 : 0), y1 = lineTop(r.b) + (kind[r.b] === 'h' ? step : lh) + pad;
      for (var l = r.a - 1; l >= 1; l--) if (owner[l] !== undefined) { if (owner[l] === num) y0 = Math.max(y0, lineTop(l) + lh + 1); break; }   // never over the sūrah being read
      for (var m = r.b + 1; m <= 15; m++) if (owner[m] !== undefined) { if (owner[m] === num) y1 = Math.min(y1, lineTop(m) - (kind[m] === 'h' ? step * 0.12 : 0) - 1); break; }
      var xa = x0 - d.w * 0.012, xb = x1 + d.w * 0.012;
      return '<i class="veil" data-vs="' + r.s + '" style="left:' + pc(xa, d.w) + ';top:' + pc(y0, d.h) + ';width:' + pc(xb - xa, d.w) + ';height:' + pc(y1 - y0, d.h) + '"></i>';
    }).join('');
  }
  var CHEV = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="' + (d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7') + '"/></svg>'; };
  function mount(slides, credit) {             // pages in a row, first on the right; no scrolling
    NS = slides.length; K = 0;
    body.className = 'rd-body';
    body.innerHTML = '<div class="pgr"><div class="trk now">' + slides.join('') + '</div></div>' +
      '<div class="pnav"><div class="pnr"><button class="nx" aria-label="Next page">' + CHEV(-1) + '</button><span class="pc"></span>' +
      '<button class="pv" aria-label="Previous page">' + CHEV(1) + '</button></div></div>';   // no credit line under the page (owner, 3 Dec 2026)
    body.querySelector('.nx').onclick = function () { userScroll = Date.now(); turn(K + PER); };
    body.querySelector('.pv').onclick = function () { userScroll = Date.now(); turn(K - PER); };
    swipe(body.querySelector('.pgr'));
    layout();
  }
  function layout() {                          // one page, or an open spread when the screen is wide
    var g = body.querySelector('.pgr'); if (!g) return;
    var w = g.clientWidth, h = g.clientHeight;
    PER = NS > 1 && w >= 700 && w > h * 1.12 ? 2 : 1;
    g.classList.toggle('two', PER === 2);
    g.querySelectorAll('.qpw').forEach(function (q, i) { q.classList.toggle('r', i % 2 === 0); q.classList.toggle('l', i % 2 === 1); });
    sizePages(); turn(K, true);
  }
  function turn(k, now) {
    var t = body.querySelector('.trk'); if (!t) return;
    k = Math.max(0, Math.min(k, NS - 1)); k -= k % PER; K = k;
    t.classList.toggle('now', !!now);
    t.style.transform = 'translateX(' + (K * 100 / PER) + '%)';
    var last = Math.min(NS, K + PER), pc = body.querySelector('.pc');
    pc.textContent = NS < 2 ? '' : PER === 2 && last - K === 2 ? 'Pages ' + (K + 1) + '–' + last + ' of ' + NS : 'Page ' + (K + 1) + ' of ' + NS;
    body.querySelector('.nx').disabled = K + PER >= NS; body.querySelector('.pv').disabled = K === 0;
    body.querySelector('.pnav .pnr').style.display = NS > PER ? '' : 'none';
    if (now) { t.offsetWidth; t.classList.remove('now'); }
  }
  function swipe(g) {                          // drag the page with the finger; right = next page (Arabic book)
    var x0 = null, y0 = 0, dx = 0, t = g.querySelector('.trk'), id = null;
    g.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button !== 0) return; x0 = e.clientX; y0 = e.clientY; dx = 0; id = e.pointerId; });
    g.addEventListener('pointermove', function (e) {
      if (x0 === null || e.pointerId !== id) return;
      dx = e.clientX - x0;
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(e.clientY - y0)) {
        t.classList.add('now');
        var edge = (dx > 0 && K + PER >= NS) || (dx < 0 && K === 0) ? 0.3 : 1;      // resist at the first/last page
        t.style.transform = 'translateX(calc(' + (K * 100 / PER) + '% + ' + dx * edge + 'px))';
      }
    });
    var end = function (e) {
      if (x0 === null || e.pointerId !== id) return;
      x0 = null; t.classList.remove('now');
      if (Math.abs(dx) > 50) { userScroll = Date.now(); turn(dx > 0 ? K + PER : K - PER); g.addEventListener('click', stop, true); }
      else turn(K);
    };
    var stop = function (e) { e.stopPropagation(); e.preventDefault(); g.removeEventListener('click', stop, true); };
    g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
  }
  document.addEventListener('keydown', function (e) {
    if (!el.classList.contains('open') || !body.querySelector('.trk')) return;
    if (e.key === 'ArrowLeft') { userScroll = Date.now(); turn(K + PER); }
    else if (e.key === 'ArrowRight') { userScroll = Date.now(); turn(K - PER); }
  });
  // Fit each page to the screen: as large as possible while the whole page (or spread) shows.
  function sizePages() {
    var g = body.querySelector('.pgr') || body;
    var W = g.clientWidth / PER - 16, H = g.clientHeight - 16;
    body.querySelectorAll('.bp').forEach(function (p) {
      var r = +p.getAttribute('data-r'), w = Math.min(W, H / r);
      p.style.width = w + 'px'; p.style.height = (w * r) + 'px';
      if (!p.classList.contains('dp')) return;
      var ls = [].slice.call(p.querySelectorAll('.dl')); p.style.fontSize = '20px';
      ls.forEach(function (l) { l.classList.remove('j'); var n = 0; l.querySelectorAll('span').forEach(function (s) { n += s.getBoundingClientRect().width; }); l._n = n; l._w = l.getBoundingClientRect().width; });
      var mx = Math.max.apply(null, ls.map(function (l) { return l._n; }));
      var full = ls.filter(function (l) { return l._n > mx * 0.8; }).map(function (l) { return l._w / l._n; }).sort(function (a, b) { return a - b; });
      var f = 20 * (full.length ? full[Math.floor(full.length / 2)] : 1) * 0.955;
      p.style.fontSize = f + 'px';
      ls.forEach(function (l) { var need = l._n * f / 20; if (need > l._w) l.style.fontSize = (f * l._w / need) + 'px'; if (l._n > mx * 0.8) l.classList.add('j'); });
    });
    body.querySelectorAll('.qp').forEach(function (p) {
      p.style.fontSize = '20px'; p.style.width = 'auto';
      p.querySelectorAll('.ln').forEach(function (l) { l.classList.remove('j'); });
      var widest = 0, lines = p.querySelectorAll('.ln.w');
      lines.forEach(function (l) { var w = 0; l.querySelectorAll('.qw').forEach(function (s) { w += s.getBoundingClientRect().width; }); l._w = w; if (w > widest) widest = w; });
      var padX = 20 * 1.4, h20 = p.getBoundingClientRect().height;
      var fr = p.parentNode.classList.contains('dgf') ? 0.87 : 1;      // leave room for the digital page's frame
      var f = Math.max(12, Math.min(20 * (W * fr - padX * 1.05) / (widest * 1.04 + padX), 20 * H * fr / h20, 60));
      p.style.fontSize = f.toFixed(2) + 'px';
      p.style.width = ((widest * 1.04 + padX) * f / 20) + 'px';
      lines.forEach(function (l) { if (l._w > widest * 0.8) l.classList.add('j'); });   // full lines edge to edge; short last lines centred
    });
  }
  function draw() {
    if (view === 'page' && BINDEX && BINDEX[num]) return drawBlue();   // blue page where ready; otherwise the drawn page
    var n = num;
    var want = (INDEX && INDEX[n]) || [];
    if (!want.length) { body.className = 'rd-body'; body.innerHTML = '<div class="rd-none">The muṣḥaf for this sūrah is not on here yet. Listen and repeat with the children.</div>'; return; }
    body.innerHTML = '<div class="rd-none">Loading the muṣḥaf…</div>';
    Promise.all(want.map(function (pg) { return getPage(pg); })).then(function (ds) {
      return Promise.all(want.map(pageFont).concat([document.fonts ? document.fonts.load('20px qsn') : 0, document.fonts ? document.fonts.load('20px quh') : 0])).then(function () { return ds; });
    }).then(function (ds) {
      if (num !== n) return;
      cur = '';
      var started = false, sl = view === 'page' ? ds.map(fullPage) : ds.map(function (d) { var h = pageHtml(d, n, !started); if (h) started = true; return h; }).filter(Boolean);
      mount(sl, 'Quran fonts provided by Quran Foundation');
      hook(); tick(true); dim(); hideWords();
    }).catch(function () { if (num === n) body.innerHTML = '<div class="rd-none">The muṣḥaf could not load. Check the signal and try again.</div>'; });
  }
  function drawBlue() {
    var n = num, want = (BINDEX && BINDEX[n]) || [];
    if (!want.length) { body.className = 'rd-body'; body.innerHTML = '<div class="rd-none">The muṣḥaf for this sūrah is not on here yet. Listen and repeat with the children.</div>'; return; }
    body.innerHTML = '<div class="rd-none">Loading the muṣḥaf…</div>';
    var extra = MUS === 'digital' ? Promise.all(want.map(function (pg) { return Promise.all([json('blue/d' + ('00' + pg).slice(-3) + '.json?v=4').catch(function () { return null; }), getPage(pg).catch(function () { return null; }), pageFont(pg)]); }))
      : Promise.all(want.map(function (pg) { return Promise.all([null, getPage(pg).catch(function () { return null; })]); }));   // the printed page: line data only, for the veils
    Promise.all([Promise.all(want.map(getBlue)), extra]).then(function (r) {
      var ds = r[0], ex = r[1];
      ds = ds.map(function (d, i) {
        if (ex[i][0] && ex[i][1]) return Object.assign({ dd: ex[i][0], q: ex[i][1] }, d);   // no digital page (al-Fātiḥah): the real one
        return ex[i][1] ? Object.assign({ q: ex[i][1] }, d) : d;
      });
      if (num !== n || view !== 'page') return;
      cur = '';
      mount(ds.map(bluePage), 'Muṣḥaf al-Madīnah · King Fahd Complex' + (MUS === 'digital' ? ' · fonts: Quran Foundation' : ''));
      hook(); tick(true); dim(); hideWords();
    }).catch(function () { if (num === n) body.innerHTML = '<div class="rd-none">The muṣḥaf could not load. Check the signal and try again.</div>'; });
  }
  // ---- Test me ----
  var TEST = false, SHOWN = {}, toastT = 0, EYE_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 3.9M6.6 6.6C3.9 8.3 2 12 2 12s4 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>', EYE_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var testBtn = document.createElement('button'); testBtn.className = 'tstb'; testBtn.id = 'rdTest'; testBtn.setAttribute('aria-pressed', 'false'); testBtn.setAttribute('aria-label', 'Test me');
  testBtn.innerHTML = EYE_OFF + '<span>Test me</span>';
  (function () { var pl = document.getElementById('play'); if (pl) pl.parentNode.insertBefore(testBtn, pl); else el.querySelector('.rd-head .ti').appendChild(testBtn); })();
  function hideWords() {
    if (!num || !window.Recite) return;
    var r = Recite.range(), s = Recite.surah();
    body.querySelectorAll('.qw[data-a],.bx[data-a]').forEach(function (w) {
      var a = +w.getAttribute('data-a');
      w.classList.toggle('hid', TEST && +w.getAttribute('data-s') === s && a >= r[0] && a <= r[1] && !SHOWN[a] && !w.hasAttribute('data-e'));
    });
    if (body.querySelector('.dp')) digitalHi();
  }
  function toast(msg) {
    var g = body.querySelector('.pgr'); if (!g) return;
    var t = g.querySelector('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); g.appendChild(t); }
    t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 3200);
  }
  function setTest(on) {
    TEST = on; SHOWN = {};
    testBtn.setAttribute('aria-pressed', on); testBtn.setAttribute('aria-label', on ? 'Show words' : 'Test me'); testBtn.innerHTML = (on ? EYE_ON : EYE_OFF) + '<span>' + (on ? 'Show words' : 'Test me') + '</span>';
    if (on && window.Recite) { var a = document.getElementById('au'); if (a && !a.paused) a.pause(); }
    hideWords();
    if (on) toast('Say it from memory. Tap an āyah to check it.');
  }
  testBtn.onclick = function () { setTest(!TEST); };
  document.addEventListener('recite-repeat', function () { if (TEST) hideWords(); });
  function hook() {
    body.querySelectorAll('.qw,.bx[data-a]').forEach(function (s) {
      s.addEventListener('click', function () {
        if (+s.getAttribute('data-s') !== (window.Recite && Recite.surah())) return;
        var a = +s.getAttribute('data-a');
        if (TEST) { var r = Recite.range(); if (a >= r[0] && a <= r[1]) { SHOWN[a] = !SHOWN[a]; hideWords(); } return; }
        userScroll = Date.now(); Recite.go(a - 1);
      });
    });
  }
  function digitalHi() {                     // digital page: one block per line over the lit āyah's words
    body.querySelectorAll('.dhl').forEach(function (e) { e.remove(); });
    body.querySelectorAll('.dp').forEach(function (pg) {
      var pr = pg.getBoundingClientRect();
      pg.querySelectorAll('.dl').forEach(function (l) {
        var on = l.querySelectorAll('.qw.on'); if (!on.length) return;
        var a = Infinity, z = -Infinity, lr = l.getBoundingClientRect();
        on.forEach(function (w) { var r = w.getBoundingClientRect(); a = Math.min(a, r.left); z = Math.max(z, r.right); });
        var h = document.createElement('i'); h.className = 'dhl';
        h.style.cssText = 'left:' + (a - pr.left - 3) + 'px;top:' + (lr.top - pr.top) + 'px;width:' + (z - a + 6) + 'px;height:' + lr.height + 'px';
        pg.appendChild(h);
      });
    });
  }
  function tick(force) {
    if (!num || !window.Recite) return;
    var i = Recite.ayah(), s = Recite.surah(), key = s + ':' + i;
    if (key === cur && force !== true) return;
    cur = key;
    body.querySelectorAll('.qw.on,.bx.on').forEach(function (w) { w.classList.remove('on'); });
    body.querySelectorAll('.lit').forEach(function (w) { w.classList.remove('lit'); });
    var first = null;
    if (i >= 0) body.querySelectorAll('[data-s="' + s + '"][data-a="' + (i + 1) + '"]').forEach(function (w) { w.classList.add('on'); if (!first) first = w; });
    else if (i === -1) { first = body.querySelector('[data-bs="' + s + '"]'); if (first) first.classList.add('lit'); }
    if (body.querySelector('.dp')) digitalHi();
    if (first && (force === true || Date.now() - userScroll > 5000)) {      // turn to the page being recited
      var pw = first.closest('.qpw'), all = [].slice.call(body.querySelectorAll('.qpw')), k = all.indexOf(pw);
      if (k >= 0 && (k < K || k >= K + PER)) turn(k, force === true);
    }
  }
  // āyāt outside the chosen part (Repeat panel) are faded
  function dim() {
    if (!num || !window.Recite) return;
    var r = Recite.range(), s = Recite.surah();
    body.querySelectorAll('.qw,.bx[data-a]').forEach(function (w) { var a = +w.getAttribute('data-a'); w.classList.toggle('out', +w.getAttribute('data-s') === s && (a < r[0] || a > r[1])); });
  }
  window.Follow = {
    attach: function () { document.addEventListener('recite-ayah', function () { tick(); }); document.addEventListener('recite-repeat', dim); },
    show: function (n, title) {
      if (n !== num && TEST) setTest(false);
      num = n; fit();
      var tt = (title || ('Sūrah ' + n)).replace(/-/g, '\u2011').split(' · '), tb = el.querySelector('#rdT');   // names never split at the hyphen
      tb.innerHTML = '<span>' + tt[0] + '</span>' + (tt[1] ? '<span class="dot"> · </span><span lang="ar">' + tt[1] + '</span>' : '');
      fitTitle(); requestAnimationFrame(fitTitle); if (document.fonts) document.fonts.ready.then(fitTitle);
      var nv = Follow.nav;                       // the page says which sūrah comes before / after (prev/next arrows)
      ['Prev', 'Next'].forEach(function (k, d) { var b = el.querySelector('#rd' + k); b.hidden = !nv; if (nv) b.disabled = !nv.can(d ? 1 : -1); });
      el.classList.add('open'); el.setAttribute('aria-hidden', 'false'); document.documentElement.classList.add('rd-lock');
      var ready = INDEX ? Promise.resolve() : Promise.all([json('qpc/index.json?v=2'), json('qpc/basmala.json'), json('blue/index.json?v=4').catch(function () { return {}; })]).then(function (r) { INDEX = r[0]; BAS = r[1].basmala; BINDEX = r[2]; });
      ready.then(draw).catch(function () { body.innerHTML = '<div class="rd-none">The muṣḥaf could not load. Check the signal and try again.</div>'; });
    },
    close: function () { el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); document.documentElement.classList.remove('rd-lock'); },
    isOpen: function () { return el.classList.contains('open'); }
  };

  /* Recite: the with-children recording cut into one file per āyah (everyayah.com, Minshawy_Teacher_128kbps).
     Plays the basmala, then each āyah in turn; the next file is fetched early so the gap is tiny.
     Repeat (set in the Repeat panel): which āyāt (from–to), how many times each āyah plays (1, 5, 10, 20), and loop. */
  var RECITERS = {
    minshawi: { name: 'Al-Minshāwī with children', short: 'al-Minshāwī', base: 'https://everyayah.com/data/Minshawy_Teacher_128kbps/' },
    hudhaify: { name: 'Al-Ḥudhayfī', short: 'al-Ḥudhayfī', base: 'https://everyayah.com/data/Hudhaify_128kbps/' }
  };
  var REC = 'minshawi'; try { var r0 = localStorage.getItem('qs:reciter'); if (RECITERS[r0]) REC = r0; } catch (e) {}
  var pre = new Audio(); pre.preload = 'auto';
  var R = { n: 0, count: 0, i: -1, k: 0, list: [], a: null, from: 1, to: 0, times: 1, loop: false, done: 0 };
  // repeat always starts at Once (owner, 3 Dec 2026); the choice is not remembered between visits
  function file(n, ay) { return RECITERS[REC].base + ('00' + n).slice(-3) + ('00' + ay).slice(-3) + '.mp3'; }
  function fire(name, detail) { document.dispatchEvent(new CustomEvent(name, { detail: detail })); }
  function first() { return R.list.length > 1 && R.list[0][0] === -1 ? 1 : 0; }   // first āyah track (after any basmala)
  function custom() { return R.from > 1 || R.to < R.count || R.times > 1 || R.loop; }
  function build() {
    R.list = [];
    if (R.from === 1 && R.n !== 1 && R.n !== 9) R.list.push([-1, file(1, 1)]);   // basmala once, before āyah 1
    for (var k = R.from; k <= R.to; k++) R.list.push([k - 1, file(R.n, k)]);
  }
  function setTrack(k, go) {
    R.k = k; R.i = R.list[k][0]; R.done = 0;
    R.a.src = R.list[k][1];
    if (R.list[k + 1]) pre.src = R.list[k + 1][1];
    fire('recite-ayah', { i: R.i, k: k, of: R.count });
    progress();
    if (go) R.a.play().catch(function () {});
  }
  function progress() {
    var a = R.a, part = a && a.duration ? Math.min(1, a.currentTime / a.duration) : 0;
    var txt = R.i < 0 ? 'Basmala' : 'Āyah ' + (R.i + 1) + (R.times > 1 ? ' · ' + (R.done + 1) + ' of ' + R.times : '');
    var end = (R.from > 1 || R.to < R.count) ? 'Āyāt ' + R.from + '–' + R.to : 'of ' + R.count;
    fire('recite-progress', { f: R.list.length ? (R.k + part) / R.list.length : 0, i: R.i, of: R.count, txt: txt, end: end });
  }
  function changed() { fire('recite-repeat', { on: custom(), loop: R.loop }); progress(); }
  window.Recite = {
    attach: function (audio) {
      R.a = audio;
      audio.addEventListener('timeupdate', progress);
      audio.addEventListener('ended', function () {
        if (R.i >= 0 && R.done + 1 < R.times) { R.done++; progress(); R.a.currentTime = 0; R.a.play().catch(function () {}); return; }
        if (R.k < R.list.length - 1) return setTrack(R.k + 1, true);
        if (R.loop) return setTrack(first(), true);                 // loop: back to the first chosen āyah (the basmala only plays the first time)
        if (custom()) return setTrack(first(), false);              // a chosen part: stop on its first āyah, ready to play again
        fire('recite-end', { n: R.n });                             // the whole sūrah once: the page moves on
      });
    },
    load: function (n, count, go) {      // sūrah n with `count` āyāt; a new sūrah starts with all its āyāt
      if (n !== R.n || count !== R.count) { R.from = 1; R.to = count; }
      R.n = n; R.count = count;
      build(); setTrack(0, go); changed();
    },
    play: function () { if (R.a) R.a.play().catch(function () {}); },
    go: function (i, stay) { var k = R.list.findIndex(function (x) { return x[0] === i; }); if (k >= 0) setTrack(k, !stay); },   // stay: ready at that āyah, not playing
    seek: function (f) { if (!R.list.length) return; setTrack(Math.min(R.list.length - 1, Math.max(0, Math.floor(f * R.list.length))), !R.a.paused); },
    ayah: function () { return R.list.length ? R.i : -2; },
    surah: function () { return R.n; },
    range: function () { return [R.from, R.to]; },
    custom: custom,
    // the Repeat panel's settings
    setRange: function (from, to) {
      from = Math.max(1, Math.min(R.count, from)); to = Math.max(from, Math.min(R.count, to));
      if (from === R.from && to === R.to) return;
      var playing = R.a && !R.a.paused, was = R.i;
      R.from = from; R.to = to; build();
      var k = R.list.findIndex(function (x) { return x[0] === was; });
      setTrack(k >= 0 ? k : first(), playing); changed();
    },
    setTimes: function (t) { R.times = t; if (R.done >= t) R.done = 0; changed(); },
    setLoop: function (on) { R.loop = !!on; changed(); },
    reset: function () { R.times = 1; R.loop = false; if (R.from !== 1 || R.to !== R.count) Recite.setRange(1, R.count); changed(); },
    settings: function () { return { n: R.n, count: R.count, from: R.from, to: R.to, times: R.times, loop: R.loop }; },
    reciters: RECITERS,
    reciter: function () { return REC; },
    setReciter: function (k) {                 // same āyah, the other voice
      if (!RECITERS[k] || k === REC) return;
      REC = k; try { localStorage.setItem('qs:reciter', k); } catch (e) {}
      if (R.list.length) { var playing = R.a && !R.a.paused, k0 = R.k; build(); setTrack(Math.min(k0, R.list.length - 1), playing); }
      fire('recite-reciter', { k: k });
    }
  };

  /* Repeat, without a sheet: the āyāt and how many times each one plays sit in the bar above the page; the player's
     repeat button is a plain Loop switch. Press and hold an āyah for Start here · End here · Play from here. */
  var rs = document.createElement('style');
  rs.textContent =
    '.rd-rng{position:relative;z-index:3;display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 12px;background:var(--cell);border-bottom:.5px solid var(--sep);font-size:15px;color:var(--label)}' +
    '.rg-ay{position:relative;display:flex}.rd-rng .rg-ay .rg-rep{flex:1}.rg-rep .dn{width:12px;height:12px;flex:none;opacity:.7}' +
    /* the āyāt card: opens under the Āyāt chip */
    '.ay-pop{position:absolute;left:0;top:calc(100% + 8px);display:none;flex-direction:column;gap:10px;padding:12px;min-width:230px;background:var(--cell);border-radius:14px;box-shadow:0 0 0 .5px var(--sep),0 10px 30px rgba(0,0,0,.18)}' +
    '.ay-pop.open{display:flex}.ay-row{display:flex;align-items:center;gap:8px;white-space:nowrap}' +
    '.ay-all{height:40px;border:0;border-radius:10px;background:var(--fill);color:var(--accent);font:600 15px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}.ay-all[hidden]{display:none}' +
    '.rd-rng select{appearance:none;-webkit-appearance:none;font-family:inherit;font-size:16px;font-weight:600;line-height:1;color:var(--label);background:var(--fill);border:0;border-radius:10px;' +
    'min-height:36px;min-width:60px;padding:0 26px 0 12px;text-align:center;' +
    'background-image:linear-gradient(45deg,transparent 50%,var(--label2) 50%),linear-gradient(135deg,var(--label2) 50%,transparent 50%);' +
    'background-position:calc(100% - 15px) 16px,calc(100% - 10px) 16px;background-size:5px 5px;background-repeat:no-repeat}' +
    '.rd-rng .rg-rep{position:relative;display:flex;align-items:center;justify-content:center;gap:6px;box-sizing:border-box;height:36px;min-height:0;margin:0;padding:0 13px 0 11px;border:0;border-radius:18px;background:var(--fill);color:var(--label);font:600 15px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;flex:none;white-space:nowrap;cursor:pointer;' +
    'transition:background .15s,color .15s,transform .1s}' +
    '.rg-rep svg{width:17px;height:17px;flex:none}.rg-rep:active{transform:scale(.96)}' +
    '.rd-rng .rg-rep.on,.rd-rng .rg-rep[aria-pressed="true"]{background:var(--accent);color:#fff}' +
    /* the native list sits invisibly over the chip, so a tap opens the phone's own picker */
    '.rd-rng .rg-rep select{position:absolute;inset:0;width:100%;height:100%;min-width:0;padding:0;opacity:0;font-size:16px;cursor:pointer;background:none}' +
    '.rg-rep:has(select:focus-visible){outline:2px solid var(--accent);outline-offset:2px}' +
    /* phones: the āyāt on the first row, the two repeats side by side under it */
    '@media (max-width:640px){.rd-rng>.rg-rep,.rd-rng>.rg-ay{flex:1 1 auto}.rd-rng .rg-rep{height:40px;border-radius:20px;padding:0 11px;font-size:14.5px}}' +
    '.qw.out{opacity:.28}' +
    '.qp .ln.oth{opacity:.28}' +
    '.veil{position:absolute;pointer-events:none;background:rgba(224,244,249,.74);border-radius:.4%}' +   // the page's own ground colour
    ':root[data-theme="dark"] .veil{background:rgba(193,210,214,.74)}' +   // the page image is dimmed to .86 at night
    '@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) .veil{background:rgba(193,210,214,.74)}}' +
    /* press-and-hold menu */
    '.hold{position:fixed;z-index:45;display:flex;background:var(--cell);border-radius:12px;box-shadow:0 0 0 .5px var(--sep),0 8px 28px rgba(0,0,0,.2);overflow:hidden;' +
    'transform:translate(-50%,-100%) scale(.96);opacity:0;transition:transform .14s cubic-bezier(.23,1,.32,1),opacity .12s;pointer-events:none}' +
    '.hold.open{transform:translate(-50%,-100%);opacity:1;pointer-events:auto}' +
    '.hold button{min-height:44px;padding:0 14px;font:600 15px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--accent);white-space:nowrap}' +
    '.hold button+button{border-left:.5px solid var(--sep)}' +
    '.pgr,.pgr *{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}' +
    '@media (hover: hover) and (pointer: fine){.hold button:hover{background:var(--fill)}}' +
    '@media (prefers-reduced-motion: reduce){.hold,.rg-rep,.tstb{transition:none}}';
  document.head.appendChild(rs);
  function opts(sel, lo, hi, v) {
    var h = ''; for (var k = lo; k <= hi; k++) h += '<option' + (k === v ? ' selected' : '') + '>' + k + '</option>';
    sel.innerHTML = h;
  }
  var gF = el.querySelector('#rgFrom'), gT = el.querySelector('#rgTo'), gA = el.querySelector('#rgAll'), gR = el.querySelector('#rgRep'), gL = el.querySelector('#rgLoop'), gY = el.querySelector('#rgAy'), pop = el.querySelector('#ayPop');
  function paintTop() {
    var s = Recite.settings(); if (!s.count) return;
    opts(gF, 1, s.count, s.from); opts(gT, 1, s.count, s.to);
    gA.hidden = s.from === 1 && s.to === s.count;
    el.querySelector('#rgAyT').textContent = gA.hidden ? 'All āyāt' : s.from === s.to ? 'Āyah ' + s.from : 'Āyāt ' + s.from + '–' + s.to;
    el.querySelector('#rgAy').classList.toggle('on', !gA.hidden);
    gR.value = String(s.times);
    el.querySelector('#rgRepT').textContent = s.times > 1 ? 'Repeat āyah ' + s.times + '×' : 'Repeat āyah';
    el.querySelector('#rgRepW').classList.toggle('on', s.times > 1);
    var part = s.from > 1 || s.to < s.count;
    el.querySelector('#rgLoopT').textContent = part ? 'Repeat āyāt' : 'Repeat sūrah';
    gL.setAttribute('aria-pressed', s.loop);
    gL.setAttribute('aria-label', (part ? 'Repeat āyāt ' + s.from + ' to ' + s.to : 'Repeat the whole sūrah') + ' when it ends');
  }
  gF.onchange = function () { var f = +gF.value; Recite.setRange(f, Math.max(f, +gT.value)); };
  gT.onchange = function () { var t = +gT.value; Recite.setRange(Math.min(+gF.value, t), t); };
  gA.onclick = function () { Recite.setRange(1, Recite.settings().count); popOpen(false); };
  function popOpen(on) { pop.classList.toggle('open', on); gY.setAttribute('aria-expanded', on); }
  gY.onclick = function (e) { e.stopPropagation(); popOpen(!pop.classList.contains('open')); };
  document.addEventListener('pointerdown', function (e) { if (pop.classList.contains('open') && !pop.contains(e.target) && !gY.contains(e.target)) popOpen(false); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') popOpen(false); });
  gR.onchange = function () { Recite.setTimes(+gR.value); };
  gL.onclick = function () { if (Recite.settings().count) Recite.setLoop(!Recite.settings().loop); };
  document.addEventListener('recite-repeat', paintTop);

  // press and hold an āyah (or right-click): Start here · End here · Play from here
  var hold = document.createElement('div'); hold.className = 'hold'; hold.setAttribute('role', 'menu');
  hold.innerHTML = '<button data-h="s" role="menuitem">Start here</button><button data-h="e" role="menuitem">End here</button><button data-h="p" role="menuitem">Play from here</button>';
  document.body.appendChild(hold);
  var holdA = 0;
  function showHold(a, x, y) {
    holdA = a;
    var w = 300, cx = Math.max(w / 2 + 8, Math.min(innerWidth - w / 2 - 8, x));
    hold.style.left = cx + 'px'; hold.style.top = Math.max(60, y - 14) + 'px';
    hold.classList.add('open');
    if (navigator.vibrate) try { navigator.vibrate(10); } catch (e) {}
  }
  function hideHold() { hold.classList.remove('open'); }
  hold.addEventListener('click', function (e) {
    var b = e.target.closest('[data-h]'); if (!b) return;
    var s = Recite.settings(), a = holdA, k = b.getAttribute('data-h');
    if (k === 's') Recite.setRange(a, Math.max(a, s.to));
    else if (k === 'e') Recite.setRange(Math.min(s.from, a), a);
    else { if (a < s.from || a > s.to) Recite.setRange(1, s.count); Recite.go(a - 1); }
    hideHold();
  });
  document.addEventListener('pointerdown', function (e) { if (!hold.contains(e.target)) hideHold(); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hideHold(); });
  var press = null;
  body.addEventListener('pointerdown', function (e) {
    var t = e.target.closest('.qw[data-a],.bx[data-a]');
    if (!t || +t.getAttribute('data-s') !== Recite.surah() || (e.pointerType === 'mouse' && e.button !== 0)) return;
    var x = e.clientX, y = e.clientY, a = +t.getAttribute('data-a');
    press = { x: x, y: y, t: setTimeout(function () { press.fired = true; showHold(a, x, y); }, 480) };
  });
  body.addEventListener('pointermove', function (e) { if (press && !press.fired && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 8) { clearTimeout(press.t); press = null; } });
  ['pointerup', 'pointercancel'].forEach(function (ev) { body.addEventListener(ev, function () { if (press) { clearTimeout(press.t); if (press.fired) body.addEventListener('click', swallow, true); press = null; } }); });
  function swallow(e) { e.stopPropagation(); e.preventDefault(); body.removeEventListener('click', swallow, true); }
  body.addEventListener('contextmenu', function (e) {
    var t = e.target.closest('.qw[data-a],.bx[data-a]'); e.preventDefault();
    if (t && +t.getAttribute('data-s') === Recite.surah()) showHold(+t.getAttribute('data-a'), e.clientX, e.clientY);
  });

  window.RepeatPanel = {                       // the player's repeat button: Loop on/off
    open: function () { if (Recite.settings().count) Recite.setLoop(!Recite.settings().loop); },
    close: function () {}
  };
})();
