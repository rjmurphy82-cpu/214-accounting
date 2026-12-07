/* ======================================================================
   Sort It Out: Competition mode (Chapter 12)
   Works like Ratio Duel. Everyone joins on their own iPad with their name.
   Round 1 pairs are random; after that winners play winners and losers play
   losers (Swiss pairing, no rematches when it can be avoided). Both students
   in a duel get the SAME cards in the SAME order: which section (operating,
   investing, financing, non-cash) or add/subtract for the indirect method.
   Most right answers wins; a tie goes to whoever reached that score first.
   An odd student out duels The House, which scores the class median.
   Standings: record, then total right answers, then strength of schedule.
   Solo practice (no teacher needed) is /chapter-12/sort-it-out-practice.
   ====================================================================== */
(function () {
"use strict";
const L = window.L12, { $, esc } = L, CARDS = window.SORT_CARDS;
const GAME = "sortitout";
const POOL = CARDS.ALL, BYID = Object.fromEntries(POOL.map(c => [c.id, c]));
const LOCKMS = 2500;

/* ---------- the shared card order for a duel (repeats in a new order if they run out) ---------- */
const LAPS = {};
function cardAt(seed, i) { const n = POOL.length, lap = Math.floor(i / n), k = seed + ":" + lap; if (!LAPS[k]) LAPS[k] = L.shuffle(L.rng((seed + lap * 7919) >>> 0), POOL); return LAPS[k][i % n] }

/* ---------- standings (same rules as Ratio Duel) ---------- */
function table(st) {
  const T = {}; const add = pid => T[pid] || (T[pid] = { pid, w: 0, l: 0, d: 0, c: 0, opp: [], house: 0, played: 0 });
  Object.keys(st.results || {}).map(Number).sort((a, b) => a - b).forEach(rd => (st.results[rd] || []).forEach(x => {
    const A = add(x.a); A.c += x.sa; A.played++;
    if (x.b === "HOUSE") { A.house++; A.opp.push("HOUSE"); x.w === "a" ? A.w++ : x.w === "b" ? A.l++ : A.d++; return }
    const B = add(x.b); B.c += x.sb; B.played++; A.opp.push(x.b); B.opp.push(x.a);
    if (x.w === "a") { A.w++; B.l++ } else if (x.w === "b") { B.w++; A.l++ } else { A.d++; B.d++ }
  }));
  Object.values(T).forEach(t => t.pts = t.w + t.d / 2);
  Object.values(T).forEach(t => t.sos = t.opp.reduce((s, o) => s + (T[o] ? T[o].pts : 0), 0));
  return T;
}
const recOf = t => t ? `${t.w}-${t.l}${t.d ? "-" + t.d : ""}` : "0-0";
const fmtS = n => Number.isInteger(n) ? String(n) : n.toFixed(1);

/* ============================== STUDENT iPAD ============================== */
let VIEW = "", DUEL = null, OPP = { pid: null, v: null, off: null }, CTX = null;
function show(key, html) { if (VIEW === key) return false; VIEW = key; L.app().innerHTML = html; return true }
function myMatch(st, pid) {
  const ps = st.pairs || [], i = ps.findIndex(p => p.a === pid || p.b === pid); if (i < 0) return null;
  const p = ps[i], me = p.a === pid ? "a" : "b", o = me === "a" ? "b" : "a";
  return { ...p, idx: i, me, o, opp: p[o], oppName: p[o] === "HOUSE" ? "The House" : p[o + "n"], oppRec: p[o] === "HOUSE" ? "" : p[o + "r"], myRec: p[me + "r"] };
}
function watchOpp(pid) {
  if (OPP.pid === pid) return; if (OPP.off) OPP.off(); OPP = { pid, v: null, off: null };
  if (!pid || pid === "HOUSE") return;
  L.net().then(N => { if (OPP.pid !== pid) return; OPP.off = N.on(`games/${CTX.me.code}/players/${pid}`, v => { OPP.v = v; if (DUEL) DUEL.paintOpp() }, 1500) });
}
function stopDuel() { if (DUEL) { clearInterval(DUEL.tick); DUEL = null } const cd = $("#cd"); if (cd) cd.remove() }
function playerRender(st, ctx) {
  CTX = ctx; const pid = ctx.me.pid, out = (st.out || []).includes(pid);
  const m = ["match", "duel", "result"].includes(st.phase) ? myMatch(st, pid) : null;
  watchOpp(st.phase === "duel" && m ? m.opp : null);
  if (st.phase === "duel" && m && !out) return duelView(st, m, ctx);
  stopDuel();
  if (st.phase === "report") { const ms = Object.entries(ctx.rec.miss || {}).filter(([, n]) => n).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id]) => BYID[id]).filter(Boolean);
    return show("report" + ms.length, `<div class="panel center"><h1 style="font-size:2.2em">Eyes on the board</h1><p style="font-size:1.2em">Your teacher is showing the class's most-missed cards.</p></div>${ms.length ? `<div class="panel"><h3 style="font-size:1.3em">Your cards to review</h3>${ms.map(c => `<div class="card12" style="margin-top:8px;border-left:6px solid var(--red)"><b>${esc(c.t)}</b><div><b style="color:var(--red)">${CARDS.NAMES[c.a]}.</b> ${esc(c.why)}</div></div>`).join("")}</div>` : ""}`) }
  if (st.phase === "end") { const me = table(st)[pid]; return show("end", `<div class="panel center"><h1 style="font-size:2.4em">That's the last duel!</h1><p class="osw" style="font-size:2em;margin:12px 0">You went ${recOf(me)}</p><p style="font-size:1.2em">${me ? me.c : 0} right answers in all.</p><p class="muted" style="font-size:1.1em">Eyes on the board for the Top 5.</p></div>`) }
  if (out) return show("out", `<div class="panel center"><h1 style="font-size:2em">Sitting out</h1><p style="font-size:1.15em">Your teacher has you sitting out for now.</p></div>`);
  if (st.phase === "lobby" || !m) return show("wait" + st.phase + (st.round || 0), `<div class="panel center"><h1 style="font-size:2.2em">You're in, ${esc(ctx.me.name)}!</h1><p style="font-size:1.2em">${st.phase === "lobby" ? "Waiting for your teacher to pair the first round." : "You'll be paired in the next round."}</p><p class="muted">One on one. Same cards for both of you: which section, or add or subtract. Most right answers wins.</p></div>`);
  if (st.phase === "match") { const house = m.opp === "HOUSE"; return show("match" + st.round + ":" + m.opp, `<div class="panel center"><div class="osw muted" style="font-size:1.2em;letter-spacing:.1em">ROUND ${st.round} OF ${st.rounds} &nbsp;·&nbsp; TABLE ${m.t}</div>
     <div class="vs"><div class="p" style="background:var(--red)"><b>You</b>${esc(m.myRec)}</div><div class="x">VS</div><div class="p" style="background:var(--ink)"><b>${esc(m.oppName)}</b>${house ? "Scores the class median" : esc(m.oppRec)}</div></div>
     <p style="font-size:1.2em">${house ? "Odd number this round, so you duel <b>The House</b>. Beat the median score of everyone else to win." : "Find your opponent and sit across from each other."}</p>
     <p class="muted">Same cards for both of you, ${st.secs} seconds. Most right answers wins. A tie goes to whoever got there first. A miss costs a few seconds while the answer shows.</p></div>`) }
  if (st.phase === "result") {
    const R = ((st.results || {})[st.round] || [])[m.idx];
    if (!R) return show("resw" + st.round, `<div class="panel center"><h2>Time! Adding up the scores...</h2></div>`);
    const mine = m.me === "a" ? R.sa : R.sb, theirs = m.me === "a" ? R.sb : R.sa, won = R.w === m.me, draw = R.w === "d", me = table(st)[pid];
    return show("res" + st.round, `<div class="panel center"><div class="osw muted" style="font-size:1.2em;letter-spacing:.1em">ROUND ${st.round} RESULT</div>
     <div class="res ${won ? "w" : draw ? "d" : "l"}">${won ? "YOU WON" : draw ? "DRAW" : "YOU LOST"}</div>
     <div class="osw" style="font-size:2.4em">${fmtS(mine)} &nbsp;to&nbsp; ${fmtS(theirs)}</div>
     <p style="font-size:1.15em">vs ${esc(m.oppName)}${R.tb ? ` &nbsp;·&nbsp; tied score, ${won ? "you" : "they"} got there first` : ""}</p>
     <p style="font-size:1.4em" class="osw">Your record: ${recOf(me)}</p>
     <p class="muted">${st.round < st.rounds ? "Next round: winners play winners, losers play losers." : "Watch the board."}</p></div>`);
  }
}
function duelView(st, m, ctx) {
  const key = `duel${st.round}:${st.startAt}`;
  if (DUEL && DUEL.key === key) { DUEL.endAt = st.endAt; return }
  stopDuel(); VIEW = key;
  const PK = `so_${ctx.me.code}_${ctx.me.pid}_r${st.round}_${st.startAt}`;
  const P = L.store.get(PK, { i: 0, s: 0, w: 0, t: 0 });
  const seed = L.hashStr(ctx.me.code + ":" + st.round + ":" + st.startAt + ":" + (m.opp === "HOUSE" ? "h" + ctx.me.pid : m.idx));
  const D = DUEL = { key, endAt: st.endAt, startAt: st.startAt, secs: st.secs, lockUntil: 0, c: null, done: false };
  L.app().innerHTML = `<div class="sb"><div class="side me"><span class="nm">You<small>${esc(m.myRec)}</small></span><span class="sc" id="msc">${P.s}</span></div>
     <div class="clock" id="clk">${L.mmss(st.secs)}</div>
     <div class="side op"><span class="nm">${esc(m.oppName)}<small>${m.opp === "HOUSE" ? "class median" : esc(m.oppRec)}</small></span><span class="sc" id="osc">${m.opp === "HOUSE" ? "?" : "0"}</span></div></div>
   <div class="tbar"><i id="bar" style="width:100%"></i></div><div id="stage"></div>`;
  // every answer also counts toward the card report: att = times answered, miss = times missed
  const push = (fin, c, wrong) => {
    const patch = { ["d/" + st.round]: { s: P.s, w: P.w, t: P.t, i: P.i, at: st.startAt, done: fin ? 1 : 0 } };
    if (c) {
      const att = ctx.rec.att || (ctx.rec.att = {}), ms = ctx.rec.miss || (ctx.rec.miss = {});
      att[c.id] = (att[c.id] || 0) + 1; patch["att/" + c.id] = att[c.id];
      if (wrong) { ms[c.id] = (ms[c.id] || 0) + 1; patch["miss/" + c.id] = ms[c.id] }
    }
    ctx.save(patch);
  };
  const save = () => L.store.set(PK, P);
  D.paintOpp = () => { const el = $("#osc"); if (!el || m.opp === "HOUSE") return; const d = OPP.v && OPP.v.d && OPP.v.d[st.round]; if (d && d.at === st.startAt) { const v = d.s || 0; if (el.textContent !== String(v)) { el.textContent = v; el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump") } } };
  D.paintOpp();
  function next() { D.c = cardAt(seed, P.i); draw() }
  function draw() {
    const c = D.c, stage = $("#stage"); if (!stage) return;
    stage.innerHTML = `<div class="card12" style="margin-top:6px"><div class="row" style="justify-content:space-between"><div class="kick">${CARDS.ask(c)}</div><span class="muted">#${P.i + 1}</span></div>
      <div class="bigq" style="margin:12px 0 6px;min-height:2.3em">${esc(c.t)}</div>${CARDS.buttons(c)}</div>`;
    stage.querySelectorAll("[data-a]").forEach(b => b.onclick = () => answer(b.dataset.a));
  }
  function answer(a) {
    if (D.done || Date.now() < D.lockUntil || L.SNOW() < D.startAt || L.SNOW() >= D.endAt) return;
    const c = D.c;
    if (a === c.a) {
      P.s++; P.t = Math.max(0, L.SNOW() - D.startAt); P.i++; save(); push(false, c, false);
      const el = $("#msc"); el.textContent = P.s; el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump");
      const f = document.createElement("div"); f.className = "flash ok"; document.body.appendChild(f); setTimeout(() => f.remove(), 600);
      L.beep(880, .1); next(); return;
    }
    P.w++; P.i++; save(); push(false, c, true); L.beep(220, .25);
    D.lockUntil = Date.now() + LOCKMS;
    $("#stage").innerHTML = `<div class="fb no" style="margin-top:6px"><h3>Not quite</h3><div style="font-size:1.15em">${esc(c.t)}</div><div class="ans">${CARDS.NAMES[c.a]}</div><div class="fm">${esc(c.why)}</div><div class="lock"><i id="lk" style="width:100%"></i></div></div>`;
    const t0 = Date.now(); const lk = setInterval(() => { const el = $("#lk"); if (!el || DUEL !== D) { clearInterval(lk); return } const f = 1 - (Date.now() - t0) / LOCKMS; el.style.width = Math.max(0, f * 100) + "%"; if (f <= 0) { clearInterval(lk); if (!D.done) next() } }, 50);
  }
  function finish() {
    if (D.done) return; D.done = true; push(true); L.beep(520, .25); setTimeout(() => L.beep(392, .4), 260);
    const stage = $("#stage"); if (stage) stage.innerHTML = `<div class="panel center"><div class="res">TIME!</div><p class="osw" style="font-size:1.6em">You got ${P.s} right</p><p class="muted">Waiting for your teacher to post the results...</p></div>`;
  }
  let lastCd = null;
  D.tick = setInterval(() => {
    const now = L.SNOW();
    if (now < D.startAt) {
      const n = Math.ceil((D.startAt - now) / 1000); let cd = $("#cd"); if (!cd) { cd = document.createElement("div"); cd.id = "cd"; cd.className = "cd"; document.body.appendChild(cd) }
      if (n !== lastCd) { lastCd = n; cd.innerHTML = `<div><div class="s">ROUND ${st.round} · YOU VS ${esc(m.oppName.toUpperCase())}</div><div class="n">${n > 3 ? "…" : n}</div><div class="s">GET READY</div></div>`; if (n <= 3) L.beep(660, .12) }
      return;
    }
    const cd = $("#cd"); if (cd) { cd.remove(); L.beep(990, .25) }
    if (!D.c && !D.done && now < D.endAt) next();
    const left = (D.endAt - now) / 1000, clk = $("#clk");
    if (clk) { clk.textContent = L.mmss(Math.max(0, left)); clk.classList.toggle("low", left <= 10) }
    const bar = $("#bar"); if (bar) bar.style.width = Math.max(0, Math.min(100, left / D.secs * 100)) + "%";
    if (now >= D.endAt) finish();
  }, 100);
}

/* ============================== TEACHER ============================== */
let HTICK = null, FINAL = false;
const H = L.H;
const nameOf = pid => pid === "HOUSE" ? "The House" : (H.recs[pid] && H.recs[pid].name) || "?";
function rows() {
  const st = H.state, T = table(st);
  L.active().forEach(p => { if (!T[p.pid]) T[p.pid] = { pid: p.pid, w: 0, l: 0, d: 0, c: 0, opp: [], pts: 0, sos: 0 } });
  const list = Object.values(T).filter(t => H.recs[t.pid]).sort((a, b) => b.pts - a.pts || b.c - a.c || b.sos - a.sos || nameOf(a.pid).localeCompare(nameOf(b.pid)));
  return L.rankRows(list.map(t => ({ pid: t.pid, name: nameOf(t.pid), line: recOf(t), sub: `${t.c} right · strength of schedule ${t.sos}`, t })), r => r.t.pts + "|" + r.t.c + "|" + r.t.sos);
}
function leaders(n) { return rows().slice(0, n).map(r => `<div class="lead"><span class="r">${r.rank}</span><span class="n">${esc(r.name)}</span><span class="rec">${r.line}</span><span class="c">${r.t.c} right</span></div>`).join("") || `<p class="muted">No duels yet.</p>` }
/* ---------- students who stay at one table (same list as Ratio Duel, saved on this computer) ----------
   e.g. a student in a boot: whoever they play walks to their table instead.
   Bryce stays at Table 10 unless the list has been changed. */
const PINKEY = "rdPins", getPins = () => L.store.get(PINKEY, [{ name: "Bryce", t: 10 }]);
const pinMatches = (pin, name) => { const a = L.normName(pin), b = L.normName(name); return !!a && (b === a || b.startsWith(a + " ")) };
function pinnedPids() { const out = {}; getPins().forEach(pin => L.active().forEach(p => { if (pinMatches(pin.name, p.name) && !(p.pid in out)) out[p.pid] = pin.t })); return out }
function applyPins(pairs) {
  Object.entries(pinnedPids()).forEach(([pid, t]) => {
    const me = pairs.find(p => p.a === pid || p.b === pid); if (!me || me.t === t) return;
    const other = pairs.find(p => p.t === t); if (other) other.t = me.t; me.t = t });
}
function pinsPanel() {
  const pins = getPins(), ps = L.active();
  return `<div class="panel"><h3 style="font-size:1.3em">Stays at one table</h3>
    <p class="muted" style="font-size:.9em;margin:4px 0 10px">Win or lose, this student keeps their table every round. Their opponent walks to them. Saved on this computer for every period (shared with Ratio Duel).</p>
    ${pins.map((pin, i) => { const hit = ps.find(p => pinMatches(pin.name, p.name)); return `<div class="lead"><span class="n"><b>${esc(pin.name)}</b> at Table ${pin.t} <span class="muted" style="font-size:.85em">${hit ? "· joined as " + esc(hit.name) : "· not joined yet"}</span></span><button class="btn sec" data-unpin="${i}" style="padding:4px 12px;font-size:.85em">Remove</button></div>` }).join("")}
    <div class="row" style="margin-top:10px"><input id="pinN" placeholder="First name" style="flex:1;min-width:120px;padding:9px 10px;border:2px solid var(--ln);border-radius:9px;font-size:1em"><span>Table</span><input id="pinT" inputmode="numeric" value="10" style="width:70px;padding:9px 10px;border:2px solid var(--ln);border-radius:9px;font-size:1em;text-align:center"><button class="btn sec" id="pinAdd" style="padding:9px 16px">Add</button></div></div>`
}
function wirePins() {
  const redraw = () => hostRender(true);
  L.app().querySelectorAll("[data-unpin]").forEach(b => b.onclick = () => { const p = getPins(); p.splice(+b.dataset.unpin, 1); L.store.set(PINKEY, p); redraw() });
  const add = $("#pinAdd"); if (add) add.onclick = () => { const n = $("#pinN").value.trim(), t = parseInt($("#pinT").value, 10); if (!n || !(t > 0)) return;
    const p = getPins().filter(x => L.normName(x.name) !== L.normName(n) && x.t !== t); p.push({ name: n, t }); L.store.set(PINKEY, p); redraw() };
}
function pairRound(round) {
  const ids = L.active().map(p => p.pid); if (ids.length < 2) { alert("You need at least 2 students."); return }
  const T = table(H.state), R = L.rng(Date.now() % 2147483647);
  let list;
  if (round === 1) list = L.shuffle(R, ids);
  else { const tie = {}; ids.forEach(id => tie[id] = R()); list = ids.slice().sort((a, b) => ((T[b] ? T[b].pts : 0) - (T[a] ? T[a].pts : 0)) || ((T[b] ? T[b].c : 0) - (T[a] ? T[a].c : 0)) || tie[a] - tie[b]) }
  let bye = null;
  if (list.length % 2) { for (let i = list.length - 1; i >= 0; i--) { if (!T[list[i]] || !T[list[i]].house) { bye = list[i]; break } } if (!bye) bye = list[list.length - 1]; list = list.filter(x => x !== bye) }
  const faced = (a, b) => T[a] && T[a].opp.includes(b);
  const used = new Set(), pairs = [];
  list.forEach((a, i) => {
    if (used.has(a)) return; used.add(a);
    let j = list.findIndex((b, k) => k > i && !used.has(b) && !faced(a, b));
    if (j < 0) j = list.findIndex((b, k) => k > i && !used.has(b));
    if (j < 0) { bye = bye || a; return }
    used.add(list[j]); pairs.push({ a, b: list[j] });
  });
  if (bye) pairs.push({ a: bye, b: "HOUSE" });
  pairs.forEach((p, k) => { p.t = k + 1; p.an = nameOf(p.a); p.ar = recOf(T[p.a]); if (p.b !== "HOUSE") { p.bn = nameOf(p.b); p.br = recOf(T[p.b]) } });
  applyPins(pairs);
  L.setState({ phase: "match", round, pairs, startAt: 0, endAt: 0 });
}
function matchCards(st, mode) {
  const res = (st.results || {})[st.round] || [];
  let html = "", grp = null;
  st.pairs.forEach((p, i) => {
    const g = p.ar; if (g !== grp && st.round > 1) { grp = g; html += (html ? `</div>` : "") + `<div class="grp">${g === "0-0" ? "New" : g} bracket</div><div class="mgrid">` } else if (!html) html = `<div class="mgrid">`;
    const R = res[i], house = p.b === "HOUSE"; let sa = "", sb = "", ca = "", cb = "", tie = "";
    if (mode === "live") { const d = pid => { const x = H.recs[pid] && H.recs[pid].d && H.recs[pid].d[st.round]; return x && x.at === st.startAt ? x.s || 0 : 0 }; sa = d(p.a); sb = house ? "?" : d(p.b) }
    if (mode === "done" && R) { sa = fmtS(R.sa); sb = fmtS(R.sb); ca = R.w === "a" ? "win" : R.w === "b" ? "lose" : ""; cb = R.w === "b" ? "win" : R.w === "a" ? "lose" : ""; if (R.tb) tie = `<span class="tie">Tied: ${esc(R.w === "a" ? p.an : p.bn)} got there first</span>`; else if (R.w === "d") tie = `<span class="tie">Draw</span>` }
    html += `<div class="mt ${house ? "house" : ""}"><span class="tn">TABLE<br>${p.t}</span><span class="pn ${ca}">${esc(p.an)}<small>${esc(p.ar)}</small></span><span class="ps">${sa}</span><span class="pn ${cb}">${house ? "The House <small>median</small>" : esc(p.bn) + `<small>${esc(p.br)}</small>`}</span><span class="ps">${sb}</span>${tie}</div>`;
  });
  return html + (html ? `</div>` : "");
}
function lateList() { const inP = new Set(); (H.state.pairs || []).forEach(p => { inP.add(p.a); inP.add(p.b) }); return L.active().filter(p => !inP.has(p.pid)) }
function hostRender(fresh) {
  const st = H.state;
  if (H.view === "finale" || H.view === "standings") { if (!fresh) return }
  if (st.phase === "end") { clearInterval(HTICK); if (fresh) L.finale("Sort It Out · Top 5 records", () => L.setState({ phase: "report" }), "Most missed cards"); return }
  if (st.phase === "report") { clearInterval(HTICK); if (fresh || !$("#rpt")) return hostReport(); return }
  L.stopFireworks(); H.view = "";
  if (st.phase === "duel" && !fresh && $("#board")) { $("#board").innerHTML = matchCards(st, "live"); return }
  if (!fresh && st.phase !== "lobby" && st.phase !== "match") return;
  clearInterval(HTICK);
  if (st.phase === "lobby") return L.lobby({ how: `Everyone joins on their <b>own iPad</b> with just their name. ${st.rounds} rounds, ${st.secs} seconds a duel. Round 1 is random; after that winners play winners.`, startLabel: "Pair Round 1", min: 2, unit: "student", units: "students", onStart: () => pairRound(1), extra: pinsPanel, wire: wirePins });
  if (st.phase === "match") return hostMatch();
  if (st.phase === "duel") return hostDuel();
  if (st.phase === "result") return hostResult();
}
function hostMatch() {
  const st = H.state, late = lateList(); L.head(`Round ${st.round} of ${st.rounds}`);
  L.app().innerHTML = `<div class="panel"><div class="row" style="justify-content:space-between"><div class="hnow"><small>ROUND ${st.round} OF ${st.rounds}</small>Find your opponent. Sit across from each other.</div>
     <div class="row"><button class="btn" id="go">Start the duel (${st.secs} sec) ▶</button></div></div>
     ${st.round === 1 ? `<p style="font-size:1.1em;margin:8px 0 0">Round 1 is random. After this, winners play winners and losers play losers.</p>` : ""}
     ${late.length ? `<p style="font-size:1.05em;margin:8px 0 0"><b style="color:var(--red)">Not paired yet:</b> ${late.map(p => esc(p.name)).join(", ")}. <button class="btn sec" id="rp">Re-pair to include them</button></p>` : ""}</div>
   <div class="panel">${matchCards(st, "")}</div>
   <div class="row" style="justify-content:space-between"><button class="btn sec" id="rp2">Re-pair this round</button><button class="btn sec" id="qrb">Join QR</button><button class="btn sec" id="stand">Standings</button><button class="btn sec" id="end">End game now</button></div>`;
  $("#go").onclick = () => { const s = L.SNOW() + 5000; FINAL = false; L.setState({ phase: "duel", startAt: s, endAt: s + st.secs * 1000 }) };
  const rp = () => pairRound(st.round); if ($("#rp")) $("#rp").onclick = rp; $("#rp2").onclick = () => { if (confirm("Make new pairings for this round?")) rp() };
  $("#qrb").onclick = L.showJoinQR; $("#stand").onclick = () => L.standingsView(); $("#end").onclick = () => L.endNow();
}
function hostDuel() {
  const st = H.state; L.head(`Round ${st.round} of ${st.rounds}`);
  L.app().innerHTML = `<div class="hostgrid"><div class="panel"><div class="hnow"><small>ROUND ${st.round} OF ${st.rounds} · DUEL</small><span id="msg">Get ready...</span></div><div class="htimer" id="tm"></div>
     <div class="row" style="justify-content:center;margin-top:10px"><button class="btn sec" id="stop">End this duel now</button><button class="btn sec" id="end">End game now</button></div></div>
    <div class="panel"><h3 style="font-size:1.4em">Standings going in</h3><div style="margin-top:6px">${leaders(8)}</div></div></div>
    <div class="panel" id="board">${matchCards(st, "live")}</div>`;
  $("#stop").onclick = () => { if (confirm("End this duel now? Scores so far count.")) L.setState({ endAt: Math.min(st.endAt, L.SNOW()) }) };
  $("#end").onclick = () => { if (confirm("End the game now? This duel won't count. The Top 5 reveal uses the finished rounds.")) L.setState({ phase: "end" }) };
  let beeped = 0;
  const paint = () => {
    if (H.state.phase !== "duel") { clearInterval(HTICK); return } const now = L.SNOW(), s = H.state, el = $("#tm"); if (!el) return;
    if (now < s.startAt) { el.textContent = Math.ceil((s.startAt - now) / 1000); $("#msg").textContent = "Get ready..."; return }
    const left = (s.endAt - now) / 1000; el.textContent = L.mmss(left); el.classList.toggle("low", left <= 10); $("#msg").textContent = left > 0 ? "Duel on! Same cards, most right wins." : "Time! Adding up the scores...";
    if (left <= 0 && !beeped) { beeped = 1; L.beep(880, .3); setTimeout(() => L.beep(660, .4), 320) }
    if (now > s.endAt + 3500) finalizeRound();
  };
  paint(); HTICK = setInterval(paint, 250);
}
async function finalizeRound() {
  if (FINAL) return; FINAL = true; clearInterval(HTICK);
  try { H.recs = (await H.N.get(`games/${H.code}/players`)) || H.recs } catch (e) { }
  const st = H.state, rd = st.round;
  const sc = pid => { const d = H.recs[pid] && H.recs[pid].d && H.recs[pid].d[rd]; return d && d.at === st.startAt ? { s: d.s || 0, t: d.t || 0 } : { s: 0, t: 0 } };
  const real = []; st.pairs.forEach(p => { if (p.b !== "HOUSE") real.push(sc(p.a).s, sc(p.b).s) });
  real.sort((a, b) => a - b); const med = real.length ? (real.length % 2 ? real[(real.length - 1) / 2] : (real[real.length / 2 - 1] + real[real.length / 2]) / 2) : 0;
  const res = st.pairs.map(p => {
    const A = sc(p.a);
    if (p.b === "HOUSE") return { a: p.a, b: "HOUSE", sa: A.s, sb: med, w: A.s > med ? "a" : A.s < med ? "b" : "d" };
    const B = sc(p.b); let w = A.s > B.s ? "a" : B.s > A.s ? "b" : "d", tb = false;
    if (w === "d" && A.s > 0 && A.t !== B.t) { w = A.t < B.t ? "a" : "b"; tb = true }
    return { a: p.a, b: p.b, sa: A.s, sb: B.s, w, tb };
  });
  await L.setState({ phase: "result", results: { ...(st.results || {}), [rd]: res } });
}
function hostResult() {
  const st = H.state, last = st.round >= st.rounds; L.head(`Round ${st.round} of ${st.rounds}`);
  const T = table(st), und = Object.values(T).filter(t => t.l === 0 && t.d === 0 && t.w === st.round && H.recs[t.pid]).map(t => nameOf(t.pid));
  L.app().innerHTML = `<div class="hostgrid"><div><div class="panel"><div class="row" style="justify-content:space-between"><div class="hnow"><small>ROUND ${st.round} OF ${st.rounds} · RESULTS</small>${last ? "That was the last round!" : "Winners play winners next."}</div>
       <div class="row">${last ? `<button class="btn sec" id="more">Play one more round</button><button class="btn" id="fin">Most missed cards ▶</button>` : `<button class="btn" id="nx">Pair Round ${st.round + 1} ▶</button>`}</div></div>
       ${und.length && st.round > 1 ? `<div class="undef">⭐ <b>Still undefeated (${st.round}-0):</b> ${und.map(esc).join(", ")}</div>` : ""}</div>
     <div class="panel">${matchCards(st, "done")}</div></div>
    <div><div class="panel"><h3 style="font-size:1.4em">Top 8</h3><div style="margin-top:6px">${leaders(8)}</div><p class="muted" style="font-size:.8em;margin-top:8px">Ranked by record, then total right answers, then strength of schedule.</p></div>
     <div class="row"><button class="btn sec" id="stand">All standings</button><button class="btn sec" id="qrb">Join QR</button>${last ? "" : `<button class="btn sec" id="end">End game now</button>`}</div></div></div>`;
  if ($("#nx")) $("#nx").onclick = () => pairRound(st.round + 1);
  if ($("#more")) $("#more").onclick = () => { H.state.rounds = st.round + 1; pairRound(st.round + 1) };
  if ($("#fin")) $("#fin").onclick = () => L.setState({ phase: "report" });
  if ($("#end")) $("#end").onclick = () => L.endNow();
  $("#stand").onclick = () => L.standingsView(); $("#qrb").onclick = L.showJoinQR;
}

/* ---------- most-missed report (every student, every round) ---------- */
const GROUPS = [["o", "Operating"], ["i", "Investing"], ["f", "Financing"], ["n", "Non-cash"], ["add", "Add to net income"], ["sub", "Subtract from net income"]];
function cardStats() {
  const S = {}; POOL.forEach(c => S[c.id] = { c, att: 0, miss: 0, who: 0 });
  Object.values(H.recs || {}).forEach(r => { if (!r || !r.pid) return; Object.entries(r.att || {}).forEach(([id, n]) => { if (S[id]) S[id].att += n }); Object.entries(r.miss || {}).forEach(([id, n]) => { if (S[id] && n) { S[id].miss += n; S[id].who++ } }) });
  return Object.values(S);
}
function hostReport() {
  const st = H.state, all = cardStats(), seen = all.filter(x => x.att > 0);
  const top = seen.filter(x => x.miss > 0).sort((a, b) => b.miss - a.miss || b.miss / b.att - a.miss / a.att).slice(0, 8);
  const tot = seen.reduce((a, x) => a + x.att, 0), wrong = seen.reduce((a, x) => a + x.miss, 0);
  const grp = GROUPS.map(([k, name]) => { const g = seen.filter(x => x.c.a === k), at = g.reduce((a, x) => a + x.att, 0), m = g.reduce((a, x) => a + x.miss, 0); return { name, at, pct: at ? Math.round((at - m) / at * 100) : null } }).filter(g => g.at);
  const weakest = grp.filter(g => g.at >= 3).sort((a, b) => a.pct - b.pct)[0];
  L.head("Most missed cards");
  L.app().innerHTML = `<div id="rpt" class="hostgrid" style="grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);align-items:start">
    <div class="panel"><div class="kick">Before the awards</div><h1 style="font-size:2.4em">The most-missed cards</h1>
     <p style="font-size:1.15em;margin:4px 0 10px">Across every duel: <b>${tot.toLocaleString()}</b> cards answered, <b>${tot ? Math.round((tot - wrong) / tot * 100) : 0}%</b> right.</p>
     ${top.map((x, i) => `<div class="card12" style="margin-top:10px;border-left:8px solid var(--red);display:grid;grid-template-columns:auto 1fr auto;gap:14px;align-items:center">
        <div class="osw" style="font-size:2em;color:var(--red)">${i + 1}</div>
        <div><div class="osw" style="font-size:1.35em">${esc(x.c.t)}</div><div style="font-size:1.1em;margin-top:3px"><b style="color:var(--red)">${CARDS.NAMES[x.c.a]}.</b> ${esc(x.c.why)}</div></div>
        <div class="center"><div class="osw" style="font-size:2em">${Math.round(x.miss / x.att * 100)}%</div><div class="muted" style="font-size:.85em">missed ${x.miss} of ${x.att}<br>${x.who} student${x.who === 1 ? "" : "s"}</div></div></div>`).join("") || `<p style="font-size:1.3em">Nobody missed a card. Impressive.</p>`}</div>
    <div><div class="panel"><h3 style="font-size:1.5em">Right answers by type</h3>
      ${grp.map(g => `<div style="margin-top:12px"><div class="row" style="justify-content:space-between"><b style="font-size:1.1em">${g.name}</b><span class="osw" style="font-size:1.3em">${g.pct}%</span></div><div class="prog" style="height:16px"><i style="width:${g.pct}%;background:${g.pct >= 85 ? "var(--ok)" : g.pct >= 70 ? "var(--gold)" : "var(--red)"}"></i></div><div class="muted" style="font-size:.85em">${g.at} answered</div></div>`).join("")}
      ${weakest ? `<div class="undef" style="margin-top:14px">Reteach first: <b>${weakest.name}</b> (${weakest.pct}% right)</div>` : ""}</div>
     <div class="acts"><button class="btn" id="aw" style="flex:1;font-size:1.3em">On to the awards ▶</button></div>
     <div class="row"><button class="btn sec" id="csv2">Download card report</button><button class="btn sec" id="bk">Back to results</button></div></div></div>`;
  $("#aw").onclick = () => L.setState({ phase: "end" });
  $("#bk").onclick = () => L.setState({ phase: "result" });
  $("#csv2").onclick = () => {
    const rowsC = [["Card", "Correct answer", "Times answered", "Times missed", "Percent missed", "Students who missed it"], ...seen.sort((a, b) => b.miss - a.miss).map(x => [x.c.t, CARDS.NAMES[x.c.a], x.att, x.miss, Math.round(x.miss / x.att * 100) + "%", x.who])];
    const csv = rowsC.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = `sort-it-out-cards-${H.code}.csv`; a.click();
  };
}

let SET = { rounds: 5, secs: 60, ...L.store.get("sortDuelSet", {}) };
if (L.ROLE === "teacher") L.host({
  game: GAME, name: "Sort <span>It Out</span>", plain: "Sort It Out", studentPath: "/chapter-12/sort-it-out", unitCap: "Student",
  setupHTML: () => `<p style="font-size:1.1em"><b>Competition mode</b>, built like Ratio Duel. Everyone joins on their own iPad with their name. Round 1 pairs are random; after that <b>winners play winners and losers play losers</b>. Both students in a duel get the <b>same cards in the same order</b>: Operating, Investing, Financing or Non-cash, or add or subtract for the indirect method (${POOL.length} cards, mixed). Most right answers wins; a tie goes to whoever got there first. A miss shows the why for a few seconds. An odd student out duels <b>The House</b> (the class median).</p>
    <p style="font-size:1.1em">Students who want to practice first can open <b>Solo practice</b> on their own: <code>/chapter-12/sort-it-out-practice</code>. No code needed.</p>
    <div class="fld"><label>Rounds</label><div class="chips" id="rds">${[3, 4, 5, 6].map(v => `<button data-v="${v}" aria-pressed="${SET.rounds === v}">${v}</button>`).join("")}</div></div>
    <div class="fld"><label>Seconds per duel</label><div class="chips" id="sec">${[45, 60, 90].map(v => `<button data-v="${v}" aria-pressed="${SET.secs === v}">${v} sec</button>`).join("")}</div></div>`,
  wireSetup: () => { const chips = (id, k) => document.querySelectorAll(`#${id} button`).forEach(b => b.onclick = () => { SET[k] = +b.dataset.v; L.store.set("sortDuelSet", SET); document.querySelectorAll(`#${id} button`).forEach(x => x.setAttribute("aria-pressed", x === b)) }); chips("rds", "rounds"); chips("sec", "secs") },
  newState: () => ({ rounds: SET.rounds, secs: SET.secs, results: {}, pairs: [] }),
  render: hostRender,
  standings: rows
});
else L.player({ game: GAME, name: "Sort <span>It Out</span>", plain: "Sort It Out", joinTitle: "Sort It Out: Competition", joinBlurb: `One on one duels. Type the code on the board and your name. Just practicing? <a href="/chapter-12/sort-it-out-practice">Open Solo practice</a>.`, nameLabel: "Your name", namePH: "First name, last initial", render: playerRender });
})();
