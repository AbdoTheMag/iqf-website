// ---- Settings: replace with your real email ----
const CONTACT_EMAIL = "hello@example.com";

const yr = document.getElementById("year");
if (yr) yr.textContent = new Date().getFullYear();

// ---- Contact form: opens the visitor's email app (no backend needed on GitHub Pages) ----
const form = document.getElementById("contact-form");
if (form) form.addEventListener("submit", (e) => {
  e.preventDefault();
  const d = new FormData(form);
  const subject = encodeURIComponent("Enquiry from " + d.get("name"));
  const body = encodeURIComponent(d.get("message") + "\n\nName: " + d.get("name") + "\nEmail: " + d.get("email"));
  form.querySelector(".form__status").textContent = "Opening your email app...";
  location.href = "mailto:" + CONTACT_EMAIL + "?subject=" + subject + "&body=" + body;
});

// ---- Hero: pieces floating on rising cold air, each kept apart from the others ----
(() => {
  const canvas = document.getElementById("flow");
  if (!canvas) return;
  const hero = canvas.parentElement;
  const ctx = canvas.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TAU = Math.PI * 2;
  const KINDS = [["berry", "#E8465F"], ["pea", "#8BD450"], ["cube", "#FFB938"], ["leaf", "#4FBF8B"], ["pea", "#8BD450"], ["berry", "#E8465F"]];
  let W, H, Z, ps = [], mouse = null, raf = 0, last = 0, running = false;

  function setup() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = hero.clientWidth; H = hero.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    Z = W >= 900 ? { x0: W * 0.5, x1: W - 32, y0: H * 0.16, y1: H * 0.86 }
                 : { x0: 24, x1: W - 24, y0: H * 0.52, y1: H - 48 };
    const n = Math.max(22, Math.min(64, Math.round((Z.x1 - Z.x0) * (Z.y1 - Z.y0) / 9000)));
    const rs = W >= 900 ? 11 : 8;
    ps = Array.from({ length: n }, (_, i) => {
      const [kind, color] = KINDS[Math.floor(Math.random() * KINDS.length)];
      const hx = Z.x0 + (Z.x1 - Z.x0) * ((i * 0.7548) % 1);
      const hy = Z.y0 + (Z.y1 - Z.y0 - 40) * ((i * 0.618) % 1);
      return { kind, color, r: rs + Math.random() * rs * 0.7, hx, hy, x: hx, y: reduce ? hy : H + 40 + Math.random() * 260,
        vx: 0, vy: 0, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 0.02, ph: Math.random() * TAU,
        f: 0.6 + Math.random() * 0.8, age: 0, delay: reduce ? 0 : Math.random() * 90 };
    });
    if (reduce) { for (let i = 0; i < 80; i++) step(0, 1); draw(); }
  }

  function step(t, dt) {
    for (const p of ps) {
      p.age += dt;
      if (p.age < p.delay) continue;
      p.vy += ((p.hy - p.y) * 0.0035 + Math.sin(t * 0.0012 * p.f + p.ph) * 0.03) * dt;
      p.vx += ((p.hx - p.x) * 0.0008 + Math.sin(t * 0.0007 * p.f + p.ph * 2) * 0.02) * dt;
      if (mouse) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 130 && d > 0) { const f = (1 - d / 130) * 0.9 * dt; p.vx += dx / d * f; p.vy += dy / d * f; }
      }
    }
    for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i], b = ps[j], dx = b.x - a.x, dy = b.y - a.y, min = (a.r + b.r) * 2.4, d2 = dx * dx + dy * dy;
      if (d2 < min * min && d2 > 0.01) {
        const d = Math.sqrt(d2), f = (min - d) / min * 0.06 * dt, ux = dx / d, uy = dy / d;
        a.vx -= ux * f; a.vy -= uy * f; b.vx += ux * f; b.vy += uy * f;
      }
    }
    for (const p of ps) {
      p.vx *= Math.pow(0.95, dt); p.vy *= Math.pow(0.93, dt);
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt + p.vx * 0.01;
    }
  }

  function shape(p) {
    const r = p.r;
    ctx.beginPath();
    if (p.kind === "pea") ctx.arc(0, 0, r * 0.8, 0, TAU);
    else if (p.kind === "cube") { ctx.rect(-r * 0.8, -r * 0.8, r * 1.6, r * 1.6); if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(-r * 0.8, -r * 0.8, r * 1.6, r * 1.6, r * 0.35); } }
    else if (p.kind === "leaf") { ctx.moveTo(0, -r * 1.2); ctx.quadraticCurveTo(r * 1.1, 0, 0, r * 1.2); ctx.quadraticCurveTo(-r * 1.1, 0, 0, -r * 1.2); }
    else { ctx.moveTo(0, r * 1.15); ctx.bezierCurveTo(r * 1.3, r * 0.2, r, -r, 0, -r * 0.7); ctx.bezierCurveTo(-r, -r, -r * 1.3, r * 0.2, 0, r * 1.15); }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const g = ctx.createLinearGradient(0, Z.y1, 0, Z.y0);
    g.addColorStop(0, "rgba(127,211,234,.16)"); g.addColorStop(1, "rgba(127,211,234,0)");
    ctx.fillStyle = g; ctx.fillRect(Z.x0 - 10, Z.y0, Z.x1 - Z.x0 + 20, Z.y1 - Z.y0);
    ctx.strokeStyle = "rgba(255,255,255,.22)"; ctx.lineWidth = 2; ctx.setLineDash([2, 8]);
    ctx.beginPath(); ctx.moveTo(Z.x0 - 10, Z.y1 + 8); ctx.lineTo(Z.x1 + 10, Z.y1 + 8); ctx.stroke(); ctx.setLineDash([]);
    for (const p of ps) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      shape(p); ctx.fillStyle = p.color; ctx.fill();
      ctx.lineWidth = 1.2; ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.3)"; ctx.beginPath();
      ctx.ellipse(-p.r * 0.25, -p.r * 0.3, p.r * 0.28, p.r * 0.16, -0.6, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }

  function frame(t) {
    const dt = Math.min(2.5, (t - last) / 16.667 || 1); last = t;
    step(t, dt); draw(); raf = requestAnimationFrame(frame);
  }

  hero.addEventListener("pointermove", (e) => { const b = canvas.getBoundingClientRect(); mouse = { x: e.clientX - b.left, y: e.clientY - b.top }; });
  hero.addEventListener("pointerleave", () => (mouse = null));

  let timer;
  new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(setup, 150); }).observe(hero);
  setup();

  if (!reduce) {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
      else if (!e.isIntersecting) { running = false; cancelAnimationFrame(raf); }
    }).observe(hero);
  }
})();

// ---- Prefill the quote form from the products page
(() => {
  const msg = document.querySelector("#contact-form textarea");
  const p = new URLSearchParams(location.search).get("p");
  if (msg && p && !msg.value) msg.value = "Products: " + p + "\nQuantity: \nDelivery destination: ";
})();

// ---- Products page: filter and build an enquiry
(() => {
  const grid = document.getElementById("cats");
  if (!grid) return;
  const sel = new Set(), bar = document.getElementById("bar"), cnt = document.getElementById("count"), link = document.getElementById("qlink");
  const fb = [...document.querySelectorAll(".filter button")];
  fb.forEach((b) => b.addEventListener("click", () => {
    fb.forEach((x) => x.setAttribute("aria-pressed", x === b));
    grid.querySelectorAll(".cat").forEach((c) => (c.hidden = b.dataset.f !== "all" && c.dataset.g !== b.dataset.f));
  }));
  grid.addEventListener("click", (e) => {
    const b = e.target.closest(".add"); if (!b) return;
    const n = b.closest(".cat").dataset.n, on = !sel.has(n);
    on ? sel.add(n) : sel.delete(n);
    b.setAttribute("aria-pressed", on); b.textContent = on ? "Added" : "Add to enquiry";
    bar.hidden = !sel.size;
    cnt.textContent = sel.size + (sel.size === 1 ? " product selected" : " products selected");
    link.href = "index.html?p=" + encodeURIComponent([...sel].join(", ")) + "#contact";
  });
})();

// ---- Why IQF page: block vs IQF demo
(() => {
  const d = document.getElementById("demo"); if (!d) return;
  const cap = document.getElementById("demo-cap"), bs = [...document.querySelectorAll(".demo .seg button")];
  const T = { block: "Block frozen: pieces fuse together, so you have to thaw the lot.", iqf: "IQF: every piece stays separate, so you take exactly what you need." };
  bs.forEach((b) => b.addEventListener("click", () => {
    d.dataset.mode = b.dataset.m; cap.textContent = T[b.dataset.m];
    bs.forEach((x) => x.setAttribute("aria-pressed", x === b));
  }));
})();
