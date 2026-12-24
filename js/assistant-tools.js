/* ══════════ TOOLS MARQUEE ══════════ */
(function () {
  const RAW = `Video|Premiere Pro|adobepremierepro|9999FF
Video|After Effects|adobeaftereffects|9999FF
Video|DaVinci Resolve (Interface Reference)|davinciresolve|FFFFFF
Video|Final Cut Pro|finalcutpro|FFFFFF
Video|CapCut|capcut|FFFFFF
Video|Blender|blender|E87D0D
Video|Cinema 4D|cinema4d|5A7DFF
Video|OBS Studio|obsstudio|FFFFFF
Video|Audition|adobeaudition|00E4BB
Video|Audacity|audacity|2F6BFF
Video|Unity|unity|FFFFFF
Video|Unreal Engine|unrealengine|FFFFFF
Video|Vimeo|vimeo|1AB7EA
Video|YouTube Studio|youtube|FF0000
Design|Photoshop|adobephotoshop|31A8FF
Design|Illustrator|adobeillustrator|FF9A00
Design|Lightroom|adobelightroom|31A8FF
Design|InDesign|adobeindesign|FF3366
Design|Adobe XD|adobexd|FF61F6
Design|Figma|figma|F24E1E
Design|Canva|canva|00C4CC
Design|Pixabay|pixabay|2EC66D
Design|Affinity Designer|affinitydesigner|1B72BE
Design|Affinity Photo|affinityphoto|7E4DD2
Design|Sketch|sketch|F7B500
Design|Framer|framer|0099FF
Design|GIMP|gimp|FFFFFF
Design|Inkscape|inkscape|FFFFFF
Design|Krita|krita|3BABFF
Design|Penpot|penpot|31EFB8
Design|Miro|miro|FFD02F
Design|Behance|behance|1769FF
Design|Dribbble|dribbble|EA4C89
Design|Google Fonts|googlefonts|FFFFFF
Design|LottieFiles|lottiefiles|00DDB3
Design|Webflow|webflow|146EF5
Design|Storybook|storybook|FF4785
AI|ChatGPT|openai|74AA9C
AI|Claude|claude|D97757
AI|Gemini|googlegemini|8E75B2
AI|HeyGen|heygen|6C5CE7
AI|Midjourney|midjourney|FFFFFF
AI|Perplexity|perplexity|22B8CD
AI|DeepSeek|deepseek|4D6BFE
AI|Hugging Face|huggingface|FFD21E
AI|GitHub Copilot|githubcopilot|FFFFFF
AI|Cursor|cursor|FFFFFF
AI|ElevenLabs|elevenlabs|FFFFFF
AI|Ollama|ollama|FFFFFF
AI|LangChain|langchain|7FD6C0
AI|TensorFlow|tensorflow|FF6F00
AI|PyTorch|pytorch|EE4C2C
AI|Keras|keras|D00000
AI|scikit-learn|scikitlearn|F7931E
AI|OpenCV|opencv|5C3EE8
AI|Jupyter|jupyter|F37626
AI|Kaggle|kaggle|20BEFF
AI|Google Colab|googlecolab|F9AB00
AI|Pandas|pandas|FFFFFF
AI|NumPy|numpy|4DABCF
Code|HTML5|html5|E34F26
Code|CSS3|css|1572B6
Code|JavaScript|javascript|F7DF1E
Code|TypeScript|typescript|3178C6
Code|React|react|61DAFB
Code|Next.js|nextdotjs|FFFFFF
Code|Vue.js|vuedotjs|4FC08D
Code|Tailwind CSS|tailwindcss|06B6D4
Code|Bootstrap|bootstrap|7952B3
Code|Sass|sass|CC6699
Code|Node.js|nodedotjs|5FA04E
Code|Express|express|FFFFFF
Code|Python|python|3776AB
Code|PHP|php|777BB4
Code|Laravel|laravel|FF2D20
Code|C++|cplusplus|00599C
Code|Flutter|flutter|02569B
Code|MySQL|mysql|4479A1
Code|PostgreSQL|postgresql|4169E1
Code|MongoDB|mongodb|47A248
Code|Firebase|firebase|FFCA28
Code|Supabase|supabase|3FCF8E
Code|AWS|amazonwebservices|FF9900
Code|Docker|docker|2496ED
Code|Git|git|F05032
Code|GitHub|github|FFFFFF
Code|GitLab|gitlab|FC6D26
Code|VS Code|visualstudiocode|007ACC
Code|Android Studio|androidstudio|3DDC84
Code|Postman|postman|FF6C37
Code|Vercel|vercel|FFFFFF
Code|Netlify|netlify|00C7B7
Code|Cloudflare|cloudflare|F38020
Code|WordPress|wordpress|21759B
Code|npm|npm|CB3837
Code|Vite|vite|646CFF
Code|Linux|linux|FCC624
Code|Ubuntu|ubuntu|E95420
Work|Notion|notion|FFFFFF
Work|Slack|slack|E01E5A
Work|Trello|trello|0052CC
Work|Jira|jira|0052CC
Work|Asana|asana|F06A6A
Work|Linear|linear|5E6AD2
Work|Airtable|airtable|18BFFF
Work|Obsidian|obsidian|7C3AED
Work|Google Analytics|googleanalytics|E37400
Work|Meta Business|meta|0467DF
Work|Mailchimp|mailchimp|FFE01B
Work|Zapier|zapier|FF4F00
Work|Shopify|shopify|7AB55C
Work|Stripe|stripe|635BFF
Work|Semrush|semrush|FF642D
Work|Discord|discord|5865F2
Work|WhatsApp|whatsapp|25D366
Work|Telegram|telegram|26A5E4
Work|Zoom|zoom|0B5CFF
Work|Google Drive|googledrive|4285F4
Work|Gmail|gmail|EA4335`;
  const CATS = {
    Video: "Video & Audio",
    Design: "Photo & Design",
    AI: "AI & Data",
    Code: "Code & Dev",
    Work: "Marketing & Workflow",
  };
  const tools = RAW.trim()
    .split("\n")
    .map((l) => {
      const [c, n, s, h] = l.split("|");
      return { c, n, s, h };
    });
  const rowsEl = document.getElementById("toolRows"),
    bar = document.getElementById("toolFilters");
  document.getElementById("toolsCount").textContent = tools.length + "+ tools";

  const tile = (t) =>
    '<div class="tool" tabindex="0" role="img" aria-label="' +
    t.n +
    '" data-n="' +
    t.n +
    '" data-c="' +
    CATS[t.c] +
    '" style="--c:#' +
    t.h +
    '">' +
    '<img loading="lazy" decoding="async" alt="' +
    t.n +
    '" src="https://cdn.simpleicons.org/' +
    t.s +
    "/" +
    t.h +
    '"></div>';

  function render(key) {
    const list = key === "all" ? tools : tools.filter((t) => t.c === key);
    const n = list.length,
      rows = n <= 16 ? 1 : n <= 40 ? 2 : Math.ceil(n / 22),
      size = Math.ceil(n / rows);
    let html = "";
    for (let r = 0; r < rows; r++) {
      let base = list.slice(r * size, (r + 1) * size);
      while (base.length && base.length < 10) base = base.concat(base);
      const one = base.map(tile).join("");
      html +=
        '<div class="marquee' +
        (r % 2 ? " rev" : "") +
        '"><div class="track" style="--dur:' +
        Math.round(base.length * 2.8) +
        's">' +
        one +
        one +
        "</div></div>";
    }
    rowsEl.innerHTML = html;
  }

  const keys = Object.entries(CATS);
  bar.innerHTML = keys
    .map(
      (k, i) =>
        '<button class="filter-pill' + (i ? "" : " active") + '" data-k="' + k[0] + '">' + k[1] + "</button>",
    )
    .join("");
  bar.addEventListener("click", (e) => {
    const b = e.target.closest(".filter-pill");
    if (!b) return;
    bar.querySelectorAll(".filter-pill").forEach((x) => x.classList.toggle("active", x === b));
    render(b.dataset.k);
  });
  render("Video");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      (es) => es.forEach((e) => rowsEl.classList.toggle("paused", !e.isIntersecting)),
      { rootMargin: "60px" },
    ).observe(rowsEl);
  }

  rowsEl.addEventListener(
    "error",
    (e) => {
      if (e.target.tagName !== "IMG") return;
      const m = document.createElement("span");
      m.className = "mono";
      m.textContent = e.target.alt
        .replace(/[^A-Za-z0-9+ ]/g, "")
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
      e.target.replaceWith(m);
    },
    true,
  );

  const tip = document.createElement("div");
  tip.className = "tool-tip";
  document.body.appendChild(tip);
  let hideT;
  function show(el) {
    clearTimeout(hideT);
    tip.innerHTML = el.dataset.n + "<small>" + el.dataset.c + "</small>";
    const r = el.getBoundingClientRect();
    tip.style.left = Math.min(Math.max(r.left + r.width / 2, 80), innerWidth - 80) + "px";
    tip.style.top = r.top - 12 + "px";
    tip.classList.add("show");
  }
  const hide = () => tip.classList.remove("show");
  rowsEl.addEventListener("pointerover", (e) => {
    const t = e.target.closest(".tool");
    if (t) show(t);
  });
  rowsEl.addEventListener("pointerout", (e) => {
    if (e.target.closest(".tool")) hide();
  });
  rowsEl.addEventListener("focusin", (e) => {
    const t = e.target.closest(".tool");
    if (t) show(t);
  });
  rowsEl.addEventListener("focusout", hide);
  rowsEl.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch") {
      const t = e.target.closest(".tool");
      if (t) {
        show(t);
        hideT = setTimeout(hide, 1600);
      }
    }
  });
  addEventListener("scroll", hide, { passive: true });
})();
