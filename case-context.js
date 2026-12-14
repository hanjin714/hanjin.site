/* 案例页公共交互：悬浮外链按钮（与主站同款玻璃镜片）、Liquid Glass 指针折射、项目筛选状态透传。 */
(function () {
  "use strict";

  /* ---------- 悬浮外链按钮：点击 / 悬停展开，键盘可进出链接组（与主站一致） ---------- */
  var fab = document.getElementById("fab");
  if (fab) {
    var fabBtn = document.getElementById("fabBtn");
    var fabLinks = document.getElementById("fabLinks");
    if (fabBtn && fabLinks) {
      var links = [].slice.call(fabLinks.querySelectorAll("a[href]"));
      var finePointer = window.matchMedia("(hover:hover) and (pointer:fine)").matches;

      var setOpen = function (open) {
        fab.classList.toggle("open", open);
        fabBtn.setAttribute("aria-expanded", open ? "true" : "false");
        fabBtn.setAttribute("aria-label", open ? "收起 LINKS 外部链接" : "展开 LINKS 外部链接");
      };
      var close = function (returnFocus) {
        var inside = fab.contains(document.activeElement) && document.activeElement !== fabBtn;
        setOpen(false);
        if (returnFocus && inside) fabBtn.focus({ preventScroll: true });
      };
      var focusLink = function (index) {
        if (!links.length) return;
        links[(index + links.length) % links.length].focus({ preventScroll: true });
      };

      fabBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        var open = !fab.classList.contains("open");
        setOpen(open);
        if (open && e.detail === 0) { void fab.offsetWidth; focusLink(0); }
      });
      fabBtn.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          setOpen(true);
          void fab.offsetWidth;
          focusLink(e.key === "ArrowDown" ? 0 : links.length - 1);
        }
      });
      fabLinks.addEventListener("keydown", function (e) {
        var at = links.indexOf(document.activeElement);
        if (e.key === "ArrowDown") { e.preventDefault(); focusLink(at + 1); }
        else if (e.key === "ArrowUp") { e.preventDefault(); focusLink(at - 1); }
        else if (e.key === "Home") { e.preventDefault(); focusLink(0); }
        else if (e.key === "End") { e.preventDefault(); focusLink(links.length - 1); }
      });
      if (finePointer) {
        fab.addEventListener("mouseenter", function () { setOpen(true); });
        fab.addEventListener("mouseleave", function () { close(false); });
      }
      document.addEventListener("click", function (e) { if (!fab.contains(e.target)) close(false); });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && fab.classList.contains("open")) close(true);
      });
    }
  }

  /* ---------- Liquid Glass 指针折射：案例页按钮 / CTA 与主站同款镜面跟随 ---------- */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  var spotSelector = ".case-back,.case-pager a,.case-cta-primary,.case-cta-secondary,.fab-btn,.fab-links a";
  var spotEls = [].slice.call(document.querySelectorAll(spotSelector));
  if (spotEls.length && fine && !reduceMotion) {
    spotEls.forEach(function (el) { el.classList.add("glass-spot"); });
    var spotRaf = 0, spotEl = null, spotPX = 0, spotPY = 0;
    var applySpot = function () {
      spotRaf = 0;
      if (!spotEl) return;
      var r = spotEl.getBoundingClientRect();
      spotEl.style.setProperty("--spot-x", (spotPX - r.left).toFixed(1) + "px");
      spotEl.style.setProperty("--spot-y", (spotPY - r.top).toFixed(1) + "px");
    };
    window.addEventListener("pointermove", function (e) {
      var el = e.target && e.target.closest ? e.target.closest(spotSelector) : null;
      if (!el) { spotEl = null; return; }
      spotEl = el; spotPX = e.clientX; spotPY = e.clientY;
      if (!spotRaf) spotRaf = requestAnimationFrame(applySpot);
    }, { passive: true });
  }

  /* ---------- 案例页之间保留主站项目集合的筛选与展开状态；无 JS 时保留 HTML 默认链接。 ---------- */
  var params = new URLSearchParams(window.location.search);
  var scene = params.get("scene");
  var cases = params.get("cases");
  if (!scene && !cases) return;

  var allowedScenes = ["pet", "agent", "data", "content"];
  var allowedCases = ["case-02", "case-03", "case-04", "case-05", "case-06", "case-07", "case-08"];
  if (scene && allowedScenes.indexOf(scene) === -1) scene = null;
  if (cases) {
    var ids = cases.split(",").filter(function (id, index, list) {
      return allowedCases.indexOf(id) !== -1 && list.indexOf(id) === index;
    });
    cases = ids.length ? ids.join(",") : null;
  }
  if (!scene && !cases) return;

  var context = new URLSearchParams();
  if (scene) context.set("scene", scene);
  if (cases) context.set("cases", cases);
  var query = "?" + context.toString();

  document.querySelectorAll('a[href^="./index.html#proj-"], a[href^="./case-"]').forEach(function (link) {
    var href = link.getAttribute("href");
    if (!href || href.indexOf("?") !== -1) return;
    var hash = "";
    var hashIndex = href.indexOf("#");
    if (hashIndex !== -1) {
      hash = href.slice(hashIndex);
      href = href.slice(0, hashIndex);
    }
    link.setAttribute("href", href + query + hash);
  });
})();
