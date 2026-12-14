/* ============================================================
   REEL RING → 3D CAROUSEL HERO · 原生实现
   忠实移植博客核心：reelPose / reelScene / formation+expansion 两个 motion 值
   ============================================================ */
(function () {
  "use strict";

  var REEL_SLOTS = 16;
  var DEAL = 0.3; // 每张卡在 formation 中花多少比例移动，其余是错峰
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // 单页版：开场是同一页的 overlay，skip/escape 只关闭 overlay，不做跨页跳转
  var merged = document.body.classList.contains("merged-page");

  // ---- 数据：图片卡 + 信息卡混合，每张都定位到同页具体案例 / 区块 ----
  // plate = 纯文字信息卡（不是照片，避免整圈都是宠物店现场）；target = 页内锚点。
  var REELS = [
    { img: "store-crowd.webp",         title: "门店现场",     cap: "点击定位 · CASE 01 宠物 SCRM", target: "#case-pet-scrm" },
    { img: "exec-portrait.webp",       title: "出镜主讲",     cap: "点击定位 · LEARN 合作实录", target: "#learn" },
    { plate: { k: "CASE 01", t: "宠物 SCRM\n与复购增长", n: "200+ 会员 · 唤醒约 70% · 月营收约 +30%" }, title: "复购闭环", cap: "点击定位 · CASE 01", target: "#case-pet-scrm" },
    { img: "store-kitten.webp",        title: "门店日常",     cap: "点击定位 · CASE 02 AI 客服", target: "#case-ai-service" },
    { plate: { k: "CASE 02", t: "24 小时 AI 客服\n与 RPA", n: "影刀 RPA · Coze Agent · 日均 300+ 消息" }, title: "AI 客服", cap: "点击定位 · CASE 02", target: "#case-ai-service" },
    { img: "proj-store-interior.webp", title: "连锁内景",     cap: "点击定位 · CASE 03 飞书协同", target: "#case-feishu-erp" },
    { plate: { k: "CASE 03", t: "飞书 ERP / CRM\n与合同协同", n: "客户 · 合同 · 库存 · 活体调度" }, title: "协同中台", cap: "点击定位 · CASE 03", target: "#case-feishu-erp" },
    { img: "store-catwall-2.webp",     title: "门店实拍",     cap: "悖论矩阵 · 企业 AI 官网", external: "https://www.beilunjuzhen.cn" },
    { plate: { k: "CASE 04", t: "AI 招聘\n与 HR 接管", n: "筛选 · 人选分析 · 主动沟通 · 人工判断" }, title: "AI 招聘", cap: "点击定位 · CASE 04", target: "#case-ai-recruiting" },
    { img: "speaking/talk-04.webp",    title: "现场分享",     cap: "点击定位 · LEARN 火山引擎社区", target: "#learn" },
    { plate: { k: "CASE 05", t: "招商线索\n通话转写闭环", n: "录音 · 有效性 · 转写 · 回写 · 异常追踪" }, title: "线索闭环", cap: "点击定位 · CASE 05", target: "#case-lead-routing" },
    { img: "hero-store.webp",          title: "AI 团播",      cap: "点击定位 · CASE 09 宠物 AI 团播", target: "#case-pet-live" },
    { plate: { k: "CASE 06", t: "补货流程\n工程化", n: "Python · RPA · T+2 订货 · 新旧策略对照" }, title: "补货流程", cap: "点击定位 · CASE 06", target: "#case-replenishment" },
    { img: "work-hex.webp",            title: "公开作品",     cap: "点击定位 · CASES 全部案例", target: "#cases" },
    { plate: { k: "CASE 07", t: "来的网 AI\n一键图文", n: "img2 图像生成 · 图文创作 · 30 天用户破万" }, title: "独立产品", cap: "点击定位 · CASE 07", target: "#case-laide-ai" },
    { img: "avatar.jpg",               title: "韩金 HAN JIN", cap: "点击定位 · CONTACT 直接联系", target: "#contact" }
  ];

  var stage = document.querySelector(".reel-stage");
  var ring = document.getElementById("reelRing");
  var loader = document.getElementById("reelLoader");
  var loaderWord = document.getElementById("reelLoaderWord");
  var chrome = document.getElementById("reelChrome");
  var skipBtn = document.getElementById("reelSkip");
  var counterDigits = [].slice.call(document.querySelectorAll(".reel-digit-col"));
  var scrambleEl = document.getElementById("reelScramble");
  var idxEl = document.getElementById("reelIdx");
  if (!stage || !ring) return;

  // ---- 构建 16 张 DOM 卡（图片 + 信息卡，按角度排序发牌） ----
  var cards = [];
  for (var i = 0; i < REEL_SLOTS; i++) {
    var item = REELS[i];
    var a = document.createElement("a");
    a.className = "reel-card" + (item.plate ? " is-plate" : "");
    a.href = item.external || (merged ? (item.target || "#cases") : "./brand.html");
    if (item.external) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
    a.setAttribute("aria-label", "Reel " + (i + 1) + "：" + item.title + (item.target ? "，定位到 " + item.target : ""));

    var img = null;
    if (item.plate) {
      var plate = document.createElement("span");
      plate.className = "reel-plate";
      plate.innerHTML = '<span class="rp-k">' + item.plate.k + '</span>' +
        '<span class="rp-t">' + item.plate.t.replace(/\n/g, "<br>") + '</span>' +
        '<span class="rp-n">' + item.plate.n + '</span>';
      a.appendChild(plate);
    } else {
      img = document.createElement("img");
      img.src = "./assets/" + item.img;
      img.alt = item.title;
      img.decoding = "async";
      a.appendChild(img);
    }
    var cap = document.createElement("span");
    cap.className = "reel-cap";
    cap.innerHTML = "<b>" + item.title + "</b>" + item.cap;
    a.appendChild(cap);
    ring.appendChild(a);
    cards.push({ el: a, img: img, slot: i, angle: reelAngle(i, 0) });
  }

  // ---- 纯函数：把 slot + 环转角 → 归一化角度 ----
  function reelAngle(slot, angle, slots) {
    slots = slots || REEL_SLOTS;
    return ((slot * 360 / slots + angle + 180) % 360 + 360) % 360 - 180;
  }

  // ---- 纯函数：reelPose —— 整个动画的载体 ----
  // angle 为归一化角度，formation 0→1，scene 为 {radius,...}
  function reelPose(angle, formation, scene) {
    var around = ((angle + 180) % 360 + 360) % 360;
    var order = around / 360;
    var t = Math.max(0, Math.min(1, (formation - order * (1 - DEAL)) / DEAL));
    var dealt = 1 - Math.pow(1 - t, 3);           // ease-out cubic
    var placed = -180 + around * dealt;           // 从正面 -180 甩到目标角度
    var r = placed * Math.PI / 180;
    var radius = scene.radius - (1 - dealt) * order * 24; // 未发牌时叠成一摞
    return {
      x: -Math.sin(r) * radius,
      z: -Math.cos(r) * radius,
      yaw: placed,
      appear: Math.min(1, t * 2.5),
      behindCamera: Math.abs(angle) > 78
    };
  }

  // ---- 纯函数：reelScene —— loader(0) ↔ hero(1) 的插值 ----
  var START = { radius: 460, perspective: 1000, tilt: -22, roll: -20, scale: .52 };
  function reelScene(expansion, camera) {
    camera = camera || 450;
    return {
      radius: START.radius + (1000 - START.radius) * expansion,
      perspective: START.perspective + (camera - START.perspective) * expansion,
      tilt: START.tilt * (1 - expansion),
      roll: START.roll * (1 - expansion),
      scale: START.scale + (2.1 - START.scale) * expansion * expansion,
      anchor: -expansion * 0 // tilt 拉平时远端漂移的抵消（本实现观感无需偏移）
    };
  }

  // ---- 两个 motion 值 ----
  var formation = reduce ? 1 : 0;
  var expansion = reduce ? 1 : 0;
  var spinAngle = 0;       // 环自转
  var targetAngle = 0;     // 拖拽目标
  var formed = reduce;
  var revealed = reduce;
  var waiting = !reduce;
  var t0 = null;
  var revealT0 = null;
  var DUR_FORM = 2600, DUR_EXP = 1900, DUR_CHROME = 1050;
  var handoff = 0; // 0→1：开场向正文交接时的镜头拉远 / 加速，非线性缓动

  // ---- 真实进度：数已 load 的封面；信息卡无需加载，直接计入 ----
  var loadedCount = 0;
  cards.forEach(function (c) {
    if (!c.img) { loadedCount++; return; } // plate 信息卡
    if (c.img.complete && c.img.naturalWidth) { loadedCount++; return; }
    c.img.addEventListener("load", function () { loadedCount++; }, { once: true });
    c.img.addEventListener("error", function () { loadedCount++; }, { once: true });
  });

  // 数字滚轮：每位独立滚动
  function setCounter(n) {
    var pct = Math.min(100, Math.round(n));
    var s = String(pct).padStart(3, "0");
    counterDigits.forEach(function (col, i) {
      var d = parseInt(s.charAt(s.length - counterDigits.length + i), 10);
      if (isNaN(d)) d = 0;
      col.style.transform = "translateY(" + (-d * 10) + "%)";
    });
  }
  setCounter(0);

  var GLITCH = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&@";
  function scramble() {
    if (!scrambleEl) return;
    var out = "";
    var target = "LOADING REELS";
    for (var i = 0; i < target.length; i++) {
      out += target.charAt(i) === " " ? " " : (Math.random() < .72 ? GLITCH.charAt((Math.random() * GLITCH.length) | 0) : target.charAt(i));
    }
    scrambleEl.textContent = out;
  }

  // ---- 样式写缓存：只在值变化时写 DOM ----
  var written = new Map();
  function write(key, value, apply) {
    if (written.get(key) === value) return;
    written.set(key, value); apply();
  }

  // ---- 渲染一帧（从 frame 抽出，供 rAF 与快照模式共用） ----
  function render(ts) {
    var elapsed = ts - t0;

    // formation：线性 2.6s（若已 skip/快照则保持 1）
    if (forcedFormation != null) {
      formation = forcedFormation; // 调试快照：固定发牌进度
    } else if (!reduce && formation < 1) {
      formation = Math.min(1, elapsed / DUR_FORM);
      if (formation >= 1 && !formed) formed = true;
    }
    // 真实进度百分比（formation 与资源 ready 取较小，保证不虚高）
    var realPct = loadedCount / REEL_SLOTS * 100;
    var visualPct = Math.min(realPct, formation * 100);
    setCounter(revealed ? 100 : visualPct);
    if (!revealed && Math.random() < .18) scramble();

    // expansion：formation 完成 + 资源 ready 才启动，强缓动
    if (formed && !waiting && !revealed) {
      waiting = true; // 一次性门闩
      revealT0 = ts;
    }
    if (!reduce && revealT0 != null && !revealed) {
      var p = Math.min(1, (ts - revealT0) / DUR_EXP);
      var e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; // cubic-bezier 近似
      expansion = e;
      if (p >= 1) { expansion = 1; revealed = true; }
      // chrome 在 1.05s 就开始，与 expansion 重叠（不排队）
      if (ts - revealT0 >= DUR_CHROME) chrome.classList.add("reel-on");
      loader.classList.add("reel-clear");
      loaderWord.classList.add("reel-fly");
    }

    // 场景参数；交接时镜头非线性拉远、环加速、卡片缩小，形成「滑入正文」的连续运镜
    var sc = reelScene(expansion);
    if (handoff > 0) {
      sc.perspective += handoff * 900;
      sc.radius += handoff * 900;
      sc.scale *= (1 - handoff * 0.55);
      sc.tilt -= handoff * 8;
      sc.roll -= handoff * 10;
    }
    // 展开后把透视原点推向右侧，让卡片环偏右、左侧给标题留白；交接时回到中心
    var basePx = window.innerWidth < 640 ? 50 : 50 + expansion * 16;
    var px = (basePx + (50 - basePx) * handoff).toFixed(1) + "%";
    write("--reel-pox", px, function () { stage.style.setProperty("--reel-pox", px); });
    write("--reel-persp", sc.perspective.toFixed(1) + "px", function () { stage.style.setProperty("--reel-persp", sc.perspective.toFixed(1) + "px"); });
    write("--reel-tilt", sc.tilt.toFixed(2) + "deg", function () { ring.style.setProperty("--reel-tilt", sc.tilt.toFixed(2) + "deg"); });
    write("--reel-roll", sc.roll.toFixed(2) + "deg", function () { ring.style.setProperty("--reel-roll", sc.roll.toFixed(2) + "deg"); });

    // 环自转 + 拖拽弹簧（visible 环转慢一点，展开后跟随 drag）
    // 车轮始终缓慢自转；拖拽 / 滚轮只是在其上叠加偏移，不再因 expansion 完成而停转
    spinAngle += 0.07 + handoff * 0.45;
    var follow = targetAngle; // targetAngle 由拖拽设置
    var drive = spinAngle + follow;
    var absAngle = drive;

    // 每帧写卡 transform（依赖各自 formation + 环角）
    var frontSlot = -1, frontAbs = 999;
    for (var k = 0; k < cards.length; k++) {
      var c = cards[k];
      var a = reelAngle(c.slot, absAngle);
      var pose = reelPose(a, formation, sc);
      var scale = sc.scale;
      var tx = pose.x.toFixed(1), tz = pose.z.toFixed(1), ty = pose.yaw.toFixed(1);
      var key = c.slot + "|" + tx + "|" + tz + "|" + ty + "|" + pose.appear.toFixed(2) + "|" + scale.toFixed(2);
      write(key, key, function () {
        c.el.style.transform = "translate3d(" + tx + "px,0px," + tz + "px) rotateY(" + ty + "deg) scale(" + scale.toFixed(3) + ")";
        c.el.style.opacity = pose.appear.toFixed(3);
      });
      var aa = Math.abs(a);
      c.el.classList.toggle("reel-front", !pose.behindCamera && aa < 78 && aa < frontAbs);
      if (aa < frontAbs) { frontAbs = aa; frontSlot = c.slot; }
    }
    if (idxEl && frontSlot >= 0) idxEl.textContent = String(frontSlot + 1).padStart(2, "0") + " / " + REEL_SLOTS;
  }

  // handoff 单一控制器：任何新动画先作废旧动画（token），杜绝快速往返时
  // reelHandoff(0→1) 与 reelResume(1→0) 两条 setTimeout 链互相打架、把镜头停在中途导致错位。
  var handoffToken = 0;
  function animateHandoff(to, dur) {
    var token = ++handoffToken;
    var from = handoff;
    if (!isFinite(from)) from = 0;
    var start = performance.now(), DUR = reduce ? 0 : dur;
    if (DUR === 0 || Math.abs(to - from) < 0.001) {
      handoff = to;
      return;
    }
    function step(ts) {
      if (token !== handoffToken) return; // 已被更新的一次调用取代
      var p = Math.min(1, (ts - start) / DUR);
      var e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      handoff = from + (to - from) * e;
      if (p < 1) setTimeout(function () { step(performance.now()); }, 16);
      else handoff = to; // 精确落到端点，避免残留误差
    }
    step(start);
  }

  // 供 merged.js 调用：开场 → 正文的非线性交接运镜（easeInOutCubic）
  window.reelHandoff = function () {
    if (!merged || reduce) return;
    animateHandoff(1, 1120);
  };

  // 返场：正文 → 环绕图库。handoff 从当前值反向缓动回 0（车轮拉近复原），
  // 不重播 loader 发牌；并重启循环（进入正文时循环被停掉了）。
  var looping = true;
  window.reelResume = function () {
    if (!merged) return;
    // 返场不能让用户看到「卡片从冻结的中间态炸开再聚拢」：
    // 先把 handoff 直接归零、对齐展开终态，并在 stage 仍隐藏时静默渲染一帧，
    // 让每张卡片的 transform 立刻处于完整弧形；随后 CSS 淡入的就是整齐的环。
    handoffToken++; // 作废任何残留的交接动画
    handoff = 0;
    formation = 1; expansion = 1; formed = true; revealed = true;
    if (t0 === null) t0 = performance.now();
    render(performance.now()); // 静默归位：此刻 stage 仍为 display:none，用户不可见
    // 不在这里启动 loop：调用方会在切到 hero-returning（移除 intro-done）后再调
    // window.reelResumeLoop()，否则 loop 会因 intro-done 立即自杀。
  };
  window.reelResumeLoop = function () {
    if (merged) startLoop(); // 单例启动，杜绝并行
  };

  // 驱动：setTimeout 循环（16ms ≈ 60fps）。用 loopToken 保证全局唯一一条循环链，
  // 快速往返时不会因重复启动而产生并行 loop（并行会让 spinAngle 加倍、画面错位）。
  // 用 performance.now() 取真实时间，虚拟时间/无头环境同样推进，避免 rAF 停滞导致白屏。
  var loopToken = 0;
  function loop(token) {
    if (token !== loopToken) return; // 已被新链取代
    // 进入正文且非返场态时停掉循环；返场（hero-mode / hero-returning）时继续跑
    var returning = document.body.classList.contains("hero-mode") ||
                    document.body.classList.contains("hero-returning");
    if (merged && document.body.classList.contains("intro-done") && !returning) {
      looping = false;
      return;
    }
    if (t0 === null) t0 = performance.now();
    render(performance.now());
    setTimeout(function () { loop(token); }, 16);
  }
  function startLoop() {
    var token = ++loopToken;
    looping = true;
    loop(token);
  }

  // ---- 拖拽 / 滑动 / 滚轮：设置 targetAngle，环角通过弹簧跟随 ----
  var dragging = false, startX = 0, lastTarget = 0;
  function onDown(x) { dragging = true; startX = x; lastTarget = targetAngle; }
  function onMove(x) {
    if (!dragging) return;
    targetAngle = lastTarget + (startX - x) * 0.55;
  }
  function onUp() { dragging = false; }
  stage.addEventListener("pointerdown", function (e) { onDown(e.clientX); });
  window.addEventListener("pointermove", function (e) { onMove(e.clientX); }, { passive: true });
  window.addEventListener("pointerup", onUp);
  stage.addEventListener("wheel", function (e) {
    // 单页版：纵向滚轮交给页面进入作品集；横向滚轮/触控板仍用于转环
    if (merged && Math.abs(e.deltaY) > Math.abs(e.deltaX)) return;
    var d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    targetAngle += d > 0 ? 12 : -12;
  }, { passive: true });
  var prevBtn = document.getElementById("reelPrev");
  var nextBtn = document.getElementById("reelNext");
  if (prevBtn) prevBtn.addEventListener("click", function () { targetAngle -= 360 / REEL_SLOTS; });
  if (nextBtn) nextBtn.addEventListener("click", function () { targetAngle += 360 / REEL_SLOTS; });

  // ---- 无障碍出口：Escape / Tab / Skip / reduced-motion 直接跳到 hero ----
  function skip() {
    // 单页版：跳过 = 走同一条非线性交接动画，不做硬切
    if (merged && !snapMode) {
      document.dispatchEvent(new CustomEvent("merged:handoff"));
      return;
    }
    formation = 1; expansion = 1; formed = true; revealed = true; waiting = true;
    setCounter(100);
    loader.classList.add("reel-clear");
    loaderWord.classList.add("reel-fly");
    chrome.classList.add("reel-on");
    if (scrambleEl) scrambleEl.textContent = "REELS READY";
    if (snapMode) {
      loader.style.transition = "none";
      loader.style.opacity = "0";
      loader.style.visibility = "hidden";
      chrome.style.opacity = "1";
    }
  }
  var snapMode = new URLSearchParams(location.search).get("snap") === "hero";
  if (skipBtn) skipBtn.addEventListener("click", skip);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" || e.key === "Tab") skip();
  });
  setTimeout(function () { if (skipBtn) skipBtn.classList.add("reel-show"); }, 600);

  // 资源 ready 门闩：图片全 load 或 2.5s 超时兜底（避免慢网/无头下永远等）
  var readyTimer = setTimeout(function () { waiting = false; }, 2500);
  function checkReady() { if (loadedCount >= REEL_SLOTS) { clearTimeout(readyTimer); waiting = false; } }
  cards.forEach(function (c) {
    if (!c.img) return;
    c.img.addEventListener("load", checkReady);
    c.img.addEventListener("error", checkReady);
  });
  checkReady();

  // 快照模式：?snap=hero 直接跳到展开终态；?snap=deal 固定发牌中途（用于无头几何验证）
  var snap = new URLSearchParams(location.search).get("snap");
  var forcedFormation = null;
  if (snap === "deal") {
    forcedFormation = 0.55;
    t0 = performance.now();
    var scD = reelScene(0); // loader 小环场景
    stage.style.setProperty("--reel-persp", scD.perspective.toFixed(1) + "px");
    ring.style.setProperty("--reel-tilt", scD.tilt.toFixed(2) + "deg");
    ring.style.setProperty("--reel-roll", scD.roll.toFixed(2) + "deg");
    render(performance.now());
    return; // 只渲染一帧静态快照
  }
  if (snap === "hero") {
    skip();
    // 强制渲染一帧，让卡片拿到 transform
    var sc0 = reelScene(1);
    stage.style.setProperty("--reel-persp", sc0.perspective.toFixed(1) + "px");
    stage.style.setProperty("--reel-pox", "66%");
    ring.style.setProperty("--reel-tilt", "0deg");
    ring.style.setProperty("--reel-roll", "0deg");
    render(performance.now() + 6000);
    // 快照模式不启动循环，保持静态终态
  } else if (reduce) skip();
  else {
    t0 = null;
    startLoop();
  }
})();
