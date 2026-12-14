/* Bespoke Bloomberg Terminal Stage Backdrops for $ANIQ Portfolio
 * 5 unique real-time Canvas 2D environments:
 *   1. bb-gp-chart  -> Screen 2 (#about)  DES <GO>   (Bloomberg GP blue-area + amber step overlay)
 *   2. bb-heatmap   -> Screen 3 (#skills) PORT <GO>  (Bloomberg MMAP institutional sector heatmap)
 *   3. bb-candles   -> Screen 4 (#projects) GIP <GO> (Intraday OHLC candlesticks + dual EMAs + volume)
 *   4. bb-depth     -> Screen 6 (#achievements) ANR <GO> (Order-book cumulative Bid/Ask depth mountain)
 *   5. bb-map-2d    -> Screen 8 (#contact) MSG <GO>  (Full-bleed flat MAP <GO>: AIS tankers, pipelines, flight radar -> KUL)
 */
import { lifecycle, rng } from '../assets/effects/fx.js';
import { LAND, LAKES } from '../assets/effects/dotted-globe/effect.js';

const MAX_DPR = 1.75;
const MONO = '"Geist Mono", ui-monospace, monospace';

function makeCanvas(el) {
  const c = document.createElement('canvas');
  c.className = 'fx-canvas';
  c.setAttribute('aria-hidden', 'true');
  Object.assign(c.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
    display: 'block',
    zIndex: '0',
    pointerEvents: 'none',
    opacity: '0',
    transition: 'opacity 320ms ease',
  });
  el.insertBefore(c, el.firstChild);
  return c;
}

function setupFit(el, c, onFit) {
  let w = 1, h = 1, dpr = 1;
  const fit = () => {
    dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    w = Math.max(1, el.clientWidth || 1);
    h = Math.max(1, el.clientHeight || 1);
    const W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (c.width !== W || c.height !== H) {
      c.width = W;
      c.height = H;
    }
    if (onFit) onFit(w, h, dpr);
  };
  fit();
  return { get w() { return w; }, get h() { return h; }, get dpr() { return dpr; }, fit };
}

function centerScrim(ctx, w, h, strength = 0.65) {
  const rg = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.08, w * 0.5, h * 0.5, Math.max(w, h) * 0.62);
  rg.addColorStop(0, `rgba(7, 8, 10, ${strength})`);
  rg.addColorStop(0.55, `rgba(7, 8, 10, ${(strength * 0.45).toFixed(3)})`);
  rg.addColorStop(1, 'rgba(7, 8, 10, 0.0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, w, h);
}

/* ============================================================================
   1. bb-gp-chart — Bloomberg GP <GO> (Blue area + White primary + Amber step)
   ============================================================================ */
function mountGpChart(el, seed = 202) {
  const c = makeCanvas(el);
  const ctx = c.getContext('2d');
  const dims = setupFit(el, c);
  const r = rng(`gp:${seed}`);

  const N = 150;
  const primary = [];
  const secondary = [];
  let v1 = 1410, v2 = 1368;
  let stepTarget = v2;
  for (let i = 0; i < N; i++) {
    // Bold peak on left flank (i 0..34), trough mid-session, sharp breakout + active tail on right flank (i 112..149)
    let trend = 0;
    if (i < 30) trend = 2.6;
    else if (i < 95) trend = -2.25;
    else trend = 2.05;
    v1 = Math.max(1254, Math.min(1476, v1 + trend + Math.sin(i * 0.24) * 5 + (r() - 0.5) * 14));
    if (i % 12 === 0) stepTarget = v1 - 22 - r() * 34;
    v2 += (stepTarget - v2) * 0.34;
    primary.push(v1);
    secondary.push(v2);
  }

  let shown = false;
  function draw(t) {
    const { w, h, dpr } = dims;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#05070b';
    ctx.fillRect(0, 0, w, h);

    const L = 18, R = 64, T = 28, B = 32;
    const pw = Math.max(10, w - L - R), ph = Math.max(10, h - T - B);
    const minP = 1235, maxP = 1485;
    const X = i => L + (i / (N - 1)) * pw;
    const Y = p => T + ph - ((p - minP) / (maxP - minP)) * ph;

    // Hairline GP grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    ctx.font = `10px ${MONO}`;
    ctx.fillStyle = 'rgba(148, 163, 184, 0.68)';
    const ticks = [1450, 1400, 1350, 1300, 1250];
    for (const tv of ticks) {
      const y = Math.round(Y(tv)) + 0.5;
      ctx.beginPath();
      ctx.moveTo(L, y);
      ctx.lineTo(L + pw, y);
      ctx.stroke();
      ctx.fillText(tv.toFixed(0), L + pw + 8, y + 3.5);
    }
    for (let k = 1; k < 8; k++) {
      const x = Math.round(L + (pw * k) / 8) + 0.5;
      ctx.beginPath();
      ctx.moveTo(x, T);
      ctx.lineTo(x, T + ph);
      ctx.stroke();
    }

    // Gentle live motion on rightmost tail
    const wobble = Math.sin(t * 1.4) * 3.8 + Math.cos(t * 2.3) * 2.0;
    const pts = primary.slice();
    pts[N - 1] += wobble;
    pts[N - 2] += wobble * 0.55;

    // Cobalt-blue gradient area fill (User Image 2 signature)
    const grad = ctx.createLinearGradient(0, T, 0, T + ph);
    grad.addColorStop(0, 'rgba(37, 99, 235, 0.48)');
    grad.addColorStop(0.65, 'rgba(29, 78, 216, 0.20)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0.03)');
    ctx.beginPath();
    ctx.moveTo(X(0), Y(pts[0]));
    for (let i = 1; i < N; i++) ctx.lineTo(X(i), Y(pts[i]));
    ctx.lineTo(X(N - 1), T + ph);
    ctx.lineTo(X(0), T + ph);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Amber stepped comparison series (BEst Est overlay)
    ctx.beginPath();
    ctx.moveTo(X(0), Y(secondary[0]));
    for (let i = 1; i < N; i++) {
      ctx.lineTo(X(i), Y(secondary[i - 1]));
      ctx.lineTo(X(i), Y(secondary[i]));
    }
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.88)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Crisp white primary curve
    ctx.beginPath();
    ctx.moveTo(X(0), Y(pts[0]));
    for (let i = 1; i < N; i++) ctx.lineTo(X(i), Y(pts[i]));
    ctx.strokeStyle = 'rgba(244, 244, 240, 0.94)';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Right price tags
    const yCur = Y(pts[N - 1]);
    const ySec = Y(secondary[N - 1]);
    ctx.fillStyle = 'rgba(244, 244, 240, 0.94)';
    ctx.fillRect(L + pw + 3, yCur - 8, 52, 16);
    ctx.fillStyle = '#05070b';
    ctx.font = `600 9.5px ${MONO}`;
    ctx.fillText(pts[N - 1].toFixed(1), L + pw + 7, yCur + 3);

    ctx.fillStyle = 'rgba(245, 158, 11, 0.94)';
    ctx.fillRect(L + pw + 3, ySec - 8, 52, 16);
    ctx.fillStyle = '#05070b';
    ctx.fillText(secondary[N - 1].toFixed(1), L + pw + 7, ySec + 3);

    // Subtle GP header label top-left
    ctx.fillStyle = 'rgba(245, 158, 11, 0.72)';
    ctx.font = `600 10px ${MONO}`;
    ctx.fillText('GP <GO> · ANIQ HIST VALUATION INDEX vs ESTIMATE', L + 6, T - 10);

    centerScrim(ctx, w, h, 0.24);
    if (!shown) { shown = true; c.style.opacity = '1'; }
  }

  const lc = lifecycle(el, { draw, still: 2, fps: 30 });
  const ro = new ResizeObserver(() => { dims.fit(); lc.redraw(); });
  ro.observe(el);
  return {
    pause: () => lc.pause(),
    resume: () => lc.resume(),
    redraw: () => lc.redraw(),
    destroy() { lc.destroy(); ro.disconnect(); c.remove(); },
    get info() { return { webgl: 0, canvas: '2d', dpr: dims.dpr, size: [c.width, c.height] }; },
  };
}

/* ============================================================================
   2. bb-heatmap — Bloomberg MMAP <GO> Sector Treemap Heatmap
   ============================================================================ */
function mountHeatmap(el, seed = 303) {
  const c = makeCanvas(el);
  const ctx = c.getContext('2d');
  const dims = setupFit(el, c);
  const r = rng(`heatmap:${seed}`);

  const SECTORS = [
    { name: 'AI / ML', items: [['TRCH', 2.6], ['PY', 3.4], ['GMI', 4.3], ['TF', -0.7], ['OAI', 2.1], ['JUP', 1.1]] },
    { name: 'SYSTEMS', items: [['RUST', 4.1], ['TAURI', 2.8], ['KTLN', 1.7], ['JAVA', -0.6], ['CPP', 0.9]] },
    { name: 'FRONTEND', items: [['NEXT', 3.2], ['TS', 3.7], ['RCT', 1.9], ['TWND', 1.4], ['JS', 1.0]] },
    { name: 'BACKEND', items: [['PSQL', 2.4], ['PRSM', 2.0], ['DOCK', 1.5], ['GIT', 0.9], ['PHP', -1.2]] },
    { name: 'FINTECH', items: [['RVFL', 5.4], ['F2GO', 3.8], ['ECOS', 2.9], ['REK', 2.1]] },
    { name: 'DATA & OPS', items: [['PGSQL', 1.8], ['AWS', 2.5], ['VCL', 1.3], ['NODE', 1.6], ['BASH', -0.4]] },
  ];

  // Flatten weighted rects per sector strip
  const tiles = [];
  SECTORS.forEach((sec, si) => {
    sec.items.forEach(([sym, chg], ti) => {
      tiles.push({
        sec: sec.name,
        si,
        ti,
        sym,
        chg,
        phase: r() * Math.PI * 2,
      });
    });
  });

  function drawSectorBox(box, subColsOverride) {
    const secTiles = tiles.filter(x => x.si === box.si);
    const secName = SECTORS[box.si].name;
    const headH = 19;
    ctx.fillStyle = 'rgba(18, 22, 30, 0.92)';
    ctx.fillRect(box.x, box.y, box.w, headH);
    ctx.fillStyle = 'rgba(245, 158, 11, 0.88)';
    ctx.font = `600 9.5px ${MONO}`;
    ctx.fillText(secName, box.x + 7, box.y + 13);

    const innerY = box.y + headH + 1;
    const innerH = Math.max(10, box.h - headH - 1);
    const subCols = subColsOverride || (box.w > 240 ? 2 : 1);
    const subRows = Math.ceil(secTiles.length / subCols);
    const cw = box.w / subCols;
    const ch = innerH / subRows;

    return { secTiles, innerY, subCols, cw, ch };
  }

  let shown = false;
  function draw(t) {
    const { w, h, dpr } = dims;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#06070a';
    ctx.fillRect(0, 0, w, h);

    // Flanks sit cleanly outside centered 860px panel (0..16% left, 84%..100% right) + middle sectors behind
    const pad = 4;
    const lw = Math.round(w * 0.158);
    const rx = Math.round(w * 0.842);
    const rw = w - rx - pad;
    const mw = rx - lw - pad * 2;
    const secBoxes = [
      // Left open flank (two stacked single-column sector strips — 100% readable outside panel)
      { x: pad, y: pad, w: lw - pad, h: h * 0.54 - pad * 1.5, si: 0, cols: 1 },
      { x: pad, y: h * 0.54 + pad * 0.5, w: lw - pad, h: h * 0.46 - pad * 1.5, si: 1, cols: 1 },
      // Middle backdrop bands
      { x: lw + pad, y: pad, w: mw, h: h * 0.50 - pad * 1.5, si: 5, cols: 3 },
      { x: lw + pad, y: h * 0.50 + pad * 0.5, w: mw, h: h * 0.50 - pad * 1.5, si: 3, cols: 3 },
      // Right open flank (two stacked single-column sector strips — 100% readable outside panel)
      { x: rx, y: pad, w: rw, h: h * 0.52 - pad * 1.5, si: 2, cols: 1 },
      { x: rx, y: h * 0.52 + pad * 0.5, w: rw, h: h * 0.48 - pad * 1.5, si: 4, cols: 1 },
    ];

    for (const box of secBoxes) {
      if (box.w < 28 || box.h < 28) continue;
      const { secTiles, innerY, subCols, cw, ch } = drawSectorBox(box, box.cols);
      secTiles.forEach((tile, idx) => {
        const cIdx = idx % subCols;
        const rIdx = Math.floor(idx / subCols);
        const tx = box.x + cIdx * cw + 1;
        const ty = innerY + rIdx * ch + 1;
        const tw = Math.max(4, cw - 2);
        const th = Math.max(4, ch - 2);

        const drift = Math.sin(t * 0.45 + tile.phase) * 0.35;
        const val = tile.chg + drift;
        const up = val >= 0;
        const mag = Math.min(1, Math.abs(val) / 4.2);
        ctx.fillStyle = up
          ? `rgba(18, ${Math.round(72 + mag * 62)}, ${Math.round(42 + mag * 34)}, ${(0.50 + mag * 0.24).toFixed(3)})`
          : `rgba(${Math.round(86 + mag * 58)}, 24, 28, ${(0.48 + mag * 0.22).toFixed(3)})`;
        ctx.fillRect(tx, ty, tw, th);

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 1;
        ctx.strokeRect(tx + 0.5, ty + 0.5, tw - 1, th - 1);

        if (th >= 28) {
          ctx.fillStyle = 'rgba(244, 244, 240, 0.92)';
          ctx.font = `600 11.5px ${MONO}`;
          ctx.fillText(tile.sym, tx + 9, ty + 18);

          ctx.fillStyle = up ? 'rgba(74, 222, 128, 0.96)' : 'rgba(248, 113, 113, 0.96)';
          ctx.font = `500 10.5px ${MONO}`;
          ctx.fillText(`${val >= 0 ? '+' : ''}${val.toFixed(1)}%`, tx + 9, ty + 34);
        }
      });
    }

    centerScrim(ctx, w, h, 0.28);
    if (!shown) { shown = true; c.style.opacity = '1'; }
  }

  const lc = lifecycle(el, { draw, still: 2, fps: 15 });
  const ro = new ResizeObserver(() => { dims.fit(); lc.redraw(); });
  ro.observe(el);
  return {
    pause: () => lc.pause(),
    resume: () => lc.resume(),
    redraw: () => lc.redraw(),
    destroy() { lc.destroy(); ro.disconnect(); c.remove(); },
    get info() { return { webgl: 0, canvas: '2d', dpr: dims.dpr, size: [c.width, c.height] }; },
  };
}

/* ============================================================================
   3. bb-candles — Bloomberg GIP <GO> Intraday Candlesticks + Dual EMAs
   ============================================================================ */
function mountCandles(el, seed = 404) {
  const c = makeCanvas(el);
  const ctx = c.getContext('2d');
  const dims = setupFit(el, c);
  const r = rng(`gip:${seed}`);

  const N = 84;
  const candles = [];
  let px = 109.0;
  for (let i = 0; i < N; i++) {
    // Prominent directional legs on left flank (0..18) and right flank (64..83)
    const bias = i < 18 ? 0.52 : (i > 64 ? 0.62 : 0.08);
    const move = (r() - 0.5 + bias * 0.28) * 3.1;
    const o = px;
    const cl = Math.max(92, o + move);
    const hi = Math.max(o, cl) + r() * 1.7;
    const lo = Math.min(o, cl) - r() * 1.7;
    candles.push({ o, h: hi, l: lo, c: cl, v: 0.3 + r() * 0.7 });
    px = cl;
  }

  // EMAs
  const ema = period => {
    const k = 2 / (period + 1);
    const out = [];
    let e = candles[0].c;
    for (let i = 0; i < N; i++) {
      e = candles[i].c * k + e * (1 - k);
      out.push(e);
    }
    return out;
  };
  const ema20 = ema(14);
  const ema50 = ema(34);

  let shown = false;
  function draw(t) {
    const { w, h, dpr } = dims;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#06080c';
    ctx.fillRect(0, 0, w, h);

    const L = 18, R = 62, T = 26, B = 28;
    const pw = Math.max(10, w - L - R), ph = Math.max(10, h - T - B);

    // live tick on last candle
    const pulse = Math.sin(t * 2.1) * 1.1;
    const list = candles.map((k, idx) => idx === N - 1 ? { ...k, c: k.c + pulse, h: Math.max(k.h, k.c + pulse), l: Math.min(k.l, k.c + pulse) } : k);

    let mn = Infinity, mx = -Infinity;
    list.forEach(k => { if (k.l < mn) mn = k.l; if (k.h > mx) mx = k.h; });
    const pad = (mx - mn) * 0.12 || 1;
    mn -= pad; mx += pad;
    const Y = p => T + ph - ((p - mn) / (mx - mn)) * ph;
    const cw = pw / N;

    // Grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.055)';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.64)';
    ctx.font = `10px ${MONO}`;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const val = mn + ((mx - mn) * i) / 5;
      const y = Math.round(Y(val)) + 0.5;
      ctx.beginPath();
      ctx.moveTo(L, y);
      ctx.lineTo(L + pw, y);
      ctx.stroke();
      ctx.fillText(val.toFixed(2), L + pw + 7, y + 3.5);
    }

    // Bottom volume histogram
    const vh = ph * 0.2;
    const bw = Math.max(2, cw * 0.6);
    list.forEach((k, i) => {
      const cx = L + i * cw + cw * 0.5;
      const barH = k.v * vh;
      ctx.fillStyle = k.c >= k.o ? 'rgba(34, 197, 94, 0.26)' : 'rgba(239, 68, 68, 0.24)';
      ctx.fillRect(cx - bw / 2, T + ph - barH, bw, barH);
    });

    // Candles
    list.forEach((k, i) => {
      const cx = L + i * cw + cw * 0.5;
      const up = k.c >= k.o;
      ctx.strokeStyle = ctx.fillStyle = up ? 'rgba(34, 197, 94, 0.78)' : 'rgba(239, 68, 68, 0.76)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(Math.round(cx) + 0.5, Y(k.h));
      ctx.lineTo(Math.round(cx) + 0.5, Y(k.l));
      ctx.stroke();
      const top = Y(Math.max(k.o, k.c));
      const bot = Y(Math.min(k.o, k.c));
      ctx.fillRect(cx - bw / 2, top, bw, Math.max(1.5, bot - top));
    });

    // EMA curves
    const strokeEma = (arr, col, width) => {
      ctx.beginPath();
      arr.forEach((v, i) => {
        const cx = L + i * cw + cw * 0.5;
        if (i === 0) ctx.moveTo(cx, Y(v)); else ctx.lineTo(cx, Y(v));
      });
      ctx.strokeStyle = col;
      ctx.lineWidth = width;
      ctx.stroke();
    };
    strokeEma(ema20, 'rgba(245, 158, 11, 0.90)', 1.7);
    strokeEma(ema50, 'rgba(56, 189, 248, 0.80)', 1.5);

    // Live right-axis price pill
    const last = list[N - 1];
    const yLast = Y(last.c);
    ctx.fillStyle = last.c >= last.o ? '#22c55e' : '#ef4444';
    ctx.fillRect(L + pw + 2, yLast - 8, 54, 16);
    ctx.fillStyle = '#05070b';
    ctx.font = `600 9.5px ${MONO}`;
    ctx.fillText(last.c.toFixed(2), L + pw + 6, yLast + 3.5);

    ctx.fillStyle = 'rgba(245, 158, 11, 0.72)';
    ctx.font = `600 10px ${MONO}`;
    ctx.fillText('GIP <GO> · INTRADAY OHLC · EMA(14) · EMA(34)', L + 6, T - 9);

    centerScrim(ctx, w, h, 0.24);
    if (!shown) { shown = true; c.style.opacity = '1'; }
  }

  const lc = lifecycle(el, { draw, still: 2, fps: 24 });
  const ro = new ResizeObserver(() => { dims.fit(); lc.redraw(); });
  ro.observe(el);
  return {
    pause: () => lc.pause(),
    resume: () => lc.resume(),
    redraw: () => lc.redraw(),
    destroy() { lc.destroy(); ro.disconnect(); c.remove(); },
    get info() { return { webgl: 0, canvas: '2d', dpr: dims.dpr, size: [c.width, c.height] }; },
  };
}

/* ============================================================================
   4. bb-depth — Bloomberg BBO <GO> Order-Book Depth Mountain
   ============================================================================ */
function mountDepth(el, seed = 606) {
  const c = makeCanvas(el);
  const ctx = c.getContext('2d');
  const dims = setupFit(el, c);
  const r = rng(`depth:${seed}`);

  const STEPS = 28;
  const bidVol = [0];
  const askVol = [0];
  for (let i = 1; i <= STEPS; i++) {
    bidVol.push(bidVol[i - 1] + 2 + r() * 7 + (i % 6 === 0 ? 12 : 0));
    askVol.push(askVol[i - 1] + 2 + r() * 7 + (i % 7 === 0 ? 11 : 0));
  }

  let shown = false;
  function draw(t) {
    const { w, h, dpr } = dims;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#06070a';
    ctx.fillRect(0, 0, w, h);

    const L = 24, R = 24, T = 30, B = 34;
    const pw = Math.max(20, w - L - R), ph = Math.max(20, h - T - B);
    const midX = L + pw * 0.5;
    const maxV = Math.max(bidVol[STEPS], askVol[STEPS]) * 1.08;

    // Grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = Math.round(T + (ph * i) / 4) + 0.5;
      ctx.beginPath();
      ctx.moveTo(L, y);
      ctx.lineTo(L + pw, y);
      ctx.stroke();
    }

    const Y = v => T + ph - (v / maxV) * ph;
    const breath = i => 1 + 0.04 * Math.sin(t * 1.4 + i * 0.45);

    // Bid side (left half, emerald)
    ctx.beginPath();
    ctx.moveTo(midX, T + ph);
    const halfW = pw * 0.48;
    for (let i = 0; i <= STEPS; i++) {
      const x = midX - (i / STEPS) * halfW;
      const y = Y(bidVol[i] * breath(i));
      if (i > 0) ctx.lineTo(x, prevY);
      ctx.lineTo(x, y);
      var prevY = y;
    }
    ctx.lineTo(midX - halfW, T + ph);
    ctx.closePath();
    const gBid = ctx.createLinearGradient(0, T, 0, T + ph);
    gBid.addColorStop(0, 'rgba(34, 197, 94, 0.34)');
    gBid.addColorStop(1, 'rgba(34, 197, 94, 0.03)');
    ctx.fillStyle = gBid;
    ctx.fill();

    ctx.beginPath();
    for (let i = 0; i <= STEPS; i++) {
      const x = midX - (i / STEPS) * halfW;
      const y = Y(bidVol[i] * breath(i));
      if (i === 0) ctx.moveTo(x, y);
      else { ctx.lineTo(x, prevBidY); ctx.lineTo(x, y); }
      var prevBidY = y;
    }
    ctx.strokeStyle = 'rgba(34, 197, 94, 0.78)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Ask side (right half, crimson)
    ctx.beginPath();
    ctx.moveTo(midX, T + ph);
    for (let i = 0; i <= STEPS; i++) {
      const x = midX + (i / STEPS) * halfW;
      const y = Y(askVol[i] * breath(i + 12));
      if (i > 0) ctx.lineTo(x, prevAskFillY);
      ctx.lineTo(x, y);
      var prevAskFillY = y;
    }
    ctx.lineTo(midX + halfW, T + ph);
    ctx.closePath();
    const gAsk = ctx.createLinearGradient(0, T, 0, T + ph);
    gAsk.addColorStop(0, 'rgba(239, 68, 68, 0.30)');
    gAsk.addColorStop(1, 'rgba(239, 68, 68, 0.03)');
    ctx.fillStyle = gAsk;
    ctx.fill();

    ctx.beginPath();
    for (let i = 0; i <= STEPS; i++) {
      const x = midX + (i / STEPS) * halfW;
      const y = Y(askVol[i] * breath(i + 12));
      if (i === 0) ctx.moveTo(x, y);
      else { ctx.lineTo(x, prevAskY); ctx.lineTo(x, y); }
      var prevAskY = y;
    }
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.74)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Center mid-spread line
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
    ctx.beginPath();
    ctx.moveTo(Math.round(midX) + 0.5, T);
    ctx.lineTo(Math.round(midX) + 0.5, T + ph);
    ctx.stroke();
    ctx.setLineDash([]);

    // Bottom price ticks
    ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
    ctx.font = `10px ${MONO}`;
    const pLabels = ['124.50', '127.75', '131.00 MID', '134.25', '137.50'];
    pLabels.forEach((lbl, idx) => {
      const x = L + (pw * idx) / 4;
      ctx.fillStyle = idx === 2 ? 'rgba(245, 158, 11, 0.8)' : 'rgba(148, 163, 184, 0.5)';
      ctx.fillText(lbl, x - 20, h - 12);
    });

    ctx.fillStyle = 'rgba(245, 158, 11, 0.55)';
    ctx.fillText('BBO <GO> · CUMULATIVE BOOK DEPTH', L + 4, T - 10);

    centerScrim(ctx, w, h, 0.58);
    if (!shown) { shown = true; c.style.opacity = '1'; }
  }

  const lc = lifecycle(el, { draw, still: 2, fps: 24 });
  const ro = new ResizeObserver(() => { dims.fit(); lc.redraw(); });
  ro.observe(el);
  return {
    pause: () => lc.pause(),
    resume: () => lc.resume(),
    redraw: () => lc.redraw(),
    destroy() { lc.destroy(); ro.disconnect(); c.remove(); },
    get info() { return { webgl: 0, canvas: '2d', dpr: dims.dpr, size: [c.width, c.height] }; },
  };
}

/* ============================================================================
   5. bb-map-2d — Bloomberg Flat MAP <GO> Global Tankers + Pipelines + Flights -> KUL
   ============================================================================ */
function mountMap2d(el, seed = 808) {
  const c = makeCanvas(el);
  const ctx = c.getContext('2d');
  const dims = setupFit(el, c);
  const r = rng(`map2d:${seed}`);

  // Crude Oil Pipeline / Data Corridor Polylines (inspired by User Image 1)
  const PIPELINES = [
    // North America grid
    [[-122, 47], [-114, 51], [-103, 49], [-96, 41], [-95, 30], [-87, 42], [-80, 40], [-74, 41]],
    [[-105, 39], [-97, 35], [-95, 30], [-90, 30], [-84, 34], [-77, 39]],
    // Europe -> Eastern Europe -> Central Asia -> East Asia
    [[4, 52], [9, 50], [14, 52], [21, 52], [30, 50], [37, 55], [49, 55], [58, 56], [68, 51], [77, 44], [88, 43], [104, 36], [116, 40], [121, 31]],
    // Middle East / Mediterranean pipelines
    [[48, 30], [44, 34], [38, 36], [35, 37], [29, 41], [23, 38], [13, 42], [9, 45], [5, 44]],
    [[51, 26], [47, 25], [39, 22]],
    // India + Southeast Asia links
    [[73, 19], [77, 28], [88, 22], [100, 14], [101.7, 3.1], [103.8, 1.35], [107, -6]],
  ];

  // Coastal & Open-Sea Oil Tanker Corridors (2D lon/lat polylines matching Image 1 & 3)
  const SEA_ROUTES = [
    [[51, 26], [56.5, 26.3], [63, 21], [73, 14], [80, 6], [95, 5], [101, 2.8], [104.2, 1.2], [110, 8], [114.5, 21.5], [122.5, 31], [132, 32], [140, 35]],
    [[56.5, 26.3], [52, 14], [43.5, 12.5], [38, 21], [32.5, 30], [23, 35], [11, 37.5], [-5.5, 36], [-10, 43], [-3, 49.5], [4, 52]],
    [[104, 1.2], [82, -5], [56, -22], [20, -35.5], [10, -22], [0, -5], [-16, 12], [-12, 32], [-5.5, 36]],
    [[-95, 28], [-84, 24.5], [-79, 26], [-72, 38], [-55, 44], [-30, 49], [-8, 50], [4, 52]],
    [[-80, 9], [-65, 15], [-50, 5], [-34, -7], [-43, -24], [-56, -35]],
    [[140, 35], [170, 41], [-160, 42], [-125, 36], [-115, 24], [-100, 14], [-80, 9]],
  ];

  // ~240 AIS tanker ships swarming major corridors & choke points
  const vessels = [];
  for (let i = 0; i < 240; i++) {
    const route = SEA_ROUTES[i < 85 ? 0 : i < 150 ? 1 : 2 + ((i - 150) % 4)];
    const seg = Math.floor(r() * (route.length - 1));
    vessels.push({
      route,
      t0: (seg + r()) / (route.length - 1),
      speed: (0.004 + r() * 0.006) * (r() < 0.5 ? 1 : -1),
      jx: (r() - 0.5) * 3.8,
      jy: (r() - 0.5) * 2.8,
      sz: 1.0 + r() * 0.75,
    });
  }

  // Inbound ADS-B Flightradar tracks converging on Kuala Lumpur (KUL)
  const KUL = [101.7, 3.1];
  const ORIGINS = [
    { code: 'LHR', ll: [-0.1, 51.5] },
    { code: 'FRA', ll: [8.7, 50.1] },
    { code: 'DXB', ll: [55.3, 25.2] },
    { code: 'TYO', ll: [139.7, 35.7] },
    { code: 'SYD', ll: [151.2, -33.9] },
    { code: 'NYC', ll: [-74.0, 40.7] },
    { code: 'SFO', ll: [-122.4, 37.8] },
    { code: 'HKG', ll: [114.2, 22.3] },
    { code: 'BOM', ll: [72.9, 19.1] },
    { code: 'SIN', ll: [103.8, 1.35] },
  ];
  const flights = ORIGINS.map((o, idx) => ({
    ...o,
    phase: idx / ORIGINS.length,
    speed: 0.075 + (idx % 3) * 0.015,
  }));

  // Cached static map layer (ocean + graticule + continents + pipelines) rebuilt on resize
  const mapLayer = document.createElement('canvas');
  const mx = mapLayer.getContext('2d');

  const proj = (lon, lat, w, h) => {
    const x = ((lon + 180) / 360) * w;
    // Slight Mercator/Miller clamp from -62..78 deg so inhabited world fills nicely
    const clLat = Math.max(-62, Math.min(78, lat));
    const y = ((78 - clLat) / 140) * h;
    return [x, y];
  };

  function paintBase(w, h, dpr) {
    mapLayer.width = Math.max(1, Math.round(w * dpr));
    mapLayer.height = Math.max(1, Math.round(h * dpr));
    mx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Deep maritime ocean navy (User Images 1 & 3)
    const og = mx.createLinearGradient(0, 0, 0, h);
    og.addColorStop(0, '#040a16');
    og.addColorStop(0.5, '#051022');
    og.addColorStop(1, '#040914');
    mx.fillStyle = og;
    mx.fillRect(0, 0, w, h);

    // Subtle 20-deg lat/lon graticule
    mx.strokeStyle = 'rgba(56, 189, 248, 0.055)';
    mx.lineWidth = 1;
    for (let lon = -160; lon <= 160; lon += 20) {
      const [x] = proj(lon, 0, w, h);
      mx.beginPath();
      mx.moveTo(Math.round(x) + 0.5, 0);
      mx.lineTo(Math.round(x) + 0.5, h);
      mx.stroke();
    }
    for (let lat = -40; lat <= 60; lat += 20) {
      const [, y] = proj(0, lat, w, h);
      mx.beginPath();
      mx.moveTo(0, Math.round(y) + 0.5);
      mx.lineTo(w, Math.round(y) + 0.5);
      mx.stroke();
    }

    // Matte obsidian continents with crisp cyan shorelines
    const drawPoly = (poly, off, fill) => {
      mx.beginPath();
      const [x0, y0] = proj(poly[0] + off, poly[1], w, h);
      mx.moveTo(x0, y0);
      for (let i = 2; i < poly.length; i += 2) {
        const [px, py] = proj(poly[i] + off, poly[i + 1], w, h);
        mx.lineTo(px, py);
      }
      mx.closePath();
      if (fill) {
        mx.fill();
        mx.stroke();
      } else {
        mx.fill();
      }
    };
    mx.fillStyle = '#070a0f';
    mx.strokeStyle = 'rgba(34, 211, 238, 0.24)';
    mx.lineWidth = 0.85;
    for (const poly of LAND) drawPoly(poly, 0, true);
    mx.fillStyle = '#051022';
    for (const poly of LAKES) drawPoly(poly, 0, false);

    // Glowing sky-blue crude oil / backbone pipeline lines (User Image 1)
    mx.strokeStyle = 'rgba(96, 165, 250, 0.42)';
    mx.lineWidth = 1.15;
    for (const line of PIPELINES) {
      mx.beginPath();
      line.forEach(([lo, la], idx) => {
        const [x, y] = proj(lo, la, w, h);
        if (idx === 0) mx.moveTo(x, y); else mx.lineTo(x, y);
      });
      mx.stroke();
    }

    // Subtle cyan sea lane underlays
    mx.strokeStyle = 'rgba(34, 211, 238, 0.12)';
    mx.lineWidth = 1;
    for (const route of SEA_ROUTES) {
      mx.beginPath();
      for (let i = 0; i < route.length; i++) {
        const [lo, la] = route[i];
        const [x, y] = proj(lo, la, w, h);
        if (i === 0 || Math.abs(lo - route[i - 1][0]) > 180) mx.moveTo(x, y);
        else mx.lineTo(x, y);
      }
      mx.stroke();
    }
  }

  dims.fit();
  paintBase(dims.w, dims.h, dims.dpr);

  function sampleRoute2D(route, frac) {
    const f = ((frac % 1) + 1) % 1;
    const total = route.length - 1;
    const s = f * total;
    const idx = Math.min(total - 1, Math.floor(s));
    const t = s - idx;
    const a = route[idx], b = route[idx + 1];
    // Handle antimeridian cleanly
    if (Math.abs(b[0] - a[0]) > 180) return [a[0], a[1]];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  }

  let shown = false;
  function draw(t) {
    const { w, h, dpr } = dims;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(mapLayer, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Live cyan AIS oil tanker blips along maritime routes
    for (const v of vessels) {
      const f = v.t0 + t * v.speed;
      const [lo, la] = sampleRoute2D(v.route, f);
      const [x, y] = proj(lo + v.jx, la + v.jy, w, h);
      ctx.fillStyle = 'rgba(34, 211, 238, 0.78)';
      ctx.beginPath();
      ctx.arc(x, y, v.sz, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Live amber ADS-B Flightradar arcs & planes converging on KUL
    const [kx, ky] = proj(KUL[0], KUL[1], w, h);
    for (const fl of flights) {
      // Skip wrapped Pacific leg lines across center
      if (Math.abs(fl.ll[0] - KUL[0]) > 180) continue;
      const [ox, oy] = proj(fl.ll[0], fl.ll[1], w, h);
      const mxPt = (ox + kx) * 0.5;
      const myPt = (oy + ky) * 0.5 - Math.hypot(kx - ox, ky - oy) * 0.16;

      ctx.strokeStyle = 'rgba(245, 158, 11, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.quadraticCurveTo(mxPt, myPt, kx, ky);
      ctx.stroke();

      // Origin node tag
      ctx.fillStyle = 'rgba(245, 158, 11, 0.65)';
      ctx.beginPath();
      ctx.arc(ox, oy, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = `600 8.5px ${MONO}`;
      ctx.fillStyle = 'rgba(203, 213, 225, 0.55)';
      ctx.fillText(fl.code, ox + 5, oy + 3);

      // Moving plane along Bezier
      const u = (fl.phase + t * fl.speed) % 1;
      const mu = 1 - u;
      const px = mu * mu * ox + 2 * mu * u * mxPt + u * u * kx;
      const py = mu * mu * oy + 2 * mu * u * myPt + u * u * ky;
      const tx = 2 * mu * (mxPt - ox) + 2 * u * (kx - mxPt);
      const ty = 2 * mu * (myPt - oy) + 2 * u * (ky - myPt);
      const ang = Math.atan2(ty, tx);

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ang);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(5, 0);
      ctx.lineTo(-2.5, -3);
      ctx.lineTo(-1, 0);
      ctx.lineTo(-2.5, 3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // KUL pulsing radar target
    const ringR = 6 + ((t * 14) % 18);
    const ringA = Math.max(0, 1 - (ringR - 6) / 18) * 0.6;
    ctx.strokeStyle = `rgba(245, 158, 11, ${ringA.toFixed(3)})`;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(kx, ky, ringR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(kx, ky, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = `600 9.5px ${MONO}`;
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('KUL · 3.14°N 101.69°E', kx + 8, ky + 3);

    // Legend + MAP header
    ctx.fillStyle = 'rgba(245, 158, 11, 0.72)';
    ctx.font = `600 10px ${MONO}`;
    ctx.fillText('MAP <GO> · GLOBAL AIS TANKERS / CRUDE PIPELINES / ADS-B -> KUL', 18, 22);

    centerScrim(ctx, w, h, 0.45);
    if (!shown) { shown = true; c.style.opacity = '1'; }
  }

  const lc = lifecycle(el, { draw, still: 2, fps: 30 });
  const ro = new ResizeObserver(() => {
    dims.fit();
    paintBase(dims.w, dims.h, dims.dpr);
    lc.redraw();
  });
  ro.observe(el);
  return {
    pause: () => lc.pause(),
    resume: () => lc.resume(),
    redraw: () => lc.redraw(),
    destroy() { lc.destroy(); ro.disconnect(); c.remove(); },
    get info() { return { webgl: 0, canvas: '2d', dpr: dims.dpr, size: [c.width, c.height] }; },
  };
}

export function mountBloombergFx(el, id, { seed } = {}) {
  if (id === 'bb-gp-chart') return mountGpChart(el, seed);
  if (id === 'bb-heatmap') return mountHeatmap(el, seed);
  if (id === 'bb-candles') return mountCandles(el, seed);
  if (id === 'bb-depth') return mountDepth(el, seed);
  if (id === 'bb-map-2d') return mountMap2d(el, seed);
  throw new Error(`Unknown bloomberg-fx id: ${id}`);
}
