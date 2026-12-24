/* ══════════════════════════════════════════════════
   CONFIG
══════════════════════════════════════════════════ */
const WHATSAPP_NUMBER = "9779842147350"; /* +977 984-2147350 */
const WHATSAPP_DISPLAY = "+977 984-2147350";

/* ══════════════════════════════════════════════════
   DYNAMIC LAYER
══════════════════════════════════════════════════ */
(function () {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const kt = { timeZone: "Asia/Kathmandu" };
  const timeFmt = new Intl.DateTimeFormat("en-US", {
    ...kt,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  const hourFmt = new Intl.DateTimeFormat("en-US", { ...kt, hour: "numeric", hour12: false });
  const isOnline = () => {
    const h = +hourFmt.format(new Date()) % 24;
    return h >= 9 && h < 21;
  };

  /* reveal on scroll */
  const targets = $$(".section-card, .footer-card");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.06 },
    );
    targets.forEach((t) => {
      t.classList.add("reveal");
      io.observe(t);
    });
  }

  /* rotating role typewriter */
  const roleEl = $("#roleText");
  const roles = ["CREATIVE DESIGNER", "UI/UX DESIGNER", "WEB DEVELOPER", "CONTENT CREATOR", "VIDEO EDITOR"];
  if (!reduce) {
    let i = 0,
      j = roles[0].length,
      del = true;
    (function tick() {
      del ? j-- : j++;
      roleEl.textContent = roles[i].slice(0, j);
      let d = del ? 40 : 80;
      if (del && j === 0) {
        del = false;
        i = (i + 1) % roles.length;
        d = 300;
      } else if (!del && j === roles[i].length) {
        del = true;
        d = 2000;
      }
      setTimeout(tick, d);
    })();
  }

  /* live clock in the visitor's own time zone */
  const clock = $("#clockText");
  const place = "Nepal";
  const localFmt = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kathmandu",
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h12",
  });
  let drift = 0; /* correction if the visitor's device clock is wrong */
  const updateClock = () => {
    clock.textContent = place + " · " + localFmt.format(new Date(Date.now() + drift));
  };
  updateClock();
  setInterval(updateClock, 1000);
  if (/^https?:$/.test(location.protocol))
    fetch(location.href, { method: "HEAD", cache: "no-store" })
      .then((r) => {
        const server = Date.parse(r.headers.get("date"));
        const diff = server + (+r.headers.get("age") || 0) * 1000 - Date.now();
        if (server && Math.abs(diff) > 5000) drift = diff;
      })
      .catch(() => {});

  /* ══════════════════════════════════════════════════
     TODAY — NEPALI PATRO-INSPIRED DATE PANEL
     - official Nepali Patro day widget used as the BS data source
     - Nepali BS date + Gregorian date; no English BS duplicate
     - local fallback keeps the date panel populated
  ══════════════════════════════════════════════════ */
  const skel = $("#patroSkeleton");
  const dualRow = $("#dualDateRow");
  const bsNp = $("#bsDateNp");
  const adEl = $("#adDate");
  const widget = $("#np_widget_wiz1");

  /* AD date in English */
  let now = new Date();
  let adStr = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kathmandu",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(now);
  let weekdayStr = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kathmandu",
    weekday: "long",
  }).format(now);

  /* BS month names */
  const BS_NP = [
    "बैशाख",
    "जेठ",
    "असार",
    "साउन",
    "भदौ",
    "असोज",
    "कार्तिक",
    "मंसिर",
    "पुष",
    "माघ",
    "फाल्गुन",
    "चैत",
  ];
  const BS_EN_PARSE = [
    "Baisakh",
    "Jestha",
    "Asar",
    "Shrawan",
    "Bhadra",
    "Ashwin",
    "Kartik",
    "Mangsir",
    "Poush",
    "Magh",
    "Falgun",
    "Chaitra",
  ];

  /* local BS calculation: month lengths for BS 2082–2089 (1 Baisakh 2082 = 14 April 2025) */
  const BS_DAYS = [
    [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30],
    [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30],
    [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30],
    [31, 32, 31, 32, 30, 31, 30, 30, 29, 30, 30, 30],
    [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30],
    [31, 31, 32, 31, 31, 31, 30, 30, 29, 30, 30, 30],
    [30, 31, 32, 32, 30, 31, 30, 30, 29, 30, 30, 30],
    [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30],
  ];
  const npNum = (n) => String(n).replace(/\d/g, (c) => "०१२३४५६७८९"[c]);
  function bsFallback() {
    /* today's calendar date in Nepal, whatever the visitor's time zone */
    const [y, m, d] = new Intl.DateTimeFormat("en-CA", {
      ...kt,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
      .format(now)
      .split("-")
      .map(Number);
    let left = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(2025, 3, 14)) / 864e5);
    for (let i = 0; left >= 0 && i < BS_DAYS.length; i++) {
      for (let j = 0; j < 12; j++) {
        if (left < BS_DAYS[i][j])
          return {
            np: BS_NP[j] + " " + npNum(left + 1) + ", " + npNum(2082 + i),
            y: 2082 + i,
            m: j + 1,
            d: left + 1,
          };
        left -= BS_DAYS[i][j];
      }
    }
    return { np: "—" }; /* outside the table */
  }

  /* try to parse BS date from the hidden official widget */
  function scrapeBs() {
    if (!widget) return null;
    const txt = (widget.textContent || "").replace(/\s+/g, " ").trim();
    if (!txt) return null;

    /* 2082-09-16 / 2082/09/16 */
    const m1 = txt.match(/(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/);
    if (m1) {
      const y = +m1[1],
        mo = Math.max(1, Math.min(12, +m1[2])),
        d = +m1[3];
      const idx = mo - 1;
      if (y >= 2070) return { np: BS_NP[idx] + " " + npNum(d) + ", " + npNum(y), y, m: mo, d };
    }
    /* English month-name formats are intentionally not displayed as a second BS date. */
    /* Accept month-name output from the official widget, but render only Nepali script. */
    const m2 = txt.match(/([A-Za-z]+)\s+(\d{1,2}),?\s*(\d{4})/);
    if (m2) {
      const idx = BS_EN_PARSE.findIndex((x) => x.toLowerCase() === m2[1].toLowerCase());
      if (idx >= 0 && +m2[3] >= 2070)
        return {
          np: BS_NP[idx] + " " + npNum(m2[2]) + ", " + npNum(m2[3]),
          y: +m2[3],
          m: idx + 1,
          d: +m2[2],
        };
    }
    const m3 = txt.match(/(\d{4})\s+([A-Za-z]+)\s+(\d{1,2})/);
    if (m3) {
      const idx = BS_EN_PARSE.findIndex((x) => x.toLowerCase() === m3[2].toLowerCase());
      if (idx >= 0 && +m3[1] >= 2070)
        return {
          np: BS_NP[idx] + " " + npNum(m3[3]) + ", " + npNum(m3[1]),
          y: +m3[1],
          m: idx + 1,
          d: +m3[3],
        };
    }
    /* Devanagari digits: २०८२ माघ १ */
    const dev = txt.match(/[०-९]+/g);
    if (dev && dev.length >= 3) {
      const conv = dev.map((s) => s.replace(/[०-९]/g, (c) => "०१२३४५६७८९".indexOf(c)));
      const y = +conv[0],
        mo = +conv[1],
        d = +conv[2];
      if (y > 2000 && mo >= 1 && mo <= 12) {
        const idx = mo - 1;
        return { np: BS_NP[idx] + " " + npNum(d) + ", " + npNum(y), y, m: mo, d };
      }
    }
    return null;
  }

  function renderDual(bs) {
    const fb = bsFallback();
    bsNp.textContent = (bs && bs.np) || fb.np;
    adEl.textContent = adStr;
    const weekdayEl = $("#bsWeekday");
    if (weekdayEl) weekdayEl.textContent = "आज · " + weekdayStr;
    if (skel) skel.hidden = true;
    if (dualRow) dualRow.hidden = false;
  }

  /* render immediately with fallback so the strip is never empty */
  renderDual(null);

  /* Events by BS year-month, then day. Each item: n = name, d = short explanation shown on hover / tap. */
  /* Only major national, cultural and widely observed occasions are shown. */
  const EVENTS = {
    "2083-9": {
      9: [
        {
          n: "उधौली",
          d: "A Kirat (Rai and Limbu) festival of thanksgiving for the harvest, when families come down from the hills for the winter season.",
        },
        {
          n: "योमरी पुन्हि",
          d: "A Newar full-moon festival. Families make and share yomari, a steamed rice-flour dumpling filled with molasses (chaku) or sesame.",
        },
        {
          n: "धान्य पूर्णिमा",
          d: "A full-moon day that honours grain and the harvest, with offerings and special dishes made from the new crop.",
        },
        {
          n: "ज्यापु दिवस",
          d: "A day celebrating the Jyapu, the Newar farming community, and its agricultural heritage and culture.",
        },
      ],
      10: [
        {
          n: "क्रिसमस डे",
          d: "The Christian festival marking the birth of Jesus Christ, observed on 25 December. It is a public holiday in Nepal.",
        },
      ],
      15: [
        {
          n: "तमु ल्होसार",
          d: "The Gurung (Tamu) New Year, celebrated with traditional dress, dance, music and family feasts.",
        },
      ],
      24: [
        {
          n: "तोल ल्होसार",
          d: "A Lhosar (New Year) festival marked by Himalayan communities with prayers, feasts and cultural programmes.",
        },
      ],
      27: [
        {
          n: "पृथ्वी जयन्ती",
          d: "The birth anniversary of King Prithvi Narayan Shah, who led the unification of modern Nepal.",
        },
        {
          n: "राष्ट्रिय एकता दिवस",
          d: "National Unity Day, remembering the unification of Nepal into one nation.",
        },
      ],
    },
  };
  /* Early 2027 (BS 2083): [month, day, AD date, name] */
  const FESTIVALS_2027 = [
    [10, 1, "2027-01-15", "माघे सङ्क्रान्ति"],
    [10, 16, "2027-01-30", "शहीद दिवस"],
    [10, 24, "2027-02-07", "सोनम ल्होसार"],
    [10, 28, "2027-02-11", "सरस्वती पूजा"],
    [11, 7, "2027-02-19", "प्रजातन्त्र दिवस"],
    [11, 22, "2027-03-06", "महाशिवरात्रि"],
    [11, 25, "2027-03-09", "ग्याल्पो ल्होसार"],
    [12, 7, "2027-03-21", "फागु पूर्णिमा (पहाड)"],
    [12, 8, "2027-03-22", "होली (तराई)"],
  ];
  FESTIVALS_2027.forEach(([m, d, ad, n]) => {
    const month = EVENTS["2083-" + m] || (EVENTS["2083-" + m] = {});
    (month[d] || (month[d] = [])).push({ n, d: n + " · " + ad });
  });
  const list2027 = document.getElementById("list2027");
  const todayAd = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kathmandu" });
  FESTIVALS_2027.filter((f) => f[2] >= todayAd).forEach(([, , ad, n]) => {
    const item = document.createElement("li");
    const date = new Date(ad + "T12:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" });
    item.innerHTML = "<b>" + date + "</b> " + n;
    list2027.appendChild(item);
  });

  /* hover / tap detail card for events */
  const evPop = document.createElement("div");
  evPop.className = "event-pop";
  evPop.id = "eventPop";
  evPop.setAttribute("role", "dialog");
  evPop.setAttribute("aria-label", "Event details");
  document.body.appendChild(evPop);
  let evBtn = null,
    evHideT;
  const evClose = () => {
    clearTimeout(evHideT);
    evPop.classList.remove("show");
    if (evBtn) {
      evBtn.setAttribute("aria-expanded", "false");
      evBtn._hov = false;
    }
    evBtn = null;
  };
  const evSoonClose = () => {
    clearTimeout(evHideT);
    evHideT = setTimeout(evClose, 220);
  };
  function evOpen(btn) {
    clearTimeout(evHideT);
    if (evBtn && evBtn !== btn) evBtn.setAttribute("aria-expanded", "false");
    evBtn = btn;
    const info = btn._ev;
    evPop.textContent = "";
    const head = document.createElement("div");
    head.className = "ep-head";
    head.textContent = info.dateText + (info.today ? " · आज" : "");
    evPop.appendChild(head);
    info.items.forEach((it) => {
      const row = document.createElement("div");
      row.className = "ep-row";
      const n = document.createElement("strong");
      n.textContent = it.n;
      const d = document.createElement("p");
      d.textContent = it.d;
      row.appendChild(n);
      row.appendChild(d);
      evPop.appendChild(row);
    });
    const a = document.createElement("a");
    a.className = "ep-link";
    a.href = "https://nepalipatro.com.np/";
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = "Nepali Patro मा हेर्नुहोस् ↗";
    evPop.appendChild(a);
    evPop.style.left = "0px";
    evPop.style.top = "0px";
    evPop.classList.add("show");
    btn.setAttribute("aria-expanded", "true");
    const pr = evPop.getBoundingClientRect(),
      br = btn.getBoundingClientRect();
    const left = Math.min(
      Math.max(br.left + br.width / 2 - pr.width / 2, 12),
      Math.max(12, innerWidth - pr.width - 12),
    );
    const above = br.top - pr.height - 10 > 84;
    evPop.style.left = left + "px";
    evPop.style.top = (above ? br.top - pr.height - 10 : br.bottom + 10) + "px";
  }
  evPop.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") clearTimeout(evHideT);
  });
  evPop.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse" && evBtn && evBtn._hov) evSoonClose();
  });
  document.addEventListener("click", (e) => {
    if (evBtn && !evPop.contains(e.target) && !e.target.closest(".event-ticker-item")) evClose();
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && evBtn) {
      const b = evBtn;
      evClose();
      b.focus();
    }
  });
  addEventListener(
    "scroll",
    () => {
      if (evBtn) evClose();
    },
    { passive: true },
  );
  addEventListener("resize", () => {
    if (evBtn) evClose();
  });

  function renderEvents(t) {
    const ticker = $("#eventTicker");
    if (!ticker || !t || !t.y || !t.m || !t.d) return;
    evClose();
    ticker.innerHTML = "";
    const monthEvents = EVENTS[t.y + "-" + t.m] || {};
    const entries = [];
    if (monthEvents[t.d]) entries.push({ day: t.d, items: monthEvents[t.d], today: true });
    Object.keys(monthEvents)
      .map(Number)
      .filter((day) => day > t.d)
      .sort((a, b) => a - b)
      .slice(0, 3)
      .forEach((day) => entries.push({ day, items: monthEvents[day], today: false }));
    if (!entries.length) {
      const empty = document.createElement("span");
      empty.className = "event-ticker-empty";
      empty.textContent = "हाललाई नजिकका महत्वपूर्ण कार्यक्रम छैनन्।";
      ticker.appendChild(empty);
      return;
    }
    entries.forEach((event) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "event-ticker-item" + (event.today ? " is-today" : "");
      btn.setAttribute("aria-haspopup", "dialog");
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-controls", "eventPop");
      const dateText = BS_NP[t.m - 1] + " " + npNum(event.day);
      btn._ev = { dateText, today: event.today, items: event.items };
      const date = document.createElement("span");
      date.className = "event-date";
      date.textContent = dateText;
      btn.appendChild(date);
      if (event.today) {
        const tag = document.createElement("span");
        tag.className = "today-tag";
        tag.textContent = "आज";
        btn.appendChild(tag);
      }
      const name = document.createElement("span");
      name.className = "event-name";
      name.textContent = event.items.map((x) => x.n).join(" · ");
      btn.appendChild(name);
      const ic = document.createElement("i");
      ic.className = "fas fa-circle-info ev-i";
      ic.setAttribute("aria-hidden", "true");
      btn.appendChild(ic);
      /* mouse: hover shows details (click pins them). touch / keyboard: tap or Enter toggles. */
      btn.addEventListener("pointerenter", (e) => {
        if (e.pointerType === "mouse") {
          evOpen(btn);
          btn._hov = true;
        }
      });
      btn.addEventListener("pointerleave", (e) => {
        if (e.pointerType === "mouse" && btn._hov) evSoonClose();
      });
      btn.addEventListener("click", () => {
        if (evBtn === btn && evPop.classList.contains("show")) {
          if (btn._hov) btn._hov = false;
          else evClose();
        } else {
          evOpen(btn);
          btn._hov = false;
        }
      });
      ticker.appendChild(btn);
    });
  }
  renderEvents(bsFallback());

  /* Keep the date accurate if the page remains open across Nepal midnight. */
  let renderedNepalDay = new Intl.DateTimeFormat("en-CA", {
    ...kt,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  setInterval(() => {
    const current = new Date();
    const currentDay = new Intl.DateTimeFormat("en-CA", {
      ...kt,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(current);
    if (currentDay !== renderedNepalDay) {
      now = current;
      renderedNepalDay = currentDay;
      adStr = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kathmandu",
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(now);
      weekdayStr = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kathmandu", weekday: "long" }).format(
        now,
      );
      renderDual(scrapeBs());
      renderEvents(bsFallback());
    }
  }, 30000);

  /* wait for the official widget, then update with the real BS date */
  let patroDone = false;
  const patroObserver = new MutationObserver(() => {
    const bs = scrapeBs();
    if (bs) {
      patroDone = true;
      renderDual(bs);
      const fallback = bsFallback();
      renderEvents({ ...fallback, ...bs });
      patroObserver.disconnect();
    }
  });
  if (widget) patroObserver.observe(widget, { childList: true, subtree: true, characterData: true });

  /* if the widget never parses, keep the local fallback */
  setTimeout(() => {
    if (!patroDone) patroObserver.disconnect();
  }, 15000);

  /* cursor spotlight on cards */
  const SPOT = ".project-item,.product-item,.exp-item,.edu-item,.cert-item,.today-card";
  document.addEventListener(
    "mousemove",
    (e) => {
      const t = e.target.closest && e.target.closest(SPOT);
      if (!t) return;
      const r = t.getBoundingClientRect();
      t.style.setProperty("--mx", e.clientX - r.left + "px");
      t.style.setProperty("--my", e.clientY - r.top + "px");
    },
    { passive: true },
  );

  /* skills console: accessible tabs (click, tap, arrow keys) */
  (function () {
    const tabs = $$(".sk-tab"),
      panels = $$(".sk-panel");
    if (!tabs.length) return;
    function pick(tab, focus) {
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle("active", on);
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
      });
      panels.forEach((p) => {
        const on = p.id === "skp-" + tab.dataset.k;
        p.hidden = !on;
        p.classList.toggle("active", on);
      });
      if (focus) tab.focus({ preventScroll: true });
    }
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => pick(t));
      t.addEventListener("keydown", (e) => {
        const k = e.key;
        let n = -1;
        if (k === "ArrowRight" || k === "ArrowDown") n = (i + 1) % tabs.length;
        else if (k === "ArrowLeft" || k === "ArrowUp") n = (i - 1 + tabs.length) % tabs.length;
        else if (k === "Home") n = 0;
        else if (k === "End") n = tabs.length - 1;
        if (n > -1) {
          e.preventDefault();
          pick(tabs[n], true);
        }
      });
    });
  })();

  /* ═══════════ WHATSAPP ASSISTANT ═══════════ */
  const panel = $("#waPanel"),
    body = $("#waBody"),
    input = $("#waInput"),
    launcher = $("#waLauncher"),
    teaser = $("#waTeaser"),
    statusEl = $("#waStatus");
  const SITE = "nishchalshrestha.com.np";
  const S = { step: "menu", name: "", topic: "", details: "", pending: "" };
  let busy = false,
    started = false;
  try {
    S.name = localStorage.getItem("ns_name") || "";
  } catch (e) {}

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const esc = (s) =>
    s.replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const toEnd = () => {
    body.scrollTop = body.scrollHeight;
  };
  const add = (html, cls) => {
    const d = document.createElement("div");
    d.className = "msg " + cls;
    d.innerHTML = html;
    body.appendChild(d);
    toEnd();
    return d;
  };
  const clearChips = () => $$(".wa-chips").forEach((c) => c.remove());
  const say = async (html) => {
    const t = add('<span class="typing"><i></i><i></i><i></i></span>', "bot typing-wrap");
    await sleep(Math.min(450 + html.length * 6, 1300));
    t.remove();
    return add(html, "bot");
  };
  const chipsFor = (list) => {
    const wrap = document.createElement("div");
    wrap.className = "wa-chips";
    list.forEach(([label, fn]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "wa-chip";
      b.textContent = label;
      b.onclick = () => {
        if (busy) return;
        clearChips();
        add(esc(label), "me");
        run(fn);
      };
      wrap.appendChild(b);
    });
    body.appendChild(wrap);
    toEnd();
  };
  const run = async (fn) => {
    busy = true;
    try {
      await fn();
    } finally {
      busy = false;
    }
  };

  const waLink = (text) => "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text || "");
  const defaultWaText = () =>
    "Hi Nishchal! I'm " + (S.name || "a visitor") + ". I'd like to talk about a project. (via " + SITE + ")";

  /* ── "Talk to a real person" — opens WhatsApp with prefilled text ── */
  const talkToHuman = async () => {
    await say("Sure — you can reach Nishchal directly on WhatsApp or call him.");
    const m = add(
      "<b>" +
        WHATSAPP_DISPLAY +
        "</b>" +
        '<br><a class="wa-send" href="' +
        waLink(defaultWaText()) +
        '" target="_blank" rel="noopener"><i class="fab fa-whatsapp"></i> Chat on WhatsApp</a>' +
        '<br><a class="wa-send" style="background:var(--bg-500);color:#fff!important;" href="tel:+9779842147350"><i class="fas fa-phone"></i> Call ' +
        WHATSAPP_DISPLAY +
        "</a>",
      "bot",
    );
    toEnd();
    back();
  };

  const back = () =>
    chipsFor([
      ["💼 Start a project", startProject],
      ["📞 Talk to a real person", talkToHuman],
      ["⬅ Main menu", () => menu()],
    ]);

  const menu = async (first) => {
    S.step = "menu";
    await say(
      first
        ? "Hi 👋 I'm Nishchal's assistant. Ask me anything, or I can connect you straight to him on WhatsApp."
        : "What else can I help you with?",
    );
    chipsFor([
      ["💼 Start a project", startProject],
      ["🎨 Services", services],
      ["👤 About Nishchal", about],
      ["🎬 Work & YouTube", work],
      ["🟢 Availability", avail],
      ["📞 Talk to a real person", talkToHuman],
    ]);
  };
  const services = async () => {
    await say(
      "Here's what Nishchal can help with:<br>• UI/UX &amp; product design<br>• Web &amp; frontend development<br>• Branding &amp; graphic design<br>• Video editing &amp; motion graphics<br>• AI/ML basics",
    );
    back();
  };
  const about = async () => {
    await say(
      'Nishchal is a UI/UX designer &amp; web developer from Dharan, Nepal, currently at <a href="https://codeit.com.np/" target="_blank" rel="noopener">Code IT</a>. He has been creating on YouTube since 2017.',
    );
    back();
  };
  const work = async () => {
    await say(
      'See his work here:<br>• <a href="https://www.behance.net/nishchashresth" target="_blank" rel="noopener">Behance</a> — design<br>• <a href="https://github.com/sthanishchal" target="_blank" rel="noopener">GitHub</a> — code<br>• <a href="https://www.youtube.com/@sthanishchalTV" target="_blank" rel="noopener">YouTube</a> — videos',
    );
    back();
  };
  const avail = async () => {
    await say(
      "Nishchal is <b>available for work</b> 🟢<br>It's " +
        timeFmt.format(new Date()) +
        " in Dharan (NPT) — " +
        (isOnline() ? "he's likely online right now." : "he's probably away, but will reply when he's back."),
    );
    back();
  };
  const startProject = async () => {
    if (S.name) return askTopic(true);
    S.step = "name";
    await say("Great! First, what's your name?");
    input.focus();
  };
  const askTopic = async (returning) => {
    S.step = "topic";
    await say(
      (returning ? "Welcome back, " : "Nice to meet you, ") + esc(S.name) + "! What do you need help with?",
    );
    chipsFor(
      ["UI/UX design", "Website / development", "Branding & graphics", "Video editing", "Something else"].map(
        (t) => [t, () => setTopic(t)],
      ),
    );
  };
  const setTopic = async (t) => {
    S.topic = t;
    if (S.details) return finish();
    S.step = "details";
    await say(
      "Got it. Tell me a bit more — goals, timeline or budget. Or skip if you'd rather explain on WhatsApp.",
    );
    chipsFor([
      ["Skip", finish],
      ["📞 Talk to a real person", talkToHuman],
    ]);
  };
  const finish = async () => {
    S.step = "done";
    const text =
      "Hi Nishchal! I'm " +
      S.name +
      ". I'm interested in " +
      S.topic +
      "." +
      (S.details ? " " + S.details : "") +
      " (via " +
      SITE +
      ")";
    const m = await say("All set, " + esc(S.name) + "! Tap below to send this to Nishchal on WhatsApp.");
    m.insertAdjacentHTML(
      "beforeend",
      '<br><a class="wa-send" href="' +
        waLink(text) +
        '" target="_blank" rel="noopener"><i class="fab fa-whatsapp"></i> Send on WhatsApp</a>' +
        '<br><a class="wa-send" style="background:var(--bg-500);color:#fff!important;" href="tel:+9779842147350"><i class="fas fa-phone"></i> Or call ' +
        WHATSAPP_DISPLAY +
        "</a>",
    );
    S.details = "";
    toEnd();
    chipsFor([
      [
        "✏️ Start over",
        () => {
          S.topic = "";
          return askTopic(true);
        },
      ],
      ["⬅ Main menu", () => menu()],
    ]);
  };

  const intents = [
    [/^(hi|hello|hey|namaste|yo)\b/i, () => menu(true)],
    [
      /thank/i,
      async () => {
        await say("Anytime! 🙌");
        back();
      },
    ],
    [/\bhire\b|(start|new|have)\b.*\bproject/i, startProject],
    [
      /price|cost|\brates?\b|quote|budget|charge/i,
      async () => {
        await say(
          "Pricing depends on the scope, so Nishchal quotes per project. Share a few details and he'll get back to you.",
        );
        back();
      },
    ],
    [/avail|free|online|where|location|dharan|nepal|time/i, avail],
    [/service|offer|design|develop|website|edit|logo|brand/i, services],
    [/who|about|background|nishchal/i, about],
    [/youtube|video|channel|portfolio|work|behance|github|project/i, work],
    [/real|human|person|call|phone|number|talk|direct/i, talkToHuman],
    [/hire|whatsapp|contact|message|help/i, startProject],
  ];
  const handleText = (text) => {
    if (busy || !text) return;
    clearChips();
    add(esc(text), "me");
    run(async () => {
      if (S.step === "name") {
        S.name = text.slice(0, 40);
        try {
          localStorage.setItem("ns_name", S.name);
        } catch (e) {}
        return askTopic();
      }
      if (S.step === "topic") return setTopic(text);
      if (S.step === "details") {
        S.details = text.slice(0, 500);
        return finish();
      }
      const hit = intents.find(([re]) => re.test(text));
      if (hit) return hit[1]();
      S.pending = text;
      await say(
        "I'm not sure I can answer that one — but Nishchal can! Want me to pass it on via WhatsApp, or would you rather talk to him directly?",
      );
      chipsFor([
        [
          "Yes, send it",
          () => {
            S.details = S.pending;
            return startProject();
          },
        ],
        ["📞 Talk to a real person", talkToHuman],
        ["⬅ Main menu", () => menu()],
      ]);
    });
  };
  $("#waForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = input.value.trim();
    input.value = "";
    handleText(v);
  });

  /* Assistant view switcher */
  const assistantTabs = {
    chat: $("#chatTab"),
    shayari: $("#shayariTab"),
    prompt: $("#promptTab"),
  };
  const assistantViews = {
    chat: $("#chatView"),
    shayari: $("#shayariView"),
    prompt: $("#promptView"),
  };
  const switchAssistantView = (which) => {
    Object.entries(assistantTabs).forEach(([key, tab]) => {
      const active = key === which;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.setAttribute("tabindex", active ? "0" : "-1");
    });
    Object.entries(assistantViews).forEach(([key, view]) => view.classList.toggle("active", key === which));
  };
  Object.entries(assistantTabs).forEach(([key, tab]) =>
    tab.addEventListener("click", () => switchAssistantView(key)),
  );

  /* ═══════ PROMPT MAKER — runs fully on the device ═══════ */
  const PM = {
    study: {
      name: "Study",
      icon: "fa-graduation-cap",
      ph: "e.g. Photosynthesis for my exam",
      ex: ["Explain Newton\u2019s laws", "Fractions for a 10 year old"],
      f: [
        ["Level", ["School", "+2", "Bachelor", "Beginner adult"]],
        ["Answer in", ["English", "Nepali", "Hindi"]],
      ],
      boost: [
        "include a real-life example",
        "end with a short checklist",
        "point out common mistakes",
        "give a simpler alternative",
      ],
      build: (t, v, l) =>
        ["Act as a patient teacher. Help me with: %t", "Level: %0. Answer in: %1."].concat(
          l > 0 ? ["Explain step by step with everyday examples."] : [],
          l > 1 ? ["Then quiz me with 5 questions, one at a time, and correct my answers."] : [],
        ),
    },
    career: {
      name: "Job & CV",
      icon: "fa-briefcase",
      ph: "e.g. Cover letter for a junior developer job",
      ex: ["CV summary for a fresher", "Prepare me for a bank interview"],
      f: [
        ["Tone", ["Professional", "Confident", "Friendly"]],
        ["Experience", ["Fresher", "1-3 years", "4+ years"]],
      ],
      boost: [
        "include a real-life example",
        "end with a short checklist",
        "point out common mistakes",
        "give a simpler alternative",
      ],
      build: (t, v, l) =>
        ["Act as an experienced recruiter. Help me with: %t", "Tone: %0. Experience: %1."].concat(
          l > 0 ? ["Ask me for any missing details before writing. Do not invent experience."] : [],
          l > 1 ? ["Give two versions and explain which is stronger and why."] : [],
        ),
    },
    business: {
      name: "Business",
      icon: "fa-store",
      ph: "e.g. Momo shop near a college",
      ex: ["Marketing plan for a clothing store", "Home bakery pricing"],
      f: [
        ["Budget", ["Very small", "Medium", "Large"]],
        ["Goal", ["Get customers", "Raise profit", "Launch"]],
      ],
      boost: [
        "include a real-life example",
        "end with a short checklist",
        "point out common mistakes",
        "give a simpler alternative",
      ],
      build: (t, v, l) =>
        [
          "Act as a practical small-business advisor in Nepal. Help me with: %t",
          "Budget: %0. Goal: %1.",
        ].concat(
          l > 0 ? ["Give a 30-day action plan with estimated costs in NPR."] : [],
          l > 1 ? ["List your assumptions, the main risks and how to test the idea cheaply."] : [],
        ),
    },
    image: {
      name: "Image",
      icon: "fa-image",
      ph: "e.g. A girl flying a kite above Phewa Lake at sunset",
      ex: [
        "Astronaut drinking tea at Everest base camp",
        "Minimal product shot of black wireless headphones",
      ],
      f: [
        [
          "Style",
          [
            "Photorealistic",
            "Cinematic",
            "3D render",
            "Anime illustration",
            "Watercolor",
            "Flat vector",
            "Cyberpunk neon",
            "Vintage film",
          ],
        ],
        [
          "Lighting",
          [
            "Golden hour",
            "Soft studio light",
            "Dramatic low-key",
            "Bright and airy",
            "Neon night",
            "Misty morning",
          ],
        ],
        ["Aspect ratio", ["1:1", "16:9", "9:16", "4:5", "3:2"]],
      ],
      boost: [
        "shallow depth of field",
        "volumetric light rays",
        "35mm lens, f/1.8",
        "rich micro-textures",
        "harmonious color palette",
        "professional retouching",
        "8K resolution",
      ],
      build: (t, v, l) =>
        [
          ["%t, %0 style, %1 lighting, highly detailed, sharp focus, %2 aspect ratio"],
          [
            "Create a %0 image: %t.",
            "",
            "Subject: make it the clear focal point.\nLighting: %1.\nComposition: rule of thirds, balanced framing, natural depth.\nQuality: ultra-detailed, sharp focus, rich textures, accurate colors.\nAspect ratio: %2.",
            "",
            "Avoid: blurry areas, distorted anatomy or hands, extra limbs, unreadable text, watermarks, low resolution.",
          ],
          [
            "Create a %0 image: %t.",
            "",
            "Subject: make it the clear focal point, with a strong sense of story.\nLighting: %1, carefully shaped for depth and mood.\nComposition: rule of thirds, leading lines, layered foreground, midground and background.\nColor: cohesive palette with intentional contrast.\nQuality: ultra-detailed, sharp focus, rich textures, accurate colors.\nAspect ratio: %2.",
            "",
            "Negative prompt: blurry, distorted anatomy, extra fingers or limbs, garbled text, watermark, logo, oversaturated, low resolution, jpeg artifacts.",
          ],
        ][l],
    },
    video: {
      name: "Video",
      icon: "fa-clapperboard",
      ph: "e.g. A lone trekker walking through morning mist in the Himalayas",
      ex: ["Cinematic ad for a cup of masala chai", "Drone flight over rice terraces at sunrise"],
      f: [
        ["Style", ["Cinematic", "Documentary", "Product ad", "Vlog", "Animation", "Time-lapse"]],
        [
          "Camera",
          [
            "Slow dolly-in",
            "Drone aerial",
            "Handheld",
            "Tracking shot",
            "Orbit around subject",
            "Static tripod",
          ],
        ],
        ["Format", ["16:9 landscape", "9:16 vertical (Reels / Shorts)", "1:1 square"]],
        ["Duration", ["5 seconds", "10 seconds", "30 seconds", "60 seconds"]],
      ],
      boost: [
        "natural film grain",
        "smooth motion blur",
        "warm teal-and-orange grade",
        "ambient sound design",
        "consistent character look",
        "slow-motion highlight moment",
      ],
      build: (t, v, l) =>
        [
          ["%t. %0 video, %1, %2, %3, smooth motion, high detail"],
          [
            "Generate a %3 %0 video: %t.",
            "",
            "Scene: clear setting, subject and action, with natural continuous motion.\nCamera: %1.\nFormat: %2.\nLook: consistent lighting and a cinematic color grade.\nMotion: smooth and stable, no flicker or morphing.\nAudio: fitting ambient sound and subtle music.",
            "",
            "Avoid: jitter, warped faces, sudden cuts, text glitches, watermarks.",
          ],
          [
            "Generate a %3 %0 video: %t.",
            "",
            "Scene: clear setting, subject and action, with natural continuous motion.\nCamera: %1.\nFormat: %2.\nLook: consistent lighting and a cinematic color grade.\nMotion: smooth and stable, no flicker or morphing.\nAudio: fitting ambient sound and subtle music.",
            "",
            "Shot structure:\n1. Opening: wide establishing shot that sets the scene.\n2. Middle: %1 building toward the main subject.\n3. Close: detailed close-up, then a clean final frame.",
            "",
            "Avoid: jitter, warped faces, sudden cuts, text glitches, watermarks, inconsistent characters.",
          ],
        ][l],
    },
    website: {
      name: "Website",
      icon: "fa-globe",
      ph: "e.g. Portfolio for a wedding photographer in Pokhara",
      ex: ["Landing page for a coffee roasting startup", "Online store for handmade Nepali jewellery"],
      f: [
        [
          "Type",
          ["Portfolio", "Landing page", "Business site", "E-commerce store", "Blog", "SaaS / dashboard"],
        ],
        [
          "Style",
          ["Modern minimal", "Dark premium", "Colorful and playful", "Glassmorphism", "Bold editorial"],
        ],
        ["Build with", ["Single HTML file (HTML, CSS, JS)", "React + Tailwind CSS", "Next.js", "WordPress"]],
      ],
      boost: [
        "subtle scroll animations",
        "sticky glass navbar",
        "bento-grid feature layout",
        "dark and light mode toggle",
        "animated hero background",
        "smooth page transitions",
      ],
      build: (t, v, l) =>
        [
          ["Build a %1 %0 for: %t. Use %2. Fully responsive, fast, clean code."],
          [
            "Act as a senior front-end developer and UI/UX designer.",
            "",
            "Build a %0 website for: %t.",
            "",
            "Design: %1, strong visual hierarchy, consistent spacing, one clear primary color, modern typography.\nTech: %2.\nSections: hero with a clear call to action, key features or services, social proof, about, contact and footer.\nRequirements: mobile-first and fully responsive, smooth micro-interactions, accessible (semantic HTML, alt text, good contrast), fast loading.",
            "",
            "Output: complete, clean, commented code I can run as-is.",
          ],
          [
            "Act as a senior front-end developer and UI/UX designer.",
            "",
            "Build a %0 website for: %t.",
            "",
            "Design: %1, strong visual hierarchy, consistent spacing, one clear primary color, modern typography, a refined color system defined as variables.\nTech: %2.\nSections: hero with a clear call to action, key features or services, social proof, about, contact and footer.\nContent: write realistic copy, no lorem ipsum.\nRequirements: mobile-first and fully responsive, smooth micro-interactions, accessible (semantic HTML, alt text, keyboard focus, WCAG contrast), fast loading with lazy-loaded images and minimal JavaScript.\nSEO: title, meta description and Open Graph tags.",
            "",
            "Output: complete, clean, commented code and a short file structure. Ask at most 3 clarifying questions, and only if essential.",
          ],
        ][l],
    },
    logo: {
      name: "Logo",
      icon: "fa-pen-nib",
      ph: "e.g. Logo for a momo restaurant called Momo Ghar",
      ex: ["Logo for a mountain trekking company", "Lettermark logo for a design studio called NS"],
      f: [
        ["Style", ["Minimal", "Lettermark", "Mascot", "Emblem / badge", "Geometric", "Hand-drawn"]],
        ["Palette", ["Monochrome", "Vibrant", "Earthy", "Pastel", "Black and gold", "Brand blue"]],
        ["Output", ["Logo concept", "Logo + brand kit"]],
      ],
      boost: [
        "negative-space detail",
        "balanced optical weight",
        "works at 16px favicon size",
        "memorable simple silhouette",
      ],
      build: (t, v, l) =>
        [
          ["Logo for %t: %0 style, %1 palette, flat vector, clean, centered on white background"],
          [
            "Design a %0 logo for: %t.",
            "",
            "Colors: %1.\nShape language: simple, memorable and balanced.\nStyle: flat vector, scalable, readable at small sizes, works in one color.\nBackground: plain white, logo centered, no mockups.",
            "",
            "Avoid: heavy gradients, tiny details, stock-art look, misspelled text.",
          ],
          [
            "Design a %0 logo for: %t.",
            "",
            "Colors: %1.\nShape language: simple, memorable and balanced, with one clever idea behind it.\nStyle: flat vector, scalable, readable at small sizes, works in one color and on dark backgrounds.\nBackground: plain white, logo centered, no mockups.",
            "Output: %2. If this is a brand kit, also provide tagline ideas, a typography pairing and HEX color codes.",
            "",
            "Avoid: heavy gradients, tiny details, stock-art look, misspelled text, generic clip-art symbols.",
          ],
        ][l],
    },
    code: {
      name: "Code",
      icon: "fa-code",
      ph: "e.g. A login form with email validation and a show/hide password toggle",
      ex: ["REST API for a to-do app with user accounts", "Fix: my React list does not update after delete"],
      f: [
        [
          "Task",
          [
            "Build a feature",
            "Fix a bug",
            "Explain code",
            "Refactor / optimize",
            "Write tests",
            "Review code",
          ],
        ],
        [
          "Language / stack",
          ["JavaScript", "Python", "React", "Node.js", "Flutter", "PHP / Laravel", "Java", "C++"],
        ],
        ["Level", ["Beginner-friendly", "Intermediate", "Production-grade"]],
      ],
      boost: [
        "add input validation",
        "handle errors gracefully",
        "include unit tests",
        "explain time complexity",
        "use clear naming and types",
        "suggest a safer alternative",
      ],
      build: (t, v, l) =>
        [
          ["%0 in %1: %t. %2 quality, clean code, handle edge cases."],
          [
            "Act as a senior %1 engineer.",
            "",
            "Task: %0.\nDetails: %t",
            "",
            "Requirements:\n- %2 quality, clean and readable\n- Handle edge cases and errors\n- Follow current best practices\n- Short comments only where logic is not obvious",
            "",
            "Output: working code first, then a brief explanation of how it works.",
          ],
          [
            "Act as a senior %1 engineer.",
            "",
            "Task: %0.\nDetails: %t",
            "",
            "Requirements:\n- %2 quality, clean and readable\n- Handle edge cases and errors\n- Follow current best practices\n- Short comments only where logic is not obvious\n- State any assumptions you make",
            "",
            "Output: 1) a one-line summary of the approach, 2) working code, 3) how to run or test it, 4) one improvement I could make next. If key information is missing, ask up to 3 questions first.",
          ],
        ][l],
    },
    writing: {
      name: "Writing",
      icon: "fa-pen",
      ph: "e.g. Why every small business in Nepal needs a simple website",
      ex: ["Friendly email asking a client for feedback", "Inspiring speech for a school farewell"],
      f: [
        [
          "Type",
          [
            "Blog post",
            "Email",
            "Social caption",
            "Essay",
            "Short story",
            "Ad copy",
            "Video script",
            "Speech",
          ],
        ],
        ["Tone", ["Professional", "Friendly", "Persuasive", "Funny", "Emotional", "Inspiring"]],
        ["Length", ["Short (about 100 words)", "Medium (about 300 words)", "Long (about 800 words)"]],
        ["Language", ["English", "Nepali (नेपाली)", "Hindi (हिन्दी)"]],
      ],
      boost: [
        "open with a strong hook",
        "use one vivid example",
        "end with a clear call to action",
        "vary sentence length",
        "keep a human, natural voice",
      ],
      build: (t, v, l) =>
        [
          ["Write a %1 %0 about: %t. Length: %2. Language: %3."],
          [
            "Act as an expert writer.",
            "",
            "Write a %0.\nTopic: %t\nTone: %1\nLength: %2\nLanguage: %3",
            "",
            "Make it: engaging opening line, clear structure, natural flow, strong closing.\nAvoid: clichés, filler, repetition and robotic phrasing.",
          ],
          [
            "Act as an expert writer and editor.",
            "",
            "Write a %0.\nTopic: %t\nTone: %1\nLength: %2\nLanguage: %3\nAudience: infer from the topic; if unclear, assume general readers.",
            "",
            "Make it: a hook in the first line, clear structure, natural flow, a concrete example and a strong closing.\nAvoid: clichés, filler, repetition and robotic phrasing.",
            "",
            "After the draft, give 3 alternative titles or opening lines.",
          ],
        ][l],
    },
    social: {
      name: "Social",
      icon: "fa-hashtag",
      ph: "e.g. A home bakery in Biratnagar selling cakes and cookies",
      ex: ["Fitness coach who trains busy office workers", "Small travel agency for Himalayan treks"],
      f: [
        ["Platform", ["Instagram", "TikTok", "YouTube", "Facebook", "LinkedIn", "X (Twitter)"]],
        ["Goal", ["Grow followers", "Get sales", "Educate", "Entertain", "Build brand"]],
        ["Output", ["Content ideas", "Caption + hashtags", "7-day content plan", "Viral hooks"]],
      ],
      boost: [
        "use a pattern-interrupt opening",
        "add a clear call to action",
        "suggest the best posting time",
        "include a trending-style format idea",
      ],
      build: (t, v, l) =>
        [
          ["%2 for %0 about: %t. Goal: %1."],
          [
            "Act as a social media strategist for %0.",
            "",
            "Business or topic: %t\nGoal: %1\nDeliver: %2",
            "",
            "Make it: scroll-stopping, specific to %0, written in a natural voice.\nAvoid: generic advice, spammy hashtags, clickbait that does not deliver.",
          ],
          [
            "Act as a social media strategist for %0.",
            "",
            "Business or topic: %t\nGoal: %1\nDeliver: %2",
            "",
            "For each item include: the hook (first 3 seconds or first line), the main content, a call to action and 5 relevant hashtags.\nMake it: scroll-stopping, specific to %0, written in a natural voice.\nAvoid: generic advice, spammy hashtags, clickbait that does not deliver.",
          ],
        ][l],
    },
    music: {
      name: "Music",
      icon: "fa-music",
      ph: "e.g. A song about coming home to the mountains after a long time",
      ex: ["Calm lo-fi beat for late-night studying", "Upbeat Nepali folk song for a wedding"],
      f: [
        [
          "Genre",
          ["Pop", "Lo-fi", "Hip-hop", "Cinematic", "EDM", "Acoustic / folk", "Rock", "Nepali folk (Lok)"],
        ],
        ["Mood", ["Uplifting", "Calm and relaxing", "Emotional", "Energetic", "Dark and moody", "Romantic"]],
        ["Vocals", ["With vocals", "Instrumental only"]],
      ],
      boost: [
        "memorable melodic hook",
        "warm analog texture",
        "dynamic build into the chorus",
        "clean modern mix",
      ],
      build: (t, v, l) => {
        const bpm =
          {
            Pop: "100–120",
            "Lo-fi": "70–85",
            "Hip-hop": "85–100",
            Cinematic: "70–100",
            EDM: "124–130",
            "Acoustic / folk": "80–100",
            Rock: "110–140",
            "Nepali folk (Lok)": "90–110",
          }[v[0]] || "90–110";
        return [
          ["%0 track, %1 mood, %2, about: %t"],
          [
            "Create a %0 track.",
            "",
            "Theme: %t\nMood: %1\nVocals: %2\nTempo: " +
              bpm +
              " BPM\nStructure: intro, verse, pre-chorus, catchy chorus, bridge, outro.",
            "",
            "Production: clean mix, tasteful instrumentation and a memorable hook.",
          ],
          [
            "Create a %0 track.",
            "",
            "Theme: %t\nMood: %1\nVocals: %2\nTempo: " +
              bpm +
              " BPM\nStructure: intro, verse, pre-chorus, catchy chorus, bridge, outro.\nInstrumentation: name 3 to 4 lead instruments that suit the genre.",
            "",
            "Production: clean, balanced mix, a memorable hook within the first 30 seconds, dynamics that build toward the chorus.",
            "",
            "Also write: a short title and a style description in under 120 characters.",
          ],
        ][l];
      },
    },
    general: {
      name: "Anything",
      icon: "fa-lightbulb",
      ph: "e.g. Help me plan a 3-day trip to Pokhara on a small budget",
      ex: ["Create a 30-day plan to learn UI design", "Explain blockchain like I am 12"],
      f: [
        [
          "Role",
          [
            "Expert consultant",
            "Teacher / tutor",
            "Business strategist",
            "Researcher",
            "Creative director",
            "Career coach",
          ],
        ],
        ["Format", ["Step-by-step plan", "Bullet points", "Table", "Short summary", "Detailed guide"]],
        ["Tone", ["Clear and simple", "Professional", "Friendly", "Concise"]],
      ],
      boost: [
        "give one real-world example",
        "end with the top 3 next actions",
        "point out common mistakes",
        "compare two good options",
      ],
      build: (t, v, l) =>
        [
          ["As a %0: %t. Format: %1. Tone: %2."],
          [
            "You are a world-class %0.",
            "",
            "Goal: %t",
            "",
            "Instructions:\n1. Think through the problem step by step before answering.\n2. Give practical, specific advice, no generic filler.\n3. Ask me up to 3 clarifying questions only if essential.",
            "",
            "Format: %1.\nTone: %2.",
          ],
          [
            "You are a world-class %0.",
            "",
            "Goal: %t\nContext: use sensible assumptions and state them at the start.",
            "",
            "Instructions:\n1. Think through the problem step by step before answering.\n2. Give practical, specific advice, no generic filler.\n3. Point out risks or common mistakes.\n4. Finish with the top 3 next actions.\n5. Ask me up to 3 clarifying questions only if essential.",
            "",
            "Format: %1.\nTone: %2.",
          ],
        ][l],
    },
  };
  const pmCats = $("#pmCats"),
    pmInput = $("#pmInput"),
    pmFields = $("#pmFields"),
    pmOut = $("#pmOut"),
    pmCopyBtn = $("#pmCopy"),
    pmRemixBtn = $("#pmRemix"),
    pmCount = $("#pmCount"),
    pmEx = $("#pmEx");
  let pmKey = "image",
    pmLvl = 1,
    pmRemix = 0,
    pmCurrent = "",
    pmTimer;
  pmCats.innerHTML = Object.entries(PM)
    .map(
      ([k, c]) =>
        '<button type="button" class="pm-cat' +
        (k === pmKey ? " active" : "") +
        '" data-k="' +
        k +
        '" aria-pressed="' +
        (k === pmKey) +
        '"><i class="fas ' +
        c.icon +
        '"></i><span>' +
        c.name +
        "</span></button>",
    )
    .join("");

  function pmRenderFields() {
    const c = PM[pmKey];
    pmInput.placeholder = c.ph;
    pmFields.innerHTML = c.f
      .map(
        (f, i) =>
          '<label class="pm-field"><span class="shayari-label">' +
          f[0] +
          '</span><select class="shayari-select" data-i="' +
          i +
          '">' +
          f[1].map((o) => "<option>" + o + "</option>").join("") +
          "</select></label>",
      )
      .join("");
    pmEx.innerHTML = c.ex.map((x) => '<button type="button" class="pm-chip"></button>').join("");
    [...pmEx.children].forEach((b, i) => (b.textContent = c.ex[i]));
  }
  function pmGenerate() {
    const c = PM[pmKey],
      text = pmInput.value.trim();
    if (!text) {
      pmCurrent = "";
      pmOut.classList.remove("has-text");
      pmOut.innerHTML = "<span>Your prompt will appear here as you type…</span>";
      pmCopyBtn.disabled = pmRemixBtn.disabled = true;
      pmCount.textContent = "";
      return;
    }
    const vals = [...pmFields.querySelectorAll("select")].map((x) => x.value);
    const rep = (str) =>
      str.replace(/%t|%(\d)/g, (m, d) => (m === "%t" ? text : vals[+d] != null ? vals[+d] : m));
    const lines = c.build(text, vals, pmLvl).map(rep);
    let out = lines.join("\n");
    const n = c.boost.length,
      pick = (k) => c.boost[(pmRemix + k) % n];
    if (pmLvl === 0) {
      if (pmRemix) out += ", " + pick(0);
    } else if (pmLvl === 1) {
      if (pmRemix) out += "\n\nExtra touch: " + pick(0) + ".";
    } else out += "\n\nPro touches: " + pick(0) + ", " + pick(1) + ", " + pick(2) + ".";
    pmCurrent = out;
    pmOut.textContent = out;
    pmOut.classList.add("has-text");
    pmCopyBtn.disabled = pmRemixBtn.disabled = false;
    pmCount.textContent = out.split(/\s+/).length + " words";
  }
  const pmSoon = () => {
    clearTimeout(pmTimer);
    pmTimer = setTimeout(pmGenerate, 120);
  };
  pmCats.addEventListener("click", (e) => {
    const b = e.target.closest(".pm-cat");
    if (!b) return;
    pmKey = b.dataset.k;
    pmRemix = 0;
    pmCats.querySelectorAll(".pm-cat").forEach((x) => {
      const on = x === b;
      x.classList.toggle("active", on);
      x.setAttribute("aria-pressed", String(on));
    });
    pmRenderFields();
    pmGenerate();
  });
  $("#pmLevels").addEventListener("click", (e) => {
    const b = e.target.closest(".pm-lvl");
    if (!b) return;
    pmLvl = +b.dataset.l;
    pmRemix = 0;
    $("#pmLevels")
      .querySelectorAll(".pm-lvl")
      .forEach((x) => x.classList.toggle("active", x === b));
    pmGenerate();
  });
  pmEx.addEventListener("click", (e) => {
    const b = e.target.closest(".pm-chip");
    if (!b) return;
    pmInput.value = b.textContent;
    pmGenerate();
  });
  pmFields.addEventListener("change", pmGenerate);
  pmInput.addEventListener("input", pmSoon);
  pmRemixBtn.addEventListener("click", () => {
    pmRemix++;
    pmGenerate();
  });
  pmCopyBtn.addEventListener("click", async () => {
    if (!pmCurrent) return;
    let ok = false;
    try {
      await navigator.clipboard.writeText(pmCurrent);
      ok = true;
    } catch (err) {
      const ta = document.createElement("textarea");
      ta.value = pmCurrent;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      try {
        ok = document.execCommand("copy");
      } catch (e2) {}
      ta.remove();
    }
    pmCopyBtn.innerHTML = ok
      ? '<i class="fas fa-check"></i> Copied!'
      : '<i class="far fa-hand-pointer"></i> Press and hold the text to copy';
    pmCopyBtn.classList.toggle("done", ok);
    setTimeout(() => {
      pmCopyBtn.innerHTML = '<i class="far fa-copy"></i> Copy prompt';
      pmCopyBtn.classList.remove("done");
    }, 1800);
  });
  pmRenderFields();

  /* Lightweight on-device creative shayari composer. It does not send prompts to a third party. */
  const shayariPools = {
    ne: {
      love: [
        "तिम्रो मुस्कानमा मेरो बिहान भेटिन्छ, तिम्रै सम्झनामा हरेक साँझ बित्छ।",
        "माया शब्दले मात्र कहाँ बयान हुन्छ र, तिमी नजिक हुँदा संसार नै आफ्नो हुन्छ।",
        "दूरीले बाटो रोक्ला, मनको यात्रा रोक्दैन; साँचो माया समयसँगै कहिल्यै थाक्दैन।",
      ],
      sad: [
        "हाँसो ओठमा राखेर पीडा लुकाएँ, सबैलाई आफ्नै ठानेँ, अन्त्यमा आफैँलाई गुमाएँ।",
        "सम्झनाहरू पनि कति अचम्मका हुँदा रहेछन्, टाढा गएकालाई झन् नजिक ल्याउँदा रहेछन्।",
        "बिर्सन खोज्दा झन् याद आउँछौ, मौनताभित्र पनि तिमी नै सुनिन्छौ।",
      ],
      life: [
        "बाटो कठिन छ भन्दैमा पाइला रोकिँदैन, सपना साँचो भए संघर्ष कहिल्यै झुक्दैन।",
        "आजको पसिनाले भोलिको कथा लेख्छ, हार नमान्ने मनले नै इतिहास देख्छ।",
        "आफ्नो उज्यालो आफैँ बन्न सिक, अँध्यारोले पनि बाटो दिन्छ एक दिन।",
      ],
      friendship: [
        "साथ धेरैले दिन्छन्, साथ निभाउने कम हुन्छन्; साँचो साथी त ती हुन्, जो मौनतामा पनि बुझ्छन्।",
        "हाँसो बाँड्दा खुसी दोब्बर हुन्छ, दुःख बाँड्दा बोझ आधा हुन्छ।",
      ],
      attitude: [
        "म आफ्नो बाटो आफैँ बनाउँछु, भीडको आवाज होइन, लक्ष्यको आवाज सुन्छु।",
        "झुक्नु संस्कार हो, हार मान्नु होइन; मेरो मौनता कमजोरीको प्रमाण होइन।",
      ],
      hope: [
        "रात जति लामो भए पनि बिहान आउँछ, धैर्य राख्ने मनमा नयाँ सपना छाउँछ।",
        "आज अधुरो छ भने के भयो, भोलि पूरा गर्ने हिम्मत त बाँकी छ।",
      ],
    },
    hi: {
      love: [
        "तेरी मुस्कान से मेरी सुबह सजती है, तेरी यादों में हर शाम ढलती है।",
        "मोहब्बत लफ़्ज़ों की मोहताज नहीं होती, सच्ची हो तो ख़ामोशी भी बहुत कुछ कहती है।",
        "फ़ासले चाहे जितने भी हों दरमियाँ, दिल का रास्ता हमेशा तुम तक जाता है।",
      ],
      sad: [
        "चेहरे पर हँसी रखकर दर्द छुपाते रहे, जिसे अपना समझा उसी से दूर जाते रहे।",
        "भूलने की कोशिश में याद और गहरी हुई, तेरे बिना हर खुशी अधूरी हुई।",
        "कुछ बातें दिल में ही रह जाती हैं, कुछ यादें उम्र भर सताती हैं।",
      ],
      life: [
        "गिरकर संभलना ही असली उड़ान है, हौसलों के आगे हर मुश्किल आसान है।",
        "मंज़िल उन्हीं को मिलती है जो चलते रहते हैं, तूफ़ानों में भी अपने सपने पलते रहते हैं।",
      ],
      friendship: [
        "दोस्ती नाम नहीं बस साथ निभाने का, ये हुनर है बिना कहे हाल जान जाने का।",
        "हँसी में जो साथ हो वो यार कहलाता है, दर्द में जो पास हो वो ख़ास कहलाता है।",
      ],
      attitude: [
        "हम अपनी पहचान खुद बनाते हैं, भीड़ में नहीं, अपने उसूलों में नज़र आते हैं।",
        "खामोशी को कमजोरी मत समझना, वक्त आने पर जवाब भी कमाल देते हैं।",
      ],
      hope: [
        "अँधेरों से कह दो थोड़ा सब्र करें, हमारे ख़्वाब अभी रोशनी का सफ़र करें।",
        "हर ठहराव के बाद नई राह मिलती है, उम्मीद रखने वालों को सुबह मिलती है।",
      ],
    },
    en: {
      love: [
        "In every quiet moment, my thoughts find you; some hearts speak in ways words never do.",
        "Distance can measure miles, never the space between two hearts that choose to stay.",
        "You are not just a page in my story; you are the feeling behind every line.",
      ],
      sad: [
        "I learned to smile while carrying rain, some goodbyes leave echoes that outlive pain.",
        "The hardest words are those we never say; they stay in the heart and quietly fade the day.",
        "Some memories do not ask to stay; they simply become part of every day.",
      ],
      life: [
        "Small steps still move you forward; even the slowest sunrise defeats the night.",
        "Your story is not over at a difficult page; keep writing, your courage can change the ending.",
      ],
      friendship: [
        "A real friend hears the silence between your words and stays when the world moves on.",
        "Some people make ordinary moments feel like memories worth keeping.",
      ],
      attitude: [
        "I do not follow every noise; I build my path and let my work speak.",
        "Quiet confidence, clear purpose; I owe my journey to no one but my effort.",
      ],
      hope: [
        "Even the longest night makes room for dawn; keep a little faith and carry on.",
        "A dream is a light you can hold before the world can see it.",
      ],
    },
  };
  const moreShayari = {
    ne: [
      [
        "आमाको काखजस्तो शीतल ठाउँ, संसार घुमेँ तर कतै भेटिनँ।",
        "आफू भोकै बसेर हामीलाई खुवाउने, आमाको माया कसले पो तिर्न सक्ला र।",
      ],
      [
        "जन्मदिनको शुभकामना, हाँसो तिम्रो कहिल्यै नहराओस्, हरेक सपना यसै वर्ष पूरा होस्।",
        "उमेर बढोस् खुसीसँगै, हरेक बिहान नयाँ आशा बोकेर आओस्।",
      ],
      [
        "बिहानीको घामले नयाँ सन्देश ल्याओस्, आजको दिन तपाईंको मुस्कानले उज्यालो होस्।",
        "हिजोको थकान हिजै छोडौँ, आजको बिहान नयाँ सुरुवात हो। शुभ प्रभात।",
      ],
    ],
    hi: [
      [
        "माँ की गोद सा सुकून कहीं और न मिला, घूम लिया जहाँ, उस जैसा कोई न मिला।",
        "खुद भूखी रहकर हमें खिलाती है, माँ हर दर्द हँसकर छुपाती है।",
      ],
      [
        "जन्मदिन मुबारक, हँसी तुम्हारी सलामत रहे, हर ख़्वाब इस साल हक़ीक़त बने।",
        "उम्र बढ़े तो खुशियाँ भी बढ़ें, हर सुबह नई उम्मीद लेकर आए।",
      ],
      [
        "सुबह की धूप नया पैग़ाम लाए, आपका हर पल मुस्कान से भर जाए।",
        "कल की थकान कल पर छोड़ दो, आज एक नई शुरुआत है। सुप्रभात।",
      ],
    ],
    en: [
      [
        "I searched the world for shelter and found it where I began: in my mother’s arms.",
        "She gave the warm half of everything and called her own half enough.",
      ],
      [
        "Happy birthday; may this year answer the wishes you were too shy to say.",
        "Another year, another lantern: may yours light every road you choose.",
      ],
      [
        "Good morning; yesterday is folded away and today is still unwritten.",
        "Let the first light remind you that beginning again is always allowed.",
      ],
    ],
  };
  Object.entries(moreShayari).forEach(([l, a]) =>
    ["mother", "birthday", "morning"].forEach((m, i) => (shayariPools[l][m] = a[i])),
  );
  const bags = {};
  const shayariGenerate = $("#shayariGenerate"),
    shayariResult = $("#shayariResult"),
    shayariCopy = $("#shayariCopy");
  let latestShayari = "";
  shayariGenerate.addEventListener("click", () => {
    const lang = $("#shayariLanguage").value,
      mood = $("#shayariMood").value,
      topic = $("#shayariPrompt").value.trim();
    const pool = shayariPools[lang][mood];
    const key = lang + mood;
    if (!bags[key] || !bags[key].length) bags[key] = [...pool].sort(() => Math.random() - 0.5);
    const line = bags[key].pop();
    const topicLead = topic
      ? lang === "ne"
        ? "“" + topic + "” — "
        : lang === "hi"
          ? "“" + topic + "” — "
          : "“" + topic + "” — "
      : "";
    latestShayari = topicLead + line;
    shayariResult.textContent = latestShayari;
    shayariResult.classList.add("has-text");
    shayariCopy.disabled = false;
  });
  shayariCopy.addEventListener("click", async () => {
    if (!latestShayari) return;
    try {
      await navigator.clipboard.writeText(latestShayari);
      shayariCopy.innerHTML = '<i class="fas fa-check"></i> Copied';
    } catch (e) {
      shayariCopy.textContent = "Select and copy the text";
    }
    setTimeout(() => (shayariCopy.innerHTML = '<i class="far fa-copy"></i> Copy Shayari'), 1600);
  });

  const refreshStatus = () => {
    statusEl.textContent = isOnline() ? "Online · replies in minutes" : "Away · replies when back";
  };
  refreshStatus();

  window.openChat = function () {
    panel.classList.add("open");
    launcher.classList.add("is-open");
    launcher.classList.remove("ping");
    launcher.setAttribute("aria-expanded", "true");
    teaser.classList.remove("show");
    try {
      sessionStorage.setItem("waSeen", "1");
    } catch (e) {}
    if (!started) {
      started = true;
      run(() => menu(true));
    }
    setTimeout(() => input.focus({ preventScroll: true }), 300);
  };
  const closeChat = () => {
    panel.classList.remove("open");
    launcher.classList.remove("is-open");
    launcher.setAttribute("aria-expanded", "false");
  };
  launcher.onclick = () => (panel.classList.contains("open") ? closeChat() : openChat());
  $("#waClose").onclick = closeChat;
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeChat();
  });
  teaser.onclick = openChat;
  $("#waTeaserX").onclick = (e) => {
    e.stopPropagation();
    teaser.classList.remove("show");
    try {
      sessionStorage.setItem("waSeen", "1");
    } catch (er) {}
  };

  /* gentle nudge after a few seconds, once per session */
  let seen = false;
  try {
    seen = !!sessionStorage.getItem("waSeen");
  } catch (e) {}
  if (!seen) {
    setTimeout(() => {
      if (!panel.classList.contains("open")) {
        launcher.classList.add("ping");
        teaser.classList.add("show");
      }
    }, 6000);
    setTimeout(() => teaser.classList.remove("show"), 18000);
  }
})();
