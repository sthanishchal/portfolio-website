(function () {
  var $ = function (i) {
    return document.getElementById(i);
  };
  /* voice on when the assistant opens or its photo is tapped */
  var panel = $("waPanel"),
    was = false;
  function voiceOn() {
    var t = document.querySelector(".va-bar button");
    if (!t || !window.speechSynthesis) return;
    if (t.getAttribute("aria-pressed") !== "true") t.click();
    nsSay("Hi, I am Nishchal's assistant. How can I help?", { lang: "en-US" });
  }
  addEventListener(
    "click",
    function () {
      was = panel.classList.contains("open");
    },
    true,
  );
  addEventListener("click", function (e) {
    var open = panel.classList.contains("open");
    if (open && (!was || e.target.closest(".wa-head img"))) voiceOn();
    if (!open && was && window.nsStop) nsStop();
  });
})();
