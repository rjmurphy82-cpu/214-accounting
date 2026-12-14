/* ======================================================================
   Hersey Final Exam Study Groups (live, teacher-run)
   Each round, every student picks the two chapter one-pagers that are
   toughest for them (1st and 2nd choice). One click on the board builds
   groups of 3 around those picks: first choices first, then second
   choices, never a chapter a student already worked, and as few repeat
   partners as possible. "Next round" marks each group's chapter as done
   and opens new picks, so the class keeps rotating through the chapters.
   Rounds are saved on the teacher computer by class, so the rotation can
   pick up again the next day with a new game code.
   ====================================================================== */
(function () {
"use strict";
const L = window.L12, { $, esc } = L;
const GAME = "fegroups";
const CHS = [
  ["1", "Accounting in Action", "GAAP, the accounting equation, the financial statements"],
  ["2", "The Recording Process", "Journal entries, T-accounts, the trial balance"],
  ["3", "Adjusting and Closing", "Adjusting entries, depreciation, closing entries"],
  ["4", "Accounting for Retailers", "Buyer and seller entries, discounts, gross profit"],
  ["5", "Inventories", "FIFO, LIFO, weighted average, gross profit"],
  ["6", "Cash and Internal Control", "Bank reconciliation, book-side entries, controls"],
  ["7", "Receivables", "Bad debts, write-offs, notes receivable"],
  ["9", "Current Liabilities", "Note interest, warranty liability"],
  ["10", "Long-Term Liabilities", "Bonds at face, discount and premium, bond prices"],
  ["11", "Corporations: Issuing Stock", "Stock entries, EPS, P/E, dividend yield, book value"],
  ["12", "Statement of Cash Flows", "Build a short statement, indirect method"]
];
const CH = Object.fromEntries(CHS.map(c => [c[0], c]));
const chName = c => CH[c] ? `Chapter ${c}: ${CH[c][1]}` : "Any chapter";
const pdf = c => `/final-exam/one-pagers/chapter-${c}.pdf`;
const norm = n => String(n || "").trim().replace(/\s+/g, " ").toLowerCase();
const ord = k => k === 1 ? "1st" : k === 2 ? "2nd" : "";

/* ---------------- grouping ---------------- */
function sizesFor(n) {
  if (n <= 0) return [];
  if (n <= 4) return [n];
  const k = Math.floor(n / 3), r = n % 3, s = Array(k).fill(3);
  if (r === 1) s[0] = 4;
  else if (r === 2) { if (k >= 2) { s[0] = 4; s[1] = 4 } else s.push(2) }
  return s;
}
/* students: [{pid, a, b, done:[...]}]; pairs: Set of "pidA|pidB" already grouped together */
function makeGroups(students, pairs) {
  const n = students.length; if (!n) return [];
  const sizes = sizesFor(n), S = students;
  const fit = (s, c) => (s.done || []).includes(c) ? -40 : c === s.a ? 10 : c === s.b ? 6 : s.a ? 0 : 4;
  const pairKey = (x, y) => x < y ? x + "|" + y : y + "|" + x;
  function gScore(g) {
    let best = -1e9, bc = null;
    for (const [c] of CHS) { let v = 0; for (const i of g) v += fit(S[i], c); if (v > best || (v === best && g.filter(i => S[i].a === c).length > g.filter(i => S[i].a === bc).length)) { best = v; bc = c } }
    let rep = 0; for (let x = 0; x < g.length; x++) for (let y = x + 1; y < g.length; y++) if (pairs.has(pairKey(S[g[x]].pid, S[g[y]].pid))) rep++;
    return { v: best - 4 * rep, c: bc };
  }
  let bestAll = null;
  for (let restart = 0; restart < 8; restart++) {
    const order = S.map((s, i) => i).sort((i, j) => String(S[i].a || "z").localeCompare(String(S[j].a || "z")) || String(S[i].b || "z").localeCompare(String(S[j].b || "z")) || Math.random() - .5);
    if (restart > 0) for (let k = order.length - 1; k > 0; k--) if (Math.random() < .25) { const j = Math.floor(Math.random() * (k + 1));[order[k], order[j]] = [order[j], order[k]] }
    const G = []; let p = 0; sizes.forEach(z => { G.push(order.slice(p, p + z)); p += z });
    const sc = G.map(gScore);
    for (let it = 0; it < 4000 && G.length > 1; it++) {
      const g1 = Math.floor(Math.random() * G.length); let g2 = Math.floor(Math.random() * (G.length - 1)); if (g2 >= g1) g2++;
      const i1 = Math.floor(Math.random() * G[g1].length), i2 = Math.floor(Math.random() * G[g2].length);
      const a = G[g1][i1], b = G[g2][i2]; G[g1][i1] = b; G[g2][i2] = a;
      const n1 = gScore(G[g1]), n2 = gScore(G[g2]);
      if (n1.v + n2.v >= sc[g1].v + sc[g2].v) { sc[g1] = n1; sc[g2] = n2 } else { G[g1][i1] = a; G[g2][i2] = b }
    }
    const total = sc.reduce((t, x) => t + x.v, 0);
    if (!bestAll || total > bestAll.total) bestAll = { total, groups: G.map((g, k) => ({ ch: sc[k].c, m: g.map(i => S[i].pid) })) };
  }
  return bestAll.groups.sort((x, y) => (+x.ch) - (+y.ch));
}
function bestChapter(students) {
  const fit = (s, c) => (s.done || []).includes(c) ? -40 : c === s.a ? 10 : c === s.b ? 6 : s.a ? 0 : 4;
  let best = -1e9, bc = CHS[0][0];
  for (const [c] of CHS) { const v = students.reduce((t, s) => t + fit(s, c), 0); if (v > best) { best = v; bc = c } }
  return bc;
}

/* ============================== STUDENT iPAD ============================== */
let VIEW = "", SEL = null, EDIT = false;
function show(key, html) { if (VIEW === key) return false; VIEW = key; L.app().innerHTML = html; return true }
function playerRender(st, ctx) {
  const me = ctx.me, rec = ctx.rec || {}, r = st.round || 0, done = ((st.done || {})[me.pid] || []).map(String);
  const doneLine = done.length ? `<p class="muted" style="margin-top:10px">Chapters you've worked: <b>${done.map(c => "Ch " + c).join(", ")}</b></p>` : "";
  if (st.phase === "lobby") return show("lobby", `<div class="panel center"><h1 style="font-size:2.2em">You're in, ${esc(me.name)}!</h1><p style="font-size:1.25em">When your teacher opens the picks, choose the <b>two chapters that are toughest for you</b>. You'll be grouped with classmates who picked the same chapter, and work that chapter's one-pager together.</p></div>`);
  if (st.phase === "pick") {
    const mine = ((rec.p || {})[r]) || null;
    const avail = CHS.filter(c => !done.includes(c[0]));
    if (mine && !EDIT) return show("locked" + r + mine.a + mine.b, `<div class="panel center"><div class="kick">Round ${r} · Locked in</div>
      <div class="gpick"><div><small>1st choice</small><b>${esc(chName(mine.a))}</b></div>${mine.b ? `<div><small>2nd choice</small><b>${esc(chName(mine.b))}</b></div>` : ""}</div>
      <p style="font-size:1.15em">Eyes on the board. Your group shows up here when your teacher makes the groups.</p>
      <div class="acts" style="justify-content:center"><button class="btn sec" id="chg">Change my picks</button></div>${doneLine}</div>`) && ($("#chg").onclick = () => { EDIT = true; SEL = [mine.a, mine.b].filter(Boolean); VIEW = ""; playerRender(st, ctx) });
    if (!SEL || SEL.r !== r) { SEL = []; SEL.r = r }
    SEL = SEL.filter(c => avail.some(x => x[0] === c)); SEL.r = r;
    const need = Math.min(2, avail.length);
    show("pick" + r + "|" + SEL.join(",") + "|" + done.join(","), `<div class="panel"><div class="kick">Round ${r}</div><h1 style="font-size:1.9em;margin-bottom:4px">Which one-pagers are toughest for you?</h1>
      <p style="font-size:1.1em;margin:0">Tap your <b>1st choice</b> (toughest), then your <b>2nd choice</b>. Tap again to undo.</p>
      <div class="gtiles">${avail.map(([c, t, s]) => { const k = SEL.indexOf(c) + 1; return `<button class="gtile ${k ? "on" + k : ""}" data-c="${c}"><span class="gn">${c}</span><span class="gt"><b>${esc(t)}</b><small>${esc(s)}</small></span>${k ? `<span class="gbadge">${ord(k)}</span>` : ""}</button>` }).join("")}</div>
      <div class="acts"><button class="btn" id="lock" ${SEL.length < need ? "disabled" : ""}>Lock in my picks</button></div>${doneLine}</div>`);
    L.app().querySelectorAll(".gtile").forEach(b => b.onclick = () => {
      const c = b.dataset.c, i = SEL.indexOf(c);
      if (i >= 0) SEL.splice(i, 1); else if (SEL.length < 2) SEL.push(c); else SEL[1] = c;
      L.beep(620, .05); VIEW = ""; playerRender(st, ctx);
    });
    $("#lock").onclick = () => { if (SEL.length < need) return; EDIT = false; L.beep(880, .08); ctx.save({ ["p/" + r]: { a: SEL[0], b: SEL[1] || null, t: Date.now() } }); VIEW = ""; playerRender(st, ctx) };
    return;
  }
  if (st.phase === "groups") {
    EDIT = false;
    const gi = (st.groups || []).findIndex(g => g.m.includes(me.pid));
    if (gi < 0) return show("nog" + r, `<div class="panel center"><h1 style="font-size:2em">Groups are set for Round ${r}.</h1><p style="font-size:1.2em">You're not in a group yet. Ask your teacher which group to join.</p>${doneLine}</div>`);
    const g = st.groups[gi], names = st.names || {};
    const mine = ((rec.p || {})[r]) || {}, how = g.ch === mine.a ? "your 1st choice" : g.ch === mine.b ? "your 2nd choice" : "";
    return show("g" + r + gi + g.ch + g.m.join(), `<div class="panel center"><div class="kick">Round ${r} · Group ${gi + 1}</div>
      <h1 style="font-size:2.4em;margin:4px 0">${esc(chName(g.ch))}</h1>${how ? `<p style="font-size:1.1em;margin:0">That was ${how}.</p>` : ""}
      <div class="gmates">${g.m.map(p => `<span class="${p === me.pid ? "me" : ""}">${esc(names[p] || "?")}</span>`).join("")}</div>
      <p style="font-size:1.15em">Sit together and work the <b>Chapter ${esc(g.ch)} one-pager</b>. Talk through every problem until everyone in your group can do it.</p>
      <div class="acts" style="justify-content:center"><a class="btn" href="/final-exam/one-pagers/check?ch=${esc(g.ch)}" target="_blank" rel="noopener">Check answers and hints</a><a class="btn sec" href="${pdf(g.ch)}" target="_blank" rel="noopener">Open the one-pager</a></div><p class="muted" style="margin-top:8px">Stuck? Check an answer, grab a hint, or reveal one piece of the key at a time.</p>${doneLine}</div>`);
  }
  if (st.phase === "end") return show("end", `<div class="panel center"><h1 style="font-size:2.2em">Nice work today.</h1><p style="font-size:1.2em">Keep using the one-pagers and the Hersey Final Exam Review on the site to study.</p>${doneLine}</div>`);
}

/* ============================== TEACHER BOARD ============================== */
const H = L.H;
let SETCLS = L.store.get("fegClass", "1st hour");
const histKey = cls => "fegHist:" + cls;
const getHist = cls => L.store.get(histKey(cls), { done: {}, pairs: [], rounds: 0 });
const nameOf = pid => ((H.recs || {})[pid] || {}).name || (H.state.names || {})[pid] || "?";
function doneOf(pid) {
  const st = H.state, a = ((st.done || {})[pid] || []).map(String), h = ((st.hist || {}).done || {})[norm(nameOf(pid))] || [];
  return [...new Set(a.concat(h.map(String)))];
}
function picksOf(pid) { return (((H.recs || {})[pid] || {}).p || {})[H.state.round] || null }
function syncDone() { const st = H.state, d = { ...(st.done || {}) }; let ch = false; L.active().forEach(p => { const v = doneOf(p.pid); if (JSON.stringify(v) !== JSON.stringify(d[p.pid] || [])) { d[p.pid] = v; ch = true } }); return ch ? d : null }
function namesMap() { const m = { ...(H.state.names || {}) }; L.players().forEach(p => m[p.pid] = p.name); return m }
function pairSet() {
  const st = H.state, ids = Object.fromEntries(L.active().map(p => [norm(p.name), p.pid])), s = new Set();
  ((st.hist || {}).pairs || []).concat(st.pairs || []).forEach(k => { const [a, b] = k.split("|"); const pa = ids[a] || a, pb = ids[b] || b; s.add(pa < pb ? pa + "|" + pb : pb + "|" + pa) });
  return s;
}
function buildGroups() {
  const studs = L.active().map(p => { const k = picksOf(p.pid) || {}; return { pid: p.pid, a: k.a || null, b: k.b || null, done: doneOf(p.pid) } });
  return makeGroups(studs, pairSet());
}
function startRound(r) {
  L.setState({ phase: "pick", round: r, groups: [], names: namesMap(), done: syncDone() || H.state.done || {} });
}
function tally() {
  const t = Object.fromEntries(CHS.map(c => [c[0], [0, 0]]));
  L.active().forEach(p => { const k = picksOf(p.pid); if (k) { if (t[k.a]) t[k.a][0]++; if (k.b && t[k.b]) t[k.b][1]++ } });
  return t;
}
let MOVE = null;
function hostRender(fresh) {
  const st = H.state;
  if (st.phase === "lobby") return L.lobby({
    how: "Students join, then pick the <b>two one-pagers that are toughest for them</b>. You make groups of 3 around their 1st and 2nd choices. Each round, students can't pick a chapter they've already worked.",
    startLabel: `Open Round ${(st.hist || {}).rounds ? ((st.hist.rounds || 0) + 1) : 1} picks`, unit: "student", units: "students", min: 1,
    onStart: () => startRound(((st.hist || {}).rounds || 0) + 1),
    extra: () => (st.hist || {}).rounds ? `<div class="panel"><h3>${esc(st.cls)}: ${st.hist.rounds} round${st.hist.rounds === 1 ? "" : "s"} saved</h3><p class="muted" style="margin:6px 0 0">Students who join with the same name pick up where they left off. They won't see chapters they've already worked.</p></div>` : ""
  });
  if (st.phase === "pick") {
    if (fresh !== true) { const d = syncDone(); if (d) { L.setState({ done: d }); return } }
    const ps = L.active(), t = tally(), locked = ps.filter(p => picksOf(p.pid)).length, max = Math.max(1, ...Object.values(t).map(x => x[0] + x[1]));
    L.head(`Round ${st.round} picks`);
    L.app().innerHTML = `<div class="hostgrid"><div class="panel"><div class="kick">Round ${st.round} · ${esc(st.cls || "")}</div><h1 style="font-size:2.6em;margin:0">Pick your two toughest one-pagers</h1>
      <p style="font-size:1.2em;margin:6px 0 0">Go to <b>${esc(location.host)}/final-exam/groups</b> · code <b class="osw" style="color:var(--red);font-size:1.3em">${H.code}</b></p>
      <div class="osw" style="font-size:3.4em;margin-top:10px">${locked} <span style="font-size:.5em" class="muted">of ${ps.length} locked in</span></div>
      <div class="acts"><button class="btn" id="mk" ${ps.length < 1 ? "disabled" : ""} style="font-size:1.25em">Make groups ▶</button><button class="btn sec" id="qr">Show join code</button><button class="btn sec" id="end">End session</button></div>
      <p class="muted">Anyone who hasn't picked fills in where a group needs a person.</p>
      <div class="gwho">${ps.map(p => `<span class="pill ${picksOf(p.pid) ? "ok" : ""}">${picksOf(p.pid) ? "✓ " : ""}${esc(p.name)}</span>`).join("")}</div></div>
      <div class="panel"><h3 style="font-size:1.4em">Toughest chapters so far</h3><div class="gbar-key"><span class="k1"></span>1st choice <span class="k2"></span>2nd choice</div>
      ${CHS.map(([c, nm]) => { const [a, b] = t[c]; return `<div class="gbar"><span class="gl">Ch ${c} <small>${esc(nm)}</small></span><span class="gtrack"><i class="g1" style="width:${a / max * 100}%"></i><i class="g2" style="width:${b / max * 100}%"></i></span><span class="gc">${a}${b ? " + " + b : ""}</span></div>` }).join("")}</div></div>`;
    $("#mk").onclick = () => L.setState({ phase: "groups", groups: buildGroups(), names: namesMap(), done: syncDone() || st.done || {} });
    $("#qr").onclick = L.showJoinQR;
    $("#end").onclick = endSession;
    return;
  }
  if (st.phase === "groups") {
    const names = namesMap(), G = st.groups || [];
    let first = 0, second = 0, other = 0;
    const tag = (pid, c) => { const k = picksOf(pid) || {}; return c === k.a ? 1 : c === k.b ? 2 : 0 };
    G.forEach(g => g.m.forEach(p => { const k = tag(p, g.ch); k === 1 ? first++ : k === 2 ? second++ : other++ }));
    const grouped = new Set(G.flatMap(g => g.m)), late = L.active().filter(p => !grouped.has(p.pid));
    L.head(`Round ${st.round} groups`);
    L.app().innerHTML = `<div class="panel"><div class="row" style="justify-content:space-between;align-items:flex-end"><div><div class="kick">Round ${st.round} · ${esc(st.cls || "")}</div><h1 style="font-size:2.6em;margin:0">Find your group</h1>
      <p style="font-size:1.15em;margin:4px 0 0">${first} got their 1st choice · ${second} their 2nd${other ? ` · ${other} placed where needed` : ""}. Grab your chapter's one-pager.</p></div>
      <div class="row"><button class="btn" id="nx" style="font-size:1.2em">Next round ▶</button><button class="btn sec" id="re">Reshuffle</button><button class="btn sec" id="back">Back to picks</button><button class="btn sec" id="csv">Download</button><button class="btn sec" id="end">End session</button></div></div>
      ${MOVE ? `<p class="gmove">Moving <b>${esc(names[MOVE] || nameOf(MOVE))}</b>: tap the group to move them to, or <button class="btn sec" id="mvx">Cancel</button></p>` : `<p class="muted" style="margin:8px 0 0">Tap a name to move that student to another group. The chapter updates to fit.</p>`}</div>
      <div class="ggrid">${G.map((g, i) => `<div class="gcard ${MOVE ? "tgt" : ""}" data-g="${i}"><div class="gh"><span class="gnum">${i + 1}</span><span><b>Chapter ${esc(g.ch)}</b><small>${esc((CH[g.ch] || [])[1] || "")}</small></span></div>
        ${g.m.map(p => { const k = tag(p, g.ch); return `<button class="gname ${MOVE === p ? "mv" : ""}" data-p="${p}">${esc(names[p] || nameOf(p))}${k ? `<span class="t${k}">${ord(k)}</span>` : `<span class="t0">fill</span>`}</button>` }).join("")}</div>`).join("")}
      ${late.length ? `<div class="gcard late" data-g="new"><div class="gh"><span class="gnum">+</span><span><b>Not grouped yet</b><small>Joined after groups were made</small></span></div>${late.map(p => `<button class="gname ${MOVE === p.pid ? "mv" : ""}" data-p="${p.pid}">${esc(p.name)}</button>`).join("")}</div>` : ""}</div>`;
    L.app().querySelectorAll(".gname").forEach(b => b.onclick = e => { e.stopPropagation(); MOVE = MOVE === b.dataset.p ? null : b.dataset.p; hostRender(true) });
    L.app().querySelectorAll(".gcard").forEach(c => c.onclick = () => {
      if (!MOVE || c.dataset.g === "new") return;
      const to = +c.dataset.g, NG = G.map(g => ({ ch: g.ch, m: g.m.filter(p => p !== MOVE) }));
      NG[to].m.push(MOVE); MOVE = null;
      const re = NG.filter(g => g.m.length).map(g => ({ ch: bestChapter(g.m.map(p => { const k = picksOf(p) || {}; return { a: k.a || null, b: k.b || null, done: doneOf(p) } })), m: g.m }));
      L.setState({ groups: re });
    });
    const mvx = $("#mvx"); if (mvx) mvx.onclick = () => { MOVE = null; hostRender(true) };
    $("#re").onclick = () => L.setState({ groups: buildGroups() });
    $("#back").onclick = () => L.setState({ phase: "pick", groups: [] });
    $("#csv").onclick = () => download(G, names);
    $("#nx").onclick = nextRound;
    $("#end").onclick = endSession;
    return;
  }
  if (st.phase === "end") {
    L.head("Summary");
    const ps = L.players(), d = st.done || {};
    L.app().innerHTML = `<div class="panel"><div class="row" style="justify-content:space-between"><h1 style="font-size:2.2em">Chapters worked</h1><div class="row"><button class="btn sec" id="csv2">Download</button><button class="btn" id="new">New session</button></div></div>
      <p class="muted">${esc(st.cls || "")}: ${(st.hist || {}).rounds || 0} round${((st.hist || {}).rounds || 0) === 1 ? "" : "s"} saved on this computer. Start a new session for this class tomorrow and everyone picks up where they left off.</p>
      <table class="st" style="margin-top:10px"><tr><th>Student</th><th>Chapters worked</th></tr>${ps.map(p => `<tr><td>${esc(p.name)}</td><td>${(d[p.pid] || doneOf(p.pid)).map(c => "Ch " + c).join(", ") || "None yet"}</td></tr>`).join("")}</table></div>`;
    $("#csv2").onclick = () => { const rows = [["Student", "Chapters worked"]].concat(ps.map(p => [p.name, (d[p.pid] || doneOf(p.pid)).join(" ")])); csv(rows, "study-groups-summary.csv") };
    $("#new").onclick = L.hostErase;
  }
}
function nextRound() {
  const st = H.state, G = st.groups || [];
  if (!G.length) return;
  const names = namesMap(), d = { ...(st.done || {}) }, pairs = (st.pairs || []).slice();
  const hist = getHist(st.cls);
  G.forEach(g => {
    g.m.forEach(p => { d[p] = [...new Set((d[p] || doneOf(p)).concat(g.ch))]; const nk = norm(names[p] || nameOf(p)); hist.done[nk] = [...new Set((hist.done[nk] || []).concat(g.ch))] });
    for (let x = 0; x < g.m.length; x++) for (let y = x + 1; y < g.m.length; y++) {
      const a = norm(names[g.m[x]]), b = norm(names[g.m[y]]), k = a < b ? a + "|" + b : b + "|" + a;
      if (!hist.pairs.includes(k)) hist.pairs.push(k);
      pairs.push(g.m[x] < g.m[y] ? g.m[x] + "|" + g.m[y] : g.m[y] + "|" + g.m[x]);
    }
  });
  hist.rounds = (hist.rounds || 0) + 1;
  L.store.set(histKey(st.cls), hist);
  H.state.hist = hist;
  L.setState({ phase: "pick", round: st.round + 1, groups: [], done: d, pairs, hist, names });
}
function endSession() {
  if (!confirm("End the session? Rounds you finished with Next round are saved for this class.")) return;
  L.setState({ phase: "end" });
}
function csv(rows, file) {
  const t = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([t], { type: "text/csv" })); a.download = file; a.click();
}
function download(G, names) {
  const rows = [["Round", "Group", "Chapter", "Student", "Choice"]];
  G.forEach((g, i) => g.m.forEach(p => { const k = picksOf(p) || {}; rows.push([H.state.round, i + 1, g.ch, names[p] || nameOf(p), g.ch === k.a ? "1st" : g.ch === k.b ? "2nd" : "placed"]) }));
  csv(rows, `study-groups-round-${H.state.round}.csv`);
}

const CLASSES = ["1st hour", "3rd hour", "5th hour", "Other"];
if (L.ROLE === "teacher") L.host({
  game: GAME, name: "Hersey Final Exam <span>Study Groups</span>", plain: "Study Groups", studentPath: "/final-exam/groups", unitCap: "Student", kicker: "Hersey Final Exam Review · Chapter one-pagers",
  setupHTML: () => {
    const h = getHist(SETCLS);
    return `<p style="font-size:1.1em">Each student picks the <b>two chapter one-pagers that are toughest for them</b>. One click makes <b>groups of 3</b> around their 1st and 2nd choices (a group of 4 when the numbers don't divide evenly). Click <b>Next round</b> to mark each group's chapter done and open new picks. Students never get a chapter they've already worked, and repeat partners are kept to a minimum.</p>
    <div class="fld"><label>Class</label><div class="chips" id="cls">${CLASSES.map(c => `<button data-v="${c}" aria-pressed="${c === SETCLS}">${c}</button>`).join("")}</div></div>
    <p id="hinfo" class="muted">${h.rounds ? `${esc(SETCLS)}: ${h.rounds} round${h.rounds === 1 ? "" : "s"} saved on this computer. Students pick up where they left off. <button class="btn sec" id="clr" style="padding:6px 12px;font-size:.9em">Start this class over</button>` : `${esc(SETCLS)}: no rounds saved yet.`}</p>
    <p class="muted">Print the student one-pagers and the answer key before class. Students can also open their chapter's one-pager on the iPad.</p>`;
  },
  wireSetup: () => {
    document.querySelectorAll("#cls button").forEach(b => b.onclick = () => { SETCLS = b.dataset.v; L.store.set("fegClass", SETCLS); location.reload() });
    const c = $("#clr"); if (c) c.onclick = () => { if (confirm(`Clear every saved round for ${SETCLS}?`)) { L.store.del(histKey(SETCLS)); location.reload() } };
  },
  newState: () => ({ cls: SETCLS, hist: getHist(SETCLS), round: 0, groups: [], done: {}, pairs: [], names: {} }),
  render: hostRender,
  standings: () => L.players().map(p => ({ name: p.name, line: (doneOf(p.pid) || []).map(c => "Ch " + c).join(", ") || "None", sub: "" }))
});
else L.player({ game: GAME, name: "Hersey Final Exam <span>Study Groups</span>", plain: "Study Groups", joinTitle: "Hersey Final Exam Study Groups", joinBlurb: "Type the code on the board and your name. Use the same name every day so your chapters carry over.", nameLabel: "Your name", namePH: "First name, last initial", render: playerRender });

window.__FEG = { makeGroups, sizesFor, CHS };
})();
