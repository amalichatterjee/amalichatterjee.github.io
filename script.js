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
