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
    <p class="muted" style="margin-top:16px">Ready to compete? <a href="/chapter-12/sort-it-out">Join a Sort It Out duel</a> with the code on the board.</p></div>`;
  app().querySelectorAll("[data-deck]").forEach(b => b.onclick = () => start(b.dataset.deck));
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
home();
})();
