/* ============ HAN JIN — FDE 个人站 v2 交互（纯代码，零依赖） ============ */
(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover:hover) and (pointer:fine)").matches;

  /* ---------- 非首屏字体懒加载：window load 后用 Font Loading API 拉取 4 款装饰字体，削减首屏传输 ---------- */
  if ("FontFace" in window && document.fonts) {
    var lazyFontFaces = [
      // Orbitron 仅用于首屏屏外的 trustbar 大数字 / proj-idx / edge-num，回退 JetBrains Mono，延后无 FOUT 风险
      { family: "Orbitron", url: "./assets/fonts/Orbitron-VF.woff2", weight: "400 900" },
      { family: "Ma Shan Zheng", url: "./assets/fonts/MaShanZheng-Regular.woff2" },
      { family: "ZCOOL QingKe HuangYou", url: "./assets/fonts/ZCOOLQingKeHuangYou-Regular.woff2" },
      { family: "ZCOOL KuaiLe", url: "./assets/fonts/ZCOOLKuaiLe-Regular.woff2" }
    ];
    var loadLazyFonts = function () {
      lazyFontFaces.forEach(function (item) {
        var face = new FontFace(item.family, 'url("' + item.url + '")', { display: "swap", weight: item.weight || "normal" });
        face.load().then(function (loaded) { document.fonts.add(loaded); }).catch(function () {});
      });
    };
    var lazyDone = false;
    function runLazyFontsOnce() {
      if (lazyDone) return;
      lazyDone = true;
      loadLazyFonts();
    }
    // 确定性延迟到首屏渲染稳定后（1200ms），让 3 款装饰字体不与 LCP 关键资源抢带宽；
    // 切到后台标签时定时器会被节流，回到前台仍会执行，字体最终一定加载
    function scheduleLazyFonts() {
      setTimeout(runLazyFontsOnce, 1200);
    }
    if (document.readyState === "complete") { scheduleLazyFonts(); }
    else { window.addEventListener("load", scheduleLazyFonts); }
  }

  /* ---------- 0. 悬浮外链按钮：点击/悬停展开 ---------- */
  var fab = document.getElementById("fab");
  var fabBtn = document.getElementById("fabBtn");
  if (fab && fabBtn) {
    var fabLinks = document.getElementById("fabLinks");
    var fabLinkItems = fabLinks ? [].slice.call(fabLinks.querySelectorAll("a[href]")) : [];
    var setFabOpen = function (open) {
      fab.classList.toggle("open", open);
      fabBtn.setAttribute("aria-expanded", open ? "true" : "false");
      fabBtn.setAttribute("aria-label", open ? "收起 LINKS 外部链接" : "展开 LINKS 外部链接");
    };
    var closeFab = function (returnFocus) {
      var hadFocusInside = fab.contains(document.activeElement) && document.activeElement !== fabBtn;
      setFabOpen(false);
      if (returnFocus && hadFocusInside) fabBtn.focus({ preventScroll: true });
    };
    var focusFabLink = function (index) {
      if (!fabLinkItems.length) return;
      var normalized = (index + fabLinkItems.length) % fabLinkItems.length;
      fabLinkItems[normalized].focus({ preventScroll: true });
    };
    fabBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = !fab.classList.contains("open");
      setFabOpen(open);
      // 键盘触发（click.detail === 0）时把焦点送入链接组，避免 Tab 越过链接直接进入正文
      if (open && e.detail === 0) {
        void fab.offsetWidth;
        focusFabLink(0);
      }
    });
    fabBtn.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        var open = !fab.classList.contains("open");
        setFabOpen(open);
        if (open) {
          void fab.offsetWidth;
          focusFabLink(0);
        }
        return;
      }
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      setFabOpen(true);
      void fab.offsetWidth;
      focusFabLink(e.key === "ArrowDown" ? 0 : fabLinkItems.length - 1);
    });
    if (fabLinks) {
      fabLinks.addEventListener("keydown", function (e) {
        var at = fabLinkItems.indexOf(document.activeElement);
        if (e.key === "ArrowDown") { e.preventDefault(); focusFabLink(at + 1); }
        else if (e.key === "ArrowUp") { e.preventDefault(); focusFabLink(at - 1); }
        else if (e.key === "Home") { e.preventDefault(); focusFabLink(0); }
        else if (e.key === "End") { e.preventDefault(); focusFabLink(fabLinkItems.length - 1); }
      });
    }
    // 桌面端悬停也展开
    if (finePointer) {
      fab.addEventListener("mouseenter", function () { setFabOpen(true); });
      fab.addEventListener("mouseleave", function () { closeFab(false); });
    }
    document.addEventListener("click", function (e) {
      if (!fab.contains(e.target)) closeFab(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && fab.classList.contains("open")) closeFab(true);
    });
  }

  /* ---------- 1. 自定义鼠标：双层 lerp 跟随 ---------- */
  var cursor = document.getElementById("cursor");
  if (cursor && finePointer && !reduceMotion) {
    var dot = cursor.querySelector("i");
    var ring = cursor.querySelector("b");
    /* 初始放在视口外并保持透明；首次移动时直接落到指针位置，不做从中心飞入的动画 */
    var mx = -100, my = -100;
    var rx = mx, ry = my, dx = mx, dy = my;
    var magneticEl = null, magX = 0, magY = 0;
    var cursorReady = false;

    window.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      if (!cursorReady) {
        cursorReady = true;
        dx = mx; dy = my; rx = mx; ry = my;
        cursor.style.opacity = "1";
      }
    }, { passive: true });

    document.querySelectorAll("a,button,[data-cursor]").forEach(function (el) {
      el.addEventListener("mouseenter", function () {
        cursor.classList.add("is-hover");
        if (el.getAttribute("data-cursor") === "magnet") { magneticEl = el; cursor.classList.add("is-magnet"); }
      });
      el.addEventListener("mouseleave", function () {
        cursor.classList.remove("is-hover", "is-magnet");
        magneticEl = null; magX = 0; magY = 0;
        if (el.style) el.style.transform = "";
      });
    });

    (function loop() {
      dx += (mx - dx) * 0.45; dy += (my - dy) * 0.45;
      rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
      if (magneticEl) {
        var r = magneticEl.getBoundingClientRect();
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        magX += ((mx - cx) * 0.28 - magX) * 0.2;
        magY += ((my - cy) * 0.28 - magY) * 0.2;
        magneticEl.style.transform = "translate(" + magX + "px," + magY + "px)";
      }
      dot.style.transform = "translate(" + dx + "px," + dy + "px) translate(-50%,-50%)";
      ring.style.transform = "translate(" + rx + "px," + ry + "px) translate(-50%,-50%)";
      requestAnimationFrame(loop);
    })();
    document.addEventListener("mouseleave", function () { cursor.style.opacity = "0"; });
    document.addEventListener("mouseenter", function () { if (cursorReady) cursor.style.opacity = "1"; });
  } else if (cursor) {
    cursor.style.display = "none";
  }

  /* ---------- 2. 鼠标视差 ---------- */
  var depthEls = [].slice.call(document.querySelectorAll("[data-depth]"));
  if (finePointer && !reduceMotion && depthEls.length) {
    var hero = document.getElementById("hero");
    hero.addEventListener("mousemove", function (e) {
      var nx = (e.clientX / innerWidth - 0.5);
      var ny = (e.clientY / innerHeight - 0.5);
      depthEls.forEach(function (el) {
        var d = parseFloat(el.getAttribute("data-depth")) || 0;
        el.style.transform = "translate3d(" + (nx * d) + "px," + (ny * d) + "px,0)";
      });
    }, { passive: true });
    hero.addEventListener("mouseleave", function () {
      depthEls.forEach(function (el) { el.style.transform = ""; });
    });
  }

  /* ---------- 3. 滚动驱动：希区柯克机位 ---------- */
  var shots = [].slice.call(document.querySelectorAll(".shot[data-camera]"));
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  function applyCamera(shot, progress) {
    var type = shot.getAttribute("data-camera");
    var frame = shot.querySelector(".frame");
    var big = shot.querySelector(".big");
    var t = clamp(1 - Math.abs(progress), 0, 1);
    if (!frame) return;
    if (type === "dolly") {
      frame.style.transform = "scale(" + (1 + progress * 0.22).toFixed(3) + ")";
      if (big) big.style.transform = "scale(" + (1 - progress * 0.18).toFixed(3) + ")";
    } else if (type === "low") {
      frame.style.transform = "rotateX(" + (28 - t * 34).toFixed(2) + "deg)";
    } else if (type === "dutch") {
      frame.style.transform = "rotate(" + (progress * 10).toFixed(2) + "deg)";
    } else if (type === "high") {
      frame.style.transform = "rotateX(" + (-30 + t * 26).toFixed(2) + "deg)";
    } else if (type === "frame") {
      var door = frame.querySelector(".door");
      if (door) door.style.transform = "translate(-50%,-50%) scale(" + (0.72 + t * 0.42).toFixed(3) + ")";
      frame.style.transform = "scale(" + (0.96 + t * 0.06).toFixed(3) + ")";
    }
  }

  var ticking = false;
  var progress = document.getElementById("scrollProgress");
  var topbar = document.querySelector(".topbar");
  function onScroll() {
    if (progress) {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      progress.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
    }
    // 离开首屏后顶栏转实底，避免 difference 混合与黑色大标题叠字；首屏保留混合模式设计
    if (topbar) topbar.classList.toggle("scrolled", window.scrollY > 80);
    if (reduceMotion) return;
    if (!ticking) {
      requestAnimationFrame(function () {
        var vh = innerHeight;
        shots.forEach(function (shot) {
          var r = shot.getBoundingClientRect();
          var center = r.top + r.height / 2;
          var progress = clamp((center - vh / 2) / (vh * 0.9), -1, 1);
          applyCamera(shot, progress);
        });
        ticking = false;
      });
      ticking = true;
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- 4. 入场揭示 ---------- */
  var revealTargets = document.querySelectorAll(".sec-head,.shot,.service-grid article,.proj-card,.work-card,.store-jumps,.public-jump,.edge-grid article,.edge-portrait,.method,.tl-list li,.trustbar div,.tag-cloud span,.mail,.contact-actions,.role-line,.rate,.hero-portrait,.contact-qr,.onsite-card,.store-card,.store-card-tall,.store-facts div");
  revealTargets.forEach(function (el) { el.classList.add("reveal"); });
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    revealTargets.forEach(function (el) { io.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- 4b. 项目场景筛选与批量展开 ---------- */
  var projGrid = document.getElementById("projGrid");
  if (projGrid) {
    var projCards = [].slice.call(projGrid.querySelectorAll(".proj-card"));
    var filterBtns = [].slice.call(document.querySelectorAll(".filter-btn[data-filter]"));
    var filterStatus = document.getElementById("filterStatus");
    var caseAllBtn = document.getElementById("caseAllBtn");
    var filterNames = {};
    var allCaseDetails = projCards.map(function (card) {
      return card.querySelector(".proj-case");
    }).filter(Boolean);
    var activeFilter = "all";
    var restoringProjectState = false;

    var cardCats = function (card) { return (card.getAttribute("data-cats") || "").split(/\s+/); };
    var visibleProjCards = function () {
      return projCards.filter(function (card) { return !card.hidden; });
    };
    var visibleCaseDetails = function () {
      return visibleProjCards().map(function (card) { return card.querySelector(".proj-case"); }).filter(Boolean);
    };
    var updateCaseAllBtn = function () {
      if (!caseAllBtn) return;
      var details = visibleCaseDetails();
      var openCount = details.filter(function (d) { return d.open; }).length;
      var allOpen = details.length > 0 && openCount === details.length;
      var label = allOpen ? "收起当前案例" : (openCount > 0 ? "展开剩余案例" : "展开当前案例");
      caseAllBtn.firstChild.nodeValue = label;
      caseAllBtn.setAttribute("aria-expanded", allOpen ? "true" : "false");
      caseAllBtn.setAttribute("aria-controls", details.map(function (d) { return d.id; }).filter(Boolean).join(" "));
      caseAllBtn.setAttribute("aria-label", label + "（" + details.length + " 个）");
      var context = new URLSearchParams();
      if (activeFilter !== "all") context.set("scene", activeFilter);
      var openIds = allCaseDetails.filter(function (detail) { return detail.open; })
        .map(function (detail) { return detail.id; });
      if (openIds.length) context.set("cases", openIds.join(","));
      var query = context.toString();
      document.querySelectorAll(".proj-case-link").forEach(function (link) {
        var href = link.getAttribute("href").split("?")[0];
        link.setAttribute("href", href + (query ? "?" + query : ""));
      });
    };
    var applyFilter = function (filter, announce) {
      var shown = 0;
      projCards.forEach(function (card) {
        var show = filter === "all" || cardCats(card).indexOf(filter) !== -1;
        var changed = card.hidden === show;
        card.hidden = !show;
        if (show) {
          shown++;
          if (changed && !reduceMotion) {
            card.classList.remove("filter-flash");
            void card.offsetWidth;
            card.classList.add("filter-flash");
          }
          // 筛选后正好进入视口的卡不必等待下一次 IntersectionObserver 回调
          var rect = card.getBoundingClientRect();
          if (rect.top < window.innerHeight * 0.94 && rect.bottom > 0) {
            card.classList.add("in");
            if (io) io.unobserve(card);
          }
        }
      });
      filterBtns.forEach(function (btn) {
        var on = btn.getAttribute("data-filter") === filter;
        btn.classList.toggle("is-active", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      });
      if (filterStatus && announce !== false) {
        var name = filter === "all" ? "全部项目" : (filterNames[filter] || "相关项目");
        filterStatus.textContent = name + " · 显示 " + shown + " / " + projCards.length + " 个项目";
      }
      activeFilter = filter;
      updateCaseAllBtn();
      window.requestAnimationFrame(onScroll);
    };

    var validFilter = function (filter) {
      return filter === "all" || filterBtns.some(function (btn) {
        return btn.getAttribute("data-filter") === filter;
      });
    };
    var readProjectURL = function () {
      var params = new URLSearchParams(window.location.search);
      var filter = params.get("scene") || "all";
      var requestedCases = (params.get("cases") || "").split(",").filter(Boolean);
      var openIds = requestedCases.filter(function (id) {
        return allCaseDetails.some(function (detail) { return detail.id === id; });
      });
      return { filter: validFilter(filter) ? filter : "all", openIds: openIds };
    };
    var writeProjectURL = function (mode) {
      if (restoringProjectState) return;
      var params = new URLSearchParams(window.location.search);
      if (activeFilter === "all") params.delete("scene");
      else params.set("scene", activeFilter);
      var openIds = allCaseDetails.filter(function (detail) { return detail.open; })
        .map(function (detail) { return detail.id; });
      if (openIds.length) params.set("cases", openIds.join(","));
      else params.delete("cases");
      var query = params.toString();
      var nextURL = window.location.pathname + (query ? "?" + query : "") + window.location.hash;
      var currentURL = window.location.pathname + window.location.search + window.location.hash;
      if (nextURL === currentURL) return;
      try {
        var historyMethod = mode === "push" ? window.history.pushState : window.history.replaceState;
        historyMethod.call(window.history, { projectScene: activeFilter }, "", nextURL);
      } catch (err) {
        // file:// 或受限 WebView 可能禁止 History API；筛选与阅读功能不依赖 URL 写入。
      }
    };
    var restoreProjectURL = function (announce) {
      var state = readProjectURL();
      restoringProjectState = true;
      applyFilter(state.filter, !!announce);
      allCaseDetails.forEach(function (detail) {
        detail.open = state.openIds.indexOf(detail.id) !== -1;
      });
      if (filterStatus && !announce) {
        if (state.filter === "all") {
          filterStatus.textContent = "正在展示全部 " + projCards.length + " 个项目";
        } else {
          var initialName = filterNames[state.filter] || "相关项目";
          filterStatus.textContent = initialName + " · 显示 " + visibleProjCards().length + " / " + projCards.length + " 个项目";
        }
      }
      updateCaseAllBtn();
      restoringProjectState = false;
      writeProjectURL("replace");
      return state;
    };

    filterBtns.forEach(function (btn) {
      var filter = btn.getAttribute("data-filter");
      filterNames[filter] = btn.childNodes[0].textContent.trim();
      var count = filter === "all" ? projCards.length : projCards.filter(function (card) {
        return cardCats(card).indexOf(filter) !== -1;
      }).length;
      var countEl = btn.querySelector("span");
      if (countEl) countEl.textContent = String(count);
      btn.addEventListener("click", function () {
        if (filter === activeFilter) return;
        if (location.hash.indexOf("#proj-") === 0) {
          try { history.replaceState(history.state, "", location.pathname + location.search); } catch (err) { /* 受限上下文忽略 */ }
        }
        applyFilter(filter);
        writeProjectURL("push");
      });
    });

    if (caseAllBtn) {
      caseAllBtn.addEventListener("click", function () {
        var details = visibleCaseDetails();
        var shouldOpen = details.some(function (d) { return !d.open; });
        details.forEach(function (d) { d.open = shouldOpen; });
        updateCaseAllBtn();
        writeProjectURL("replace");
      });
    }
    projCards.forEach(function (card) {
      var detail = card.querySelector(".proj-case");
      if (detail) detail.addEventListener("toggle", function () {
        updateCaseAllBtn();
        writeProjectURL("replace");
      });
    });

    // 从门店现场等内部链接进入时，若目标被当前分类隐藏，先恢复全部项目
    var revealHashProject = function (hash, updateURL) {
      if (!hash || hash.indexOf("#proj-") !== 0) return;
      var target = document.getElementById(hash.slice(1));
      if (target && target.classList.contains("proj-card") && target.hidden) {
        applyFilter("all");
        if (updateURL) writeProjectURL("replace");
      }
    };
    document.addEventListener("click", function (e) {
      var link = e.target.closest ? e.target.closest('a[href^="#proj-"]') : null;
      if (link) revealHashProject(link.getAttribute("href"));
    });
    window.addEventListener("hashchange", function () { revealHashProject(location.hash, true); });
    window.addEventListener("popstate", function () {
      restoreProjectURL(true);
      revealHashProject(location.hash, true);
    });
    restoreProjectURL(false);
    revealHashProject(location.hash, true);
  }

  /* ---------- 5. 导航当前区块高亮 ----------
     旧实现用 IntersectionObserver threshold:.4，但本站区块普遍高于 2.5 倍视口，
     最大可见比 < .4 → scenes/onsite/store/projects 等高区块永不触发、高亮实际失效。
     改为「参考线」滚动判定：取最靠近视口中线的区块，任意高度区块都能正确高亮；
     未进入任一区块（首屏 hero）时不标亮；rAF 节流、静止不循环，仅滚动时计算。 */
  var navLinks = [].slice.call(document.querySelectorAll('.topbar nav a[href^="#"]'));
  var sections = navLinks.map(function (a) { return document.querySelector(a.getAttribute("href")); }).filter(Boolean);
  if (sections.length) {
    var setActiveNav = function (id) {
      navLinks.forEach(function (a) {
        var on = id != null && a.getAttribute("href") === "#" + id;
        a.classList.toggle("is-active", on);
        if (on) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
      });
    };
    var spyRaf = 0;
    var updateSpy = function () {
      spyRaf = 0;
      var line = window.scrollY + Math.min(window.innerHeight * 0.5, 420);
      var current = null;
      for (var i = 0; i < sections.length; i++) {
        if (sections[i].getBoundingClientRect().top + window.scrollY - 8 <= line) current = sections[i];
      }
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = sections[sections.length - 1];
      setActiveNav(current ? current.id : null);
    };
    window.addEventListener("scroll", function () { if (!spyRaf) spyRaf = requestAnimationFrame(updateSpy); }, { passive: true });
    window.addEventListener("resize", updateSpy);
    updateSpy();
  }

  /* ---------- 6. 联系区：复制邮箱（含非安全上下文 / 旧浏览器降级） ---------- */
  var copyBtn = document.getElementById("copyEmail");
  var copyLabel = copyBtn ? copyBtn.querySelector(".copy-label") : null;
  var contactFeedback = document.getElementById("contactFeedback");
  var copyResetTimer = 0;
  var emailAddress = "han714jin@gmail.com";

  function setCopyFeedback(message, isError) {
    if (!contactFeedback) return;
    contactFeedback.textContent = message;
    contactFeedback.classList.toggle("is-error", !!isError);
  }
  function fallbackCopyEmail() {
    var field = document.createElement("textarea");
    field.value = emailAddress;
    field.setAttribute("readonly", "");
    field.style.cssText = "position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;font-size:16px";
    document.body.appendChild(field);
    field.focus();
    field.select();
    field.setSelectionRange(0, field.value.length);
    var copied = false;
    try { copied = document.execCommand("copy"); } catch (err) { copied = false; }
    field.remove();
    if (copyBtn) copyBtn.focus({ preventScroll: true });
    return copied;
  }
  function copySucceeded() {
    if (!copyBtn || !copyLabel) return;
    copyBtn.classList.remove("is-error");
    copyBtn.classList.add("is-success");
    copyLabel.textContent = "邮箱已复制";
    setCopyFeedback("邮箱已复制：" + emailAddress, false);
    clearTimeout(copyResetTimer);
    copyResetTimer = setTimeout(function () {
      copyBtn.classList.remove("is-success");
      copyLabel.textContent = "复制邮箱";
    }, 2600);
  }
  function copyFailed() {
    if (!copyBtn || !copyLabel) return;
    copyBtn.classList.remove("is-success");
    copyBtn.classList.add("is-error");
    copyLabel.textContent = "复制失败，请长按邮箱";
    setCopyFeedback("浏览器未允许自动复制。可长按上方邮箱复制，或直接点击“发起项目沟通”。", true);
    clearTimeout(copyResetTimer);
    copyResetTimer = setTimeout(function () {
      copyBtn.classList.remove("is-error");
      copyLabel.textContent = "复制邮箱";
    }, 5200);
  }
  if (copyBtn && copyLabel && contactFeedback) {
    copyBtn.hidden = false;
    copyBtn.setAttribute("aria-label", "复制邮箱 " + emailAddress);
    copyBtn.addEventListener("click", function () {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(emailAddress).then(copySucceeded).catch(function () {
          if (fallbackCopyEmail()) copySucceeded(); else copyFailed();
        });
      } else if (fallbackCopyEmail()) {
        copySucceeded();
      } else {
        copyFailed();
      }
    });
  }

  /* ---------- 7. Liquid Glass 指针折射聚光：镜面高光随指针走（参照 liquidglass 文档 under-pointer swell/refraction） ----------
     仅真指针且非减弱动效启用；事件委托 + rAF 合帧，静止时无循环（Free at rest）。
     只写 --spot-x/--spot-y 自定义属性，绝不写 transform，故与 magnet 磁吸、reveal 入场、视差互不覆盖。 */
  var spotSelector = ".hero-btn,.case-all-btn,.proj-case summary,.proj-card,.service-grid article,.edge-grid article,.edge-portrait,.store-card,.onsite-card,.filter-btn,.proj-case-link,.contact-action,.fab-btn,.fab-links a,.mail,.backtop a";
  var spotEls = [].slice.call(document.querySelectorAll(spotSelector));
  if (spotEls.length && finePointer && !reduceMotion) {
    spotEls.forEach(function (el) { el.classList.add("glass-spot"); });
    var spotRaf = 0, spotEl = null, spotPX = 0, spotPY = 0;
    function applySpot() {
      spotRaf = 0;
      if (!spotEl) return;
      var r = spotEl.getBoundingClientRect();
      spotEl.style.setProperty("--spot-x", (spotPX - r.left).toFixed(1) + "px");
      spotEl.style.setProperty("--spot-y", (spotPY - r.top).toFixed(1) + "px");
    }
    window.addEventListener("pointermove", function (e) {
      var el = e.target && e.target.closest ? e.target.closest(spotSelector) : null;
      if (!el) { spotEl = null; return; }
      spotEl = el; spotPX = e.clientX; spotPY = e.clientY;
      if (!spotRaf) spotRaf = requestAnimationFrame(applySpot);
    }, { passive: true });
  }

  /* ---------- 7. 真实照片 Lightbox：现场 / 门店 / 项目照片点开看大图 ----------
     纯 JS 构建，无 JS 时页面仍是原始图片流；玻璃拟态（backdrop blur + 半透明描边），
     支持 Esc / 左右方向键 / 焦点圈定 / 关闭后焦点还原 / 背景滚动锁定。 */
  var zoomFigs = [].slice.call(document.querySelectorAll(".onsite-card,.store-card,.proj-photo,.polaroid"));
  var lbItems = [];
  zoomFigs.forEach(function (fig) {
    var img = fig.querySelector("img");
    if (!img) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "zoom-btn";
    btn.setAttribute("aria-label", "查看大图：" + (img.alt || "现场照片"));
    img.parentNode.insertBefore(btn, img);
    btn.appendChild(img);
    var zoomHint = document.createElement("span");
    zoomHint.className = "zoom-hint";
    zoomHint.setAttribute("aria-hidden", "true");
    zoomHint.textContent = "↗";
    btn.appendChild(zoomHint);
    var cap = fig.querySelector("figcaption");
    var card = fig.closest(".proj-card");
    var capParts = [];
    if (cap) {
      // 编号与说明是两个 span：逐项取出再用分隔符连接，避免「Live 01火山引擎」粘连
      [].forEach.call(cap.children, function (node) {
        var text = node.textContent.replace(/\s+/g, " ").trim();
        if (text) capParts.push(text);
      });
      if (!capParts.length) {
        var onlyText = cap.textContent.replace(/\s+/g, " ").trim();
        if (onlyText) capParts.push(onlyText);
      }
    }
    var capText = capParts.join(" · ") ||
      (card && card.querySelector("h3") ? card.querySelector("h3").textContent.trim() : (img.alt || ""));
    lbItems.push({ src: img.getAttribute("src"), alt: img.alt || "", cap: capText, btn: btn });
  });
  if (lbItems.length) {
    var lb = document.createElement("div");
    lb.className = "lb";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "照片大图查看");
    lb.innerHTML =
      '<div class="lb-stage">' +
        '<img class="lb-img" alt="">' +
        '<p class="lb-cap"><span class="lb-cap-txt"></span><span class="lb-count"></span></p>' +
      '</div>' +
      '<button type="button" class="lb-btn lb-close" aria-label="关闭大图">×</button>' +
      '<button type="button" class="lb-btn lb-prev" aria-label="上一张">‹</button>' +
      '<button type="button" class="lb-btn lb-next" aria-label="下一张">›</button>';
    document.body.appendChild(lb);
    var lbStage = lb.querySelector(".lb-stage"),
        lbImg = lb.querySelector(".lb-img"),
        lbCap = lb.querySelector(".lb-cap-txt"),
        lbCount = lb.querySelector(".lb-count"),
        lbClose = lb.querySelector(".lb-close"),
        lbPrev = lb.querySelector(".lb-prev"),
        lbNext = lb.querySelector(".lb-next");
    var lbIndex = 0, lbOpen = false, lbLastFocus = null, lbScrollY = 0;
    var lbSiblings = [].slice.call(document.body.children).filter(function (el) {
      return el !== lb && !el.hasAttribute("inert");
    });

    function renderLb() {
      var item = lbItems[lbIndex];
      lbImg.src = item.src;
      lbImg.alt = item.alt;
      lbCap.textContent = item.cap;
      lbCount.textContent = (lbIndex + 1) + " / " + lbItems.length;
      // 预加载下一张，连续翻阅时不等待
      if (lbItems.length > 1) {
        var nextImg = new Image();
        nextImg.src = lbItems[(lbIndex + 1) % lbItems.length].src;
      }
    }
    function openLb(i) {
      lbIndex = i;
      lbLastFocus = document.activeElement;
      lbScrollY = window.scrollY;
      renderLb();
      lb.classList.add("open");
      lbOpen = true;
      lbSiblings.forEach(function (el) { el.setAttribute("inert", ""); });
      document.body.style.overflow = "hidden";
      // 强制提交 visibility / layout，再聚焦；否则首次打开时浏览器可能仍认为控件不可聚焦
      void lb.offsetWidth;
      lbClose.focus({ preventScroll: true });
    }
    function closeLb() {
      if (!lbOpen) return;
      lb.classList.remove("open");
      lbOpen = false;
      lbSiblings.forEach(function (el) { el.removeAttribute("inert"); });
      document.body.style.overflow = "";
      window.scrollTo(0, lbScrollY);
      if (lbLastFocus && lbLastFocus.isConnected && lbLastFocus.focus) {
        lbLastFocus.focus({ preventScroll: true });
      }
    }
    function stepLb(d) {
      lbIndex = (lbIndex + d + lbItems.length) % lbItems.length;
      renderLb();
    }
    // 预置首图，避免隐藏对话框里出现无 src 的 img，也提前完成解码
    renderLb();
    // 移动端左右滑动切换；只识别明确的横向手势，不拦截页面纵向滚动
    var lbTouchX = 0, lbTouchY = 0, lbTouchActive = false;
    lbStage.addEventListener("touchstart", function (e) {
      if (!e.touches.length) return;
      lbTouchX = e.touches[0].clientX;
      lbTouchY = e.touches[0].clientY;
      lbTouchActive = true;
    }, { passive: true });
    lbStage.addEventListener("touchend", function (e) {
      if (!lbTouchActive || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - lbTouchX;
      var dy = e.changedTouches[0].clientY - lbTouchY;
      lbTouchActive = false;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.35) stepLb(dx < 0 ? 1 : -1);
    }, { passive: true });
    lbClose.addEventListener("click", closeLb);
    lbPrev.addEventListener("click", function () { stepLb(-1); });
    lbNext.addEventListener("click", function () { stepLb(1); });
    lbItems.forEach(function (item, i) {
      item.btn.addEventListener("click", function () { openLb(i); });
    });
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener("keydown", function (e) {
      if (!lbOpen) return;
      if (e.key === "Escape") { e.preventDefault(); closeLb(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); stepLb(-1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); stepLb(1); }
      else if (e.key === "Tab") {
        // 焦点圈定在 关闭 / 上一张 / 下一张 三个控件内
        var focusables = [lbClose, lbPrev, lbNext];
        var at = focusables.indexOf(document.activeElement);
        if (e.shiftKey && (at <= 0)) { e.preventDefault(); focusables[focusables.length - 1].focus(); }
        else if (!e.shiftKey && at === focusables.length - 1) { e.preventDefault(); focusables[0].focus(); }
        else if (at === -1) { e.preventDefault(); focusables[0].focus(); }
      }
    });
  }
})();
