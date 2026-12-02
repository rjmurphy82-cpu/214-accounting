/* ======================================================================
   Adjustment Auction (Chapter 12, indirect method)
   Whole class, projected. Teams (1 iPad each) start with $10,000.
   Each round one line from Lakeshore Coffee Co.'s statements lights up.
   Teams lock in: ADD, SUBTRACT or NO ADJUSTMENT, the amount, and a wager.
   Right (direction and amount): win the wager. Wrong: lose only the wager.
   No bid: nothing changes. 3 right in a row: +$1,000 streak bonus.
   A team that hits $0 gets a $1,000 bailout so nobody is ever out.
   Final round is Double Down: build the whole operating section and wager
   up to everything.
   ====================================================================== */
(function () {
"use strict";
const L = window.L12, { $, esc, money, comma } = L;
const GAME = "adjauction";
const START = 10000, MINW = 500, STREAK = 1000, BAIL = 1000;
const CO = "Lakeshore Coffee Co.";
const BS = [
  { g: "Current assets" },
  { id: "cash", label: "Cash", a: 55000, b: 40000 },
  { id: "ar", label: "Accounts Receivable", a: 41000, b: 32000 },
  { id: "inv", label: "Inventory", a: 51500, b: 58000 },
  { id: "pre", label: "Prepaid Insurance", a: 4800, b: 3600 },
  { g: "Current liabilities" },
  { id: "ap", label: "Accounts Payable", a: 27500, b: 22000 },
  { id: "wp", label: "Wages Payable", a: 4900, b: 6400 }
];
const IS = [{ id: "ni", label: "Net income", v: 72000 }, { id: "dep", label: "Depreciation expense", v: 14000 }, { id: "gain", label: "Gain on sale of equipment", v: 3000 }];
const ROUNDS = [
  { id: "dep", ask: "Depreciation expense: $14,000", dir: "add", amt: 14000, why: "Depreciation is a non-cash expense. It lowered net income, but no cash left. Add it back." },
  { id: "ar", ask: "Accounts Receivable", dir: "sub", amt: 9000, why: "A/R went UP $9,000 (32,000 → 41,000). An asset up means sales you haven't collected yet. Opposite direction: subtract." },
  { id: "inv", ask: "Inventory", dir: "add", amt: 6500, why: "Inventory went DOWN $6,500 (58,000 → 51,500). You sold inventory you'd already paid for. Asset down: add." },
  { id: "ap", ask: "Accounts Payable", dir: "add", amt: 5500, why: "A/P went UP $5,500 (22,000 → 27,500). You haven't paid those bills yet, so you kept the cash. Liability up: add." },
  { id: "cash", ask: "Cash", dir: "none", amt: 0, why: "Trap! Never adjust for Cash. Cash is the answer the statement is solving for." },
  { id: "pre", ask: "Prepaid Insurance", dir: "sub", amt: 1200, why: "Prepaid Insurance went UP $1,200 (3,600 → 4,800). You paid cash for insurance you haven't used yet. Asset up: subtract." },
  { id: "wp", ask: "Wages Payable", dir: "sub", amt: 1500, why: "Wages Payable went DOWN $1,500 (6,400 → 4,900). You paid off wages owed from last year. Liability down: subtract." },
  { id: "gain", ask: "Gain on sale of equipment: $3,000", dir: "sub", amt: 3000, why: "A gain raised net income, but the cash from selling equipment belongs in INVESTING. Take the gain out of operating: subtract." }
];
const DD = { amt: 83300, work: "72,000 + 14,000 − 9,000 + 6,500 + 5,500 − 1,200 − 1,500 − 3,000 = 83,300" };
const NR = ROUNDS.length; // round index NR = Double Down
const DIRW = { add: "ADD", sub: "SUBTRACT", none: "NO ADJUSTMENT" };

/* ---------- money (computed by the teacher's computer at each reveal) ---------- */
function bankOf(st, pid) { return (st.banks && st.banks[pid] != null) ? st.banks[pid] : START }
function judge(r, bid) {
  if (!bid) return null;
  if (r === NR) return Math.round(L.num(bid.amt)) === DD.amt;
  const R = ROUNDS[r]; if (bid.dir !== R.dir) return false;
  return R.dir === "none" ? true : Math.round(L.num(bid.amt)) === R.amt;
}
function settle() {
  if (L.H.state.sub !== "bid") return;
  const st = L.H.state, r = st.r, banks = { ...(st.banks || {}) }, streaks = { ...(st.streaks || {}) }, rights = { ...(st.rights || {}) }, res = {};
  L.active().forEach(p => {
    const bid = p.b && p.b[r] && p.b[r].at >= (st.openAt || 0) ? p.b[r] : null;
    let bank = bankOf(st, p.pid), d = 0, bonus = 0, ok = judge(r, bid);
    if (ok === null) { res[p.pid] = { none: 1, bank }; return }
    const w = Math.max(0, Math.min(bank, Math.round(L.num(bid.w) || 0)));
    if (ok) { d = w; streaks[p.pid] = (streaks[p.pid] || 0) + 1; rights[p.pid] = (rights[p.pid] || 0) + 1; if (streaks[p.pid] % 3 === 0) bonus = STREAK }
    else { d = -w; streaks[p.pid] = 0 }
    bank = bank + d + bonus; let bail = 0; if (bank <= 0 && r < NR) { bail = BAIL; bank = BAIL }
    banks[p.pid] = bank; res[p.pid] = { ok, dir: bid.dir, amt: bid.amt, w, d, bonus, bail, bank };
  });
  L.setState({ sub: "reveal", banks, streaks, rights, res: { ...(st.res || {}), [r]: res } });
}

/* ============================== TEAM iPAD ============================== */
let VIEW = "", DRAFT = {};
function show(key, html) { if (VIEW === key) return false; VIEW = key; L.app().innerHTML = html; return true }
function bsTable(hl, small) {
  const rows = BS.map(x => x.g ? `<tr class="grp"><td colspan="3">${x.g}</td></tr>` : `<tr class="${x.id === hl ? "hl" : ""}"><td>${x.label}</td><td>${money(x.b)}</td><td>${money(x.a)}</td></tr>`).join("");
  const is = IS.map(x => `<tr class="${x.id === hl ? "hl" : ""}"><td>${x.label}</td><td colspan="2">${money(x.v)}</td></tr>`).join("");
  return `<table class="bstab" style="${small ? "font-size:.95em" : ""}"><tr><th>${CO}</th><th>Dec 31, 2025</th><th>Dec 31, 2026</th></tr>${rows}<tr class="grp"><td colspan="3">Income statement, 2026</td></tr>${is}</table>`
}
function lineCard(r) {
  const R = ROUNDS[r], b = BS.find(x => x.id === R.id);
  return b ? `<div class="fact"><b>${R.ask}</b>: ${money(b.b)} at the end of 2025 → ${money(b.a)} at the end of 2026</div>` : `<div class="fact"><b>${R.ask}</b> (on the 2026 income statement)</div>`
}
function playerRender(st, ctx) {
  const pid = ctx.me.pid, bank = bankOf(st, pid);
  const bankBar = `<div class="row" style="justify-content:space-between;margin-bottom:12px"><span class="pill">Bank: <b class="osw" style="font-size:1.3em">${money(bank)}</b></span>${(st.streaks || {})[pid] ? `<span class="streak">Streak ${(st.streaks || {})[pid]}</span>` : ""}</div>`;
  if (st.phase === "lobby") return show("lobby", `<div class="panel center"><h1 style="font-size:2.2em">You're in, ${esc(ctx.me.name)}!</h1><p style="font-size:1.25em">Your team starts with <b>${money(START)}</b>. Each round: add, subtract or no adjustment, how much, and how much to wager.</p></div>`);
  if (st.phase === "end") return show("end", `<div class="panel center"><h1 style="font-size:2.2em">Auction closed</h1><p style="font-size:1.4em">Final bank: <b class="osw">${money(bank)}</b></p><p style="font-size:1.2em">Eyes on the board for the final standings.</p></div>`);
  if (st.phase !== "round") return;
  const r = st.r, dd = r === NR;
  if (st.sub === "reveal") {
    const x = ((st.res || {})[r] || {})[pid];
    const ans = dd ? money(DD.amt) : ROUNDS[r].dir === "none" ? "NO ADJUSTMENT" : `${DIRW[ROUNDS[r].dir]} ${money(ROUNDS[r].amt)}`;
    let msg;
    if (!x || x.none) msg = `<div class="nobox" style="background:#f2f2f2;border-color:#999"><b>No bid this round.</b> Your bank didn't change.</div>`;
    else if (x.ok) msg = `<div class="okbox"><div class="lockbig">✓ RIGHT +${money(x.d)}</div>${x.bonus ? `<div><b>3 in a row! +${money(x.bonus)} streak bonus</b></div>` : ""}</div>`;
    else msg = `<div class="nobox"><div class="osw" style="font-size:2em;color:var(--red)">Not this time −${money(-x.d)}</div>${x.bail ? `<div><b>Bailout: you're back to ${money(x.bail)}.</b></div>` : ""}</div>`;
    return show("rev" + r + JSON.stringify(x || {}), `${bankBar}<div class="card12"><div class="kick">${dd ? "Double Down" : "Round " + (r + 1) + " of " + NR} · Answer</div><div class="bigq" style="margin:6px 0">${ans}</div><p style="font-size:1.1em">${dd ? DD.work : ROUNDS[r].why}</p>${msg}<p class="muted">Next round is coming. Watch the board.</p></div>`);
  }
  // bidding
  if (DRAFT.r !== r) DRAFT = { r };
  const mine = ctx.rec.b && ctx.rec.b[r] && ctx.rec.b[r].at >= (st.openAt || 0) ? ctx.rec.b[r] : null;
  if (mine && !DRAFT.edit) return show("locked" + r + mine.at, `${bankBar}<div class="card12 center"><div class="kick">${dd ? "Double Down" : "Round " + (r + 1) + " of " + NR}</div><div class="lockbig" style="margin:8px 0">✓ LOCKED IN</div>
     <div class="fact">${dd ? `Operating cash flow: <b>${money(L.num(mine.amt))}</b>` : mine.dir === "none" ? "<b>No adjustment</b>" : `<b>${DIRW[mine.dir]} ${money(L.num(mine.amt))}</b>`}<br>Wager: <b>${money(L.num(mine.w))}</b></div>
     <div class="acts" style="justify-content:center"><button class="btn sec" id="chg">Change my bid</button></div><p class="muted">You can change it until time runs out.</p></div>`) && ($("#chg").onclick = () => { DRAFT = { r, edit: true, dir: mine.dir, amt: mine.dir === "none" ? "" : mine.amt, w: mine.w }; VIEW = ""; playerRender(L.P.state, ctx) });
  const maxW = bank, half = Math.max(MINW, Math.round(bank / 2 / 100) * 100);
  if (!show("bid" + r + (st.openAt || 0) + (DRAFT.edit ? "e" : ""), `${bankBar}<div class="card12"><div class="kick">${dd ? "Double Down · Final round" : "Round " + (r + 1) + " of " + NR}</div>
     ${dd ? `<div class="fact" style="margin:6px 0"><b>Build the whole operating section.</b> What is ${CO}'s net cash provided by operating activities?</div>${bsTable(null, true)}` : `<div style="margin:6px 0">${lineCard(r)}</div><details style="margin:6px 0 4px"><summary class="muted">Show the whole statement</summary>${bsTable(ROUNDS[r].id, true)}</details>`}
     ${dd ? "" : `<p class="lbl">1. Adjust net income how?</p><div class="choice c3"><button class="b-add" data-d="add" aria-pressed="${DRAFT.dir === "add"}">ADD</button><button class="b-sub" data-d="sub" aria-pressed="${DRAFT.dir === "sub"}">SUBTRACT</button><button class="b-none" data-d="none" aria-pressed="${DRAFT.dir === "none"}">NO ADJUSTMENT</button></div>`}
     <div id="amtBox" style="${!dd && DRAFT.dir === "none" ? "display:none" : ""}"><p class="lbl">${dd ? "1. Net cash from operating activities" : "2. By how much?"}</p><input class="inp" id="amt" inputmode="decimal" placeholder="$0" value="${esc(DRAFT.amt || "")}"></div>
     <p class="lbl">${dd ? "2" : "3"}. Your wager (${money(Math.min(MINW, maxW))} to ${money(maxW)})</p>
     <div class="row"><input class="inp" id="w" inputmode="decimal" placeholder="$0" value="${esc(DRAFT.w || "")}" style="flex:1;min-width:160px">${[[MINW, comma(MINW)], [half, "Half"], [maxW, "ALL IN"]].map(([v, l]) => `<button class="btn sec" data-w="${v}">${l}</button>`).join("")}</div>
     <div id="err" style="color:var(--red);font-weight:700;margin-top:8px"></div>
     <div class="acts"><button class="btn" id="lock" style="flex:1;font-size:1.3em">Lock in ▶</button></div></div>`)) return;
  L.app().querySelectorAll("[data-d]").forEach(b => b.onclick = () => { DRAFT.dir = b.dataset.d; L.app().querySelectorAll("[data-d]").forEach(x => x.setAttribute("aria-pressed", x === b)); $("#amtBox").style.display = DRAFT.dir === "none" ? "none" : "" });
  L.app().querySelectorAll("[data-w]").forEach(b => b.onclick = () => { $("#w").value = b.dataset.w; DRAFT.w = b.dataset.w });
  $("#amt") && ($("#amt").oninput = () => DRAFT.amt = $("#amt").value);
  $("#w").oninput = () => DRAFT.w = $("#w").value;
  $("#lock").onclick = () => {
    const amt = L.num($("#amt") ? $("#amt").value : ""), w = Math.round(L.num($("#w").value));
    if (!dd && !DRAFT.dir) return $("#err").textContent = "Pick ADD, SUBTRACT or NO ADJUSTMENT.";
    if ((dd || DRAFT.dir !== "none") && !(amt >= 0)) return $("#err").textContent = "Type the amount.";
    if (!(w >= Math.min(MINW, maxW)) || w > maxW) return $("#err").textContent = `Wager between ${money(Math.min(MINW, maxW))} and ${money(maxW)}.`;
    const bid = { dir: dd ? "add" : DRAFT.dir, amt: DRAFT.dir === "none" && !dd ? 0 : amt, w, at: L.SNOW() };
    ctx.rec.b = { ...(ctx.rec.b || {}), [r]: bid }; ctx.save({ ["b/" + r]: bid }); L.beep(740, .1);
    DRAFT = { r }; VIEW = ""; playerRender(L.P.state, ctx);
  };
}

/* ============================== TEACHER ============================== */
let TICK = null, AUTO = null;
function rows() {
  const st = L.H.state;
  const r = L.active().map(p => ({ pid: p.pid, name: p.name, bank: bankOf(st, p.pid), right: (st.rights || {})[p.pid] || 0 }));
  r.sort((a, b) => b.bank - a.bank || b.right - a.right || a.name.localeCompare(b.name));
  return L.rankRows(r.map(x => ({ ...x, line: money(x.bank), sub: `${x.right} right` })), x => x.bank + "|" + x.right);
}
function bidOf(p, st) { const b = p.b && p.b[st.r]; return b && b.at >= (st.openAt || 0) ? b : null }
function hostRender(fresh) {
  const st = L.H.state;
  if (L.H.view === "finale" || L.H.view === "standings") { if (!fresh) return }
  if (st.phase === "end") { clearInterval(TICK); if (fresh) L.finale("Adjustment Auction · Top 5 banks", () => L.setState({ phase: "round", sub: "reveal" })); return }
  L.stopFireworks(); L.H.view = "";
  if (st.phase === "lobby") { clearInterval(TICK); return L.lobby({ how: `<b>One iPad per team.</b> Every team starts with ${money(START)}. Right answers win your wager; wrong answers lose only the wager.`, startLabel: "Open Round 1", unit: "team", units: "teams", onStart: () => openRound(0) }) }
  if (st.sub === "bid") return hostBid(fresh);
  clearInterval(TICK); return hostReveal();
}
function openRound(r) { const st = L.H.state, s = L.SNOW() + 1500, secs = r === NR ? st.ddSecs : st.secs; L.setState({ phase: "round", r, sub: "bid", openAt: s - 1500, endAt: s + secs * 1000 }) }
function hostBid(fresh) {
  const st = L.H.state, r = st.r, dd = r === NR, ps = L.active(), locked = ps.filter(p => bidOf(p, st));
  if (ps.length && locked.length === ps.length && !AUTO) { AUTO = setTimeout(() => { AUTO = null; const s2 = L.H.state; if (s2.phase === "round" && s2.sub === "bid" && s2.r === r) settle() }, 1500) }
  if (!fresh && $("#tiles")) { $("#tiles").innerHTML = tiles(ps, st); $("#cnt").textContent = locked.length === ps.length && ps.length ? "Everyone's in! Revealing..." : `${locked.length} of ${ps.length} locked in`; return }
  clearInterval(TICK); L.head(dd ? "Double Down" : `Round ${r + 1} of ${NR}`);
  L.app().innerHTML = `<div class="hostgrid"><div class="panel"><div class="kick">${dd ? "Double Down · Final round" : `Round ${r + 1} of ${NR}`}</div>
      <div class="bigq" style="margin:6px 0 4px">${dd ? "Net cash provided by operating activities = ?" : ROUNDS[r].ask}</div>
      <div style="font-size:1.3em;margin-bottom:12px">${dd ? "Build the whole operating section. Wager up to everything." : "Add, subtract, or no adjustment? By how much? Lock in your wager."}</div>
      ${bsTable(dd ? null : ROUNDS[r].id)}</div>
    <div><div class="panel center"><div class="htimer" id="tm">0:00</div><div class="osw" id="cnt" style="font-size:1.5em">${locked.length} of ${ps.length} locked in</div><div class="muted">Reveals as soon as every team locks in</div>
      <div class="acts" style="justify-content:center"><button class="btn" id="rev">Reveal now ▶</button><button class="btn sec" id="more">+30 sec</button></div></div>
      <div class="panel"><div class="tiles" id="tiles">${tiles(ps, st)}</div></div>
      <div class="row"><button class="btn sec" id="qrb">Join QR</button><button class="btn sec" id="stand">Standings</button><button class="btn sec" id="end">End game now</button></div></div></div>`;
  $("#rev").onclick = settle; $("#more").onclick = () => L.setState({ endAt: Math.max(L.SNOW(), st.endAt) + 30000 });
  $("#qrb").onclick = L.showJoinQR; $("#stand").onclick = () => { clearInterval(TICK); L.standingsView() }; $("#end").onclick = () => { if (confirm("End the game now? This round won't count.")) L.setState({ phase: "end" }) };
  let beeped = 0;
  const paint = () => {
    const s = L.H.state; if (s.sub !== "bid" || s.phase !== "round") return clearInterval(TICK);
    const left = (s.endAt - L.SNOW()) / 1000, el = $("#tm"); if (!el) return;
    el.textContent = L.mmss(Math.max(0, left)); el.classList.toggle("low", left <= 10);
    if (left <= 0 && !beeped) { beeped = 1; L.beep(880, .3); setTimeout(() => L.beep(660, .4), 320) }
    if (left < -2) { clearInterval(TICK); settle() }
  };
  paint(); TICK = setInterval(paint, 250);
}
function tiles(ps, st) { return ps.map(p => { const b = bidOf(p, st); return `<div class="tile ${b ? "done" : ""}"><div class="tn">${esc(p.name)}</div><div class="ts">${b ? "✓ Locked in" : "Thinking..."} · ${money(bankOf(st, p.pid))}</div></div>` }).join("") || `<p class="muted">No teams yet.</p>` }
function hostReveal() {
  const st = L.H.state, r = st.r, dd = r === NR, res = (st.res || {})[r] || {};
  L.head(dd ? "Double Down" : `Round ${r + 1} of ${NR}`);
  const ans = dd ? money(DD.amt) : ROUNDS[r].dir === "none" ? "NO ADJUSTMENT" : `${DIRW[ROUNDS[r].dir]} ${money(ROUNDS[r].amt)}`;
  const rr = rows(), nOk = Object.values(res).filter(x => x.ok).length, nBid = Object.values(res).filter(x => !x.none).length;
  const call = x => x.none ? `<span class="muted">no bid</span>` : dd ? money(L.num(x.amt)) : x.dir === "none" ? "No adj." : `${DIRW[x.dir] === "ADD" ? "Add" : "Subtract"} ${money(L.num(x.amt))}`;
  L.app().innerHTML = `<div class="hostgrid"><div><div class="panel"><div class="kick">${dd ? "Double Down" : `Round ${r + 1} of ${NR}`} · The answer</div>
      <div class="osw" style="font-size:4.2em;line-height:1;color:${!dd && ROUNDS[r].dir === "sub" ? "var(--red)" : !dd && ROUNDS[r].dir === "none" ? "#555" : "var(--ok)"};margin:8px 0">${ans}</div>
      <p style="font-size:1.35em;margin:0">${dd ? DD.work : ROUNDS[r].why}</p>
      <p class="muted" style="font-size:1.1em">${nOk} of ${nBid} teams got it.</p>
      <div class="acts">${r < NR - 1 ? `<button class="btn" id="nx">Round ${r + 2} ▶</button>` : r === NR - 1 ? `<button class="btn" id="nx">Double Down ▶</button>` : `<button class="btn" id="fin">Final standings ▶</button>`}<button class="btn sec" id="stand">All standings</button><button class="btn sec" id="end">End game now</button></div></div>
     <div class="panel"><table class="st"><tr><th>Team</th><th>Their call</th><th style="text-align:right">Wager</th><th style="text-align:right">Result</th><th style="text-align:right">Bank</th></tr>
      ${rr.map(t => { const x = res[t.pid] || { none: 1 }; return `<tr><td>${esc(t.name)}</td><td>${call(x)}</td><td class="n">${x.none ? "" : money(x.w)}</td><td class="n" style="font-weight:700;color:${x.none ? "var(--mu)" : x.ok ? "var(--ok)" : "var(--red)"}">${x.none ? "–" : x.ok ? "+" + money(x.d) + (x.bonus ? ` +${money(x.bonus)} streak` : "") : "−" + money(-x.d) + (x.bail ? " (bailout)" : "")}</td><td class="n osw">${money(t.bank)}</td></tr>` }).join("")}</table></div></div>
    <div class="panel"><h3 style="font-size:1.5em">Leaderboard</h3>${rr.slice(0, 10).map(t => `<div class="lead"><span class="r">${t.rank}</span><span class="n">${esc(t.name)}</span><span class="rec">${money(t.bank)}</span></div>`).join("")}</div></div>`;
  if ($("#nx")) $("#nx").onclick = () => openRound(r + 1);
  if ($("#fin")) $("#fin").onclick = () => L.setState({ phase: "end" });
  $("#stand").onclick = () => L.standingsView(); $("#end").onclick = () => L.endNow();
}

let SET = L.store.get("aucSet", { secs: 60, ddSecs: 180 });
if (L.ROLE === "teacher") L.host({
  game: GAME, name: "Adjustment <span>Auction</span>", plain: "Adjustment Auction", studentPath: "/chapter-12/auction", unitCap: "Team",
  setupHTML: () => `<p style="font-size:1.1em">Whole class on the board, one iPad per team. Every team starts with <b>${money(START)}</b>. Each round, one line from ${CO}'s statements lights up and teams lock in three things: <b>add, subtract or no adjustment</b>, <b>the amount</b>, and <b>a wager</b>.</p>
    <p style="font-size:1.1em">Right (direction and amount) wins the wager. Wrong loses only the wager, and no bid changes nothing. 3 right in a row adds a ${money(STREAK)} streak bonus. A team that hits $0 gets a ${money(BAIL)} bailout, so nobody is ever out.</p>
    <p style="font-size:1.1em">8 rounds (depreciation, A/R, inventory, A/P, a Cash trap, prepaid insurance, wages payable, a gain on sale), then <b>Double Down</b>: build the whole operating section and wager up to everything. About 20 to 25 minutes.</p>
    <div class="fld"><label>Time per round</label><div class="chips" id="sec">${[[45, "45 sec"], [60, "60 sec"], [90, "90 sec"]].map(([v, l]) => `<button data-v="${v}" aria-pressed="${SET.secs === v}">${l}</button>`).join("")}</div></div>
    <div class="fld"><label>Double Down time</label><div class="chips" id="dds">${[[120, "2 min"], [180, "3 min"], [240, "4 min"]].map(([v, l]) => `<button data-v="${v}" aria-pressed="${SET.ddSecs === v}">${l}</button>`).join("")}</div></div>`,
  wireSetup: () => { const chips = (id, k) => document.querySelectorAll(`#${id} button`).forEach(b => b.onclick = () => { SET[k] = +b.dataset.v; L.store.set("aucSet", SET); document.querySelectorAll(`#${id} button`).forEach(x => x.setAttribute("aria-pressed", x === b)) }); chips("sec", "secs"); chips("dds", "ddSecs") },
  newState: () => ({ secs: SET.secs, ddSecs: SET.ddSecs, banks: {}, streaks: {}, rights: {}, res: {} }),
  render: hostRender,
  standings: rows
});
else L.player({ game: GAME, name: "Adjustment <span>Auction</span>", plain: "Adjustment Auction", joinTitle: "Adjustment Auction", joinBlurb: "One iPad per team. Type the code on the board and a team name.", nameLabel: "Team name", namePH: "Team name", render: playerRender });
})();
