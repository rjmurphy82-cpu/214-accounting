/* Hersey Final Exam Review: iPad check page for the chapter one-pagers.
   Students work the printed one-pager, then check answers, take a hint,
   or reveal one answer at a time. Data comes from key-data.js, which is
   generated from the same source as the printed answer key. */
(function () {
"use strict";
const DATA = window.OP_KEY || [];
const app = document.getElementById("app");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const params = new URLSearchParams(location.search);
const ch = DATA.find(c => c.num === params.get("ch"));

/* ---------- font size (A− / A+) ---------- */
let fs = +(localStorage.getItem("opFont") || 1);
const setFs = v => { fs = Math.min(1.6, Math.max(.85, v)); document.documentElement.style.setProperty("--fs", fs); try { localStorage.setItem("opFont", fs) } catch (e) { } };
setFs(fs);
document.getElementById("aMinus").onclick = () => setFs(fs - .1);
document.getElementById("aPlus").onclick = () => setFs(fs + .1);

/* ---------- numbers ---------- */
function parseNum(s) {
  s = String(s).trim().toLowerCase().replace(/[−–]/g, "-");
  if (/^(no effect|none|ne|no change)$/.test(s)) return { v: 0, pct: false };
  let neg = false;
  if (/^\(.*\)$/.test(s)) { neg = true; s = s.slice(1, -1) }
  s = s.replace(/times|x$/g, "").replace(/[$,\s+]/g, "");
  const pct = s.endsWith("%"); if (pct) s = s.slice(0, -1);
  if (s.startsWith("-")) { neg = !neg; s = s.slice(1) }
  if (s === "" || !/^\d*\.?\d+$|^\d+\.$/.test(s)) return null;
  return { v: (neg ? -1 : 1) * parseFloat(s), pct };
}
const numericKey = a => parseNum(a) !== null;
function grade(input, key, anySign) {
  const k = parseNum(key), g = parseNum(input);
  if (!g) return "bad";
  const tol = Math.abs(k.v) >= 1000 ? 1 : 0.011;
  const cands = [g.v];
  if (k.pct && !g.pct) cands.push(g.v * 100);
  for (const v of cands) {
    if (Math.abs(v - k.v) <= tol || (anySign && Math.abs(Math.abs(v) - Math.abs(k.v)) <= tol)) return "ok";
    if (k.v !== 0 && Math.abs(Math.abs(v) - Math.abs(k.v)) <= tol) return "sign";
  }
  return "no";
}
function commaize(el) {
  const raw = el.value, m = raw.match(/^(\s*[(\-−]?\s*\$?)([\d,]*)(\.\d*)?(.*)$/);
  if (!m || !m[2]) return;
  const digits = m[2].replace(/,/g, "");
  const out = m[1] + digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (m[3] || "") + m[4];
  if (out !== raw) { el.value = out; el.setSelectionRange(out.length, out.length) }
}

/* ---------- picker (no chapter chosen) ---------- */
if (!ch) {
  document.title = "Check Your One-Pager | Hersey Final Exam Review";
  app.innerHTML = `<div class="panel"><div class="kick">Hersey Final Exam Review</div><h1 class="op-h1">Check your one-pager</h1>
    <p class="op-lede">Work your chapter on paper first. Then open it here to check your answers, take a hint, or reveal one answer at a time.</p>
    <div class="op-pick">${DATA.map(c => `<a href="?ch=${c.num}"><span>${c.num}</span><b>${esc(c.title)}</b></a>`).join("")}</div></div>`;
  return;
}

/* ---------- chapter page ---------- */
document.title = `Chapter ${ch.num} One-Pager Check | Hersey Final Exam Review`;
const pdf = `/final-exam/one-pagers/chapter-${ch.num}.pdf`;
const others = DATA.map(c => `<option value="${c.num}" ${c.num === ch.num ? "selected" : ""}>Chapter ${c.num}: ${esc(c.title)}</option>`).join("");
let html = `<div class="panel op-top"><div class="kick">Hersey Final Exam Review · One-pager check</div>
  <h1 class="op-h1">Chapter ${ch.num}: ${esc(ch.title)}</h1>
  <p class="op-lede">Work it on paper first. Type an answer and tap <b>Check</b>, or tap <b>Hint</b> or <b>Reveal</b> when you're stuck. Reveal one piece at a time so the rest is still yours to figure out.</p>
  <div class="op-tools"><a class="btn sec" href="${pdf}" target="_blank" rel="noopener">Printable one-pager</a>
  <label class="op-sw">Switch chapter <select id="sw">${others}</select></label>
  <span class="op-score" id="score"></span></div></div>`;

/* Part 1 */
html += `<h2 class="op-sec">Part 1: Multiple choice</h2><div class="op-mc">`;
ch.mc.forEach((q, i) => {
  html += `<div class="panel op-q" data-a="${q.a}"><div class="op-qt">${i + 1}. ${esc(q.q)}</div>
    ${q.o.map((o, j) => `<button class="op-opt" data-j="${j}"><span>${"ABCD"[j]}</span>${esc(o)}</button>`).join("")}
    <div class="op-fb"></div></div>`;
});
html += `</div><h2 class="op-sec">Part 2: Problems</h2>`;

/* Part 2 */
let uid = 0;
ch.probs.forEach((p, pi) => {
  html += `<div class="panel op-prob"><div class="op-ph"><span class="op-pn">${pi + 1}</span><h3>${esc(p.t)}</h3></div>
    <p class="op-pp">${esc(p.p)}</p>
    <div class="op-hintrow"><button class="op-mini" data-hint>💡 Hint</button><div class="op-hint" hidden>${esc(p.h)}</div></div>`;
  let lineN = 0;
  p.items.forEach(it => {
    const id = "i" + (uid++);
    if (it.k === "h") { lineN = 0; html += `<div class="op-sub">${esc(it.l)}</div>`; return }
    if (it.k === "je") {
      html += `<div class="op-item op-je" id="${id}"><div class="op-lab">${esc(it.l)}</div>
        <div class="op-acts"><button class="op-mini" data-accts>Show accounts</button><button class="op-mini rev" data-entry>Reveal entry</button></div>
        <table class="op-jt" hidden><tr><th>Account</th><th>Debit</th><th>Credit</th></tr>${it.rows.map(r => `<tr><td class="${r[2] && !r[1] ? "cr" : ""}">${esc(r[0])}</td><td><span class="amt">${esc(r[1])}</span></td><td><span class="amt">${esc(r[2])}</span></td></tr>`).join("")}</table></div>`;
      return;
    }
    if (it.k === "line") {
      lineN++;
      html += `<div class="op-item" id="${id}"><div class="op-lab">Line ${lineN}</div>
        <div class="op-acts"><button class="op-mini rev" data-reveal>Reveal line</button></div><div class="op-ans" hidden>${esc(it.l)} <b>${esc(it.a)}</b></div></div>`;
      return;
    }
    const letters = /^[OIF]$/.test(it.a);
    if (letters) {
      html += `<div class="op-item" id="${id}" data-key="${esc(it.a)}"><div class="op-lab">${esc(it.l)}</div>
        <div class="op-acts">${["O", "I", "F"].map(x => `<button class="op-let" data-let="${x}">${x}</button>`).join("")}</div><div class="op-fb"></div></div>`;
    } else if (numericKey(it.a)) {
      html += `<div class="op-item" id="${id}" data-key="${esc(it.a)}"><div class="op-lab">${esc(it.l)}</div>
        <div class="op-acts"><input class="op-in" inputmode="decimal" autocomplete="off" placeholder="Your answer"><button class="op-mini chk" data-check>Check</button><button class="op-mini rev" data-reveal>Reveal</button></div>
        <div class="op-fb"></div><div class="op-ans" hidden>${esc(it.a)}</div></div>`;
    } else {
      html += `<div class="op-item" id="${id}"><div class="op-lab">${esc(it.l)}</div>
        <div class="op-acts"><button class="op-mini rev" data-reveal>Reveal</button></div><div class="op-ans" hidden>${esc(it.a)}</div></div>`;
    }
  });
  html += `<div class="op-all"><button class="op-mini" data-all>Reveal everything for problem ${pi + 1}</button></div></div>`;
});
html += `<p class="op-foot">Hersey Accounting · Hersey Final Exam Review · Mr. Murphy</p>`;
app.innerHTML = html;

/* ---------- wiring ---------- */
const stats = { right: 0, revealed: 0 };
const counted = new Set();
function bump(kind, key) { if (counted.has(key)) return; counted.add(key); stats[kind]++; showScore() }
function showScore() { document.getElementById("score").textContent = stats.right || stats.revealed ? `${stats.right} checked right · ${stats.revealed} revealed` : "" }
document.getElementById("sw").onchange = e => { location.search = "?ch=" + e.target.value };

document.querySelectorAll(".op-q").forEach((qd, qi) => {
  const a = +qd.dataset.a, fb = qd.querySelector(".op-fb");
  qd.querySelectorAll(".op-opt").forEach(b => b.onclick = () => {
    if (qd.classList.contains("done")) return;
    if (+b.dataset.j === a) { b.classList.add("ok"); qd.classList.add("done"); fb.innerHTML = `<span class="g">Correct!</span>`; bump("right", "mc" + qi) }
    else { b.classList.add("no"); b.disabled = true; fb.innerHTML = `<span class="r">Not that one. Try again.</span>` }
  });
});

function reveal(item) {
  const ans = item.querySelector(".op-ans"); if (ans) ans.hidden = false;
  const t = item.querySelector(".op-jt"); if (t) { t.hidden = false; t.classList.add("full") }
  item.classList.add("shown");
  const k = item.dataset.key;
  if (k && /^[OIF]$/.test(k)) item.querySelectorAll(".op-let").forEach(b => b.classList.toggle("ok", b.dataset.let === k));
  item.querySelectorAll(".rev").forEach(b => b.disabled = true);
  if (!item.classList.contains("right")) bump("revealed", item.id);
}
document.querySelectorAll(".op-item").forEach(item => {
  const fb = item.querySelector(".op-fb"), inp = item.querySelector(".op-in");
  if (inp) {
    inp.addEventListener("input", () => { commaize(inp); item.classList.remove("right", "wrong"); if (fb) fb.innerHTML = "" });
    inp.addEventListener("keydown", e => { if (e.key === "Enter") item.querySelector("[data-check]").click() });
  }
  const chk = item.querySelector("[data-check]");
  if (chk) chk.onclick = () => {
    const r = grade(inp.value, item.dataset.key, /^Less:/.test(item.querySelector(".op-lab").textContent));
    item.classList.toggle("right", r === "ok"); item.classList.toggle("wrong", r === "no" || r === "sign");
    fb.innerHTML = r === "ok" ? `<span class="g">Correct!</span>` : r === "sign" ? `<span class="r">Right amount. Check the sign: use parentheses or a minus for a subtraction.</span>` : r === "bad" ? `<span class="r">Type a number first.</span>` : `<span class="r">Not yet. Try the hint, or rework it.</span>`;
    if (r === "ok") bump("right", item.id);
  };
  item.querySelectorAll(".op-let").forEach(b => b.onclick = () => {
    if (item.classList.contains("right") || item.classList.contains("shown")) return;
    if (b.dataset.let === item.dataset.key) { b.classList.add("ok"); item.classList.add("right"); fb.innerHTML = `<span class="g">Correct!</span>`; bump("right", item.id) }
    else { b.classList.add("no"); fb.innerHTML = `<span class="r">Not that one. Try again.</span>` }
  });
  const rv = item.querySelector("[data-reveal]"); if (rv) rv.onclick = () => reveal(item);
  const ac = item.querySelector("[data-accts]");
  if (ac) ac.onclick = () => { const t = item.querySelector(".op-jt"); t.hidden = false; ac.disabled = true };
  const en = item.querySelector("[data-entry]"); if (en) en.onclick = () => { reveal(item); if (ac) ac.disabled = true };
});
document.querySelectorAll("[data-hint]").forEach(b => b.onclick = () => { b.nextElementSibling.hidden = false; b.disabled = true });
document.querySelectorAll("[data-all]").forEach(b => b.onclick = () => {
  const prob = b.closest(".op-prob");
  prob.querySelectorAll(".op-item").forEach(reveal);
  prob.querySelectorAll("[data-accts]").forEach(x => x.disabled = true);
  b.disabled = true;
});
})();
