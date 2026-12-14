/* Chart engine: interactive HeroChart (1D/5D/1M/YTD + crosshair), clean HistoryChart, and candle helpers for Call It. */
(function () {
  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const C = { green: "#22c55e", red: "#ef4444", amber: "#f59e0b", grid: "rgba(255,255,255,0.05)", text: "#5e6673" };

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function fit(canvas, maxDpr) {
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr || 2);
    const r = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function nextCandle(prev, r, drift, vol) {
    const o = prev ? prev.c : 100;
    const move = (r() - 0.5 + drift) * vol * o * 0.02;
    const c = Math.max(1, o + move);
    const h = Math.max(o, c) + r() * vol * o * 0.008;
    const l = Math.min(o, c) - r() * vol * o * 0.008;
    return { o, h, l, c, v: 0.3 + r() * 0.7 + Math.abs(move) / (o * 0.01) };
  }

  function genCandles(seed, n, drift, vol, start) {
    const r = rng(seed); const out = [];
    let prev = { c: start || 100 };
    for (let i = 0; i < n; i++) { prev = nextCandle(prev, r, drift, vol); out.push(prev); }
    return out;
  }

  function drawCandles(ctx, cs, x, y, w, h, o) {
    o = o || {};
    const n = cs.length; if (!n) return;
    let min = Infinity, max = -Infinity;
    cs.forEach(k => { if (k.l < min) min = k.l; if (k.h > max) max = k.h; });
    if (o.min != null) { min = o.min; max = o.max; }
    const pad = (max - min) * 0.1 || 1; min -= pad; max += pad;
    const cw = o.cw || w / n;
    const Y = p => y + h - ((p - min) / (max - min)) * h;
    const bw = Math.max(1, cw * 0.62);
    const off = o.offset || 0;
    for (let i = 0; i < n; i++) {
      const k = cs[i]; const cx = x + i * cw + cw / 2 - off;
      if (cx < x - cw || cx > x + w + cw) continue;
      const up = k.c >= k.o; ctx.strokeStyle = ctx.fillStyle = up ? (o.up || C.green) : (o.down || C.red);
      ctx.globalAlpha = (o.alpha || 1) * (o.fadeFn ? o.fadeFn(i, n) : 1);
      ctx.beginPath(); ctx.moveTo(cx + 0.5, Y(k.h)); ctx.lineTo(cx + 0.5, Y(k.l)); ctx.lineWidth = 1; ctx.stroke();
      const top = Y(Math.max(k.o, k.c)), bot = Y(Math.min(k.o, k.c));
      ctx.fillRect(cx - bw / 2, top, bw, Math.max(1, bot - top));
    }
    ctx.globalAlpha = 1;
    return { min, max, Y };
  }

  /* ---------------- Interactive Hero Chart (1D / 5D / 1M / YTD) ---------------- */
  const RANGES = {
    "1D":  { n: 90,  seed: 99,  start: 97.6, drift: 0.04, step: 0.42, label: i => { const m = 540 + Math.round(i * 5.3); return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; } },
    "5D":  { n: 75,  seed: 141, start: 94.2, drift: 0.06, step: 0.72, label: i => ["Mon","Tue","Wed","Thu","Fri"][Math.min(4, Math.floor(i / 15))] + " " + (9 + Math.floor((i % 15) * 0.53)) + ":00" },
    "1M":  { n: 60,  seed: 211, start: 86.4, drift: 0.09, step: 1.05, label: i => `Day ${i + 1}` },
    "YTD": { n: 80,  seed: 307, start: 68.0, drift: 0.14, step: 1.45, label: i => ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][Math.min(11, Math.floor(i / 6.7))] }
  };

  function buildRange(tf) {
    const cfg = RANGES[tf] || RANGES["1D"];
    const r = rng(cfg.seed);
    const pts = [], vols = [];
    let v = cfg.start;
    for (let i = 0; i < cfg.n; i++) {
      v += (r() - 0.5 + cfg.drift) * cfg.step;
      pts.push(Math.max(10, v));
      vols.push(0.2 + r() * 0.8);
    }
    return { pts, vols, cfg };
  }

  function HeroChart(canvas, ohlcEl, hoverEl) {
    this.canvas = canvas;
    this.ohlcEl = ohlcEl;
    this.hoverEl = hoverEl;
    this.r = rng(99);
    this.target = 100;
    this.range = "1D";
    this.hoverIdx = -1;
    this.active = false;
    this.last = 0;
    this.sets = {
      "1D": buildRange("1D"),
      "5D": buildRange("5D"),
      "1M": buildRange("1M"),
      "YTD": buildRange("YTD")
    };
    this.bindHover();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }
  HeroChart.prototype.bindHover = function () {
    const pick = e => {
      const r = this.canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const L = 12, R = 58, pw = Math.max(1, r.width - L - R);
      const pts = this.sets[this.range].pts;
      const idx = Math.round(((x - L) / pw) * (pts.length - 1));
      this.hoverIdx = Math.max(0, Math.min(pts.length - 1, idx));
      this.draw(performance.now());
    };
    this.canvas.addEventListener("mousemove", pick);
    this.canvas.addEventListener("mouseleave", () => {
      this.hoverIdx = -1;
      if (this.hoverEl) this.hoverEl.textContent = "";
      this.draw(performance.now());
    });
  };
  HeroChart.prototype.setRange = function (tf) {
    if (!this.sets[tf]) return;
    this.range = tf;
    this.hoverIdx = -1;
    if (this.hoverEl) this.hoverEl.textContent = "";
    this._o = 0;
    this.draw(performance.now());
  };
  HeroChart.prototype.setTarget = function (t) { this.target = t; };
  HeroChart.prototype.loop = function (now) {
    requestAnimationFrame(this.loop);
    if (document.hidden || !this.active) return;
    if (this.range === "1D" && now - this.last > (REDUCED ? 5000 : 1000)) {
      this.last = now;
      const d = this.sets["1D"];
      const cur = d.pts[d.pts.length - 1];
      const pull = (this.target - cur) * 0.08;
      d.pts.push(cur + pull + (this.r() - 0.5) * 0.42);
      d.vols.push(0.25 + this.r() * 0.75);
      if (d.pts.length > 90) { d.pts.shift(); d.vols.shift(); }
    }
    this.draw(now);
  };
  HeroChart.prototype.draw = function (now) {
    const f = fit(this.canvas, 2); const ctx = f.ctx, w = f.w, h = f.h;
    ctx.clearRect(0, 0, w, h);
    const set = this.sets[this.range], pts = set.pts, vols = set.vols;
    const open = pts[0];
    let mn = Math.min.apply(null, pts), mx = Math.max.apply(null, pts);
    const pad = (mx - mn) * 0.14 || 1; mn -= pad; mx += pad;
    const L = 12, R = 58, T = 14, B = 24;
    const pw = w - L - R, ph = h - T - B;
    const X = i => L + (i / (pts.length - 1)) * pw;
    const Y = v => T + ph - ((v - mn) / (mx - mn)) * ph;

    // grid + price axis
    ctx.font = "10px Geist Mono, monospace";
    ctx.fillStyle = C.text;
    ctx.strokeStyle = C.grid;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const v = mn + (mx - mn) * (i / 4), y = Math.round(Y(v)) + 0.5;
      ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(L + pw, y); ctx.stroke();
      ctx.fillText(v.toFixed(2), L + pw + 8, y + 3);
    }

    const up = pts[pts.length - 1] >= open;
    const col = up ? C.green : C.red;

    // volume bars along bottom
    const vh = ph * 0.18, bw = Math.max(1.5, (pw / pts.length) * 0.55);
    for (let i = 0; i < pts.length; i++) {
      const x = X(i), vbh = vols[i] * vh;
      ctx.fillStyle = i > 0 && pts[i] < pts[i - 1] ? "rgba(239,68,68,0.16)" : "rgba(34,197,94,0.16)";
      ctx.fillRect(x - bw / 2, T + ph - vbh, bw, vbh);
    }

    // open reference hairline
    ctx.setLineDash([2, 4]); ctx.strokeStyle = "rgba(255,255,255,.16)";
    ctx.beginPath(); ctx.moveTo(L, Y(open)); ctx.lineTo(L + pw, Y(open)); ctx.stroke(); ctx.setLineDash([]);

    // area fill + price line
    const grad = ctx.createLinearGradient(0, T, 0, T + ph);
    grad.addColorStop(0, up ? "rgba(34,197,94,.20)" : "rgba(239,68,68,.20)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.beginPath(); ctx.moveTo(X(0), Y(pts[0]));
    for (let i = 1; i < pts.length; i++) ctx.lineTo(X(i), Y(pts[i]));
    ctx.lineTo(X(pts.length - 1), T + ph); ctx.lineTo(X(0), T + ph); ctx.closePath();
    ctx.fillStyle = grad; ctx.fill();

    ctx.beginPath(); ctx.moveTo(X(0), Y(pts[0]));
    for (let i = 1; i < pts.length; i++) ctx.lineTo(X(i), Y(pts[i]));
    ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.stroke();

    // crosshair hover or live endpoint
    const hi = this.hoverIdx >= 0 ? this.hoverIdx : pts.length - 1;
    const hx = X(hi), hy = Y(pts[hi]);
    if (this.hoverIdx >= 0) {
      ctx.setLineDash([2, 3]); ctx.strokeStyle = "rgba(245,158,11,.45)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(Math.round(hx) + 0.5, T); ctx.lineTo(Math.round(hx) + 0.5, T + ph); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(L, Math.round(hy) + 0.5); ctx.lineTo(L + pw, Math.round(hy) + 0.5); ctx.stroke();
      ctx.setLineDash([]);
      if (this.hoverEl) this.hoverEl.textContent = `${set.cfg.label(hi)}  ${pts[hi].toFixed(2)}`;
    }
    ctx.fillStyle = this.hoverIdx >= 0 ? C.amber : col;
    ctx.beginPath(); ctx.arc(hx, hy, 3, 0, Math.PI * 2); ctx.fill();

    // right price tag
    const activePrice = pts[hi];
    const ty = Math.max(T + 8, Math.min(T + ph - 8, hy));
    ctx.fillStyle = this.hoverIdx >= 0 ? C.amber : col;
    ctx.fillRect(L + pw + 2, ty - 8, R - 4, 16);
    ctx.fillStyle = "#000"; ctx.font = "600 10px Geist Mono, monospace";
    ctx.fillText(activePrice.toFixed(2), L + pw + 7, ty + 3.5);

    // bottom X axis labels
    ctx.fillStyle = C.text; ctx.font = "9.5px Geist Mono, monospace";
    [0, Math.floor(pts.length * 0.5), pts.length - 1].forEach((idx, pos) => {
      const lbl = set.cfg.label(idx);
      const tx = pos === 0 ? L : pos === 2 ? L + pw - ctx.measureText(lbl).width : X(idx) - ctx.measureText(lbl).width / 2;
      ctx.fillText(lbl, tx, h - 6);
    });

    // ohlc bar
    if (this.ohlcEl && (!this._o || now - this._o > 800)) {
      this._o = now;
      const b = this.ohlcEl.querySelectorAll("b");
      b[0].textContent = open.toFixed(2);
      b[1].textContent = Math.max.apply(null, pts).toFixed(2);
      b[2].textContent = Math.min.apply(null, pts).toFixed(2);
      b[3].textContent = pts[pts.length - 1].toFixed(2);
      b[3].className = up ? "up" : "down";
    }
  };

  /* ---------------- Architectural Milestone History Chart ---------------- */
  function HistoryChart(canvas, events) {
    this.canvas = canvas;
    this.events = events;
    this.pts = [24, 34, 42, 48, 56, 62, 68, 79, 92, 100];
    this.marks = [
      { idx: 1, ev: events[0] },
      { idx: 4, ev: events[1] },
      { idx: 7, ev: events[2] }
    ];
  }
  HistoryChart.prototype.play = function () { this.draw(); };
  HistoryChart.prototype.draw = function () {
    const f = fit(this.canvas, 2); const ctx = f.ctx, w = f.w, h = f.h;
    ctx.clearRect(0, 0, w, h);
    const L = 24, R = 24, T = 36, B = 22, pw = w - L - R, ph = h - T - B;
    const pts = this.pts;
    const X = i => L + (i / (pts.length - 1)) * pw;
    const Y = v => T + ph - ((v - 15) / 90) * ph;

    ctx.strokeStyle = C.grid; ctx.lineWidth = 1;
    for (let i = 0; i <= 3; i++) {
      const y = Math.round(T + (ph * i) / 3) + 0.5;
      ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(L + pw, y); ctx.stroke();
    }

    const grad = ctx.createLinearGradient(0, T, 0, T + ph);
    grad.addColorStop(0, "rgba(245,158,11,.18)"); grad.addColorStop(1, "rgba(245,158,11,0)");
    ctx.beginPath(); ctx.moveTo(X(0), Y(pts[0]));
    for (let i = 1; i < pts.length; i++) ctx.lineTo(X(i), Y(pts[i]));
    ctx.lineTo(X(pts.length - 1), T + ph); ctx.lineTo(X(0), T + ph); ctx.closePath();
    ctx.fillStyle = grad; ctx.fill();

    ctx.beginPath(); ctx.moveTo(X(0), Y(pts[0]));
    for (let i = 1; i < pts.length; i++) ctx.lineTo(X(i), Y(pts[i]));
    ctx.strokeStyle = C.amber; ctx.lineWidth = 1.8; ctx.stroke();

    ctx.font = "500 11px Geist Mono, monospace";
    this.marks.forEach(m => {
      const x = X(m.idx), y = Y(pts[m.idx]);
      ctx.strokeStyle = "rgba(245,158,11,.35)"; ctx.setLineDash([2, 3]);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, 18); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = "#07080a"; ctx.strokeStyle = C.amber; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const label = `${m.ev.event} · ${m.ev.org}`;
      const tw = ctx.measureText(label).width + 12;
      const lx = Math.min(Math.max(x - 6, L), L + pw - tw);
      ctx.fillStyle = "#161a22"; ctx.fillRect(lx, 6, tw, 18);
      ctx.strokeStyle = "#2c3340"; ctx.lineWidth = 1; ctx.strokeRect(lx + 0.5, 6.5, tw - 1, 17);
      ctx.fillStyle = "#eceae4"; ctx.fillText(label, lx + 6, 18.5);
    });
  };

  function staticCandles(canvas, seed, trend) {
    const f = fit(canvas, 2); const ctx = f.ctx;
    ctx.clearRect(0, 0, f.w, f.h);
    const n = Math.floor(f.w / 9);
    drawCandles(ctx, genCandles(seed, n, trend * 0.08, 1, 50), 0, 8, f.w, f.h - 16, { cw: 9, alpha: 0.9 });
  }

  window.Charts = { rng, fit, genCandles, nextCandle, drawCandles, HeroChart, HistoryChart, staticCandles, REDUCED, C };
})();
