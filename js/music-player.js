(function () {
  const a = document.getElementById("bgMusic"),
    pop = document.getElementById("musicPop"),
    pb = document.getElementById("mpPlay"),
    seek = document.getElementById("mpSeek"),
    vol = document.getElementById("mpVol"),
    tc = document.getElementById("mpTime");
  const f = (t) =>
    isFinite(t) ? Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0") : "0:00";
  const mt = document.getElementById("musicToggle");
  const sync = () => mt && mt.setAttribute("aria-expanded", String(pop.classList.contains("open")));
  window.togglePlayer = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    pop.classList.toggle("open");
    if (pop.classList.contains("open") && a.paused) toggleMusic();
    sync();
  };
  document.addEventListener("click", (e) => {
    if (!pop.contains(e.target)) {
      pop.classList.remove("open");
      sync();
    }
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      pop.classList.remove("open");
      sync();
    }
  });
  pb.onclick = () => toggleMusic();
  a.addEventListener("play", () => (pb.innerHTML = '<i class="fas fa-pause"></i>'));
  a.addEventListener("pause", () => (pb.innerHTML = '<i class="fas fa-play"></i>'));
  const tick = () => {
    if (a.duration) seek.value = (a.currentTime / a.duration) * 1000;
    tc.textContent = f(a.currentTime) + " / " + f(a.duration);
  };
  a.addEventListener("timeupdate", tick);
  a.addEventListener("loadedmetadata", tick);
  seek.oninput = () => {
    if (a.duration) a.currentTime = (seek.value / 1000) * a.duration;
  };
  vol.oninput = () => {
    a.volume = vol.value;
  };
  a.addEventListener("play", () => mt.classList.add("playing"));
  a.addEventListener("pause", () => mt.classList.remove("playing"));
})();
