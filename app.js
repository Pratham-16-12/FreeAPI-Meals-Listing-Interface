// ── STATE ──────────────────────────────────────────────────────────────
const state = {
  all:         [],
  filtered:    [],
  page:        1,
  totalPages:  1,
  totalItems:  0,
  search:      '',
  category:    'all',
  area:        'all',
  sort:        'default',
  viewMode:    'grid',
  categories:  new Set(),
  areas:       new Set(),
  loading:     false,
};

const API = 'https://api.freeapi.app/api/v1/public/meals';
const LIMIT = 9;

// ── API ─────────────────────────────────────────────────────────────────
async function fetchMeals(page = 1) {
  if (state.loading) return;
  state.loading = true;
  showSkeleton();
  hide('errorState'); hide('emptyState'); hide('pagination');

  try {
    const res  = await fetch(`${API}?page=${page}&limit=${LIMIT}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const d    = json.data;

    state.all        = d.data;
    state.page       = d.page;
    state.totalPages = d.totalPages;
    state.totalItems = d.totalItems;

    // Collect meta for filters
    d.data.forEach(m => {
      if (m.strCategory) state.categories.add(m.strCategory);
      if (m.strArea)     state.areas.add(m.strArea);
    });
    renderCategoryPills();
    renderAreaSelect();

    $('mealCounter').textContent = `${d.totalItems} meals`;
    applyFilters();

  } catch (err) {
    hideSkeleton();
    show('errorState');
    $('errorMsg').textContent = err.message || 'Network error.';
  } finally {
    state.loading = false;
  }
}

// ── FILTERS ──────────────────────────────────────────────────────────────
function applyFilters() {
  let list = [...state.all];

  if (state.category !== 'all')
    list = list.filter(m => m.strCategory === state.category);

  if (state.area !== 'all')
    list = list.filter(m => m.strArea === state.area);

  if (state.search.trim()) {
    const q = state.search;
    list = list.filter(m => {
      const ingredients = getIngredients(m).map(i => i.name.toLowerCase()).join(' ');
      return m.strMeal.toLowerCase().includes(q) ||
             (m.strCategory || '').toLowerCase().includes(q) ||
             (m.strArea || '').toLowerCase().includes(q) ||
             ingredients.includes(q);
    });
  }

  if (state.sort === 'az') list.sort((a, b) => a.strMeal.localeCompare(b.strMeal));
  if (state.sort === 'za') list.sort((a, b) => b.strMeal.localeCompare(a.strMeal));

  state.filtered = list;
  renderMeals();
  updateResultsLabel();
}

// ── RENDER MEALS ──────────────────────────────────────────────────────────
function renderMeals() {
  hideSkeleton();
  const grid = $('mealsGrid');

  if (!state.filtered.length) {
    hide('mealsGrid'); show('emptyState'); hide('pagination'); return;
  }
  hide('emptyState'); show('mealsGrid');
  grid.className = `meals-grid${state.viewMode === 'list' ? ' list-view' : ''}`;
  grid.innerHTML = state.filtered.map((m, i) => buildCard(m, i)).join('');

  // Card click
  grid.querySelectorAll('.meal-card').forEach(card => {
    card.addEventListener('click', () => openModal(+card.dataset.id));
    card.style.animationDelay = `${+card.dataset.idx * 35}ms`;
  });

  // Pagination only when not filtering
  const isFiltering = state.search || state.category !== 'all' || state.area !== 'all';
  if (!isFiltering && state.totalPages > 1) {
    renderPagination(); show('pagination');
  } else {
    hide('pagination');
  }
}

function buildCard(m, idx) {
  const tags = (m.strTags || '').split(',').map(t => t.trim()).filter(Boolean).slice(0, 3);
  const ingCount = getIngredients(m).length;

  return `
  <article class="meal-card" data-id="${m.id}" data-idx="${idx}" id="mcard-${m.id}">
    <div class="card-img-wrap">
      <img class="card-img" src="${esc(m.strMealThumb)}" alt="${esc(m.strMeal)}" loading="lazy"
        onerror="this.src='https://placehold.co/400x300/f7f2ec/b0a090?text=No+Image'" />
      <span class="card-cat-badge">${esc(m.strCategory || '')}</span>
      <span class="card-area-badge">${esc(m.strArea || '')}</span>
    </div>
    <div class="card-body">
      <h3 class="card-title">${esc(m.strMeal)}</h3>
      <p class="card-desc">${esc((m.strInstructions || '').slice(0, 120))}…</p>
      ${tags.length ? `<div class="card-tags">${tags.map(t => `<span class="card-tag">${esc(t)}</span>`).join('')}</div>` : ''}
      <div class="card-footer">
        <span class="card-ingredient-count">🧂 ${ingCount} ingredient${ingCount !== 1 ? 's' : ''}</span>
        <span class="card-view-btn">View Recipe →</span>
      </div>
    </div>
  </article>`;
}

// ── INGREDIENTS HELPER ────────────────────────────────────────────────────
function getIngredients(meal) {
  const result = [];
  for (let i = 1; i <= 20; i++) {
    const name    = (meal[`strIngredient${i}`] || '').trim();
    const measure = (meal[`strMeasure${i}`]    || '').trim();
    if (name) result.push({ name, measure });
  }
  return result;
}

// ── MODAL ─────────────────────────────────────────────────────────────────
function openModal(id) {
  const m = state.all.find(x => x.id === id) || state.filtered.find(x => x.id === id);
  if (!m) return;

  $('modalImg').src = m.strMealThumb || '';
  $('modalImg').alt = m.strMeal;
  $('modalTitle').textContent  = m.strMeal;
  $('modalArea').textContent   = m.strArea   || '';
  $('modalCat').textContent    = m.strCategory || '';

  // Badges
  $('modalBadges').innerHTML =
    `<span class="modal-badge cat">${esc(m.strCategory || '')}</span>` +
    `<span class="modal-badge area">${esc(m.strArea || '')}</span>`;

  // Tags
  const tags = (m.strTags || '').split(',').map(t => t.trim()).filter(Boolean);
  $('modalTags').innerHTML = tags.map(t => `<span class="modal-tag">${esc(t)}</span>`).join('');

  // Ingredients
  const ings = getIngredients(m);
  $('ingredientsList').innerHTML = ings.map(ing =>
    `<li>
       <span class="ing-bullet">●</span>
       <span class="ing-name">${esc(ing.name)}</span>
       ${ing.measure ? `<span class="ing-measure">${esc(ing.measure)}</span>` : ''}
     </li>`
  ).join('');

  // Instructions — split by \r\n into paragraphs
  const steps = (m.strInstructions || '')
    .split(/\r\n|\n/).filter(s => s.trim())
    .map(s => `<p>${esc(s.trim())}</p>`).join('');
  $('instructionsText').innerHTML = steps || '<p>No instructions available.</p>';

  // Links
  const links = [];
  if (m.strYoutube) links.push(`<a class="modal-link yt" href="${esc(m.strYoutube)}" target="_blank" rel="noopener">▶ Watch on YouTube</a>`);
  if (m.strSource)  links.push(`<a class="modal-link src" href="${esc(m.strSource)}" target="_blank" rel="noopener">🔗 Original Source</a>`);
  $('modalLinks').innerHTML = links.join('');

  $('modalOverlay').style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  $('modalOverlay').style.display = 'none';
  document.body.style.overflow = '';
}

// ── CATEGORY PILLS ────────────────────────────────────────────────────────
function renderCategoryPills() {
  const wrap = $('pillsWrap');
  // Remove old dynamic pills
  wrap.querySelectorAll('.pill:not(#pill-all)').forEach(el => el.remove());
  [...state.categories].sort().forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'pill';
    btn.textContent = cat;
    btn.dataset.cat = cat;
    btn.addEventListener('click', () => selectCategory(cat));
    wrap.appendChild(btn);
  });
}

function selectCategory(cat) {
  state.category = cat;
  document.querySelectorAll('.pill').forEach(p =>
    p.classList.toggle('active', p.dataset.cat === cat)
  );
  applyFilters();
}

// ── AREA SELECT ───────────────────────────────────────────────────────────
function renderAreaSelect() {
  const sel = $('areaSelect');
  while (sel.options.length > 1) sel.remove(1);
  [...state.areas].sort().forEach(area => {
    const opt = document.createElement('option');
    opt.value = area; opt.textContent = area;
    sel.appendChild(opt);
  });
}

// ── PAGINATION ────────────────────────────────────────────────────────────
function renderPagination() {
  const cur = state.page, tot = state.totalPages;
  $('prevBtn').disabled = cur <= 1;
  $('nextBtn').disabled = cur >= tot;

  let pages = [];
  if (tot <= 7) pages = Array.from({ length: tot }, (_, i) => i + 1);
  else {
    pages = [1];
    if (cur > 3) pages.push('…');
    for (let i = Math.max(2, cur - 1); i <= Math.min(tot - 1, cur + 1); i++) pages.push(i);
    if (cur < tot - 2) pages.push('…');
    pages.push(tot);
  }

  $('pgNums').innerHTML = pages.map(p =>
    p === '…'
      ? `<span class="pg-ellipsis">…</span>`
      : `<button class="pg-num ${p === cur ? 'active' : ''}" data-page="${p}" id="pg-${p}">${p}</button>`
  ).join('');
  $('pgNums').querySelectorAll('.pg-num').forEach(b =>
    b.addEventListener('click', () => goToPage(+b.dataset.page))
  );
}

function goToPage(page) {
  if (page === state.page || page < 1 || page > state.totalPages) return;
  window.scrollTo({ top: 0, behavior: 'smooth' });
  fetchMeals(page);
}

// ── UTILS ─────────────────────────────────────────────────────────────────
const $  = id => document.getElementById(id);
function esc(s) {
  const d = document.createElement('div');
  d.appendChild(document.createTextNode(String(s || '')));
  return d.innerHTML;
}
function show(id) { const el = $(id); if (el) el.style.display = ''; }
function hide(id) { const el = $(id); if (el) el.style.display = 'none'; }
function showSkeleton() { show('skGrid'); hide('mealsGrid'); }
function hideSkeleton()  { hide('skGrid'); }
function showToast(msg) {
  const t = $('toast'); t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}
function updateResultsLabel() {
  const n = state.filtered.length;
  const isFiltering = state.search || state.category !== 'all' || state.area !== 'all';
  const pg = !isFiltering ? ` · Page ${state.page}/${state.totalPages}` : '';
  $('resultsLabel').textContent = `${n} meal${n !== 1 ? 's' : ''} shown${pg}`;
}

// ── EVENTS ────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // All pill
  $('pill-all').addEventListener('click', () => selectCategory('all'));

  // Hero search
  const searchEl = $('heroSearch');
  const clearEl  = $('heroSearchClear');
  searchEl.addEventListener('input', e => {
    state.search = e.target.value.toLowerCase().trim();
    clearEl.style.display = state.search ? '' : 'none';
    applyFilters();
  });
  clearEl.addEventListener('click', () => {
    searchEl.value = ''; state.search = '';
    clearEl.style.display = 'none'; searchEl.focus(); applyFilters();
  });

  // Area select
  $('areaSelect').addEventListener('change', e => {
    state.area = e.target.value; applyFilters();
  });

  // Sort
  $('sortSelect').addEventListener('change', e => {
    state.sort = e.target.value; applyFilters();
  });

  // View toggle
  $('viewGrid').addEventListener('click', () => {
    state.viewMode = 'grid';
    $('viewGrid').classList.add('active'); $('viewList').classList.remove('active');
    renderMeals();
  });
  $('viewList').addEventListener('click', () => {
    state.viewMode = 'list';
    $('viewList').classList.add('active'); $('viewGrid').classList.remove('active');
    renderMeals();
  });

  // Pagination
  $('prevBtn').addEventListener('click', () => goToPage(state.page - 1));
  $('nextBtn').addEventListener('click', () => goToPage(state.page + 1));

  // Modal
  $('modalClose').addEventListener('click', closeModal);
  $('modalOverlay').addEventListener('click', e => { if (e.target.id === 'modalOverlay') closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  // Reset / retry
  $('resetBtn').addEventListener('click', () => {
    searchEl.value = ''; clearEl.style.display = 'none';
    state.search = ''; state.category = 'all'; state.area = 'all'; state.sort = 'default';
    $('areaSelect').value = 'all'; $('sortSelect').value = 'default';
    document.querySelectorAll('.pill').forEach(p => p.classList.toggle('active', p.dataset.cat === 'all'));
    applyFilters();
  });
  $('retryBtn').addEventListener('click', () => fetchMeals(state.page));

  fetchMeals(1);
});
