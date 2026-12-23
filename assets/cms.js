/* Εμφάνιση περιεχομένου από το Pages CMS (data/*.json).
   Χρήση σε σελίδα: <div data-cms="anakoinoseis"></div> και <script src="/assets/cms.js"></script>
   Επιλογές:
   data-where="πεδίο=τιμή1|τιμή2"  φιλτράρισμα (π.χ. katigoria=Δελτίο Τύπου, eidos=Προμήθεια|). Κενή τιμή = και όσα δεν έχουν τιμή.
   data-programma="ΕΣΠΑ 2021-2027|ΠΕΚΑ 2021-2027", data-eidos="Ισολογισμός"  συντομεύσεις του data-where
   data-limit="5"           μόνο οι πιο πρόσφατες
   data-title="..."          επικεφαλίδα που εμφανίζεται μόνο αν υπάρχουν καταχωρίσεις (data-title-tag="h3" προαιρετικά)
   data-quiet               κανένα μήνυμα όταν δεν υπάρχουν καταχωρίσεις
   data-into="id"           προσθήκη μέσα σε υπάρχουσα λίστα της σελίδας (ταξινόμηση κατά ημερομηνία) ή στη συλλογή φωτογραφιών
   data-card data-max="5"   κάρτες της αρχικής σελίδας (μαζί με data-into), κρατά τις πιο πρόσφατες */
(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
  function gr(d) { var p = String(d || '').slice(0, 10).split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : esc(d); }
  function name(u) { try { return decodeURIComponent(String(u).split('/').pop()).replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '); } catch (e) { return 'Αρχείο'; } }
  function ext(u) { var m = String(u).match(/\.([a-z0-9]+)$/i); return m ? m[1].toUpperCase() : 'ΑΡΧΕΙΟ'; }
  function oldFiles(x) { return (x.palia_arxeia || []).filter(function (f) { return f && f.url; }).map(function (f) { return '<li><a href="' + esc(f.url) + '">' + esc(f.onoma || name(f.url)) + '</a> <small>(' + ext(f.url) + ')</small></li>'; }).join(''); }
  function nfiles(x) { return (x.synimmena || []).filter(Boolean).length + (x.palia_arxeia || []).filter(function (f) { return f && f.url; }).length; }
  // τίτλος με συνημμένα (ανοίγει), ή σκέτος σύνδεσμος προς τη σελίδα της ανακοίνωσης
  function entry(id, x, pill, title, text) {
    var f = files(x.synimmena) + oldFiles(x), n = nfiles(x);
    var body = (text || '') + (f ? '<ul class="flist">' + f + '</ul>' : '');
    if (!body && x.selida) title = '<a href="' + esc(x.selida) + '">' + title + '</a>';
    else if (n) title += ' <small>(' + n + ' αρχεία)</small>';
    return li(id, x.imerominia, pill, title, body);
  }
  function doc(u, label) { return u ? '<a class="doc" href="' + esc(u) + '"><div>' + esc(label || name(u)) + '</div><span>' + ext(u) + '</span></a>' : ''; }
  function files(l) { return (l || []).filter(Boolean).map(function (u) { return '<li><a href="' + esc(u) + '">' + esc(name(u)) + '</a> <small>(' + ext(u) + ')</small></li>'; }).join(''); }
  function hash(s) { var h = 0; s = String(s || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function iid(k, x) { return 'c-' + k + '-' + String(x.imerominia || x.etos || '').slice(0, 10) + '-' + hash(x.titlos || x.thema || x.perioxes || x.arithmos); }
  function li(id, date, pill, title, body) {
    return '<li id="' + id + '"><time datetime="' + esc(String(date).slice(0, 10)) + '">' + gr(date) + '</time>' + (pill ? '<span class="pill">' + esc(pill) + '</span>' : '') +
      '<span class="tt">' + (body ? '<details><summary>' + title + '</summary>' + body + '</details>' : title) + '</span></li>';
  }
  var MON = ['Ιαν', 'Φεβ', 'Μαρ', 'Απρ', 'Μαΐ', 'Ιουν', 'Ιουλ', 'Αυγ', 'Σεπ', 'Οκτ', 'Νοε', 'Δεκ'];
  function card(href, date, tag, title, meta) {
    var p = String(date || '').slice(0, 10).split('-');
    return '<a class="ecard" href="' + esc(href) + '"><span class="etop"><time class="cal" datetime="' + esc(p.join('-')) + '"><b>' + esc(+p[2] || '') + '</b><span>' + (MON[+p[1] - 1] || '') + '</span><small>' + esc(p[0]) + '</small></time><span class="etag">' + esc(tag) + '</span></span><h3>' + esc(title) + '</h3><span class="emeta"><span>' + esc(meta) + '</span><span class="ego" aria-hidden="true">Προβολή</span></span></a>';
  }
  var CAT = {'Δεξαμενές νερού της ΔΕΥΑ Ορεστιάδας': 'dexamenes', 'Εγκαταστάσεις βιολογικού καθαρισμού Όρδας': 'viologikos', 'Εγκαταστάσεις δεξαμενών Ορεστιάδας': 'dexamenes-oresti', 'Μονάδα καθαρισμού φίλτρων νερού Λεπτής Ορεστιάδας': 'leptis', 'Συλλεκτικές φωτογραφίες της Ορεστιάδας': 'syllektikes'};
  function recount(g) {
    document.querySelectorAll('#galtabs .chip').forEach(function (c) {
      var k = c.getAttribute('data-k');
      var n = k ? g.querySelectorAll('[data-cat="' + k + '"]').length : g.querySelectorAll('a.g').length;
      c.textContent = c.textContent.replace(/\(\d+\)\s*$/, '(' + n + ')');
    });
  }
  function dt(e) { var t = e.querySelector('time'); return t ? t.getAttribute('datetime') || '' : ''; }
  function resort(box) {
    [].slice.call(box.children).sort(function (a, b) { return dt(b).localeCompare(dt(a)); }).forEach(function (e) { box.appendChild(e); });
  }
  /* Αναλύσεις νερού: καρτέλες ανά έτος, μέσα ανά Δημοτική Ενότητα και οικισμό */
  var UNITS = ['Βύσσας', 'Ορεστιάδας', 'Τριγώνου', 'Κυπρίνου'];
  var NEWTAB = ' (PDF, ανοίγει σε νέα καρτέλα)';
  function alink(u, text, extra) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(text) + '<span class="vh">' + esc(extra) + NEWTAB + '</span></a>'; }
  function analyseis(el, l) {
    var years = {};
    l.forEach(function (x) {
      var u = x.pdf || x.syndesmos, name = String(x.oikismos || '').trim();
      if (!u || !x.etos || !name) return;
      var unit = (years[x.etos] = years[x.etos] || {});
      var group = (unit[x.enotita] = unit[x.enotita] || []);
      var g = group.filter(function (a) { return a.name === name; })[0];
      if (!g) group.push(g = {name: name, items: []});
      g.items.push({url: u, spot: String(x.simeio || '').trim()});
    });
    var keys = Object.keys(years).sort(function (a, b) { return b - a; });
    if (!keys.length) { el.innerHTML = ''; return; }
    var open = el.querySelector('[role="tab"][aria-selected="true"]');
    var current = open ? open.id.slice(4) : location.hash.indexOf('#analyseis-') === 0 ? location.hash.slice(11) : '';
    var tabs = keys.map(function (y, i) {
      var on = y === current;
      return '<button type="button" class="chip" role="tab" id="tab-' + esc(y) + '" aria-controls="analyseis-' + esc(y) + '" aria-selected="' + on + '" tabindex="' + (on || (!current && !i) ? 0 : -1) + '">' + esc(y) + '</button>';
    }).join('');
    var panels = keys.map(function (y) {
      var body = UNITS.filter(function (n) { return years[y][n]; }).map(function (n) {
        return '<h4>Δημοτική Ενότητα ' + esc(n) + '</h4><ul class="anal-list">' + years[y][n].map(function (g) {
          if (g.items.length === 1 && !g.items[0].spot) return '<li>' + alink(g.items[0].url, g.name, '') + '</li>';
          return '<li class="multi"><span>' + esc(g.name) + ':</span> ' + g.items.map(function (it, i) { return alink(it.url, it.spot || 'Δείγμα ' + (i + 1), ' – ' + g.name); }).join(' ') + '</li>';
        }).join('') + '</ul>';
      }).join('');
      return '<div class="anal-panel" role="tabpanel" id="analyseis-' + esc(y) + '" aria-labelledby="tab-' + esc(y) + '" tabindex="0"' + (y === current ? '' : ' hidden') + '><h3>Αναλύσεις ' + esc(y) + '</h3>' + body + '</div>';
    }).join('');
    el.innerHTML = '<div class="yrs" role="tablist" aria-label="Έτος αναλύσεων">' + tabs + '</div>' + panels;
    var btns = [].slice.call(el.querySelectorAll('[role="tab"]'));
    function select(t) { btns.forEach(function (b) { var on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; document.getElementById(b.getAttribute('aria-controls')).hidden = !on; }); }
    btns.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var n = btns.length, j = e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowLeft' ? (i - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : null;
        if (j !== null) { e.preventDefault(); select(btns[j]); btns[j].focus(); }
      });
    });
  }
  // αρχική: ό,τι σβηστεί από το CMS φεύγει και από τις φωτογραφίες της αρχικής
  function homePhotos(box, l) {
    if (!box) return;
    var keep = {};
    l.forEach(function (x) { var img = x.eikona || x.palia_eikona; if (img) keep[img.replace(/^\//, '')] = x.titlos; });
    box.querySelectorAll('a.g').forEach(function (a) {
      var t = keep[a.getAttribute('href').replace(/^\//, '')];
      if (t === undefined) a.remove(); else if (t) a.setAttribute('data-cap', t);
    });
  }
  // κάθε ενότητα: οι νέες καταχωρίσεις (k.json) και οι παλιές (k-palia.json)
  function load(k) {
    return Promise.all(['', '-palia'].map(function (s) {
      return fetch('/data/' + k + s + '.json', {cache: 'no-cache'}).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
    })).then(function (a) { return (a[0] || []).concat(a[1] || []); });
  }
  // περιγραφή αρχείων στις κάρτες της αρχικής, π.χ. «8 αρχεία PDF»
  function meta(x, none) {
    var u = (x.synimmena || []).concat((x.palia_arxeia || []).map(function (f) { return f && f.url; })).filter(Boolean);
    if (!u.length) return none;
    var pdf = u.every(function (v) { return /\.pdf$/i.test(v); }) ? ' PDF' : '';
    return u.length + (u.length === 1 ? ' αρχείο' : ' αρχεία') + pdf;
  }
  // έργα: κάρτα με στοιχεία (αν έχει στοιχεία ή κείμενο), αλλιώς πλατύς σύνδεσμος
  var STATUS = ['Αρχική σελίδα', 'Σελίδα Έργα', 'Ενταχθέντα έργα', 'Υπό κατασκευή', 'Εκτελεσθέντα'];
  function ergo(x, thesi) {
    var u = x.pdf || x.syndesmos, facts = (x.stoixeia || []).filter(function (f) { return f && (f.etiketa || f.timi); });
    if (STATUS.indexOf(thesi) >= 0 || (!facts.length && !x.keimeno)) {
      return '<a class="pfeat-home" href="' + esc(x.selida || u || '#') + '">' + (x.logotypo ? '<img src="' + esc(x.logotypo) + '" alt="">' : '') +
        '<span>' + (x.etiketa ? '<span class="pf-badge">' + esc(x.etiketa) + '</span>' : '') + '<b>' + esc(x.titlos) + '</b>' + (x.ypotitlos ? '<small>' + esc(x.ypotitlos) + '</small>' : '') + '</span><span class="pfh-go">Προβολή</span></a>';
    }
    return '<article class="pcard' + (thesi.indexOf('2014-2020') >= 0 ? ' p1420' : '') + '"' + (x.anchor ? ' id="' + esc(x.anchor) + '"' : '') + '><span class="pf-badge">' + esc(x.etiketa || 'Έργο') + '</span><h3>' + esc(x.titlos) + '</h3>' +
      (facts.length ? '<dl class="pf-facts">' + facts.map(function (f) { return '<div><dt>' + esc(f.etiketa) + '</dt><dd>' + esc(f.timi) + '</dd></div>'; }).join('') + '</dl>' : '') + (x.keimeno || '') +
      (u ? '<details class="pdfprev"><summary>Προεπισκόπηση PDF</summary><div class="pdfview"><iframe data-src="' + esc(u) + '#view=FitH" title="Προεπισκόπηση PDF: ' + esc(x.titlos) + '"></iframe></div></details><p class="pdf-actions"><a class="btn" href="' + esc(u) + '" target="_blank" rel="noopener">Άνοιγμα PDF<span class="vh"> (ανοίγει σε νέα καρτέλα)</span></a> <a class="btn alt" href="' + esc(u) + '" download>Λήψη PDF</a></p>' : '') + '</article>';
  }
  function erga(el, all) {
    var thesi = el.getAttribute('data-thesi');
    var l = all.filter(function (x) { return [].concat(x.emfanisi || []).indexOf(thesi) >= 0; });
    el.innerHTML = l.map(function (x) { return ergo(x, thesi); }).join('');
    var keno = el.previousElementSibling;
    if (l.length && keno && keno.className === 'erga-keno') keno.remove();
    var t = location.hash && document.getElementById(location.hash.slice(1));
    if (t && el.contains(t)) t.scrollIntoView();
  }
  // πίνακας «Σύνολα ανά έτος»: παλιές γραμμές και ό,τι έχει σύνολα από τους νέους προϋπολογισμούς
  function euro(v) { v = String(v == null ? '' : v).trim(); return v && v.indexOf('€') < 0 ? v + ' €' : v; }
  function synola() {
    var body = document.getElementById('synola-grammes'), title = document.getElementById('synola-titlos');
    var get = function (u) { return fetch(u, {cache: 'no-cache'}).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); };
    Promise.all([get('/data/synola-palia.json'), load('oikonomika')]).then(function (a) {
      var years = {};
      (a[0] || []).concat((a[1] || []).filter(function (x) { return x.eidos === 'Προϋπολογισμός' && (x.esoda || x.exoda); })).forEach(function (x) { if (x.etos) years[x.etos] = x; });
      var keys = Object.keys(years).sort(function (x, y) { return y - x; });
      body.innerHTML = keys.map(function (y) { var x = years[y]; return '<tr><th scope="row">' + esc(y) + '</th><td class="num">' + esc(euro(x.esoda)) + '</td><td class="num">' + esc(euro(x.exoda)) + '</td><td class="num">' + esc(euro(x.apothematiko)) + '</td><td>' + esc(x.anagrafi || '') + '</td></tr>'; }).join('');
      title.textContent = 'Σύνολα προϋπολογισμών' + (keys.length ? ' ' + keys[keys.length - 1] + (keys.length > 1 ? '–' + keys[0] : '') : '');
    }).catch(function () {});
  }
  var PAGE = {anakoinoseis: '/nea.html', diagonismoi: '/diagonismoi.html', diakopes: '/diakopes.html', apofaseis: '/i-deyao.html'};
  var R = {
    apofaseis: function (x, id) {
      var t = 'Απόφαση ' + esc(x.arithmos) + ': ' + esc(x.thema);
      var b = (x.ada ? '<p>ΑΔΑ: <a href="https://diavgeia.gov.gr/decision/view/' + encodeURIComponent(x.ada) + '">' + esc(x.ada) + '</a></p>' : '') + doc(x.pdf, 'Απόφαση ' + x.arithmos);
      return li(id, x.imerominia, 'Απόφαση ΔΣ', t, b);
    },
    diakopes: function (x, id) {
      var t = esc(x.perioxes) + (x.ores ? ', ' + esc(x.ores) : '');
      // στις παλιές (ολοκληρωμένες) δεν γράφεται «Κατάσταση»
      var b = (x.katastasi !== 'Ολοκληρώθηκε' ? '<p>Κατάσταση: <b>' + esc(x.katastasi || 'Προγραμματισμένη') + '</b></p>' : '') + (x.keimeno ? '<p>' + esc(x.keimeno) + '</p>' : '');
      return entry(id, x, 'Διακοπή νερού', t, b);
    },
    anakoinoseis: function (x, id) { return entry(id, x, x.katigoria || 'Ανακοίνωση', esc(x.titlos), x.keimeno); },
    diagonismoi: function (x, id, into) {
      var t = (x.kodikos ? '<p>' + esc(x.kodikos) + '</p>' : '') + (x.keimeno ? '<p>' + esc(x.keimeno) + '</p>' : '');
      return entry(id, x, into === 'nea-list' && x.eidos !== 'Πρόσκληση' ? 'Διαγωνισμός' : x.eidos || 'Διαγωνισμός', esc(x.titlos), t);
    },
    programmata: function (x) {
      // παλιές καταχωρίσεις χωρίς αρχείο
      if (!x.pdf && x.syndesmos) return '<a class="doc" href="' + esc(x.syndesmos) + '"><div>' + esc(x.titlos) + '</div><span>' + esc(x.etos) + '</span></a>';
      return doc(x.pdf, x.titlos + ' (' + x.etos + ')' + (x.programma ? ' · ' + x.programma : ''));
    },
    oikonomika: function (x) {
      var u = x.pdf || x.syndesmos;
      return u ? '<a class="doc" href="' + esc(u) + '" target="_blank" rel="noopener"><div>' + esc(x.titlos) + '</div><span>' + ext(u) + '<span class="vh"> (ανοίγει σε νέα καρτέλα)</span></span></a>' : '';
    },
    fotografies: function (x) {
      var img = x.eikona || x.palia_eikona;
      if (!img) return '';
      var cap = x.titlos || 'Φωτογραφία';
      return '<a class="g" href="' + esc(img.replace(/^\//, '')) + '" data-cat="' + esc(CAT[x.katigoria] || 'cms') + '" data-cap="' + esc(cap) + '" aria-label="Μεγέθυνση: ' + esc(cap) + '"><img src="' + esc(x.eikona || x.mikrografia || img) + '" alt="' + esc(x.perigrafi || cap) + '" loading="lazy"></a>';
    }
  };
  var C = {
    anakoinoseis: function (x) { return [x.katigoria || 'Ανακοίνωση', x.titlos, meta(x, 'Ανακοίνωση')]; },
    diagonismoi: function (x) { return ['Διαγωνισμός', x.titlos, meta(x, x.kodikos || 'Διαγωνισμός')]; },
    diakopes: function (x) { var t = String(x.perioxes); return ['Διακοπή νερού', (x.selida || /διακοπ/i.test(t) ? '' : 'Διακοπή νερού: ') + t + (x.ores ? ', ' + x.ores : ''), !x.katastasi || x.katastasi === 'Ολοκληρώθηκε' ? 'Ανακοίνωση' : x.katastasi]; },
    apofaseis: function (x) { return ['Απόφαση ΔΣ', 'Απόφαση ' + x.arithmos + ': ' + x.thema, 'Απόφαση ΔΣ']; }
  };
  var LIST = {programmata: 'div', oikonomika: 'div', fotografies: 'div'};
  function conds(el) {
    var c = [];
    (el.getAttribute('data-where') || '').split(';').forEach(function (w) { var i = w.indexOf('='); if (i > 0) c.push([w.slice(0, i).trim(), w.slice(i + 1).split('|')]); });
    if (el.getAttribute('data-programma')) c.push(['programma', el.getAttribute('data-programma').split('|')]);
    if (el.getAttribute('data-eidos')) c.push(['eidos', el.getAttribute('data-eidos').split('|')]);
    return c;
  }
  document.querySelectorAll('[data-cms]').forEach(function (el) {
    var k = el.getAttribute('data-cms');
    if (k === 'analyseis') {
      // αν η φόρτωση αποτύχει, μένουν οι σύνδεσμοι που υπάρχουν ήδη στη σελίδα
      load('analyseis').then(function (l) { analyseis(el, l || []); }).catch(function () {});
      return;
    }
    if (k === 'erga') {
      load('erga').then(function (l) {
        var old = el.getAttribute('data-old');
        if (old) document.querySelectorAll(old).forEach(function (e) { e.remove(); });
        erga(el, l);
      }).catch(function () {});
      return;
    }
    if (k === 'synola') { synola(); return; }
    if (!R[k]) return;
    var quiet = el.hasAttribute('data-quiet');
    (k === 'apofaseis' ? fetch('/data/' + k + '.json', {cache: 'no-cache'}).then(function (r) { return r.json(); }) : load(k)).then(function (l) {
      l = (l || []).slice(); if (k !== 'programmata') l.sort(function (a, b) { return String(b.imerominia || b.etos || '').localeCompare(String(a.imerominia || a.etos || '')); });
      var old = el.getAttribute('data-old');
      if (old) document.querySelectorAll(old).forEach(function (e) { e.remove(); });
      if (k === 'fotografies' && el.getAttribute('data-into')) recount(document.getElementById(el.getAttribute('data-into')));
      if (el.getAttribute('data-home')) { homePhotos(document.getElementById(el.getAttribute('data-home')), l); return; }
      conds(el).forEach(function (c) { l = l.filter(function (x) { return c[1].indexOf(String(x[c[0]] || '')) >= 0; }); });
      var n = parseInt(el.getAttribute('data-limit'), 10); if (n) l = l.slice(0, n);
      if (!l.length) { el.innerHTML = quiet ? '' : '<p>Δεν υπάρχουν καταχωρίσεις.</p>'; return; }
      var into = el.getAttribute('data-into') && document.getElementById(el.getAttribute('data-into'));
      var html;
      if (el.hasAttribute('data-card') && C[k]) {
        html = l.map(function (x) { var c = C[k](x); return card(x.selida || PAGE[k] + '#' + iid(k, x), x.imerominia, c[0], c[1], c[2]); }).join('');
      } else {
        html = l.map(function (x) { return R[k](x, iid(k, x), el.getAttribute('data-into')); }).join('');
      }
      if (into) {
        if (k === 'fotografies') { into.querySelectorAll('a.g').forEach(function (a) { a.remove(); }); into.insertAdjacentHTML('beforeend', html); recount(into); return; }
        into.insertAdjacentHTML('beforeend', html); resort(into);
        var max = parseInt(el.getAttribute('data-max'), 10);
        if (max) while (into.children.length > max) into.removeChild(into.lastElementChild);
        return;
      }
      var title = el.getAttribute('data-title'), tag = el.getAttribute('data-title-tag') || 'h2';
      el.innerHTML = (title ? '<' + tag + '>' + esc(title) + '</' + tag + '>' : '') + (LIST[k] ? html : '<ul class="nlist">' + html + '</ul>');
    }).catch(function () { el.innerHTML = quiet ? '' : '<p>Δεν ήταν δυνατή η φόρτωση.</p>'; });
  });
  if (location.hash.indexOf('#c-') === 0) setTimeout(function () { var t = document.getElementById(location.hash.slice(1)); if (t) { var d = t.querySelector('details'); if (d) d.open = true; t.scrollIntoView(); } }, 800);
})();
