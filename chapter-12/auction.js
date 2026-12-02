/* ======================================================================
   Adjustment Auction (Chapter 12, indirect method)
   Whole class, projected. Everyone joins on their own iPad with their name;
   one click makes random teams of 2 (or 3). Teammates share one bank and one
   bid: either iPad can lock in or change it. Each team starts with $10,000.
   Each round one line from Lakeshore Coffee Co.'s statements lights up.
   Teams lock in: ADD, SUBTRACT or NO ADJUSTMENT, the amount, and a wager.
   Right (direction and amount): win the wager. Wrong: lose only the wager.
   No bid: nothing changes. 3 right in a row: +$1,000 streak bonus.
   A team that hits $0 gets a $1,000 bailout so nobody is ever out.
   WHY ROUNDS (3 of the 8): teams also write ONE sentence explaining why.
   After the answer, every team's sentence goes up anonymously with the
   textbook's sentence hidden among them, Balderdash style. Teams vote for the
   best one (not their own): +$1,000 for every vote your sentence gets,
   +$500 for picking the textbook's.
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
  { id: "ar", whyRound: 1, book: "Accounts Receivable went up, so some of this year's sales haven't been collected in cash yet.", ask: "Accounts Receivable", dir: "sub", amt: 9000, why: "A/R went UP $9,000 (32,000 → 41,000). An asset up means sales you haven't collected yet. Opposite direction: subtract." },
  { id: "inv", ask: "Inventory", dir: "add", amt: 6500, why: "Inventory went DOWN $6,500 (58,000 → 51,500). You sold inventory you'd already paid for. Asset down: add." },
  { id: "ap", whyRound: 1, book: "Accounts Payable went up, so the company recorded costs it hasn't paid yet and kept that cash.", ask: "Accounts Payable", dir: "add", amt: 5500, why: "A/P went UP $5,500 (22,000 → 27,500). You haven't paid those bills yet, so you kept the cash. Liability up: add." },
  { id: "cash", ask: "Cash", dir: "none", amt: 0, why: "Trap! Never adjust for Cash. Cash is the answer the statement is solving for." },
  { id: "pre", ask: "Prepaid Insurance", dir: "sub", amt: 1200, why: "Prepaid Insurance went UP $1,200 (3,600 → 4,800). You paid cash for insurance you haven't used yet. Asset up: subtract." },
  { id: "wp", whyRound: 1, book: "Wages Payable went down, so the company used cash to pay wages it owed from last year.", ask: "Wages Payable", dir: "sub", amt: 1500, why: "Wages Payable went DOWN $1,500 (6,400 → 4,900). You paid off wages owed from last year. Liability down: subtract." },
  { id: "gain", ask: "Gain on sale of equipment: $3,000", dir: "sub", amt: 3000, why: "A gain raised net income, but the cash from selling equipment belongs in INVESTING. Take the gain out of operating: subtract." }
];
const DD = { amt: 83300, work: "72,000 + 14,000 − 9,000 + 6,500 + 5,500 − 1,200 − 1,500 − 3,000 = 83,300" };
const NR = ROUNDS.length; // round index NR = Double Down
const VOTE_PTS = 1000, BOOK_PTS = 500;
const isWhy = r => r < NR && !!ROUNDS[r].whyRound;
const LET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
function oneSentence(t) { t = String(t || "").trim().replace(/\s+/g, " "); if (t.length < 10) return "Write a full sentence (at least a few words)."; if (/[.!?]["')]?\s+\S/.test(t)) return "One sentence only."; return "" }
const DIRW = { add: "ADD", sub: "SUBTRACT", none: "NO ADJUSTMENT" };

/* ---------- money (computed by the teacher's computer at each reveal) ---------- */
const TEAMNAMES = ["Espresso", "Latte", "Mocha", "Cold Brew", "Cappuccino", "Macchiato", "Americano", "Cortado", "Flat White", "Chai", "Affogato", "Frappe", "Ristretto", "Drip", "Nitro", "Red Eye"];
function bankOf(st, tid) { return (st.banks && st.banks[tid] != null) ? st.banks[tid] : START }
const teamsOf = st => st.teams || [];
const teamOfPid = (st, pid) => teamsOf(st).find(t => t.m.includes(pid)) || null;
const BIDOK = (b, st) => b && b.at >= (st.openAt || 0);
// the team's bid = the newest bid any teammate locked in this round
function teamBid(t, st, recs) { let best = null; t.m.forEach(pid => { const r = recs[pid], b = r && r.b && r.b[st.r]; if (BIDOK(b, st) && (!best || b.at > best.at)) best = { ...b, by: r.name } }); return best }
function liveTeams() { const st = L.H.state, out = st.out || []; return teamsOf(st).filter(t => t.m.some(pid => L.H.recs[pid] && !out.includes(pid))) }
const memberNames = t => t.m.map(pid => (L.H.recs[pid] && L.H.recs[pid].name) || "?").join(" & ");
function makeTeams(size) {
  const ps = L.shuffle(L.rng(Date.now() % 2147483647), L.active().map(p => p.pid)), n = ps.length;
  let k = Math.max(1, Math.floor(n / size)); const groups = Array.from({ length: k }, () => []);
  ps.forEach((pid, i) => groups[i % k].push(pid)); // odd ones out join existing teams (a team of 3 when pairing)
  const names = L.shuffle(L.rng(Date.now() % 7919 + 1), TEAMNAMES);
  return groups.map((m, i) => ({ id: "t" + (i + 1), name: names[i % names.length] + (i >= names.length ? " " + (i + 1) : ""), m }));
}
function judge(r, bid) {
  if (!bid) return null;
  if (r === NR) return Math.round(L.num(bid.amt)) === DD.amt;
  const R = ROUNDS[r]; if (bid.dir !== R.dir) return false;
  return R.dir === "none" ? true : Math.round(L.num(bid.amt)) === R.amt;
}
function settle() {
  if (L.H.state.sub !== "bid") return;
  const st = L.H.state, r = st.r, banks = { ...(st.banks || {}) }, streaks = { ...(st.streaks || {}) }, rights = { ...(st.rights || {}) }, res = {};
  liveTeams().forEach(t => {
    const id = t.id, bid = teamBid(t, st, L.H.recs);
    let bank = bankOf(st, id), d = 0, bonus = 0, ok = judge(r, bid);
    if (ok === null) { res[id] = { none: 1, bank }; return }
    const w = Math.max(0, Math.min(bank, Math.round(L.num(bid.w) || 0)));
    if (ok) { d = w; streaks[id] = (streaks[id] || 0) + 1; rights[id] = (rights[id] || 0) + 1; if (streaks[id] % 3 === 0) bonus = STREAK }
    else { d = -w; streaks[id] = 0 }
    bank = bank + d + bonus; let bail = 0; if (bank <= 0 && r < NR) { bail = BAIL; bank = BAIL }
    banks[id] = bank; res[id] = { ok, dir: bid.dir, amt: bid.amt, w, d, bonus, bail, bank, by: bid.by, why: bid.why || "" };
  });
  L.setState({ sub: "reveal", banks, streaks, rights, locks: {}, res: { ...(st.res || {}), [r]: res } });
}

/* ============================== STUDENT iPAD ============================== */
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
  const pid = ctx.me.pid, team = teamOfPid(st, pid);
  if (st.phase === "lobby" || !team) return show("lobby" + st.phase, `<div class="panel center"><h1 style="font-size:2.2em">You're in, ${esc(ctx.me.name)}!</h1><p style="font-size:1.25em">${st.phase === "lobby" ? "Wait for your teacher to make the teams." : "You'll be added to a team in a moment."}</p><p class="muted">Every team starts with ${money(START)}. Each round: add, subtract or no adjustment, how much, and how much to wager.</p></div>`);
  const tid = team.id, bank = bankOf(st, tid), mates = (team.names || []).filter(n => L.normName(n) !== L.normName(ctx.me.name));
  const bankBar = `<div class="row" style="justify-content:space-between;margin-bottom:12px"><span class="pill">Team <b>${esc(team.name)}</b>${mates.length ? " · with " + esc(mates.join(" & ")) : ""}</span><span class="row" style="gap:8px">${(st.streaks || {})[tid] ? `<span class="streak">Streak ${(st.streaks || {})[tid]}</span>` : ""}<span class="pill">Bank: <b class="osw" style="font-size:1.3em">${money(bank)}</b></span></span></div>`;
  if (st.phase === "teams") return show("teams" + JSON.stringify(team), `${bankBar}<div class="panel center"><div class="kick">Your team</div><h1 style="font-size:3em;margin:6px 0">${esc(team.name)}</h1><p style="font-size:1.5em">${esc((team.names || []).join(" & "))}</p><p style="font-size:1.2em"><b>Sit with your teammate${mates.length > 1 ? "s" : ""}.</b> You share one bank and one bid. Either iPad can lock in.</p></div>`);
  if (st.phase === "end") return show("end", `<div class="panel center"><h1 style="font-size:2.2em">Auction closed</h1><p style="font-size:1.4em">Team ${esc(team.name)} final bank: <b class="osw">${money(bank)}</b></p><p style="font-size:1.2em">Eyes on the board for the final standings.</p></div>`);
  if (st.phase !== "round") return;
  const r = st.r, dd = r === NR;
  if (st.sub === "vote") return voteView(st, ctx, team);
  if (st.sub === "votes") {
    const vr = (st.vres || {})[r] || { earn: {}, picks: {} }, e = vr.earn[tid] || 0, pk = vr.picks[tid], item = (st.wl || []).find(x => x.k === pk), mineItem = (st.wl || []).find(x => x.tid === tid);
    return show("votes" + r + e, `${bankBar}<div class="card12 center"><div class="kick">Why Vote results</div>
      ${e ? `<div class="lockbig">+${money(e)}</div>` : `<div class="osw" style="font-size:2em">No Why Vote cash this time</div>`}
      <p style="font-size:1.15em">${mineItem ? `Your sentence got <b>${(vr.tally || {})[mineItem.k] || 0}</b> vote${((vr.tally || {})[mineItem.k] || 0) === 1 ? "" : "s"}.` : "Your team didn't write a sentence this round."} ${item ? (item.tid === "BOOK" ? `You picked the textbook's sentence (+${money(BOOK_PTS)}).` : "You didn't pick the textbook's sentence.") : "Your team didn't vote."}</p><p class="muted">Watch the board.</p></div>`);
  }
  if (st.sub === "reveal") {
    const x = ((st.res || {})[r] || {})[tid];
    const ans = dd ? money(DD.amt) : ROUNDS[r].dir === "none" ? "NO ADJUSTMENT" : `${DIRW[ROUNDS[r].dir]} ${money(ROUNDS[r].amt)}`;
    let msg;
    if (!x || x.none) msg = `<div class="nobox" style="background:#f2f2f2;border-color:#999"><b>No bid this round.</b> Your bank didn't change.</div>`;
    else if (x.ok) msg = `<div class="okbox"><div class="lockbig">✓ RIGHT +${money(x.d)}</div>${x.bonus ? `<div><b>3 in a row! +${money(x.bonus)} streak bonus</b></div>` : ""}</div>`;
    else msg = `<div class="nobox"><div class="osw" style="font-size:2em;color:var(--red)">Not this time −${money(-x.d)}</div>${x.bail ? `<div><b>Bailout: you're back to ${money(x.bail)}.</b></div>` : ""}</div>`;
    return show("rev" + r + JSON.stringify(x || {}), `${bankBar}<div class="card12"><div class="kick">${dd ? "Double Down" : "Round " + (r + 1) + " of " + NR} · Answer</div><div class="bigq" style="margin:6px 0">${ans}</div><p style="font-size:1.1em">${dd ? DD.work : ROUNDS[r].why}</p>${msg}<p class="muted">Next round is coming. Watch the board.</p></div>`);
  }
  // bidding
  if (DRAFT.r !== r) DRAFT = { r };
  const own = BIDOK(ctx.rec.b && ctx.rec.b[r], st) ? { ...ctx.rec.b[r], by: ctx.me.name } : null, shared = BIDOK((st.locks || {})[tid], st) ? st.locks[tid] : null;
  const mine = own && (!shared || own.at >= shared.at) ? own : shared;
  if (mine && !DRAFT.edit) return show("locked" + r + mine.at, `${bankBar}<div class="card12 center"><div class="kick">${dd ? "Double Down" : "Round " + (r + 1) + " of " + NR}</div><div class="lockbig" style="margin:8px 0">✓ LOCKED IN</div><div class="muted" style="margin-bottom:6px">by ${esc(L.normName(mine.by) === L.normName(ctx.me.name) ? "you" : mine.by)}</div>
     <div class="fact">${dd ? `Operating cash flow: <b>${money(L.num(mine.amt))}</b>` : mine.dir === "none" ? "<b>No adjustment</b>" : `<b>${DIRW[mine.dir]} ${money(L.num(mine.amt))}</b>`}<br>Wager: <b>${money(L.num(mine.w))}</b>${mine.why ? `<div style="margin-top:8px;font-style:italic">"${esc(mine.why)}"</div>` : ""}</div>
     <div class="acts" style="justify-content:center"><button class="btn sec" id="chg">Change our bid</button></div><p class="muted">Either teammate can change it until time runs out. The newest bid counts.</p></div>`) && ($("#chg").onclick = () => { DRAFT = { r, edit: true, dir: mine.dir, amt: mine.dir === "none" ? "" : mine.amt, w: mine.w, why: mine.why || "" }; VIEW = ""; playerRender(L.P.state, ctx) });
  const maxW = bank, half = Math.max(MINW, Math.round(bank / 2 / 100) * 100);
  if (!show("bid" + r + (st.openAt || 0) + (DRAFT.edit ? "e" : ""), `${bankBar}<div class="card12"><div class="kick">${dd ? "Double Down · Final round" : "Round " + (r + 1) + " of " + NR}</div>
     ${dd ? `<div class="fact" style="margin:6px 0"><b>Build the whole operating section.</b> What is ${CO}'s net cash provided by operating activities?</div>${bsTable(null, true)}` : `<div style="margin:6px 0">${lineCard(r)}</div><details style="margin:6px 0 4px"><summary class="muted">Show the whole statement</summary>${bsTable(ROUNDS[r].id, true)}</details>`}
     ${dd ? "" : `<p class="lbl">1. Adjust net income how?</p><div class="choice c3"><button class="b-add" data-d="add" aria-pressed="${DRAFT.dir === "add"}">ADD</button><button class="b-sub" data-d="sub" aria-pressed="${DRAFT.dir === "sub"}">SUBTRACT</button><button class="b-none" data-d="none" aria-pressed="${DRAFT.dir === "none"}">NO ADJUSTMENT</button></div>`}
     <div id="amtBox" style="${!dd && DRAFT.dir === "none" ? "display:none" : ""}"><p class="lbl">${dd ? "1. Net cash from operating activities" : "2. By how much?"}</p><input class="inp" id="amt" inputmode="decimal" placeholder="$0" value="${esc(DRAFT.amt || "")}"></div>
     <p class="lbl">${dd ? "2" : "3"}. Your team's wager (${money(Math.min(MINW, maxW))} to ${money(maxW)})</p>
     <div class="row"><input class="inp" id="w" inputmode="decimal" placeholder="$0" value="${esc(DRAFT.w || "")}" style="flex:1;min-width:160px">${[[MINW, comma(MINW)], [half, "Half"], [maxW, "ALL IN"]].map(([v, l]) => `<button class="btn sec" data-w="${v}">${l}</button>`).join("")}</div>
     ${isWhy(r) ? `<div class="undef" style="margin-top:14px"><b>✍️ Why Round!</b> Explain your answer in <b>one sentence</b>. After the answer, the class votes on the best sentence: +${money(VOTE_PTS)} for every vote yours gets.</div>
     <p class="lbl">4. Why? (one sentence)</p><input class="inp" id="why" maxlength="160" autocomplete="off" style="text-align:left;font-family:Barlow,sans-serif;font-size:1.15em" placeholder="Because..." value="${esc(DRAFT.why || "")}">` : ""}
     <div id="err" style="color:var(--red);font-weight:700;margin-top:8px"></div>
     <div class="acts"><button class="btn" id="lock" style="flex:1;font-size:1.3em">Lock in for the team ▶</button></div><p class="muted">Agree with your teammate${mates.length > 1 ? "s" : ""} first. One lock counts for the whole team.</p></div>`)) return;
  L.app().querySelectorAll("[data-d]").forEach(b => b.onclick = () => { DRAFT.dir = b.dataset.d; L.app().querySelectorAll("[data-d]").forEach(x => x.setAttribute("aria-pressed", x === b)); $("#amtBox").style.display = DRAFT.dir === "none" ? "none" : "" });
  L.app().querySelectorAll("[data-w]").forEach(b => b.onclick = () => { $("#w").value = b.dataset.w; DRAFT.w = b.dataset.w });
  $("#amt") && ($("#amt").oninput = () => DRAFT.amt = $("#amt").value);
  $("#w").oninput = () => DRAFT.w = $("#w").value;
  $("#why") && ($("#why").oninput = () => DRAFT.why = $("#why").value);
  $("#lock").onclick = () => {
    const amt = L.num($("#amt") ? $("#amt").value : ""), w = Math.round(L.num($("#w").value));
    if (!dd && !DRAFT.dir) return $("#err").textContent = "Pick ADD, SUBTRACT or NO ADJUSTMENT.";
    if ((dd || DRAFT.dir !== "none") && !(amt >= 0)) return $("#err").textContent = "Type the amount.";
    if (!(w >= Math.min(MINW, maxW)) || w > maxW) return $("#err").textContent = `Wager between ${money(Math.min(MINW, maxW))} and ${money(maxW)}.`;
    let why = "";
    if (isWhy(r)) { why = $("#why").value.trim().replace(/\s+/g, " "); const e = oneSentence(why); if (e) return $("#err").textContent = e }
    const bid = { dir: dd ? "add" : DRAFT.dir, amt: DRAFT.dir === "none" && !dd ? 0 : amt, w, at: L.SNOW(), ...(why ? { why } : {}) };
    ctx.rec.b = { ...(ctx.rec.b || {}), [r]: bid }; ctx.save({ ["b/" + r]: bid }); L.beep(740, .1);
    DRAFT = { r }; VIEW = ""; playerRender(L.P.state, ctx);
  };
}

function voteView(st, ctx, team) {
  const r = st.r, tid = team.id, own = ctx.rec.v && ctx.rec.v.r === r && ctx.rec.v.at >= (st.vAt || 0) ? { ...ctx.rec.v, by: ctx.me.name } : null, shared = (st.vlocks || {})[tid];
  const mine = own && (!shared || own.at >= shared.at) ? own : shared;
  const bankBar = `<div class="row" style="justify-content:space-between;margin-bottom:12px"><span class="pill">Team <b>${esc(team.name)}</b></span><span class="pill">Bank: <b class="osw" style="font-size:1.3em">${money(bankOf(st, tid))}</b></span></div>`;
  if (!show("vote" + r + (mine ? mine.k + mine.at : ""), `${bankBar}<div class="card12"><div class="kick">Why Vote · Round ${r + 1}</div><div class="bigq" style="margin:6px 0">Which sentence explains it best?</div>
     <p style="font-size:1.05em;margin:0 0 10px">One is the <b>textbook's</b>. You can't vote for your own. +${money(BOOK_PTS)} if you pick the textbook's.${mine ? ` <b style="color:var(--ok)">✓ Your team voted ${mine.k}${L.normName(mine.by) === L.normName(ctx.me.name) ? "" : " (" + esc(mine.by) + ")"}.</b> Tap another to change it.` : ""}</p>
     <div style="display:grid;gap:10px">${(st.wl || []).map(x => { const ownS = x.tid === tid, pick = mine && mine.k === x.k; return `<button class="btn sec" data-k="${x.k}" ${ownS ? "disabled" : ""} style="text-align:left;display:flex;gap:14px;align-items:center;padding:14px 16px;${pick ? "background:var(--ok);color:#fff" : ""}"><span class="osw" style="font-size:1.8em;min-width:1.1em">${x.k}</span><span style="font-weight:500">${esc(x.text)}${ownS ? " <i>(yours)</i>" : ""}</span></button>` }).join("")}</div></div>`)) return;
  L.app().querySelectorAll("[data-k]").forEach(b => b.onclick = () => { const v = { r, k: b.dataset.k, at: L.SNOW() }; ctx.rec.v = v; ctx.save({ v }); L.beep(740, .1); VIEW = ""; voteView(L.P.state, ctx, team) });
}

/* ============================== TEACHER ============================== */
let TICK = null, AUTO = null;
function rows() {
  const st = L.H.state;
  const r = liveTeams().map(t => ({ pid: t.id, team: t.name, name: memberNames(t), bank: bankOf(st, t.id), right: (st.rights || {})[t.id] || 0 }));
  r.sort((a, b) => b.bank - a.bank || b.right - a.right || a.team.localeCompare(b.team));
  return L.rankRows(r.map(x => ({ ...x, line: `${esc(x.team)} · ${money(x.bank)}`, sub: `${x.right} right` })), x => x.bank + "|" + x.right);
}
// ---------- Why Vote (Balderdash style) ----------
function teamVote(t, st, recs) { let best = null; t.m.forEach(pid => { const r = recs[pid], v = r && r.v; if (v && v.r === st.r && v.at >= (st.vAt || 0) && (!best || v.at > best.at)) best = { ...v, by: r.name } }); return best }
function openVote() {
  const st = L.H.state, r = st.r, res = (st.res || {})[r] || {};
  const list = Object.entries(res).filter(([, x]) => x.why && x.why.trim()).map(([tid, x]) => ({ tid, text: x.why.trim() }));
  list.push({ tid: "BOOK", text: ROUNDS[r].book });
  const wl = L.shuffle(L.rng(Date.now() % 2147483647), list).map((x, i) => ({ ...x, k: LET[i] }));
  L.setState({ sub: "vote", wl, vAt: L.SNOW(), vlocks: {} });
}
function settleVotes() {
  const st = L.H.state; if (st.sub !== "vote") return;
  const banks = { ...(st.banks || {}) }, tally = {}, earn = {}, picks = {};
  (st.wl || []).forEach(x => tally[x.k] = 0);
  liveTeams().forEach(t => { const v = teamVote(t, st, L.H.recs), item = v && (st.wl || []).find(x => x.k === v.k); if (!item || item.tid === t.id) return; tally[item.k]++; picks[t.id] = item.k; if (item.tid === "BOOK") earn[t.id] = (earn[t.id] || 0) + BOOK_PTS });
  (st.wl || []).forEach(x => { if (x.tid !== "BOOK" && tally[x.k]) earn[x.tid] = (earn[x.tid] || 0) + VOTE_PTS * tally[x.k] });
  Object.entries(earn).forEach(([tid, e]) => banks[tid] = bankOf(st, tid) + e);
  L.setState({ sub: "votes", banks, vlocks: {}, vres: { ...(st.vres || {}), [st.r]: { tally, earn, picks } } });
}
function hostVote(fresh) {
  const st = L.H.state, ps = liveTeams(), votes = {}; ps.forEach(t => votes[t.id] = teamVote(t, st, L.H.recs));
  const done = ps.filter(t => votes[t.id]);
  const vl = {}; ps.forEach(t => { if (votes[t.id]) vl[t.id] = votes[t.id] });
  if (JSON.stringify(vl) !== JSON.stringify(st.vlocks || {})) { st.vlocks = vl; L.H.N.set(`games/${L.H.code}/state`, st).catch(() => { }) }
  if (ps.length && done.length === ps.length && !AUTO) { AUTO = setTimeout(() => { AUTO = null; const s2 = L.H.state; if (s2.sub === "vote" && s2.r === st.r) settleVotes() }, 1500) }
  if (!fresh && $("#vcnt")) { $("#vcnt").textContent = done.length === ps.length && ps.length ? "Everyone voted! Revealing..." : `${done.length} of ${ps.length} teams voted`; return }
  clearInterval(TICK); L.head(`Round ${st.r + 1} · Why Vote`);
  L.app().innerHTML = `<div class="panel"><div class="row" style="justify-content:space-between"><div><div class="kick">Round ${st.r + 1} · Why Vote</div><div class="bigq">Which sentence explains it best?</div>
      <p style="font-size:1.15em;margin:4px 0 0">One of these is from the <b>textbook</b>. Vote on your iPad (not your own). <b>+${money(VOTE_PTS)}</b> for every vote your sentence gets. <b>+${money(BOOK_PTS)}</b> if you pick the textbook's.</p></div>
      <div class="center"><div class="osw" id="vcnt" style="font-size:1.5em">${done.length} of ${ps.length} teams voted</div><div class="acts" style="justify-content:center"><button class="btn" id="sv">Show the votes ▶</button></div></div></div></div>
    <div style="display:grid;gap:10px">${(st.wl || []).map(x => `<div class="card12" style="display:flex;gap:16px;align-items:center"><div class="osw" style="font-size:2.4em;color:var(--red);min-width:1.2em">${x.k}</div><div style="font-size:1.45em">${esc(x.text)}</div></div>`).join("")}</div>`;
  $("#sv").onclick = settleVotes;
}
function hostVotes() {
  const st = L.H.state, r = st.r, vr = (st.vres || {})[r] || { tally: {}, earn: {}, picks: {} }, byId = Object.fromEntries(teamsOf(st).map(t => [t.id, t]));
  L.head(`Round ${r + 1} · Why Vote results`);
  const items = (st.wl || []).slice().sort((a, b) => (vr.tally[b.k] || 0) - (vr.tally[a.k] || 0));
  L.app().innerHTML = `<div class="hostgrid"><div class="panel"><div class="kick">Round ${r + 1} · Why Vote results</div>
      ${items.map(x => { const book = x.tid === "BOOK", t = byId[x.tid]; return `<div class="card12" style="margin-top:10px;display:flex;gap:16px;align-items:center;${book ? "border:3px solid var(--ok)" : ""}"><div class="osw" style="font-size:2.2em;color:var(--red);min-width:1.2em">${x.k}</div><div style="flex:1"><div style="font-size:1.3em">${esc(x.text)}</div><div style="margin-top:4px;font-weight:700;color:${book ? "var(--ok)" : "var(--mu)"}">${book ? "📖 The textbook" : "Team " + esc(t ? t.name : "?") + (t ? " · " + esc((t.names || []).join(" & ")) : "")}</div></div><div class="center"><div class="osw" style="font-size:2.4em">${vr.tally[x.k] || 0}</div><div class="muted">vote${(vr.tally[x.k] || 0) === 1 ? "" : "s"}</div>${!book && vr.tally[x.k] ? `<div style="color:var(--ok);font-weight:700">+${money(VOTE_PTS * vr.tally[x.k])}</div>` : ""}</div></div>` }).join("")}
      <div class="acts"><button class="btn" id="nx">${r < NR - 1 ? `Round ${r + 2} ▶` : "Double Down ▶"}</button><button class="btn sec" id="stand">All standings</button></div></div>
    <div class="panel"><h3 style="font-size:1.5em">Leaderboard</h3>${rows().slice(0, 10).map(t => `<div class="lead"><span class="r">${t.rank}</span><span class="n"><b>${esc(t.team)}</b> ${vr.earn[t.pid] ? `<span style="color:var(--ok);font-weight:700">+${money(vr.earn[t.pid])}</span>` : ""}</span><span class="rec">${money(t.bank)}</span></div>`).join("")}</div></div>`;
  $("#nx").onclick = () => openRound(r + 1); $("#stand").onclick = () => L.standingsView();
}
// late arrivals join the smallest team; names are copied into state so iPads can show teammates
function syncTeams() {
  const st = L.H.state; if (!st.teams || !st.teams.length) return false;
  const out = st.out || [], placed = new Set(st.teams.flatMap(t => t.m)), late = L.active().filter(p => !placed.has(p.pid));
  const teams = st.teams.map(t => ({ ...t, m: t.m.slice() }));
  late.forEach(p => { const live = x => x.m.filter(pid => !out.includes(pid)).length; teams.sort((a, b) => live(a) - live(b) || a.id.localeCompare(b.id)); teams[0].m.push(p.pid) });
  teams.sort((a, b) => +a.id.slice(1) - +b.id.slice(1));
  teams.forEach(t => t.names = t.m.filter(pid => L.H.recs[pid]).map(pid => L.H.recs[pid].name));
  if (JSON.stringify(teams) !== JSON.stringify(st.teams)) { L.setState({ teams }); return true }
  return false;
}
function hostTeams() {
  const st = L.H.state; L.head("Teams");
  L.app().innerHTML = `<div class="panel"><div class="row" style="justify-content:space-between"><div class="hnow"><small>${teamsOf(st).length} TEAMS</small>Find your team. Sit together.</div>
      <div class="row"><button class="btn sec" id="shuf">Reshuffle teams</button><button class="btn" id="go">Open Round 1 ▶</button></div></div>
      <p style="font-size:1.1em;margin:8px 0 0">Teammates share one bank and one bid. Either iPad can lock in. Late arrivals join the smallest team on their own.</p></div>
    <div class="tiles" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr))">${teamsOf(st).map(t => `<div class="tile"><div class="tn" style="font-size:1.8em;color:var(--red)">${esc(t.name)}</div><div style="font-size:1.35em;font-weight:600">${t.m.map(pid => esc((L.H.recs[pid] && L.H.recs[pid].name) || "?")).join("<br>")}</div></div>`).join("")}</div>
    <div class="row" style="margin-top:12px"><button class="btn sec" id="qrb">Join QR</button><button class="btn sec" id="erase">Erase game</button></div>`;
  $("#shuf").onclick = () => { if (confirm("Make new random teams?")) L.setState({ teams: makeTeams(st.size) }) };
  $("#go").onclick = () => openRound(0); $("#qrb").onclick = L.showJoinQR; $("#erase").onclick = L.hostErase;
}
function hostRender(fresh) {
  const st = L.H.state;
  if (L.H.view === "finale" || L.H.view === "standings") { if (!fresh) return }
  if (st.phase === "end") { clearInterval(TICK); if (fresh) L.finale("Adjustment Auction · Top 5 teams", () => L.setState({ phase: "round", sub: "reveal" })); return }
  L.stopFireworks(); L.H.view = "";
  if (st.phase === "lobby") { clearInterval(TICK); return L.lobby({ how: `<b>Everyone joins on their own iPad</b> with their name. Then one click makes random teams of ${st.size} (${st.size === 2 ? "one team of 3 if the count is odd" : "a team of 4 if it doesn't divide evenly"}).`, startLabel: `Make teams of ${st.size}`, min: 2, unit: "student", units: "students", onStart: () => { const teams = makeTeams(st.size); L.setState({ phase: "teams", teams }); setTimeout(syncTeams, 50) } }) }
  if (syncTeams()) return;
  if (st.phase === "teams") { clearInterval(TICK); return hostTeams() }
  if (st.sub === "bid") return hostBid(fresh);
  if (st.sub === "vote") return hostVote(fresh);
  if (st.sub === "votes") { clearInterval(TICK); return hostVotes() }
  clearInterval(TICK); return hostReveal();
}
function openRound(r) { const st = L.H.state, s = L.SNOW() + 1500, secs = r === NR ? st.ddSecs : st.secs; L.setState({ phase: "round", r, sub: "bid", openAt: s - 1500, endAt: s + secs * 1000 }) }
function hostBid(fresh) {
  const st = L.H.state, r = st.r, dd = r === NR, ps = liveTeams(), bids = {}; ps.forEach(t => bids[t.id] = teamBid(t, st, L.H.recs));
  const locked = ps.filter(t => bids[t.id]);
  // share each team's lock with both iPads (only when something changed)
  const locks = {}; ps.forEach(t => { if (bids[t.id]) locks[t.id] = bids[t.id] });
  if (JSON.stringify(locks) !== JSON.stringify(st.locks || {})) { st.locks = locks; L.H.N.set(`games/${L.H.code}/state`, st).catch(() => { }) }
  if (ps.length && locked.length === ps.length && !AUTO) { AUTO = setTimeout(() => { AUTO = null; const s2 = L.H.state; if (s2.phase === "round" && s2.sub === "bid" && s2.r === r) settle() }, 1500) }
  if (!fresh && $("#tiles")) { $("#tiles").innerHTML = tiles(ps, st, bids); $("#cnt").textContent = locked.length === ps.length && ps.length ? "Everyone's in! Revealing..." : `${locked.length} of ${ps.length} locked in`; return }
  clearInterval(TICK); L.head(dd ? "Double Down" : `Round ${r + 1} of ${NR}`);
  L.app().innerHTML = `<div class="hostgrid"><div class="panel"><div class="kick">${dd ? "Double Down · Final round" : `Round ${r + 1} of ${NR}`}</div>
      <div class="bigq" style="margin:6px 0 4px">${dd ? "Net cash provided by operating activities = ?" : ROUNDS[r].ask}</div>
      <div style="font-size:1.3em;margin-bottom:12px">${dd ? "Build the whole operating section. Wager up to everything." : "Add, subtract, or no adjustment? By how much? Lock in your wager."}</div>
      ${isWhy(r) ? `<div class="undef" style="margin:0 0 12px;font-size:1.2em">✍️ <b>Why Round!</b> Teams also write one sentence explaining why. After the answer, everyone votes on the best sentence for extra cash.</div>` : ""}
      ${bsTable(dd ? null : ROUNDS[r].id)}</div>
    <div><div class="panel center"><div class="htimer" id="tm">0:00</div><div class="osw" id="cnt" style="font-size:1.5em">${locked.length} of ${ps.length} locked in</div><div class="muted">Reveals as soon as every team locks in</div>
      <div class="acts" style="justify-content:center"><button class="btn" id="rev">Reveal now ▶</button><button class="btn sec" id="more">+30 sec</button></div></div>
      <div class="panel"><div class="tiles" id="tiles">${tiles(ps, st, bids)}</div></div>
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
function tiles(ps, st, bids) { return ps.map(t => { const b = bids[t.id]; return `<div class="tile ${b ? "done" : ""}"><div class="tn">${esc(t.name)}</div><div class="ts">${esc(memberNames(t))}</div><div class="ts">${b ? "✓ Locked in" : "Thinking..."} · ${money(bankOf(st, t.id))}</div></div>` }).join("") || `<p class="muted">No teams yet.</p>` }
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
      <div class="acts">${isWhy(r) ? `<button class="btn" id="vote">Why Vote ▶</button>` : r < NR - 1 ? `<button class="btn" id="nx">Round ${r + 2} ▶</button>` : r === NR - 1 ? `<button class="btn" id="nx">Double Down ▶</button>` : `<button class="btn" id="fin">Final standings ▶</button>`}<button class="btn sec" id="stand">All standings</button><button class="btn sec" id="end">End game now</button></div></div>
     <div class="panel"><table class="st"><tr><th>Team</th><th>Their call</th><th style="text-align:right">Wager</th><th style="text-align:right">Result</th><th style="text-align:right">Bank</th></tr>
      ${rr.map(t => { const x = res[t.pid] || { none: 1 }; return `<tr><td><b>${esc(t.team)}</b><br><span class="muted" style="font-size:.85em">${esc(t.name)}</span></td><td>${call(x)}</td><td class="n">${x.none ? "" : money(x.w)}</td><td class="n" style="font-weight:700;color:${x.none ? "var(--mu)" : x.ok ? "var(--ok)" : "var(--red)"}">${x.none ? "–" : x.ok ? "+" + money(x.d) + (x.bonus ? ` +${money(x.bonus)} streak` : "") : "−" + money(-x.d) + (x.bail ? " (bailout)" : "")}</td><td class="n osw">${money(t.bank)}</td></tr>` }).join("")}</table></div></div>
    <div class="panel"><h3 style="font-size:1.5em">Leaderboard</h3>${rr.slice(0, 10).map(t => `<div class="lead"><span class="r">${t.rank}</span><span class="n"><b>${esc(t.team)}</b> <span class="muted" style="font-size:.85em">${esc(t.name)}</span></span><span class="rec">${money(t.bank)}</span></div>`).join("")}</div></div>`;
  if ($("#nx")) $("#nx").onclick = () => openRound(r + 1);
  if ($("#vote")) $("#vote").onclick = openVote;
  if ($("#fin")) $("#fin").onclick = () => L.setState({ phase: "end" });
  $("#stand").onclick = () => L.standingsView(); $("#end").onclick = () => L.endNow();
}

let SET = { secs: 60, ddSecs: 180, size: 2, ...L.store.get("aucSet", {}) };
if (L.ROLE === "teacher") L.host({
  game: GAME, name: "Adjustment <span>Auction</span>", plain: "Adjustment Auction", studentPath: "/chapter-12/auction", unitCap: "Team",
  setupHTML: () => `<p style="font-size:1.1em">Whole class on the board. <b>Everyone joins on their own iPad with their name</b>, then one click makes random teams. Teammates share one bank and one bid (either iPad can lock in). Every team starts with <b>${money(START)}</b>. Each round, one line from ${CO}'s statements lights up and teams lock in three things: <b>add, subtract or no adjustment</b>, <b>the amount</b>, and <b>a wager</b>.</p>
    <p style="font-size:1.1em">Right (direction and amount) wins the wager. Wrong loses only the wager, and no bid changes nothing. 3 right in a row adds a ${money(STREAK)} streak bonus. A team that hits $0 gets a ${money(BAIL)} bailout, so nobody is ever out.</p>
    <p style="font-size:1.1em">8 rounds (depreciation, A/R, inventory, A/P, a Cash trap, prepaid insurance, wages payable, a gain on sale), then <b>Double Down</b>: build the whole operating section and wager up to everything. About 20 to 25 minutes.</p>
    <div class="fld"><label>Team size</label><div class="chips" id="tsz">${[[2, "Pairs"], [3, "Teams of 3"]].map(([v, l]) => `<button data-v="${v}" aria-pressed="${SET.size === v}">${l}</button>`).join("")}</div></div>
    <div class="fld"><label>Time per round</label><div class="chips" id="sec">${[[45, "45 sec"], [60, "60 sec"], [90, "90 sec"]].map(([v, l]) => `<button data-v="${v}" aria-pressed="${SET.secs === v}">${l}</button>`).join("")}</div></div>
    <div class="fld"><label>Double Down time</label><div class="chips" id="dds">${[[120, "2 min"], [180, "3 min"], [240, "4 min"]].map(([v, l]) => `<button data-v="${v}" aria-pressed="${SET.ddSecs === v}">${l}</button>`).join("")}</div></div>`,
  wireSetup: () => { const chips = (id, k) => document.querySelectorAll(`#${id} button`).forEach(b => b.onclick = () => { SET[k] = +b.dataset.v; L.store.set("aucSet", SET); document.querySelectorAll(`#${id} button`).forEach(x => x.setAttribute("aria-pressed", x === b)) }); chips("sec", "secs"); chips("dds", "ddSecs"); chips("tsz", "size") },
  newState: () => ({ secs: SET.secs, ddSecs: SET.ddSecs, size: SET.size, teams: [], banks: {}, streaks: {}, rights: {}, res: {}, locks: {} }),
  render: hostRender,
  standings: rows
});
else L.player({ game: GAME, name: "Adjustment <span>Auction</span>", plain: "Adjustment Auction", joinTitle: "Adjustment Auction", joinBlurb: "Type the code on the board and your name. Your teacher will put you on a team.", nameLabel: "Your name", namePH: "First name, last initial", render: playerRender });
})();
