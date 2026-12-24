(function () {
  const c = document.getElementById("snow"),
    x = c.getContext("2d");
  let W,
    H,
    F = [],
    raf = 0,
    on = !matchMedia("(prefers-reduced-motion: reduce)").matches,
    last = 0;
  try {
    const q = localStorage.getItem("snow");
    if (q) on = q === "1";
  } catch (e) {}
  const CW = 6,
    piles = new Map(),
    ground = { h: [], max: 42 };
  let ledges = [],
    seen = 0;
  const find = () => {
    ledges = [...document.querySelectorAll(".nav,.main-card,.sk-panel,.fm-card,.ar,#waPanel")];
  };
  const shown = (el) =>
    el.checkVisibility
      ? el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
      : el.offsetParent !== null;
  const spots = () => {
    const out = [{ P: ground, l: 0, y: H, w: W }];
    for (const el of ledges) {
      const r = el.getBoundingClientRect();
      if (r.width < 60 || r.top < 8 || r.top > H - 50 || !shown(el)) continue;
      let P = piles.get(el);
      if (!P) {
        P = { h: [], max: 14 };
        piles.set(el, P);
      }
      out.push({ P, l: r.left, y: r.top, w: r.width });
    }
    return out;
  };
  const land = (f, old, list) => {
    for (let k = list.length - 1; k >= 0; k--) {
      const q = list[k],
        i = ((f.x - q.l) / CW) | 0,
        n = Math.ceil(q.w / CW);
      if (f.x < q.l || f.x > q.l + q.w) continue;
      const top = q.y - (q.P.h[i] || 0);
      if (old <= top + 1 && f.y >= top) {
        const cap = q.P.max * Math.min(1, 0.25 + Math.min(i, n - 1 - i) / 6);
        for (let j = -2; j <= 2; j++) {
          const m = i + j;
          if (m >= 0 && m < n) q.P.h[m] = Math.min(cap, (q.P.h[m] || 0) + (3 - Math.abs(j)) * 0.45);
        }
        return true;
      }
    }
    return false;
  };
  const heap = (q) => {
    const n = Math.ceil(q.w / CW),
      h = q.P.h;
    x.beginPath();
    x.moveTo(q.l, q.y + 1);
    for (let i = 0; i < n; i++)
      x.lineTo(
        q.l + Math.min(q.w, i * CW + CW / 2),
        q.y - ((h[i - 1] || 0) + (h[i] || 0) * 2 + (h[i + 1] || 0)) / 4,
      );
    x.lineTo(q.l + q.w, q.y + 1);
    x.closePath();
    x.fill();
  };
  const sweep = (e) => {
    if (!on) return;
    for (const q of spots()) {
      if (e.clientY < q.y - q.P.max - 10 || e.clientY > q.y + 10) continue;
      for (let i = 0; i < q.P.h.length; i++) if (Math.abs(q.l + i * CW - e.clientX) < 30) q.P.h[i] *= 0.6;
    }
  };
  addEventListener("pointermove", sweep, { passive: true });
  addEventListener("pointerdown", sweep, { passive: true });
  const size = () => {
    if (innerWidth !== W) {
      ground.h = [];
      piles.clear();
    }
    const r = devicePixelRatio || 1;
    W = innerWidth;
    H = innerHeight;
    c.width = W * r;
    c.height = H * r;
    x.setTransform(r, 0, 0, r, 0, 0);
    F = Array.from({ length: Math.min(180, Math.max(70, (W / 7) | 0)) }, (_, i) => {
      const z = Math.random();
      return { x: Math.random() * W, y: Math.random() * H, z, star: i % 9 === 0, p: Math.random() * 6 };
    });
  };
  const draw = (t) => {
    const d = Math.min(3, (t - last) / 16 || 1);
    last = t;
    x.clearRect(0, 0, W, H);
    x.fillStyle = x.strokeStyle = "#fff";
    if (t - seen > 1000) {
      seen = t;
      find();
    }
    const list = spots();
    for (const f of F) {
      const old = f.y;
      f.y += (0.25 + f.z * 0.7) * d;
      f.x += Math.sin(t / 1800 + f.p) * 0.35 * d;
      if (land(f, old, list) || f.y > H + 8) {
        f.y = -8;
        f.x = Math.random() * W;
      }
      x.globalAlpha = 0.3 + f.z * 0.55;
      x.beginPath();
      if (f.star) {
        const R = 4 + f.z * 3,
          q = t / 2500 + f.p;
        for (let k = 0; k < 3; k++) {
          const u = q + (k * Math.PI) / 3,
            dx = Math.cos(u) * R,
            dy = Math.sin(u) * R;
          x.moveTo(f.x - dx, f.y - dy);
          x.lineTo(f.x + dx, f.y + dy);
        }
        x.lineWidth = 1;
        x.stroke();
      } else {
        x.arc(f.x, f.y, 0.8 + f.z * 2, 0, 7);
        x.fill();
      }
    }
    x.globalAlpha = 0.92;
    list.forEach(heap);
    x.globalAlpha = 1;
    raf = requestAnimationFrame(draw);
  };
  const set = () => {
    cancelAnimationFrame(raf);
    ground.h = [];
    piles.clear();
    x.clearRect(0, 0, W, H);
    if (on) raf = requestAnimationFrame(draw);
  };
  const b = document.createElement("button");
  b.className = "b";
  b.textContent = "❄";
  b.title = "Snow on/off";
  b.setAttribute("aria-label", "Toggle snow");
  b.onclick = () => {
    on = !on;
    try {
      localStorage.setItem("snow", on ? "1" : "0");
    } catch (e) {}
    set();
  };
  const h = document.querySelector(".ar header");
  if (h) h.insertBefore(b, h.querySelector(".ar-x"));
  addEventListener("resize", size);
  size();
  set();
})();
