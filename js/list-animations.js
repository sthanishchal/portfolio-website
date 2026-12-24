(function () {
  /* stagger index for list entrance */
  document
    .querySelectorAll(".project-list,.exp-list,.edu-list,.cert-list,.product-list")
    .forEach((l) => [...l.children].forEach((c, i) => c.style.setProperty("--i", i)));
})();
