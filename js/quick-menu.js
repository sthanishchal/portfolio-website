(function () {
  addEventListener(
    "pointermove",
    (e) => {
      const c = e.target.closest && e.target.closest(".sk-panel,.fm-card");
      if (!c) return;
      const r = c.getBoundingClientRect();
      c.classList.add("glow");
      c.style.setProperty("--mx", e.clientX - r.left + "px");
      c.style.setProperty("--my", e.clientY - r.top + "px");
    },
    { passive: true },
  );
  const box = document.getElementById("cmd"),
    q = box.querySelector("input"),
    list = box.querySelector("nav");
  const go = (h) => () => {
    location.hash = h;
  };
  const tab = (id) => () => {
    openChat();
    document.getElementById(id).click();
  };
  const items = [
    ["Home", go("#/")],
    ["Projects", go("#/projects")],
    ["Experience", go("#/experience")],
    ["About", go("#/about")],
    ["Skills", go("#/skills")],
    ["Contact", go("#/contact")],
    ["Assistant chat", tab("chatTab")],
    ["Shayari", tab("shayariTab")],
    ["Prompt maker", tab("promptTab")],
    [
      "Games",
      () => {
        const a = document.querySelector(".ar");
        a.classList.add("open");
        a.focus();
      },
    ],
  ];
  const close = () => {
    box.hidden = true;
  };
  const draw = () => {
    list.textContent = "";
    items
      .filter((i) => i[0].toLowerCase().includes(q.value.toLowerCase()))
      .forEach(([n, f]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = n;
        b.onclick = (e) => {
          e.stopPropagation();
          close();
          f();
        };
        list.appendChild(b);
      });
  };
  q.oninput = draw;
  q.onkeydown = (e) => {
    if (e.key === "Enter" && list.firstChild) list.firstChild.click();
  };
  box.onclick = (e) => {
    if (e.target === box) close();
  };
  addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      box.hidden = !box.hidden;
      if (!box.hidden) {
        q.value = "";
        draw();
        q.focus();
      }
    } else if (e.key === "Escape") close();
  });
})();
