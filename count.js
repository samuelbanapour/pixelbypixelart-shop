// Cookie-free visitor counter: sends the page, and the site a visitor came from, to our own counter.
// Only daily totals are kept. Browsers that send Global Privacy Control are not counted.
(function () {
  if (navigator.globalPrivacyControl || !/(^|\.)pixelbypixelart\.shop$/.test(location.hostname)) return;
  var URL_ = "https://pixel-shop-counter.samuel-banapour100.workers.dev/";
  var page = location.pathname.replace(/index\.html$/, "");
  var source = "direct", inside = false;
  try {
    var from = document.referrer && new URL(document.referrer).hostname.replace(/^www\./, "");
    inside = from === location.hostname.replace(/^www\./, "");
    source = new URLSearchParams(location.search).get("utm_source") || from || "direct";
  } catch (e) {}
  if (inside) source = "shop";

  // el: what was clicked. Inside a [data-count-page] box, that name is counted instead of the page.
  function count(event, el) {
    var box = el && el.closest("[data-count-page]");
    var body = JSON.stringify({ event: event, page: box ? box.getAttribute("data-count-page") : page, source: source });
    try { if (navigator.sendBeacon && navigator.sendBeacon(URL_, body)) return; } catch (e) {}
    fetch(URL_, { method: "POST", body: body, keepalive: true }).catch(function () {});
  }

  count("view");
  if (!inside) count("visit");              // arriving from outside the shop starts a visit

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a, [data-buy]");
    if (!a) return;
    if (a.hasAttribute("data-buy") || /gumroad\.com\/l\//.test(a.href || "")) count("buy", a);
    else if (a.hasAttribute("download")) count("free");
  });
  document.addEventListener("submit", function (e) {
    if (/kit\.com\/forms/.test(e.target.action || "")) count("signup", e.target);
  });
})();
