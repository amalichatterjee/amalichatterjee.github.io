// ---------- Mobile menu ----------
const toggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("site-nav");

toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", open);
  toggle.textContent = open ? "Close" : "Menu";
});
nav.querySelectorAll("a").forEach((link) =>
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.textContent = "Menu";
  })
);

// ---------- Header border once you scroll ----------
const header = document.querySelector(".site-header");
const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ---------- Footer year ----------
document.getElementById("year").textContent = new Date().getFullYear();

// ---------- Topographic map in the hero ----------
// Draws contour rings around a "peak" with a "You are here" pin.
// Change SEED for a different landscape.
const SEED = 7;

function rng(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function drawContours() {
  const svg = document.getElementById("contours");
  const { width: w, height: h } = svg.getBoundingClientRect();
  if (!w || !h) return;

  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  svg.innerHTML = "";
  const ns = "http://www.w3.org/2000/svg";
  const rand = rng(SEED);

  const mobile = w < 760;
  const cx = mobile ? w * 0.7 : w * 0.72;
  const cy = mobile ? h * 0.26 : h * 0.42;
  const maxR = Math.hypot(w, h) * 0.75;

  // Random wobble terms shared by every ring so the rings nest like real terrain
  const waves = Array.from({ length: 5 }, (_, i) => ({
    k: i + 2,
    amp: (0.05 + rand() * 0.09) / (i * 0.55 + 1),
    phase: rand() * Math.PI * 2,
  }));

  const rings = mobile ? 14 : 22;
  for (let i = 0; i < rings; i++) {
    const t = (i + 1) / rings;
    const base = 18 + Math.pow(t, 1.35) * maxR;
    const pts = [];
    const steps = 140;
    for (let s = 0; s <= steps; s++) {
      const a = (s / steps) * Math.PI * 2;
      let r = base;
      waves.forEach((wv) => {
        r += base * wv.amp * Math.sin(wv.k * a + wv.phase + t * 1.4);
      });
      pts.push([cx + Math.cos(a) * r * 1.25, cy + Math.sin(a) * r * 0.85]);
    }
    const d =
      pts.map((p, j) => `${j ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("") + "Z";

    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", d);
    path.setAttribute("class", i % 5 === 4 ? "index draw" : "draw");
    svg.appendChild(path);
    const len = path.getTotalLength();
    path.style.setProperty("--len", len);
    path.style.setProperty("--delay", `${i * 0.05}s`);
  }

  // "You are here" pin near the summit
  const g = document.createElementNS(ns, "g");
  g.setAttribute("class", "pin");
  const px = cx - 6, py = cy + 4;
  g.innerHTML = `
    <circle class="pin-ring" cx="${px}" cy="${py}" r="14"></circle>
    <circle class="pin-dot" cx="${px}" cy="${py}" r="5"></circle>
    <text class="pin-label" x="${px + 22}" y="${py + 4}">You are here</text>`;
  svg.appendChild(g);
}

drawContours();
// Redraw only when the width changes (ignores mobile address-bar height jumps)
let resizeTimer;
let lastWidth = window.innerWidth;
window.addEventListener("resize", () => {
  if (window.innerWidth === lastWidth) return;
  lastWidth = window.innerWidth;
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(drawContours, 150);
});

// ---------- Outreach demo (all made up; nothing is sent) ----------
(() => {
  const rowsEl = document.getElementById("sheet-rows");
  const form = document.getElementById("sheet-form");
  const draftEl = document.getElementById("draft");
  const countEl = document.getElementById("draft-count");
  const sampleBtn = document.getElementById("demo-sample");
  if (!rowsEl || !form) return;

  const samples = [
    ["Juniper & Thread", "Maya", "Brooklyn"],
    ["The Loom Room", "Theo", "Portland"],
    ["Fieldwork Goods", "Priya", "Oakland"],
    ["Salt House Shop", "Lena", "Hudson"],
    ["Common Thread Co.", "Sam", "Chicago"],
    ["Marigold Market", "Ana", "Austin"],
  ];
  let sampleIndex = 0;
  let drafts = 0;

  const esc = (t) => t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 20) || "store";

  function addRow(store, contact, city, instant) {
    const tr = document.createElement("tr");
    tr.className = instant ? "" : "new";
    tr.innerHTML = `<td>${esc(store)}</td><td>${esc(contact)}</td><td>${esc(city)}</td>` +
      `<td><span class="status ${instant ? "ready" : "working"}">${instant ? "Draft ready" : "Writing draft…"}</span></td>`;
    rowsEl.appendChild(tr);
    const box = rowsEl.closest(".sheet-scroll"); box.scrollTop = box.scrollHeight;
    if (instant) { drafts++; countEl.textContent = drafts; return; }

    draftEl.classList.add("typing");
    setTimeout(() => {
      const status = tr.querySelector(".status");
      status.className = "status ready";
      status.textContent = "Draft ready";
      drafts++;
      countEl.textContent = drafts;
      showDraft(store, contact, city);
      draftEl.classList.remove("typing");
    }, 900);
  }

  function showDraft(store, contact, city) {
    const s = esc(store), c = esc(contact);
    const L = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
    draftEl.innerHTML = `
      <p class="meta">To: <span class="hl">${c.toLowerCase()}@${slug(store)}.com</span> (${s})</p>
      <p class="meta">From: Kristina, Inner Child</p>
      <p class="subject">Inner Child wholesale</p>
      <p>Hi <span class="hl">${c}</span>,</p>
      <p>I'm Kristina from the NYC-based home goods and accessories brand, ${L("https://www.shopinnerchild.com", "Inner Child")}.</p>
      <p>At Inner Child, we bring happiness into people's lives through whimsical and joyful home decor and accessories. Designed in New York City, our products are handmade, hand-loomed, or hand-printed by our skilled artisan partners around the world. We ship quickly from our warehouse in Pennsylvania.</p>
      <p>We would love to be stocked at your store! We have a great collection of unique home decor (ranging from table linens to exquisitely crafted lampshades), stationery and accessories that sell through wonderfully. Our holiday collection (stockings, stationery, gift bags, tree skirts) has also been a huge hit with retailers this trade show season.</p>
      <p>You can find us on ${L("https://faire.com/direct/innerchildhome", "Faire")} or sign up for a trade account on our ${L("https://www.shopinnerchild.com/pages/wholesale-application", "website")}. You can also access our catalog ${L("https://heyzine.com/flip-book/ce168928c1.html#page/1", "here")}.</p>
      <p>We'd love to be a part of your store. Please let us know if you have any questions!</p>
      <p>Best,<br>Kristina</p>
      <img src="assets/inner-child.jpg" alt="Inner Child">`;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = new FormData(form);
    const store = d.get("store").trim(), contact = d.get("contact").trim(), city = d.get("city").trim();
    if (!store || !contact || !city) return;
    addRow(store, contact, city, false);
    form.reset();
    form.querySelector("input").focus();
  });

  sampleBtn.addEventListener("click", () => {
    const [s, c, ci] = samples[sampleIndex % samples.length];
    sampleIndex++;
    addRow(s, c, ci, false);
  });

  // Start with two rows already done, like a sheet in progress
  addRow("Greenpoint Supply", "Jordan", "Brooklyn", true);
  addRow("Little Lark", "Rosa", "San Francisco", true);
  showDraft("Little Lark", "Rosa", "San Francisco");
})();

// ---------- Canva deck viewer ----------
(() => {
  const modal = document.getElementById("deck-modal");
  const iframe = document.getElementById("deck-iframe");
  const title = document.getElementById("deck-title");
  const openLink = document.getElementById("deck-open");
  if (!modal) return;

  // Accepts a Canva link (view, embed, or the iframe code from its Embed menu) or a Google Slides link.
  function toEmbed(raw) {
    const g = raw.match(/https:\/\/docs\.google\.com\/presentation\/d\/([A-Za-z0-9_-]+)/);
    if (g) {
      const base = `https://docs.google.com/presentation/d/${g[1]}`;
      return { embed: `${base}/embed?start=false&loop=false`, open: `${base}/view`, label: "Open in Google Slides" };
    }
    const m = raw.match(/https:\/\/www\.canva\.com\/design\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+\/(view|watch)/);
    if (m) {
      const view = m[0].replace(/\/watch$/, "/view");
      return { embed: view + "?embed", open: view, label: "Open in Canva" };
    }
    return null;
  }

  document.querySelectorAll(".deck-btn").forEach((btn) => {
    const link = toEmbed(btn.dataset.deck || "");
    if (!link) {
      const p = btn.closest("p");
      if (p.querySelectorAll("a, button").length > 1) btn.hidden = true; else p.hidden = true;
      return;
    }
    btn.addEventListener("click", () => {
      title.textContent = btn.dataset.title || "Project deck";
      openLink.href = link.open;
      openLink.textContent = link.label;
      iframe.src = link.embed;
      if (modal.showModal) modal.showModal(); else window.open(link.open, "_blank");
    });
  });

  const close = () => { modal.close(); iframe.src = "about:blank"; };
  document.getElementById("deck-close").addEventListener("click", close);
  modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
  modal.addEventListener("close", () => { iframe.src = "about:blank"; });
})();
