// Deal Radar app: hash routing, search, filters and sorting over the deal list.
// The list reads its state from the hash, so a link can carry a filter:
//   #/                          all deals
//   #/?cat=TVs&min=50           TVs at 50% off or more
//   #/?q=airpods                search
//   #/deal/<id>                 one deal, with its evidence and comparisons
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals, CHECKED_DAY } from './data.js';
import { dealRows, dealDetail, findDeal, missingDeal, pctOf, savingOf, statsLine } from './views.js';

const grid = document.getElementById('grid');
const countLine = document.getElementById('count-line');
const searchInput = document.getElementById('search');
const categorySelect = document.getElementById('category');
const storeSelect = document.getElementById('store');
const minSelect = document.getElementById('min-discount');
const sortSelect = document.getElementById('sort');
const lowsOnly = document.getElementById('lows-only');

const CATEGORIES = [...new Set(deals.map((d) => d.category))].sort();
const STORES = [...new Set(deals.map((d) => d.store))].sort();

function fillOptions(select, values, allLabel) {
  select.innerHTML = `<option value="">${allLabel}</option>` +
    values.map((v) => `<option value="${v}">${v}</option>`).join('');
}

fillOptions(categorySelect, CATEGORIES, 'All categories');
fillOptions(storeSelect, STORES, 'All stores');

function readState() {
  const hash = location.hash.replace(/^#\/?/, '');
  const [path, query] = hash.split('?');
  const params = new URLSearchParams(query || '');
  return {
    path: path || '',
    q: params.get('q') || '',
    cat: params.get('cat') || '',
    store: params.get('store') || '',
    min: Number(params.get('min') || 0),
    sort: params.get('sort') || 'discount',
    lows: params.get('lows') === '1',
  };
}

function stateToHash(s) {
  const params = new URLSearchParams();
  if (s.q) params.set('q', s.q);
  if (s.cat) params.set('cat', s.cat);
  if (s.store) params.set('store', s.store);
  if (s.min) params.set('min', String(s.min));
  if (s.sort && s.sort !== 'discount') params.set('sort', s.sort);
  if (s.lows) params.set('lows', '1');
  const query = params.toString();
  return '#/' + (query ? '?' + query : '');
}

function applyFilters(s) {
  const q = s.q.trim().toLowerCase();
  let list = deals.filter((d) => {
    if (q && !(d.title + ' ' + d.blurb + ' ' + d.store + ' ' + d.category).toLowerCase().includes(q)) return false;
    if (s.cat && d.category !== s.cat) return false;
    if (s.store && d.store !== s.store) return false;
    if (s.min && pctOf(d) < s.min) return false;
    if (s.lows && d.verdict !== 'new-low') return false;
    return true;
  });
  const by = {
    discount: (a, b) => pctOf(b) - pctOf(a) || savingOf(b) - savingOf(a),
    saving: (a, b) => savingOf(b) - savingOf(a),
    price: (a, b) => a.sale - b.sale,
    name: (a, b) => a.title.localeCompare(b.title),
  }[s.sort] || ((a, b) => pctOf(b) - pctOf(a));
  return [...list].sort(by);
}

function renderList() {
  const s = readState();
  searchInput.value = s.q;
  categorySelect.value = s.cat;
  storeSelect.value = s.store;
  minSelect.value = String(s.min);
  sortSelect.value = s.sort;
  lowsOnly.checked = s.lows;
  const list = applyFilters(s);
  grid.innerHTML = dealRows(list);
  countLine.textContent = statsLine(list, deals.length);
  document.title = 'Deal Radar — Black Friday 2026';
}

function render() {
  window.__shotReady = false;
  const s = readState();
  const match = s.path.match(/^deal\/([^/?]+)$/);
  const listView = document.getElementById('list-view');
  const detailView = document.getElementById('detail-view');
  if (match) {
    listView.hidden = true;
    detailView.hidden = false;
    const detailGrid = document.getElementById('detail-grid');
    const d = findDeal(decodeURIComponent(match[1]));
    document.title = d ? `${d.title} | Deal Radar` : 'Deal not found | Deal Radar';
    detailGrid.innerHTML = d ? dealDetail(d) : missingDeal();
    countLine.textContent = d ? `${d.store} · checked ${CHECKED_DAY}` : `${deals.length} deals checked ${CHECKED_DAY}`;
  } else {
    listView.hidden = false;
    detailView.hidden = true;
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function syncFromControls() {
  const s = {
    q: searchInput.value,
    cat: categorySelect.value,
    store: storeSelect.value,
    min: Number(minSelect.value),
    sort: sortSelect.value,
    lows: lowsOnly.checked,
  };
  const next = stateToHash(s);
  if (location.hash !== next) {
    history.replaceState(null, '', next);
  }
  renderList();
}

[searchInput, categorySelect, storeSelect, minSelect, sortSelect, lowsOnly].forEach((el) => {
  el.addEventListener('input', syncFromControls);
  el.addEventListener('change', syncFromControls);
});

window.addEventListener('hashchange', render);
render();
