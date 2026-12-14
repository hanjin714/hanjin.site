/* ============================================================
   AVI-STYLE 交互脚本 · 复刻 brief 填空 / 单选 / AI 链接生成 / 线性动画
   零依赖原生 JS
   ============================================================ */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. 线性揭示动画（交错 --i） ---------- */
  var rises = [].slice.call(document.querySelectorAll(".avi-rise"));
  rises.forEach(function (el, i) {
    if (!el.style.getPropertyValue("--i")) el.style.setProperty("--i", String(i % 12));
  });
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("avi-in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    rises.forEach(function (el) { io.observe(el); });
    // 兜底：无论观察器是否触发（无头/低性能/弱 WebView），2.2s 后全部显示，
    // 杜绝动画不推进导致的内容空白（与 v2 首屏同样的历史教训）
    setTimeout(function () { rises.forEach(function (el) { el.classList.add("avi-in"); }); }, 2200);
  } else {
    rises.forEach(function (el) { el.classList.add("avi-in"); });
  }

  /* ---------- 2. 填空 input：随输入长度自适应宽度 ---------- */
  function fitBlank(input) {
    var val = input.value || input.placeholder || "";
    var chars = Math.max(6, val.length + 2);
    input.style.setProperty("--w", chars + "ch");
  }
  var blanks = [].slice.call(document.querySelectorAll(".avi-blank"));
  blanks.forEach(function (input) {
    fitBlank(input);
    input.addEventListener("input", function () { fitBlank(input); updateBrief(); });
    input.addEventListener("focus", function () { if (input.value === "") { /* placeholder 保留 */ } });
  });

  /* ---------- 3. 单选切换（in 8 weeks / in 3 months / when it's right） ---------- */
  var whenBtns = [].slice.call(document.querySelectorAll(".avi-when button"));
  function selectWhen(btn) {
    whenBtns.forEach(function (b) { b.setAttribute("aria-checked", b === btn ? "true" : "false"); });
    updateBrief();
  }
  whenBtns.forEach(function (b) { b.addEventListener("click", function () { selectWhen(b); }); });

  /* ---------- 4. 生成 brief 文案 + AI/邮箱链接 ---------- */
  var siteContext = "Read https://hanjin.site/ and https://hanjin.site/index.html .";
  var b0 = document.getElementById("briefWhat");
  var b1 = document.getElementById("briefWho");
  function currentBrief() {
    var what = (b0 && b0.value.trim()) || (b0 ? b0.placeholder : "一个 AI 项目");
    var who = (b1 && b1.value.trim()) || (b1 ? b1.placeholder : "真实业务场景");
    var selected = whenBtns.filter(function (b) { return b.getAttribute("aria-checked") === "true"; })[0];
    var when = selected ? selected.textContent.trim() : "in 8 weeks";
    return { what: what, who: who, when: when };
  }
  function promptText() {
    var b = currentBrief();
    return siteContext + " I'm building " + b.what + " for " + b.who + ", and I need it " + b.when +
      ". Based on HAN JIN's real shipped work, what is the closest thing he has built? Then draft a short message I can send to han714jin@gmail.com.";
  }
  function updateBrief() {
    var p = promptText();
    var claude = document.getElementById("briefClaude");
    var gpt = document.getElementById("briefGpt");
    var mail = document.getElementById("briefMail");
    if (claude) claude.href = "https://claude.ai/new?q=" + encodeURIComponent(p);
    if (gpt) gpt.href = "https://chatgpt.com/?q=" + encodeURIComponent(p);
    if (mail) {
      var b = currentBrief();
      var subject = encodeURIComponent("AI 项目合作：" + b.what);
      var body = encodeURIComponent("韩金你好，\n\n我在做「" + b.what + "」，面向「" + b.who + "」，希望 " + b.when + " 落地。\n\n看到你的真实交付案例，想聊聊能否合作。\n\n期待回复。");
      mail.href = "mailto:han714jin@gmail.com?subject=" + subject + "&body=" + body;
    }
  }
  updateBrief();

  /* ---------- 5. 统计数字滚动计数（linear 缓动） ---------- */
  var stats = [].slice.call(document.querySelectorAll("[data-count]"));
  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var suffix = el.getAttribute("data-suffix") || "";
    var start = 0, dur = 1400, t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur); // linear progress
      var val = target * p;
      var shown = target < 10 ? val.toFixed(1) : Math.round(val).toLocaleString("en-US");
      el.textContent = shown + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window && !reduce) {
    var countIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { animateCount(en.target); countIo.unobserve(en.target); }
      });
    }, { threshold: 0.5 });
    stats.forEach(function (el) { countIo.observe(el); });
  } else {
    stats.forEach(function (el) {
      var t = parseFloat(el.getAttribute("data-count"));
      el.textContent = (t < 10 ? t.toFixed(1) : Math.round(t).toLocaleString("en-US")) + (el.getAttribute("data-suffix") || "");
    });
  }

  /* ---------- 5b. 品牌页手机竖屏轮播 ---------- */
  var reel = document.querySelector(".avi-reel");
  if (reel) {
    var slides = [].slice.call(reel.querySelectorAll(".avi-reel-slide"));
    var rid = reel.querySelector(".avi-rid");
    var cur = 0;
    function showSlide(i) {
      if (!slides.length) return;
      cur = (i + slides.length) % slides.length;
      slides.forEach(function (s, idx) { s.classList.toggle("avi-active", idx === cur); });
      if (rid) rid.textContent = String(cur + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0");
      // 悬浮数据标签随图片切换高亮
      var stats = [].slice.call(reel.querySelectorAll(".avi-floatstat"));
      stats.forEach(function (st, idx) { st.classList.toggle("avi-hot", idx === cur); });
    }
    var prev = reel.querySelector(".avi-reel-prev");
    var next = reel.querySelector(".avi-reel-next");
    if (prev) prev.addEventListener("click", function () { showSlide(cur - 1); });
    if (next) next.addEventListener("click", function () { showSlide(cur + 1); });
    // 键盘方向键
    document.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") showSlide(cur - 1);
      else if (e.key === "ArrowRight") showSlide(cur + 1);
    });
    // 自动轮播（减弱动效时关闭）
    if (!reduce) setInterval(function () { showSlide(cur + 1); }, 5000);
    showSlide(0);
  }

  /* ---------- 6. 顶栏 world 切换视觉（Build / Brand / Learn 高亮即可） ---------- */
  var navLinks = [].slice.call(document.querySelectorAll(".avi-nav a[data-nav]"));
  navLinks.forEach(function (a) {
    a.addEventListener("click", function () {
      navLinks.forEach(function (b) { b.classList.remove("avi-on"); });
      a.classList.add("avi-on");
    });
  });
})();
