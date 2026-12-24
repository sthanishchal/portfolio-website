(function () {
  const form = document.getElementById("waForm"),
    input = document.getElementById("waInput"),
    body = document.getElementById("waBody");
  if (!form || !body) return;
  const synth = window.speechSynthesis,
    SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const bar = document.createElement("div");
  bar.className = "va-bar";
  bar.innerHTML =
    '<button type="button" aria-pressed="false"><i class="fas fa-volume-high"></i> Read aloud</button><select aria-label="Speaking language"><option value="en-US">English</option><option value="ne-NP">नेपाली</option><option value="hi-IN">हिन्दी</option></select><select aria-label="Assistant voice"><option value="">Default voice</option></select>';
  form.before(bar);
  const [lang, voice] = bar.querySelectorAll("select"),
    toggle = bar.querySelector("button");
  let on = false;
  const setOn = (v) => {
    on = v;
    toggle.setAttribute("aria-pressed", v);
    if (!v) nsStop();
  };
  toggle.onclick = () => setOn(!on);
  if (!synth) {
    toggle.hidden = voice.hidden = true;
  }
  const fill = () => {
    const code = lang.value.slice(0, 2),
      kept = voice.value;
    voice.length = 1;
    synth
      .getVoices()
      .filter((v) => v.lang.startsWith(code))
      .forEach((v) => voice.add(new Option(v.name, v.name)));
  };
  if (synth) {
    fill();
    synth.addEventListener("voiceschanged", fill);
    lang.addEventListener("change", fill);
  }
  new MutationObserver((list) =>
    list.forEach((m) =>
      m.addedNodes.forEach((n) => {
        if (
          !on ||
          !synth ||
          !n.classList ||
          !n.classList.contains("bot") ||
          n.classList.contains("typing-wrap")
        )
          return;
        nsSay(n.textContent, {
          add: true,
          lang: /[\u0900-\u097F]/.test(n.textContent)
            ? lang.value === "hi-IN"
              ? "hi-IN"
              : "ne-NP"
            : "en-US",
          voice: voice.value,
        });
      }),
    ),
  ).observe(body, { childList: true });
  document.addEventListener("click", (e) => {
    if (e.target.closest(".wa-close")) setOn(false);
  });
  const panel = document.getElementById("waPanel");
  document.addEventListener(
    "click",
    (e) => {
      if (
        e.target.closest('.wa-launcher,.wa-teaser,[onclick*="openChat"]') &&
        !panel.classList.contains("open") &&
        synth
      )
        setOn(true);
    },
    true,
  );
  panel.querySelector(".wa-head img").addEventListener("click", (e) => {
    e.stopPropagation();
    setOn(!on);
  });
  new MutationObserver(() => {
    if (!panel.classList.contains("open")) {
      setOn(false);
      document.querySelector(".va-mic.on")?.click();
    }
  }).observe(panel, { attributes: true, attributeFilter: ["class"] });
  const mic = document.createElement("button");
  mic.type = "button";
  mic.className = "va-mic";
  mic.setAttribute("aria-label", "Speak your message");
  mic.innerHTML = '<i class="fas fa-microphone"></i>';
  input.after(mic);
  let rec = null;
  mic.onclick = () => {
    if (rec) {
      rec.stop();
      return;
    }
    if (!SR) {
      input.placeholder = "Voice typing is not supported here. Try Chrome or Safari";
      return;
    }
    if (synth) {
      nsStop();
      setOn(true);
    }
    rec = new SR();
    rec.lang = lang.value;
    rec.interimResults = true;
    mic.classList.add("on");
    rec.onresult = (e) => {
      input.value = [...e.results]
        .map((r) => r[0].transcript)
        .join("")
        .replace(/[.?!।]+$/, "");
      if (e.results[e.results.length - 1].isFinal) form.requestSubmit();
    };
    rec.onerror = (e) => {
      input.placeholder =
        {
          "not-allowed": "Allow microphone access to talk",
          "service-not-allowed": "Voice typing is turned off on this device",
          "audio-capture": "No microphone found",
          network: "Voice typing needs internet",
          "language-not-supported": "This language is not supported here",
        }[e.error] || "Didn’t catch that, try again";
    };
    rec.onend = () => {
      mic.classList.remove("on");
      rec = null;
    };
    try {
      rec.start();
    } catch (err) {
      mic.classList.remove("on");
      rec = null;
      input.placeholder = "Voice input is unavailable, please type";
    }
  };
})();
