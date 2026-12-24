(function () {
  var s = window.speechSynthesis,
    run = 0,
    left = 0,
    keep = [];
  function duck(v) {
    var m = document.getElementById("bgMusic");
    if (!m) return;
    if (v) {
      if (m.dataset.v === undefined) {
        m.dataset.v = m.volume;
        m.volume = m.volume * 0.2;
      }
    } else if (m.dataset.v !== undefined) {
      m.volume = +m.dataset.v;
      delete m.dataset.v;
    }
  }
  window.nsStop = function () {
    run++;
    left = 0;
    keep = [];
    if (s) s.cancel();
    duck(false);
  };
  window.nsSay = function (text, o) {
    if (!s) return;
    o = o || {};
    if (!o.add) nsStop();
    if (o.add && !o.tried && !s.getVoices().length) {
      var r0 = run;
      setTimeout(function () {
        if (r0 === run) {
          o.tried = 1;
          nsSay(text, o);
        }
      }, 350);
      return;
    }
    var id = run,
      clean = text.replace(/\p{Extended_Pictographic}/gu, "");
    var parts = clean.match(/[^.!?।\n]{1,160}(?:[.!?।]+|\s|$)/g) || [clean];
    parts = parts.filter(function (p) {
      return p.trim();
    });
    if (!parts.length) {
      if (o.done) o.done();
      return;
    }
    var all = s.getVoices(),
      f = function (c) {
        return all.filter(function (v) {
          return v.lang.toLowerCase().replace("_", "-").indexOf(c) === 0;
        });
      };
    var list = f(o.lang.slice(0, 2));
    if (!list.length && o.lang === "ne-NP") list = f("hi");
    var voice =
        all.find(function (v) {
          return v.name === o.voice;
        }) || list[0],
      mine = parts.length;
    left += mine;
    var go = function () {
      if (id !== run) return;
      duck(true);
      s.resume();
      parts.forEach(function (p) {
        var u = new SpeechSynthesisUtterance(p);
        u.lang = voice ? voice.lang : o.lang;
        if (voice) u.voice = voice;
        u.rate = o.rate || 1;
        u.onend = u.onerror = function () {
          if (id !== run) return;
          if (!--left) {
            duck(false);
            keep = [];
          }
          if (!--mine && o.done) o.done();
        };
        keep.push(u);
        s.speak(u);
      });
    };
    if (!s.speaking && !s.pending) go();
    else setTimeout(go, o.add ? 0 : 90);
  };
  /* iPhones only allow speech after a tap has started it once */
  addEventListener(
    "click",
    function () {
      if (s) {
        var u = new SpeechSynthesisUtterance(" ");
        u.volume = 0;
        s.speak(u);
      }
    },
    { once: true, capture: true },
  );
  addEventListener("pagehide", nsStop);
})();
