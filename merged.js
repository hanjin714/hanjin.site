/* ============================================================
   MERGED SINGLE PAGE · 单页版交互
   - 开场 overlay 关闭后直接落在同页 Build / 指定锚点
   - 案例卡片改为展开同页 details，不再跳 case-*.html
   - 保留 URL 调试参数：?intro=0 直接进正文，?intro=1 重播开场
   ============================================================ */
(function () {
  "use strict";

  var body = document.body;
  var main = document.querySelector(".merged-main");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var params = new URLSearchParams(location.search);

  /* 自定义非线性滚动：避开浏览器 smooth 在弱 WebView 中卡顿 / 不推进的问题 */
  var scrollToken = 0;
  function easeInOutCubic(p) {
    return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  }
  function animateScrollToY(to, duration) {
    var token = ++scrollToken;
    var html = document.documentElement;
    var previous = html.style.scrollBehavior;
    var from = window.pageYOffset;
    var diff = to - from;
    if (reduce || duration === 0 || Math.abs(diff) < 2) {
      window.scrollTo(0, to);
      return;
    }
    html.style.scrollBehavior = "auto";
    var start = performance.now();
    function step(ts) {
      if (token !== scrollToken) return;
      var p = Math.min(1, (ts - start) / duration);
      var e = easeInOutCubic(p);
      window.scrollTo(0, Math.round(from + diff * e));
      if (p < 1) {
        // setTimeout 回调不会传时间戳，必须显式 performance.now()，否则 NaN 会让动画只跑一帧
        setTimeout(function () { step(performance.now()); }, 16);
      } else {
        html.style.scrollBehavior = previous;
      }
    }
    step(start);
  }
  function scrollToTarget(hash, updateUrl, opts) {
    if (!hash || hash.charAt(0) !== "#") return;
    var target = document.querySelector(hash);
    if (!target) return;
    opts = opts || {};
    var top = target.getBoundingClientRect().top + window.pageYOffset - 88 + (opts.offset || 0);
    animateScrollToY(Math.max(0, top), opts.duration || 900);
    if (updateUrl && history.replaceState) history.replaceState(null, "", hash);
    try { target.focus({ preventScroll: true }); } catch (e) {}
  }

  var HANDOFF_MS = reduce ? 0 : 1180;

  function introActive() {
    return body.classList.contains("merged-page") &&
      !body.classList.contains("intro-done") &&
      !body.classList.contains("intro-leaving") &&
      !body.classList.contains("hero-mode") &&
      !body.classList.contains("hero-returning");
  }

  function closeIntro(hash, instant) {
    if (body.classList.contains("intro-done") || body.classList.contains("intro-leaving")) {
      if (hash) setTimeout(function () { scrollToTarget(hash, true); }, 40);
      return;
    }
    var finish = function () {
      body.classList.remove("intro-leaving", "hero-mode", "hero-returning");
      body.classList.add("intro-done");
      // instant 路径（?intro=0 / 带 hash 直链 / reduced-motion）不会经过下面
      // intro-leaving 分支里的 reveal，必须在这里兜底解开，否则正文停在 opacity:0。
      document.querySelectorAll(".avi-rise").forEach(function (el) { el.classList.add("avi-in"); });
      if (main) { try { main.focus({ preventScroll: true }); } catch (e) {} }
    };
    if (instant || reduce) {
      finish();
      if (hash) setTimeout(function () { scrollToTarget(hash, true); }, 40);
      return;
    }
    // 非线性交接：车轮加速拉远，正文提前解除 reveal，滚动用自定义缓动一镜滑入
    // 若来自返场态，先清掉 hero 类，避免与 intro-leaving/intro-done 的显示规则冲突
    body.classList.remove("hero-mode", "hero-returning");
    body.classList.add("intro-leaving");
    document.querySelectorAll(".avi-rise").forEach(function (el) { el.classList.add("avi-in"); });
    if (window.reelHandoff) window.reelHandoff();
    if (hash) {
      // Build 锚点位于页首：不再额外下潜，否则 WORKED WITH 标题会被导航盖住。
      // 「滑入」的流动感由车轮拉远 + 正文淡入上移提供，滚动只是收尾对齐。
      var opts = hash === "#build"
        ? { duration: 1000, offset: 0 }
        : { duration: 900, offset: 0 };
      setTimeout(function () { scrollToTarget(hash, true, opts); }, 260);
    }
    setTimeout(finish, HANDOFF_MS);
  }

  // reel.js 的 Skip / Escape / Tab 走同一条交接动画，避免硬切
  document.addEventListener("merged:handoff", function () { closeIntro("#build"); });

  function enterPortfolio(hash) {
    if (!introActive()) return false;
    closeIntro(hash || "#build");
    return true;
  }

  /* ---------- 返场：正文顶部上滑 → 回到环绕图库（不重播发牌） ---------- */
  var RETURN_MS = reduce ? 0 : 1000;
  function inHero() {
    return body.classList.contains("hero-mode") || body.classList.contains("hero-returning");
  }
  function atTop() { return window.pageYOffset <= 8; }

  function returnToHero() {
    if (!body.classList.contains("intro-done") || inHero()) return;
    // 关键顺序：先让车轮静默归位到完整弧形（此刻仍是 intro-done、stage 隐藏，用户不可见），
    // 再切换 class 让开场层淡入。否则会先露出散开的卡片再收拢，看起来像错位。
    if (window.reelResume) window.reelResume();
    body.classList.remove("intro-done");
    body.classList.add("hero-returning");
    // 此刻已是 hero-returning（returning=true），重启单例 loop 恢复自转；
    // 必须在移除 intro-done 之后调用，否则 loop 会因 intro-done 判定立即自杀。
    if (window.reelResumeLoop) window.reelResumeLoop();
    // 回到视口顶部：开场是 fixed 层，正文滚走后回到图库
    window.scrollTo(0, 0);
    setTimeout(function () {
      body.classList.remove("hero-returning");
      body.classList.add("hero-mode");
    }, RETURN_MS);
  }

  /* 向下滚轮 / 上滑 = 直接滑入同页作品集；横向滚轮仍留给 3D 车轮转环
     在正文顶部继续上滑 = 返场回到环绕图库 */
  window.addEventListener("wheel", function (e) {
    if (body.classList.contains("intro-leaving")) { e.preventDefault(); return; }
    // 返场态：向下滑 → 重新进入正文（复用交接动画，再播一次车轮拉远）
    if (inHero()) {
      if (body.classList.contains("hero-mode") && e.deltaY > 12 &&
          Math.abs(e.deltaY) >= Math.abs(e.deltaX)) {
        e.preventDefault();
        closeIntro("#build");
      }
      return;
    }
    if (!introActive()) {
      // 正文态：在顶部上滑返场
      if (body.classList.contains("intro-done") && e.deltaY < -12 && atTop() &&
          Math.abs(e.deltaY) >= Math.abs(e.deltaX)) {
        e.preventDefault();
        returnToHero();
      }
      return;
    }
    if (e.deltaY > 12 && Math.abs(e.deltaY) >= Math.abs(e.deltaX)) {
      e.preventDefault();
      enterPortfolio("#build");
    }
  }, { passive: false });

  var touchStartY = 0;
  window.addEventListener("touchstart", function (e) {
    if (e.touches.length === 1) touchStartY = e.touches[0].clientY;
  }, { passive: true });
  window.addEventListener("touchmove", function (e) {
    if (body.classList.contains("intro-leaving")) { e.preventDefault(); return; }
    if (e.touches.length !== 1) return;
    var dy = touchStartY - e.touches[0].clientY; // 手指上滑为正
    if (introActive()) {
      if (dy > 32) { e.preventDefault(); enterPortfolio("#build"); }
      return;
    }
    // 正文态：在顶部手指下滑(dy<0) → 返场回环绕图库
    if (body.classList.contains("intro-done") && atTop() && dy < -36 && !inHero()) {
      e.preventDefault();
      returnToHero();
      return;
    }
    // 返场态：手指上滑(dy>32) → 重新进入正文
    if (body.classList.contains("hero-mode") && dy > 32) {
      e.preventDefault();
      closeIntro("#build");
    }
  }, { passive: false });

  /* 直接落位：用于带 URL 参数/hash 的入口，绕开 CSS smooth 在截图/弱环境中不推进的问题 */
  function jumpToId(id) {
    var target = document.getElementById(id);
    if (!target) return;
    var html = document.documentElement;
    var previous = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";
    var top = target.getBoundingClientRect().top + window.pageYOffset - 88;
    window.scrollTo(0, Math.max(0, top));
    html.style.scrollBehavior = previous;
  }

  /* ---------- 开场内：导航 / CTA / 卡片都收起 overlay 并滚到同页锚点 ---------- */
  var introLinks = [].slice.call(document.querySelectorAll('.reel-chrome a[href^="#"], .reel-card[href^="#"]'));
  introLinks.forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      var hash = a.getAttribute("href");
      if (!hash || hash === "#") return;
      e.preventDefault();
      if (hash.indexOf("#case-") === 0) openCase(hash.slice(1), true);
      closeIntro(hash);
    });
  });

  /* ---------- 案例：页内展开（代表项目卡 → details） ---------- */
  function openCase(id, flash) {
    var details = document.getElementById(id);
    if (!details) return false;
    details.open = true;
    if (flash) {
      details.classList.remove("case-flash");
      void details.offsetWidth;
      details.classList.add("case-flash");
      setTimeout(function () { details.classList.remove("case-flash"); }, 1200);
    }
    return true;
  }

  [].slice.call(document.querySelectorAll("[data-case]")).forEach(function (link) {
    link.addEventListener("click", function (e) {
      var id = link.getAttribute("data-case");
      if (!openCase(id, true)) return;
      e.preventDefault();
      setTimeout(function () {
        var target = document.getElementById(id);
        if (target) target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }, 30);
    });
  });

  /* ---------- 直链案例 hash 时自动展开 ---------- */
  if (location.hash && /^#case-/.test(location.hash)) {
    openCase(location.hash.slice(1), true);
  }

  /* ---------- 调试入口：?intro=0 跳过开场，?intro=1 重播（reload） ---------- */
  if (reduce || params.get("intro") === "0") closeIntro(null, true);

  /* 带 hash / ?to= 的入口直接落到对应区块，不依赖平滑滚动动画 */
  var jumpId = params.get("to");
  if (!jumpId && location.hash) jumpId = decodeURIComponent(location.hash.slice(1));
  if (jumpId && params.get("intro") !== "1") {
    closeIntro(null, true);
    setTimeout(function () { jumpToId(jumpId); }, 80);
  }

  /* ---------- 自定义光标：双层 lerp 跟随 + 参考站式 data-cursor 标签 ----------
     对标 avivashishta：光标是一个深色小胶囊，悬停可交互元素时显示 Open / Play
     之类的动作词；这里用 dot + ring + label 三层，平滑跟随，触屏与减弱动效自动关闭。 */
  (function initCursor() {
    var fine = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
    if (!fine || reduce) return;

    var root = document.createElement("div");
    root.className = "hc-cursor";
    root.setAttribute("aria-hidden", "true");
    root.innerHTML = "<i></i><b></b><span class='hc-label'></span>";
    document.body.appendChild(root);
    var dot = root.querySelector("i");
    var ring = root.querySelector("b");
    var label = root.querySelector(".hc-label");

    var mx = -100, my = -100, dx = mx, dy = my, rx = mx, ry = my, ready = false;
    window.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      if (!ready) { ready = true; dx = rx = mx; dy = ry = my; root.classList.add("hc-ready"); }
    }, { passive: true });

    // 悬停目标：显式 data-cursor 优先，否则链接/按钮给默认「打开」
    function bind(el) {
      if (el.__hcBound) return;
      el.__hcBound = true;
      el.addEventListener("mouseenter", function () {
        var text = el.getAttribute("data-cursor") || "打开";
        label.textContent = text;
        root.classList.add("hc-hover");
        if (text && text !== "打开") root.classList.add("hc-labeled");
      });
      el.addEventListener("mouseleave", function () {
        root.classList.remove("hc-hover", "hc-labeled");
      });
    }
    function scan() {
      document.querySelectorAll("a,button,[data-cursor],.case-fold summary").forEach(bind);
    }
    scan();
    // 案例展开等内容动态变化后补绑
    if (window.MutationObserver) {
      new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
    }

    (function loop() {
      dx += (mx - dx) * 0.42; dy += (my - dy) * 0.42;
      rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
      dot.style.transform = "translate3d(" + dx + "px," + dy + "px,0) translate(-50%,-50%)";
      ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0) translate(-50%,-50%)";
      label.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
      requestAnimationFrame(loop);
    })();
    document.addEventListener("mouseleave", function () { root.classList.remove("hc-ready"); });
    document.addEventListener("mouseenter", function () { if (ready) root.classList.add("hc-ready"); });
  })();
})();
