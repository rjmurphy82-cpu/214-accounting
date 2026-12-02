/* ======================================================================
   Where'd the Cash Go? (Chapter 12 opener)
   Husky Hoodie Co. made $50,000 of profit, but its cash only went up $8,000.
   Teams (1 iPad each) work 7 clue cards:
     Stage 1: does each clue ADD cash or TAKE cash away compared to profit?
              A live meter runs from $50,000 down to the $8,000 the bank shows.
     Stage 2: sort the same clues: running the business (operating),
              long-term assets (investing), or owners and lenders (financing).
   First team to finish both stages wins. Wrong answers cost only time.
   The teacher's reveal builds the bridge line by line: it is the indirect
   method, before anyone has called it that.
   ====================================================================== */
(function () {
"use strict";
const L = window.L12, { $, esc, money } = L;
const GAME = "cashgap";
const NI = 50000, CASH = 8000;
const CLUES = [
  { id: "dep", amt: 9000, sec: "o", label: "Depreciation", fact: "We recorded <b>$9,000 of depreciation</b> on our screen-printing machine. Nobody wrote a check for it.", why: "Depreciation lowered profit, but no cash left the building. Cash is $9,000 better than profit says." },
  { id: "ar", amt: -20000, sec: "o", label: "Accounts Receivable went up", fact: "Customers owe us <b>$20,000 more</b> at the end of the year than at the start. The sales count in profit, but we haven't collected yet.", why: "The sales are in profit, but the cash isn't in the bank yet. Cash is $20,000 behind profit." },
  { id: "inv", amt: -15000, sec: "o", label: "Inventory went up", fact: "We bought <b>$15,000 more hoodies</b> than we sold. They're sitting in the stockroom.", why: "We paid cash for hoodies that aren't an expense yet, because they haven't sold." },
  { id: "ap", amt: -6000, sec: "o", label: "Accounts Payable went down", fact: "We paid down our old bills. What we owe suppliers (Accounts Payable) <b>dropped by $6,000</b>.", why: "Cash left to pay off bills from last year. Those weren't this year's expenses." },
  { id: "unearned", amt: 4000, sec: "o", label: "Unearned Revenue went up", fact: "A school club <b>prepaid $4,000</b> for spring hoodies we haven't made yet.", why: "The cash is in the bank, but it isn't profit until we deliver the hoodies." },
  { id: "van", amt: -10000, sec: "i", label: "Bought a delivery van", fact: "We bought a <b>$10,000 used delivery van</b> and paid cash.", why: "Cash went out, but a van is an asset, not an expense, so profit never saw it." },
  { id: "div", amt: -4000, sec: "f", label: "Paid a dividend", fact: "The owners took a <b>$4,000 cash dividend</b>.", why: "Dividends aren't an expense, so profit never saw this cash leave." }
];
const BONUS = [
  { amt: 5000, sec: "o", fact: "Customers paid off <b>$5,000</b> of old bills they owed us from last year. Accounts Receivable went down.", why: "Money came into the bank, but those sales were part of last year's profit, not this year's." },
  { amt: 2000, sec: "i", fact: "We sold an old heat press for <b>$2,000</b> cash.", why: "Money came into the bank from selling something we owned for years." },
  { amt: 10000, sec: "f", fact: "We borrowed <b>$10,000</b> from the bank.", why: "Money came into the bank, but a loan isn't income, so profit didn't change." },
  { amt: -6000, sec: "o", fact: "We paid <b>$6,000</b> in advance for next year's shop rent.", why: "Money left the bank now, but it's next year's expense, so this year's profit didn't change." },
  { amt: 1500, sec: "o", fact: "We owe our workers <b>$1,500</b> more in wages than last year. Payday is next week.", why: "The wages lowered profit, but the money hasn't left the bank yet." },
  { amt: -3000, sec: "f", fact: "We paid back <b>$3,000</b> of the bank loan.", why: "Money left the bank, but paying back a loan isn't an expense, so profit didn't change." },
  { amt: 20000, sec: "f", fact: "The owners bought <b>$20,000</b> of new shares in the company.", why: "Money came in from the owners. That isn't profit." },
  { amt: -5000, sec: "i", fact: "We bought <b>$5,000</b> of another company's stock as an investment.", why: "Money left the bank for an investment we plan to hold, not an expense." },
  { amt: 4000, sec: "o", fact: "We sold <b>$4,000</b> worth of hoodies we bought last year, so Inventory went down.", why: "Profit subtracted the cost of those hoodies, but we paid for them last year. No money left the bank this year." },
  { amt: -1200, sec: "o", fact: "We paid <b>$1,200</b> of taxes we owed from last year.", why: "Money left the bank, but those were last year's taxes, so this year's profit didn't change." }
];
const HINT = "Ask: what happened to the bank account? What happened to profit? If the bank did better than profit, cash is HIGHER. If the bank did worse, cash is LOWER.";
const SECS = { o: ["Running the business", "Operating"], i: ["Long-term assets", "Investing"], f: ["Owners and lenders", "Financing"] };
const BYID = Object.fromEntries(CLUES.map(c => [c.id, c]));
const TOTAL = CLUES.length * 2;
const sgn = n => (n >= 0 ? "+ " : "− ") + money(Math.abs(n)).replace("−", "");

function solved(rec) { return Object.keys((rec && rec.s1) || {}).length + Object.keys((rec && rec.s2) || {}).length }
function rows() {
  const st = L.H.state, r = L.active().map(p => ({ p, n: solved(p), done: p.doneAt || 0, miss: p.miss || 0 }));
  r.sort((a, b) => (a.done && b.done ? a.done - b.done : a.done ? -1 : b.done ? 1 : b.n - a.n || a.miss - b.miss || a.p.name.localeCompare(b.p.name)));
  return r.map((x, i) => ({ pid: x.p.pid, name: x.p.name, rank: i + 1, line: x.done ? mmssFrom(x.done - (st.startAt || x.done)) : `${x.n} of ${TOTAL}`, sub: `${x.n} of ${TOTAL} solved, ${x.miss} wrong tries, ${x.p.bonus || 0} bonus cards` }));
}
const mmssFrom = ms => L.mmss(ms / 1000);

/* ============================== TEAM iPAD ============================== */
let VIEW = "", LOCKT = 0;
function show(key, html) { if (VIEW === key) return false; VIEW = key; L.app().innerHTML = html; return true }
function order(pid) { return L.shuffle(L.rng(L.hashStr(pid + "cg")), CLUES.map(c => c.id)) }
function meter(run, hit) {
  return `<div class="meter"><div class="m"><small>Profit</small><b>${money(NI)}</b></div><div class="arrow">→</div><div class="m goal ${hit ? "hit" : ""}"><small>Bank says cash went up</small><b>${money(CASH)}</b></div></div>
   <div class="card12 center" style="margin-bottom:12px"><div class="muted">Profit adjusted by your clues so far</div><div class="osw" style="font-size:2.6em;color:${hit ? "var(--ok)" : "var(--ink)"}">${money(run)}</div><div class="muted">Gap still to explain: <b>${money(run - CASH)}</b></div></div>`
}
function playerRender(st, ctx) {
  const rec = ctx.rec;
  if (st.phase === "lobby") return show("lobby", `<div class="panel center"><h1 style="font-size:2.2em">You're in, ${esc(ctx.me.name)}!</h1><p style="font-size:1.2em">Wait for your teacher to start. Then figure out where Husky Hoodie Co.'s cash went.</p></div>`);
  if (st.phase === "end" || st.phase === "reveal") {
    const done = rec.doneAt;
    return show("over" + st.phase + done, `<div class="panel center"><h1 style="font-size:2.2em">${done ? "Case closed!" : "Time's up!"}</h1><p style="font-size:1.25em">${done ? "Your team explained every dollar." : `Your team solved ${solved(rec)} of ${TOTAL}.`}</p><p style="font-size:1.2em"><b>Eyes on the board.</b> Your teacher is walking through the answer.</p></div>`);
  }
  // play
  const ord = order(ctx.me.pid), s1 = rec.s1 || {}, s2 = rec.s2 || {};
  const run = NI + Object.keys(s1).reduce((a, k) => a + BYID[k].amt, 0);
  const next1 = ord.find(id => !s1[id]), next2 = ord.find(id => !s2[id]);
  if (next1) return stage1(ctx, next1, run, Object.keys(s1).length);
  if (next2) return stage2(ctx, next2, Object.keys(s2).length);
  if (!rec.doneAt) ctx.save({ doneAt: L.SNOW() });
  return bonus(ctx, st);
}
/* ---------- bonus cards for teams that finish early (they don't change the standings) ---------- */
let BSTEP = {};
function bonus(ctx, st) {
  const rec = ctx.rec, i = rec.bi || 0, got = rec.bonus || 0;
  const top = `<div class="okbox" style="margin:0 0 12px"><b>✓ Case closed${st && st.startAt && rec.doneAt ? " in " + mmssFrom(rec.doneAt - st.startAt) : ""}!</b> Your finish time is locked in. While the other teams finish, try the bonus cards.</div>`;
  if (i >= BONUS.length) return show("bdone", `${top}<div class="panel center"><div class="lockbig">ALL ${BONUS.length} BONUS CARDS DONE</div><p style="font-size:1.25em">Nice work. Watch the board for the other teams.</p></div>`);
  const b = BONUS[i], step = BSTEP.i === i ? BSTEP.s : 0;
  const headB = `<div class="row" style="justify-content:space-between;margin-bottom:8px"><div class="kick">Bonus card ${i + 1} of ${BONUS.length}</div><span class="pill">Bonus solved: <b>${got}</b></span></div>`;
  if (step === 0) {
    if (!show("b" + i + "a", `${top}${headB}<div class="card12"><div class="fact">${b.fact}</div>
      <p class="lbl" style="font-size:1.15em">Compared to profit, does this make cash HIGHER or LOWER?</p>
      <div class="choice c2"><button class="b-add" data-d="1">Cash is HIGHER<small>+ ${money(Math.abs(b.amt))}</small></button><button class="b-sub" data-d="-1">Cash is LOWER<small>− ${money(Math.abs(b.amt))}</small></button></div><div id="fb"></div></div>`)) return;
    L.app().querySelectorAll("[data-d]").forEach(x => x.onclick = () => {
      if (Date.now() < LOCKT) return;
      if (Math.sign(b.amt) === +x.dataset.d) { L.beep(880, .12); L.app().querySelectorAll("[data-d]").forEach(y => y.disabled = true); $("#fb").innerHTML = `<div class="okbox"><b>Yes! ${sgn(b.amt)}.</b> ${b.why}</div>`; setTimeout(() => { BSTEP = { i, s: 1 }; VIEW = ""; bonus(ctx, L.P.state) }, 2200) }
      else { L.beep(220, .2); LOCKT = Date.now() + 1500; $("#fb").innerHTML = `<div class="nobox"><b>Not quite.</b> ${HINT}</div>` }
    });
    return;
  }
  if (!show("b" + i + "b", `${top}${headB}<div class="card12"><div class="fact">${b.fact}</div><p class="muted">${sgn(b.amt)} to cash</p>
    <p class="lbl" style="font-size:1.15em">What kind of cash flow is this?</p>
    <div class="choice c3"><button class="b-o" data-s="o">Running the business<small>day-to-day</small></button><button class="b-i" data-s="i">Long-term assets<small>buying or selling them</small></button><button class="b-f" data-s="f">Owners and lenders<small>stock, loans, dividends</small></button></div><div id="fb"></div></div>`)) return;
  L.app().querySelectorAll("[data-s]").forEach(x => x.onclick = () => {
    if (Date.now() < LOCKT) return;
    if (x.dataset.s === b.sec) {
      L.beep(990, .12); L.app().querySelectorAll("[data-s]").forEach(y => y.disabled = true);
      $("#fb").innerHTML = `<div class="okbox"><b>Right: ${SECS[b.sec][0]}</b> (${SECS[b.sec][1]}). Bonus card solved!</div>`;
      setTimeout(() => { rec.bi = i + 1; rec.bonus = got + 1; ctx.save({ bi: i + 1, bonus: got + 1 }); BSTEP = {}; VIEW = ""; bonus(ctx, L.P.state) }, 1600);
    } else { L.beep(220, .2); LOCKT = Date.now() + 1500; $("#fb").innerHTML = `<div class="nobox"><b>Not that one.</b> Everyday business, a long-term asset, or money to or from owners and lenders?</div>` }
  });
}
function stage1(ctx, id, run, n) {
  const c = BYID[id];
  if (!show("s1" + id, `<div class="kick">Stage 1 of 2 · Clue ${n + 1} of ${CLUES.length}</div>${meter(run, false)}
    <div class="card12"><div class="fact">${c.fact}</div>
    <p class="lbl" style="font-size:1.15em">Compared to profit, does this make cash HIGHER or LOWER?</p>
    <div class="choice c2"><button class="b-add" data-d="1">Cash is HIGHER<small>+ ${money(Math.abs(c.amt))}</small></button><button class="b-sub" data-d="-1">Cash is LOWER<small>− ${money(Math.abs(c.amt))}</small></button></div>
    <div id="fb"></div></div>`)) return;
  L.app().querySelectorAll("[data-d]").forEach(b => b.onclick = () => {
    if (Date.now() < LOCKT) return;
    const ok = Math.sign(c.amt) === +b.dataset.d;
    if (ok) {
      L.beep(880, .12); L.app().querySelectorAll("[data-d]").forEach(x => x.disabled = true);
      $("#fb").innerHTML = `<div class="okbox"><b>Yes! ${sgn(c.amt)}.</b> ${c.why}</div>`;
      setTimeout(() => { const s1 = { ...(ctx.rec.s1 || {}), [id]: 1 }; ctx.save({ ["s1/" + id]: 1 }); ctx.rec.s1 = s1; VIEW = ""; playerRender(L.P.state, ctx) }, 2200);
    } else {
      L.beep(220, .2); LOCKT = Date.now() + 1500; ctx.save({ miss: (ctx.rec.miss || 0) + 1 });
      $("#fb").innerHTML = `<div class="nobox"><b>Not quite.</b> ${HINT} Try again.</div>`;
    }
  });
}
function stage2(ctx, id, n) {
  const c = BYID[id];
  if (!show("s2" + id, `<div class="kick">Stage 2 of 2 · Sort clue ${n + 1} of ${CLUES.length}</div>
    <div class="okbox" style="margin-bottom:12px"><b>Gap closed!</b> Profit of ${money(NI)} adjusted by all 7 clues = ${money(CASH)}, exactly what the bank shows. Now sort the clues.</div>
    <div class="card12"><div class="fact"><b>${esc(c.label)}</b> (${sgn(c.amt)})</div><div class="muted" style="margin-top:4px">${c.fact.replace(/<[^>]+>/g, "")}</div>
    <p class="lbl" style="font-size:1.15em">What kind of cash flow is this?</p>
    <div class="choice c3"><button class="b-o" data-s="o">Running the business<small>day-to-day</small></button><button class="b-i" data-s="i">Long-term assets<small>buying or selling them</small></button><button class="b-f" data-s="f">Owners and lenders<small>stock, loans, dividends</small></button></div>
    <div id="fb"></div></div>`)) return;
  L.app().querySelectorAll("[data-s]").forEach(b => b.onclick = () => {
    if (Date.now() < LOCKT) return;
    if (b.dataset.s === c.sec) {
      L.beep(880, .12); L.app().querySelectorAll("[data-s]").forEach(x => x.disabled = true);
      $("#fb").innerHTML = `<div class="okbox"><b>Right: ${SECS[c.sec][0]}.</b> Accountants call this <b>${SECS[c.sec][1]}</b>.</div>`;
      setTimeout(() => { ctx.rec.s2 = { ...(ctx.rec.s2 || {}), [id]: 1 }; ctx.save({ ["s2/" + id]: 1 }); VIEW = ""; playerRender(L.P.state, ctx) }, 1600);
    } else {
      L.beep(220, .2); LOCKT = Date.now() + 1500; ctx.save({ miss: (ctx.rec.miss || 0) + 1 });
      $("#fb").innerHTML = `<div class="nobox"><b>Not that one.</b> Is this the everyday business, a long-term asset like a building or vehicle, or money to or from owners and lenders?</div>`;
    }
  });
}

/* ============================== TEACHER ============================== */
const story = `<div class="card12" style="background:var(--ink);color:#fff"><div class="kick" style="color:#ff8a9c">The case of Husky Hoodie Co.</div>
  <div class="bigq" style="margin-top:6px">Profit: ${money(NI)}. Cash in the bank went up only ${money(CASH)}.</div>
  <div style="font-size:1.4em;margin-top:8px">Where did the other <b style="color:#ffd36b">${money(NI - CASH)}</b> go?</div></div>`;
let TICK = null;
function hostRender(fresh) {
  const st = L.H.state;
  if (L.H.view === "finale" || L.H.view === "standings") { if (!fresh) return }
  clearInterval(TICK);
  if (st.phase === "end") { if (fresh) L.finale("Where'd the Cash Go? · Fastest detectives", () => L.setState({ phase: "reveal" })); return }
  L.stopFireworks(); L.H.view = "";
  if (st.phase === "lobby") return L.lobby({ how: "<b>One iPad per team.</b> Pick a team name. Each team gets 7 clue cards about Husky Hoodie Co.", startLabel: "Start the case", unit: "team", units: "teams", onStart: () => L.setState({ phase: "play", startAt: L.SNOW() }) });
  if (st.phase === "play") return hostPlay();
  if (st.phase === "reveal") return hostReveal();
}
function hostPlay() {
  const st = L.H.state; L.head("Case open");
  const r = rows(), fin = r.filter(x => L.H.recs[x.pid] && L.H.recs[x.pid].doneAt);
  L.app().innerHTML = `<div class="hostgrid"><div>${story}
     <div class="panel" style="margin-top:16px"><div class="row" style="justify-content:space-between"><div class="hnow"><small>CASE TIMER</small><span id="tm" class="osw">0:00</span></div>
     <div class="row"><button class="btn" id="rev">Reveal the answer ▶</button></div></div>
     <p style="font-size:1.1em;margin:10px 0 0">Teams that finish get <b>10 bonus cards</b> while they wait. Bonus cards do not change the standings. <b>Stage 1:</b> does each clue make cash higher or lower than profit? <b>Stage 2:</b> sort each clue by what kind of cash flow it is.</p></div></div>
    <div><div class="panel"><h3 style="font-size:1.4em">Cases closed: ${fin.length} of ${r.length}</h3>
     ${fin.map((x, i) => `<div class="lead"><span class="r">${i + 1}</span><span class="n">${esc(x.name)}</span><span class="rec">${x.line}</span></div>`).join("") || `<p class="muted">Nobody yet.</p>`}</div>
     <div class="row"><button class="btn sec" id="qrb">Join QR</button><button class="btn sec" id="end">End game now</button></div></div></div>
   <div class="panel"><div class="tiles">${L.active().map(p => { const n = solved(p), d = !!p.doneAt; return `<div class="tile ${d ? "done" : ""}"><div class="tn">${esc(p.name)}</div><div class="ts">${d ? `✓ Case closed${p.bonus ? " · Bonus " + p.bonus : ""}` : n < CLUES.length ? `Stage 1: ${n} of ${CLUES.length} clues` : `Stage 2: sorted ${n - CLUES.length} of ${CLUES.length}`}</div><div class="prog"><i style="width:${n / TOTAL * 100}%"></i></div></div>` }).join("") || `<p class="muted">No teams yet.</p>`}</div></div>`;
  $("#rev").onclick = () => { if (fin.length < r.length && !confirm("Not every team is done. Reveal the answer now?")) return; L.setState({ phase: "reveal", shown: 0 }) };
  $("#qrb").onclick = L.showJoinQR; $("#end").onclick = () => L.endNow();
  const paint = () => { const el = $("#tm"); if (el) el.textContent = L.mmss((L.SNOW() - st.startAt) / 1000) }; paint(); TICK = setInterval(paint, 500);
}
// the bridge, in statement order
const LINES = [
  { t: "sec", label: "Operating activities (running the business)" },
  { label: "Net income (profit)", v: NI, base: 1 },
  ...["dep", "ar", "inv", "ap", "unearned"].map(id => ({ id, label: BYID[id].label, v: BYID[id].amt })),
  { t: "sub", label: "Cash from operating activities", v: 22000 },
  { t: "sec", label: "Investing activities (long-term assets)" },
  { id: "van", label: BYID.van.label, v: BYID.van.amt },
  { t: "sec", label: "Financing activities (owners and lenders)" },
  { id: "div", label: BYID.div.label, v: BYID.div.amt },
  { t: "tot", label: "Change in cash (matches the bank!)", v: CASH }
];
const STEPS = LINES.filter(l => l.t !== "sec").length;
function hostReveal() {
  const st = L.H.state, shown = st.shown || 0; L.head("The answer");
  let k = 0;
  const body = LINES.map(l => {
    if (l.t === "sec") { const nxt = LINES.indexOf(l) + 1; const vis = LINES.slice(0, nxt + 1).filter(x => x.t !== "sec").length <= shown; return `<tr class="sec ${vis ? "" : "hide"}"><td colspan="3">${l.label}</td></tr>` }
    k++; const vis = k <= shown;
    const cls = l.t === "tot" ? "tot" : l.t === "sub" ? "tot" : "";
    const why = l.id ? `<span class="muted" style="font-size:.85em">${BYID[l.id].why}</span>` : l.base ? `<span class="muted" style="font-size:.85em">Start with profit.</span>` : "";
    return `<tr class="${cls} ${vis ? "" : "hide"}"><td>${esc(l.label)}<br>${why}</td><td></td><td class="n ${l.base || l.t ? "" : l.v >= 0 ? "pos" : "neg"}">${l.base || l.t ? money(l.v) : sgn(l.v)}</td></tr>`
  }).join("");
  L.app().innerHTML = `<div class="hostgrid"><div class="panel"><div class="kick">Husky Hoodie Co. · Where the cash went</div>
     <table class="bridge" style="margin-top:8px">${body}</table></div>
    <div><div class="panel">${shown >= STEPS ? `<h2 style="font-size:2em;color:var(--red)">You just built a statement of cash flows.</h2><p style="font-size:1.2em">Starting with profit and adjusting it to cash is called the <b>indirect method</b>. That's today's lesson.</p>` : `<h2 style="font-size:1.6em">Line ${shown} of ${STEPS}</h2><p style="font-size:1.1em">Ask the class before each click: does this one make cash higher or lower than profit?</p>`}
     <div class="acts">${shown < STEPS ? `<button class="btn" id="nx">Next line ▶</button><button class="btn sec" id="all">Show all</button>` : `<button class="btn" id="fin">Final standings ▶</button>`}<button class="btn sec" id="bk">Back to the case</button></div></div>
     <div class="panel"><h3 style="font-size:1.3em">Fastest teams</h3>${rows().slice(0, 5).map(x => `<div class="lead"><span class="r">${x.rank}</span><span class="n">${esc(x.name)}</span><span class="rec">${x.line}</span></div>`).join("")}</div></div></div>`;
  if ($("#nx")) $("#nx").onclick = () => L.setState({ shown: shown + 1 });
  if ($("#all")) $("#all").onclick = () => L.setState({ shown: STEPS });
  if ($("#fin")) $("#fin").onclick = () => L.setState({ phase: "end" });
  $("#bk").onclick = () => L.setState({ phase: "play" });
}

if (L.ROLE === "teacher") L.host({
  game: GAME, name: "Where'd the <span>Cash</span> Go?", plain: "Where'd the Cash Go?", studentPath: "/chapter-12/cash-gap", unitCap: "Team",
  setupHTML: () => `<p style="font-size:1.1em">A 10 to 15 minute opener, before you teach the indirect method. Husky Hoodie Co. made <b>$50,000</b> of profit but its cash only went up <b>$8,000</b>. Teams (one iPad each) work 7 clue cards.</p>
    <p style="font-size:1.1em"><b>Stage 1:</b> does each clue make cash higher or lower than profit? A live meter closes the gap from $50,000 to $8,000. <b>Stage 2:</b> sort each clue as running the business, long-term assets, or owners and lenders. Fastest team to close the case wins. Wrong answers cost a few seconds, never points. Teams that finish early get 10 bonus cards while they wait.</p>
    <p style="font-size:1.1em">Then <b>Reveal the answer</b> builds the statement line by line on the board, and the last line tells them they just did the indirect method.</p>`,
  newState: () => ({}),
  render: hostRender,
  standings: rows
});
else L.player({ game: GAME, name: "Where'd the <span>Cash</span> Go?", plain: "Where'd the Cash Go?", joinTitle: "Where'd the Cash Go?", joinBlurb: "One iPad per team. Type the code on the board and a team name.", nameLabel: "Team name", namePH: "Team name", render: playerRender });
})();
