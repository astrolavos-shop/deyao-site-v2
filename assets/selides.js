/* Περιεχόμενο σελίδων από το Pages CMS (data/*.json): τιμολόγιο, Δ.Σ., οργανόγραμμα, επικοινωνία, υπηρεσίες.
   Στη σελίδα: data-s="αρχείο" data-k="πεδίο" data-t="τύπος". Αν το αρχείο δεν φορτωθεί, μένει το στατικό κείμενο. */
(function () {
  // Τα στοιχεία που είναι γραμμένα μέσα στις σελίδες. Αν αλλάξουν στο CMS, αντικαθίστανται παντού. Μην τα πειράξετε εδώ.
  var ARXIKA = {tilefono1: '25520 81880', tilefono2: '25520 21108', vlaves_ydreysi: '2552023474', vlaves_apox: '6947422763',
    email: 'deyaor@otenet.gr', dieythynsi: 'Αγίων Θεοδώρων 202, 68200 Ορεστιάδα'};
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
  function get(f) { return fetch('/data/' + f + '.json', {cache: 'no-cache'}).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  function tel(s) { var d = String(s).replace(/[^0-9+]/g, ''); return d.length === 10 ? '+30' + d : d; }
  function telA(s) { return s ? '<a class="tel" href="tel:' + esc(tel(s)) + '">' + esc(s) + '</a>' : ''; }
  function row(cells) { return '<tr><th scope="row">' + cells[0] + '</th>' + cells.slice(1).map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }
  var en = /(^|;\s*)googtrans=\/el\/en(;|$)/.test(document.cookie);
  var R = {
    text: function (el, v) { el.textContent = v || ''; },
    html: function (el, v) { el.innerHTML = v || ''; },
    count: function (el, v) { el.textContent = (v || []).length; },
    rows: function (el, v) {
      var cols = el.getAttribute('data-cols').split(',');
      el.innerHTML = (v || []).map(function (x) { return row(cols.map(function (c) { return esc(x[c]); })); }).join('');
    },
    board: function (el, v) {
      el.innerHTML = (v || []).map(function (x) {
        return '<tr>' + [['th scope="row"', 'onoma', 'th'], ['td', 'idiotita', 'td']].map(function (c) {
          var gr = x[c[1]] || '', tr = x[c[1] + '_en'] || '';
          var lang = en && tr ? ' class="notranslate" translate="no" lang="en"' : '';
          return '<' + c[0] + (tr ? ' data-en="' + esc(tr) + '"' : '') + lang + '>' + esc(en && tr ? tr : gr) + '</' + c[2] + '>';
        }).join('') + '</tr>';
      }).join('');
    },
    phones: function (el, v) {
      el.innerHTML = (v || []).map(function (x) { return row([esc(x.ypiresia), telA(x.tilefono), esc(x.simeiosi)]); }).join('');
    },
    stats: function (el, v) {
      el.innerHTML = (v || []).map(function (x) { return '<div class="stat"><b>' + esc(x.arithmos) + '</b><span>' + esc(x.perigrafi) + '</span></div>'; }).join('');
    },
    image: function (el, v) {
      var a = el.querySelector('a'), img = el.querySelector('img');
      el.style.display = v ? '' : 'none';
      if (!v || v === el.getAttribute('data-default')) return;
      a.href = img.src = v; img.removeAttribute('width'); img.removeAttribute('height');
    },
    doc: function (el, v, d) {
      var file = d.kanonismos_arxeio;
      el.style.display = file ? '' : 'none';
      el.querySelector('div').textContent = d.kanonismos_titlos || 'Κανονισμός';
      if (!file || file === '/uploads/cms/kanonismos-apoxeteysis.pdf') return;  // το αρχικό PDF: μένει ως έχει, με το μέγεθός του
      el.href = file;
      el.querySelector('span').innerHTML = esc(file.split('.').pop().toUpperCase()) + '<span class="vh"> (ανοίγει σε νέα καρτέλα)</span>';
    },
    cards: function (el, v) {
      var icons = {};
      el.querySelectorAll('a.card').forEach(function (a) { var i = a.querySelector('.cicon'); if (i) icons[a.getAttribute('href')] = i.outerHTML; });
      el.innerHTML = (v || []).map(function (x) {
        return '<a class="card" href="' + esc(x.syndesmos || '#') + '">' + (icons[x.syndesmos] || '') + '<h3>' + esc(x.titlos) + '</h3><p>' + esc(x.perigrafi) + '</p><span class="go">Άνοιγμα</span></a>';
      }).join('');
    }
  };

  // Στη σελίδα επικοινωνίας: οι τρεις κάρτες, το ωράριο και ο χάρτης ακολουθούν το CMS.
  function contactPage(d) {
    var cards = document.querySelectorAll('.cards3 .ccard');
    if (cards.length !== 3) return;
    var p = cards[0].querySelectorAll('p');
    p[0].innerHTML = [d.tilefono1, d.tilefono2].filter(Boolean).map(telA).join('<br>');
    p[1].innerHTML = esc(d.imeres) + ' ' + esc(d.ores) + (d.ores_exoflisis ? '<br>(εξόφληση ' + esc(d.ores_exoflisis) + ')' : '');
    cards[1].querySelector('p').innerHTML = 'Ύδρευση<br>' + telA(d.vlaves_ydreysi) + '<br>Αποχέτευση<br>' + telA(d.vlaves_apox);
    cards[2].querySelector('p').innerHTML = '<a href="mailto:' + esc(d.email) + '">' + esc(d.email) + '</a><br>' + esc(d.dieythynsi);
    var map = document.querySelector('iframe.map');
    if (map && d.dieythynsi && d.dieythynsi !== ARXIKA.dieythynsi) {
      var q = encodeURIComponent(d.dieythynsi);
      map.src = 'https://maps.google.com/maps?q=' + q + '&t=m&z=15&output=embed';
      map.title = 'Χάρτης: ' + d.dieythynsi;
      var btn = map.nextElementSibling && map.nextElementSibling.querySelector('a');
      if (btn) btn.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    }
  }

  // Ωράριο: όπου υπάρχει <span data-orario="..."> (πάνω μπάρα και κείμενα). Αλλάζει μόνο αν διαφέρει από το αρχικό.
  function hours(d) {
    var was = {imeres: 'Δευτέρα – Παρασκευή', ores: '07:00 – 15:00', exoflisi: '07:30 – 14:00'};
    var now = {imeres: d.imeres, ores: d.ores, exoflisi: d.ores_exoflisis};
    document.querySelectorAll('[data-orario]').forEach(function (el) {
      var k = el.getAttribute('data-orario'), v = now[k];
      if (v && v !== was[k]) el.textContent = el.hasAttribute('data-compact') ? v.replace(/\s*[–-]\s*/, '–') : v;
    });
  }

  // Αλλαγμένα τηλέφωνα / email / διεύθυνση σε όλη τη σελίδα (πάνω μπάρα, υποσέλιδο, κείμενα).
  function swap(d) {
    var changes = Object.keys(ARXIKA).filter(function (k) { return d[k] && d[k] !== ARXIKA[k]; }).map(function (k) { return [ARXIKA[k], d[k], k]; });
    if (!changes.length) return;
    // η διεύθυνση γράφεται σε κάποια σημεία χωρίς ΤΚ και πόλη
    changes.forEach(function (c) { if (c[2] === 'dieythynsi') changes.push([c[0].split(',')[0], c[1].split(',')[0], 'odos']); });
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), node, nodes = [];
    while ((node = walker.nextNode())) if (!node.parentElement.closest('script,style,[data-noswap]')) nodes.push(node);
    nodes.forEach(function (n) {
      var v = n.nodeValue;
      changes.forEach(function (c) { v = v.split(c[0]).join(c[1]); });
      if (v !== n.nodeValue) n.nodeValue = v;
    });
    document.querySelectorAll('a[href^="tel:"],a[href^="mailto:"]').forEach(function (a) {
      if (a.closest('[data-noswap]')) return;
      var h = a.getAttribute('href');
      changes.forEach(function (c) {
        if (c[2] === 'email') h = h.split('mailto:' + c[0]).join('mailto:' + c[1]);
        else if (c[2] !== 'dieythynsi' && c[2] !== 'odos' && h === 'tel:' + tel(c[0])) h = 'tel:' + tel(c[1]);
      });
      a.setAttribute('href', h);
    });
  }

  function run() {
    var els = [].slice.call(document.querySelectorAll('[data-s]')), files = {};
    els.forEach(function (el) { var f = el.getAttribute('data-s'); (files[f] = files[f] || []).push(el); });
    var jobs = Object.keys(files).map(function (f) {
      return get(f).then(function (d) {
        files[f].forEach(function (el) { R[el.getAttribute('data-t')](el, d[el.getAttribute('data-k')], d); });
      }).catch(function () {});
    });
    Promise.all(jobs).then(function () { return get('epikoinonia'); }).then(function (d) {
      if (/epikoinonia(\.html)?$/.test(location.pathname)) contactPage(d);
      swap(d);
      hours(d);
    }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
