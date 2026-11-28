// Views for Deal Radar: pure functions that turn deal data into HTML strings.
// No network, no framework; every string is escaped before it reaches the page.

import { deals } from './data.js';

export function money(n) {
  return '$' + n.toFixed(2).replace(/\.00$/, '');
}

export function pctOf(d) {
  return Math.round((1 - d.sale / d.usual) * 100);
}

export function savingOf(d) {
  return d.usual - d.sale;
}

const VERDICT_LABEL = {
  'new-low': 'NEW LOW',
  strong: 'STRONG PRICE',
  routine: 'ROUTINE CUT',
};

const VERDICT_CLASS = {
  'new-low': 'verdict-low',
  strong: 'verdict-strong',
  routine: 'verdict-routine',
};

export function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function checkedLabel(iso) {
  const d = new Date(iso);
  const day = d.getUTCDate();
  const month = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()];
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  return `${day} ${month} ${d.getUTCFullYear()}, ${hh}:${mm} UTC`;
}

export function findDeal(id) {
  return deals.find((d) => d.id === id);
}

export function dealCard(d) {
  const pct = pctOf(d);
  return `<article class="card" data-id="${escapeHtml(d.id)}">
    <div class="card-top">
      <span class="verdict ${VERDICT_CLASS[d.verdict]}">${VERDICT_LABEL[d.verdict]}</span>
      <span class="card-store">${escapeHtml(d.store)}</span>
    </div>
    <h3 class="card-title"><a href="#/deal/${escapeHtml(d.id)}">${escapeHtml(d.title)}</a></h3>
    <p class="card-blurb">${escapeHtml(d.blurb)}</p>
    <div class="card-prices">
      <span class="sale">${money(d.sale)}</span>
      <span class="usual"><s>${money(d.usual)}</s></span>
      <span class="pct">−${pct}%</span>
    </div>
    <p class="card-save">You save ${money(savingOf(d))} · ${escapeHtml(d.category)}</p>
    <p class="card-checked">Checked ${checkedLabel(d.checkedAt)}</p>
    <div class="card-actions">
      <a class="btn-store" href="${escapeHtml(d.url)}" target="_blank" rel="noopener">View at ${escapeHtml(d.store)} ↗</a>
      <a class="btn-detail" href="#/deal/${escapeHtml(d.id)}">Why this price?</a>
    </div>
  </article>`;
}

export function dealRows(list) {
  if (list.length === 0) {
    return '<p class="empty">No deals match those filters. Loosen the search or drop the discount floor.</p>';
  }
  return list.map(dealCard).join('\n');
}

export function statsLine(list, total) {
  const saved = list.reduce((sum, d) => sum + savingOf(d), 0);
  return `${list.length} of ${total} deals · total saving ${money(saved)}`;
}

export function dealDetail(d) {
  const pct = pctOf(d);
  const compare = d.alsoAt.length
    ? `<section class="detail-block"><h2>Same product, other stores</h2>
      <table class="compare"><thead><tr><th>Store</th><th>Price</th><th>Note</th></tr></thead><tbody>
      <tr class="compare-this"><td>${escapeHtml(d.store)} (this deal)</td><td>${money(d.sale)}</td><td>—</td></tr>
      ${d.alsoAt.map((a) => `<tr><td>${escapeHtml(a.store)}</td><td>${money(a.price)}</td><td>${escapeHtml(a.note)}</td></tr>`).join('')}
      </tbody></table></section>`
    : `<section class="detail-block"><h2>Same product, other stores</h2>
      <p>No other store was found selling this exact product cheaper today.</p></section>`;
  return `<article class="detail">
    <p class="crumb"><a href="#/">← All deals</a> · ${escapeHtml(d.category)} · ${escapeHtml(d.store)}</p>
    <div class="detail-head">
      <span class="verdict ${VERDICT_CLASS[d.verdict]}">${VERDICT_LABEL[d.verdict]}</span>
      <h2>${escapeHtml(d.title)}</h2>
      <p class="detail-blurb">${escapeHtml(d.blurb)}</p>
    </div>
    <div class="detail-prices">
      <div><span class="lbl">Sale price</span><span class="big sale">${money(d.sale)}</span></div>
      <div><span class="lbl">Usual price</span><span class="big"><s>${money(d.usual)}</s></span></div>
      <div><span class="lbl">Discount</span><span class="big pct">−${pct}%</span></div>
      <div><span class="lbl">You save</span><span class="big">${money(savingOf(d))}</span></div>
    </div>
    <p class="detail-actions"><a class="btn-store big-btn" href="${escapeHtml(d.url)}" target="_blank" rel="noopener">Buy at ${escapeHtml(d.store)} ↗</a></p>
    <section class="detail-block"><h2>Is it really a deal?</h2><p>${escapeHtml(d.evidence)}</p></section>
    ${compare}
    <section class="detail-block"><h2>Price check</h2>
      <p>Price read ${checkedLabel(d.checkedAt)} from <a href="${escapeHtml(d.sourceUrl)}" target="_blank" rel="noopener">${escapeHtml(d.source)}</a>.
      Prices move fast on Black Friday — confirm the price on the store page before you pay.</p>
    </section>
  </article>`;
}

export function missingDeal() {
  return '<p class="empty">That deal is not on the list. <a href="#/">Back to all deals</a>.</p>';
}
