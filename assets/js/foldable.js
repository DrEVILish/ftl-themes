/* CSS owns segment detection and layout; this bridge only reflects its mode
   into an attribute for app code and forwards the optional OS posture.
   Works in both installed PWAs and regular browser windows on foldable devices. */
(function () {
  var html = document.documentElement;
  var MODES = /^(book|tabletop|trifold|trifold-vertical)$/;
  function update() {
    var mode = getComputedStyle(html).getPropertyValue("--folding-mode").trim();
    if (MODES.test(mode)) html.dataset.foldMode = mode;
    else delete html.dataset.foldMode;
    var posture = navigator.devicePosture && navigator.devicePosture.type;
    if (posture) html.dataset.foldPosture = posture;
    else delete html.dataset.foldPosture;
  }
  update();
  addEventListener("resize", update, { passive: true });
  ["(horizontal-viewport-segments: 2)", "(vertical-viewport-segments: 2)",
   "(horizontal-viewport-segments: 3)", "(vertical-viewport-segments: 3)"].forEach(function (q) {
    var mq = typeof matchMedia === "function" && matchMedia(q);
    if (mq && mq.addEventListener) mq.addEventListener("change", update);
  });
  if (navigator.devicePosture && navigator.devicePosture.addEventListener)
    navigator.devicePosture.addEventListener("change", update);
})();
