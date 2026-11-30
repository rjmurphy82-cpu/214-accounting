/* District 214 Accounting: put commas in numbers as students type (12000000 -> 12,000,000).
   Works on every number box on the page (inputmode="decimal" or "numeric"), including boxes added later.
   Skipped: game codes and PINs (short maxlength, or a "code" class / id), and type="number" boxes.
   The page's own code still reads the number WITHOUT commas, so answer checking is unchanged.
   Opt out on a single box with data-nocomma. */
(function () {
  "use strict";
  var desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  if (!desc || !desc.get || !desc.set) return;
  var rawGet = desc.get, rawSet = desc.set;

  function eligible(el) {
    if (!el || el.tagName !== "INPUT" || el.__commas === false) return false;
    if (el.__commas) return true;
    var ok = true;
    var im = (el.getAttribute("inputmode") || "").toLowerCase();
    if ((el.type || "text") !== "text" || (im !== "decimal" && im !== "numeric")) ok = false;
    else if (el.hasAttribute("data-nocomma")) ok = false;
    else {
      var ml = parseInt(el.getAttribute("maxlength"), 10);
      if (ml > 0 && ml <= 6) ok = false;
      if (/code|pin/i.test((el.id || "") + " " + (el.className || ""))) ok = false;
    }
    if (!ok) { el.__commas = false; return false; }
    // The page reads and writes plain numbers; only the screen shows commas.
    Object.defineProperty(el, "value", {
      configurable: true,
      get: function () { return rawGet.call(this).replace(/,/g, ""); },
      set: function (v) { rawSet.call(this, v); format(this); }
    });
    el.__commas = true;
    return true;
  }

  function group(s) {
    // keep any leading sign or $, group the whole-number part, leave decimals as typed
    var m = /^([^\d.]*)(\d*)(\.\d*)?(.*)$/.exec(s);
    if (!m || m[4]) return s; // something unusual typed: leave it alone
    var whole = m[2].replace(/^0+(?=\d)/, "");
    return m[1] + whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (m[3] || "");
  }

  function format(el) {
    var cur = rawGet.call(el);
    var next = group(cur.replace(/,/g, ""));
    if (next === cur) return;
    var focused = document.activeElement === el, pos = 0;
    if (focused) {
      try { pos = el.selectionStart; } catch (e) { focused = false; }
    }
    // count digits (and the decimal point) left of the caret so it stays in the same place
    var keep = focused ? cur.slice(0, pos).replace(/,/g, "").length : 0;
    rawSet.call(el, next);
    if (focused) {
      var i = 0, seen = 0;
      while (i < next.length && seen < keep) { if (next[i] !== ",") seen++; i++; }
      try { el.setSelectionRange(i, i); } catch (e) {}
    }
  }

  function handle(e) {
    var el = e.target;
    if (!eligible(el)) return;
    format(el);
    // if the page's own handler rewrote the box, put the commas back
    setTimeout(function () { if (el.__commas) format(el); }, 0);
  }
  document.addEventListener("input", handle, true);
  document.addEventListener("focusin", function (e) { if (eligible(e.target)) format(e.target); }, true);

  // boxes drawn by the page (including pre-filled ones) get commas right away
  function scan(root) {
    if (!root || !root.querySelectorAll) return;
    var list = root.querySelectorAll('input[inputmode="decimal"],input[inputmode="numeric"]');
    for (var i = 0; i < list.length; i++) if (eligible(list[i])) format(list[i]);
  }
  function start() {
    scan(document);
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) for (var j = 0; j < ms[i].addedNodes.length; j++) {
        var n = ms[i].addedNodes[j];
        if (n.nodeType === 1) { if (n.tagName === "INPUT") { if (eligible(n)) format(n); } else scan(n); }
      }
    }).observe(document.documentElement, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
