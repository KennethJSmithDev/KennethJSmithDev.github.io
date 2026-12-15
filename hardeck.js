"use strict";

// The only remote content source is a deliberately PUBLIC, allowlisted manifest.
// Private repository or workspace inventory never reaches this page.
const MANIFEST_URL = "https://raw.githubusercontent.com/KennethJSmithDev/KennethJSmithDev/main/achievements.public.json";
const ALLOWED_HOSTS = new Set([
  "community.intersystems.com",
  "globalmasters.intersystems.com",
  "openexchange.intersystems.com",
  "github.com"
]);
const FALLBACK = [
  {
    id: "intersystems-2026-codeforger",
    title: "Master Codeforger",
    category: "recognition",
    description: "Top 5% of the InterSystems Codeforgers guild; five published applications and thirteen releases in the 2026 recap.",
    evidenceUrl: "https://community.intersystems.com/user/650745/recap/2026",
    capturedAt: "2026-12-07"
  },
  {
    id: "global-masters-2026-12-07",
    title: "Global Masters",
    category: "ranking",
    description: "#181 worldwide and #24 in the U.S.; 52,590 lifetime points. December 7, 2026 snapshot, not a live ranking.",
    evidenceUrl: "https://globalmasters.intersystems.com/",
    capturedAt: "2026-12-07"
  }
];
const el = id => document.getElementById(id);
let cards = FALLBACK.slice();
let active = 0;

function approvedUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && ALLOWED_HOSTS.has(url.hostname) ? url.href : null;
  } catch { return null; }
}
function normalize(value) {
  if (!value || typeof value !== "object") return null;
  if (!/^[a-z0-9-]{2,96}$/.test(value.id || "")) return null;
  const link = approvedUrl(value.evidenceUrl);
  if (!link || typeof value.title !== "string" || typeof value.description !== "string") return null;
  return {
    id: value.id,
    title: value.title.slice(0, 90),
    category: String(value.category || "achievement").slice(0, 36),
    description: value.description.slice(0, 520),
    evidenceUrl: link,
    capturedAt: /^\d{4}-\d{2}-\d{2}$/.test(value.capturedAt) ? value.capturedAt : "undated"
  };
}
function currentHashIndex() {
  const id = decodeURIComponent(location.hash.slice(1));
  const found = cards.findIndex(c => c.id === id);
  return found < 0 ? null : found;
}
function render() {
  const card = cards[active];
  const count = cards.length;
  el("card-kind").textContent = "PUBLIC EVIDENCE · " + card.category.toUpperCase();
  el("card-index").textContent = String(active + 1).padStart(2, "0") + " / " + String(count).padStart(2, "0");
  el("card-kicker").textContent = card.category === "competition" ? "OFFICIAL TECHNOLOGY BONUS" : "INDEPENDENT CONTRIBUTION";
  el("card-title").textContent = card.title;
  el("card-description").textContent = card.description;
  el("card-date").textContent = "CAPTURED: " + card.capturedAt;
  el("card-source").href = card.evidenceUrl;
  el("pagination").textContent = (active + 1) + " / " + count;
  el("achievement-card").style.setProperty("--hue", String((active * 48 + 260) % 360));
  el("achievement-card").setAttribute("aria-label", card.title + ", card " + (active + 1) + " of " + count);
  for (const [i, button] of Array.from(el("card-selector").children).entries()) {
    button.setAttribute("aria-pressed", String(i === active));
    button.classList.toggle("selected", i === active);
  }
}
function select(index, updateHash = true) {
  active = (index + cards.length) % cards.length;
  if (updateHash) history.replaceState(null, "", "#" + encodeURIComponent(cards[active].id));
  render();
}
function makeSelectors() {
  const holder = el("card-selector");
  holder.replaceChildren();
  cards.forEach((card, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = card.title;
    button.setAttribute("aria-label", "Show " + card.title);
    button.addEventListener("click", () => select(index));
    holder.append(button);
  });
}
function rebuild(newCards) {
  const previous = cards[active]?.id;
  cards = newCards;
  makeSelectors();
  const hashIndex = currentHashIndex();
  select(hashIndex ?? Math.max(0, cards.findIndex(card => card.id === previous)), false);
}
el("previous").addEventListener("click", () => select(active - 1));
el("next").addEventListener("click", () => select(active + 1));
window.addEventListener("hashchange", () => { const i = currentHashIndex(); if (i !== null) select(i, false); });
document.addEventListener("keydown", event => {
  if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
  if (event.key === "ArrowLeft") select(active - 1);
  if (event.key === "ArrowRight") select(active + 1);
});
if (matchMedia("(hover: hover) and (pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const surface = el("achievement-card");
  surface.addEventListener("pointermove", event => {
    const rect = surface.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    surface.style.setProperty("--rx", ((0.5 - y) * 9).toFixed(2) + "deg");
    surface.style.setProperty("--ry", ((x - 0.5) * 9).toFixed(2) + "deg");
    surface.style.setProperty("--px", (x * 100).toFixed(1) + "%");
    surface.style.setProperty("--py", (y * 100).toFixed(1) + "%");
  });
  surface.addEventListener("pointerleave", () => {
    surface.style.setProperty("--rx", "0deg");
    surface.style.setProperty("--ry", "0deg");
    surface.style.setProperty("--px", "50%");
    surface.style.setProperty("--py", "50%");
  });
}
async function latestPublicRelease(project) {
  if (!project || !/^[a-z0-9-]{2,80}$/.test(project.id || "")) return null;
  if (!/^KennethJSmithDev\/[A-Za-z0-9_.-]+$/.test(project.repository || "")) return null;
  const response = await fetch("https://api.github.com/repos/" + project.repository + "/releases/latest", {
    mode: "cors", credentials: "omit", headers: { "Accept": "application/vnd.github+json" }
  });
  if (!response.ok) return null;
  const release = await response.json();
  if (!release || release.draft || !release.published_at) return null;
  const url = approvedUrl(release.html_url);
  if (!url) return null;
  const tag = String(release.tag_name || "").slice(0, 32);
  if (!tag) return null;
  return normalize({
    id: project.id + "-release",
    title: String(project.title || "Public project").slice(0, 58) + " " + tag,
    category: "release",
    description: "Latest publicly published GitHub release (" + tag + "). " +
      String(project.description || "").slice(0, 260),
    evidenceUrl: url,
    capturedAt: release.published_at.slice(0, 10)
  });
}
rebuild(FALLBACK);
(async () => {
  try {
    const response = await fetch(MANIFEST_URL, { mode: "cors", cache: "no-cache", credentials: "omit" });
    if (!response.ok) throw Error("public feed unavailable");
    const data = await response.json();
    if (data.sourcePolicy !== "PUBLIC_EVIDENCE_ONLY" || !Array.isArray(data.achievements)) throw Error("source gate failed");
    const normalized = data.achievements.map(normalize).filter(Boolean);
    if (!normalized.length) throw Error("public feed is empty");
    if (new Set(normalized.map(x => x.id)).size !== normalized.length) throw Error("duplicate achievement IDs");
    const projectList = Array.isArray(data.projects) ? data.projects.slice(0, 8) : [];
    const releaseResults = await Promise.allSettled(projectList.map(latestPublicRelease));
    const releaseCards = releaseResults.filter(x => x.status === "fulfilled" && x.value).map(x => x.value);
    rebuild(normalized.concat(releaseCards));
    el("feed-status").textContent = "Approved public manifest: " +
      normalized.length + " evidence cards; " + releaseCards.length +
      " live public-release cards. Updated " + String(data.updated || "date unavailable") + ".";
  } catch (error) {
    el("feed-status").textContent = "Showing the embedded dated snapshot. Live public manifest not available; no private data was queried.";
  }
})();
