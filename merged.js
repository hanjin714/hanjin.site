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
  function navOffset() {
    var nav = document.querySelector(".avi-nav");
    return Math.max(88, (nav ? nav.offsetHeight : 0) + 18);
  }
  function scrollToTarget(hash, updateUrl, opts) {
    if (!hash || hash.charAt(0) !== "#") return;
    var target = document.querySelector(hash);
    if (!target) return;
    opts = opts || {};
    var top = target.getBoundingClientRect().top + window.pageYOffset - navOffset() + (opts.offset || 0);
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
    var top = target.getBoundingClientRect().top + window.pageYOffset - navOffset();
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

  // Case links share the same open-and-focus behavior as direct URLs.
  document.querySelectorAll('main a[href^="#case-"], main [data-case], .fab a[href^="#case-"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      var id = link.getAttribute("data-case") || link.hash.slice(1);
      if (!openCase(id, true)) return;
      e.preventDefault();
      scrollToTarget("#" + id, true);
      document.getElementById(id).querySelector("summary").focus({preventScroll:true});
    });
  });
  window.addEventListener("hashchange", function () {
    var id = location.hash.slice(1);
    if (!id || !document.getElementById(id)) return;
    if (/^case-[a-z0-9-]+$/.test(id)) openCase(id, true);
    if (!body.classList.contains("intro-done")) closeIntro(null, true);
    jumpToId(id);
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
    // Let the title reveal and local fonts settle before locating a shared case.
    var initialHash = location.hash;
    var moved = false;
    function cancelJump() { moved = true; }
    ["wheel", "touchstart", "pointerdown", "keydown"].forEach(function (name) {
      window.addEventListener(name, cancelJump, {once:true, passive:true});
    });
    function alignJump() {
      if (!moved && location.hash === initialHash) jumpToId(jumpId);
    }
    setTimeout(alignJump, 80);
    if (document.fonts) document.fonts.ready.then(alignJump);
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

/* ============ 第二代交互：逐字揭示 / 速度感应跑马灯 / 3D 倾斜 / 对比滑杆 / 进度线 ============ */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  var docEl = document.documentElement;

  /* ---------- 1. 标题逐字揭示（保留无障碍名称） ---------- */
  var splitEls = [].slice.call(document.querySelectorAll("[data-split]"));
  if (splitEls.length) {
    splitEls.forEach(function (el) {
      el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
      var idx = 0;
      var walk = function (node) {
        [].slice.call(node.childNodes).forEach(function (child) {
          if (child.nodeType === 3) {
            var frag = document.createDocumentFragment();
            child.nodeValue.split("").forEach(function (ch) {
              if (!ch.trim()) { frag.appendChild(document.createTextNode(" ")); return; }
              var outer = document.createElement("span");
              outer.className = "sp-ch";
              outer.setAttribute("aria-hidden", "true");
              var inner = document.createElement("span");
              inner.className = "sp-in";
              inner.style.setProperty("--i", idx++);
              inner.textContent = ch;
              outer.appendChild(inner);
              frag.appendChild(outer);
            });
            node.replaceChild(frag, child);
          } else if (child.nodeType === 1 && child.tagName !== "BR") {
            walk(child);
          }
        });
      };
      walk(el);
    });
    if (reduce || !("IntersectionObserver" in window)) {
      splitEls.forEach(function (el) { el.classList.add("is-split"); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("is-split"); io.unobserve(en.target); }
        });
      }, { threshold: 0.25, rootMargin: "0px 0px -6% 0px" });
      splitEls.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------- 2. 速度感应跑马灯 + 顶部滚动进度线 ---------- */
  var track = document.getElementById("vMarquee");
  var setProgress = function () {
    var max = docEl.scrollHeight - window.innerHeight;
    docEl.style.setProperty("--scroll-p", max > 0 ? (window.scrollY / max).toFixed(4) : "0");
  };
  if (track && !reduce) {
    track.innerHTML = track.innerHTML + track.innerHTML; // 复制一份用于无缝循环
    var x = 0, dir = -1, vel = 0, half = 0;
    var lastY = window.scrollY, lastT = performance.now();
    var measure = function () { half = track.scrollWidth / 2; };
    measure();
    window.addEventListener("resize", measure);
    (function loop(now) {
      var dy = window.scrollY - lastY; lastY = window.scrollY;
      var dt = Math.max(16, now - lastT); lastT = now;
      vel += (dy / dt - vel) * 0.14;
      if (vel > 0.02) dir = -1; else if (vel < -0.02) dir = 1;
      var speed = 0.55 + Math.min(2.6, Math.abs(vel) * 1.5);
      x += dir * speed * (dt / 16.7);
      if (half > 0) { if (x <= -half) x += half; else if (x > 0) x -= half; }
      track.style.transform = "translate3d(" + x.toFixed(2) + "px,0,0)";
      setProgress();
      requestAnimationFrame(loop);
    })(performance.now());
  } else {
    window.addEventListener("scroll", setProgress, { passive: true });
    setProgress();
  }

  /* ---------- 3. 卡片 3D 倾斜 + 指针高光 ---------- */
  if (fine && !reduce) {
    [].slice.call(document.querySelectorAll("[data-tilt]")).forEach(function (card) {
      var raf = 0;
      var apply = function (e) {
        var r = card.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        card.style.transform = "perspective(900px) rotateX(" + ((0.5 - py) * 7).toFixed(2) + "deg) rotateY(" +
          ((px - 0.5) * 9).toFixed(2) + "deg) translate3d(0,-3px,0)";
      };
      card.addEventListener("pointerenter", function () {
        if (card.classList.contains("avi-rise") && !card.classList.contains("avi-in")) return;
        card.classList.add("is-tilt");
      });
      card.addEventListener("pointermove", function (e) {
        if (!card.classList.contains("is-tilt")) return;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(function () { apply(e); });
      });
      card.addEventListener("pointerleave", function () {
        cancelAnimationFrame(raf);
        card.classList.remove("is-tilt");
        card.style.transform = "";
      });
    });
  }

  /* ---------- 4. 两种 FDE 对比：可拖拽分界线 ---------- */
  var cmp = document.getElementById("cmp");
  var bar = document.getElementById("cmpBar");
  if (cmp && bar) {
    var MIN = 28, MAX = 72, val = 50, dragging = false;
    var set = function (v) {
      val = Math.max(MIN, Math.min(MAX, v));
      cmp.style.setProperty("--cmp", val.toFixed(2));
      bar.setAttribute("aria-valuenow", String(Math.round(val)));
    };
    var fromX = function (clientX) {
      var r = cmp.getBoundingClientRect();
      if (r.width) set(((clientX - r.left) / r.width) * 100);
    };
    bar.addEventListener("pointerdown", function (e) {
      dragging = true;
      bar.classList.add("is-drag");
      if (bar.setPointerCapture) { try { bar.setPointerCapture(e.pointerId); } catch (err) {} }
      e.preventDefault();
    });
    bar.addEventListener("pointermove", function (e) { if (dragging) fromX(e.clientX); });
    var stop = function () { dragging = false; bar.classList.remove("is-drag"); };
    bar.addEventListener("pointerup", stop);
    bar.addEventListener("pointercancel", stop);
    bar.addEventListener("keydown", function (e) {
      var k = e.key;
      if (k === "ArrowLeft") { set(val - 4); e.preventDefault(); }
      else if (k === "ArrowRight") { set(val + 4); e.preventDefault(); }
      else if (k === "Home") { set(MIN); e.preventDefault(); }
      else if (k === "End") { set(MAX); e.preventDefault(); }
    });
    set(50);
  }
})();

/* ============ 第二代交互 II：经营链路刻度 / 滑动胶囊 / 磁吸按钮 ============ */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover:hover) and (pointer:fine)").matches;

  /* ---------- 5. 经营链路：滚动进度线 + 当前环节 + 滑动胶囊 ---------- */
  var wrap = document.getElementById("chainWrap");
  if (wrap) {
    var railWrap = document.getElementById("chainRailWrap");
    var pill = document.getElementById("chainPill");
    var items = [].slice.call(document.querySelectorAll("#chainRail li"));
    var steps = [].slice.call(wrap.querySelectorAll(".chain-step"));
    var active = -1, raf = 0;

    var movePill = function (i) {
      if (!pill || !items[i]) return;
      pill.style.setProperty("--pill-y", items[i].offsetTop + "px");
      pill.style.setProperty("--pill-h", items[i].offsetHeight + "px");
    };
    var setOn = function (i) {
      if (i === active) return;
      active = i;
      items.forEach(function (li, k) { li.classList.toggle("is-on", k === i); });
      steps.forEach(function (s, k) { s.classList.toggle("is-on", k === i); });
      movePill(i);
    };
    var update = function () {
      raf = 0;
      var vh = window.innerHeight, mid = vh * 0.5;
      var r = wrap.getBoundingClientRect();
      var p = r.height > 0 ? (mid - r.top) / r.height : 0;
      p = Math.max(0, Math.min(1, p));
      if (railWrap) railWrap.style.setProperty("--chain-p", p.toFixed(4));

      var best = 0, bestD = Infinity;
      steps.forEach(function (s, k) {
        var b = s.getBoundingClientRect();
        var d = (b.top <= mid && b.bottom >= mid) ? -1 : Math.min(Math.abs(b.top - mid), Math.abs(b.bottom - mid));
        if (d < bestD) { bestD = d; best = k; }
      });
      setOn(best);
    };
    var onScroll = function () { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    var refresh = function () { active = -1; update(); };
    window.addEventListener("load", refresh);
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(refresh); }
    items.forEach(function (li, k) {
      var a = li.querySelector("a");
      if (a) a.addEventListener("click", function () { setOn(k); });
    });
  }

  /* ---------- 6. 磁吸按钮 ---------- */
  if (fine && !reduce) {
    [].slice.call(document.querySelectorAll("[data-magnet]")).forEach(function (el) {
      var mraf = 0;
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        if (!r.width) return;
        var dx = (e.clientX - (r.left + r.width / 2)) * 0.26;
        var dy = (e.clientY - (r.top + r.height / 2)) * 0.34;
        cancelAnimationFrame(mraf);
        mraf = requestAnimationFrame(function () {
          el.classList.add("is-magnet");
          el.style.transform = "translate3d(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px,0)";
        });
      });
      el.addEventListener("pointerleave", function () {
        cancelAnimationFrame(mraf);
        el.classList.remove("is-magnet");
        el.style.transform = "";
      });
    });
  }
})();

/* ============ 第二代交互 III：滚动逐词点亮 ============ */
(function () {
  "use strict";
  var el = document.querySelector("[data-scrub]");
  if (!el) return;
  var sec = el.closest(".scrub") || el.parentNode;

  var raw = (el.textContent || "").replace(/\s+/g, " ").trim();
  var tokens = raw.match(/[A-Za-z0-9+]+|\s+|[^\sA-Za-z0-9+]/g) || [];
  var isPunct = /^[\s，。、；：？！—…（）《》「」『』,.;:?!"'()\-]+$/;
  var words = [];
  tokens.forEach(function (t) {
    if (words.length && isPunct.test(t)) { words[words.length - 1] += t; return; }
    words.push(t);
  });

  el.textContent = "";
  el.style.setProperty("--n", words.length);
  words.forEach(function (w, i) {
    var s = document.createElement("span");
    s.className = "sc-w";
    s.style.setProperty("--i", i);
    s.textContent = w;
    el.appendChild(s);
  });

  var raf = 0;
  var update = function () {
    raf = 0;
    var vh = window.innerHeight;
    var r = sec.getBoundingClientRect();
    var span = r.height - vh * 0.74;
    var p = span > 0 ? (vh * 0.26 - r.top) / span : 1;
    el.style.setProperty("--scrub-p", Math.max(0, Math.min(1, p)).toFixed(4));
  };
  var onScroll = function () { if (!raf) raf = requestAnimationFrame(update); };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
})();

/* ============ 第二代交互 IV：全渠道分段控制器 ============ */
(function () {
  "use strict";
  var wrap = document.getElementById("omni");
  if (!wrap) return;
  var tabs = [].slice.call(wrap.querySelectorAll(".omni-tab"));
  var panels = [].slice.call(wrap.querySelectorAll(".omni-panel"));
  var pill = document.getElementById("omniPill");
  if (!tabs.length || panels.length !== tabs.length) return;

  panels.forEach(function (p) { p.removeAttribute("hidden"); });

  var cur = 0;
  var place = function () {
    var t = tabs[cur];
    if (!t || !pill) return;
    pill.style.setProperty("--pill-x", t.offsetLeft + "px");
    pill.style.setProperty("--pill-w", t.offsetWidth + "px");
  };
  var set = function (i, focus) {
    cur = (i + tabs.length) % tabs.length;
    tabs.forEach(function (t, k) {
      var on = k === cur;
      t.classList.toggle("is-on", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach(function (p, k) { p.classList.toggle("is-on", k === cur); });
    place();
    if (focus) tabs[cur].focus();
  };

  tabs.forEach(function (t, k) {
    t.addEventListener("click", function () { set(k); });
    t.addEventListener("keydown", function (e) {
      var key = e.key;
      if (key === "ArrowRight" || key === "ArrowDown") { e.preventDefault(); set(cur + 1, true); }
      else if (key === "ArrowLeft" || key === "ArrowUp") { e.preventDefault(); set(cur - 1, true); }
      else if (key === "Home") { e.preventDefault(); set(0, true); }
      else if (key === "End") { e.preventDefault(); set(tabs.length - 1, true); }
    });
  });
  window.addEventListener("resize", place);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  set(0);
})();

/* ============ 第二代交互 V：立项五问粘性堆叠 ============ */
(function () {
  "use strict";
  var list = document.getElementById("judgeList");
  if (!list) return;
  var cards = [].slice.call(list.querySelectorAll(".judge-card"));
  if (!cards.length) return;

  var raf = 0;
  var update = function () {
    raf = 0;
    var vh = window.innerHeight, on = 0;
    var rects = cards.map(function (c) { return c.getBoundingClientRect(); });
    cards.forEach(function (c, i) {
      var r = rects[i], t = 0;
      if (rects[i + 1]) {
        t = (r.bottom - rects[i + 1].top) / (r.height || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
      }
      c.style.setProperty("--jd-s", (1 - 0.06 * t).toFixed(4));
      c.style.setProperty("--jd-o", (1 - 0.5 * t).toFixed(4));
      if (r.top <= vh * 0.45) on = i;
    });
    cards.forEach(function (c, i) { c.classList.toggle("is-on", i === on); });
  };
  var onScroll = function () { if (!raf) raf = requestAnimationFrame(update); };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
})();

/* ============ 第二代交互 VI：指针距离驱动可变字重 ============ */
(function () {
  "use strict";
  var el = document.querySelector("[data-vwave]");
  if (!el) return;
  var mq = window.matchMedia ? window.matchMedia.bind(window) : null;
  if (mq && mq("(prefers-reduced-motion: reduce)").matches) return;
  if (mq && !mq("(pointer: fine)").matches) return;

  var text = (el.textContent || "").trim();
  el.textContent = "";
  var spans = [];
  for (var i = 0; i < text.length; i++) {
    var s = document.createElement("span");
    s.className = "vw-ch";
    s.textContent = text[i];
    el.appendChild(s);
    spans.push(s);
  }

  var R = 260, raf = 0, px = 0, py = 0;
  var apply = function () {
    raf = 0;
    for (var k = 0; k < spans.length; k++) {
      var r = spans[k].getBoundingClientRect();
      var dx = px - (r.left + r.width / 2);
      var dy = py - (r.top + r.height / 2);
      var f = 1 - Math.min(1, Math.sqrt(dx * dx + dy * dy) / R);
      spans[k].style.setProperty("--w", Math.round(500 + 400 * f));
      spans[k].style.setProperty("--ty", (-3 * f).toFixed(2) + "px");
    }
  };
  var move = function (e) {
    px = e.clientX; py = e.clientY;
    if (!raf) raf = requestAnimationFrame(apply);
  };
  var leave = function () {
    for (var k = 0; k < spans.length; k++) {
      spans[k].style.setProperty("--w", 500);
      spans[k].style.setProperty("--ty", "0px");
    }
  };
  var sec = el.closest(".avi-end") || el;
  sec.addEventListener("pointermove", move);
  sec.addEventListener("pointerleave", leave);
})();
