// Black Friday Radar: hash routing, search, filters and sorting.
// Routes: #/ is the deal list, #/deal/<slug> is one deal's page.
// The list re-renders in place as the shopper types or changes a filter,
// so search and filters visibly work without any network request.

import { CATEGORIES, DEALS, STORES, discountOf, savedOf, scoreOf } from "./data.js";
import { dealCard, dealPage, listPage, missingPage } from "./views.js";

const app = document.getElementById("app");

const state = { q: "", category: "", store: "", tier: "", sort: "score" };

function matches(d) {
  const q = state.q.trim().toLowerCase();
  if (q && `${d.name} ${d.store} ${d.category} ${d.blurb}`.toLowerCase().indexOf(q) === -1) return false;
  if (state.category && d.category !== state.category) return false;
  if (state.store && d.store !== state.store) return false;
  if (state.tier === "new" && d.signal !== "NEW LOW") return false;
  if (state.tier !== "" && state.tier !== "new" && discountOf(d) < Number(state.tier)) return false;
  return true;
}

export function visibleDeals() {
  const shown = DEALS.filter(matches);
  const by = {
    score: (a, b) => scoreOf(b) - scoreOf(a),
    discount: (a, b) => discountOf(b) - discountOf(a),
    price: (a, b) => a.sale - b.sale,
    saved: (a, b) => savedOf(b) - savedOf(a),
  }[state.sort];
  return shown.sort(by);
}

function rerenderGrid() {
  const shown = visibleDeals();
  const grid = document.getElementById("grid");
  const count = document.getElementById("count");
  if (!grid || !count) return;
  grid.innerHTML =
    shown.map(dealCard).join("") ||
    '<p class="empty">No deal matches those filters. Try clearing the search or a filter.</p>';
  count.textContent = `Showing ${shown.length} of ${DEALS.length} deals`;
}

function wireFilters() {
  const q = document.getElementById("q");
  const cat = document.getElementById("cat");
  const store = document.getElementById("store");
  const tier = document.getElementById("tier");
  const sort = document.getElementById("sort");
  if (q) q.addEventListener("input", () => { state.q = q.value; rerenderGrid(); });
  if (cat) cat.addEventListener("change", () => { state.category = cat.value; rerenderGrid(); });
  if (store) store.addEventListener("change", () => { state.store = store.value; rerenderGrid(); });
  if (tier) tier.addEventListener("change", () => { state.tier = tier.value; rerenderGrid(); });
  if (sort) sort.addEventListener("change", () => { state.sort = sort.value; rerenderGrid(); });
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?#]+)/);
  if (match) {
    const found = DEALS.find((d) => d.slug === decodeURIComponent(match[1]));
    if (found) {
      document.title = `${found.name} — ${found.store} | Black Friday Radar`;
      const sameStore = DEALS.filter((d) => d.store === found.store && d.slug !== found.slug).slice(0, 5);
      app.innerHTML = dealPage(found, sameStore);
    } else {
      document.title = "Deal not found | Black Friday Radar";
      app.innerHTML = missingPage();
    }
  } else {
    document.title = "Black Friday Radar — Real deals, checked 27 Nov 2026";
    app.innerHTML = listPage(DEALS, CATEGORIES, STORES, state, visibleDeals());
    wireFilters();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
