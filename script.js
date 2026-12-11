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

// ---------- Metro map: draw the lines in once ----------
document.querySelectorAll(".metro .draw").forEach((path, i) => {
  path.style.setProperty("--len", path.getTotalLength());
  path.style.setProperty("--delay", `${i * 0.35}s`);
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
      <div class="sig">
        <p class="sig-dash">--</p>
        <img src="assets/inner-child-logo.png" alt="Inner Child" width="200">
        <p class="sig-name">Kristina</p>
        <p>${L("https://www.shopinnerchild.com", "Inner Child")}</p>
        <p class="sig-tag">Design Intervention x Craft Revival<br>Direct from Artisan</p>
      </div>`;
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

// ---------- Image carousels ----------
document.querySelectorAll(".carousel").forEach((car) => {
  const track = car.querySelector(".car-track");
  const slides = [...car.querySelectorAll(".car-slide")];
  const cap = car.querySelector(".car-cap");
  const count = car.querySelector(".car-count");
  const [prev, next] = car.querySelectorAll(".car-btn");
  let index = 0;

  function show(i) {
    index = i;
    cap.textContent = slides[i].querySelector("figcaption")?.textContent || "";
    count.textContent = `${i + 1} / ${slides.length}`;
    prev.disabled = i === 0;
    next.disabled = i === slides.length - 1;
  }
  function go(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    track.scrollTo({ left: slides[i].offsetLeft - track.offsetLeft, behavior: "smooth" });
    show(i);
  }

  prev.addEventListener("click", () => go(index - 1));
  next.addEventListener("click", () => go(index + 1));
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1); }
  });
  // Keep the caption and counter in step with swipes and trackpad scrolls
  let t;
  track.addEventListener("scroll", () => {
    clearTimeout(t);
    t = setTimeout(() => show(Math.round(track.scrollLeft / track.clientWidth)), 80);
  });

  if (slides.length < 2) car.querySelector(".car-nav").hidden = true;
  show(0);
});
