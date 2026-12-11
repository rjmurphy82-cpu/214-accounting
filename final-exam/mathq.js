/* ======================================================================
   Final exam quick-math question maker, shared by Math Bracket (live)
   and Math Bracket Solo. Every call gives fresh numbers.
   makeQ(skills, used) -> {id, tag, story, g:[[label, value]], find, cents, ans, tol, work}
   ====================================================================== */
(function () {
"use strict";
const comma = n => Number(n).toLocaleString("en-US");
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const c2 = n => Math.round(n * 100) / 100;
const $$ = (n, cents) => (n < 0 ? "−$" : "$") + Math.abs(cents ? c2(n) : Math.round(n)).toLocaleString("en-US", cents ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {});
const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const CO = ["Summit Trail", "Lakeshore Coffee", "Redline Bikes", "Northwind Solar", "Maple Street Bakery", "Prairie Power", "Pixel Forge", "Harbor Point", "Copper Kettle", "Bluebird Fitness", "Ironwood Tools", "Riverbend Tours", "Arlington Auto", "Fresh Fork", "Stride Athletic", "Glacier Coolers", "Husky Supply", "Cardinal Print"];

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
const money = $$;
window.MATHQ = { MK, SKILLS, makeQ, ansTxt, isRight, money, c2 };
})();
