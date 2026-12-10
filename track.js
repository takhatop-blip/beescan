/* عدّاد استخدام — بدون كوكيز وبدون أي بيانات عن الزائر. رقم بس. */
(function () {
  var NS = "takhatop-tools";
  var s = document.currentScript;
  var key = s && s.getAttribute("data-key");
  var doneSel = (s && s.getAttribute("data-done")) || "";
  var onSel = (s && s.getAttribute("data-on")) || "";
  var failTxt = (s && s.getAttribute("data-fail")) || "";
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
  var initial = null;
  function check() {
    if (fired) return;
    var el = document.querySelector(doneSel);
    if (!el) return;
    var txt = (el.innerText || el.textContent || "").trim();
    if (failTxt && txt.indexOf(failTxt) !== -1) return; /* نتيجة فاشلة مش استخدام */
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
    initial = (el.innerText || el.textContent || "").trim();
    if (onSel) {
      /* نتيجة بتظهر بعد ضغطة زرار: نعدّ بس لو النص اتغيّر فعلًا */
      var btn = document.querySelector(onSel);
      if (btn) {
        btn.addEventListener("click", function () {
          setTimeout(function () {
            var now = (el.innerText || el.textContent || "").trim();
            if (!fired && now !== initial && !(failTxt && now.indexOf(failTxt) !== -1)) {
              fired = true;
              hit(key + "-complete");
            }
          }, 700);
        });
      }
      return;
    }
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
