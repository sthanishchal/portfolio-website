document.getElementById("pmEx").addEventListener("click", function (e) {
  if (e.target.closest(".pm-chip"))
    setTimeout(function () {
      document.getElementById("pmOut").scrollIntoView({ block: "nearest", behavior: "smooth" });
    }, 200);
});
