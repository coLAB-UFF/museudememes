/* Acervo: busca + filtros multi-seleção + paginação (janela de 10) + ordem cronológica inversa.
   Dados: /museudememes/acervo/data.json. Estado na URL (?q=&formato=a|b&pagina=2). */
(function () {
  var script = document.currentScript;
  var DATA_URL = script && script.getAttribute('data-src');
  var grid = document.getElementById('acervo-grid');
  var pagEl = document.getElementById('acervo-paginacao');
  var facetsEl = document.getElementById('acervo-facets');
  if (!DATA_URL || !grid || !facetsEl) return;

  var PER_PAGE = 12, WINDOW = 10;
  var PACKS = script.getAttribute('data-tipo') === 'packs';
  var NOME = PACKS ? 'pack' : 'verbete';
  var FACETS = [
    { id: 'ano', label: 'Ano de origem', field: 'a', kind: 'year' },
    { id: 'formato', label: 'Formato', field: 'f' },
    { id: 'plataforma', label: 'Plataforma', field: 'p' },
    { id: 'criador', label: 'Criador', field: 'c' },
    { id: 'categoria', label: 'Categoria', field: 'g' },
    { id: 'tema', label: 'Tema', field: 'e' },
    { id: 'palavras', label: 'Palavras-chave', field: 'k' }
  ];

  if (PACKS) FACETS = [
    { id: 'ano', label: 'Ano de criação', field: 'a', kind: 'year' },
    { id: 'curador', label: 'Curador(a)', field: 'c' },
    { id: 'palavras', label: 'Palavras-chave', field: 'k' }
  ];

  function strip(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]; }); }
  function key(s) { return strip(s).replace(/\s*\(a\)/g, '').replace(/\s+/g, ' ').trim(); }

  function tokens(item, f) {
    var v = item[f.field];
    if (v === null || v === undefined || v === '') return [];
    if (f.kind === 'year') {
      var ys = String(v).match(/(?:18|19|20)\d\d/g) || [];
      return ys.filter(function (y, i) { return ys.indexOf(y) === i; }).map(function (y) { return [y, y]; });
    }
    var raw = Array.isArray(v) ? v : String(v).split(/[,;]/);
    var out = [], seen = {};
    raw.forEach(function (r) {
      r = String(r).trim();
      if (!r) return;
      var k = key(r); if (!k || seen[k]) return;
      seen[k] = 1; out.push([k, r]);
    });
    return out;
  }

  function maxYear(item) {
    var ys = String(item.a || '').match(/(?:18|19|20)\d\d/g);
    return ys ? Math.max.apply(null, ys.map(Number)) : 0;
  }

  var state = { q: '', sel: {}, page: 1 };
  FACETS.forEach(function (f) { state.sel[f.id] = {}; });
  var items = [], options = {};

  function readUrl() {
    var p = new URLSearchParams(location.search);
    state.q = p.get('q') || '';
    FACETS.forEach(function (f) {
      state.sel[f.id] = {};
      (p.get(f.id) || '').split('|').forEach(function (v) { if (v) state.sel[f.id][key(v)] = 1; });
    });
    state.page = Math.max(1, parseInt(p.get('pagina') || '1', 10) || 1);
  }
  function writeUrl(push) {
    var p = new URLSearchParams();
    if (state.q) p.set('q', state.q);
    FACETS.forEach(function (f) {
      var ks = Object.keys(state.sel[f.id]);
      if (ks.length) p.set(f.id, ks.join('|'));
    });
    if (state.page > 1) p.set('pagina', state.page);
    var qs = p.toString();
    var url = location.pathname + (qs ? '?' + qs : '');
    history[push ? 'pushState' : 'replaceState'](null, '', url);
  }

  function anyFilter() {
    return !!state.q || FACETS.some(function (f) { return Object.keys(state.sel[f.id]).length; });
  }

  function filtered() {
    var q = strip(state.q);
    return items.filter(function (it) {
      if (q && it._hay.indexOf(q) === -1) return false;
      return FACETS.every(function (f) {
        var sel = Object.keys(state.sel[f.id]);
        if (!sel.length) return true;
        return it._tok[f.id].some(function (t) { return state.sel[f.id][t[0]]; });
      });
    });
  }

  function card(m) {
    if (PACKS) return '<div class="col-md-6"><article class="card h-100 border-0 shadow-sm">' +
      '<figure class="card-img-top overlay overlay-1 hover-scale rounded-top mb-0" style="overflow:hidden; aspect-ratio:5/4;">' +
      '<a href="' + esc(m.u) + '">' + (m.n ? '<span style="display:block; position:relative; width:100%; height:100%; container-type:inline-size;">' : '') +
      '<img src="' + esc(m.i) + '" alt="' + esc(m.t) + '" loading="lazy" style="width:100%; height:100%; object-fit:cover;">' +
      (m.n ? '<span style="position:absolute; left:37.6%; width:24.8%; top:76%; transform:translateY(-50%); text-align:center; color:#2a2740 !important; -webkit-text-fill-color:#2a2740; font-weight:800; font-size:9cqw; line-height:1;">#' + esc(m.n) + '</span></span>' : '') + '</a>' +
      '<figcaption><h5 class="from-top mb-0">Ver Pack</h5></figcaption></figure>' +
      '<div class="card-body p-5 flex-grow-1"><h3 class="h5 mb-2"><a class="link-dark" href="' + esc(m.u) + '">' + esc(m.t) + '</a></h3>' +
      (m.x ? '<p class="fs-sm mb-0">' + esc(m.x) + '</p>' : '') + '</div>' +
      '<div class="card-footer bg-pale-primary border-0 px-5 py-3 text-end"><a href="' + esc(m.u) + '" class="btn btn-sm btn-primary rounded-pill">Ver Pack</a></div></article></div>';
    function info(rotulo, valor, largo) {
      return valor ? '<div' + (largo ? ' class="acervo-meta-largo"' : '') + '><dt>' + rotulo + '</dt><dd>' + esc(valor) + '</dd></div>' : '';
    }
    var tags = [].concat(m.k || []).filter(Boolean).map(function (k) { return '<li>' + esc(k) + '</li>'; }).join('');
    var meta = '<dl class="acervo-meta">' + info('Origem', m.a) + info('No acervo desde', m.y) + info('Formato', [].concat(m.f || []).join(', '), true) + '</dl>' +
      (tags ? '<ul class="acervo-tags" aria-label="Palavras-chave">' + tags + '</ul>' : '');
    return '<div class="col-md-6"><article class="card h-100 border-0 shadow-sm">' +
      (m.i ? '<figure class="card-img-top overlay overlay-1 hover-scale rounded-top mb-0" style="overflow:hidden; aspect-ratio:5/4;">' +
        '<a href="' + esc(m.u) + '"><img src="' + esc(m.i) + '" alt="' + esc(m.t) + '" loading="lazy" style="width:100%; height:100%; object-fit:cover;"></a>' +
        '<figcaption><h5 class="from-top mb-0">Ver Verbete</h5></figcaption></figure>' : '') +
      '<div class="card-body p-5 flex-grow-1">' +
      ([].concat(m.g || []).length ? '<div class="post-category text-line mb-2"><span class="hover">' + esc([].concat(m.g).join(', ')) + '</span></div>' : '') +
      '<h3 class="h5 mt-1 mb-2"><a class="link-dark" href="' + esc(m.u) + '" style="text-decoration:none;">' + esc(m.t) + '</a></h3>' +
      (m.x ? '<p class="fs-sm mb-0">' + esc(m.x) + '</p>' : '') + '</div>' +
      '<div class="card-footer bg-pale-primary border-0 px-5 py-4">' + meta +
      '<div class="text-end"><a href="' + esc(m.u) + '" class="btn btn-sm btn-primary rounded-pill">Ver Verbete</a></div></div>' +
      '</article></div>';
  }

  function pager(total) {
    if (total <= 1) return '';
    var cur = state.page;
    var start = Math.max(1, cur - 4), stop = start + WINDOW - 1;
    if (stop > total) { stop = total; start = Math.max(1, stop - WINDOW + 1); }
    function li(p, html, label, disabled, active) {
      if (disabled) return '<li class="page-item disabled"><span class="page-link" aria-label="' + label + '">' + html + '</span></li>';
      if (active) return '<li class="page-item active" aria-current="page"><span class="page-link">' + html + '</span></li>';
      return '<li class="page-item"><a class="page-link" href="#" data-p="' + p + '" aria-label="' + label + '">' + html + '</a></li>';
    }
    var h = '<nav class="d-flex justify-content-center" aria-label="Paginação"><ul class="pagination flex-wrap justify-content-center mb-0">';
    h += li(1, '<i class="uil uil-angle-double-left"></i>', 'Primeira página', cur === 1);
    h += li(cur - 1, '<i class="uil uil-angle-left"></i>', 'Página anterior', cur === 1);
    for (var p = start; p <= stop; p++) h += li(p, p, 'Página ' + p, false, p === cur);
    h += li(cur + 1, '<i class="uil uil-angle-right"></i>', 'Próxima página', cur === total);
    h += li(total, '<i class="uil uil-angle-double-right"></i>', 'Última página', cur === total);
    return h + '</ul></nav>';
  }

  function render(scroll) {
    var list = filtered();
    var total = Math.max(1, Math.ceil(list.length / PER_PAGE));
    if (state.page > total) state.page = total;
    var slice = list.slice((state.page - 1) * PER_PAGE, state.page * PER_PAGE);
    var head = '<p class="fs-sm text-muted mb-4" id="acervo-contagem">' + list.length + ' ' + NOME + (list.length === 1 ? '' : 's') + '</p>';
    grid.innerHTML = head + (slice.length
      ? '<div class="row g-6">' + slice.map(card).join('') + '</div>'
      : '<p class="lead">' + (items.length ? 'Nenhum ' + NOME + ' encontrado com esses filtros.' : 'Nenhum ' + NOME + ' publicado ainda. Volte em breve.') + '</p>');
    pagEl.innerHTML = pager(total);
    renderChips();
    var clear = document.getElementById('acervo-limpar');
    clear.classList.toggle('d-none', !anyFilter());
    FACETS.forEach(function (f) {
      var n = Object.keys(state.sel[f.id]).length;
      var b = document.querySelector('[data-facet="' + f.id + '"] .acervo-badge');
      if (b) { b.textContent = n; b.classList.toggle('d-none', !n); }
      document.querySelectorAll('[data-facet="' + f.id + '"] input[type=checkbox]').forEach(function (cb) {
        cb.checked = !!state.sel[f.id][cb.value];
      });
    });
    if (scroll) window.scrollTo({ top: Math.max(0, grid.getBoundingClientRect().top + window.scrollY - 120), behavior: 'smooth' });
  }

  function renderChips() {
    var el = document.getElementById('acervo-chips');
    if (!el) return;
    var h = '';
    if (state.q) h += '<button type="button" class="chip" data-chip="q">Busca: ' + esc(state.q) + ' <i class="uil uil-times"></i></button>';
    FACETS.forEach(function (f) {
      Object.keys(state.sel[f.id]).forEach(function (k) {
        var o = options[f.id].filter(function (x) { return x.k === k; })[0];
        h += '<button type="button" class="chip" data-chip="' + f.id + '" data-v="' + esc(k) + '">' + esc(o ? o.label : k) + ' <i class="uil uil-times"></i></button>';
      });
    });
    el.innerHTML = h;
  }

  function buildFacets() {
    var html = '';
    FACETS.forEach(function (f) {
      var counts = {}, labels = {};
      items.forEach(function (it) {
        it._tok[f.id].forEach(function (t) {
          counts[t[0]] = (counts[t[0]] || 0) + 1;
          (labels[t[0]] = labels[t[0]] || {})[t[1]] = (labels[t[0]][t[1]] || 0) + 1;
        });
      });
      var opts = Object.keys(counts).map(function (k) {
        var best = Object.keys(labels[k]).sort(function (a, b) { return labels[k][b] - labels[k][a]; })[0];
        return { k: k, label: best, n: counts[k] };
      });
      if (f.kind === 'year') opts.sort(function (a, b) { return b.k - a.k; });
      else opts.sort(function (a, b) { return b.n - a.n || a.label.localeCompare(b.label, 'pt'); });
      options[f.id] = opts;
      if (opts.length < 2) return;
      var body = (opts.length > 10 ? '<input type="search" class="acervo-facet-filter" placeholder="Filtrar opções…" aria-label="Filtrar opções de ' + f.label + '">' : '') +
        '<div class="acervo-facet-list">' + opts.map(function (o) {
          return '<label><input type="checkbox" class="form-check-input" value="' + esc(o.k) + '"><span>' + esc(o.label) + '</span><span class="n">' + o.n + '</span></label>';
        }).join('') + '</div>';
      html += '<div class="acervo-facet" data-facet="' + f.id + '">' +
        '<button type="button" class="acervo-facet-btn" aria-expanded="false" aria-controls="facet-' + f.id + '">' +
        '<span>' + f.label + '<span class="acervo-badge d-none">0</span></span><i class="uil uil-angle-down"></i></button>' +
        '<div class="acervo-facet-body" id="facet-' + f.id + '" hidden>' + body + '</div></div>';
    });
    facetsEl.innerHTML = html;
  }

  function bind() {
    facetsEl.addEventListener('click', function (e) {
      var btn = e.target.closest('.acervo-facet-btn');
      if (!btn) return;
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      document.getElementById(btn.getAttribute('aria-controls')).hidden = open;
    });
    facetsEl.addEventListener('change', function (e) {
      var cb = e.target; if (cb.type !== 'checkbox') return;
      var id = cb.closest('[data-facet]').getAttribute('data-facet');
      if (cb.checked) state.sel[id][cb.value] = 1; else delete state.sel[id][cb.value];
      state.page = 1; writeUrl(true); render(false);
    });
    facetsEl.addEventListener('input', function (e) {
      if (!e.target.classList.contains('acervo-facet-filter')) return;
      var q = strip(e.target.value);
      e.target.parentNode.querySelectorAll('label').forEach(function (l) {
        l.style.display = strip(l.textContent).indexOf(q) === -1 ? 'none' : '';
      });
    });
    var busca = document.getElementById('acervo-busca'), t;
    busca.value = state.q;
    busca.addEventListener('input', function () {
      clearTimeout(t);
      t = setTimeout(function () { state.q = busca.value.trim(); state.page = 1; writeUrl(false); render(false); }, 180);
    });
    document.getElementById('acervo-limpar').addEventListener('click', function () {
      state.q = ''; busca.value = ''; FACETS.forEach(function (f) { state.sel[f.id] = {}; });
      state.page = 1; writeUrl(true); render(false);
    });
    pagEl.addEventListener('click', function (e) {
      var a = e.target.closest('a[data-p]'); if (!a) return;
      e.preventDefault(); state.page = parseInt(a.getAttribute('data-p'), 10);
      writeUrl(true); render(true);
    });
    document.getElementById('acervo-chips').addEventListener('click', function (e) {
      var c = e.target.closest('[data-chip]'); if (!c) return;
      var id = c.getAttribute('data-chip');
      if (id === 'q') { state.q = ''; busca.value = ''; } else delete state.sel[id][c.getAttribute('data-v')];
      state.page = 1; writeUrl(true); render(false);
    });
    window.addEventListener('popstate', function () { readUrl(); busca.value = state.q; render(false); });
  }

  fetch(DATA_URL).then(function (r) { return r.json(); }).then(function (data) {
    items = data;
    items.forEach(function (it) {
      it._tok = {};
      FACETS.forEach(function (f) { it._tok[f.id] = tokens(it, f); });
      it._y = maxYear(it);
      it._hay = strip([it.t, it.x, it.a, it.f, it.p, it.c, it.g, it.e].concat(it.k || []).join(' '));
    });
    /* Ordem cronológica inversa: data de incorporação; empates → ano de origem mais recente → título */
    items.sort(function (a, b) {
      return (b.d > a.d ? 1 : b.d < a.d ? -1 : 0) || (b._y - a._y) || a.t.localeCompare(b.t, 'pt');
    });
    readUrl(); buildFacets(); bind();
    /* abre painéis que já têm seleção */
    FACETS.forEach(function (f) {
      if (Object.keys(state.sel[f.id]).length) {
        var b = document.querySelector('[data-facet="' + f.id + '"] .acervo-facet-btn'); if (b) b.click();
      }
    });
    render(false);
  }).catch(function () { /* mantém a versão renderizada no servidor */ });
})();
