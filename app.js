// Renders audreylorvo.com from window.SITE (content.js).
{
  const S = window.SITE;
  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u) => (/^(https?:\/\/|\.?\/?[\w-])/i.test(String(u)) && !/^javascript:/i.test(String(u)) ? u : "#");
  const ext = (u) => /^https?:\/\//i.test(u);
  const newTab = (u) => ext(u) || /\.pdf$/i.test(u);
  const linkHtml = (l) => `<a href="${esc(safeUrl(l.url))}"${newTab(l.url) ? ' target="_blank" rel="noopener"' : ""}>${esc(l.label)}</a>`;
  const catById = Object.fromEntries(S.categories.map((c) => [c.id, c]));

  // Masthead
  document.title = S.name;
  $("name").textContent = S.name;
  $("loc-text").textContent = S.location;
  $("bio-short").textContent = S.bioShort;
  $("bio-medium").textContent = S.bioMedium;
  const profileLinks = [...S.links];
  if (S.resume) profileLinks.push({ label: "Resume", url: S.resume });
  $("mast-links").innerHTML = profileLinks.map(linkHtml).join("");
  $("foot-links").innerHTML = profileLinks.map(linkHtml).join("");
  if (S.headshot) {
    const fig = $("portrait");
    fig.innerHTML = `<div class="frame"><img src="${esc(safeUrl(S.headshot))}" alt="Portrait of ${esc(S.name)}" width="640" height="800"></div>`
      + (S.headshotCredit ? `<figcaption>${esc(S.headshotCredit)}</figcaption>` : "");
    fig.hidden = false;
    fig.parentElement.classList.add("has-photo");
  }
  const moreBtn = $("more-btn");
  moreBtn.addEventListener("click", () => {
    const open = moreBtn.getAttribute("aria-expanded") !== "true";
    moreBtn.setAttribute("aria-expanded", String(open));
    $("more").hidden = !open;
    moreBtn.textContent = open ? "Less about me" : "More about me";
  });

  // Timeline
  const yearOf = (e) => e.sort.slice(0, 4);
  // Grid placement: a year label takes a full row; within a year, entry i sits in
  // rows (start + i) to (start + i + 1), alternating sides, so the two sides interlock.
  let lastYear = null;
  let side = 0;
  let row = 0;
  let nextYearRow = 1;
  const rows = [];
  S.timeline.forEach((e) => {
    const y = yearOf(e);
    if (y !== lastYear) {
      row = nextYearRow;
      rows.push(`<li class="year" aria-hidden="true" style="grid-row:${row}"><span>${esc(y)}</span></li>`);
      row++;
      side = 0;
      lastYear = y;
    }
    const gridRow = `${row} / span 2`;
    nextYearRow = row + 2;
    row++;
    const tags = e.categories.filter((c) => catById[c])
      .map((c) => `<span class="tag"><span class="swatch" style="--c:var(--c-${esc(c)})"></span>${esc(catById[c].label)}</span>`).join("");
    const hasMore = e.location || e.details || e.citation || e.highlights.length || e.links.length || e.related.length || e.photos.length;
    const panelId = `panel-${e.id}`;
    let panel = "";
    if (hasMore) {
      const parts = [];
      if (e.location) parts.push(`<p class="place"><svg class="pin" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5c-3.9 0-7 3-7 6.9 0 5.1 6.2 11.4 6.5 11.7.3.3.7.3 1 0 .3-.3 6.5-6.6 6.5-11.7 0-3.9-3.1-6.9-7-6.9Zm0 9.6a2.7 2.7 0 1 1 0-5.4 2.7 2.7 0 0 1 0 5.4Z"/></svg><span>${esc(e.location)}</span></p>`);
      if (e.details) parts.push(`<p>${esc(e.details)}</p>`);
      if (e.highlights.length) parts.push(`<ul>${e.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>`);
      if (e.citation) parts.push(`<h4>Citation</h4><p class="cite">${esc(e.citation)}</p>`);
      if (e.links.length) parts.push(`<h4>Links</h4><div class="links">${e.links.map(linkHtml).join("")}</div>`);
      if (e.related.length) {
        parts.push(`<h4>Related</h4><div class="links">${e.related.map((r) => r.onTimeline
          ? `<a href="#${esc(r.id)}" data-jump="${esc(r.id)}">${esc(r.title)}</a>`
          : r.links[0] ? linkHtml({ label: r.title, url: r.links[0].url }) : `<span>${esc(r.title)}</span>`).join("")}</div>`);
      }
      if (e.photos.length) parts.push(`<div class="photos">${e.photos.map((p) => `<a href="${esc(safeUrl(p))}" target="_blank" rel="noopener" aria-label="Open image full size"><img src="${esc(safeUrl(p))}" alt="${esc(e.title)}" loading="lazy"></a>`).join("")}</div>`);
      panel = `<button type="button" class="toggle" aria-expanded="false" aria-controls="${esc(panelId)}">Show details</button>
        <div class="panel" id="${esc(panelId)}" hidden>${parts.join("")}</div>`;
    }
    rows.push(`<li class="entry${side % 2 ? " right" : ""}${e.featured ? " featured" : ""}" style="grid-row:${gridRow}" data-cats="${esc(e.categories.join(" "))}" data-type="${esc(e.type)}">
      <article class="card" id="${esc(e.id)}" tabindex="-1">
        <p class="when">${esc(e.date)}<span class="kind">${esc(e.label || e.kind)}</span></p>
        <h3>${esc(e.title)}</h3>
        ${e.org ? `<p class="org">${esc(e.org)}</p>` : ""}
        ${e.summary ? `<p class="summary">${esc(e.summary)}</p>` : ""}
        <div class="tags">${tags}</div>
        ${panel}
      </article>
    </li>`);
    side++;
  });
  const tl = $("timeline");
  tl.innerHTML = rows.join("");

  const setOpen = (btn, open) => {
    btn.setAttribute("aria-expanded", String(open));
    document.getElementById(btn.getAttribute("aria-controls")).hidden = !open;
    btn.textContent = open ? "Hide details" : "Show details";
  };
  tl.addEventListener("click", (ev) => {
    const btn = ev.target.closest(".toggle");
    if (btn) { setOpen(btn, btn.getAttribute("aria-expanded") !== "true"); return; }
    const jump = ev.target.closest("[data-jump]");
    if (jump) { ev.preventDefault(); openEntry(jump.dataset.jump, true); }
  });
  const openEntry = (id, push) => {
    const card = document.getElementById(id);
    if (!card || !card.classList.contains("card")) return;
    const btn = card.querySelector(".toggle");
    if (btn) setOpen(btn, true);
    card.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    card.focus({ preventScroll: true });
    if (push) history.replaceState(null, "", `#${id}`);
  };

  // Filters: one theme and/or one type at a time. Both must match; everything else
  // is grayed out, never hidden.
  const TYPES = [
    { id: "experience", label: "Experience" },
    { id: "talks-media", label: "Talks and media" },
    { id: "projects-publications", label: "Projects and publications" },
  ];
  let activeCat = null;
  let activeKind = null;
  const chipRow = $("filter-row");
  const typeRow = $("type-row");
  const resetBtn = $("filter-reset");
  const renderFilters = () => {
    chipRow.innerHTML = S.categories.map((c) => `<button type="button" class="chip" data-cat="${esc(c.id)}" aria-pressed="${activeCat === c.id}" title="${esc(c.description)}">
      <span class="swatch" style="--c:var(--c-${esc(c.id)})"></span>${esc(c.label)}</button>`).join("");
    typeRow.innerHTML = TYPES.map((t) => `<button type="button" class="chip" data-kind="${esc(t.id)}" aria-pressed="${activeKind === t.id}">${esc(t.label)}</button>`).join("");
    resetBtn.hidden = !(activeCat || activeKind);
    let n = 0;
    tl.querySelectorAll(".entry").forEach((li) => {
      const match = (!activeCat || li.dataset.cats.split(" ").includes(activeCat)) && (!activeKind || li.dataset.type === activeKind);
      li.classList.toggle("dim", !match);
      if (match) n++;
    });
    const catLabel = activeCat ? catById[activeCat].label : "";
    const typeLabel = activeKind ? TYPES.find((t) => t.id === activeKind).label : "";
    const what = catLabel && typeLabel ? `${catLabel} (${typeLabel.toLowerCase()})` : catLabel || typeLabel;
    $("filter-status").textContent = what
      ? (n ? `Showing ${n} of ${S.timeline.length} entries: ${what}. The rest are grayed out.` : `Nothing matches ${what}. Try a different combination.`)
      : "";
  };
  const refocus = (sel) => { const el = document.querySelector(sel); if (el) el.focus(); };
  chipRow.addEventListener("click", (ev) => {
    const b = ev.target.closest(".chip");
    if (!b) return;
    activeCat = activeCat === b.dataset.cat ? null : b.dataset.cat;
    renderFilters();
    refocus(`#filter-row [data-cat="${b.dataset.cat}"]`);
  });
  typeRow.addEventListener("click", (ev) => {
    const b = ev.target.closest(".chip");
    if (!b) return;
    activeKind = activeKind === b.dataset.kind ? null : b.dataset.kind;
    renderFilters();
    refocus(`#type-row [data-kind="${b.dataset.kind}"]`);
  });
  resetBtn.addEventListener("click", () => {
    activeCat = null;
    activeKind = null;
    renderFilters();
    refocus("#filter-row .chip");
  });
  renderFilters();

  // Life outside work
  $("facts").innerHTML = S.funFacts.map((f) => `<li>${f.url ? `<a href="${esc(safeUrl(f.url))}" target="_blank" rel="noopener">${esc(f.text)}</a>` : esc(f.text)}</li>`).join("");

  // Keep "J-PAL" on one line (browsers otherwise break it at the hyphen).
  const keepTogether = (root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const hits = [];
    while (walker.nextNode()) if (walker.currentNode.nodeValue.includes("J-PAL")) hits.push(walker.currentNode);
    for (const node of hits) {
      const frag = document.createDocumentFragment();
      node.nodeValue.split("J-PAL").forEach((part, i) => {
        if (i) { const s = document.createElement("span"); s.className = "nb"; s.textContent = "J-PAL"; frag.append(s); }
        if (part) frag.append(part);
      });
      node.replaceWith(frag);
    }
  };
  keepTogether(document.body);

  // Deep links like audreylorvo.com/#ai-evidence-playbook open that entry.
  const fromHash = () => { const id = decodeURIComponent(location.hash.slice(1)); if (/^[\w-]+$/.test(id)) openEntry(id, false); };
  addEventListener("hashchange", fromHash);
  if (location.hash) fromHash();
}
