/* Parents' Afternoon - logic shared by the Google script and the page (no Google calls in here).
   Reading the Tuition Club register, matching the Register tab to the Database tab, grouping families,
   and finding start times that fit. Works in Apps Script (V8), in Node (tests) and in the browser. */
var PA = (function () {
  function clean(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function low(s) { return clean(s).toLowerCase(); }
  function letters(s) { return low(s).replace(/[^a-z]/g, ''); }
  function words(s) { return low(s).replace(/[^a-z ]/g, ' ').split(' ').filter(function (w) { return w; }); }
  function lev(a, b) {
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) { d[i] = [i]; }
    for (j = 0; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  function phone(s) {
    var d = String(s == null ? '' : s).replace(/\D/g, '');
    if (d.indexOf('44') === 0) d = d.slice(2);
    if (d.length === 10 && d[0] === '7') d = '0' + d;
    return d.length === 11 && d.indexOf('07') === 0 ? d : '';
  }
  function nice(s) {                                                                    // 'shazana koser' -> 'Shazana Koser'
    s = clean(s);
    if (s !== s.toLowerCase() && s !== s.toUpperCase()) return s;
    return s.toLowerCase().replace(/(^|[\s'-])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  function showPhone(p) { return p ? p.slice(0, 5) + ' ' + p.slice(5) : ''; }
  function shortClass(c) {
    c = clean(c);
    var m = c.match(/\(Yr ([^)]+)\)/i);
    if (m) return 'Year ' + m[1].replace(/\s*-\s*/g, '-');
    return c;
  }
  // How well a Register spelling matches a Database spelling (0 = not the same child).
  function firstScore(a, b) {
    var x = letters(a), y = letters(b);
    if (!x || !y) return 0;
    if (x === y) return 3;
    if (words(a)[0] === words(b)[0]) return 2;
    var d = lev(x, y), m = Math.min(x.length, y.length);
    return d <= 1 ? 1.5 : (m >= 4 && d <= 2) ? 1 : 0;
  }
  function lastScore(a, b) {
    var x = letters(a), y = letters(b);
    if (!x || !y) return 0;
    if (x === y) return 3;
    var wa = words(a), wb = words(b);
    if (wa[wa.length - 1] === wb[wb.length - 1]) return 2;
    for (var i = 0; i < wa.length; i++) if (wb.indexOf(wa[i]) >= 0) return 2;
    var d = lev(x, y);
    if (d <= 1) return 1.5;
    if (x.indexOf(y) >= 0 || y.indexOf(x) >= 0) return 1;
    return d <= 2 ? 1 : 0;
  }

  /* reg: [{f, s}] from the Register tab.  db: [{side, cls, f, s, dob, p1, m1, e1, p2, m2, e2}] from the Database tab
     (dob as 'YYYY-MM-DD' or '').  Returns {fams, gaps, men}. */
  function readRegister(reg, db, side) {
    var kids = [];
    reg.forEach(function (r) {
      var best = 0, rows = [];
      db.forEach(function (d) {
        var fs = firstScore(r.f, d.f), ls = lastScore(r.s, d.s), sc = fs && ls && fs + ls >= 3 ? fs + ls : 0;   // two near-misses are not enough
        if (!sc) {                                                                          // 'Sarah Firdaus' inside 'Sarah Firdaus Abdulraheem'
          var rw = words(r.f + ' ' + r.s), dw = words(d.f + ' ' + d.s);
          if (rw.length >= 2 && rw.every(function (w) { return dw.indexOf(w) >= 0; })) sc = 3;
        }
        if (!sc && firstScore(r.f, d.s) >= 2 && lastScore(r.s, d.f) >= 2) sc = 1;      // first name and surname swapped
        if (sc > best) { best = sc; rows = [d]; } else if (sc && sc === best) rows.push(d);
      });
      // two different children tied (e.g. Isa / Esa in one family): not safe to choose
      var names = {}; rows.forEach(function (d) { names[letters(d.f)] = 1; });
      var keys = Object.keys(names), clash = false;
      for (var i = 1; i < keys.length; i++) if (lev(keys[0], keys[i]) > 2) clash = true;
      if (clash) rows = [];
      var k = {n: clean(r.f) + ' ' + clean(r.s), f: clean(r.f), side: '', cls: '', dobs: [], p1: '', m1: '', e1: '', p2: '', m2: '', e2: '', found: rows.length > 0};
      rows.forEach(function (d) {
        k.side = k.side || clean(d.side); k.cls = k.cls || clean(d.cls);
        if (d.dob && k.dobs.indexOf(d.dob) < 0) k.dobs.push(d.dob);
        k.p1 = k.p1 || clean(d.p1); k.m1 = k.m1 || phone(d.m1); k.e1 = k.e1 || low(d.e1);
        k.p2 = k.p2 || clean(d.p2); k.m2 = k.m2 || phone(d.m2); k.e2 = k.e2 || low(d.e2);
        if (words(d.f)[0] !== words(r.f)[0] && k.alt == null) k.alt = clean(d.f);       // the Database spells the first name differently
      });
      kids.push(k);
    });
    var men = kids.filter(function (k) { return low(k.side).indexOf('men') === 0; }).map(function (k) { return k.n; });
    kids = kids.filter(function (k) { return k.side === '' || low(k.side) === low(side); });
    // families: brothers and sisters share a mobile, an email, or the same parent's name with a related surname
    var par = kids.map(function (_, i) { return i; });
    function find(i) { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; }
    function join(i, j) { par[find(i)] = find(j); }
    var seen = {};
    kids.forEach(function (k, i) {
      [k.m1, k.m2, k.e1, k.e2].forEach(function (v) { if (v) { if (seen[v] != null) join(i, seen[v]); else seen[v] = i; } });
    });
    kids.forEach(function (a, i) {
      kids.forEach(function (b, j) {
        if (j <= i || !a.p1 || words(a.p1).length < 2) return;
        if (letters(a.p1) === letters(b.p1) && lastScore(a.n.split(' ').slice(1).join(' '), b.n.split(' ').slice(1).join(' '))) join(i, j);
      });
    });
    var groups = {};
    kids.forEach(function (k, i) { (groups[find(i)] = groups[find(i)] || []).push(k); });
    var fams = Object.keys(groups).map(function (g) {
      var ks = groups[g].sort(function (a, b) { return a.n < b.n ? -1 : 1; });
      var lead = ks.filter(function (k) { return k.p1; })[0] || ks[0];
      var ph = ks.map(function (k) { return k.m1; }).filter(String)[0] || '';
      var p2 = ks.filter(function (k) { return k.p2; })[0];
      return {id: 'k' + letters(ks[0].n), parent: nice(lead.p1) || ('Family of ' + ks[0].f), phone: ph,
              parent2: p2 ? nice(p2.p2) : '', phone2: (ks.map(function (k) { return k.m2; }).filter(String)[0]) || '',
              kids: ks.map(function (k) { return {n: k.n, f: k.f, alt: k.alt || '', c: shortClass(k.cls), dobs: k.dobs}; })};
    }).sort(function (a, b) { return a.parent < b.parent ? -1 : 1; });
    var gaps = [];
    kids.forEach(function (k) {
      var why = [];
      if (!k.found) why.push('not in the Database tab');
      else {
        if (!k.cls) why.push('no class');
        if (!k.dobs.length) why.push('no date of birth');
        if (!k.m1 && !k.m2) why.push('no mobile');
      }
      if (why.length) gaps.push([k.n, why.join(', ')]);
    });
    return {fams: fams, gaps: gaps, men: men};
  }

  /* Finding a family's start times.  set: settings; classes: {class: [teachers]}; booked: [{id, ap:[{t, tc}]}] */
  function toM(t) { var p = String(t).split(':'); return (+p[0]) * 60 + (+p[1]); }
  function toT(m) { return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2); }
  function breaks(set) { return [{name: 'Dhuhr', at: toM(set.dhuhr), len: +set.brk}, {name: 'Asr', at: toM(set.asr), len: +set.brk}]; }
  function inBreak(set, m) { var b = breaks(set); for (var i = 0; i < b.length; i++) if (m >= b[i].at && m < b[i].at + b[i].len) return b[i]; return null; }
  function slots(set) {
    var out = [], step = +set.slot || 10;
    for (var m = toM(set.start); m + step <= toM(set.end); m += step) if (!inBreak(set, m)) out.push(toT(m));
    return out;
  }
  function needFor(classes, kids) {
    var need = {};
    kids.forEach(function (k) { (classes[k.c] || []).forEach(function (t) { (need[t] = need[t] || []).push(k.n); }); });
    return need;
  }
  function options(set, classes, booked, famId, kids) {
    var need = needFor(classes, kids), ts = Object.keys(need), k = ts.length;
    if (!k) return [];
    var sl = slots(set), busy = {}, res = [], step = +set.slot || 10;
    booked.forEach(function (f) { if (f.id !== famId) f.ap.forEach(function (a) { busy[a.tc + '|' + a.t] = 1; }); });
    for (var i = 0; i < sl.length; i++) {
      for (var L = k; L <= k + 1; L++) {
        if (i + L > sl.length) break;
        var win = sl.slice(i, i + L);
        var free = ts.map(function (t) { return {t: t, s: win.filter(function (x) { return !busy[t + '|' + x]; })}; })
                     .sort(function (a, b) { return a.s.length - b.s.length; });
        var used = {}, pick = {};
        var go = function (j) {
          if (j === free.length) return !!used[win[0]];
          for (var q = 0; q < free[j].s.length; q++) {
            var x = free[j].s[q];
            if (!used[x]) { used[x] = 1; pick[free[j].t] = x; if (go(j + 1)) return true; delete used[x]; }
          }
          return false;
        };
        if (go(0)) {
          var ap = ts.map(function (t) { return {t: pick[t], tc: t, k: need[t]}; }).sort(function (a, b) { return toM(a.t) - toM(b.t); });
          res.push({start: win[0], end: toT(toM(ap[ap.length - 1].t) + step), ap: ap});
          break;
        }
      }
    }
    return res;
  }
  return {clean: clean, nice: nice, low: low, letters: letters, lev: lev, phone: phone, showPhone: showPhone, shortClass: shortClass,
          readRegister: readRegister, toM: toM, toT: toT, breaks: breaks, inBreak: inBreak, slots: slots, options: options};
})();
if (typeof module !== 'undefined') module.exports = PA;
