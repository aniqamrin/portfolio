/* $ANIQ Terminal: navigation, interactive blotters, progression, HUD, modals, sound, Call It, F3 console. */
(function () {
  const D = window.DATA, CH = window.Charts;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const N = D.sections.length;
  const LS = { prog: "aniq.progress.v1", boot: "aniq.booted.v1", sound: "aniq.sound.v1" };
  const INC = [0, 2.85, 3.40, 4.95, 3.10, 3.75, 2.60, 4.20, 6.15];
  const BASE = 100;

  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  const state = {
    i: -1,
    posIdx: 0,
    visited: new Set(store.get(LS.prog, [])),
    sound: store.get(LS.sound, false),
    modal: null
  };
  const price = () => BASE + D.sections.reduce((s, _, k) => s + (state.visited.has(k) ? INC[k] : 0), 0);

  /* ---------------- ICONS ---------------- */
  const ICON = {
    quote: '<path d="M1 12l4-4 3 3 6-6M10 5h4v4"/>',
    doc: '<path d="M3 1h7l3 3v11H3zM5.5 7h5M5.5 10h5M5.5 13h3"/>',
    pie: '<circle cx="8" cy="8" r="6.5"/><path d="M8 8V1.5M8 8l5.6 3.2"/>',
    candles: '<path d="M4.5 1.5v13M11.5 1.5v13"/><rect x="3" y="4.5" width="3" height="6"/><rect x="10" y="3" width="3" height="5"/>',
    line: '<path d="M1 14.5h14M1.5 11l3.5-4 3 2.5 4-6 2.5 2"/>',
    star: '<path d="M8 1.5l1.9 4.1 4.4.5-3.3 3 .9 4.4L8 11.3l-3.9 2.2.9-4.4-3.3-3 4.4-.5z"/>',
    book: '<path d="M1.5 4h6M1.5 8h4M1.5 12h5.5M8.5 4h6M10.5 8h4M9.5 12h5"/>',
    ticket: '<path d="M1.5 4.5h13v2.2a1.4 1.4 0 000 2.6v2.2h-13V9.3a1.4 1.4 0 000-2.6zM10.5 4.5v7"/>',
    bell: '<path d="M4 11V7a4 4 0 018 0v4l1.5 1.5h-11zM6.5 14.5h3"/>'
  };
  const svg = k => `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ICON[k]}</svg>`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------------- SOUND ---------------- */
  let actx = null;
  function sfx(type) {
    if (!state.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === "suspended") actx.resume();
      const t = actx.currentTime;
      const tone = (f, start, dur, wave, vol, f2) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = wave || "sine"; o.frequency.setValueAtTime(f, t + start);
        if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + start + dur);
        g.gain.setValueAtTime(0.0001, t + start);
        g.gain.exponentialRampToValueAtTime(vol || 0.045, t + start + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + start + dur);
        o.connect(g).connect(actx.destination); o.start(t + start); o.stop(t + start + dur + 0.02);
      };
      if (type === "click") tone(1900, 0, 0.025, "square", 0.015);
      else if (type === "nav") tone(1200, 0, 0.035, "square", 0.014);
      else if (type === "fill") { tone(880, 0, 0.08, "sine", 0.045); tone(1320, 0.06, 0.14, "sine", 0.045); }
      else if (type === "win") { tone(660, 0, 0.08, "triangle", 0.045); tone(990, 0.06, 0.14, "triangle", 0.045); }
      else if (type === "lose") tone(260, 0, 0.22, "sawtooth", 0.025, 120);
      else if (type === "jackpot") [523, 659, 784, 1046, 1318].forEach((f, k) => tone(f, k * 0.07, 0.22, "triangle", 0.045));
      else if (type === "ath") [784, 988, 1175, 1568].forEach((f, k) => tone(f, k * 0.08, 0.26, "sine", 0.045));
      else if (type === "bell") { tone(1046, 0, 1.1, "sine", 0.05); tone(1568, 0, 0.8, "sine", 0.025); }
    } catch (e) {}
  }
  function setSound(on) {
    state.sound = on; store.set(LS.sound, on);
    $("#btn-sound").setAttribute("aria-pressed", String(on));
    if (on) sfx("fill");
  }

  /* ---------------- TOASTS ---------------- */
  function toast(kind, label, body, meta) {
    const box = $("#toasts");
    const el = document.createElement("div");
    el.className = "toast " + (kind || "");
    el.innerHTML = `<div class="t-k"><span>${esc(label)}</span><em>${esc(meta || clockStr(true))}</em></div><div class="t-b">${body}</div>`;
    box.appendChild(el);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 300); }, 3400);
  }

  /* ---------------- CLOCK ---------------- */
  function clockStr(short) {
    try {
      const s = new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kuala_Lumpur", hour12: false });
      return short ? s.slice(0, 5) : s + " MYT";
    } catch (e) { return new Date().toTimeString().slice(0, 8); }
  }

  /* ---------------- PRICE / PROGRESS ---------------- */
  function renderPrice(flash) {
    const p = price(), chg = ((p - BASE) / BASE) * 100;
    $("#tq-px").textContent = p.toFixed(2);
    const c = $("#tq-chg"); c.textContent = (chg >= 0 ? "+" : "") + chg.toFixed(2) + "%"; c.className = "tq-chg " + (chg >= 0 ? "up" : "down");
    if (flash) { const px = $("#tq-px"); px.classList.add("flash-up"); setTimeout(() => px.classList.remove("flash-up"), 700); }
    const n = state.visited.size, segs = $$("#xp-bar i"), fill = Math.round((n / N) * segs.length);
    segs.forEach((s, k) => s.classList.toggle("on", k < fill));
    $("#xp-bar").classList.toggle("ath", n === N);
    $("#xp-lvl").textContent = n;
    $("#xp-val").textContent = n + "/" + N;
    if (heroChart) heroChart.setTarget(p);
  }

  /* ---------------- BUILD: CHROME ---------------- */
  function buildChrome() {
    $("#hotbar").innerHTML = D.sections.map((s, k) =>
      `<button class="slot" type="button" data-go="${k + 1}" aria-label="${k + 1}. ${esc(s.title)}">
        <span class="s-num">${k + 1}</span><span class="s-dot"></span>${svg(s.icon)}<span class="s-code">${s.code}</span>
      </button>`).join("");
    const items = D.news.map(n => {
      const m = n.match(/^([A-Z0-9 ]+):\s*(.*)$/);
      return m ? `<span><b>${esc(m[1])}</b>${esc(m[2])}</span>` : `<span>${esc(n)}</span>`;
    }).join("");
    $("#ticker-move").innerHTML = items + items;
    $("#xp-bar").innerHTML = "<i></i>".repeat(18);
  }

  /* ---------------- BUILD: HOLDINGS ---------------- */
  function buildHoldings() {
    const total = D.skills.reduce((s, k) => s + k.w, 0);
    const byCls = {}; D.skills.forEach(s => byCls[s.cls] = (byCls[s.cls] || 0) + s.w);
    const R = 46, CIRC = 2 * Math.PI * R; let off = 0, segs = "";
    Object.keys(D.classes).forEach(c => {
      const frac = (byCls[c] || 0) / total, len = frac * CIRC;
      segs += `<circle class="seg" data-cls="${c}" cx="60" cy="60" r="${R}" fill="none" stroke="${D.classes[c].color}" stroke-width="11" stroke-dasharray="${(len - 1.5).toFixed(2)} ${(CIRC - len + 1.5).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 60 60)"/>`;
      off += len;
    });
    const donut = $("#donut");
    donut.innerHTML = segs + `<text x="60" y="56" text-anchor="middle" fill="#8b929e" font-size="7.5" font-family="Geist Mono, monospace">TOOLS</text><text x="60" y="72" text-anchor="middle" fill="#eceae4" font-size="16" font-weight="600" font-family="Geist Mono, monospace">${D.skills.length}</text>`;
    $("#alloc-legend").innerHTML = Object.keys(D.classes).map(c =>
      `<li data-cls="${c}"><i style="background:${D.classes[c].color}"></i><span>${esc(D.classes[c].label)}</span><b>${Math.round((byCls[c] || 0) / total * 100)}%</b></li>`).join("");

    const maxW = Math.max.apply(null, D.skills.map(s => s.w));
    $("#hold-rows").innerHTML = D.skills.map((s, k) =>
      `<tr data-k="${k}" data-cls="${s.cls}" tabindex="0"><td class="sym">${s.sym}</td><td>${esc(s.name)}</td><td class="cls">${esc(D.classes[s.cls].label)}</td>
       <td class="r"><span class="wbar" style="color:${D.classes[s.cls].color}"><i style="width:${Math.round(s.w / maxW * 64)}px"></i><b>${s.w}%</b></span></td></tr>`).join("");

    const pick = k => {
      const s = D.skills[k]; if (!s) return;
      $$("#hold-rows tr").forEach(r => r.classList.toggle("on", +r.dataset.k === k));
      $("#hold-detail").innerHTML = `<p class="hd-sym">${s.sym}</p><p class="hd-name">${esc(s.name)} · ${esc(D.classes[s.cls].label)} · ${s.w}% share</p><p class="hd-text">${esc(s.note)}</p>`;
      donut.classList.add("dimmed");
      $$("circle.seg", donut).forEach(c => c.classList.toggle("hl", c.dataset.cls === s.cls));
    };

    $$("#hold-rows tr").forEach(r => {
      r.addEventListener("mouseenter", () => pick(+r.dataset.k));
      r.addEventListener("focus", () => pick(+r.dataset.k));
      r.addEventListener("click", () => { pick(+r.dataset.k); sfx("click"); });
    });
    $(".hold-table").addEventListener("mouseleave", () => donut.classList.remove("dimmed"));
    $$("#alloc-legend li").forEach(li => {
      li.addEventListener("mouseenter", () => { donut.classList.add("dimmed"); $$("circle.seg", donut).forEach(c => c.classList.toggle("hl", c.dataset.cls === li.dataset.cls)); });
      li.addEventListener("mouseleave", () => donut.classList.remove("dimmed"));
    });

    // Live class filter pills
    $$("#hold-filters button").forEach(btn => {
      btn.addEventListener("click", () => {
        const cls = btn.dataset.cls;
        $$("#hold-filters button").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
        let firstVisible = -1;
        $$("#hold-rows tr").forEach(r => {
          const show = cls === "ALL" || r.dataset.cls === cls;
          r.hidden = !show;
          if (show && firstVisible < 0) firstVisible = +r.dataset.k;
        });
        if (firstVisible >= 0) pick(firstVisible);
        if (cls === "ALL") donut.classList.remove("dimmed");
        sfx("click");
      });
    });

    pick(0);
    donut.classList.remove("dimmed");
  }

  /* ---------------- BUILD: POSITIONS BLOTTER ---------------- */
  const gitCache = new Map();

  function renderGitRows(g, commits) {
    if (g.private) {
      return g.entries.map(e =>
        `<div class="pg-row"><span class="pg-tag">${esc(e.tag)}</span><span class="pg-msg" title="${esc(e.msg)}">${esc(e.msg)}</span><span class="pg-date">${esc(e.date)}</span></div>`
      ).join("");
    }
    return commits.map(c =>
      `<div class="pg-row"><a class="pg-sha" href="https://github.com/${g.repo}/commit/${c.sha}" target="_blank" rel="noopener">${esc(c.sha)}</a><span class="pg-msg" title="${esc(c.msg)}">${esc(c.msg)}</span><span class="pg-date">${esc(c.date)}</span></div>`
    ).join("");
  }

  function renderGitLogHtml(p) {
    const g = p.git; if (!g) return "";
    if (g.private) {
      return `
        <div class="pd-git">
          <div class="pg-head"><span>PRIVATE REPO · BUILD LOG</span><span class="pg-meta">${esc(g.meta)}</span></div>
          <div class="pg-rows">${renderGitRows(g)}</div>
        </div>`;
    }
    const commits = gitCache.get(g.repo) || g.commits;
    const repoShort = g.repo.split("/")[1] || g.repo;
    return `
      <div class="pd-git">
        <div class="pg-head"><span>COMMIT LOG · ${esc(repoShort)} (${esc(g.branch)})</span><span class="pg-meta">${g.total} commits · ${esc(g.lang)} · ${esc(g.updated)}</span></div>
        <div class="pg-rows" data-git-repo="${esc(g.repo)}">${renderGitRows(g, commits)}</div>
      </div>`;
  }

  async function hydrateLiveCommits(p) {
    const g = p.git;
    if (!g || g.private || !g.repo || gitCache.has(g.repo)) return;
    const sKey = "aniq.git." + g.repo;
    try {
      const saved = sessionStorage.getItem(sKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length) {
          gitCache.set(g.repo, parsed);
          updateGitDom(g, parsed);
          return;
        }
      }
      const res = await fetch(`https://api.github.com/repos/${g.repo}/commits?per_page=4`);
      if (!res.ok) return;
      const raw = await res.json();
      if (!Array.isArray(raw) || !raw.length) return;
      const fresh = raw.map(c => ({
        sha: String(c.sha || "").slice(0, 7),
        date: String((c.commit && c.commit.author && c.commit.author.date) || "").slice(0, 10),
        msg: String((c.commit && c.commit.message) || "").split("\n")[0]
      }));
      gitCache.set(g.repo, fresh);
      try { sessionStorage.setItem(sKey, JSON.stringify(fresh)); } catch (e) {}
      updateGitDom(g, fresh);
    } catch (e) {}
  }

  function updateGitDom(g, commits) {
    const html = renderGitRows(g, commits);
    $$(`[data-git-repo="${g.repo}"]`).forEach(el => { el.innerHTML = html; });
  }

  function projectDossierHtml(p) {
    const action = p.link
      ? `<a class="btn btn-primary" href="${p.link}" target="_blank" rel="noopener">View on GitHub</a>`
      : `<span class="pd-note">${esc(p.linkNote || "Private repository")}</span><button class="btn" type="button" data-go="8" data-close>Request demo</button>`;
    return `
      <div class="pd-head">
        <div>
          <span class="pd-sym">${p.sym} · ${esc(p.status)}</span>
          <h2 class="pd-name">${esc(p.name)}</h2>
          <p class="pd-ctx">${esc(p.context)}</p>
        </div>
      </div>
      ${renderGitLogHtml(p)}
      <h4>Overview</h4><p class="pd-prose">${esc(p.thesis)}</p>
      <h4>Key details</h4><ul class="rn-points">${p.points.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
      <h4>Stack</h4><div class="rn-stack">${p.stack.map(x => `<span>${esc(x)}</span>`).join("")}</div>
      <div class="rn-actions">${action}</div>`;
  }

  function selectPosition(k, openOnMobile) {
    state.posIdx = k;
    const p = D.projects[k]; if (!p) return;
    $$("#pos-list .pos-row").forEach((el, idx) => {
      el.classList.toggle("on", idx === k);
      el.setAttribute("aria-selected", String(idx === k));
    });
    $("#pos-detail").innerHTML = projectDossierHtml(p);
    hydrateLiveCommits(p);
    if (openOnMobile && window.innerWidth <= 760) {
      $("#modal-kicker").textContent = `${p.sym} · ${p.status}`;
      $("#modal-body").innerHTML = projectDossierHtml(p).replace('<h2 class="pd-name">', '<h2 class="pd-name" id="modal-title">');
      openModal($("#modal"));
      hydrateLiveCommits(p);
    }
  }

  function buildPositions() {
    $("#pos-list").innerHTML = D.projects.map((p, k) =>
      `<button class="pos-row" type="button" role="option" data-k="${k}" aria-selected="${k === 0}">
        <div class="pr-top">
          <span class="pr-sym">${p.sym}</span>
          <span class="pr-status ${p.status === "Private" ? "priv" : ""}">${esc(p.status)}</span>
        </div>
        <div class="pr-name">${esc(p.name)}</div>
        <div class="pr-ctx">${esc(p.context)}</div>
      </button>`).join("");

    $$("#pos-list .pos-row").forEach(btn => {
      btn.addEventListener("click", () => {
        selectPosition(+btn.dataset.k, true);
        sfx("click");
      });
    });

    $("#pos-list").addEventListener("keydown", e => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      e.stopPropagation();
      const next = Math.max(0, Math.min(D.projects.length - 1, state.posIdx + (e.key === "ArrowDown" ? 1 : -1)));
      selectPosition(next, false);
      $$("#pos-list .pos-row")[next].focus();
      sfx("click");
    });

    selectPosition(0, false);
  }

  /* ---------------- BUILD: HISTORY / TRACK RECORD / AVAILABILITY ---------------- */
  function buildRest() {
    $("#hist-list").innerHTML = D.experience.map(e =>
      `<li>
        <div class="h-meta"><span class="h-event">${esc(e.event)}</span><span class="h-tag">${esc(e.tag)}</span></div>
        <h3 class="h-title">${esc(e.title)}</h3>
        <p class="h-org">${esc(e.org)}</p>
        <p class="h-text">${esc(e.text)}</p>
      </li>`).join("");

    $("#rate-grid").innerHTML = D.ratings.map(r =>
      `<article class="rate">
        <div class="rate-top"><span class="rate-cat">${esc(r.cat)}</span><span class="rate-sub">${esc(r.sub)}</span></div>
        <h3>${esc(r.title)}</h3>
        <p class="t">${esc(r.text)}</p>
      </article>`).join("");

    $("#book-rows").innerHTML = D.book.map(b =>
      `<div class="book-row">
        <span class="bk-bid">${esc(b.bid)}</span>
        <span class="bk-ask"><b>${esc(b.ask)}</b><span>${esc(b.desc)}</span></span>
        <span class="bk-status ${b.stock === "Available" ? "up" : "amber"}">${esc(b.stock)}</span>
      </div>`).join("");
  }

  /* ---------------- MODALS ---------------- */
  let lastFocus = null;
  function openModal(m) {
    if (state.modal && state.modal !== m) closeModal(true);
    lastFocus = document.activeElement;
    m.hidden = false; state.modal = m;
    const x = $(".x", m); x && x.focus({ preventScroll: true });
    if (m.id === "game") window.Game.show();
    hideTip();
  }
  function closeModal(silent) {
    const m = state.modal; if (!m) return;
    m.hidden = true; state.modal = null;
    if (m.id === "game") window.Game.hide();
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    if (!silent) sfx("click");
  }
  document.addEventListener("click", e => {
    const c = e.target.closest("[data-close]");
    if (c && state.modal && state.modal.contains(c)) closeModal();
  });
  function openGame() { openModal($("#game")); sfx("click"); }

  /* ---------------- NAVIGATION ---------------- */
  const screens = D.sections.map(s => document.getElementById(s.id));
  let heroChart, histChart;

  function go(i, opts) {
    opts = opts || {};
    i = Math.max(0, Math.min(N - 1, i));
    if (i === state.i) return;
    const prev = state.i; state.i = i;
    screens.forEach((el, k) => {
      if (k === i) {
        el.classList.add("on"); el.removeAttribute("aria-hidden"); el.inert = false; el.scrollTop = 0;
      } else {
        el.classList.remove("on"); el.setAttribute("aria-hidden", "true"); el.inert = true;
      }
    });
    $$(".slot").forEach((s, k) => {
      s.classList.toggle("on", k === i);
      s.classList.toggle("visited", state.visited.has(k));
      if (k === i) s.setAttribute("aria-current", "page"); else s.removeAttribute("aria-current");
    });
    const sec = D.sections[i];
    $("#cmd-fn").textContent = sec.code;
    document.title = (i === 0 ? "$ANIQ" : sec.title) + " // Aniq Amrin Azri";
    if (!opts.fromHash) history.replaceState(null, "", "#" + sec.id);
    if (window.FxStage) window.FxStage.setScreen(i);
    else window.__fxPendingScreen = i;
    if (heroChart) { heroChart.active = i === 0; if (i === 0) requestAnimationFrame(() => heroChart.draw(performance.now())); }
    if (i === 3) requestAnimationFrame(() => selectPosition(state.posIdx, false));
    if (i === 4 && histChart) requestAnimationFrame(() => histChart.play());

    const st = $(".tb-status");
    st.classList.toggle("closed", i === N - 1);
    $("#mkt-status").textContent = i === N - 1 ? "Closed" : "Open";
    if (i === N - 1) sfx("bell");
    else if (prev >= 0) sfx("nav");

    if (!state.visited.has(i)) {
      state.visited.add(i); store.set(LS.prog, Array.from(state.visited));
      $$(".slot")[i].classList.add("visited");
      renderPrice(true);
      if (!opts.quiet) {
        if (i === N - 1) toast("red", "Market closed", "Closing bell. Thanks for reading.", "BELL");
        else toast(i === 0 ? "" : "news", `Order filled · ${sec.code}`, `${esc(sec.title)} <span class="up">+${INC[i].toFixed(2)}</span>`);
        if (i !== N - 1) setTimeout(() => sfx("fill"), 100);
        if (state.visited.size === N) setTimeout(() => { toast("gold", "All-time high", `$ANIQ closes at ${price().toFixed(2)}. All 9 screens read.`, "ATH"); sfx("ath"); }, 700);
      }
    }
    if (i === N - 1) renderSummary();
  }
  const step = d => go(state.i + d);

  function renderSummary() {
    const best = (store.get("aniq.game.v1", {}) || {}).best || 0;
    $("#cl-summary").innerHTML = `<div>Screens<b>${state.visited.size}/${N}</b></div><div>$ANIQ close<b class="up">${price().toFixed(2)}</b></div><div>Call It best<b>${best}</b></div>`;
  }

  /* ---------------- INPUT ---------------- */
  function canScroll(el, dy) {
    while (el && el !== document.body) {
      const cs = getComputedStyle(el);
      if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1) {
        if (dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
        if (dy < 0 && el.scrollTop > 0) return true;
      }
      el = el.parentElement;
    }
    return false;
  }
  let wheelAcc = 0, wheelLock = 0, wheelTimer;
  window.addEventListener("wheel", e => {
    if (state.modal) return;
    if (canScroll(e.target, e.deltaY)) return;
    e.preventDefault();
    const now = performance.now();
    if (now < wheelLock) return;
    wheelAcc += e.deltaY + e.deltaX;
    clearTimeout(wheelTimer); wheelTimer = setTimeout(() => wheelAcc = 0, 180);
    if (Math.abs(wheelAcc) > 40) { step(wheelAcc > 0 ? 1 : -1); wheelAcc = 0; wheelLock = now + 700; }
  }, { passive: false });

  let tx = 0, ty = 0, tt = 0;
  window.addEventListener("touchstart", e => { const t = e.touches[0]; tx = t.clientX; ty = t.clientY; tt = Date.now(); }, { passive: true });
  window.addEventListener("touchend", e => {
    if (state.modal) return;
    const t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty;
    if (Date.now() - tt < 600 && Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
  }, { passive: true });

  document.addEventListener("keydown", e => {
    if (e.target.matches("input, textarea") && e.key !== "Escape") return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "F3" || e.key === "`") { e.preventDefault(); toggleDev(); return; }
    if (state.modal) {
      if (e.key === "Escape") { e.preventDefault(); closeModal(); }
      else if (state.modal.id === "game") {
        if (e.key === "ArrowUp") { e.preventDefault(); window.Game.call(1); }
        else if (e.key === "ArrowDown") { e.preventDefault(); window.Game.call(-1); }
        else if (e.key.toLowerCase() === "m") closeModal();
      }
      return;
    }
    const k = e.key;
    if (/^[1-9]$/.test(k)) go(+k - 1);
    else if (k === "ArrowRight") { e.preventDefault(); step(1); }
    else if (k === "ArrowLeft") { e.preventDefault(); step(-1); }
    else if (k === "PageDown") { e.preventDefault(); step(1); }
    else if (k === "PageUp") { e.preventDefault(); step(-1); }
    else if (k === "Home") { e.preventDefault(); go(0); }
    else if (k === "End") { e.preventDefault(); go(N - 1); }
    else if (k.toLowerCase() === "m") openGame();
    else if (k.toLowerCase() === "s") setSound(!state.sound);
  });

  document.addEventListener("click", e => {
    const g = e.target.closest("[data-go]");
    if (!g) return;
    e.preventDefault();
    if (state.modal) closeModal(true);
    go(+g.dataset.go - 1);
  });

  window.addEventListener("hashchange", () => {
    const k = D.sections.findIndex(s => "#" + s.id === location.hash);
    if (k >= 0) go(k, { fromHash: true });
  });

  /* ---------------- TOOLTIP (instant on adjacent slot hover) ---------------- */
  const tip = $("#tip");
  let tipTimer = null, tipVisible = false;
  function hideTip() {
    clearTimeout(tipTimer);
    tipVisible = false;
    tip.classList.remove("show");
  }
  function positionTip(e) {
    const r = tip.getBoundingClientRect();
    let x = e.clientX + 12, y = e.clientY - r.height - 10;
    if (x + r.width > innerWidth - 8) x = e.clientX - r.width - 12;
    if (y < 8) y = e.clientY + 18;
    tip.style.left = x + "px"; tip.style.top = y + "px";
  }
  document.addEventListener("mousemove", e => {
    const t = e.target.closest(".slot");
    if (!t || state.modal) { hideTip(); return; }
    const k = +t.dataset.go - 1, s = D.sections[k];
    tip.querySelector("b").textContent = `${k + 1}. ${s.title}`;
    const sp = tip.querySelector("span");
    sp.textContent = state.visited.has(k) ? "Read" : "Unread";
    sp.className = state.visited.has(k) ? "v" : "";
    positionTip(e);
    if (tipVisible) {
      tip.classList.add("show");
    } else if (!tipTimer) {
      tipTimer = setTimeout(() => { tipTimer = null; tipVisible = true; tip.classList.add("show"); positionTip(e); }, 140);
    }
  });
  document.addEventListener("mouseleave", hideTip);

  /* ---------------- DEV CONSOLE (F3) ---------------- */
  let devOn = false, frames = 0, fps = 60, fpsT = performance.now(), devTimer;
  (function count(now) { frames++; if (now - fpsT >= 1000) { fps = frames; frames = 0; fpsT = now; } requestAnimationFrame(count); })(performance.now());
  function toggleDev() {
    devOn = !devOn; $("#devcon").classList.toggle("show", devOn);
    clearInterval(devTimer);
    if (devOn) { renderDev(); devTimer = setInterval(renderDev, 250); }
    sfx("click");
  }
  function renderDev() {
    const s = D.sections[state.i], p = price();
    const best = (store.get("aniq.game.v1", {}) || {}).best || 0;
    const L = [
      `<span class="k">ANIQ TERMINAL</span>`,
      `${fps} fps`,
      `Screen: ${s.code} [${state.i + 1}/${N}]`,
      `Title: ${s.title}`,
      `$ANIQ: ${p.toFixed(2)} (${((p - BASE) / BASE * 100).toFixed(2)}%)`,
      `Progress: ${state.visited.size}/${N}`,
      `Call It best: ${best}`
    ];
    const d = window.FxStage ? window.FxStage.getDebug() : { effect: "none", renderer: "--", dpr: "1", size: "--" };
    const R = [
      `Aniq Amrin Azri`,
      `Stage: ${d.effect} · ${d.renderer} (${d.size})`,
      `Viewport: ${innerWidth}×${innerHeight}`,
      `DPR: ${(devicePixelRatio || 1).toFixed(2)}`,
      `Sound: ${state.sound ? "on" : "muted"}`,
      `Clock: ${clockStr()}`,
      `Press F3 to hide`
    ];
    const wrap = a => a.map(l => l ? `<span>${l}</span>` : "").join("\n");
    $("#dc-left").innerHTML = wrap(L); $("#dc-right").innerHTML = wrap(R);
  }

  /* ---------------- CONTACT ---------------- */
  function initContact() {
    $("#ticket-form").addEventListener("submit", e => {
      e.preventDefault();
      const f = e.target, side = f.side.value, name = f.name.value.trim(), msg = f.msg.value.trim();
      const subject = `[${side}] ${name ? "from " + name : "via portfolio"}`;
      const body = (msg || "Hi Aniq,") + (name ? `\n\n— ${name}` : "");
      location.href = `mailto:aniqamrin@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      toast("", "Order sent", "Opening your email client…", "TCKT"); sfx("fill");
    });
    $("#copy-email").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText("aniqamrin@gmail.com"); toast("", "Copied", "aniqamrin@gmail.com copied to clipboard.", "MAIL"); }
      catch (e) { toast("news", "Email", "aniqamrin@gmail.com", "MAIL"); }
      sfx("fill");
    });
  }

  /* ---------------- BOOT ---------------- */
  function boot(done) {
    const el = $("#boot");
    if (store.get(LS.boot, false) || CH.REDUCED) { done(); return; }
    el.classList.add("show");
    const lines = [
      ["ANIQ TERMINAL", ""],
      ["loading positions (6)", "OK"],
      ["loading holdings (23)", "OK"],
      ["market open", ""]
    ];
    const log = $("#boot-log"); let k = 0, finished = false;
    const finish = () => {
      if (finished) return; finished = true;
      store.set(LS.boot, true);
      el.classList.add("hide"); setTimeout(() => el.remove(), 220);
      window.removeEventListener("keydown", finish, true); el.removeEventListener("click", finish);
      done();
    };
    window.addEventListener("keydown", finish, true); el.addEventListener("click", finish);
    const t = setInterval(() => {
      const [a, b] = lines[k];
      log.innerHTML += (a ? (a + (b ? " " + ".".repeat(Math.max(2, 26 - a.length)) + ` <span class="ok">${b}</span>` : "")) : "") + "\n";
      k++;
      if (k >= lines.length) { clearInterval(t); setTimeout(finish, 260); }
    }, 100);
  }

  /* ---------------- INIT ---------------- */
  function init() {
    buildChrome(); buildHoldings(); buildPositions(); buildRest(); initContact();
    window.Game.init();
    window.Game.onEvent = ev => {
      if (ev === "click") sfx("click");
      else if (ev === "win") sfx("win");
      else if (ev === "lose") sfx("lose");
      else if (ev === "jackpot") { sfx("jackpot"); toast("gold", "Jackpot", "Ten correct calls in a row. +$100,000.", "CALL IT"); }
      else if (ev === "margin") toast("red", "Margin call", "Balance reset to $10,000.", "CALL IT");
    };
    $("#btn-sound").addEventListener("click", () => setSound(!state.sound));
    $("#btn-sound").setAttribute("aria-pressed", String(state.sound));
    $("#btn-game").addEventListener("click", openGame);

    const heroCanvas = $("#hero-chart");
    heroChart = heroCanvas ? new CH.HeroChart(heroCanvas, $("#ohlc"), $("#hero-hover")) : null;
    if (heroChart) {
      $$("#hero-tabs button").forEach(btn => {
        btn.addEventListener("click", () => {
          $$("#hero-tabs button").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
          heroChart.setRange(btn.dataset.tf);
          sfx("click");
        });
      });
    }

    histChart = new CH.HistoryChart($("#hist-chart"), D.experience);
    window.addEventListener("resize", () => {
      if (state.i === 0 && heroChart) heroChart.draw(performance.now());
      if (state.i === 3) selectPosition(state.posIdx, false);
      if (state.i === 4) histChart.draw();
    });

    const tick = () => { $("#clock").textContent = clockStr(); }; tick(); setInterval(tick, 1000);
    renderPrice(false);
    const fromHash = D.sections.findIndex(s => "#" + s.id === location.hash);
    boot(() => go(fromHash >= 0 ? fromHash : 0, { fromHash: true }));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
