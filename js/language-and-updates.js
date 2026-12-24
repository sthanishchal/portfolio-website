(function () {
  const mark = (n) => {
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    let t;
    while ((t = w.nextNode()))
      if (/[\u0900-\u097F]/.test(t.data) && !t.parentElement.closest("script,style"))
        t.parentElement.lang = "ne";
  };
  mark(document.body);
  /* reload once when GitHub has a newer version than the cached page */
  if (location.protocol.startsWith("http"))
    fetch(location.pathname, { cache: "no-store" })
      .then((r) => r.text())
      .then((h) => {
        const v = (h.match(/name="site-version" content="([^"]+)"/) || [])[1],
          me = document.querySelector("meta[name=site-version]").content;
        if (v && v !== me && sessionStorage.getItem("ns_v") !== v) {
          sessionStorage.setItem("ns_v", v);
          location.reload();
        }
      })
      .catch(() => {});
})();
