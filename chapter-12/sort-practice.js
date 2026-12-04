/* ======================================================================
   Sort It Out: Solo practice (no teacher, no code, nothing saved online)
   Pick a deck, work every card at your own pace. Streaks multiply points
   (x2 at 3 in a row, x3 at 6). A miss shows the answer and why, then you
   tap Next. The end screen lists every missed card and can replay just
   those. Best scores are kept on this iPad.
   ====================================================================== */
(function () {
"use strict";
const L = window.L12, { $, esc } = L, C = window.SORT_CARDS;
const app = () => $("#app");
const DECKS = {
  sections: { name: "Which section?", sub: "Operating, investing, financing or non-cash", cards: C.R1 },
  adjust: { name: "Add or subtract?", sub: "The indirect method", cards: C.R2 },
  mixed: { name: "Mixed", sub: "Every card, shuffled together", cards: C.ALL }
};
const BYID = Object.fromEntries(C.ALL.map(c => [c.id, c]));
const mult = s => s >= 6 ? 3 : s >= 3 ? 2 : 1;
let FS = L.store.get("soloFS", 1);
function setFS(v) { FS = Math.max(.7, Math.min(2, Math.round(v * 100) / 100)); document.documentElement.style.setProperty("--fs", FS); L.store.set("soloFS", FS) }
setFS(FS); $("#aMinus").onclick = () => setFS(FS - .1); $("#aPlus").onclick = () => setFS(FS + .1);

let G = null, TICK = null;
function home() {
  clearInterval(TICK); G = null;
  const best = L.store.get("soloBest", {}), miss = L.store.get("soloMiss", []);
  $("#ttl").innerHTML = "Sort <span>It Out</span> &nbsp;·&nbsp; Solo practice";
  app().innerHTML = `<div class="panel" style="max-width:900px;margin:10px auto"><div class="kick">Chapter 12 · Statement of Cash Flows</div><h1 style="font-size:2.2em">Solo practice</h1>
    <p style="font-size:1.15em">Practice on your own, at your own pace. Right answers score 100 points, <b>x2</b> at a 3-card streak and <b>x3</b> at 6. Miss one and you'll see the answer and why.</p>
    <div style="display:grid;gap:12px;margin-top:14px">${Object.entries(DECKS).map(([k, d]) => `<button class="btn sec" data-deck="${k}" style="text-align:left;padding:16px 20px;display:flex;justify-content:space-between;align-items:center;gap:12px"><span><span class="osw" style="font-size:1.5em">${d.name}</span><br><span style="font-weight:500">${d.sub} · ${d.cards.length} cards</span></span><span class="pill">${best[k] ? "Best " + L.comma(best[k]) : "Not played yet"}</span></button>`).join("")}
    ${miss.length ? `<button class="btn" data-deck="miss" style="padding:16px 20px;font-size:1.15em">Practice my ${miss.length} missed card${miss.length === 1 ? "" : "s"} ▶</button>` : ""}</div>
    <p class="muted" style="margin-top:16px">Ready to compete? <a href="/chapter-12/sort-it-out">Join a Sort It Out duel</a> with the code on the board.</p></div>
  ${stmtMenu()}`;
  app().querySelectorAll("[data-deck]").forEach(b => b.onclick = () => start(b.dataset.deck));
  app().querySelectorAll("[data-stmt]").forEach(b => b.onclick = () => stmt(+b.dataset.stmt));
}
function start(k) {
  const cards = k === "miss" ? L.store.get("soloMiss", []).map(id => BYID[id]).filter(Boolean) : DECKS[k].cards;
  G = { k, deck: L.shuffle(L.rng(Date.now() % 2147483647), cards), i: 0, score: 0, right: 0, streak: 0, best: 0, missed: [], t0: Date.now(), busy: false };
  card();
  clearInterval(TICK); TICK = setInterval(() => { const el = $("#clk"); if (el && G) el.textContent = L.mmss((Date.now() - G.t0) / 1000) }, 500);
}
function card() {
  const c = G.deck[G.i], name = G.k === "miss" ? "My missed cards" : DECKS[G.k].name;
  $("#ttl").innerHTML = `Sort <span>It Out</span> &nbsp;·&nbsp; ${esc(name)}`;
  app().innerHTML = `<div class="row" style="justify-content:space-between;margin-bottom:10px"><span class="pill">Score <b class="osw" style="font-size:1.25em">${L.comma(G.score)}</b></span><span class="osw" id="clk" style="font-size:1.5em">${L.mmss((Date.now() - G.t0) / 1000)}</span>${G.streak >= 3 ? `<span class="streak">Streak ${G.streak} · x${mult(G.streak)}</span>` : `<span class="pill">Card ${G.i + 1} of ${G.deck.length}</span>`}</div>
    <div class="tbar"><i style="width:${G.i / G.deck.length * 100}%"></i></div>
    <div class="card12"><div class="kick">${C.ask(c)}</div><div class="bigq" style="margin:12px 0 6px;min-height:2.3em">${esc(c.t)}</div>${C.buttons(c)}<div id="fb"></div></div>
    <div class="row" style="margin-top:12px"><button class="btn sec" id="quit">Quit to menu</button></div>`;
  app().querySelectorAll("[data-a]").forEach(b => b.onclick = () => answer(b));
  $("#quit").onclick = () => { if (confirm("Quit this practice?")) home() };
}
function answer(b) {
  if (G.busy) return; G.busy = true; const c = G.deck[G.i];
  app().querySelectorAll("[data-a]").forEach(x => x.disabled = true);
  if (b.dataset.a === c.a) {
    G.streak++; G.best = Math.max(G.best, G.streak); G.right++; const pts = 100 * mult(G.streak); G.score += pts; L.beep(G.streak >= 3 ? 990 : 880, .1);
    $("#fb").innerHTML = `<div class="okbox" style="padding:8px 14px"><b>+${pts}</b>${mult(G.streak) > 1 ? ` (x${mult(G.streak)} streak)` : ""}. ${esc(c.why)}</div>`;
    setTimeout(advance, 1000);
  } else {
    G.streak = 0; G.missed.push(c.id); L.beep(220, .2); b.style.opacity = .45;
    $("#fb").innerHTML = `<div class="nobox"><b>It's ${C.NAMES[c.a]}.</b> ${esc(c.why)}</div><div class="acts"><button class="btn" id="nx" style="flex:1">Next ▶</button></div>`;
    $("#nx").onclick = advance;
  }
}
function advance() { G.busy = false; G.i++; if (G.i >= G.deck.length) return done(); card() }
function done() {
  clearInterval(TICK);
  const secs = (Date.now() - G.t0) / 1000, best = L.store.get("soloBest", {}), isBest = G.k !== "miss" && G.score > (best[G.k] || 0);
  if (isBest) { best[G.k] = G.score; L.store.set("soloBest", best) }
  // remember misses for "Practice my missed cards": add new misses, drop ones answered right in a misses round
  let miss = L.store.get("soloMiss", []);
  if (G.k === "miss") miss = G.missed.slice(); else miss = [...new Set([...miss, ...G.missed])];
  L.store.set("soloMiss", miss);
  const missed = [...new Set(G.missed)].map(id => BYID[id]);
  if (isBest) L.fanfare();
  app().innerHTML = `<div class="panel center" style="max-width:900px;margin:10px auto"><div class="kick">${G.k === "miss" ? "My missed cards" : esc(DECKS[G.k].name)} · Done</div>
     <div class="osw" style="font-size:4em;line-height:1.1;color:var(--red)">${L.comma(G.score)}</div>${isBest ? `<div class="streak" style="font-size:1.2em">NEW PERSONAL BEST</div>` : ""}
     <p style="font-size:1.3em">${G.right} of ${G.deck.length} right · best streak ${G.best} · ${L.mmss(secs)}</p></div>
   ${missed.length ? `<div class="panel" style="max-width:900px;margin:10px auto"><h3 style="font-size:1.4em">Cards to review</h3>${missed.map(c => `<div class="card12" style="margin-top:10px;border-left:8px solid var(--red)"><div class="osw" style="font-size:1.3em">${esc(c.t)}</div><div style="font-size:1.1em;margin-top:4px"><b style="color:var(--red)">${C.NAMES[c.a]}.</b> ${esc(c.why)}</div></div>`).join("")}</div>` : `<div class="panel center" style="max-width:900px;margin:10px auto"><p style="font-size:1.3em">Perfect run. Nothing to review!</p></div>`}
   <div class="acts" style="justify-content:center">${missed.length ? `<button class="btn" id="pm">Practice these ${missed.length} again ▶</button>` : ""}<button class="btn sec" id="again">Play again</button><button class="btn sec" id="menu">Menu</button></div>`;
  if ($("#pm")) $("#pm").onclick = () => start("miss");
  $("#again").onclick = () => start(G.k); $("#menu").onclick = home;
}
/* ======================================================================
   BUILD THE STATEMENT: investing and financing sections
   Same layout as the Chapter 12 practice worksheet: comparative balance
   sheets, income statement, additional information, then the statement.
   The operating section is done for you. Problems 4 to 6 leave some
   amounts out: students work them out from the balance sheet changes.
   ====================================================================== */
const SP = window.SOLO_STATEMENTS || [];
const LABELS = [
  ["Sale of equipment", "inv"], ["Purchase of equipment", "inv"], ["Sale of land", "inv"], ["Purchase of land", "inv"],
  ["Sale of long-term investments", "inv"], ["Purchase of long-term investments", "inv"],
  ["Issuance of common stock", "fin"], ["Issuance of notes payable", "fin"], ["Repayment of notes payable", "fin"], ["Payment of cash dividends", "fin"],
  ["Purchase of land by issuing a note payable", "non"], ["Purchase of equipment by issuing common stock", "non"],
  ["Depreciation expense", "op"], ["Gain on sale of equipment", "op"], ["Loss on sale of equipment", "op"]
];
const SECNAME = { inv: "investing", fin: "financing", non: "non-cash", op: "operating" };
const money0 = n => "$" + Math.abs(Math.round(n)).toLocaleString("en-US");
const showAmt = n => n < 0 ? "(" + money0(n) + ")" : money0(n);
function stmtMenu() {
  if (!SP.length) return "";
  const done = L.store.get("soloStmt", {});
  const btn = (x, i) => `<button class="btn sec" data-stmt="${i}" style="text-align:left;padding:14px 18px;display:flex;justify-content:space-between;align-items:center;gap:12px"><span><span class="osw" style="font-size:1.3em">Problem ${x.num}: ${esc(x.name)}</span></span><span class="pill" style="${done[x.id] ? "background:var(--ok);color:#fff" : ""}">${done[x.id] ? "✓ Solved" : "Not solved yet"}</span></button>`;
  return `<div class="panel" style="max-width:900px;margin:10px auto"><div class="kick">Build the statement</div><h2 style="font-size:1.8em">Investing and financing sections</h2>
    <p style="font-size:1.1em">Just like the practice worksheet: use the balance sheets, income statement and additional information to build the <b>investing</b> and <b>financing</b> sections, then tie out the cash. The operating section is done for you.</p>
    <h3 style="margin-top:12px">All amounts given</h3><div style="display:grid;gap:10px;margin-top:8px">${SP.map((x, i) => x.style === "given" ? btn(x, i) : "").join("")}</div>
    <h3 style="margin-top:16px">Figure out the amounts</h3><p class="muted" style="margin:2px 0 8px">Some amounts aren't given. Use the balance sheet changes to work them out.</p><div style="display:grid;gap:10px">${SP.map((x, i) => x.style === "figure" ? btn(x, i) : "").join("")}</div></div>`;
}
function amtCell(key, opts) {
  opts = opts || {};
  return `<div class="row" style="gap:6px;flex-wrap:nowrap;justify-content:flex-end">${opts.nosign ? "" : `<button class="btn sec sg" data-sg="${key}" data-v="1" title="Tap to switch between cash in (+) and cash out ( )" style="min-width:58px;padding:8px 10px">+</button>`}<input class="inp am" data-am="${key}" inputmode="decimal" placeholder="$0" style="width:150px;font-size:1.15em;padding:8px 10px"></div>`;
}
function stmt(idx) {
  clearInterval(TICK); G = null;
  const X = SP[idx]; if (!X) return home();
  $("#ttl").innerHTML = `Sort <span>It Out</span> &nbsp;·&nbsp; Problem ${X.num}`;
  const yr = r => `<td>${r[1] < 0 ? "(" + money0(r[1]) + ")" : money0(r[1])}</td><td>${r[2] < 0 ? "(" + money0(r[2]) + ")" : money0(r[2])}</td>`;
  const bs = `<table class="bstab"><tr><th>Comparative balance sheets | December 31</th><th>2026</th><th>2025</th></tr>
     <tr class="grp"><td colspan="3">Assets</td></tr>${X.bsA.map(r => `<tr><td>${esc(r[0])}</td>${yr(r)}</tr>`).join("")}<tr><td><b>Total assets</b></td><td><b>${money0(X.taA[0])}</b></td><td><b>${money0(X.taA[1])}</b></td></tr>
     <tr class="grp"><td colspan="3">Liabilities and stockholders' equity</td></tr>${X.bsL.map(r => `<tr><td>${esc(r[0])}</td>${yr(r)}</tr>`).join("")}<tr><td><b>Total liabilities and equity</b></td><td><b>${money0(X.taL[0])}</b></td><td><b>${money0(X.taL[1])}</b></td></tr></table>`;
  const is = `<table class="bstab"><tr><th colspan="2">Income statement | Year ended Dec. 31, 2026</th></tr>${X.is.map(r => `<tr${/Gross profit|Net income|Income from|Income before/.test(r[0]) ? ' style="font-weight:700"' : ""}><td>${esc(r[0])}</td><td>${money0(r[1])}</td></tr>`).join("")}</table>`;
  const info = `<div class="card12" style="margin-top:12px"><div class="kick">Additional information for 2026</div><ol style="font-size:1.1em;line-height:1.5;margin:8px 0 0 1.2em;padding:0">${X.info.map(t => `<li>${esc(t)}</li>`).join("")}</ol></div>`;
  const opts = `<option value="">Choose a line...</option>` + LABELS.map(([l]) => `<option>${esc(l)}</option>`).join("");
  const rowsFor = (sec, n) => Array.from({ length: n }, (_, k) => `<tr class="sr" data-sec="${sec}" data-k="${k}"><td style="padding-left:22px"><select class="sel" data-sel="${sec}${k}" style="width:100%;font-size:1.05em;padding:8px;border:2px solid var(--ln);border-radius:9px;background:#fff">${opts}</select></td><td>${amtCell(sec + k, { nosign: sec === "non" })}</td><td class="mk" data-mk="${sec}${k}"></td></tr>`).join("");
  const tot = (key, label, opt) => `<tr class="tot"><td><b>${label}</b></td><td>${amtCell(key, opt)}</td><td class="mk" data-mk="${key}"></td></tr>`;
  const H = t => `<tr><td colspan="3" style="padding-top:12px"><b class="osw" style="font-size:1.15em">${t}</b></td></tr>`;
  app().innerHTML = `<div class="panel"><div class="kick">Hersey Accounting | Chapter 12 · Statement of Cash Flows</div><h1 style="font-size:2em">Practice Problem ${X.num}: ${esc(X.name)} (Indirect Method)</h1>
     <p style="font-size:1.1em"><b>Directions:</b> Use the comparative balance sheets, income statement and additional information below to prepare the <b>investing</b> and <b>financing</b> sections of ${esc(X.name)}'s 2026 statement of cash flows, then finish the bottom of the statement. The operating section is done for you.${X.style === "figure" ? " <b>Some amounts are not given to you. Use the balance sheet changes to figure them out.</b>" : ""}</p></div>
   <div class="hostgrid" style="grid-template-columns:1.15fr 1fr;align-items:start"><div class="panel">${bs}</div><div><div class="panel">${is}</div>${info}</div></div>
   <div class="panel"><div class="center"><div class="osw" style="font-size:1.5em">${esc(X.name.toUpperCase())}</div><div class="muted">Statement of Cash Flows | For the Year Ended December 31, 2026</div></div>
     <p class="muted" style="margin:10px 0 0">Pick each line from the list. Tap <b>+</b> to switch it to <b>( )</b> for cash going out. ${X.inv.length + X.fin.length + X.non.length} lines in all.</p>
     <table class="stm" style="width:100%;border-collapse:collapse;margin-top:6px;font-size:1.08em">
      ${H("Cash flows from operating activities")}
      <tr><td style="padding-left:22px">Net cash provided by operating activities <span class="muted" style="font-size:.85em">(done for you)</span></td><td style="text-align:right;padding-right:6px" class="osw">${showAmt(X.op)}</td><td></td></tr>
      ${H("Cash flows from investing activities")}${rowsFor("inv", X.inv.length)}${tot("tinv", "Net cash provided (used) by investing activities")}
      ${H("Cash flows from financing activities")}${rowsFor("fin", X.fin.length)}${tot("tfin", "Net cash provided (used) by financing activities")}
      ${H("&nbsp;")}${tot("net", "Net increase (decrease) in cash")}${tot("beg", "Cash at beginning of period", { nosign: true })}${tot("end", "Cash at end of period", { nosign: true })}
      ${X.non.length ? H("Noncash investing and financing activities") + rowsFor("non", X.non.length) : ""}
     </table>
     <div id="sfb"></div>
     <div class="acts"><button class="btn" id="chk" style="flex:1;font-size:1.2em">Check my work ▶</button><button class="btn sec" id="how">Show me how</button><button class="btn sec" id="back">Menu</button>${idx < SP.length - 1 ? `<button class="btn sec" id="nxp">Next problem</button>` : ""}</div></div>
   <div id="sol"></div>`;
  const st = document.createElement("style"); st.textContent = `.stm td{padding:6px 6px;border-bottom:1px solid #eee;vertical-align:middle}.stm tr.tot td{background:#FAFAF8}.stm .mk{width:34%;font-size:.95em}.sg.out{background:var(--red)!important;color:#fff!important}.am.out{color:var(--red)}.okc{color:var(--ok);font-weight:700}.noc{color:var(--red);font-weight:700}`; app().appendChild(st);
  app().querySelectorAll("[data-sg]").forEach(b => b.onclick = () => { const out = b.dataset.v === "1"; b.dataset.v = out ? "-1" : "1"; b.textContent = out ? "( )" : "+"; b.classList.toggle("out", out); const i = app().querySelector(`[data-am="${b.dataset.sg}"]`); if (i) i.classList.toggle("out", out) });
  const val = key => { const i = app().querySelector(`[data-am="${key}"]`), b = app().querySelector(`[data-sg="${key}"]`); const v = L.num(i ? i.value : ""); return isNaN(v) ? NaN : v * (b ? +b.dataset.v : 1) };
  const mark = (key, ok, msg) => { const el = app().querySelector(`[data-mk="${key}"]`); if (el) el.innerHTML = ok === null ? "" : `<span class="${ok ? "okc" : "noc"}">${ok ? "✓" : "✗"}</span> ${msg || ""}` };
  $("#chk").onclick = () => {
    let wrong = 0;
    ["inv", "fin", "non"].forEach(sec => {
      const ans = X[sec].map(a => ({ ...a, used: false })), n = ans.length;
      for (let k = 0; k < n; k++) {
        const lab = app().querySelector(`[data-sel="${sec}${k}"]`).value, v = val(sec + k), key = sec + k;
        if (!lab) { wrong++; mark(key, false, "Pick a line."); continue }
        const hit = ans.find(a => !a.used && a.label === lab);
        if (!hit) {
          wrong++; const home = (LABELS.find(x => x[0] === lab) || [])[1];
          const other = ["inv", "fin", "non"].find(s2 => s2 !== sec && X[s2].some(a => a.label === lab));
          mark(key, false, other ? `That belongs in the ${SECNAME[other]} section.` : home === "op" ? "That's an operating item, and the operating section is already done." : ans.some(a => a.label === lab) ? "You already used that line." : "That isn't a cash flow in this problem. Reread the additional information.");
          continue;
        }
        hit.used = true;
        if (isNaN(v)) { wrong++; mark(key, false, "Type the amount."); continue }
        if (Math.round(v) === hit.amt) { mark(key, true, ""); continue }
        wrong++;
        mark(key, false, Math.round(v) === -hit.amt ? (hit.amt < 0 ? "Right amount, but cash went OUT. Tap + to make it ( )." : "Right amount, but cash came IN. Tap ( ) to make it +.") : X.style === "figure" ? "Check the amount. Use the balance sheet change for that account." : "Check the amount in the additional information.");
      }
    });
    [["tinv", X.tinv], ["tfin", X.tfin], ["net", X.net], ["beg", X.cash25], ["end", X.cash26]].forEach(([key, want]) => {
      const v = val(key);
      if (isNaN(v)) { wrong++; return mark(key, false, "Type the amount.") }
      if (Math.round(v) === want) return mark(key, true, "");
      wrong++; mark(key, false, Math.round(v) === -want ? "Right amount, wrong direction." : key === "net" ? "Add operating + investing + financing." : key === "beg" ? "Use 2025 Cash on the balance sheet." : key === "end" ? "Beginning cash + net change. It should match 2026 Cash." : "Add up the lines above it.");
    });
    if (!wrong) {
      const d = L.store.get("soloStmt", {}); d[X.id] = 1; L.store.set("soloStmt", d); L.fanfare();
      $("#sfb").innerHTML = `<div class="okbox" style="font-size:1.3em"><b>✓ Perfect!</b> Your statement ties out: ending cash of ${money0(X.cash26)} matches the balance sheet.</div>`;
    } else { L.beep(220, .2); $("#sfb").innerHTML = `<div class="nobox"><b>${wrong} thing${wrong === 1 ? "" : "s"} to fix.</b> Look for the ✗ marks, fix them, and check again.</div>` }
  };
  $("#how").onclick = () => {
    if (!confirm("Show the full answer with explanations?")) return;
    const line = a => `<tr><td style="padding-left:22px">${esc(a.label)}<br><span class="muted" style="font-size:.88em">${esc(a.why)}</span></td><td class="osw" style="text-align:right;white-space:nowrap">${showAmt(a.amt)}</td></tr>`;
    const tl = (t, v, dbl) => `<tr style="font-weight:700"><td>${t}</td><td class="osw" style="text-align:right;${dbl ? "border-bottom:4px double var(--ink)" : "border-top:2px solid var(--ink)"}">${showAmt(v)}</td></tr>`;
    $("#sol").innerHTML = `<div class="panel"><div class="kick">Answer key</div><h2 style="font-size:1.6em">${esc(X.name)}: how it works</h2>
      <table class="stm" style="width:100%;border-collapse:collapse;font-size:1.05em">
       <tr><td colspan="2"><b>Operating activities</b></td></tr><tr><td style="padding-left:22px">Net cash provided by operating activities<br><span class="muted" style="font-size:.88em">${esc(X.opWork)}</span></td><td class="osw" style="text-align:right">${showAmt(X.op)}</td></tr>
       <tr><td colspan="2" style="padding-top:12px"><b>Investing activities</b></td></tr>${X.inv.map(line).join("")}${tl("Net cash provided (used) by investing activities", X.tinv)}
       <tr><td colspan="2" style="padding-top:12px"><b>Financing activities</b></td></tr>${X.fin.map(line).join("")}${tl("Net cash provided (used) by financing activities", X.tfin)}
       ${tl("Net increase (decrease) in cash", X.net)}<tr><td>Cash at beginning of period</td><td class="osw" style="text-align:right">${money0(X.cash25)}</td></tr>${tl("Cash at end of period", X.cash26, true)}
       ${X.non.length ? `<tr><td colspan="2" style="padding-top:12px"><b>Noncash investing and financing activities</b></td></tr>${X.non.map(line).join("")}` : ""}
      </table></div>`;
    $("#sol").scrollIntoView({ behavior: "smooth" });
  };
  $("#back").onclick = home; if ($("#nxp")) $("#nxp").onclick = () => stmt(idx + 1);
  window.scrollTo(0, 0);
}
home();
})();
