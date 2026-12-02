/* ======================================================================
   Operating Showdown (Chapter 12, Kahoot-style live review)
   The board shows one question at a time with four colored answers.
   Every student answers on their own iPad. Right answers score up to
   1,000 points (faster = more, never below 500), plus a streak bonus of
   +100 per answer in a row (max +500). Wrong answers score 0.
   After each question: answer counts and the why, then a leaderboard.
   Ends with the Top 5 reveal.
   Indirect method only (no direct method questions).
   ====================================================================== */
(function () {
"use strict";
const L = window.L12, { $, esc, comma } = L;
const GAME = "showdown";
const SH = [
  '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4 37 35H3z" fill="#fff"/></svg>',
  '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3 37 20 20 37 3 20z" fill="#fff"/></svg>',
  '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="#fff"/></svg>',
  '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="5" y="5" width="30" height="30" fill="#fff"/></svg>'];
const Q = [
  { q: "What does the operating activities section show?", a: ["Cash spent on long-term assets", "Cash from the company's day-to-day business", "Cash from loans and owners", "Total net income for the year"], c: 1, w: "Operating = cash from running the core business: customers, suppliers, employees, taxes." },
  { q: "Which of these is an operating activity?", a: ["Buying a delivery truck", "Issuing common stock", "Collecting cash from customers", "Paying a dividend"], c: 2, w: "Customer collections are core business cash. The truck is investing; stock and dividends are financing." },
  { q: "Under the indirect method, the operating section starts with...", a: ["Net income", "Cash collected from customers", "Beginning cash balance", "Total revenue"], c: 0, w: "The indirect method starts with net income and adjusts it to get to cash." },
  { q: "Depreciation expense of $8,000 is shown how?", a: ["Subtracted from net income", "Reported in investing", "Not shown at all", "Added back to net income"], c: 3, w: "Depreciation lowered net income but used no cash, so add it back." },
  { q: "Accounts Receivable increased by $5,000. The adjustment is...", a: ["Add $5,000", "Subtract $5,000", "Report in financing", "No adjustment"], c: 1, w: "Sales were recorded but customers haven't paid. Current asset up: subtract." },
  { q: "Accounts Payable increased by $3,000. The adjustment is...", a: ["Add $3,000", "Subtract $3,000", "Report in investing", "No adjustment"], c: 0, w: "Expenses were recorded but not paid yet, so you kept the cash. Current liability up: add." },
  { q: "Inventory decreased by $4,000. The adjustment is...", a: ["Subtract $4,000", "Report in investing", "Add $4,000", "No adjustment"], c: 2, w: "You sold inventory you had already paid for. Current asset down: add." },
  { q: "Prepaid Insurance increased by $1,200. The adjustment is...", a: ["Add $1,200", "Report in financing", "No adjustment", "Subtract $1,200"], c: 3, w: "You paid cash for insurance not yet expensed. Current asset up: subtract." },
  { q: "Unearned Revenue increased by $2,000. The adjustment is...", a: ["Subtract $2,000", "Add $2,000", "Report in financing", "No adjustment"], c: 1, w: "Customers paid before you earned it. Current liability up: add." },
  { q: "Salaries Payable decreased by $2,500. The adjustment is...", a: ["Subtract $2,500", "Add $2,500", "Report in financing", "No adjustment"], c: 0, w: "You paid off salaries owed from before. Current liability down: subtract." },
  { q: "A $1,500 gain on the sale of equipment is shown how?", a: ["Added to net income", "Not adjusted", "Subtracted from net income", "Moved to financing"], c: 2, w: "The cash from the sale belongs in investing. Subtract the gain so it isn't counted twice." },
  { q: "A $900 loss on the sale of equipment is shown how?", a: ["Subtracted from net income", "Added back to net income", "Reported in financing", "Not adjusted"], c: 1, w: "The loss lowered net income but didn't use any cash. Add it back." },
  { q: "Under U.S. GAAP, interest PAID on a bank loan is...", a: ["Financing", "Investing", "Not reported", "Operating"], c: 3, w: "Interest expense is inside net income, so interest paid is operating. Repaying the loan principal is financing." },
  { q: "Paying back the principal on a 5-year bank loan is...", a: ["Operating", "Financing", "Investing", "Not reported"], c: 1, w: "Borrowing and repaying principal are financing." },
  { q: "Dividends PAID to stockholders are...", a: ["Operating", "Investing", "Financing", "Not reported"], c: 2, w: "Dividends are a payment to owners: financing. They never touch net income." },
  { q: "Under U.S. GAAP, interest and dividends RECEIVED are...", a: ["Operating", "Investing", "Financing", "Not reported"], c: 0, w: "They are revenue inside net income, so they are operating." },
  { q: "Net income $50,000. Depreciation $10,000. A/R increased $6,000. A/P increased $4,000. Net cash from operating activities?", a: ["$46,000", "$54,000", "$58,000", "$70,000"], c: 2, x: 1, w: "50,000 + 10,000 − 6,000 + 4,000 = $58,000" },
  { q: "Net income $30,000. A/R decreased $3,000. Inventory increased $7,000. Wages Payable decreased $2,000. Net cash from operating activities?", a: ["$24,000", "$36,000", "$28,000", "$22,000"], c: 0, x: 1, w: "30,000 + 3,000 − 7,000 − 2,000 = $24,000" },
  { q: "A company reports a big profit but NEGATIVE operating cash flow. Most likely cause?", a: ["Large depreciation expense", "Large increase in Accounts Payable", "Large increase in Accounts Receivable", "Issuing bonds"], c: 2, w: "Sales were booked but customers haven't paid: profit on paper, no cash. Depreciation and A/P increases would RAISE operating cash." },
  { q: "Quick rule: an INCREASE in a current asset (other than cash) is...", a: ["Added to net income", "Subtracted from net income", "Reported in investing", "Ignored"], c: 1, w: "Current asset up: subtract. Current liability up: add." }
];
const N = Q.length;
const qOf = (st, k) => Q[(st.order || [])[k]];
const durOf = (st, k) => (qOf(st, k).x ? 2 : 1) * st.secs * 1000;
const tile = (k, text, extra) => `<div class="kt k${k + 1} ${extra || ""}">${SH[k]}<span class="tx">${esc(text)}</span></div>`;

// score a player's record against every revealed question
function tally(st, rec) {
  let score = 0, streak = 0, right = 0, gain = 0, ok = false;
  const past = st.past || [];
  for (let k = 0; k < past.length; k++) {
    const p = past[k]; if (!p) continue;
    const q = qOf(st, k), a = ((rec && rec.a) || {})[k];
    ok = !!(a && a.c === q.c && a.t <= p[1] + 600);
    if (ok) {
      streak++; right++;
      const rt = Math.min(1, Math.max(0, (a.t - p[0]) / (p[1] - p[0])));
      gain = Math.round(1000 * (1 - rt / 2)) + Math.min(500, (streak - 1) * 100);
    } else { streak = 0; gain = 0 }
    score += gain;
  }
  return { score, streak, right, gain, ok };
}

/* ============================== STUDENT iPAD ============================== */
let VIEW = "", TICK = null;
function show(key, html) { if (VIEW === key) return false; VIEW = key; L.app().innerHTML = html; return true }
function rerender() { VIEW = ""; if (L.P.state) playerRender(L.P.state, CTX) }
let CTX = null;
function playerRender(st, ctx) {
  CTX = ctx; const rec = ctx.rec || {}, me = ctx.me;
  clearInterval(TICK);
  if (st.phase === "lobby") return show("lobby", `<div class="panel center"><h1 style="font-size:2.2em">You're in, ${esc(me.name)}!</h1><p style="font-size:1.25em">${N} questions on the operating activities section. Faster right answers score more points, and answer streaks earn a bonus.</p><p style="font-size:1.2em"><b>Eyes on the board.</b></p></div>`);
  if (st.phase === "q") {
    const k = st.k, q = qOf(st, k), now = L.SNOW(), mine = (rec.a || {})[k];
    const head = `<div class="row" style="justify-content:space-between;margin-bottom:8px"><span class="pill">Question ${k + 1} of ${N}</span><span class="osw" id="clk" style="font-size:1.6em"></span></div>`;
    if (now < st.s) {
      show("pre" + k + st.s, `${head}<div class="card12 center"><div class="bigq">${esc(q.q)}</div><p class="muted" style="font-size:1.2em;margin-top:14px">Read the question. Answers open in <b class="osw" id="pre"></b></p></div>`);
      TICK = setInterval(() => { const l = st.s - L.SNOW(), el = $("#pre"); if (l <= 0) return rerender(); if (el) el.textContent = Math.ceil(l / 1000) }, 150);
      return;
    }
    if (mine) return show("in" + k + st.s, `${head}<div class="card12 center"><div class="kick">Locked in</div>${tile(mine.c, q.a[mine.c], "solo")}<p style="font-size:1.25em;margin-top:14px">Waiting for everyone else...</p></div>`);
    if (now > st.e) return show("late" + k + st.s, `<div class="panel center"><h1 style="font-size:2.2em">Time's up!</h1><p style="font-size:1.2em">Eyes on the board.</p></div>`);
    if (show("q" + k + st.s, `${head}<div class="tbar"><i id="bar" style="width:100%"></i></div><div class="card12"><div class="bigq" style="font-size:1.6em">${esc(q.q)}</div>
        <div class="kgrid">${q.a.map((t, i) => `<button class="kt k${i + 1}" data-c="${i}">${SH[i]}<span class="tx">${esc(t)}</span></button>`).join("")}</div></div>`)) {
      L.app().querySelectorAll("[data-c]").forEach(b => b.onclick = () => {
        if ((ctx.rec.a || {})[k] || L.SNOW() > st.e) return;
        const v = { c: +b.dataset.c, t: L.SNOW() };
        L.beep(740, .08); ctx.save({ ["a/" + k]: v }).then(() => { }); rerender();
      });
    }
    TICK = setInterval(() => { const l = (st.e - L.SNOW()) / 1000, el = $("#clk"), bar = $("#bar"); if (el) el.textContent = Math.max(0, Math.ceil(l)); if (bar) bar.style.width = Math.max(0, Math.min(100, l * 1000 / (st.e - st.s) * 100)) + "%"; if (l <= 0) rerender() }, 200);
    return;
  }
  const t = tally(st, rec), r = (st.res || {})[me.pid];
  const score = r ? r[0] : t.score, rank = r ? r[1] : null;
  if (st.phase === "end") return show("end" + score, `<div class="panel center"><div class="kick">Final</div><h1 style="font-size:2.4em">${comma(score)} points</h1>${rank ? `<p style="font-size:1.4em">You finished <b>#${rank}</b></p>` : ""}<p style="font-size:1.15em">${t.right} of ${N} right</p><p style="font-size:1.2em"><b>Eyes on the board.</b></p></div>`);
  // reveal or board
  const k = st.k, q = qOf(st, k), mine = (rec.a || {})[k], ok = t.ok && mine;
  show("res" + k + st.phase + score, `<div class="panel center ${ok ? "kok" : "kno"}"><div class="kick" style="color:inherit">Question ${k + 1} of ${N}</div>
     <h1 style="font-size:2.6em;margin:6px 0">${ok ? "Correct!" : mine ? "Not this time" : "No answer"}</h1>
     ${ok ? `<div class="osw" style="font-size:2em">+${comma(t.gain)}${t.streak > 1 ? ` <span class="streak">Streak ${t.streak}</span>` : ""}</div>` : ""}</div>
    <div class="card12">${!ok ? `<div class="kick">Right answer</div>${tile(q.c, q.a[q.c], "solo")}` : ""}<p style="font-size:1.2em;margin:12px 0 0">${esc(q.w)}</p></div>
    <div class="panel center" style="margin-top:16px"><span style="font-size:1.3em">Score <b class="osw" style="font-size:1.4em">${comma(score)}</b>${rank ? ` &nbsp;·&nbsp; Rank <b class="osw" style="font-size:1.4em">#${rank}</b>` : ""}</span></div>`);
}

/* ============================== TEACHER ============================== */
let HT = null, REV = false;
function rows(st) {
  st = st || L.H.state;
  const r = L.active().map(p => { const t = tally(st, p); return { pid: p.pid, name: p.name, score: t.score, right: t.right, gain: t.gain, ok: t.ok, streak: t.streak } });
  r.sort((a, b) => b.score - a.score || b.right - a.right || a.name.localeCompare(b.name));
  return L.rankRows(r.map(x => ({ ...x, line: `${comma(x.score)} pts`, sub: `${x.right} of ${N} right` })), x => x.score);
}
function answered(k) { return L.active().filter(p => (p.a || {})[k]) }
function openQ(k) { REV = false; const st = L.H.state, s = L.SNOW() + 5000; L.setState({ phase: "q", k, s, e: s + durOf({ ...st }, k) }) }
async function reveal() {
  if (REV) return; REV = true; clearInterval(HT);
  try { const v = await L.H.N.get(`games/${L.H.code}/players`); if (v) L.H.recs = v } catch (e) { }
  const st = L.H.state, past = (st.past || []).slice(); past[st.k] = [st.s, st.e];
  const next = { ...st, past }, res = {};
  rows(next).forEach(x => res[x.pid] = [x.score, x.rank]);
  L.beep(880, .25); setTimeout(() => L.beep(660, .35), 260);
  L.setState({ phase: "reveal", past, res });
}
function hostRender(fresh) {
  const st = L.H.state;
  if (L.H.view === "finale" || L.H.view === "standings") { if (!fresh) return }
  if (st.phase === "end") { clearInterval(HT); if (fresh) L.finale("Operating Showdown · Top 5", () => L.setState({ phase: "board" })); return }
  L.stopFireworks(); L.H.view = "";
  if (st.phase === "lobby") { clearInterval(HT); return L.lobby({ how: `<b>Everyone on their own iPad.</b> Type your name. ${N} questions: faster right answers score more, and streaks earn a bonus.`, startLabel: "Start", unit: "player", units: "players", onStart: () => openQ(0) }) }
  if (st.phase === "q") return hostQ(fresh);
  clearInterval(HT);
  if (!fresh && L.app().querySelector("#lb,#nx")) return;
  if (st.phase === "reveal") return hostReveal();
  return hostBoard();
}
function bar(k, st) {
  const ps = L.active(), n = answered(k).length;
  return `${n} of ${ps.length} answered`;
}
function hostQ(fresh) {
  const st = L.H.state, k = st.k, q = qOf(st, k);
  if (!fresh && $("#cnt")) { $("#cnt").textContent = bar(k, st); return }
  clearInterval(HT); L.head(`Question ${k + 1} of ${N}`);
  L.app().innerHTML = `<div class="kq"><div class="bigq center">${esc(q.q)}</div></div>
    <div class="row" style="justify-content:space-between;margin:14px 0"><div class="kclock" id="tm"></div><div class="osw" id="cnt" style="font-size:1.6em">${bar(k, st)}</div>
      <div class="row"><button class="btn" id="rv">Reveal now</button><button class="btn sec" id="more">+10 sec</button><button class="btn sec" id="qrb">Join QR</button></div></div>
    <div class="kgrid kbig">${q.a.map((t, i) => tile(i, t)).join("")}</div>`;
  $("#rv").onclick = reveal;
  $("#more").onclick = () => L.setState({ e: Math.max(L.SNOW(), L.H.state.e) + 10000 });
  $("#qrb").onclick = L.showJoinQR;
  const paint = () => {
    const s = L.H.state; if (s.phase !== "q") return clearInterval(HT);
    const el = $("#tm"); if (!el) return; const now = L.SNOW();
    if (now < s.s) { el.textContent = Math.ceil((s.s - now) / 1000); el.classList.add("pre"); return }
    el.classList.remove("pre");
    const left = (s.e - now) / 1000; el.textContent = Math.max(0, Math.ceil(left)); el.classList.toggle("low", left <= 5);
    const ps = L.active();
    if (left <= 0 || (ps.length && answered(s.k).length >= ps.length)) setTimeout(reveal, 600);
  };
  paint(); HT = setInterval(paint, 200);
}
function hostReveal() {
  const st = L.H.state, k = st.k, q = qOf(st, k), ps = L.active();
  const cnt = [0, 0, 0, 0]; ps.forEach(p => { const a = (p.a || {})[k]; if (a && a.t <= st.e + 600) cnt[a.c]++ });
  const max = Math.max(1, ...cnt), right = cnt[q.c];
  L.head(`Question ${k + 1} of ${N} · Answer`);
  L.app().innerHTML = `<div class="kq"><div class="bigq center">${esc(q.q)}</div></div>
    <div class="kbars">${cnt.map((n, i) => `<div class="kb"><div class="kbn osw">${n}${i === q.c ? " ✓" : ""}</div><div class="kbf k${i + 1}" style="height:${Math.round(n / max * 100)}%"></div><div class="kbs k${i + 1}">${SH[i]}</div></div>`).join("")}</div>
    <div class="kgrid kbig shown">${q.a.map((t, i) => tile(i, t, i === q.c ? "yes" : "no")).join("")}</div>
    <div class="okbox" style="font-size:1.3em"><b>${right} of ${ps.length} got it.</b> ${esc(q.w)}</div>
    <div class="acts" style="justify-content:flex-end"><button class="btn sec" id="end">End game now</button><button class="btn" id="lb">Leaderboard ▶</button></div>`;
  $("#lb").onclick = () => L.setState({ phase: "board" });
  $("#end").onclick = () => L.endNow();
}
function hostBoard() {
  const st = L.H.state, k = st.k, last = k + 1 >= N, rr = rows();
  L.head(`Leaderboard after ${k + 1} of ${N}`);
  L.app().innerHTML = `<div class="panel" style="max-width:1100px;margin:10px auto"><div class="kick">After question ${k + 1} of ${N}</div><h1 style="font-size:2.6em;margin-bottom:10px">Leaderboard</h1>
    ${rr.slice(0, 5).map(t => `<div class="klead"><span class="r">${t.rank}</span><span class="n">${esc(t.name)}</span>${t.ok ? `<span class="g">+${comma(t.gain)}${t.streak > 2 ? ` · streak ${t.streak}` : ""}</span>` : `<span class="g"></span>`}<span class="s osw">${comma(t.score)}</span></div>`).join("") || `<p class="muted">No players yet.</p>`}
    <div class="acts" style="justify-content:flex-end"><button class="btn sec" id="stand">All standings</button><button class="btn sec" id="end">End game now</button><button class="btn" id="nx">${last ? "Final standings ▶" : `Question ${k + 2} ▶`}</button></div></div>`;
  $("#nx").onclick = () => last ? L.setState({ phase: "end" }) : openQ(k + 1);
  $("#stand").onclick = () => L.standingsView();
  $("#end").onclick = () => L.endNow();
}

let SET = L.store.get("showSet", { secs: 20, mix: false });
if (L.ROLE === "teacher") L.host({
  game: GAME, name: "Operating <span>Showdown</span>", plain: "Operating Showdown", studentPath: "/chapter-12/showdown", unitCap: "Player",
  setupHTML: () => `<p style="font-size:1.1em">Kahoot-style review of the operating activities section (indirect method). ${N} questions go up on the board one at a time with four colored answers, and every student answers on their own iPad. Right answers score up to 1,000 points (faster scores more, never below 500), plus +100 for each answer in a row (up to +500). Wrong answers score 0. After each question the board shows how the class answered and why, then the top 5.</p>
    <div class="fld"><label>Time per question (the two calculation questions get double)</label><div class="chips" id="secs">${[15, 20, 30].map(v => `<button data-v="${v}" aria-pressed="${SET.secs === v}">${v} sec</button>`).join("")}</div></div>
    <div class="fld"><label>Question order</label><div class="chips" id="mix"><button data-v="0" aria-pressed="${!SET.mix}">In order</button><button data-v="1" aria-pressed="${SET.mix}">Shuffled</button></div></div>`,
  wireSetup: () => {
    document.querySelectorAll("#secs button").forEach(b => b.onclick = () => { SET.secs = +b.dataset.v; L.store.set("showSet", SET); document.querySelectorAll("#secs button").forEach(x => x.setAttribute("aria-pressed", x === b)) });
    document.querySelectorAll("#mix button").forEach(b => b.onclick = () => { SET.mix = b.dataset.v === "1"; L.store.set("showSet", SET); document.querySelectorAll("#mix button").forEach(x => x.setAttribute("aria-pressed", x === b)) });
  },
  newState: () => { const idx = Q.map((_, i) => i); return { secs: SET.secs, order: SET.mix ? L.shuffle(Math.random, idx) : idx, past: [] } },
  render: hostRender,
  standings: () => rows()
});
else L.player({ game: GAME, name: "Operating <span>Showdown</span>", plain: "Operating Showdown", joinTitle: "Operating Showdown", joinBlurb: "Type the code on the board and your name.", nameLabel: "Your name", namePH: "First name, last initial", render: playerRender });
})();
