/* ══════════════════════════════════════════════════
   NAV — dock on phones & tablets, top bar on desktop
══════════════════════════════════════════════════ */
(function () {
  /* hash router: #/projects, #/experience … (works on GitHub Pages, keeps music and chat alive between pages) */
  const ROUTES = ["home", "projects", "experience", "about", "skills", "contact"];
  const TITLES = {
    home: "Nishchal Shrestha | UI/UX Designer & Web Developer in Dharan, Nepal",
    projects: "Projects | Nishchal Shrestha",
    experience: "Experience | Nishchal Shrestha",
    about: "About | Nishchal Shrestha",
    skills: "Skills | Nishchal Shrestha",
    contact: "Contact | Nishchal Shrestha",
  };
  const DESCS = {
    home: "Portfolio of Nishchal Shrestha, a UI/UX designer, web developer and video creator from Dharan, Nepal. See projects, skills and get in touch.",
    projects:
      "Selected work by Nishchal Shrestha: UI/UX case studies, Python tools, deep learning experiments and creative coding.",
    experience:
      "The journey of Nishchal Shrestha: marketing, video editing, UI/UX and graphic design roles, internships and certifications.",
    about:
      "About Nishchal Shrestha, a UI/UX designer, web developer and content creator from Dharan, Nepal, and where he studied.",
    skills:
      "Skills and tools of Nishchal Shrestha across design, development, media, marketing, AI and leadership.",
    contact:
      "Contact Nishchal Shrestha for design and web projects. Email, WhatsApp and social links, based in Dharan, Nepal.",
  };
  const LEGACY = {
    hero: "home",
    today: "home",
    tools: "skills",
    follow: "contact",
  }; /* old #section links still work */

  const linksEl = document.getElementById("navLinks");
  const indicator = document.getElementById("navIndicator");
  const hoverInd = document.getElementById("navHoverIndicator");
  const allLinks = [...linksEl.querySelectorAll(".nav-link")];
  const routeLinks = allLinks.filter((l) => l.dataset.route);
  const pages = [...document.querySelectorAll(".page")];
  const dockMq = matchMedia("(max-width:1024px), (pointer:coarse)");
  const reduceMq = matchMedia("(prefers-reduced-motion: reduce)");
  let active = null,
    current = null;
  try {
    history.scrollRestoration = "manual";
  } catch (e) {}

  /* ---- nav indicator ---- */
  function place(el, link, instant) {
    if (!link) return;
    if (instant) el.classList.add("no-anim");
    el.style.width = link.offsetWidth + "px";
    el.style.height = link.offsetHeight + "px";
    el.style.transform = "translate(" + link.offsetLeft + "px," + link.offsetTop + "px)";
    if (instant) {
      void el.offsetWidth;
      el.classList.remove("no-anim");
    }
  }
  function setActive(link, instant) {
    if (!link) return;
    allLinks.forEach((l) => {
      l.classList.remove("active");
      l.removeAttribute("aria-current");
    });
    link.classList.add("active");
    link.setAttribute("aria-current", "page");
    active = link;
    place(indicator, link, instant);
  }

  /* ---- routing ---- */
  function parse() {
    let h = "";
    try {
      h = decodeURIComponent(location.hash);
    } catch (e) {
      h = location.hash;
    }
    h = h.replace(/^#\/?/, "").split(/[?&#]/)[0].replace(/\/$/, "").toLowerCase();
    if (!h) return "home";
    h = LEGACY[h] || h;
    return ROUTES.includes(h) ? h : "home";
  }
  function toTop(smooth) {
    const root = document.documentElement,
      prev = root.style.scrollBehavior;
    root.style.scrollBehavior = smooth && !reduceMq.matches ? "smooth" : "auto";
    window.scrollTo(0, 0);
    root.style.scrollBehavior = prev;
  }
  function show(route, first) {
    current = route;
    pages.forEach((p) => p.classList.toggle("active", p.dataset.page === route));
    document.title = TITLES[route];
    const md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", DESCS[route]);
    setActive(
      routeLinks.find((l) => l.dataset.route === route),
      first,
    );
    toTop(false);
    if (!first) {
      const p = document.getElementById("page-" + route);
      if (p) p.focus({ preventScroll: true });
    }
    document.dispatchEvent(new CustomEvent("pagechange", { detail: route }));
  }
  function tidy(r) {
    /* turn old links like #about or #hero into #/about */
    const want = r === "home" ? "#/" : "#/" + r;
    if (location.hash && location.hash !== want) {
      try {
        history.replaceState(null, "", want);
      } catch (e) {}
    }
  }
  window.addEventListener("hashchange", () => {
    const r = parse();
    tidy(r);
    if (r !== current) show(r);
  });
  routeLinks.forEach((l) =>
    l.addEventListener("click", (e) => {
      if (l.dataset.route === current) {
        e.preventDefault();
        toTop(true);
      } /* same page: just scroll up */
    }),
  );
  window.siteGoTo = (r) => {
    location.hash = "#/" + (r === "home" ? "" : r);
  };

  /* ---- hover chip (mouse only) ---- */
  allLinks.forEach((l) =>
    l.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "mouse" || dockMq.matches) return;
      place(hoverInd, l, hoverInd.style.opacity !== "1");
      hoverInd.style.opacity = "1";
    }),
  );
  linksEl.addEventListener("pointerleave", () => {
    hoverInd.style.opacity = "0";
  });

  /* ---- keep the indicator aligned ---- */
  const relayout = () => place(indicator, active, true);
  addEventListener("resize", relayout);
  addEventListener("orientationchange", () => setTimeout(relayout, 250));
  addEventListener("load", relayout);
  if (dockMq.addEventListener) dockMq.addEventListener("change", relayout);
  if ("ResizeObserver" in window) new ResizeObserver(relayout).observe(linksEl);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);

  /* ---- start ---- */
  const start = parse();
  tidy(start);
  show(start, true);

  /* ---- little extras ---- */
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---- projects filter ---- */
  const bar = document.getElementById("projFilters");
  if (bar)
    bar.addEventListener("click", (e) => {
      const b = e.target.closest(".filter-pill");
      if (!b) return;
      bar.querySelectorAll(".filter-pill").forEach((x) => {
        const on = x === b;
        x.classList.toggle("active", on);
        x.setAttribute("aria-pressed", String(on));
      });
      document.querySelectorAll("#page-projects .project-item").forEach((it) => {
        it.hidden = b.dataset.f !== "all" && !it.dataset.cat.split(" ").includes(b.dataset.f);
      });
    });

  /* ---- timeline: mark ongoing roles ---- */
  document.querySelectorAll(".tl .exp-item").forEach((i) => {
    if (/Present/.test(i.textContent)) i.classList.add("is-now");
  });

  /* ---- Nepal local time on the Contact page ---- */
  const lt = document.getElementById("localTime");
  if (lt) {
    const f = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kathmandu",
      hour: "numeric",
      minute: "2-digit",
    });
    const u = () => {
      lt.textContent = f.format(new Date());
    };
    u();
    setInterval(u, 30000);
  }

  /* ---- skip link ---- */
  const skip = document.querySelector(".skip-link");
  if (skip)
    skip.addEventListener("click", (e) => {
      e.preventDefault();
      const p = document.getElementById("page-" + current);
      if (p) p.focus();
    });
})();

/* ══════════════════════════════════════════════════
   MUSIC TOGGLE
══════════════════════════════════════════════════ */
(function () {
  const music = document.getElementById("bgMusic");
  const btn = document.getElementById("musicToggle");
  const ico = btn.querySelector(".nav-ico");
  const idle = ico.innerHTML;
  window.toggleMusic = function () {
    if (music.paused) music.play().catch(() => {});
    else music.pause();
  };
  music.addEventListener("play", () => {
    ico.innerHTML = '<span class="eq"><i></i><i></i><i></i></span>';
  });
  music.addEventListener("pause", () => {
    ico.innerHTML = idle;
  });
})();

/* ══════════════════════════════════════════════════
   COPY EMAIL
══════════════════════════════════════════════════ */
function copyEmail() {
  const email = "nshresthaofficial@gmail.com";
  const btn = document.getElementById("copyEmailBtn");
  const done = (ok) => {
    const prev = btn.dataset.prev || (btn.dataset.prev = btn.innerHTML);
    btn.innerHTML = ok ? '<i class="fas fa-check" style="color:var(--green)"></i> Copied!' : email;
    setTimeout(() => {
      btn.innerHTML = prev;
    }, 2200);
  };
  const fallback = () => {
    const ta = document.createElement("textarea");
    ta.value = email;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {}
    ta.remove();
    done(ok);
  };
  if (navigator.clipboard && window.isSecureContext)
    navigator.clipboard
      .writeText(email)
      .then(() => done(true))
      .catch(fallback);
  else fallback();
}
