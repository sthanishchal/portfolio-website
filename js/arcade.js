(function () {
  const $ = (s) => document.querySelector(s),
    box = $(".ar"),
    cv = box.querySelector("canvas"),
    x = cv.getContext("2d"),
    go = $(".ar-go"),
    help = box.querySelector("small");
  const G = "#28c780";
  let game = "snake",
    running = false,
    score = 0,
    timer,
    S;
  const rect = (a, b, w, h, c) => {
    x.fillStyle = c;
    x.fillRect(a, b, w, h);
  };
  const label = (t, a, b, size, c) => {
    x.fillStyle = c || "#fff";
    x.font = "600 " + size + "px Inter,sans-serif";
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText(t, a, b);
  };
  const best = () => {
    try {
      return +localStorage.getItem("ar_" + game) || 0;
    } catch (e) {
      return 0;
    }
  };
  function show() {
    $(".ar-score").textContent = "Score: " + score;
    if (score > best())
      try {
        localStorage.setItem("ar_" + game, score);
      } catch (e) {}
    $(".ar-best").textContent = "Best: " + best();
  }
  function end(msg) {
    running = false;
    clearInterval(timer);
    go.textContent = "Play again";
    rect(0, 120, 300, 60, "rgba(0,0,0,.8)");
    label(msg, 150, 150, 20);
  }
  const games = {
    mines: {
      name: "Mines",
      help: "Tap to open. Numbers count nearby mines.",
      init() {
        S = { m: null, o: new Set() };
      },
      near(i) {
        const r = (i / 8) | 0,
          c = i % 8,
          a = [];
        for (let y = r - 1; y <= r + 1; y++)
          for (let z = c - 1; z <= c + 1; z++)
            if (y >= 0 && y < 8 && z >= 0 && z < 8 && y * 8 + z !== i) a.push(y * 8 + z);
        return a;
      },
      tap(a, b) {
        const i = Math.min(7, (b / 37.5) | 0) * 8 + Math.min(7, (a / 37.5) | 0);
        if (S.o.has(i)) return;
        if (!S.m) {
          S.m = new Set();
          while (S.m.size < 10) {
            const n = (Math.random() * 64) | 0;
            if (n !== i) S.m.add(n);
          }
        }
        if (S.m.has(i)) {
          S.m.forEach((n) => S.o.add(n));
          this.draw();
          return end("Boom! Game over");
        }
        const q = [i];
        while (q.length) {
          const n = q.pop();
          if (S.o.has(n)) continue;
          S.o.add(n);
          if (!this.near(n).some((j) => S.m.has(j))) q.push(...this.near(n));
        }
        score = S.o.size;
        show();
        this.draw();
        if (S.o.size === 54) end("You win!");
      },
      draw() {
        rect(0, 0, 300, 300, "#101211");
        for (let i = 0; i < 64; i++) {
          const a = (i % 8) * 37.5,
            b = ((i / 8) | 0) * 37.5,
            up = S.o.has(i);
          rect(a + 2, b + 2, 34, 34, up ? "#2b2b2b" : "#1f4d37");
          if (up) {
            const n = S.m.has(i) ? "💣" : this.near(i).filter((j) => S.m.has(j)).length;
            if (n) label(n, a + 19, b + 20, 18);
          }
        }
      },
    },
    pong: {
      name: "Pong",
      help: "Drag or use arrows to move your paddle.",
      ms: 20,
      init() {
        S = { p: 120, c: 120, x: 150, y: 150, a: 2, b: 3 };
      },
      key(k) {
        if (k === "l") S.p = Math.max(0, S.p - 30);
        if (k === "r") S.p = Math.min(240, S.p + 30);
      },
      point(a) {
        S.p = Math.min(240, Math.max(0, a - 30));
      },
      step() {
        S.x += S.a;
        S.y += S.b;
        if (S.x < 6 || S.x > 294) S.a *= -1;
        S.c += Math.max(-2.2, Math.min(2.2, S.x - 30 - S.c));
        if (S.b > 0 && S.y > 278 && S.y < 290 && S.x > S.p - 6 && S.x < S.p + 66) {
          S.b = -Math.min(7, S.b * 1.06);
          S.a = (S.x - S.p - 30) / 8;
          score++;
          show();
        }
        if (S.b < 0 && S.y < 22 && S.x > S.c - 6 && S.x < S.c + 66) S.b *= -1;
        if (S.y > 300) return end("Game over");
        if (S.y < 0) {
          score += 5;
          show();
          S.x = S.y = 150;
          S.b = 3;
        }
        this.draw();
      },
      draw() {
        rect(0, 0, 300, 300, "#101211");
        rect(S.p, 284, 60, 8, G);
        rect(S.c, 8, 60, 8, "#f87171");
        rect(S.x - 6, S.y - 6, 12, 12, "#fff");
      },
    },
    simon: {
      name: "Simon",
      help: "Watch the colours, then repeat them.",
      init() {
        S = { q: [], i: 0, lock: true, on: -1 };
        setTimeout(
          ((cur) => () => {
            if (S === cur && game === "simon" && running) this.next();
          })(S),
          400,
        );
      },
      next() {
        const cur = S;
        S.q.push((Math.random() * 4) | 0);
        S.i = 0;
        S.lock = true;
        S.q.forEach((n, j) => {
          setTimeout(() => this.flash(cur, n), j * 600 + 300);
          setTimeout(() => this.flash(cur, -1), j * 600 + 700);
        });
        setTimeout(
          () => {
            if (S === cur) S.lock = false;
          },
          S.q.length * 600 + 300,
        );
      },
      flash(cur, n) {
        if (S === cur && game === "simon") {
          S.on = n;
          this.draw();
        }
      },
      tap(a, b) {
        if (S.lock) return;
        const n = (b > 150 ? 2 : 0) + (a > 150 ? 1 : 0),
          cur = S;
        this.flash(cur, n);
        setTimeout(() => this.flash(cur, -1), 200);
        if (n !== S.q[S.i]) return end("Game over");
        if (++S.i === S.q.length) {
          score++;
          show();
          S.lock = true;
          setTimeout(() => {
            if (S === cur && game === "simon") this.next();
          }, 600);
        }
      },
      draw() {
        rect(0, 0, 300, 300, "#101211");
        ["#22c55e", "#ef4444", "#eab308", "#3b82f6"].forEach((col, i) => {
          rect((i % 2) * 150 + 4, (i >> 1) * 150 + 4, 142, 142, col);
          if (S.on !== i) rect((i % 2) * 150 + 4, (i >> 1) * 150 + 4, 142, 142, "rgba(0,0,0,.6)");
        });
      },
    },
    g2048: {
      name: "2048",
      help: "Swipe or use arrows to merge tiles.",
      init() {
        S = { c: Array(16).fill(0) };
        this.add();
        this.add();
      },
      add() {
        const f = S.c.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
        S.c[f[(Math.random() * f.length) | 0]] = Math.random() < 0.9 ? 2 : 4;
      },
      key(k) {
        const old = S.c.join(),
          rows = [0, 1, 2, 3].map((n) =>
            [0, 1, 2, 3].map((j) =>
              k === "l" ? n * 4 + j : k === "r" ? n * 4 + 3 - j : k === "u" ? j * 4 + n : (3 - j) * 4 + n,
            ),
          );
        rows.forEach((r) => {
          const a = r.map((i) => S.c[i]).filter(Boolean),
            o = [];
          for (let i = 0; i < a.length; i++) {
            if (a[i] === a[i + 1]) {
              o.push(a[i] * 2);
              score += a[i] * 2;
              i++;
            } else o.push(a[i]);
          }
          r.forEach((i, j) => (S.c[i] = o[j] || 0));
        });
        if (S.c.join() === old) return;
        this.add();
        show();
        this.draw();
        if (S.c.every((v, i) => v && (i % 4 === 3 || v !== S.c[i + 1]) && v !== S.c[i + 4])) end("Game over");
      },
      draw() {
        rect(0, 0, 300, 300, "#101211");
        S.c.forEach((v, i) => {
          const a = (i % 4) * 75,
            b = ((i / 4) | 0) * 75;
          rect(a + 3, b + 3, 69, 69, v ? "hsl(" + (150 - Math.log2(v) * 13) + ",55%,32%)" : "#2b2b2b");
          if (v) label(v, a + 37, b + 39, v > 999 ? 22 : 28);
        });
      },
    },
    mole: {
      name: "Mole",
      help: "Tap the mole before it moves. 30 seconds.",
      ms: 100,
      init() {
        S = { m: 4, t: 300 };
      },
      tap(a, b) {
        if (((b / 100) | 0) * 3 + ((a / 100) | 0) === S.m) {
          score++;
          show();
          S.m = (S.m + 1 + ((Math.random() * 8) | 0)) % 9;
          this.draw();
        }
      },
      step() {
        if (--S.t <= 0) return end("Time up");
        if (S.t % 8 === 0) S.m = (Math.random() * 9) | 0;
        this.draw();
      },
      draw() {
        rect(0, 0, 300, 300, "#101211");
        for (let i = 0; i < 9; i++) {
          const a = (i % 3) * 100,
            b = ((i / 3) | 0) * 100;
          rect(a + 6, b + 6, 88, 88, "#2b2b2b");
          if (i === S.m) label("🐹", a + 50, b + 52, 48);
        }
      },
    },
    flap: {
      name: "Flappy",
      help: "Tap the board to flap.",
      ms: 30,
      init() {
        S = { y: 150, v: 0, x: 300, g: 100 };
      },
      tap() {
        S.v = -5;
      },
      step() {
        S.v += 0.3;
        S.y += S.v;
        S.x -= 2.5;
        if (S.x < -40) {
          S.x = 300;
          S.g = 40 + Math.random() * 120;
          score++;
          show();
        }
        if (S.y < 0 || S.y > 290 || (S.x < 70 && S.x > 10 && (S.y < S.g + 6 || S.y > S.g + 94)))
          return end("Game over");
        this.draw();
      },
      draw() {
        rect(0, 0, 300, 300, "#101211");
        rect(S.x, 0, 40, S.g, G);
        rect(S.x, S.g + 100, 40, 200 - S.g, G);
        rect(40, S.y - 10, 20, 20, "#facc15");
      },
    },
    snake: {
      name: "Snake",
      help: "Arrows, buttons or swipe to steer.",
      ms: 130,
      init() {
        S = { s: [[7, 7]], d: [1, 0], n: [1, 0] };
        this.food();
      },
      food() {
        do S.f = [(Math.random() * 15) | 0, (Math.random() * 15) | 0];
        while (S.s.some((p) => p + "" === S.f + ""));
      },
      key(k) {
        const d = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] }[k];
        if (d && (d[0] !== -S.d[0] || d[1] !== -S.d[1])) S.n = d;
      },
      step() {
        S.d = S.n;
        const h = [S.s[0][0] + S.d[0], S.s[0][1] + S.d[1]];
        const eat = h + "" === S.f + "";
        if (!eat) S.s.pop();
        if (h[0] < 0 || h[1] < 0 || h[0] > 14 || h[1] > 14 || S.s.some((p) => p + "" === h + ""))
          return end("Game over");
        S.s.unshift(h);
        if (eat) {
          score++;
          this.food();
        }
        this.draw();
      },
      draw() {
        rect(0, 0, 300, 300, "#101211");
        S.s.forEach((p) => rect(p[0] * 20 + 1, p[1] * 20 + 1, 18, 18, G));
        rect(S.f[0] * 20 + 3, S.f[1] * 20 + 3, 14, 14, "#f87171");
      },
    },
    bricks: {
      name: "Bricks",
      help: "Move with mouse, finger, arrows or buttons.",
      ms: 16,
      init() {
        S = { p: 120, bx: 150, by: 260, vx: 2.2, vy: -2.8, b: [] };
        for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) S.b.push([c * 50 + 3, r * 18 + 20]);
      },
      key(k) {
        if (k === "l") S.p = Math.max(0, S.p - 30);
        if (k === "r") S.p = Math.min(240, S.p + 30);
      },
      point(a) {
        S.p = Math.min(240, Math.max(0, a - 30));
      },
      step() {
        S.bx += S.vx;
        S.by += S.vy;
        if (S.bx < 5 || S.bx > 295) {
          S.vx *= -1;
          S.bx = Math.min(295, Math.max(5, S.bx));
        }
        if (S.by < 5) S.vy = Math.abs(S.vy);
        if (S.vy > 0 && S.by > 275 && S.by < 285 && S.bx > S.p - 4 && S.bx < S.p + 64) {
          S.vy = -Math.abs(S.vy);
          S.vx = (S.bx - S.p - 30) / 9;
        }
        const i = S.b.findIndex(
          (b) => S.bx > b[0] - 4 && S.bx < b[0] + 48 && S.by > b[1] - 4 && S.by < b[1] + 18,
        );
        if (i > -1) {
          S.b.splice(i, 1);
          S.vy *= -1;
          score++;
        }
        this.draw();
        if (!S.b.length) end("You win!");
        else if (S.by > 300) end("Game over");
      },
      draw() {
        rect(0, 0, 300, 300, "#101211");
        S.b.forEach((b) => rect(b[0], b[1], 44, 13, G));
        rect(S.p, 280, 60, 8, "#fff");
        x.beginPath();
        x.arc(S.bx, S.by, 5, 0, 7);
        x.fillStyle = "#fbbf24";
        x.fill();
      },
    },
    memory: {
      name: "Memory",
      help: "Tap two cards to find a pair. Fewer moves scores higher.",
      init() {
        S = {
          c: [..."🍎🚀🎵🐼⚽🌙🎨🔥"].flatMap((e) => [e, e]).sort(() => Math.random() - 0.5),
          open: [],
          done: [],
          moves: 0,
        };
      },
      tap(a, b) {
        const i = ((b / 75) | 0) * 4 + ((a / 75) | 0);
        if (S.open.length > 1 || S.open.includes(i) || S.done.includes(i) || i > 15 || i < 0) return;
        S.open.push(i);
        this.draw();
        if (S.open.length < 2) return;
        S.moves++;
        const cur = S;
        setTimeout(() => {
          if (S !== cur || game !== "memory") return;
          const [p, q] = S.open;
          if (S.c[p] === S.c[q]) S.done.push(p, q);
          S.open = [];
          this.draw();
          if (S.done.length === 16) {
            score = Math.max(1, 40 - S.moves);
            show();
            end("Solved in " + S.moves + " moves");
          }
        }, 600);
      },
      draw() {
        rect(0, 0, 300, 300, "#101211");
        S.c.forEach((e, i) => {
          const a = (i % 4) * 75,
            b = ((i / 4) | 0) * 75,
            up = S.open.includes(i) || S.done.includes(i);
          rect(a + 3, b + 3, 69, 69, up ? "#2b2b2b" : "#1f4d37");
          label(up ? e : "?", a + 37, b + 39, 30);
        });
      },
    },
    tic: {
      name: "Tic-Tac-Toe",
      help: "You are X. Beat the computer to build your score.",
      init() {
        S = { c: Array(9).fill("") };
      },
      tap(a, b) {
        const i = ((b / 100) | 0) * 3 + ((a / 100) | 0);
        if (S.c[i] !== "") return;
        S.c[i] = "X";
        if (this.over()) return;
        const L = this.lines,
          find = (m) =>
            L.map((l) =>
              l.filter((j) => !S.c[j]).length === 1 && l.filter((j) => S.c[j] === m).length === 2
                ? l.find((j) => !S.c[j])
                : null,
            ).find((j) => j != null);
        const free = S.c.map((v, j) => (v ? null : j)).filter((j) => j != null);
        S.c[find("O") ?? find("X") ?? (S.c[4] ? free[(Math.random() * free.length) | 0] : 4)] = "O";
        this.over();
      },
      lines: [
        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8],
        [0, 3, 6],
        [1, 4, 7],
        [2, 5, 8],
        [0, 4, 8],
        [2, 4, 6],
      ],
      over() {
        this.draw();
        const w = this.lines.find((l) => S.c[l[0]] && l.every((j) => S.c[j] === S.c[l[0]]));
        if (w) {
          if (S.c[w[0]] === "X") {
            score++;
            show();
            end("You win!");
          } else {
            score = 0;
            end("Computer wins");
          }
          return true;
        }
        if (S.c.every((v) => v)) {
          end("Draw");
          return true;
        }
      },
      draw() {
        rect(0, 0, 300, 300, "#101211");
        S.c.forEach((v, i) => {
          const a = (i % 3) * 100,
            b = ((i / 3) | 0) * 100;
          rect(a + 3, b + 3, 94, 94, "#2b2b2b");
          label(v, a + 50, b + 52, 48, v === "X" ? G : "#f87171");
        });
      },
    },
  };
  const pause = () => {
    if (running && games[game].ms) {
      running = false;
      clearInterval(timer);
      go.textContent = "Resume";
    }
  };
  const run = () => {
    running = true;
    go.textContent = games[game].ms ? "Pause" : "Restart";
    if (games[game].ms) {
      clearInterval(timer);
      timer = setInterval(() => games[game].step(), games[game].ms);
    }
  };
  function load(k) {
    clearInterval(timer);
    game = k;
    running = false;
    if (k !== "tic") score = 0;
    else score = 0;
    const g = games[k];
    g.init();
    g.draw();
    show();
    help.textContent = g.help;
    go.textContent = "Start";
    box.querySelector(".ar-pad").hidden = !g.key;
    box.querySelector(".ar-pad").style.display = g.key ? "" : "none";
    box.querySelectorAll("nav button").forEach((b) => b.classList.toggle("on", b.dataset.k === k));
    if (!g.ms) run();
  }
  Object.entries(games).forEach(([k, g]) => {
    const b = document.createElement("button");
    b.className = "b";
    b.dataset.k = k;
    b.textContent = g.name;
    b.onclick = () => load(k);
    box.querySelector("nav").appendChild(b);
  });
  go.onclick = () => {
    const g = games[game];
    if (running && g.ms) return pause();
    if (go.textContent !== "Resume") {
      const keep = game === "tic" ? score : 0;
      load(game);
      score = keep;
      show();
    }
    run();
    box.focus({ preventScroll: true });
  };
  const at = (e) => {
    const r = cv.getBoundingClientRect();
    return [((e.clientX - r.left) * 300) / r.width, ((e.clientY - r.top) * 300) / r.height];
  };
  let from;
  cv.onpointerdown = (e) => {
    from = at(e);
    box.focus({ preventScroll: true });
    if (running && games[game].tap) games[game].tap(...from);
  };
  cv.onpointermove = (e) => {
    if (running && games[game].point) games[game].point(at(e)[0]);
  };
  cv.onpointerup = (e) => {
    if (!from || !running || !games[game].key || games[game].point) return;
    const p = at(e),
      dx = p[0] - from[0],
      dy = p[1] - from[1];
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 20)
      games[game].key(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "r" : "l") : dy > 0 ? "d" : "u");
  };
  box.querySelectorAll("[data-d]").forEach(
    (b) =>
      (b.onclick = () => {
        if (running) games[game].key?.(b.dataset.d);
      }),
  );
  box.addEventListener("keydown", (e) => {
    const d = { ArrowLeft: "l", ArrowRight: "r", ArrowUp: "u", ArrowDown: "d" }[e.key];
    if (d && running && games[game].key) {
      e.preventDefault();
      games[game].key(d);
    }
  });
  $(".ar-open").onclick = () => box.classList.toggle("open");
  $(".ar-x").onclick = () => {
    box.classList.remove("open");
    pause();
  };
  $(".ar-open").addEventListener("click", () => {
    if (!box.classList.contains("open")) pause();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
  });
  load("snake");
})();
