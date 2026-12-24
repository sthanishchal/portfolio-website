/* load the third-party widget only after the page is interactive, so it never blocks scrolling */
(function () {
  function go() {
    var s = document.createElement("script");
    s.src = "https://nepalipatro.com.np/np-widgets/nepalipatro.js";
    s.id = "wiz1";
    s.async = true;
    document.body.appendChild(s);
  }
  function later() {
    if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 4000 });
    else setTimeout(go, 2000);
  }
  if (document.readyState === "complete") later();
  else addEventListener("load", later);
})();
