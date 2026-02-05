import "./input.css";

/* =========================
   Mobile menu
========================= */
const mobileBtn = document.querySelector("#mobileBtn");
const mobileMenu = document.querySelector("#mobileMenu");
mobileBtn?.addEventListener("click", () => mobileMenu?.classList.toggle("hidden"));

/* =========================
   Device / perf
========================= */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTouch =
  "ontouchstart" in window ||
  navigator.maxTouchPoints > 0 ||
  window.matchMedia("(pointer: coarse)").matches;

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

function baseTransform(el) {
  const t = getComputedStyle(el).transform;
  return t && t !== "none" ? t : "";
}

function protect(el) {
  el.style.pointerEvents = "none";
  el.style.userSelect = "none";
  el.style.willChange = "transform";
}

/* =========================
   Collect layers
========================= */
const imgs = [...document.querySelectorAll("img")];

// auto-detect blur without touching HTML blur
const blurConfigs = [
  { key: "blur1", p: 0.06, m: 3 },
  { key: "blur2", p: 0.10, m: 6 },
  { key: "blur3", p: 0.16, m: 10 },
];

const blurLayers = blurConfigs
  .map((cfg) => {
    const el = imgs.find((img) => (img.getAttribute("src") || "").includes(cfg.key));
    if (!el) return null;

    protect(el);

    // keep blur wrapper behind content
    const parent = el.parentElement;
    if (parent?.id === "scene") {
      parent.style.zIndex = "-10";
      parent.style.pointerEvents = "none";
    }

    return { el, ...cfg, base: baseTransform(el) };
  })
  .filter(Boolean);

// layer system via class
const classLayers = [...document.querySelectorAll(".layer")].map((el) => {
  protect(el);
  const cs = getComputedStyle(el);
  return {
    el,
    p: parseFloat(cs.getPropertyValue("--p")) || 0.12,
    m: parseFloat(cs.getPropertyValue("--m")) || 8,
    base: baseTransform(el),
  };
});

const layers = [...blurLayers, ...classLayers];

/* =========================
   Scroll + mouse state
========================= */
let scrollTarget = 0;
let scrollCurrent = 0;

let mouseTX = 0,
  mouseTY = 0;
let mouseX = 0,
  mouseY = 0;

function onScroll() {
  scrollTarget = window.scrollY || document.documentElement.scrollTop || 0;
}

function onMouse(e) {
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;
  mouseTX = clamp((e.clientX - cx) / cx, -1, 1);
  mouseTY = clamp((e.clientY - cy) / cy, -1, 1);
}

/* =========================
   RAF loop (smooth)
========================= */
function animate() {
  // easing scroll (lebih berasa)
  scrollCurrent += (scrollTarget - scrollCurrent) * 0.08;

  // easing mouse
  mouseX += (mouseTX - mouseX) * 0.08;
  mouseY += (mouseTY - mouseY) * 0.08;

  layers.forEach((l) => {
    const sy = -scrollCurrent * l.p;

    // mouse only on desktop
    const mx = isTouch ? 0 : mouseX * l.m;
    const my = isTouch ? 0 : mouseY * l.m;

    if (l.base) l.el.style.transform = `${l.base} translate3d(${mx}px, ${sy + my}px, 0)`;
    else l.el.style.transform = `translate3d(${mx}px, ${sy + my}px, 0)`;
  });

  requestAnimationFrame(animate);
}

/* =========================
   Init
========================= */
if (!reduceMotion && layers.length) {
  window.addEventListener("scroll", onScroll, { passive: true });
  if (!isTouch) window.addEventListener("mousemove", onMouse, { passive: true });

  onScroll();
  animate();
}

/* =========================
   Reveal
========================= */
document.querySelectorAll(".reveal").forEach((el, i) => {
  el.animate(
    [
      { opacity: 0, transform: "translateY(18px)" },
      { opacity: 1, transform: "translateY(0)" },
    ],
    { duration: 700, delay: i * 80, easing: "ease-out", fill: "forwards" }
  );
});