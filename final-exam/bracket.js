/* ======================================================================
   Math Bracket (Final Exam review, live class game)
   Everyone joins on their own iPad. The class is split into pods of 4.
   Each question is a quick calculation from the final exam study guide,
   with fresh numbers every time, and students TYPE the number.
   Right answers score 500 to 1,000 (faster = more). The first person in
   each pod to get it right earns a +250 Pod Bonus.
   After each round, every pod winner advances, plus the best runners-up
   across the class (about half the players move on). Re-pod, repeat,
   until the Final Four play for the title. Knocked-out players keep
   answering for Comeback points. Scores reset every round.
   ====================================================================== */
(function () {
"use strict";
const L = window.L12, { $, esc, comma } = L;
const GAME = "mathbracket";
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const c2 = n => Math.round(n * 100) / 100;
const $$ = (n, cents) => (n < 0 ? "−$" : "$") + Math.abs(cents ? c2(n) : Math.round(n)).toLocaleString("en-US", cents ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {});
const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const CO = ["Summit Trail", "Lakeshore Coffee", "Redline Bikes", "Northwind Solar", "Maple Street Bakery", "Prairie Power", "Pixel Forge", "Harbor Point", "Copper Kettle", "Bluebird Fitness", "Ironwood Tools", "Riverbend Tours", "Arlington Auto", "Fresh Fork", "Stride Athletic", "Glacier Coolers", "Husky Supply", "Cardinal Print"];
const PODS = "ABCDEFGHIJKLMNOP";

/* ---------------- question makers (one per final-exam skill) ----------------
   each returns {tag, story, g:[[label, value]], find, cents, ans, work} */
const MK = {
  eq() {
    const Li = R(5, 90) * 1000, E = R(5, 90) * 1000, A = Li + E, h = pick(["A", "L", "E"]), co = pick(CO);
    const g = { A: ["Assets", $$(A)], L: ["Liabilities", $$(Li)], E: ["Stockholders' equity", $$(E)] };
    const f = { A: ["Total assets", A, `${comma(Li)} + ${comma(E)}`], L: ["Total liabilities", Li, `${comma(A)} − ${comma(E)}`], E: ["Total stockholders' equity", E, `${comma(A)} − ${comma(Li)}`] }[h];
    return { tag: "Ch 1 · Accounting equation", story: `${co}:`, g: Object.keys(g).filter(k => k !== h).map(k => g[k]), find: f[0], ans: f[1], work: `Assets = Liabilities + Equity → ${f[2]} = ${$$(f[1])}` };
  },
  ni() {
    const co = pick(CO);
    if (Math.random() < .5) {
      const rev = R(80, 180) * 1000, a = R(10, 40) * 1000, b = R(5, 20) * 1000, c = R(1, 9) * 1000, div = R(2, 9) * 1000;
      return { tag: "Ch 1 · Net income", story: `${co}'s year (dividends paid: ${$$(div)}):`, g: [["Service revenue", $$(rev)], ["Wages expense", $$(a)], ["Rent expense", $$(b)], ["Supplies expense", $$(c)]], find: "Net income", ans: rev - a - b - c, work: `${comma(rev)} − ${comma(a)} − ${comma(b)} − ${comma(c)} = ${$$(rev - a - b - c)}. Dividends are not an expense.` };
    }
    const beg = R(10, 80) * 1000, ni = R(5, 60) * 1000, div = R(1, 9) * 1000;
    return { tag: "Ch 1 · Retained earnings", story: `${co}:`, g: [["Retained earnings, Jan 1", $$(beg)], ["Net income", $$(ni)], ["Dividends", $$(div)]], find: "Retained earnings, Dec 31", ans: beg + ni - div, work: `${comma(beg)} + ${comma(ni)} − ${comma(div)} = ${$$(beg + ni - div)}` };
  },
  adj() {
    if (Math.random() < .5) {
      const m = R(1, 9), amt = 12 * R(10, 90) * 10, used = 12 - m;
      return { tag: "Ch 3 · Prepaid adjustment", story: `On ${MON[m]} 1, paid ${$$(amt)} for a 12-month insurance policy.`, g: [], find: "Dec 31 insurance expense", ans: amt / 12 * used, work: `${$$(amt)} ÷ 12 = ${$$(amt / 12)} a month × ${used} months (${MON[m].slice(0, 3)} to Dec) = ${$$(amt / 12 * used)}` };
    }
    const n = pick([6, 8, 10, 12]), m = R(12 - Math.min(n, 6), 10), per = R(2, 30) * 100, tot = per * n, done = 12 - m;
    return { tag: "Ch 3 · Unearned revenue", story: `On ${MON[m]} 1, received ${$$(tot)} in advance for ${n} months of service starting that day.`, g: [], find: "Revenue earned by Dec 31", ans: per * done, work: `${$$(tot)} ÷ ${n} = ${$$(per)} a month × ${done} months (${MON[m].slice(0, 3)} to Dec) = ${$$(per * done)}` };
  },
  dep() {
    const life = pick([4, 5, 8, 10]), base = life * R(20, 120) * 100, salv = R(1, 8) * 500, cost = base + salv, kind = pick(["sl", "uop", "ddb1", "ddb2"]);
    const g = [["Cost", $$(cost)], ["Salvage value", $$(salv)], ["Useful life", life + " years"]];
    if (kind === "sl") return { tag: "Ch 3 · Straight-line", story: "A machine:", g, find: "Annual depreciation expense", ans: base / life, work: `(${comma(cost)} − ${comma(salv)}) ÷ ${life} = ${$$(base / life)}` };
    if (kind === "uop") {
      const rate = pick([.2, .25, .4, .5, .8, 1.2, 1.5, 2]), units = R(4, 40) * 5000, sv = R(1, 8) * 500, ct = rate * units + sv, used = R(1, Math.max(1, Math.floor(units / 4000))) * 1000, ans = c2(rate * used);
      return { tag: "Ch 3 · Units of production", story: `This year the machine produced ${comma(used)} units.`, g: [["Cost", $$(ct)], ["Salvage value", $$(sv)], ["Total expected units", comma(units)]], find: "This year's depreciation expense", ans, cents: !Number.isInteger(ans), work: `(${comma(ct)} − ${comma(sv)}) ÷ ${comma(units)} = ${$$(rate, true)} per unit × ${comma(used)} = ${$$(ans)}` };
    }
    const rt = 2 / life, y1 = cost * rt, y2 = (cost - y1) * rt;
    if (kind === "ddb1") return { tag: "Ch 3 · Double-declining", story: "A machine (double-declining balance):", g, find: "Year 1 depreciation expense", ans: c2(y1), cents: !Number.isInteger(c2(y1)), work: `Rate = 1/${life} × 2 = ${Math.round(rt * 100)}%. ${comma(cost)} × ${Math.round(rt * 100)}% = ${$$(y1)}. Ignore salvage.` };
    return { tag: "Ch 3 · Double-declining", story: "A machine (double-declining balance):", g, find: "Year 2 depreciation expense", ans: c2(y2), cents: !Number.isInteger(c2(y2)), work: `Rate ${Math.round(rt * 100)}%. Year 1: ${$$(y1)}. Book value ${$$(cost - y1)} × ${Math.round(rt * 100)}% = ${$$(y2, !Number.isInteger(c2(y2)))}` };
  },
  disc() {
    const inv = R(8, 60) * 500, ret = R(1, 6) * 250, r = pick([1, 2, 3]), d = R(1, 14), late = Math.random() < .3, paid = d + (late ? R(11, 15) : R(3, 10)), mo = pick(MON.slice(0, 10)), seller = Math.random() < .4;
    const owed = inv - ret, ans = late ? owed : c2(owed * (1 - r / 100));
    return { tag: "Ch 4 · Discounts", story: `${mo} ${d}: ${seller ? "Sold" : "Bought"} ${$$(inv)} of merchandise on account, terms ${r}/10, n/30. ${mo} ${d + 2}: ${seller ? "The customer returned" : "Returned"} ${$$(ret)} of it. ${mo} ${paid}: ${seller ? "Collected" : "Paid"} the balance.`, g: [], find: seller ? "Cash collected" : "Cash paid", ans, cents: !Number.isInteger(ans),
      work: late ? `${mo} ${paid} is past the 10-day window (closes ${mo} ${d + 10}), so no discount: ${comma(inv)} − ${comma(ret)} = ${$$(owed)}` : `Inside the window (closes ${mo} ${d + 10}). (${comma(inv)} − ${comma(ret)}) × ${100 - r}% = ${$$(ans, !Number.isInteger(ans))}` };
  },
  inv() {
    const u = [R(5, 30) * 10, R(5, 30) * 10, R(5, 30) * 10], c1 = R(10, 30), cs = [c1, c1 + R(1, 4), c1 + R(5, 9)];
    const tu = u[0] + u[1] + u[2], tc = u[0] * cs[0] + u[1] * cs[1] + u[2] * cs[2], end = R(2, Math.floor(Math.min(u[0], u[2]) / 10)) * 10, sold = tu - end;
    const g = [["Beginning inventory", `${u[0]} units @ $${cs[0]}`], ["Purchase 1", `${u[1]} units @ $${cs[1]}`], ["Purchase 2", `${u[2]} units @ $${cs[2]}`], ["Units sold", comma(sold)]];
    const k = pick(["wa", "fifo", "lifo"]);
    if (k === "wa") return { tag: "Ch 5 · Weighted average", story: "Inventory for the year:", g: g.slice(0, 3), find: "Weighted average cost per unit", ans: c2(tc / tu), cents: true, tol: .011, work: `${$$(tc)} ÷ ${comma(tu)} units available = ${$$(tc / tu, true)}` };
    if (k === "fifo") return { tag: "Ch 5 · FIFO", story: "Inventory for the year:", g, find: "FIFO ending inventory", ans: end * cs[2], work: `${end} units left, newest cost: ${end} × $${cs[2]} = ${$$(end * cs[2])}` };
    return { tag: "Ch 5 · LIFO", story: "Inventory for the year:", g, find: "LIFO ending inventory", ans: end * cs[0], work: `${end} units left, oldest cost: ${end} × $${cs[0]} = ${$$(end * cs[0])}` };
  },
  bank() {
    if (Math.random() < .5) {
      const bal = R(40, 400) * 50 + R(0, 9), dit = R(10, 80) * 25, o1 = R(2, 40) * 25, o2 = R(2, 40) * 10, ans = bal + dit - o1 - o2;
      return { tag: "Ch 6 · Bank side", story: "Bank reconciliation, bank side:", g: [["Bank statement balance", $$(bal)], ["Deposit in transit", $$(dit)], ["Outstanding check #101", $$(o1)], ["Outstanding check #104", $$(o2)]], find: "Adjusted (reconciled) bank balance", ans, work: `${comma(bal)} + ${comma(dit)} − ${comma(o1)} − ${comma(o2)} = ${$$(ans)}` };
    }
    const bk = R(40, 400) * 50 + R(0, 9), int = R(5, 60), note = R(5, 30) * 100, nsf = R(2, 20) * 25, fee = pick([15, 20, 25, 30]), ans = bk + int + note - nsf - fee;
    return { tag: "Ch 6 · Book side", story: "Bank reconciliation, book side:", g: [["Book balance", $$(bk)], ["Interest earned", $$(int)], ["Note collected by bank", $$(note)], ["NSF check", $$(nsf)], ["Service charge", $$(fee)]], find: "Adjusted (reconciled) book balance", ans, work: `${comma(bk)} + ${int} + ${comma(note)} − ${nsf} − ${fee} = ${$$(ans)}` };
  },
  bad() {
    let target, how;
    if (Math.random() < .5) { target = R(20, 90) * 100; how = [["Aging: estimated uncollectible", $$(target)]] }
    else { const ar = R(50, 300) * 1000, p = pick([2, 3, 4, 5]); target = ar * p / 100; how = [["Accounts receivable", $$(ar)], ["Estimated uncollectible", p + "% of A/R"]] }
    const ex = R(2, 15) * 50, debit = Math.random() < .5, ans = debit ? target + ex : target - ex;
    return { tag: "Ch 7 · Bad debts", story: "Year-end adjustment for bad debts:", g: [...how, ["Allowance balance before adjusting", `${$$(ex)} ${debit ? "DEBIT" : "credit"}`]], find: "Bad debts expense", ans,
      work: `Target ${$$(target)}. ${debit ? `Debit balance: add. ${comma(target)} + ${comma(ex)}` : `Credit balance: subtract. ${comma(target)} − ${comma(ex)}`} = ${$$(ans)}` };
  },
  int() {
    const P = R(5, 40) * 1000, r = pick([4, 5, 6, 8, 9, 10, 12]);
    if (Math.random() < .5) { const d = pick([30, 60, 90, 120, 180]), ans = c2(P * r / 100 * d / 360); return { tag: "Ch 7 · Note interest", story: `A ${$$(P)}, ${r}%, ${d}-day note. Use 360 days.`, g: [], find: "Interest at maturity", ans, cents: !Number.isInteger(ans), work: `${comma(P)} × ${r}% × ${d}/360 = ${$$(ans, !Number.isInteger(ans))}` } }
    const m = pick([1, 2, 3, 4, 5]), start = MON[12 - m], ans = c2(P * r / 100 * m / 12);
    return { tag: "Ch 9 · Accrued interest", story: `On ${start} 1, signed a ${$$(P)}, ${r}%, 1-year note payable.`, g: [], find: "Accrued interest at Dec 31", ans, cents: !Number.isInteger(ans), work: `${start.slice(0, 3)} to Dec = ${m} month${m > 1 ? "s" : ""}. ${comma(P)} × ${r}% × ${m}/12 = ${$$(ans, !Number.isInteger(ans))}` };
  },
  war() {
    const s = R(50, 600) * 1000, p = pick([1, 2, 3, 4, 5]);
    return { tag: "Ch 9 · Warranty", story: `This year's sales were ${$$(s)}. Warranty costs are expected to be ${p}% of sales.`, g: [], find: "Warranty expense for the year", ans: s * p / 100, work: `${comma(s)} × ${p}% = ${$$(s * p / 100)}` };
  },
  bond() {
    const face = R(2, 10) * 100000;
    if (Math.random() < .5) { const c = pick([4, 5, 6, 7, 8, 9, 10]); return { tag: "Ch 10 · Bond interest", story: `${$$(face)} of ${c}% bonds pay interest semiannually.`, g: [], find: "Each interest payment", ans: face * c / 200, work: `${comma(face)} × ${c}% ÷ 2 = ${$$(face * c / 200)}. Use the contract rate.` } }
    const F = [[2, 20, .6730, 16.3514], [3, 20, .5537, 14.8775], [4, 20, .4564, 13.5903], [3, 10, .7441, 8.5302], [4, 10, .6756, 8.1109], [5, 10, .6139, 7.7217], [5, 20, .3769, 12.4622], [6, 10, .5584, 7.3601]];
    const [m, n, pv1, pva] = pick(F), c = pick([2, 3, 4, 5, 6].filter(x => x !== m)), pay = face * c / 100, price = Math.round(face * pv1 + pay * pva);
    return { tag: "Ch 10 · Bond price", story: `${$$(face)} bonds, ${c * 2}% contract rate, semiannual, ${n / 2} years. Market rate ${m * 2}%.`, g: [["Interest payment", $$(pay)], [`PV of $1 (${m}%, ${n} periods)`, pv1.toFixed(4)], [`PV of annuity (${m}%, ${n})`, pva.toFixed(4)]], find: "Issue price", ans: price, tol: 2,
      work: `${comma(face)} × ${pv1.toFixed(4)} + ${comma(pay)} × ${pva.toFixed(4)} = ${$$(price)} (${price > face ? "premium" : "discount"})` };
  },
  stock() {
    const co = pick(CO);
    if (Math.random() < .5) { const sh = R(2, 50) * 1000, par = pick([1, 2, 5, 10]), pr = par + R(1, 25); return { tag: "Ch 11 · Issuing stock", story: `${co} issued ${comma(sh)} shares of ${$$(par)} par common stock at ${$$(pr)} per share.`, g: [], find: "Paid-In Capital in Excess of Par", ans: sh * (pr - par), work: `${comma(sh)} × (${pr} − ${par}) = ${$$(sh * (pr - par))}` } }
    const sh = R(2, 16) * 50000, eps = R(10, 120) * .05, pref = Math.random() < .25 ? 0 : R(1, 30) * 10000, ni = Math.round(eps * sh) + pref;
    return { tag: "Ch 11 · EPS", story: `${co}:`, g: [["Net income", $$(ni)], ["Preferred dividends", $$(pref)], ["Weighted-avg. common shares", comma(sh)]], find: "Earnings per share", ans: c2(eps), cents: true, tol: .011, work: `(${comma(ni)} − ${comma(pref)}) ÷ ${comma(sh)} = ${$$(eps, true)}` };
  },
  cfo() {
    const ni = R(20, 120) * 1000, dep = R(2, 20) * 1000, ch = [["Accounts receivable", 1], ["Inventory", 1], ["Accounts payable", -1], ["Wages payable", -1], ["Prepaid expenses", 1]].sort(() => Math.random() - .5).slice(0, 3);
    let ans = ni + dep; const parts = [`${comma(ni)} + ${comma(dep)}`];
    const g = [["Net income", $$(ni)], ["Depreciation expense", $$(dep)]];
    ch.forEach(([nm, asset]) => { const up = Math.random() < .5, amt = R(1, 15) * 500, eff = (asset > 0 ? (up ? -1 : 1) : (up ? 1 : -1)) * amt; ans += eff; g.push([nm, `${up ? "increased" : "decreased"} ${$$(amt)}`]); parts.push(`${eff < 0 ? "−" : "+"} ${comma(amt)}`) });
    return { tag: "Ch 12 · Operating cash", story: "Indirect method:", g, find: "Net cash from operating activities", ans, work: `${parts.join(" ")} = ${$$(ans)}. Asset up = subtract, liability up = add.` };
  }
};
const SKILLS = [["eq", "Accounting equation"], ["ni", "Net income & RE"], ["adj", "Adjustments"], ["dep", "Depreciation"], ["disc", "Discounts"], ["inv", "Inventory costing"], ["bank", "Bank rec"], ["bad", "Bad debts"], ["int", "Interest"], ["war", "Warranties"], ["bond", "Bonds"], ["stock", "Stock & EPS"], ["cfo", "Operating cash flow"]];
function makeQ(skills, used) {
  const pool = skills.filter(s => !(used || []).includes(s)); const id = pick(pool.length ? pool : skills);
  const q = MK[id](); q.id = id; q.tol = q.tol || (q.cents ? .011 : .5); q.ans = q.cents ? c2(q.ans) : Math.round(q.ans); return q;
}
const ansTxt = q => $$(q.ans, q.cents);
const isRight = (q, v) => isFinite(v) && Math.abs(v - q.ans) <= q.tol;

/* ---------------- bracket helpers ---------------- */
function makePods(pids) {
  const a = L.shuffle(Math.random, pids), n = a.length; if (n <= 4) return [a];
  const k = Math.ceil(n / 4), pods = Array.from({ length: k }, () => []);
  a.forEach((p, i) => pods[i % k].push(p)); return pods;
}
const advanceCount = n => n <= 4 ? 1 : n <= 8 ? 4 : Math.ceil(n / 2);
const nameOf = pid => { const r = (L.H.recs || {})[pid]; return r ? r.name : "?" };
function podRank(st, pod) { const sc = st.sc || {}, rt = st.rt || {}; return pod.slice().sort((a, b) => (sc[b] || 0) - (sc[a] || 0) || (rt[b] || 0) - (rt[a] || 0) || nameOf(a).localeCompare(nameOf(b))) }
function podOf(st, pid) { return (st.pods || []).findIndex(p => p.includes(pid)) }

/* ============================== STUDENT iPAD ============================== */
let VIEW = "", TICK = null, CTX = null;
function show(key, html) { if (VIEW === key) return false; VIEW = key; L.app().innerHTML = html; return true }
function rerender() { VIEW = ""; if (L.P.state) playerRender(L.P.state, CTX) }
const roundName = st => (st.pods || []).length === 1 && (st.alive || []).length <= 4 ? "Final Four" : "Round " + st.round;
function playerRender(st, ctx) {
  CTX = ctx; const me = ctx.me, rec = ctx.rec || {}; clearInterval(TICK);
  const alive = (st.alive || []).includes(me.pid), pi = podOf(st, me.pid), pod = pi >= 0 ? st.pods[pi] : null, late = !st.everyone || !st.everyone.includes(me.pid);
  const names = pid => esc((st.names || {})[pid] || "?");
  const status = () => alive ? `<span class="pill" style="background:#111;color:#fff">${roundName(st)} · Pod ${PODS[pi]}</span>` : `<span class="pill">Comeback · ${comma((st.cb || {})[me.pid] || 0)} pts</span>`;
  if (st.phase === "lobby") return show("lobby", `<div class="panel center"><h1 style="font-size:2.2em">You're in, ${esc(me.name)}!</h1><p style="font-size:1.25em">You'll be put in a <b>pod of 4</b>. Type the number for each question. Fast right answers score more, and the <b>first right answer in your pod</b> gets a +250 Pod Bonus. Win your pod to advance!</p><p style="font-size:1.2em"><b>Eyes on the board.</b> Scratch paper and a calculator ready.</p></div>`);
  if (st.phase === "pods") {
    if (alive) return show("pods" + st.round, `<div class="panel center"><div class="kick">${roundName(st)}</div><h1 style="font-size:2.4em">Pod ${PODS[pi]}</h1><p style="font-size:1.3em">Your pod: <b>${pod.map(names).join(", ")}</b></p><p style="font-size:1.15em">Top of your pod advances for sure. Runners-up with the best scores in the class advance too. Scores start at 0 this round.</p></div>`);
    return show("podsx" + st.round, `<div class="panel center"><h1 style="font-size:2em">${late ? "You joined after the bracket started." : "You're out of the bracket."}</h1><p style="font-size:1.25em">Keep answering every question for <b>Comeback points</b>. The top Comeback scorer gets a shout-out at the end.</p></div>`);
  }
  if (st.phase === "q") {
    const q = st.q, key = st.key, now = L.SNOW(), mine = (rec.a || {})[key];
    const head = `<div class="row" style="justify-content:space-between;margin-bottom:8px">${status()}<span class="osw" id="clk" style="font-size:1.6em"></span></div>`;
    const body = `<div class="kick">${esc(q.tag)}</div><div style="font-size:1.25em;margin:6px 0 10px">${esc(q.story)}</div>${q.g.length ? `<div class="mbg">${q.g.map(([a, b]) => `<div><small>${esc(a)}</small><b>${esc(b)}</b></div>`).join("")}</div>` : ""}<div class="bigq" style="font-size:1.6em;margin-top:12px">Find: ${esc(q.find)}</div>`;
    if (now < st.s) { show("pre" + key, `${head}<div class="card12">${body}<p class="muted" style="font-size:1.2em;margin-top:14px">Answer box opens in <b class="osw" id="pre"></b></p></div>`); TICK = setInterval(() => { const l = st.s - L.SNOW(), el = $("#pre"); if (l <= 0) return rerender(); if (el) el.textContent = Math.ceil(l / 1000) }, 150); return }
    if (mine) return show("in" + key, `${head}<div class="card12 center"><div class="kick">Locked in</div><div class="osw" style="font-size:3em">${esc(mine.s)}</div><p style="font-size:1.2em">Waiting for the reveal...</p></div>`);
    if (now > st.e) return show("late" + key, `<div class="panel center"><h1 style="font-size:2.2em">Time's up!</h1><p style="font-size:1.2em">Eyes on the board.</p></div>`);
    if (show("q" + key, `${head}<div class="tbar"><i id="bar" style="width:100%"></i></div><div class="card12">${body}
        <div class="mans"><span class="u">$</span><input id="ans" inputmode="decimal" autocomplete="off" aria-label="${esc(q.find)}"><button class="btn" id="sub">Lock in</button></div><div id="err" style="color:var(--red);font-weight:700;min-height:1.4em"></div></div>`)) {
      const inp = $("#ans"), go = () => {
        if ((ctx.rec.a || {})[key] || L.SNOW() > st.e) return; const raw = inp.value, v = L.num(raw);
        if (!isFinite(v)) { $("#err").textContent = "Type a number."; inp.focus(); return }
        L.beep(740, .08); ctx.save({ ["a/" + key]: { v, t: L.SNOW(), s: (q.cents ? "$" + c2(v).toLocaleString("en-US", { minimumFractionDigits: 2 }) : "$" + Math.round(v).toLocaleString("en-US")) } }); rerender();
      };
      inp.focus(); inp.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); go() } }; $("#sub").onclick = go;
    }
    TICK = setInterval(() => { const l = (st.e - L.SNOW()) / 1000, el = $("#clk"), bar = $("#bar"); if (el) el.textContent = Math.max(0, Math.ceil(l)); if (bar) bar.style.width = Math.max(0, Math.min(100, l * 1000 / (st.e - st.s) * 100)) + "%"; if (l <= 0) rerender() }, 200);
    return;
  }
  if (st.phase === "reveal") {
    const q = st.q, g = (st.g || {})[me.pid] || [0, 0, 0], ok = g[1], mine = (rec.a || {})[st.key];
    const sc = alive ? (st.sc || {})[me.pid] || 0 : (st.cb || {})[me.pid] || 0, rank = alive && pod ? podRank(st, pod).indexOf(me.pid) + 1 : 0;
    return show("rev" + st.key + sc, `<div class="panel center ${ok ? "kok" : "kno"}"><h1 style="font-size:2.6em;margin:0">${ok ? "Correct!" : mine ? "Not this time" : "No answer"}</h1>${ok ? `<div class="osw" style="font-size:2em">+${comma(g[0])}${g[2] ? ` <span class="streak">Pod Bonus!</span>` : ""}</div>` : ""}</div>
      <div class="card12"><div class="kick">Answer</div><div class="osw" style="font-size:2.4em">${ansTxt(q)}</div>${mine && !ok ? `<p class="muted" style="font-size:1.1em">You typed ${esc(mine.s)}</p>` : ""}<p style="font-size:1.2em;margin:8px 0 0">${esc(q.work)}</p></div>
      <div class="panel center" style="margin-top:16px;font-size:1.3em">${alive ? `Round score <b class="osw" style="font-size:1.4em">${comma(sc)}</b> &nbsp;·&nbsp; <b>#${rank}</b> in Pod ${PODS[pi]}` : `Comeback points <b class="osw" style="font-size:1.4em">${comma(sc)}</b>`}</div>`);
  }
  if (st.phase === "roundEnd") {
    const adv = (st.next || []).includes(me.pid), was = (st.alive || []).includes(me.pid);
    if (st.champ) return show("champ", `<div class="panel center ${st.champ === me.pid ? "kok" : ""}"><h1 style="font-size:2.4em">${st.champ === me.pid ? "🏆 You're the champion!" : "Champion: " + names(st.champ)}</h1><p style="font-size:1.2em">Eyes on the board.</p></div>`);
    if (!was) return show("re" + st.round, `<div class="panel center"><h1 style="font-size:2em">Round over</h1><p style="font-size:1.25em">Your Comeback points: <b>${comma((st.cb || {})[me.pid] || 0)}</b></p></div>`);
    return show("re" + st.round + adv, `<div class="panel center ${adv ? "kok" : "kno"}"><h1 style="font-size:2.6em">${adv ? "You advance!" : "Knocked out"}</h1><p style="font-size:1.3em">${adv ? "Eyes on the board for your new pod." : "Nice run. Keep answering for Comeback points."}</p></div>`);
  }
  if (st.phase === "end") {
    const pl = (st.place || {})[me.pid];
    return show("end", `<div class="panel center"><div class="kick">Final</div><h1 style="font-size:2.4em">${pl ? (pl === 1 ? "🏆 Champion!" : "You finished #" + pl) : "Thanks for playing!"}</h1><p style="font-size:1.2em"><b>Eyes on the board.</b></p></div>`);
  }
}

/* ============================== TEACHER ==============================
   The answer to the open question is kept out of the shared game state (which every iPad reads).
   It is stored as a pid-less record (players/_key) so it never shows up as a player. */
let HT = null, REV = false, SECRET = null;
const ST = () => L.H.state;
function startBracket() {
  const all = L.active().map(p => p.pid), names = {}; L.active().forEach(p => names[p.pid] = p.name);
  if (all.length < 2) return alert("You need at least 2 players.");
  setupRound(1, all, { everyone: all, names, cb: {}, hist: {} });
}
function setupRound(round, alive, extra) {
  const pods = makePods(alive);
  L.setState({ ...(extra || {}), phase: "pods", round, alive, pods, sc: {}, rt: {}, qi: 0, used: [], next: null, champ: null, g: {} });
}
function openQ() {
  REV = false; const st = ST(), final = st.pods.length === 1 && st.alive.length <= 4, total = final ? st.perFinal : st.perRound;
  const q = makeQ(st.skills, st.used), s = L.SNOW() + 4000;
  SECRET = q; L.H.N.set(`games/${L.H.code}/players/_key`, { q }).catch(() => { });
  L.setState({ phase: "q", q: { tag: q.tag, story: q.story, g: q.g, find: q.find, cents: !!q.cents }, key: `r${st.round}q${st.qi}`, total, s, e: s + st.secs * 1000, used: (st.used || []).concat(q.id) });
}
function answeredN() { const st = ST(), key = st.key; return L.active().filter(p => (p.a || {})[key]).length }
async function reveal() {
  if (REV) return; REV = true; clearInterval(HT);
  try { const v = await L.H.N.get(`games/${L.H.code}/players`); if (v) L.H.recs = v } catch (e) { }
  if (!SECRET || SECRET.story + SECRET.find !== ST().q.story + ST().q.find) { try { SECRET = ((await L.H.N.get(`games/${L.H.code}/players/_key`)) || {}).q || null } catch (e) { } }
  const st = ST(), q = SECRET, key = st.key;
  if (!q) { REV = false; return alert("Couldn't load the answer. Check the connection and try Reveal again.") }
  const sc = { ...(st.sc || {}) }, rt = { ...(st.rt || {}) }, cb = { ...(st.cb || {}) }, g = {};
  const firsts = {};
  L.active().forEach(p => {
    const a = (p.a || {})[key], ok = !!(a && a.t <= st.e + 600 && isRight(q, a.v));
    let pts = 0; if (ok) { const f = Math.min(1, Math.max(0, (a.t - st.s) / (st.e - st.s))); pts = Math.round(1000 - 500 * f) }
    g[p.pid] = [pts, ok ? 1 : 0, 0];
    if (ok && st.alive.includes(p.pid)) { const pi = podOf(st, p.pid); if (!firsts[pi] || a.t < firsts[pi][1]) firsts[pi] = [p.pid, a.t] }
  });
  Object.values(firsts).forEach(([pid]) => { g[pid][0] += 250; g[pid][2] = 1 });
  Object.entries(g).forEach(([pid, [pts, ok]]) => { if (st.alive.includes(pid)) { sc[pid] = (sc[pid] || 0) + pts; rt[pid] = (rt[pid] || 0) + ok } else cb[pid] = (cb[pid] || 0) + pts });
  L.beep(880, .25); setTimeout(() => L.beep(660, .35), 260);
  L.setState({ phase: "reveal", q: { ...st.q, ...q }, sc, rt, cb, g, qi: st.qi + 1 });
}
function endRound() {
  const st = ST(), n = st.alive.length, k = advanceCount(n), ranked = st.pods.map(p => podRank(st, p));
  const winners = ranked.map(r => r[0]), rest = ranked.flatMap(r => r.slice(1)).sort((a, b) => (st.sc[b] || 0) - (st.sc[a] || 0) || (st.rt[b] || 0) - (st.rt[a] || 0));
  const next = winners.concat(rest.slice(0, Math.max(0, k - winners.length))).slice(0, Math.max(k, winners.length));
  const hist = { ...(st.hist || {}) }; st.alive.forEach(pid => hist[pid] = [st.round, st.sc[pid] || 0, st.rt[pid] || 0]);
  const champ = n <= 4 ? winners[0] : null;
  L.setState({ phase: "roundEnd", next, hist, champ });
}
function finish() {
  const st = ST(), hist = st.hist || {};
  const rows = (st.everyone || []).map(pid => { const h = hist[pid] || [0, 0, 0]; return { pid, round: h[0] + (st.champ === pid ? 1 : 0), score: h[1] } }).sort((a, b) => b.round - a.round || b.score - a.score);
  const place = {}; rows.forEach((r, i) => place[r.pid] = i + 1);
  L.setState({ phase: "end", place });
}
function standings() {
  const st = ST(), hist = st.hist || {}, names = st.names || {}, last = st.rounds || 0;
  const rows = (st.everyone || []).map(pid => { const h = hist[pid] || [0, 0, 0], champ = st.champ === pid, fin = h[0] && (st.finalRound === h[0]);
    return { pid, name: names[pid] || nameOf(pid), round: h[0] + (champ ? 1 : 0), score: h[1], right: h[2],
      line: champ ? "🏆 Champion" : fin ? "Final Four" : h[0] ? `Out in Round ${h[0]}` : "Did not play",
      sub: `${comma(h[1])} pts, ${h[2]} right in their last round${(st.cb || {})[pid] ? ` · Comeback ${comma(st.cb[pid])}` : ""}` } })
    .sort((a, b) => b.round - a.round || b.score - a.score || a.name.localeCompare(b.name));
  return L.rankRows(rows, r => r.round + ":" + r.score);
}
function podCards(st, opts) {
  const names = st.names || {};
  return `<div class="pods">${st.pods.map((p, i) => { const r = podRank(st, p);
    return `<div class="pod4"><div class="ph">Pod ${PODS[i]}</div>${(opts.rank ? r : p).map((pid, j) => {
      const g = (st.g || {})[pid], adv = opts.adv && (st.next || []).includes(pid), ans = opts.live && ((L.H.recs[pid] || {}).a || {})[st.key];
      return `<div class="pm ${opts.adv ? (adv ? "adv" : "outp") : ""}"><span class="n">${opts.rank && j === 0 && (st.sc || {})[pid] ? "👑 " : ""}${esc(names[pid] || nameOf(pid))}</span>${opts.live ? `<span class="dot ${ans ? "on" : ""}"></span>` : ""}${opts.rank ? `${opts.gain && g && g[1] ? `<span class="gn">+${comma(g[0])}${g[2] ? " ★" : ""}</span>` : ""}<span class="sc osw">${comma((st.sc || {})[pid] || 0)}</span>` : ""}${opts.adv ? `<span class="tag2">${adv ? (j === 0 ? "Pod winner" : "Wild card") : "Out"}</span>` : ""}</div>` }).join("")}</div>` }).join("")}</div>`;
}
function hostRender(fresh) {
  const st = ST();
  if (L.H.view === "finale" || L.H.view === "standings") { if (!fresh) return }
  if (st.phase === "end") { clearInterval(HT); if (fresh) L.finale("Math Bracket · Final Exam", null); return }
  L.stopFireworks(); L.H.view = "";
  if (st.phase === "lobby") { clearInterval(HT); return L.lobby({ how: `<b>Everyone on their own iPad</b>, with scratch paper and a calculator. Players are split into pods of 4. Type the number: fast right answers score more, and the first right answer in each pod earns +250. Pod winners and the best runners-up advance until the Final Four.`, startLabel: "Build the bracket", unit: "player", units: "players", min: 2, onStart: startBracket }) }
  if (st.phase === "q") return hostQ(fresh);
  clearInterval(HT);
  if (!fresh) { if (st.phase === "pods" && $("#podsview")) return; if ($("#nx")) return }
  const final = st.pods.length === 1 && st.alive.length <= 4;
  if (st.phase === "pods") {
    L.head(final ? "Final Four" : "Round " + st.round);
    const n = st.alive.length, k = advanceCount(n);
    L.app().innerHTML = `<div id="podsview" class="panel"><div class="row" style="justify-content:space-between"><div><div class="kick">${final ? "The championship" : `Round ${st.round} · ${n} players · ${st.pods.length} pods`}</div><h1 style="font-size:2.6em;margin:0">${final ? "Final Four" : `Round ${st.round}`}</h1>
      <p style="font-size:1.3em;margin:4px 0 0">${final ? `${st.perFinal} questions. Highest score is the champion.` : `${st.perRound} questions. Pod winners + best runners-up advance: <b>${k} of ${n}</b> move on.`} Scores start at 0.</p></div>
      <div class="row"><button class="btn" id="go" style="font-size:1.3em">${final ? "Start the final" : "Start Round " + st.round} ▶</button><button class="btn sec" id="qrb">Join QR</button><button class="btn sec" id="end">End game now</button></div></div>
      ${podCards(st, {})}</div>`;
    $("#go").onclick = openQ; $("#qrb").onclick = L.showJoinQR; $("#end").onclick = () => { if (confirm("End the game now and show the final standings?")) { snapshotAndEnd() } };
    return;
  }
  if (st.phase === "reveal") return hostReveal(final);
  if (st.phase === "roundEnd") return hostRoundEnd(final);
}
function snapshotAndEnd() { const st = ST(), hist = { ...(st.hist || {}) }; (st.alive || []).forEach(pid => hist[pid] = [st.round, (st.sc || {})[pid] || 0, (st.rt || {})[pid] || 0]); L.H.state = { ...st, hist }; finish() }
function qCard(q, big) {
  return `<div class="kq"><div class="kick">${esc(q.tag)}</div><div style="font-size:${big ? 1.7 : 1.4}em;margin:6px 0 12px">${esc(q.story)}</div>${q.g.length ? `<div class="mbg">${q.g.map(([a, b]) => `<div><small>${esc(a)}</small><b>${esc(b)}</b></div>`).join("")}</div>` : ""}<div class="bigq" style="margin-top:14px">Find: ${esc(q.find)}</div></div>`;
}
function hostQ(fresh) {
  const st = ST(), final = st.pods.length === 1 && st.alive.length <= 4;
  if (!fresh && $("#cnt")) { $("#cnt").textContent = `${answeredN()} of ${L.active().length} answered`; const pv = $("#podlive"); if (pv) pv.innerHTML = podCards(st, { live: true }); return }
  clearInterval(HT); L.head(`${final ? "Final Four" : "Round " + st.round} · Question ${st.qi + 1} of ${st.total}`);
  L.app().innerHTML = `<div style="display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:18px;align-items:start"><div>${qCard(st.q, true)}
     <div class="row" style="justify-content:space-between;margin:14px 0"><div class="kclock" id="tm"></div><div class="osw" id="cnt" style="font-size:1.6em">${answeredN()} of ${L.active().length} answered</div>
      <div class="row"><button class="btn" id="rv">Reveal now</button><button class="btn sec" id="more">+15 sec</button><button class="btn sec" id="qrb">Join QR</button></div></div></div>
     <div class="panel"><div class="kick">${final ? "Final Four" : "Round " + st.round} · Question ${st.qi + 1} of ${st.total}</div><div id="podlive">${podCards(st, { live: true })}</div></div></div>`;
  $("#rv").onclick = reveal; $("#more").onclick = () => L.setState({ e: Math.max(L.SNOW(), ST().e) + 15000 }); $("#qrb").onclick = L.showJoinQR;
  const paint = () => {
    const s = ST(); if (s.phase !== "q") return clearInterval(HT);
    const el = $("#tm"); if (!el) return; const now = L.SNOW();
    if (now < s.s) { el.textContent = Math.ceil((s.s - now) / 1000); el.classList.add("pre"); return }
    el.classList.remove("pre"); const left = (s.e - now) / 1000; el.textContent = Math.max(0, Math.ceil(left)); el.classList.toggle("low", left <= 5);
    const ps = L.active(); if (left <= 0 || (ps.length && answeredN() >= ps.length)) setTimeout(reveal, 600);
  };
  paint(); HT = setInterval(paint, 200);
}
function hostReveal(final) {
  const st = ST(), q = st.q, last = st.qi >= st.total;
  const al = st.alive.length, got = st.alive.filter(pid => (st.g[pid] || [])[1]).length;
  L.head(`${final ? "Final Four" : "Round " + st.round} · Question ${st.qi} of ${st.total} · Answer`);
  const cbTop = Object.entries(st.cb || {}).sort((a, b) => b[1] - a[1]).slice(0, 3).filter(x => x[1] > 0);
  L.app().innerHTML = `<div style="display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:18px;align-items:start"><div>${qCard(q)}
     <div class="okbox"><div class="kick" style="color:var(--ok)">Answer</div><div class="osw" style="font-size:3.2em;line-height:1">${ansTxt(q)}</div><div style="font-size:1.3em;margin-top:6px">${esc(q.work)}</div></div>
     <p style="font-size:1.3em"><b>${got} of ${al}</b> in the bracket got it. ★ = Pod Bonus (first right in the pod).</p>
     ${cbTop.length ? `<p class="muted" style="font-size:1.1em">Comeback leaders: ${cbTop.map(([pid, v]) => `${esc((st.names || {})[pid] || nameOf(pid))} ${comma(v)}`).join(" · ")}</p>` : ""}</div>
    <div class="panel" style="position:sticky;top:70px"><div class="kick">${final ? "Final Four" : "Round " + st.round} · after question ${st.qi} of ${st.total}</div>
     ${podCards(st, { rank: true, gain: true })}
     <div class="acts"><button class="btn" id="nx" style="flex:1;font-size:1.25em">${last ? (final ? "Crown the champion ▶" : "Round results ▶") : `Question ${st.qi + 1} ▶`}</button></div>
     <div class="row" style="margin-top:8px"><button class="btn sec" id="stand">All standings</button><button class="btn sec" id="end">End game now</button></div></div></div>`;
  $("#nx").onclick = () => last ? endRound() : openQ();
  $("#stand").onclick = () => L.standingsView(); $("#end").onclick = () => { if (confirm("End the game now and show the final standings?")) snapshotAndEnd() };
}
function hostRoundEnd(final) {
  const st = ST();
  if (st.champ) {
    L.head("Champion");
    L.app().innerHTML = `<div class="panel center"><div class="kick">Final Four</div><h1 style="font-size:4em;margin:10px 0">🏆 ${esc((st.names || {})[st.champ] || nameOf(st.champ))}</h1><p style="font-size:1.5em">Math Bracket champion</p>${podCards(st, { rank: true })}
      <div class="acts" style="justify-content:center"><button class="btn" id="nx" style="font-size:1.3em">Final standings ▶</button></div></div>`;
    L.fanfare(); $("#nx").onclick = () => { L.setState({ finalRound: st.round, rounds: st.round }); setTimeout(finish, 50) };
    return;
  }
  const n = st.next.length;
  L.head(`Round ${st.round} results`);
  L.app().innerHTML = `<div class="panel"><div class="row" style="justify-content:space-between"><div><div class="kick">Round ${st.round} results</div><h1 style="font-size:2.6em;margin:0">${n} advance${n <= 4 ? " to the Final Four" : ""}</h1><p style="font-size:1.2em;margin:4px 0 0">Green = advancing (pod winners first, then wild cards with the best runner-up scores).</p></div>
    <div class="row"><button class="btn" id="nx" style="font-size:1.3em">${n <= 4 ? "Set up the Final Four" : "Set up Round " + (st.round + 1)} ▶</button><button class="btn sec" id="end">End game now</button></div></div>${podCards(st, { rank: true, adv: true })}</div>`;
  $("#nx").onclick = () => { const nf = n <= 4; L.H.state = { ...st, finalRound: nf ? st.round + 1 : st.finalRound }; setupRound(st.round + 1, st.next, {}) };
  $("#end").onclick = () => { if (confirm("End the game now and show the final standings?")) finish() };
}

let SET = L.store.get("bracketSet", { secs: 45, per: 3, fin: 5, skills: SKILLS.map(s => s[0]) });
SET.skills = (SET.skills || []).filter(s => MK[s]); if (!SET.skills.length) SET.skills = SKILLS.map(s => s[0]);
const saveSet = () => L.store.set("bracketSet", SET);
const chipRow = (id, opts, cur) => `<div class="chips" id="${id}">${opts.map(([v, l]) => `<button data-v="${v}" aria-pressed="${cur === v}">${l}</button>`).join("")}</div>`;
if (L.ROLE === "teacher") L.host({
  game: GAME, name: "Math <span>Bracket</span>", plain: "Math Bracket", studentPath: "/final-exam/bracket", unitCap: "Player", kicker: "Final Exam Review · Chapters 1 to 12",
  setupHTML: () => `<p style="font-size:1.1em">Live bracket of quick final-exam calculations. Players are split into <b>pods of 4</b>. Each question gets fresh numbers, and students <b>type the answer</b> on their iPads. Right answers score 500 to 1,000 (faster scores more), and the <b>first right answer in each pod gets +250</b>. After each round, every pod winner advances plus the best runners-up across the class (about half move on). Players get new pods each round, scores reset, and it ends with the <b>Final Four</b>. Knocked-out players keep answering for Comeback points.</p>
    <div class="fld"><label>Time per question</label>${chipRow("secs", [[30, "30 sec"], [45, "45 sec"], [60, "60 sec"], [90, "90 sec"]], SET.secs)}</div>
    <div class="fld"><label>Questions per round</label>${chipRow("per", [[2, "2"], [3, "3"], [4, "4"]], SET.per)}</div>
    <div class="fld"><label>Questions in the Final Four</label>${chipRow("fin", [[3, "3"], [5, "5"], [7, "7"]], SET.fin)}</div>
    <div class="fld"><label>Skills in the mix</label><div class="chips" id="sk">${SKILLS.map(([id, nm]) => `<button data-s="${id}" aria-pressed="${SET.skills.includes(id)}">${nm}</button>`).join("")}</div></div>
    <p class="muted">With 28 players and 3 questions a round: 28 → 14 → 7 → Final Four: 3 + 3 + 3 + 5 = 14 questions.</p>`,
  wireSetup: () => {
    [["secs", "secs"], ["per", "per"], ["fin", "fin"]].forEach(([id, k]) => document.querySelectorAll(`#${id} button`).forEach(b => b.onclick = () => { SET[k] = +b.dataset.v; saveSet(); document.querySelectorAll(`#${id} button`).forEach(x => x.setAttribute("aria-pressed", x === b)) }));
    document.querySelectorAll("#sk button").forEach(b => b.onclick = () => { const id = b.dataset.s, on = SET.skills.includes(id); if (on && SET.skills.length === 1) return; SET.skills = on ? SET.skills.filter(x => x !== id) : SET.skills.concat(id); b.setAttribute("aria-pressed", !on); saveSet() });
  },
  newState: () => ({ secs: SET.secs, perRound: SET.per, perFinal: SET.fin, skills: SET.skills.slice() }),
  render: hostRender,
  standings
});
else L.player({ game: GAME, name: "Math <span>Bracket</span>", plain: "Math Bracket", joinTitle: "Math Bracket", joinBlurb: "Type the code on the board and your name. Grab scratch paper and a calculator.", nameLabel: "Your name", namePH: "First name, last initial", render: playerRender });

window.__MB = { MK, makeQ, makePods, advanceCount };
})();
