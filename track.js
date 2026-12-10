/* عدّاد استخدام — بدون كوكيز وبدون أي بيانات عن الزائر. رقم بس. */
(function () {
  var NS = "takhatop-tools";
  var s = document.currentScript;
  var key = s && s.getAttribute("data-key");
  var doneSel = (s && s.getAttribute("data-done")) || "";
  var minLen = parseInt((s && s.getAttribute("data-min")) || "40", 10);
  function hit(k) {
    try {
      var img = new Image();
      img.src = "https://abacus.jasoncameron.dev/hit/" + NS + "/" + k + "?r=" + Math.random();
    } catch (e) {}
  }
  window.__tk = hit;
  if (!key) return;
  hit(key + "-visit");
  if (!doneSel) return;
  var fired = false;
  function check() {
    if (fired) return;
    var el = document.querySelector(doneSel);
    if (!el) return;
    var txt = (el.innerText || el.textContent || "").trim();
    if (txt.length >= minLen) {
      fired = true;
      hit(key + "-done");
      if (mo) mo.disconnect();
    }
  }
  var mo = null;
  function start() {
    var el = document.querySelector(doneSel);
    if (!el) return;
    mo = new MutationObserver(check);
    mo.observe(el, { childList: true, subtree: true, characterData: true });
    check();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
