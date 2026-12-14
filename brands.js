/* 合作实录：卡片牌堆导航（箭头 / 圆点 / 键盘 / 原生横向滑动） */
(function () {
  "use strict";

  var deck = document.getElementById("brandDeck");
  if (!deck) return;

  var cards = [].slice.call(deck.querySelectorAll(".brand-card"));
  var prev = document.getElementById("deckPrev");
  var next = document.getElementById("deckNext");
  var status = document.getElementById("deckStatus");
  var dots = [].slice.call(document.querySelectorAll("#deckDots button"));
  if (!cards.length) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var index = 0;
  var raf = 0;

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function render(shouldScroll) {
    if (prev) prev.disabled = index === 0;
    if (next) next.disabled = index === cards.length - 1;
    dots.forEach(function (dot, i) {
      var active = i === index;
      dot.classList.toggle("is-active", active);
      if (active) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
    if (status) status.textContent = pad(index + 1) + " / " + pad(cards.length);
    if (shouldScroll) {
      deck.scrollTo({
        left: cards[index].offsetLeft - cards[0].offsetLeft,
        behavior: reduce ? "auto" : "smooth"
      });
    }
  }

  function go(target, shouldScroll) {
    index = Math.max(0, Math.min(cards.length - 1, target));
    render(shouldScroll);
  }

  function syncFromScroll() {
    var current = Math.round(deck.scrollLeft / deck.clientWidth);
    current = Math.max(0, Math.min(cards.length - 1, current));
    if (current !== index) {
      index = current;
      render(false);
    }
  }

  deck.addEventListener("scroll", function () {
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      syncFromScroll();
    });
  }, { passive: true });

  if (prev) prev.addEventListener("click", function () { go(index - 1, true); });
  if (next) next.addEventListener("click", function () { go(index + 1, true); });

  dots.forEach(function (dot, i) {
    dot.addEventListener("click", function () { go(i, true); });
  });

  deck.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1, true); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1, true); }
    else if (e.key === "Home") { e.preventDefault(); go(0, true); }
    else if (e.key === "End") { e.preventDefault(); go(cards.length - 1, true); }
  });

  window.addEventListener("load", function () { render(false); });
  render(false);
})();

/* 悬浮外链按钮：点击 / 悬停展开，键盘可进出链接组 */
(function () {
  "use strict";

  var fab = document.getElementById("fab");
  var fabBtn = document.getElementById("fabBtn");
  var fabLinks = document.getElementById("fabLinks");
  if (!fab || !fabBtn || !fabLinks) return;

  var links = [].slice.call(fabLinks.querySelectorAll("a[href]"));
  var finePointer = window.matchMedia("(hover:hover) and (pointer:fine)").matches;

  function setOpen(open) {
    fab.classList.toggle("open", open);
    fabBtn.setAttribute("aria-expanded", open ? "true" : "false");
    fabBtn.setAttribute("aria-label", open ? "收起 LINKS 外部链接" : "展开 LINKS 外部链接");
  }

  function close(returnFocus) {
    var inside = fab.contains(document.activeElement) && document.activeElement !== fabBtn;
    setOpen(false);
    if (returnFocus && inside) fabBtn.focus({ preventScroll: true });
  }

  function focusLink(index) {
    if (!links.length) return;
    var i = (index + links.length) % links.length;
    links[i].focus({ preventScroll: true });
  }

  fabBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    var open = !fab.classList.contains("open");
    setOpen(open);
    if (open && e.detail === 0) {
      void fab.offsetWidth;
      focusLink(0);
    }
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

  document.addEventListener("click", function (e) {
    if (!fab.contains(e.target)) close(false);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && fab.classList.contains("open")) close(true);
  });
})();

/* Liquid Glass 指针折射：与合作实录页按钮、牌堆箭头、CTA 统一镜面跟随 */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  if (!fine || reduce) return;
  var selector = ".case-back,.deck-btn,.cta-mail,.cta-back,.brand-card,.fab-btn,.fab-links a";
  var els = [].slice.call(document.querySelectorAll(selector));
  if (!els.length) return;
  els.forEach(function (el) { el.classList.add("glass-spot"); });
  var raf = 0, cur = null, px = 0, py = 0;
  function apply() {
    raf = 0;
    if (!cur) return;
    var r = cur.getBoundingClientRect();
    cur.style.setProperty("--spot-x", (px - r.left).toFixed(1) + "px");
    cur.style.setProperty("--spot-y", (py - r.top).toFixed(1) + "px");
  }
  window.addEventListener("pointermove", function (e) {
    var el = e.target && e.target.closest ? e.target.closest(selector) : null;
    if (!el) { cur = null; return; }
    cur = el; px = e.clientX; py = e.clientY;
    if (!raf) raf = requestAnimationFrame(apply);
  }, { passive: true });
})();
