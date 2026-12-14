/* CALL IT: guess whether the next candle closes higher or lower. */
(function () {
  const { fit, drawCandles, genCandles, rng, C } = window.Charts;
  const KEY = "aniq.game.v1";
  const fmt = n => "$" + Math.round(n).toLocaleString("en-US");

  const Game = {
    onEvent: () => {},
    init() {
      this.canvas = document.getElementById("game-chart");
      this.el = {
        bal: document.getElementById("g-bal"), streak: document.getElementById("g-streak"),
        mult: document.getElementById("g-mult"), best: document.getElementById("g-best"),
        msg: document.getElementById("game-msg"), flash: document.getElementById("game-flash"),
        up: document.getElementById("g-up"), down: document.getElementById("g-down")
      };
      let s = {}; try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
      this.balance = s.balance || 10000; this.best = s.best || 0; this.streak = 0;
      this.r = rng((Date.now() % 100000) + 1);
      this.cs = genCandles(Math.floor(this.r() * 1e6), 34, 0.0, 1.1, 100);
      this.busy = false; this.pending = null;
      this.el.up.addEventListener("click", () => this.call(1));
      this.el.down.addEventListener("click", () => this.call(-1));
      document.getElementById("g-reset").addEventListener("click", () => {
        this.balance = 10000; this.streak = 0; this.save(); this.render();
        this.msg("Balance reset to <b class='w'>$10,000</b>. Fresh start.");
      });
      window.addEventListener("resize", () => { if (this.open) this.draw(); });
      this.render();
    },
    mult() { return Math.min(3.5, 1 + this.streak * 0.25); },
    save() { try { localStorage.setItem(KEY, JSON.stringify({ balance: this.balance, best: this.best })); } catch (e) {} },
    msg(h) { this.el.msg.innerHTML = h; },
    show() { this.open = true; requestAnimationFrame(() => this.draw()); },
    hide() { this.open = false; },
    render() {
      this.el.bal.textContent = fmt(this.balance);
      this.el.streak.textContent = this.streak;
      this.el.mult.textContent = this.mult().toFixed(2).replace(/0$/, "") + "×";
      this.el.best.textContent = this.best;
    },
    call(dir) {
      if (this.busy) return;
      this.busy = true; this.el.up.disabled = this.el.down.disabled = true;
      this.onEvent("click");
      const last = this.cs[this.cs.length - 1];
      const o = last.c;
      let move = (this.r() - 0.5) * o * 0.035;
      if (Math.abs(move) < o * 0.002) move = (move < 0 ? -1 : 1) * o * 0.003;
      const target = o + move;
      const k = { o, h: o, l: o, c: o, v: 1 };
      this.pending = k; this.cs.push(k);
      const t0 = performance.now(), dur = window.Charts.REDUCED ? 10 : 900;
      const wob = this.r() * 6;
      const step = now => {
        const p = Math.min(1, (now - t0) / dur);
        const e = 1 - Math.pow(1 - p, 3);
        const wobble = (1 - p) * Math.sin(p * 14 + wob) * o * 0.006;
        k.c = o + move * e + wobble; k.h = Math.max(k.h, k.c); k.l = Math.min(k.l, k.c);
        this.draw();
        if (p < 1) requestAnimationFrame(step);
        else { k.c = target; k.h = Math.max(k.h, target + Math.abs(move) * this.r() * 0.3); k.l = Math.min(k.l, target - Math.abs(move) * this.r() * 0.3); this.settle(dir, move > 0 ? 1 : -1); }
      };
      requestAnimationFrame(step);
    },
    settle(dir, actual) {
      this.pending = null;
      if (this.cs.length > 40) this.cs.shift();
      const stake = Math.max(100, Math.round(this.balance * 0.1));
      const win = dir === actual;
      this.el.flash.className = "game-flash"; void this.el.flash.offsetWidth;
      this.el.flash.className = "game-flash " + (win ? "win" : "lose");
      if (win) {
        const m = this.mult(); const pay = Math.round(stake * m);
        this.balance += pay; this.streak++;
        if (this.streak > this.best) this.best = this.streak;
        this.msg(`<b class="w">Called it.</b> +${fmt(pay)} at ${m.toFixed(2).replace(/0$/, "")}×. Streak ${this.streak}.`);
        this.onEvent("win", this.streak);
        if (this.streak === 10) {
          this.balance += 100000;
          this.msg(`<b class="w">JACKPOT.</b> Ten in a row. +$100,000 bonus. Ten more?`);
          this.onEvent("jackpot");
        }
      } else {
        this.balance -= stake;
        const lost = this.streak; this.streak = 0;
        this.msg(`<b class="l">Wrong call.</b> −${fmt(stake)}.${lost >= 3 ? " Streak of " + lost + " gone." : ""} The market doesn't care.`);
        this.onEvent("lose");
        if (this.balance < 500) {
          this.balance = 10000;
          this.msg(`<b class="l">MARGIN CALL.</b> Balance topped back up to $10,000.`);
          this.onEvent("margin");
        }
      }
      this.save(); this.render();
      setTimeout(() => { this.busy = false; this.el.up.disabled = this.el.down.disabled = false; }, 250);
    },
    draw() {
      if (!this.canvas) return;
      const f = fit(this.canvas, 2); const ctx = f.ctx, w = f.w, h = f.h;
      ctx.clearRect(0, 0, w, h);
      const R = 64, slots = this.cs.length + (this.pending ? 0 : 1);
      const cw = (w - R - 10) / Math.max(slots, 35);
      let mn = Infinity, mx = -Infinity;
      this.cs.forEach(k => { mn = Math.min(mn, k.l); mx = Math.max(mx, k.h); });
      const rawMn = mn, rawMx = mx, span = mx - mn; mn -= span * 0.1; mx += span * 0.1;
      // grid
      ctx.strokeStyle = C.grid; ctx.fillStyle = C.text; ctx.font = "10px Geist Mono, monospace";
      for (let i = 0; i <= 5; i++) {
        const y = Math.round(14 + (h - 28) * i / 5) + 0.5;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w - R, y); ctx.stroke();
        ctx.fillText((mx - (mx - mn) * i / 5).toFixed(2), w - R + 8, y + 3);
      }
      const x0 = w - R - 10 - slots * cw;
      const res = drawCandles(ctx, this.cs, x0, 14, this.cs.length * cw, h - 28, { cw, min: rawMn, max: rawMx, alpha: 1 });
      // ghost slot
      if (!this.pending) {
        const gx = x0 + this.cs.length * cw;
        ctx.strokeStyle = "rgba(255,160,40,.55)"; ctx.setLineDash([3, 3]);
        ctx.strokeRect(gx + cw * 0.15, 20, cw * 0.7, h - 40); ctx.setLineDash([]);
        ctx.fillStyle = C.amber; ctx.font = "700 14px Geist Mono, monospace"; ctx.textAlign = "center";
        ctx.fillText("?", gx + cw / 2, h / 2 + 5); ctx.textAlign = "start";
      }
      // last price tag
      const last = this.cs[this.cs.length - 1]; const y = res.Y(last.c);
      ctx.setLineDash([2, 4]); ctx.strokeStyle = "rgba(255,255,255,.25)";
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w - R, y); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = last.c >= last.o ? C.green : C.red; ctx.fillRect(w - R + 2, y - 8, R - 4, 16);
      ctx.fillStyle = "#000"; ctx.font = "600 10px Geist Mono, monospace"; ctx.fillText(last.c.toFixed(2), w - R + 7, y + 3.5);
    }
  };
  window.Game = Game;
})();
