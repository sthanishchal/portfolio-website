(function () {
  const c = document.querySelector(".main-card"),
    w = document.querySelector(".nav-wrapper");
  if (c && w && window.ResizeObserver)
    new ResizeObserver(() => w.style.setProperty("--card-w", c.offsetWidth + "px")).observe(c);
})();
