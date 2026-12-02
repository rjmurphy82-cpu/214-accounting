/* ======================================================================
   Sort It Out (Chapter 12 warmup / review race)
   Every student (or pair) on an iPad races the same 32 cards in their own
   shuffled order.
     Round 1 (20 cards): Operating, Investing, Financing or Non-cash?
     Round 2 (12 cards): indirect method: ADD or SUBTRACT from net income?
   Right = 100 points x streak multiplier (x2 at 3 in a row, x3 at 6).
   Wrong = 0 points and a short pause to read why. Nothing is taken away.
   The board shows a live leaderboard, then the 5 most-missed cards for a
   quick reteach, then the 5th-to-1st reveal.
   ====================================================================== */
(function () {
"use strict";
const L = window.L12, { $, esc, comma } = L;
const GAME = "sortitout";
const R1 = [
  ["o1", "Collected cash from customers", "o", "Selling your product is day-to-day business."],
  ["o2", "Paid employee wages", "o", "Paying workers is part of running the business."],
  ["o3", "Paid suppliers for inventory", "o", "Buying what you sell is part of running the business."],
  ["o4", "Paid income taxes", "o", "Taxes are an operating cash outflow."],
  ["o5", "Paid interest on a bank loan", "o", "Trap! Interest paid is OPERATING under U.S. rules. Only repaying the loan principal is financing."],
  ["o6", "Received a cash dividend on stock the company owns in another company", "o", "Trap! Dividends RECEIVED are operating. Dividends PAID are financing."],
  ["o7", "Received interest on a note receivable", "o", "Interest received is operating."],
  ["i1", "Bought new equipment for cash", "i", "Buying a long-term asset is investing."],
  ["i2", "Sold an old delivery truck for cash", "i", "Selling a long-term asset is investing."],
  ["i3", "Bought shares of another company's stock as an investment", "i", "Buying an investment is investing."],
  ["i4", "Loaned $10,000 to another company", "i", "Making a loan to someone else is investing."],
  ["i5", "Collected the principal on a loan made to another company", "i", "Collecting loan principal is investing. The interest on it would be operating."],
  ["f1", "Issued common stock for cash", "f", "Raising money from owners is financing."],
  ["f2", "Paid a cash dividend to stockholders", "f", "Paying the owners is financing."],
  ["f3", "Borrowed money from the bank on a note payable", "f", "Borrowing from lenders is financing."],
  ["f4", "Repaid the principal on a bank loan", "f", "Paying back lenders is financing."],
  ["f5", "Bought back its own stock (treasury stock)", "f", "Paying owners to buy back shares is financing."],
  ["n1", "Issued common stock in exchange for land", "n", "No cash changed hands. It's reported in a separate schedule of non-cash activities."],
  ["n2", "Converted preferred stock into common stock", "n", "One kind of stock swapped for another, no cash."],
  ["n3", "Paid off bonds by issuing common stock", "n", "The debt was retired with stock, not cash."]
].map(([id, t, a, why]) => ({ id, t, a, why, rd: 1 }));
const R2 = [
  ["a1", "Depreciation expense", "add", "A non-cash expense: add it back."],
  ["a2", "Accounts Receivable increased", "sub", "Asset up: subtract. Sales you haven't collected yet."],
  ["a3", "Accounts Receivable decreased", "add", "Asset down: add. You collected old sales."],
  ["a4", "Inventory increased", "sub", "Asset up: subtract. Cash went into inventory still on the shelf."],
  ["a5", "Inventory decreased", "add", "Asset down: add. You sold inventory you'd already paid for."],
  ["a6", "Prepaid Expenses increased", "sub", "Asset up: subtract. You paid in advance."],
  ["a7", "Accounts Payable increased", "add", "Liability up: add. You haven't paid yet, so you kept the cash."],
  ["a8", "Accounts Payable decreased", "sub", "Liability down: subtract. You paid off old bills."],
  ["a9", "Wages Payable increased", "add", "Liability up: add. Wages owed but not paid yet."],
  ["a10", "Income Taxes Payable decreased", "sub", "Liability down: subtract. You paid off old taxes."],
  ["a11", "Gain on sale of equipment", "sub", "Take gains out: the cash from the sale belongs in investing."],
  ["a12", "Loss on sale of equipment", "add", "Add losses back: the loss didn't use any cash."]
].map(([id, t, a, why]) => ({ id, t, a, why, rd: 2 }));
const ALL = [...R1, ...R2], BYID = Object.fromEntries(ALL.map(c => [c.id, c]));
const NAMES = { o: "Operating", i: "Investing", f: "Financing", n: "Non-cash", add: "ADD", sub: "SUBTRACT" };
const mult = s => s >= 6 ? 3 : s >= 3 ? 2 : 1;

/* ============================== STUDENT iPAD ============================== */
let VIEW = "", BUSY = false, PEND = null, SAVET = 0, TICK = null, CTX = null;
function show(key, html) { if (VIEW === key) return false; VIEW = key; L.app().innerHTML = html; return true }
function deck(pid) { const r = L.rng(L.hashStr(pid + "sort")); return [...L.shuffle(r, R1), ...L.shuffle(r, R2)].map(c => c.id) }
function flush() { if (!PEND || !CTX) return; const p = PEND; PEND = null; SAVET = Date.now(); CTX.save(p) }
function queue(patch, now) { PEND = { ...(PEND || {}), ...patch }; if (now || Date.now() - SAVET > 1500) flush(); else setTimeout(flush, 1600) }
function playerRender(st, ctx) {
  CTX = ctx; const rec = ctx.rec;
  if (st.phase === "lobby") return show("lobby", `<div class="panel center"><h1 style="font-size:2.2em">You're in, ${esc(ctx.me.name)}!</h1><p style="font-size:1.25em">32 cards. Round 1: which section of the statement? Round 2: add or subtract? Streaks multiply your points.</p></div>`);
  const over = st.phase !== "race" || L.SNOW() > st.endAt || rec.doneAt;
  if (over) { clearInterval(TICK); if (st.phase === "race" && !rec.doneAt && L.SNOW() > st.endAt) queue({ doneAt: st.endAt }, true);
    return show("over" + st.phase + (rec.score || 0), `<div class="panel center"><h1 style="font-size:2.2em">${rec.n >= ALL.length ? "All 32 sorted!" : st.phase === "lobby" ? "" : "Time!"}</h1><p style="font-size:1.4em">Score: <b class="osw">${comma(rec.score || 0)}</b></p><p style="font-size:1.15em">${rec.right || 0} of ${rec.n || 0} right · best streak ${rec.best || 0}</p><p style="font-size:1.2em"><b>Eyes on the board.</b></p></div>`) }
  if (L.SNOW() < st.startAt) { const k = "cd" + st.startAt; if (show(k, `<div class="cd"><div><div class="n" id="cdn"></div><div class="s">GET READY</div></div></div>`)) { clearInterval(TICK); TICK = setInterval(() => { const left = st.startAt - L.SNOW(), el = $("#cdn"); if (left <= 0) { clearInterval(TICK); VIEW = ""; playerRender(L.P.state, ctx); return } if (el) el.textContent = Math.ceil(left / 1000) }, 100) } return }
  if (BUSY) return;
  const d = deck(ctx.me.pid), i = rec.n || 0, c = BYID[d[i]];
  const streak = rec.streak || 0;
  if (!show("card" + i + st.startAt, `<div class="row" style="justify-content:space-between;margin-bottom:10px"><span class="pill">Score <b class="osw" style="font-size:1.25em" id="sc">${comma(rec.score || 0)}</b></span><span class="osw" id="clk" style="font-size:1.6em"></span>${streak >= 3 ? `<span class="streak">Streak ${streak} · x${mult(streak)}</span>` : `<span class="pill">Card ${i + 1} of ${ALL.length}</span>`}</div>
     <div class="tbar"><i id="bar" style="width:100%"></i></div>
     <div class="card12"><div class="kick">${c.rd === 1 ? "Round 1 · Which section?" : "Round 2 · Indirect method: adjust net income how?"}</div>
     <div class="bigq" style="margin:10px 0 4px;min-height:2.3em">${esc(c.t)}</div>
     ${c.rd === 1 ? `<div class="choice c4"><button class="b-o" data-a="o">Operating</button><button class="b-i" data-a="i">Investing</button><button class="b-f" data-a="f">Financing</button><button class="b-n" data-a="n">Non-cash<small>no cash changed hands</small></button></div>`
      : `<div class="choice c2"><button class="b-add" data-a="add">ADD</button><button class="b-sub" data-a="sub">SUBTRACT</button></div>`}
     <div id="fb"></div></div>`)) return;
  clearInterval(TICK);
  TICK = setInterval(() => { const left = (st.endAt - L.SNOW()) / 1000, el = $("#clk"), b = $("#bar"); if (el) el.textContent = L.mmss(left); if (b) b.style.width = Math.max(0, Math.min(100, left / ((st.endAt - st.startAt) / 1000) * 100)) + "%"; if (left <= 0) { clearInterval(TICK); VIEW = ""; playerRender(L.P.state, ctx) } }, 250);
  L.app().querySelectorAll("[data-a]").forEach(b => b.onclick = () => {
    if (BUSY) return; BUSY = true; L.app().querySelectorAll("[data-a]").forEach(x => x.disabled = true);
    const ok = b.dataset.a === c.a, n = i + 1;
    if (ok) {
      const s = streak + 1, pts = 100 * mult(s);
      Object.assign(rec, { n, right: (rec.right || 0) + 1, streak: s, best: Math.max(rec.best || 0, s), score: (rec.score || 0) + pts });
      L.beep(s >= 3 ? 990 : 880, .1);
      $("#fb").innerHTML = `<div class="okbox" style="padding:8px 14px"><b>+${pts}</b>${mult(s) > 1 ? ` (x${mult(s)} streak)` : ""}. ${esc(c.why)}</div>`;
    } else {
      Object.assign(rec, { n, streak: 0, miss: { ...(rec.miss || {}), [c.id]: 1 } });
      L.beep(220, .2); b.style.opacity = .45;
      $("#fb").innerHTML = `<div class="nobox"><b>It's ${NAMES[c.a]}.</b> ${esc(c.why)}</div>`;
    }
    const done = n >= ALL.length;
    if (done) rec.doneAt = L.SNOW();
    const patch = { n: rec.n, right: rec.right || 0, streak: rec.streak, best: rec.best || 0, score: rec.score || 0, at: L.SNOW() };
    if (!ok) patch["miss/" + c.id] = 1; if (done) patch.doneAt = rec.doneAt;
    queue(patch, done);
    setTimeout(() => { BUSY = false; VIEW = ""; playerRender(L.P.state, ctx) }, ok ? 900 : 2600);
  });
}

/* ============================== TEACHER ============================== */
let HT = null;
function rows() {
  const r = L.active().map(p => ({ pid: p.pid, name: p.name, score: p.score || 0, n: p.n || 0, right: p.right || 0, best: p.best || 0, done: p.doneAt || 0, at: p.at || 0 }));
  r.sort((a, b) => b.score - a.score || b.right - a.right || (a.done || a.at || 9e15) - (b.done || b.at || 9e15) || a.name.localeCompare(b.name));
  return L.rankRows(r.map(x => ({ ...x, line: `${comma(x.score)} pts`, sub: `${x.right} of ${x.n} right · best streak ${x.best}` })), x => x.score + "|" + x.right);
}
function missed() {
  const cnt = {}; L.active().forEach(p => Object.keys(p.miss || {}).forEach(id => cnt[id] = (cnt[id] || 0) + 1));
  return Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, n]) => ({ c: BYID[id], n }));
}
function hostRender(fresh) {
  const st = L.H.state;
  if (L.H.view === "finale" || L.H.view === "standings") { if (!fresh) return }
  if (st.phase === "end") { clearInterval(HT); if (fresh) L.finale("Sort It Out · Top 5 scores", () => L.setState({ phase: "review" })); return }
  L.stopFireworks(); L.H.view = "";
  if (st.phase === "lobby") { clearInterval(HT); return L.lobby({ how: `<b>Everyone on an iPad</b> (or pairs sharing one). Type your name. Same 32 cards for everyone, each in their own order.`, startLabel: `Start the race (${st.mins} min)`, unit: "player", units: "players", onStart: () => { const s = L.SNOW() + 5000; L.setState({ phase: "race", startAt: s, endAt: s + st.mins * 60000 }) } }) }
  if (st.phase === "race") return hostRace(fresh);
  clearInterval(HT); return hostReview();
}
function hostRace(fresh) {
  const st = L.H.state, ps = L.active(), done = ps.filter(p => p.doneAt).length, rr = rows();
  const board = () => `<h3 style="font-size:1.5em">Leaderboard</h3>${rr.slice(0, 10).map(t => `<div class="lead"><span class="r">${t.rank}</span><span class="n">${esc(t.name)}</span><span class="rec">${comma(t.score)}</span><span class="c">${t.n}/${ALL.length}</span></div>`).join("") || `<p class="muted">Waiting for the first card...</p>`}`;
  if (!fresh && $("#lb")) { $("#lb").innerHTML = board(); $("#dn").textContent = `${done} of ${ps.length} finished`; return }
  clearInterval(HT); L.head("Race");
  L.app().innerHTML = `<div class="hostgrid"><div class="panel center"><div class="kick">Sort It Out</div><div class="htimer" id="tm"></div><div class="osw" id="dn" style="font-size:1.5em">${done} of ${ps.length} finished</div>
      <p style="font-size:1.2em">Round 1: <b>Operating, Investing, Financing or Non-cash?</b><br>Round 2: <b>add or subtract</b> from net income?</p>
      <div class="acts" style="justify-content:center"><button class="btn" id="stop">Stop the race ▶</button><button class="btn sec" id="more">+1 min</button><button class="btn sec" id="qrb">Join QR</button><button class="btn sec" id="end">End game now</button></div></div>
    <div class="panel" id="lb">${board()}</div></div>`;
  $("#stop").onclick = () => { if (confirm("Stop the race and show the most-missed cards?")) L.setState({ phase: "review", endAt: Math.min(st.endAt, L.SNOW()) }) };
  $("#more").onclick = () => L.setState({ endAt: Math.max(L.SNOW(), L.H.state.endAt) + 60000 });
  $("#qrb").onclick = L.showJoinQR; $("#end").onclick = () => L.endNow();
  let beeped = 0;
  const paint = () => {
    const s = L.H.state; if (s.phase !== "race") return clearInterval(HT); const el = $("#tm"); if (!el) return;
    const now = L.SNOW(); if (now < s.startAt) { el.textContent = Math.ceil((s.startAt - now) / 1000); return }
    const left = (s.endAt - now) / 1000; el.textContent = L.mmss(left); el.classList.toggle("low", left <= 15);
    const ps2 = L.active(); if ((left <= 0 || (ps2.length && ps2.every(p => p.doneAt))) && !beeped) { beeped = 1; L.beep(880, .3); setTimeout(() => L.beep(660, .4), 320); setTimeout(() => { if (L.H.state.phase === "race") L.setState({ phase: "review" }) }, 3500) }
  };
  paint(); HT = setInterval(paint, 250);
}
function hostReview() {
  const m = missed(); L.head("Most missed");
  L.app().innerHTML = `<div class="hostgrid"><div class="panel"><div class="kick">Reteach first</div><h2 style="font-size:2.2em">The 5 most-missed cards</h2>
     ${m.map(({ c, n }) => `<div class="card12" style="margin-top:12px;border-left:8px solid var(--red)"><div class="row" style="justify-content:space-between"><div class="osw" style="font-size:1.5em">${esc(c.t)}</div><span class="pill">${n} missed</span></div><div style="font-size:1.25em;margin-top:6px"><b style="color:var(--red)">${NAMES[c.a]}.</b> ${esc(c.why)}</div></div>`).join("") || `<p style="font-size:1.3em">Nobody missed a card. Impressive.</p>`}</div>
    <div><div class="panel"><h3 style="font-size:1.5em">Top 5 going in</h3>${rows().slice(0, 5).map(t => `<div class="lead"><span class="r">${t.rank}</span><span class="n">${esc(t.name)}</span><span class="rec">${comma(t.score)}</span></div>`).join("")}</div>
     <div class="acts"><button class="btn" id="fin">Final standings ▶</button><button class="btn sec" id="stand">All standings</button></div></div></div>`;
  $("#fin").onclick = () => L.setState({ phase: "end" }); $("#stand").onclick = () => L.standingsView();
}

let SET = L.store.get("sortSet", { mins: 7 });
if (L.ROLE === "teacher") L.host({
  game: GAME, name: "Sort <span>It Out</span>", plain: "Sort It Out", studentPath: "/chapter-12/sort-it-out", unitCap: "Player",
  setupHTML: () => `<p style="font-size:1.1em">A race on iPads (one student each, or pairs). Everyone gets the same 32 cards in their own order. <b>Round 1 (20 cards):</b> Operating, Investing, Financing or Non-cash, including the traps (interest paid, dividends received, stock for land). <b>Round 2 (12 cards):</b> add or subtract from net income.</p>
    <p style="font-size:1.1em">Right answers score 100 points, doubled at a 3-card streak and tripled at 6. Wrong answers score nothing and pause for a couple of seconds on why. Nothing is ever taken away. When time runs out the board shows the 5 most-missed cards, then the Top 5 reveal.</p>
    <div class="fld"><label>Race length</label><div class="chips" id="mins">${[5, 7, 10].map(v => `<button data-v="${v}" aria-pressed="${SET.mins === v}">${v} min</button>`).join("")}</div></div>`,
  wireSetup: () => document.querySelectorAll("#mins button").forEach(b => b.onclick = () => { SET.mins = +b.dataset.v; L.store.set("sortSet", SET); document.querySelectorAll("#mins button").forEach(x => x.setAttribute("aria-pressed", x === b)) }),
  newState: () => ({ mins: SET.mins }),
  render: hostRender,
  standings: rows
});
else L.player({ game: GAME, name: "Sort <span>It Out</span>", plain: "Sort It Out", joinTitle: "Sort It Out", joinBlurb: "Type the code on the board and your name (or both names if you're sharing an iPad).", nameLabel: "Your name", namePH: "First name, last initial", render: playerRender });
})();
