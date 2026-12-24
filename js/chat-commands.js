(function () {
  const $ = (id) => document.getElementById(id),
    synth = window.speechSynthesis;
  function calc(s) {
    const t = s.match(/\d*\.?\d+|[()+\-*\/]/g) || [];
    let i = 0;
    const peek = () => t[i],
      next = () => t[i++];
    function expr() {
      let v = term();
      while (peek() === "+" || peek() === "-") {
        const o = next(),
          r = term();
        v = o === "+" ? v + r : v - r;
      }
      return v;
    }
    function term() {
      let v = unary();
      while (peek() === "*" || peek() === "/") {
        const o = next(),
          r = unary();
        v = o === "*" ? v * r : v / r;
      }
      return v;
    }
    function unary() {
      if (peek() === "-") {
        next();
        return -unary();
      }
      if (peek() === "+") {
        next();
        return unary();
      }
      return atom();
    }
    function atom() {
      const x = next();
      if (x === "(") {
        const v = expr();
        if (next() !== ")") throw 0;
        return v;
      }
      if (x === undefined || isNaN(+x)) throw 0;
      return +x;
    }
    const v = expr();
    if (i < t.length) throw 0;
    return v;
  }

  const result = $("shayariResult"),
    copy = $("shayariCopy"),
    lang = $("shayariLanguage"),
    gen = $("shayariGenerate");

  /* ── Shayari voice ── */
  const box = document.createElement("div");
  box.className = "sv-bar";
  box.innerHTML =
    '<button type="button" class="sv-play" disabled>▶ Listen</button><button type="button" class="sv-share" disabled>Share</button>' +
    '<div class="sv-opts"><label><input type="checkbox" class="sv-auto" checked> Auto-read</label><span>Speed</span><input type="range" class="sv-rate" min="0.6" max="1.3" step="0.1" value="0.85" aria-label="Reading speed"></div>' +
    '<select class="sv-voice sv-note" aria-label="Shayari voice"></select><div class="sv-note sv-msg" aria-live="polite"></div>';
  result.after(box);
  const q = (s) => box.querySelector(s),
    play = q(".sv-play"),
    share = q(".sv-share"),
    voice = q(".sv-voice"),
    msg = q(".sv-msg");
  let text = "",
    textLang = "ne",
    current = null;
  const voicesFor = (l) => {
    const all = synth ? synth.getVoices() : [],
      find = (c) => all.filter((v) => v.lang.toLowerCase().startsWith(c));
    const own = find(l);
    return own.length ? own : l === "ne" ? find("hi") : [];
  };
  const fill = () => {
    const list = voicesFor(textLang);
    voice.innerHTML = "";
    voice.add(new Option("Default voice", ""));
    list.forEach((v) => voice.add(new Option(v.name, v.name)));
  };
  const stop = () => {
    current = null;
    nsStop();
    play.textContent = "▶ Listen";
    result.classList.remove("speaking");
  };
  function speak() {
    if (!synth || !text) return;
    stop();
    const code = { ne: "ne-NP", hi: "hi-IN", en: "en-US" }[textLang];
    msg.textContent =
      !voicesFor(textLang).length && textLang !== "en"
        ? "No voice for this language on this device. Add one in text-to-speech settings."
        : "";
    const id = (current = {});
    play.textContent = "■ Stop";
    result.classList.add("speaking");
    nsSay(text.replace(/[“”—]/g, ", "), {
      lang: code,
      voice: voice.value,
      rate: +q(".sv-rate").value,
      done: () => {
        if (current === id) {
          current = null;
          play.textContent = "▶ Listen";
          result.classList.remove("speaking");
        }
      },
    });
  }
  play.onclick = () => (current ? stop() : speak());
  new MutationObserver(() => {
    text = result.textContent.trim();
    textLang = lang.value;
    play.disabled = !synth;
    share.disabled = false;
    fill();
    if (q(".sv-auto").checked) speak();
  }).observe(result, { childList: true });
  if (synth) synth.addEventListener("voiceschanged", fill);
  else msg.textContent = "Voice reading is not supported in this browser.";
  share.onclick = async () => {
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        msg.textContent = "Copied, ready to paste.";
      }
    } catch (e) {}
  };
  gen.addEventListener("click", () => {
    gen.textContent = "✨ Create another";
  });
  ["chatTab", "promptTab", "waClose", "waLauncher"].forEach((id) => $(id).addEventListener("click", stop));
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") stop();
  });

  /* ── Chat tools ── */
  const body = $("waBody"),
    form = $("waForm"),
    input = $("waInput");
  const add = (t, cls) => {
    const d = document.createElement("div");
    d.className = "msg " + cls;
    d.textContent = t;
    d.style.whiteSpace = "pre-line";
    body.appendChild(d);
    body.scrollTop = body.scrollHeight;
    return d;
  };
  const np = (o) =>
    new Intl.DateTimeFormat("en-US", Object.assign({ timeZone: "Asia/Kathmandu" }, o)).format(new Date());
  const tools = {
    time: () =>
      add(
        "Nepal time: " +
          np({ hour: "numeric", minute: "2-digit" }) +
          "\n" +
          np({ weekday: "long", month: "long", day: "numeric", year: "numeric" }) +
          "\n" +
          $("bsDateNp").textContent,
        "bot",
      ),
    email: () => {
      const e = "nshresthaofficial@gmail.com";
      const d = add("Email Nishchal: ", "bot");
      const a = document.createElement("a");
      a.href = "mailto:" + e;
      a.textContent = e;
      d.appendChild(a);
    },
    socials: () => {
      const d = add("Follow Nishchal:", "bot");
      document.querySelectorAll("#follow a.fm-card").forEach((c) => {
        const a = document.createElement("a");
        a.href = c.href;
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = c.querySelector("strong").textContent;
        d.append("\n", a);
      });
    },
    skills: () =>
      add(
        "Skills:\n" +
          [...document.querySelectorAll(".sk-panel")]
            .map(
              (p) =>
                "• " +
                p.querySelector(".sk-title").textContent +
                ": " +
                [...p.querySelectorAll(".sk-node-t")]
                  .slice(0, 3)
                  .map((n) => n.textContent)
                  .join(", "),
            )
            .join("\n"),
        "bot",
      ),
    help: () =>
      add(
        "Try typing:\n• time\n• email\n• socials\n• skills\n• a sum, like 1500*3+200\n• 15% of 2400\n• 10 km to miles\n• age 2000-05-14\n• password 16\n• flip coin / roll dice\n• count: your text\n• shayari",
        "bot",
      ),
    shayari: () => $("shayariTab").click(),
    save: () => {
      const t = [...body.querySelectorAll(".msg")]
        .map((m) => (m.classList.contains("me") ? "You: " : "Assistant: ") + m.innerText)
        .join("\n\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([t], { type: "text/plain" }));
      a.download = "chat.txt";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
    clear: () => {
      body.querySelectorAll(".msg").forEach((m) => m.remove());
      add("Chat cleared. Type help to see what I can do.", "bot");
    },
  };
  const bar = document.createElement("div");
  bar.className = "cx-bar";
  [
    ["time", "🕒 Date & time"],
    ["skills", "⚡ Skills"],
    ["socials", "🔗 Socials"],
    ["email", "✉️ Email"],
    ["shayari", "🪶 Shayari"],
    ["save", "💾 Save chat"],
    ["clear", "🗑 Clear"],
    ["help", "❔ Help"],
  ].forEach(([k, label]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.onclick = () => tools[k]();
    bar.appendChild(b);
  });
  body.after(bar);
  /* typed commands: whole message only, so names and project details pass through */
  $("chatView").addEventListener(
    "submit",
    (e) => {
      const v = input.value.trim(),
        k = v.toLowerCase();
      const sum =
        /^[\d\s.()+\-*\/]{3,40}$/.test(v) &&
        /\d\s*[+\-*\/]\s*[\d(]/.test(v) &&
        !/^\+?[\d\s-]{7,}$/.test(v) &&
        !/\*\*|\/\//.test(v);
      const say = (t) => {
        e.preventDefault();
        e.stopPropagation();
        input.value = "";
        add(v, "me");
        add(t, "bot");
      };
      let m;
      if ((m = k.match(/^(\d*\.?\d+)\s*% of (\d*\.?\d+)$/)))
        return say(m[1] + "% of " + m[2] + " = " + +((m[1] * m[2]) / 100).toFixed(4));
      if (
        (m = k.match(/^(\d*\.?\d+)\s*(km|miles|kg|lb|cm|inch|c|f) (?:to|in) (km|miles|kg|lb|cm|inch|c|f)$/))
      ) {
        const conv = {
          "km>miles": (n) => n * 0.621371,
          "miles>km": (n) => n * 1.609344,
          "kg>lb": (n) => n * 2.204623,
          "lb>kg": (n) => n * 0.453592,
          "cm>inch": (n) => n / 2.54,
          "inch>cm": (n) => n * 2.54,
          "c>f": (n) => (n * 9) / 5 + 32,
          "f>c": (n) => ((n - 32) * 5) / 9,
        }[m[2] + ">" + m[3]];
        if (conv) return say(m[1] + " " + m[2] + " = " + +conv(+m[1]).toFixed(2) + " " + m[3]);
      }
      if ((m = k.match(/^age (\d{4})-(\d\d)-(\d\d)$/))) {
        const n = new Date(),
          a = n.getFullYear() - m[1] - ((n.getMonth() + 1) * 100 + n.getDate() < +(m[2] + m[3]) ? 1 : 0);
        if (a >= 0) return say("Age: " + a + " years (AD date of birth)");
      }
      if ((m = k.match(/^password(?: (\d\d?))?$/))) {
        const c = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%&*",
          r = crypto.getRandomValues(new Uint32Array(Math.min(64, Math.max(8, +m[1] || 16))));
        return say([...r].map((x) => c[x % c.length]).join(""));
      }
      if (k === "flip coin") return say(Math.random() < 0.5 ? "Heads" : "Tails");
      if (k === "roll dice") return say("You rolled " + (1 + ((Math.random() * 6) | 0)));
      if ((m = v.match(/^count:\s*([\s\S]+)/i)))
        return say(m[1].trim().split(/\s+/).length + " words, " + m[1].length + " characters");
      const cmd = ["time", "email", "socials", "skills", "help", "shayari"].includes(k);
      if (!cmd && !sum) return;
      let answer;
      if (sum) {
        try {
          answer = calc(v);
        } catch (err) {
          return;
        }
        if (!Number.isFinite(answer)) return;
      }
      e.preventDefault();
      e.stopPropagation();
      input.value = "";
      add(v, "me");
      if (sum) add(v + " = " + +answer.toFixed(6), "bot");
      else tools[k]();
    },
    true,
  );
})();
