// HTML for every page of Black Friday Radar, built from the deal data.
// Every value is escaped before it reaches the page. No network is used:
// the deals live in data.js and the store links are plain <a href> links.

import { CHECKED_ON, discountOf, savedOf, scoreOf } from "./data.js";

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function usd(n) {
  return `$${Number(n).toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

function signalClass(signal) {
  if (signal === "NEW LOW") return "sig-new";
  if (signal === "STRONG PRICE") return "sig-strong";
  return "sig-routine";
}

export function dealCard(d) {
  const pct = discountOf(d);
  const saved = savedOf(d);
  return `<article class="card">
  <p class="card-top"><span class="badge ${signalClass(d.signal)}">${escape(d.signal)}</span><span class="pct">−${pct}%</span></p>
  <h3><a href="#/deal/${encodeURIComponent(d.slug)}">${escape(d.name)}</a></h3>
  <p class="meta">${escape(d.store)} · ${escape(d.category)} · Score ${scoreOf(d)}</p>
  <p class="price"><strong>${usd(d.sale)}</strong> <s>${usd(d.was)}</s> <span class="save">save ${usd(saved)}</span></p>
  <p class="blurb">${escape(d.blurb)}</p>
  <p class="checked">Checked ${escape(CHECKED_ON)} · ${escape(d.source)}</p>
  <p class="actions"><a class="btn" href="${escape(d.link)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a>
  <a class="btn ghost" href="#/deal/${encodeURIComponent(d.slug)}">Details</a></p>
</article>`;
}

export function topPicks(deals) {
  const picks = [...deals].sort((a, b) => scoreOf(b) - scoreOf(a)).slice(0, 6);
  return `<section class="picks" aria-label="Top picks">
  <h2>Top picks — best deal scores</h2>
  <ol class="pick-list">${picks
    .map(
      (d, i) =>
        `<li><a href="#/deal/${encodeURIComponent(d.slug)}"><span class="rank">#${i + 1}</span> ${escape(d.name)} — <strong>${usd(d.sale)}</strong> <s>${usd(d.was)}</s> (−${discountOf(d)}%, ${escape(d.store)})</a></li>`,
    )
    .join("")}</ol>
</section>`;
}

export function filterBar(categories, stores, state) {
  const opt = (list, current, allLabel) =>
    `<option value="">${allLabel}</option>` +
    list
      .map(
        (v) =>
          `<option value="${escape(v)}"${v === current ? " selected" : ""}>${escape(v)}</option>`,
      )
      .join("");
  const tier = state.tier;
  return `<form class="filters" id="filters">
  <label>Search <input type="search" id="q" placeholder="AirPods, TV, Dyson…" value="${escape(state.q)}"></label>
  <label>Category <select id="cat">${opt(categories, state.category, "All categories")}</select></label>
  <label>Store <select id="store">${opt(stores, state.store, "All stores")}</select></label>
  <label>Discount <select id="tier">
    <option value=""${tier === "" ? " selected" : ""}>Any discount</option>
    <option value="50"${tier === "50" ? " selected" : ""}>50% off or more</option>
    <option value="40"${tier === "40" ? " selected" : ""}>40% off or more</option>
    <option value="25"${tier === "25" ? " selected" : ""}>25% off or more</option>
    <option value="new"${tier === "new" ? " selected" : ""}>New lows only</option>
  </select></label>
  <label>Sort <select id="sort">
    <option value="score"${state.sort === "score" ? " selected" : ""}>Best deal score</option>
    <option value="discount"${state.sort === "discount" ? " selected" : ""}>Biggest discount</option>
    <option value="price"${state.sort === "price" ? " selected" : ""}>Lowest price</option>
    <option value="saved"${state.sort === "saved" ? " selected" : ""}>Most dollars saved</option>
  </select></label>
</form>`;
}

export function listPage(deals, categories, stores, state, shown) {
  return `<h1>Black Friday 2026 deals</h1>
<p class="intro">${deals.length} deals checked ${escape(CHECKED_ON)}. Every card shows the sale price, the usual price, the discount, the store link, the check time and the source — plus an honest verdict on whether it is really a deal.</p>
${topPicks(deals)}
${filterBar(categories, stores, state)}
<p class="count" id="count">Showing ${shown.length} of ${deals.length} deals</p>
<div class="grid" id="grid">${shown.map(dealCard).join("") || '<p class="empty">No deal matches those filters. Try clearing the search or a filter.</p>'}</div>`;
}

export function dealPage(d, sameStore) {
  const pct = discountOf(d);
  const saved = savedOf(d);
  const others =
    sameStore.length > 0
      ? `<section class="compare"><h2>Also on sale at ${escape(d.store)}</h2><ul>${sameStore
          .map(
            (o) =>
              `<li><a href="#/deal/${encodeURIComponent(o.slug)}">${escape(o.name)}</a> — <strong>${usd(o.sale)}</strong> <s>${usd(o.was)}</s> (−${discountOf(o)}%)</li>`,
          )
          .join("")}</ul></section>`
      : "";
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <p class="card-top"><span class="badge ${signalClass(d.signal)}">${escape(d.signal)}</span><span class="pct">−${pct}%</span><span class="score">Deal score ${scoreOf(d)}</span></p>
  <h1>${escape(d.name)}</h1>
  <p class="meta">${escape(d.store)} · ${escape(d.category)}</p>
  <p class="price big"><strong>${usd(d.sale)}</strong> <s>${usd(d.was)}</s> <span class="save">you save ${usd(saved)} (${pct}% off)</span></p>
  <p class="blurb">${escape(d.blurb)}</p>
  <h2>Is it really a deal?</h2>
  <p><strong>${escape(d.signal)}.</strong> ${escape(d.evidence)}</p>
  <dl class="facts">
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Sale price</dt><dd>${usd(d.sale)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Discount</dt><dd>${pct}% off — ${usd(d.sale)} vs ${usd(d.was)} adds up</dd>
    <dt>Checked</dt><dd>${escape(CHECKED_ON)}</dd>
    <dt>Price read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p class="actions"><a class="btn" href="${escape(d.link)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a></p>
  <p class="note">Prices can move after the check time. The store link opens the store's search for this exact product — confirm the price at checkout.</p>
</article>
${others}`;
}

export function missingPage() {
  return `<h1>Deal not found</h1>
<p>There is no deal at that address. <a href="#/">See all ${"deals"}</a>.</p>`;
}
