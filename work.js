// Renders the "Work" page (work.html) from window.SITE.works.
{
  const S = window.SITE;
  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u) => (/^javascript:/i.test(String(u)) ? "#" : u);
  const newTab = (u) => /^https?:\/\//i.test(u) || /\.pdf$/i.test(u);
  const linkHtml = (l, cls = "") => `<a${cls ? ` class="${cls}"` : ""} href="${esc(safeUrl(l.url))}"${newTab(l.url) ? ' target="_blank" rel="noopener"' : ""}>${esc(l.label)}</a>`;

  const SECTIONS = [
    { id: "publications", title: "Publications", kind: "Writing" },
    { id: "talks", title: "Talks", kind: "Talk" },
    { id: "projects", title: "Projects", kind: "Project" },
    { id: "media", title: "In the media", kind: "Press" },
  ];

  const itemHtml = (w) => {
    const primary = w.links[0];
    const title = primary
      ? `<a href="${esc(safeUrl(primary.url))}"${newTab(primary.url) ? ' target="_blank" rel="noopener"' : ""}>${esc(w.title)}</a>`
      : esc(w.title);
    const more = w.links.length > 1 ? `<div class="links">${w.links.map((l) => linkHtml(l)).join("")}</div>` : "";
    const anchor = w.onTimeline ? w.id : (w.related.find((r) => r.onTimeline) || {}).id;
    const timelineLink = anchor ? `<a class="on-timeline" href="./#${esc(anchor)}">See on my timeline</a>` : "";
    return `<li class="work-item">
      ${w.date ? `<p class="when">${esc(w.date)}</p>` : ""}
      <h3>${title}</h3>
      ${w.org ? `<p class="org">${esc(w.org)}</p>` : ""}
      ${w.location ? `<p class="place"><svg class="pin" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5c-3.9 0-7 3-7 6.9 0 5.1 6.2 11.4 6.5 11.7.3.3.7.3 1 0 .3-.3 6.5-6.6 6.5-11.7 0-3.9-3.1-6.9-7-6.9Zm0 9.6a2.7 2.7 0 1 1 0-5.4 2.7 2.7 0 0 1 0 5.4Z"/></svg><span>${esc(w.location)}</span></p>` : ""}
      ${w.summary ? `<p class="summary">${esc(w.summary)}</p>` : ""}
      ${w.kind === "Project" && w.details ? `<p class="summary credit">${esc(w.details)}</p>` : ""}
      ${more || timelineLink ? `<div class="work-foot">${more}${timelineLink}</div>` : ""}
    </li>`;
  };

  const used = SECTIONS.filter((sec) => S.works.some((w) => w.kind === sec.kind));
  $("work").innerHTML = used.map((sec) => `
    <section class="work-section" id="${sec.id}" aria-labelledby="${sec.id}-h">
      <div class="wrap work-grid">
        <h2 id="${sec.id}-h">${esc(sec.title)}</h2>
        <ol class="work-list">${S.works.filter((w) => w.kind === sec.kind).map(itemHtml).join("")}</ol>
      </div>
    </section>`).join("");
  $("jump").innerHTML = used.map((sec) => `<a href="#${sec.id}">${esc(sec.title)}</a>`).join("");

  const profileLinks = [...S.links];
  if (S.resume) profileLinks.push({ label: "Resume", url: S.resume });
  $("foot-links").innerHTML = profileLinks.map((l) => linkHtml(l)).join("");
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
}
