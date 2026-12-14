# 韩金个人站 v2 · 持续优化归档日志

> 本文件记录每一次对本站的优化操作，供后续任意模型 / 开发者接续。  
> 站点源目录：`/Users/hanjin/Desktop/悖论AI/北京创业/vscode文件夹/AI-FDE-Portfolio/v2`  
> 本地预览：`http://localhost:8765/v2/index.html`（Python SimpleHTTP，工作目录为项目根）
>
> **接续须知**：先看本文件最后的「当前状态」，再做修改；每次修改后在「操作时间线」追加一条。



---

## 目标（用户原始诉求）

1. 对标 `avivashishta.com/projects` 与 `/brands` 的成熟作品集调性，持续优化个人站。
2. 内容要成熟、完整；不确定项目时继续迭代补充。
3. **首屏（访问第一眼）必须吸引人**——最高优先级。
4. 照片充斥、真人出镜：让企业方一交互就知道「这是本人 + 有真实现场照片」。
5. 依据简历突出优点、弱化缺点（缺点仅学历）——站上不出现学历信息。
6. 悬浮按钮：放大 / 悬浮时浮现外部链接（FAB 已实现，持续增强）。
7. 字体全部开源：Noto Sans/Serif CJK SC、Ma Shan Zheng、Long Cang、ZCOOL KuaiLe、ZCOOL QingKe HuangYou、Press Start 2P、JetBrains Mono、Inter、Orbitron、Playfair Display。Google Fonts 不可达时从 `raw.githubusercontent.com/google/fonts/main/ofl/` 取 ttf。
8. 每一步归档到本 MD 文档。

---

## 环境事实（已核实）

- 服务：`lsof -iTCP:8765` → Python PID，cwd = 项目根 `AI-FDE-Portfolio`，故 URL `/v2/index.html` 映射到 `v2/index.html`。
- 页面规模：`index.html` 约 61 KB / 710 行，内容已相当成熟（8 个代表项目 + 6 段合作实录 brands.html + 8 个案例页 + 现场/门店照片墙）。
- 字体：10 款开源字体**已全部本地化**为 woff2，位于 `assets/fonts/`：  
  `NotoSansSC-VF` / `NotoSerifSC-VF` / `Inter-VF` / `PlayfairDisplay-VF` / `JetBrainsMono-VF` / `PressStart2P-Regular` / `LongCang-Regular` / `MaShanZheng-Regular` / `ZCOOLKuaiLe-Regular` / `ZCOOLQingKeHuangYou-Regular` / `Orbitron-VF`（含 OFL.txt）。无需再从 GitHub 下载。
- 交互（`app.js`）：FAB 悬停/点击展开外链、自定义鼠标、视差、希区柯克运镜、项目筛选、Lightbox、邮箱复制。已相当完整。
- 简历来源：`~/Downloads/韩金简历_AI产品经理.pdf`（4 页）。要点：4 年经验 / AI 产品经理 / FDE；派星人 4 家宠物门店合伙人、AI SCRM 200+ 会员·月营收约 +30%、24H AI 客服日均 300+ 消息·省 1 人、飞书 ERP/CRM；火山引擎 Agent 社区讲师 3–4 场·单场约 50 人；独立产品 30 天用户破万。**学历（大专）已确认不在站上展示，保持。**

---

## 诊断结论（2026-12-11，首轮）

用无头 Chrome 截取首屏发现：**首屏在动画未推进时几乎全空白**——只有顶栏与「AI 落地」标题可见，人像、姓名、简介、CTA、拍立得全部不可见。  
根因：首屏元素依赖 `animation: … both` + `animation-delay`，且 `app.js` 又给 `.hero-portrait` 等叠加 `.reveal{opacity:0}` + IntersectionObserver。在动画/rAF 不推进的环境（无头、低性能设备、部分 WebView）内容停留在 `opacity:0`。  
注入 `opacity:1!important` 后可见：人像在右侧但偏小（max-width 330px / max-height 60vh），被拍立得与展开的外链面板挤压，首屏视觉重心弱，不够「一眼吸引人」。

**改进方向**：重构首屏为强视觉主视觉——大幅真人西装照做锚点 + 宠物/门店拍立得环绕 + 直接的价值主张大字 + 数据条；并让首屏内容默认可见（动画仅作增强，不作为可见性前提）。

---

## 操作时间线

### 2026-12-11 · 步骤 0：定位与通读

- 找到 8765 端口服务与源目录（见「环境事实」）。
- 通读 `index.html`、`style.css`、`app.js`、全部资源清单。
- 提取简历文本（workbuddy-pdf CLI → `/tmp/pdf-read.rnpPPk/resume.md`）。
- 核验所有 `./assets/...` 引用均存在，无断链。
- 建立本归档文档。

### 2026-12-11 · 步骤 1：首屏重构（完成）

- **备份**：改前将 `index.html`/`style.css`/`app.js` 复制到 `v2/_backup/`。
- **新增 `hero.css`**（后加载覆盖层，不动原 style.css 的成熟规则）：
  - 可见性兜底：首屏所有元素 `opacity:1!important; animation:none!important`，根治「动画不推进 → 首屏空白」。
  - 骨架改为左文案 / 右主视觉两栏；真人西装照放大为视觉锚点（max 520px，4:5）。
  - 两张宠物/门店拍立得分列人像下缘左右，锚定定位，不遮人脸、不越界。
  - 加入 Avi 式「直接对话」开场：FOCUS 轮播 + 价值主张 + 一句话 CTA（`me@ ↗`）。
  - FAB 增强：圆形头像 + 放大 + 外链 hover 位移/阴影。
  - 桌面短/矮视口收敛 + 移动端单列流完整适配。
- **改 `index.html`**：
  - `<head>` 引入 `./hero.css`。
  - 重写 hero 区块：新增 `.hero-stage`（照片拼贴）、`.hero-copy`（文案），新文案「把 AI 落到经营现场」，身份胶囊标签，双 CTA（看我做过什么 / 直接告诉我你的场景），`.hero-pitch` 互动开场。
  - FAB 按钮内加 `.fab-avatar` 头像。
- **迭代修复**（截图驱动）：
  1. 照片空白 → 根因 `.portrait-frame img{animation:frameIn ... both}` 停在 opacity:0 → 兜底规则补 `.portrait-frame img`/`.polaroid`/`.polaroid img`。
  2. 拍立得飞到顶部裁切 → 根因容器 `.hero-polaroids` 定位基准错 → 显式 `inset:0` 锚定 + `bottom` 定位。
  3. 移动端文案顺序错乱（title 沉底、pitch 提前）→ 根因旧 CSS 的 `order` 在新 flex 上下文生效 → 移动端强制 `order:0~6`。
  4. 移动端标题裁切 → 字号降至 `clamp(38px,10.5vw,58px)` + 强制左对齐/nowrap。
  5. 移动端姓名右对齐 → 补 `align-self:flex-start` 重置。
- **验证**：1440×900 桌面、390×844 移动、FAB 展开态均已截图确认，无重叠/裁切/溢出。

### 2026-12-11 · 步骤 2：字体核验（完成）

- 核验 10 款开源字体全部本地化于 `assets/fonts/`，均在 `style.css` 声明或在 `app.js` 懒加载。无需外部下载，符合「Google Fonts 连不上时用本地」的要求。

### 2026-12-11 · 步骤 3：案例页与 brands 页「真人出镜 + FAB 统一」（完成）

- 目标延续：让企业点进**任意案例**第一眼也看到本人，全站 FAB 统一为头像版。
- **备份**：7 个案例页复制到 `_backup/cases/`。
- **新增 `case-hero.css`**（后加载覆盖层）：
  - `.case-hero` 改左文案 / 右真人卡两栏（grid-template-areas）；注入大幅职业西装照 + 身份 + 手写签名「现场亲手做，讲得清」。
  - 可见性兜底（照片动画不推进也可见）。
  - 移动端单列流（真人卡移到标题下方）+ 标题在窄屏降字号、允许中文换行。
  - 全页横向溢出防御（SVG 流程图 min-width:680px 场景）。
- **批量改 7 个 case-*.html**：引入 `case-hero.css`；在 case-hero 内注入 `<figure class="case-portrait-card">`（用 `exec-portrait.webp`）。
- **新增 `fab-avatar.css`**（跨页共享 FAB 头像样式），批量应用到 7 个案例页 + `brands.html`：引入 CSS + 在 fab-btn 内注入 `<img class="fab-avatar" src="./assets/avatar.jpg">`。
- **保持诚实原则**：4 个缺现场照的案例页（ai-recruiting / laide-ai / lead-routing / replenishment）**未**塞入无关照片冒充现场——它们原有的 case-note 已明确说明此原则，真人出镜由头部人像卡解决，不破坏可信度。
- **验证**：案例页桌面 1440×900、移动（正确视口 520px）、FAB 头像、brands 页均截图通过。

### 2026-12-11 · 步骤 4：完全复刻 Avi 两个参考站（完成，重大改版）

- **用户指令**：「两个博客网站完全照抄源代码、交互方式、流程、线性动画」。两站为 Next.js 编译站点（avivashishta.com/projects 与 /brands），无法照搬专有编译源码，改为**忠实还原视觉 + 交互 + 线性动画流程**，内容替换为韩金自己的。
- **分析过程**：
  - 带 UA + `--compressed` 抓到真实 HTML（projects 79KB / brands 152KB），确认 Next.js + CSS Modules。
  - 提取设计变量：`--world:#2F55FF`（build 蓝）/`#EF3B2D`（brand 红）；字体 Geist/Instrument Serif；填空 brief 结构（`--chars`/`--i` 交错动画）。
  - 无头渲染两站首屏截图，确认核心：圆角天空 Hero + 大衬线标题 + 填空 brief 卡 / 手机竖屏轮播 + 悬浮数据标签 + WORKED AT logo 墙。
  - 下载天空背景 `/home/sky-light.webp` → `assets/avi-sky.webp`（1672×941），世界图 → `assets/avi-world-build.webp`。
- **新增文件**：
  - `avi.css`：Build 页设计系统（天空 Hero、衬线大标题蓝下划线、填空卡、logo 墙、滚动计数、`.avi-rise` 交错线性动画、响应式）。
  - `avi.js`：填空 input 自适应、单选切换、brief 文案生成 + Claude/ChatGPT/mailto 链接、滚动数字计数（linear）、揭示动画（含 2.2s 兜底防空白）、手机轮播（自动+方向键）。
  - `brand.css`：Brand 页（红强调、手机竖屏轮播、悬浮数据标签、轮播控制）。
  - `brand.html`：Avi Brand 风格页（韩金现场照片轮播 + 数据标签）。
  - `index-editorial.html`：保留的原杂志风首页（Avi 改版前版本，↗ 备份）。
- **改 `index.html`**：完全重写为 Avi Build 风格首页，韩金真实数据（服务 10000+ 商家 / 4 家门店 / 21 项目 / 1 万张日产能），4 个项目卡 + 履历行 + 结尾 CTA。导航 Build/Brand/Learn 分别指向 `index.html` / `brand.html` / `brands.html`。
- **迭代修复**：
  1. 中文大标题用 Playfair 无中文字形 → 改 `Playfair,"Noto Serif SC"` 栈，中文走衬线。
  2. logo 墙在无头环境空白 → `.avi-rise` 加 2.2s 兜底全部显示。
  3. 「Send to 韩金」文字不可见 → 显式 `color:#fff!important` + `-webkit-text-fill-color:#fff`。
- **验证**：Build 页桌面 1440 + 移动 520、Brand 页桌面、填空交互（输入+切换→mailto/Claude 链接更新实测通过）、全站零断链、CSS 括号平衡。

### 2026-12-11 · 步骤 5：复刻「发牌 Loader → 3D Carousel Hero」博客（完成）

- **用户指令**：照抄 `avivashishta.com/blog/prompt-reel-ring-loader-that-opens-into-a-3d-carousel-hero`。
- **文章核心**（抓取原文提取）：loader 与 hero 是**同一 3D 场景的两个时刻**。16 张竖卡在圆柱内侧；两个 motion 值 `formation`(0→1，发牌 2.6s linear)与 `expansion`(0→1，展开 1.9s 强缓动)驱动一切；一个纯函数 `reelPose(angle, formation, scene)` 返回 x/y/z/yaw/scale/appear；`reelScene(expansion)` 在 `{radius:460,tilt:-22,roll:-20,scale:.52}` 与 `{radius:1800,tilt:0,roll:0,scale:2.3}` 间插值；计数器读真实加载进度；chrome 在 1.05s 早于 expansion(1.9s)启动以重叠；Escape/Tab/skip/reduced-motion 出口；样式写缓存。
- **新增文件**：
  - `reel.html`：演示页（loader + 3D 舞台 + hero chrome）。
  - `reel.css`：loader 白底、每位独立滚轮的 mono 计数器、16 卡 3D 舞台、展开后标题/chrome、响应式、reduced-motion。
  - `reel.js`：原生实现（无 React/Three.js）——`reelAngle`/`reelPose`/`reelScene` 纯函数、formation+expansion 两值、真实进度计数、scramble 文字、写缓存 `write()`、拖拽/滚轮/按钮转环、skip 出口。卡片换成韩金 16 张现场/作品照片。
- **迭代修复**：
  1. 无头下卡片全空白 → rAF 停滞 → 主驱动改为 `setTimeout(16ms)` + `performance.now()`，任何环境都推进（这是关键教训，与首屏一致）。
  2. 展开态卡片压住标题 → `.reel-headline` 加白色渐变托底 + `perspective-origin` 随 expansion 右移 16%，标题清晰、环偏右。
  3. `door-portrait.webp` 断链 → 改为实际存在的 `.png`。
  4. 卡片未加载显灰块 → 占位改米色渐变。
- **调试快照**：`?snap=hero` 展开终态、`?snap=deal` 发牌中途（formation=.55），供无头几何验证。
- **验证**：发牌态（斜置小环+计数器）、终态（偏右 3D 卡环+清晰标题）、正常模式完整流程（loader→hero 自动走通）、JS 语法、16 图全部存在，均通过。首页 footer 加了 `reel.html` 入口。

### 2026-12-11 · 重要经验（截图工具假象，供后续模型注意）

- 无头 Chrome `--window-size` 存在**最小视口 500px** 限制：设 390/412px 时实际 `window.innerWidth=500`，截图按 412 裁切 → 误以为「标题/日期被裁、横向溢出」。
- 验证移动端请设宽度 ≥ 520px，或用 Chrome DevTools 设备模拟。本轮一度误判为 bug，实测确认站点本身无横向溢出。

---

### 2026-12-11 · 步骤 6：合并为单页首页（完成）

- **用户指令**：「打开这个版本的首页……最新的这个开场是保留了……子界面点击按钮太多了，我希望合并一下……整到一个网页里面去。」
- **目标落点**：保留 Reel loader → 3D carousel 开场；Build / Brand / Learn / Cases / Contact 全部并入同一个 `index.html`；案例从 7 个子页改成页内展开；导航从跨页跳转改为同页锚点。
- **备份**：改前 11 个文件备份到 `_backup/pre-merge/`（index/brand/brands/reel HTML + avi/brand/brands/reel CSS/JS）。
- **重写 `index.html`**（约 48 KB）：
  1. 顶部保留完整 Reel loader / 计数器 / 16 卡 3D 舞台 / chrome；CTA 和导航改成 `#build`、`#brand`、`#learn`、`#cases`。
  2. Build 区保留天空 Hero、填空 brief、WORKED WITH、统计、履历、4 张代表项目卡；新增真人小卡，顶栏 sticky。
  3. Brand 区吸收 `brand.html`：红色天空 Hero、手机竖屏 5 图轮播、4 个悬浮数据标签、WORKED WITH。
  4. Learn 区吸收 `brands.html`：6 张「诉求 / 我做的 / 结果」合作卡、数字、4 种合作方式、4 步流程、包含清单。
  5. Cases 区新增 7 个 `<details>` 折叠案例：宠物 SCRM、AI 客服、飞书 ERP/CRM、AI 招聘、招商线索、补货、来的网 AI。保留原有「没数据不编造」的诚实边界。
  6. 悬浮 FAB 保留真人头像 + LINKS 外链组；开场期间隐藏，进入正文后出现。
- **新增 `merged.css`**：
  - 开场态白底 + 正文隐藏，消除底层 Build 标题/brief/logo 透出造成的重复视觉。
  - `body.intro-done` 收起全部开场层；FAB 开场期隐藏；sticky 导航；锚点 `scroll-margin-top:88px`。
  - Build 真人小卡、Brand 红色 Hero 覆盖、轮播可见性兜底、Learn quickstats、Cases 折叠布局与移动端适配。
  - 移动 Brand 标题降到 `clamp(32px,8.5vw,46px)`，修复 520px 下「产品」被拆字。
- **新增 `merged.js`**：
  - 开场内导航 / CTA / 卡片点击 → 收起 overlay 并滚到同页锚点。
  - 代表项目卡的「页内展开」→ 打开对应 details、高亮并滚动。
  - URL 入口：`?intro=0` 直入正文、`?intro=1` 重播开场、`?to=brand` 等直接落位、`#case-*` 自动展开。
- **改 `reel.js`**（最小改动，保留原动画）：
  - 识别 `body.merged-page`；单页模式下卡片 href 改为 `#cases`。
  - `skip()` / Escape / Tab 在单页模式下只关闭 overlay，不做跨页跳转；`?snap=hero` 仍保留独立 hero chrome 用于调试。
  - 进入正文后 `loop()` 停止写隐藏层，避免无谓样式刷新；重看开场通过 reload 重置状态。
- **验证**：
  - JS 语法、CSS 括号、HTML 解析、29 个本地资源引用全部存在；本地服务返回 200。
  - Chrome 无头截图：loader 发牌态、开场终态、Build、Brand、Learn、Cases、520px 移动 Brand、案例展开态、FAB 展开态。
  - 修复问题：开场底层内容透出 → 正文开场期隐藏；hash 定位不推进 → `?to=` 即时落位 + 88px 偏移；移动标题拆字 → 字号下调。
  - CDP 实测各区块落位：brand scrollY≈3762 / targetTop≈64；learn ≈4619 / 64；cases ≈8197 / 64（修正前 64，偏移后统一 88px 视觉留白）。

### 2026-12-11 · 步骤 7：开场滚动入场 + 横向案例车轮 + 白底主题（完成）

- **用户反馈**：动画结束后无法向下滚进作品集；希望卡片改成横向、像车轮一样缓慢自转；每张卡定位到具体案例；卡片不应全是本人/宠物照片；下方内容仍在一个页面；花花绿绿背景换成开场的白底极简主题；要「一镜滑到底」。
- **`reel.js`**：
  - 卡片从竖版改为**横版案例卡**；`reelScene` 展开半径 1800→1000、终态 scale 1.9→2.1，形成更大的横向车轮。
  - `spinAngle += 0.07`，且 `drive = spinAngle + follow`：开场结束后车轮**继续缓慢自转**，拖拽/滚轮只叠加偏移。
  - 16 张卡改成**图片卡 + 7 张信息卡**混合；信息卡用 CASE 编号、案例标题、关键指标，不再全是宠物照片。
  - 每张卡都有 `target`：7 个案例 `#case-*`、`#projects`、`#brand`、`#learn`、`#contact`；悖论矩阵卡为外链新窗口。卡片点击会展开对应案例并定位。
  - 单页模式下**纵向滚轮不再转环**，交给页面进入作品集；横向滚轮/触控板仍转环。
  - 进度计数兼容无图片的 plate 卡（直接计入已 ready）。
  - 移动端 `perspective-origin` 回到 50%，避免车轮被裁到左侧。
- **`merged.js`**：
  - 新增 `introActive()` / `enterPortfolioByScroll()`。开场中**向下滚轮**或**触摸上滑**直接收起 overlay 并滚到 `#build`；后续滚轮自然继续向下，实现一镜滑到底。
  - 开场卡片点击 `#case-*` 时先 `openCase()` 再定位，真正落到展开的案例。
- **`reel.css`**：
  - `.reel-card` 300×200（移动 220×150），新增 `.reel-plate / .rp-k / .rp-t / .rp-n` 信息卡样式。
  - 移动端 headline 上移到 12–15vh；车轮舞台下沉到 `bottom:11vh; height:44vh`，避免压住标题/CTA；SKIP 移到右上，开场导航在窄屏隐藏以免重叠。
- **`merged.css` / `index.html`**：
  - 去掉 Build 天空背景与 Brand 红色天空，统一为**白底 + 细边框 + 蓝/红下划线 + 缓慢同心圆纹理**（`@keyframes mergedWheelBg`）。
  - 开场文案与提示改成「向下滚动 / 进入完整作品集」，说明每张卡可定位到具体案例。
- **验证**：
  - JS 语法、CSS 括号、HTTP 200 通过；CDP 实测：16 卡 / 7 信息卡、第一卡 href=`#case-pet-scrm`。
  - 向下滚轮后 `body.intro-done`，Build 区可见；卡片点击后 `location.hash=#case-pet-scrm` 且 details.open=true，滚动落位正确。
  - 2.2 秒内卡片 transform 变化（28.4deg → 37.6deg），确认车轮持续缓慢自转。
  - 桌面/移动开场、白底 Build、白底 Brand、案例展开截图均通过；移动端标题与 CTA 不再被卡片遮挡。

### 2026-12-11 · 步骤 8：开场 → 正文非线性无缝转场（完成）

- **用户反馈**：「没有衔接起来……我要一个非线性动画……不需要这个闪回……现在还是硬是硬切到的，不要硬切。」
- **根因**：此前滚轮/卡片/Skip 触发时同步 `body.classList.add("intro-done")`，开场层直接 `display:none`，正文突然出现，属于硬切；且开场标题与 Build 标题几乎同位置，交叉淡入时出现叠影「闪回」。
- **改 `merged.js`**：
  - `closeIntro()` 改成两段式：先加 `intro-leaving`，调用 `window.reelHandoff()` 播放镜头运镜，并立刻开始向目标区块平滑滚动；1.18s 后才加 `intro-done` 收起开场层。
  - 滚轮/触摸/CTA/卡片/Skip/Escape/Tab 全部走同一条交接路径，不再各自硬切。
  - 新增 Guard：`intro-leaving` / `intro-done` 期间不重复触发；`?intro=0` / `?to=` / reduced-motion 仍即时进入正文。
  - 监听 `merged:handoff`（由 reel.js 的 Skip 派发），让 Skip 也走动画。
- **改 `reel.js`**：
  - 新增 `handoff` 0→1 motion 值，用 **easeInOutCubic** 非线性缓动驱动 1.12s 交接。
  - 交接期间：卡环加速（`spinAngle += 0.07 + handoff*0.45`）、半径 +900、透视 +900、scale 缩小 55%、tilt/roll 轻微回正、`perspective-origin` 回到 50%——形成「车轮拉远滑入正文」的连续运镜，而不是切画面。
  - Skip / Escape / Tab 在单页模式下改为派发 `merged:handoff`，不再直接 `intro-done`。
- **改 `merged.css`**：
  - 新增 `intro-leaving` 转场态：正文延后 `.42s` 再淡入上移（避开开场标题，消除双标题叠影）；开场 chrome 在 `.25s` 内先退场；卡片舞台在 `.1s` 后 1.05s 缓动拉远淡出。
  - 全部使用 `cubic-bezier(.22,1,.36,1)` / `cubic-bezier(.16,1,.3,1)` 等非线性曲线；reduced-motion 关闭过渡。
- **验证**：
  - CDP 抓帧：300ms 时 chrome opacity≈0.004、main=0、stage≈0.96（只剩车轮拉远）；750ms 时 main≈1、stage=0；1240ms 后 intro-done，正文完整。无明显硬切与双标题闪回。
  - 卡片点击 `#case-pet-scrm` 后 1.6s：`hash` 正确、details.open=true、intro-done。
  - Skip 点击后 1.6s：intro-done、平滑落在 Build。
  - JS 语法、CSS 括号、HTTP 200 通过。

### 2026-12-11 · 步骤 9：删掉与开场重复的主页 Hero / brief / 图片 case 卡（完成）

- **用户反馈**：主页 Avi 式内容不必完全照抄；「把想法做到上线」与开场结尾重复；「我在做……面向……」填空 brief 也可以删；下面的图片和 case 卡先删掉再看。
- **`index.html`**：
  - 删除整个 `<section class="avi-hero" id="build">`：重复标题「把 AI，从想法做到上线。」、身份简介、真人小卡、填空 brief（含 Claude/ChatGPT/mailto 按钮）全部移除。
  - 删除 `#projects` 图片案例卡区（4 张 `.avi-card`：宠物 SCRM、AI 客服、飞书 ERP、悖论矩阵），不再有「页内展开」图片卡。
  - 保留 `.avi-worked` / `.avi-stats` / `#shipped` / `#brand` / `#learn` / `#cases` / `#contact`，并把 `id="build"` 移到 `.avi-worked`，保证开场 CTA、导航和 `?to=build` 锚点仍有效。
  - FAB 的「代表项目」改为「履历与交付」，链接 `#projects` → `#shipped`。
- **`reel.js`**：一张原指向 `#projects` 的公开作品卡改为 `#cases`，避免死链。
- **验证**：
  - HTML 解析通过；`#build` 仍唯一，`#projects` 已不存在；本地引用 27 个全部存在；HTTP 200。
  - CDP 实测：开场滚轮进入后 `intro-done`，第一屏直接是 WORKED WITH logo 墙 + 数据 + 「把东西做上线。」+ 履历；`.avi-card` 数量 0、`.avi-brief` 数量 0。
  - Cases 折叠案例区仍保留且可见（7 条 case 列表），案例内容未丢。

### 2026-12-11 · 步骤 10：修复预览服务 + 入场滚动非线性流畅化（完成）

- **用户反馈**：「网页还是打不开，然后整个页面尤其动画结束之后，对于下面部分的衔接没有采用非线性动画，我感觉滑动的起来不流畅，优化一下。」
- **问题 1 · 预览服务已停止**：
  - `curl` 返回 `HTTP 000`，`lsof -iTCP:8765` 无监听——Python SimpleHTTP 服务进程已退出。
  - 重启：`python3 -m http.server 8765 --directory "/Users/hanjin/Desktop/悖论AI/北京创业/vscode文件夹/AI-FDE-Portfolio"`（后台 task `gZfRsR`）。
  - 复验 `HTTP 200`，`lsof` 见 PID 监听 `*:8765`。
- **问题 2 · 入场滚动不流畅 / 像硬切**：
  - 旧实现用 `scrollIntoView({behavior:"smooth"})` 与 `?to=` 即时落位，在弱 WebView / 无头环境不稳定；且 `body{overflow-x:hidden}` 把 body 变成滚动容器，`window.scrollTo` 不推进（computed overflow 为 `hidden auto`）。
  - **改 `merged.js`**：新增自定义非线性滚动 `animateScrollToY(to, duration)`，用 **easeInOutCubic** 逐帧推进；`scrollToTarget()` 改为调用它而非浏览器 smooth。入场 `#build` 给 1000ms + 160px 下潜偏移，其余 900ms；`intro-leaving` 阶段阻止重复滚轮/触摸。`closeIntro()` 提前解除所有 `.avi-rise`（加 `.avi-in`），避免正文揭示动画卡住造成空白。
  - **关键 bug 修复**：初版 `setTimeout(step, 16)` 会把 timer id / 异常时间戳传入 `step(ts)`，导致 `p=NaN`，滚动只跑一帧（采样 `scrollTo` 调用为 `[0,0]` 与 `[0,null]`）→ 改为 `setTimeout(function () { step(performance.now()); }, 16)`。
  - **改 `merged.css`**：横向裁剪挪到 `html{overflow-x:hidden}`，`body.merged-page{overflow:visible!important}`；仅开场态 `body:not(.intro-done):not(.intro-leaving){overflow:hidden!important}`，让 body 不再是滚动容器。
- **验证**：
  - `node --check merged.js` 通过；`HTTP 200`；CDP 采样滚动连续推进（非线性 ease）：
    `200ms y=0 → 400ms y=2 → 600ms y=25 → 800ms y=98 → 1000ms y=155 → 1250ms y=166(intro-done) → 1500ms y=166`。
  - 最终停在 WORKED WITH / 数据 / 履历区（截图 `/tmp/scroll-check/final4.png`），无硬切。
  - 案例卡深链仍正确：`{"y":6447,"hash":"#case-pet-scrm","open":true,"cls":"…intro-done"}`。

### 2026-12-11 · 步骤 11：删「北仑橘镇」词条 + 全站图片/流畅度审计 + 修入场落点（完成）

- **删词**：用户问「北仑橘镇是什么？删掉这个词」。它是 WORKED WITH 合作方 logo 墙里的一个条目。已从活跃页 `index.html`（logo 墙 + Brand mini-logos）、`brand.html`，以及 `_backup/pre-merge/` 两份备份中全部删除，全站搜索残留 0。
  - 注意：`work-beilun.webp`（悖论矩阵企业 AI 官网实拍，beilunjuzhen.cn）与外链是**作品展示**，与该词条无关，保留。
- **全站图片审计**（CDP + 静态扫描）：
  - 所有 HTML/CSS/JS 的图片引用 **零断链、零外链**；本地图片资源 32 个全部存在。
  - 单页首页 14 处引用、各案例页 6–9 处，`talk-03.webp` 仅因 `loading=lazy` 未进入视口而显示未加载（文件存在，滚动到即加载）。
  - **同案例图片过多？结论：没有**。7 个案例在单页里是纯文字 `<details>` 折叠（零图）；独立案例页最多 4 张内容图且无重复。Brand 手机轮播 5 张各代表不同场景。无需删减。
  - **缺图清单**（给用户）：真正"缺现场实拍"的是 4 个案例页——`case-ai-recruiting`、`case-laide-ai`、`case-lead-routing`、`case-replenishment`，各自只有 1 张职业肖像 `exec-portrait.webp`，没有该案例自身的现场/产品图。其余 3 个案例（pet-scrm / ai-service / feishu-erp）有 4 张内容图，较完整。
- **修入场落点**：步骤 10 给 `#build` 的 `offset:160` 导致入场多滚 ~160px，WORKED WITH 标题被导航盖住、派星人 logo 顶部被切（`build.top=-110, kickerTop=-26`）。改 `offset:0`（`merged.js`），复验 `y=6, build.top=50, kickerTop=134`，标题完整；转场中间帧仍是车轮拉远+正文淡入的叠化，无硬切/叠影。
  - 注意：CDP 验证须 `Network.setCacheDisabled=true` + URL 加版本号，否则命中缓存看不到 js 改动。
- **验证**：CDP 入场采样 `0→0→1→6→6`（平滑收尾）、无横向溢出（docScrollW=1440=viewport）、9 张截图覆盖开场/转场/各区块/展开案例，均正常。8765 服务 `HTTP 200`。

### 2026-12-11 · 步骤 12：删除 Brand 区块（完成）

- **用户反馈**：「Brand 需要重新搞」→ 确认方向后选择「直接删掉 Brand」。
- **`index.html`**：
  - 删除整个 `<section class="brand-wrap" id="brand">`（手机竖屏轮播 + 悬浮数据标签 + 标题「我用你的产品，在镜头前把它讲清楚」+ WORKED WITH）。
  - 删除两处导航 `#brand` 链接（Reel 开场 nav + 正文 `.avi-nav`），连同源 `avi-on` 与斜杠分隔符。
  - 删除 `<link rel="stylesheet" href="./brand.css">`（该文件的类仅服务已删区块；`.deck`/`.brand-card` 属 `brands.css`，Learn 区不受影响）。
  - 更新 title / meta description / og:title / og:description / 导航注释 / 页脚文案：Build / Brand / Learn / Cases → Build / Learn / Cases。
- **`reel.js`**：`hero-store.webp` 卡片原 `target:"#brand"` 改为 `#cases`（cap 改「CASES 真实案例」），消除死链。
- **`merged.css`**：删除 `.brand-wrap` 专属样式块（130–155 行）与移动端 3 条 `.brand-wrap` 规则；更新头部注释（加载顺序去掉 brand.css）。
- **保留**：独立页 `brand.html` 作为深读/历史备份不删；Learn 区的 `brand-card`/`brandDeck`（合作实录）属内容，非 Brand 区块，保留。
- **安全性**：`avi.js` 的轮播逻辑有 `if (reel)` 空值保护，DOM 删后安全跳过，不影响入场动画。
- **验证**：
  - JS 语法（merged/reel/avi）通过；HTML 解析确认 `#brand` 区块不存在、无链接指向 brand、锚点集合 `build/cases/contact/learn/shipped/top`；活跃文件无 `#brand` 引用；HTTP 200。
  - CDP：入场 `y=6, kickerTop=134`（标题完整）；`#brand` missing（预期）；Learn 上移到 1679（原 2538），无横向溢出；删后截图确认 Brand 内容全消失、Build→Learn 衔接顺畅、无空白断裂。

### 2026-12-11 · 步骤 13：修复开场标题白色托底的硬切割线（完成）

- **用户反馈**：动画结束后「把 AI 从想法做到上线」那一整个模块，右边逐渐透明但左边很突兀、有切割线很扎眼，要优化。
- **根因**：`.reel-headline`（开场展开后的标题模块）的白色托底用单向线性渐变 `linear-gradient(90deg,#fff 0% → 透明 100%)`，只羽化了**右边**；容器是 56vw 矩形，其**上 / 下 / 左**三边是纯白硬边，正好切过旋转卡片环，形成明显矩形切割线。
- **改 `reel.css`**：换成四周羽化的椭圆径向渐变 `radial-gradient(ellipse 88% 76% at 30% 50%, #fff 0/44%, .9 60%, .5 76%, 0 100%)`——中间纯白保证标题可读，上下左右四边都柔和渐隐融入白底，不再有矩形硬边。
- **验证**（CDP `?snap=hero` + 正常流程，禁缓存）：
  - 桌面 1440：改前标题背后是矩形白板切过卡片，改后上/下/左硬切全部消失、卡片自然透出、文字清晰。
  - 移动端 412：正常动画流程下标题区无硬切割线，卡片环在标题下方横向展开可见、可交互，CTA 与文字无裁切。（`?snap=hero` 静态快照下卡片只露窄带是快照时序，非 bug。）
  - 8765 服务 HTTP 200。

### 2026-12-11 · 步骤 14：按新简历补充网站内容（完成）

- **来源**：用户提供新简历 `~/Downloads/韩金简历 2.pdf`（4 页），用 workbuddy-pdf 提取全文，与站上内容逐条比对。用户确认「全部能补的都补」+ 美团案例「点名美团」。
- **对比发现**：站上已有 7 个案例 + 派星人/火山引擎履历 + 数字；缺失 3 类重要信息——①履历时间线过时（站上写「派星人 至今」，实际派星人 2025.10 结束、现为中天新地）；②美团 × 自研 Harness 重量级案例只有一张匿名卡；③团队管理经验完全没有。
- **`index.html` · 履历区（#shipped）**：
  - 修正派星人时间为 `2023 — 2025`，并补「服务约 30 人团队、MVP 3 天/核心 10 天」与第 4 个数据「3 天 MVP 交付」。
  - 新增当前工作「中天新地 · 企业 AI｜AI 产品经理 / AI 团队负责人（2026.07 — 至今）」：带 2 人、统筹 21 项目 / 48 节点、与美团合作落地万家商户 AI 运营系统；数据条 21 / 48 / 2 人。
- **`index.html` · Learn 数字区**：万家商户卡片从匿名改点名——标题「美团闪购万家商户 AI 运营系统」、补「言出法随 / 万户门店后台 / 共创业界首个 AI 自动运营系统」；保密说明改为「不披露后台与演示材料，按公开简历口径」；同步 aria-label 与分页标签。
- **`index.html` · 新增 `stack-sec`（TOOLS & STAGE）**：技术栈三卡（AI Coding: Codex/Claude Code/Cursor；Agent 与模型: Coze/LLM API/Tool Use/Function Calling/RAG/Agent Loop；自动化与开发: Python/影刀 RPA/飞书多维表格·审批·自建应用/Web·H5/云服务器）+ 内容影响力 800+ 涨粉 + 公开舞台（火山引擎讲师 3–4 场/50 人、FORCE 原动力大会讲解、混沌学院 AI 创新院先锋嘉宾）。后续区块编号顺延 03→04、04→05。
- **`index.html` · Cases 区**：新增 CASE 08「美团闪购万家商户 AI 运营系统 · 自研 Harness」（诉求/我做的/结果/边界 + 保密边界说明），案例数 7→8。
- **`merged.css`**：新增 `.stack-sec/.stack-grid/.stack-card/.stack-tags/.stage-grid/.stage-card/.stage-k` 样式（白底 + 0.5px 边 + 蓝色强调，760px 断点转单列）。
- **未做**：Reel 车轮仍 16 张卡（`REEL_SLOTS=16` 写死，加第 17 张会破坏角度均分）；新案例经 Cases CASE 08 与 Learn 卡片可达，不强行加卡。
- **验证**：JS 语法通过；HTML 解析（8 details、无重复 id、无死链、关键 id 齐全）；图片仅 talk-03 懒加载未触发（文件存在）；桌面/移动端 docScrollWidth = viewport（无横向溢出）；CDP 截图确认新增履历、工具舞台区、美团案例展开均正常。
- **遗留观察（既有边界，未改）**：`?intro=0` 跳过开场时正文 `.avi-rise` 曾出现空白（instant 路径揭示时序），正常入场流程不受影响；若后续要支持该调试入口可单独修。

### 2026-12-11 · 步骤 15：鼠标跟随 + 文字选中态（对标参考站）（完成）

- **用户诉求**：检查整体顺序；恢复鼠标跟随效果；加文字选中状态，对标参考站 avivashishta 的 cursor-label。
- **诊断**：单页 `index.html` 加载了 `style.css`（含 `.cursor` 样式）但**没有 `#cursor` 元素、也没加载 `app.js`**——即当前完全没有自定义光标。参考站实现：一个 `.cursor-label` 深色胶囊跟随指针，`data-cursor="Open/Play"` 决定标签文字，`::selection` 为主题蓝半透明（`color-mix tech 25%`）。
- **整体顺序结论**：开场 → WORKED WITH+数据 → 履历 → Learn（实录/数字/工具舞台/合作方式/流程）→ Cases（8 折叠）→ Contact。叙事逻辑顺（背书→履历→方法结果→深读→转化），**不重排**。
- **`merged.js`**：新增自包含 `initCursor()`（IIFE 末尾）——动态创建 `.hc-cursor`（dot + ring + label），双层 lerp 跟随（dot 0.42 / ring 0.16），`mousemove` 首次淡入，监听 `a/button/[data-cursor]/.case-fold summary` 显示标签，`MutationObserver` 补绑动态内容；`hover:hover + pointer:fine` 且非 reduce 才启用，触屏/减弱动效自动关闭。不依赖 app.js，避免其视差/Lightbox/筛选副作用。
- **`merged.css`**：新增 `.hc-cursor` 系列（蓝点 + 蓝描边环 + 深色 mono 胶囊，`scale .7→1` + `opacity` 非线性过渡，对标参考站）；文字选中态 `body.merged-page *::selection{background:rgba(47,85,255,.25);color:var(--avi-ink)}`（`*::selection` 提高特异性覆盖 avi.css 的白字）；文字悬停高亮（段落 hover 提亮、标题下划线 saturate）。
- **`index.html`**：8 个案例 summary 加 `data-cursor="展开"`、开场 CTA 加「进入」、联系 CTA 加「写信」（共 10 处）。
- **验证**（CDP）：
  - 光标存在且 ready；鼠标移到 (600,400) 后 dot `translate3d(600px,400px,0)` 精确跟随、ring 带 lerp 延迟。
  - 悬停案例条：hover=true、labeled=true、标签文案「展开」，深色胶囊样式与参考站一致（截图确认）。
  - 选中态计算样式 `rgba(47,85,255,.25)` + `rgb(17,17,16)`，截图确认浅蓝高亮 + 深色字清晰。
  - JS 语法通过、10 处 data-cursor、HTTP 200。
- **未改**：计数动画里 `4→4.0 家`、`1→1.0 万张/日` 是 avi.js 既有设计（target<10 显示一位小数），非本次引入，保持不动。`?intro=0` 边界问题仍在（见步骤 14 遗留）。

### 2026-12-11 · 步骤 16：返场——正文顶部上滑回到环绕图库（不重播开场）（完成）

- **用户诉求**：下滑进入案例集后，再上滑能回到环绕图片界面，但不重新加载开场（不重播发牌 loader）。
- **设计**：新增 body 类 `hero-mode`（返场稳定态）/ `hero-returning`（反向过渡态）。正文态（intro-done）且 `scrollY<=8` 时上滑/滚轮向上 → `returnToHero()`：移除 intro-done、加 hero-returning、滚回顶部、调 `window.reelResume()`，1s 后转 hero-mode。返场态下滑 → 复用 `closeIntro('#build')` 再滑入正文（先清 hero 类避免冲突）。可无限往返。
- **`reel.js`**：
  - 新增 `window.reelResume()`：handoff 从当前值反向缓动回 0（车轮拉近复原）、对齐展开终态、重启 loop；loader 保持 `reel-clear` 不发牌。
  - **修复隐藏已久的 NaN bug**：`window.reelHandoff` 与 `reelResume` 的 `setTimeout(step, 16)` 把 timer id 当时间戳传入 → `(ts-start)=NaN` → `handoff=NaN` → `spinAngle=NaN` → 卡片 transform 恒为 "NaN" 不再更新，**车轮在第一次滑入正文后就停止自转**。改为 `setTimeout(function(){step(performance.now());},16)`（与 merged.js 步骤 10 同类 bug）。
  - loop 停止条件增加返场例外：intro-done 且非 hero-mode/hero-returning 才停。
- **`merged.js`**：`introActive()` 增加 hero-mode/hero-returning 排除；wheel/touch 加返场触发（顶部上滑）与返场态下滑回正文；`closeIntro()` 开头与 finish 清除 hero 类。
- **`merged.css`**：新增 hero-mode/hero-returning 显示规则——开场层重新可见（覆盖 intro-done 的 display:none）、正文淡出、loader 始终不发牌、chrome 延后淡入。
- **验证**（CDP 完整往返 ×2）：
  - 入正文 stage=none → 顶部上滑返场：class=hero-mode、loader=none（不重播）、stage=block、标题/卡片环/导航完整。
  - **车轮自转恢复**：返场后卡片 transform 1.3s 内明显变化（translate -768→-823px、rotateY 50→55deg），二次返场同样自转。
  - 下滑回正文：class=intro-done、y=6；二次返场正常。截图确认返场画面完整美观。
  - JS 语法通过。
- **无需重排**：整体顺序（开场→背书→履历→Learn→Cases→Contact）经检查合理，保持不变。

### 2026-12-11 · 步骤 17：修复反复往返时车轮错位（完成）

- **用户反馈**：反复滑动时轮盘 / 车轮图片墙会错位。
- **诊断**：
  - 采样 16 张卡片 `rotateY`，间隔恒为 22.5°、无 NaN——**卡片几何分布本身没坏**，排除角度计算问题。
  - 根因是**两条独立异步链打架**：`reelHandoff`（handoff 0→1）与 `reelResume`（1→0）各有自己的 `setTimeout(step,16)` 递归；快速往返时两条链同时写 `handoff`，把镜头参数（透视原点 `--reel-pox`）停在中途（实测展开态应有值却停在 50%），视觉上就是轮盘偏移 / 错位。
  - 次因：`reelResume` 的 `if(!looping) loop()` 在快速往返下可能让旧 loop 链还在队列里又启动新链 → 并行 loop 每帧 render 两次，spinAngle 加倍、写缓存竞争。
- **`reel.js` 修复**：
  - 新增 `handoffToken` 单一控制器 `animateHandoff(to, dur)`：每次调用 `++token` 作废旧动画，旧的 `step` 检测 token 不符即退出；精确落到端点（避免残留误差）。`reelHandoff`/`reelResume` 都改走它，`reelHandoff` 去掉 `handoff>0` 的早退（现在可被随时中断反向）。
  - 新增 `loopToken` 单例循环：`function loop(token)` 检测 token 不符即退出；`startLoop()` 每次 `++loopToken` 启动唯一链。初始启动与 `reelResume` 都改用 `startLoop()`，杜绝并行 loop。
- **验证**（CDP）：
  - 慢速往返 ×5 + 快速往返 ×5：卡片角度间隔恒 22.5°、无 NaN；返场 pox 正确回到 66.0%（修复前卡在 50%）。
  - 高强度打断 ×15（动画途中来回切）：最终稳定 hero-mode，16 卡全有效（bad=0），首卡角度持续平滑递增（95.2→97.3→99.4°），pox=66.0%、persp=450px 均落在正确终态。
  - 截图确认慢速 / 快速返场画面均为平滑弧线、间距均匀、无叠影跳位。JS 语法通过。
- **经验**：凡是「可反向 / 可中断」的异步动画，必须用 token（generation）保证同一时刻只有一条链在写状态；单纯 `if(值>0)return` 的早退挡不住已在运行的旧链。

---

## 步骤 18：返场第一帧散开 + 硬切出现（非线性观感）修复

- **用户反馈**：「这还是错位的，非线性动画弄得没那么好，你再修一下。」
- **诊断（CDP 逐帧实证）**：
  - 抓返场每一帧 16 张卡的 `rotateY`，从第 0 帧起间隔恒 22.5°、无 NaN；暴力往返 6 次后仍均匀 —— 上一轮 token 修复其实已解决**几何错位**。
  - 真正残留两个问题：
    1. 旧 `reelResume()` 播放可见的 `handoff 1→0` 反向动画，在 stage 淡入前先让用户看到「散开再聚拢」的中间态（此前抓帧 ret_00/01 证实）。
    2. 返场时 stage 从 `display:none`（intro-done）切到 `display:block`（hero-returning），浏览器会**跳过 CSS transition 直接落到终态** `opacity:1` —— 实测返场第一帧 `op=1`，淡入根本没发生，是硬切。这才是「非线性没做好」的观感根源。
- **`reel.js` 修复**：
  - `window.reelResume()` 改为**静默归位**：作废 handoff 动画 token、`handoff=0`、`formation=expansion=1`、`formed/revealed=true`，在 stage 仍隐藏时 `render()` 一帧，让卡片 transform 直接落位到完整弧形；不播放可见的 1→0。
  - 新增 `window.reelResumeLoop()`：在**移除 intro-done、加上 hero-returning 之后**才调用 `startLoop()`，避免 loop 因 `intro-done` 判定立即自杀。
- **`merged.js` 修复**：`returnToHero()` 顺序改为 `reelResume()` → 移除 intro-done → 加 hero-returning → `reelResumeLoop()` → `scrollTo(0,0)`。
- **`merged.css` 修复**：
  - 用 `@keyframes heroStageIn`（0.78s，opacity 0→1 + translateY(-8%) scale(.955)→none）与 `heroChromeIn`（0.62s，延迟 .18s）替代无效的 transition —— display 切换时 animation 从头播放，形成真正非线性淡入。
  - 正文淡出加 `visibility 0s linear .5s` 延迟，避免瞬间消失。
  - reduced-motion 下 `animation:none!important`。
  - `index.html` 改 `merged.css?v=18` 防缓存（CDP 曾因缓存拿到旧 CSS，误判修复无效）。
- **验证（CDP 禁缓存重测）**：
  - 返场逐帧 opacity：0 → 0.095 → 0.27 → 0.55 → 0.77 → 0.89 → 0.95 → 1（0.78s 非线性缓动），chrome 延迟跟进，不再是硬切。
  - 同一批帧角度全部均匀（OK）；暴力往返 6 次后仍 OK，`pox=66%`、`persp=450px` 稳定。
  - `node --check merged.js / reel.js` 通过；本地服务 HTTP 200。
- **经验**：
  - `display:none → block` 不会触发 CSS transition，必须用 `@keyframes` 才能拿到从 0 开始的淡入。
  - 返场等「反向再现」场景，应在元素不可见时静默把状态归到终态，再让用户看到；不要播反向中间态。
  - 验证 CSS 改动务必禁用 CDP 缓存或给资源加版本号，否则会拿到旧规则误判。

---

## 步骤 19：修复 ?intro=0 / hash 直链时正文偶发空白

- **问题**：调试入口 `?intro=0` 与带 hash/`?to=` 直链走 `closeIntro(null, true)` 的即时分支，该分支不经过 `intro-leaving` 里的 `.avi-rise → .avi-in` reveal，导致正文元素停在 `opacity:0` 等 avi.js 的 2.2s 兜底，偶发看到空白。
- **修复**：`merged.js` 把 `document.querySelectorAll(".avi-rise").forEach(add("avi-in"))` 提到 `finish()` 里，让所有路径（instant / reduce / 正常交接 / 返场）都必然解开 reveal。
- **验证（CDP 禁缓存）**：`?intro=0` 下 24 个 `.avi-rise` 全部带 `avi-in` 且 opacity>0.5，`.merged-main`/`.avi-worked` 均为 1；`#learn` 直链正常落位 y=2088、21/24 reveal 可见。JS 语法通过，服务 HTTP 200。
- **待用户提供**：用户预告将补充「自己的能力」材料，尚未给出。收到后再补入对应区块（详见对位清单），本轮不臆造内容。

---

## 步骤 20：飞书两份材料 + 图片 + 企业微信能力入库

- **用户指令**：读两个飞书链接（docx 带密码 A#666999、base 多维表格）及对应图片，放进网站；并补一条口述能力「通过第三方 Agent 打通企业微信，智能识别聊天记录，全自动数据留存」。要求用飞书 CLI 读取（非浏览器抓取）。
- **读材料（lark-cli，账号韩金已授权，token 自动刷新）**：
  - 文档 `docx/TwQ9dcFa...`：`docs +fetch --doc <url> --doc-format markdown --as user` → 《AI 落地：宠物团直播白皮书》（悖论矩阵），约 14KB 正文，含战绩、完整 SOP、提示词模板、直播伴侣配置。
  - 表格 `base/KuSTbXGp...`：`base +table-list` → 1 表 9 记录 → `+field-list` / `+record-list --format json`，含 9 场直播（2026-01-09~12，派星人高端宠物四小只）与逐场数据/截图附件。
  - **CLI 细节**：CLI 在 npx 缓存 `~/.npm/_npx/e59f17f2385b0c46/node_modules/@larksuite/cli/scripts/run.js`（v1.0.23，无 `+url-resolve`/`--output`，图片必须 `cd` 到目标目录用相对路径下载）。
- **图片**：`docs +media-download --token <file_token> --output ./name --as user` 批量下载文档 38 张 + base 36 张附件，共 74 张约 49MB，存 `assets/live-whitepaper/`（原始全量留档）。精选 4 张用 PIL 压缩为 webp 放 `assets/`：`live-room.webp`（直播画面+礼物特效）、`live-pet-hero.webp`（主角边牧）、`live-data.webp`（4.8万战报）、`live-console.webp`（中控台）。
- **入库（index.html）**：Cases 区新增两条——CASE 09「宠物 AI 团播·从零搭一套无人值守直播间」（背景/我做的/结果/方法资产/边界 + 4 图图集 + 标签，数据按白皮书与 base 实测口径，不编造）；CASE 10「企业微信 × 第三方 Agent·聊天记录智能留存」（按口述能力，标注边界不展开）。案例总数 8→10。
- **配套改动**：`merged.css` 新增 `.cf-gallery` 图集样式（首图跨两列、hover 微缩放、移动端两列）；`reel.js` 把一张车轮卡（原门店外观 → AI 团播）target 改指向 `#case-pet-live`；未动图片原始留档与其余案例。
- **验证**：JS 语法、10 案例 id、5 张 webp 存在、服务 HTTP 200；CDP（禁缓存）确认 CASE 09 展开、4 图 naturalWidth 正常、body 无横向溢出、车轮卡 href=#case-pet-live，截图视觉通过。
- **待办**：二维码 `wechat-qr.webp` 已生成但未放入页面（避免首页二维码太抢），如需要可加进 contact 区。

---

## 步骤 21：上线 hanjin.site（GitHub Pages）+ 全站换真人头像

- **用户指令**：结合现有 hanjin.site 仓库迭代上线（GitHub Pages 页部署）；全站统一替换歪头 AI 头像为用户给的真人正脸照（可裁切）；"以当前这个为准"确认以 v2 单页版为线上首页。
- **基准判定**：v2 单页版（用户所有具体迭代指令——换头像/加飞书素材/合成一个站——都指向 v2，且歪头 AI 图只在 v2 里）。线上旧电影感版留 git 历史可回滚。
- **头像**：新照 1769×1542 → PIL 裁 1020×1020 居中 → 800×800 `assets/avatar.jpg`（全站所有引用都指向这一个文件，FAB/车轮卡/案例页/JSON-LD 自动全换）；og-cover.jpg 用 New 照重做（1200×630 左文右图）。旧 AI 图备份 `assets/_backup_ai_avatar/`。
- **迁移**：v2 顶层文件提根覆盖 index.html；`v2/assets/` 合并进根 `assets/`（fonts/speaking 无同名冲突，38 个引用零断链）；旧版首页+配套 css/js 备份到 `_legacy-cinematic/`（本地，未推）。
- **.gitignore**：排除 v2/ output/ _legacy-cinematic/ assets/live-whitepaper/(49MB) assets/_backup_ai_avatar/ assets/generated/ .DS_Store。
- **上线**：84 文件暂存零大文件 → commit `ca304d4` → `git push origin main`（成功，23ae409..ca304d4）。
- **线上验证**：hanjin.site HTTP 200、标题=v2、10 案例、avatar.jpg/og-cover.jpg/live-*.webp/merged.js/reel.js 全 200；CDP（本地根路径）零断图、无溢出、FAB 头像 800px 真人照。GitHub Pages 构建有约 30s 延迟，首次检查旧版属正常。
- **经验**：GitHub Pages push 后需等约 30s 构建再验；线上头像/资源全指向单一 `assets/avatar.jpg`，换一张文件即可全站生效。

---

## 步骤 22：图片去重 + 剩余 AI 头像清除 + RPA 补全 + 多设备 UI 终检

- **用户指令**：尽可能不要让重复种类图片反复出现；最后一次检查手机访问、UI、不同设备适配；核对 RPA 能力有无遗漏；最后总检查。
- **图片去重**：审计主站 `index.html` 与 `reel.js` 图片引用。保留 `avatar.jpg`（真人本人，是品牌锚点，车轮/案例/JSON-LD 共用一张属正常），把 Reel 车轮里与正文重复的三张换掉：
  - `pet-grooming.webp` → `store-kitten.webp`（门店日常）
  - `work-beilun.webp` → `store-catwall-2.webp`（门店实拍，外链官网）
  - `speaking/talk-05.webp` → `speaking/talk-04.webp`（现场分享）
  - 一张车轮卡 `hero-store.webp` target 指向 `#case-pet-live`（AI 团播）。去重后正文与车轮不再撞图。
- **剩余 AI 头像清除**：复查发现除步骤 21 已换的 `avatar.jpg`/`og-cover.jpg` 外，仍有三张歪头 AI 图——`exec-portrait.webp`（车轮「出镜主讲」+案例页）、`hero-portrait.webp` / `door-portrait.png`（`index-editorial.html` 旧杂志首页）。全部用用户真人照按各自尺寸重裁替换，旧图备份 `assets/_backup_ai_avatar/`（gitignore 不推线上）。至此全站五张肖像零 AI 歪头图。
- **RPA 能力补全**：复提取 `/Users/hanjin/Downloads/韩金简历 2.pdf`，逐条比对网站。已覆盖：影刀 RPA、AI 客服 RPA（300+ 条/日、省 1 人）、门店补货 RPA、飞书多维表格/审批/自建应用、Agent + Python + RPA。发现遗漏「内部 PRA/RPA 机器工作流自动化，替其他部门解决重复劳动、提高效率」，补入 `index.html` stack 卡「自动化与开发」：`替其他部门搭机器工作流，解决重复劳动`，并加标签「内部办公自动化」。
- **多设备 UI 终检**：CDP `Emulation.setDeviceMetricsOverride` 模拟 mobile 390×844@3 / tablet 768×1024@2 / desktop 1440×960@1，禁用缓存。三端均 `scrollWidth==innerWidth`（无横向溢出）、`brokenImages=[]`、10 案例齐全、图集列数 mobile 2 / tablet 4 / desktop 4。截图发现并修复三处手机端竖排/挤压：
  1. logo 墙被挤成 2 列文字竖断 → `@media(max-width:640px)` 改 `.avi-logos{grid-template-columns:1fr}` + `.avi-logo{white-space:nowrap}` 横排。
  2. CASE 09 正文竖排（`.case-fold-body` 手机仍是 64px/220px 双列，`.cf-story` 宽 64px、`dd` 宽≈0）→ 手机端 `.case-fold-body{display:block}`、`.cf-story>div{display:flex}`、`.cf-story dd{flex:1 1 auto;min-width:0}`。复测 `.cf-story` 宽 314px、`dd` 宽 254px、高度从 1899px 降到 120px。
  3. CASE 04/05/06/07 标题竖排（480px 下 h3 仍在 grid-column:1 的 64px 列）→ 显式定位 `.cf-num{1/1}`、`.cf-open{3/1}`、`.case-fold summary h3{grid-column:2;grid-row:1;font-size:17px}`。复测 h3 宽 208px。
- **收尾**：JS 语法与本地服务全资源 200 复核通过；停止本地服务 `WyzR0u` 与 CDP 浏览器 `lRE82Q` 两个临时进程。本轮改动（reel.js / index.html / merged.css / 三张头像 / 本日志）待 commit + push 同步线上。
- **待办（外部依赖）**：4 个案例页 `case-ai-recruiting.html` / `case-laide-ai.html` / `case-lead-routing.html` / `case-replenishment.html` 仍缺自身现场照，需用户提供本人出镜素材；二维码 `wechat-qr.webp` 已生成未入页面（避免首页二维码太抢，用户需要可加 contact 区）。

---

## 步骤 23：修复导航栏米黄色带 + 返场车轮错位

- **用户指令**：①下滑后含 Build / Cases /「重看开场」的导航栏颜色与纯白页面不融入，且有方框感；②开场结束下滑进案例后再上滑返场，车轮轮播位置与动画结束时不一样（用户截图佐证）。
- **问题 1 根因（导航栏）**：`.merged-page .avi-nav` 用 `background:rgba(243,242,238,.9)`（米黄）+ `border-bottom:1px solid rgba(220,218,211,.75)`，页面是纯白 `#fff`，于是整条米黄色带横贯页面、底边一条实线切割；`.intro-replay` 另有 `1px dashed` 虚线下划线，叠加成「方方框框」。实测 navBg=`rgba(243,242,238,.9)` vs bodyBg=`rgb(255,255,255)`。
  - **修复**：背景改 `rgba(255,255,255,.86)`（与页面同色，保留 blur 分层）；`border-bottom:0`，改用 `::after` 渐隐发丝线（两端透明、中间 `rgba(17,17,16,.07)`），静止时完全融入、滚动压内容时仍可分层；`.intro-replay` 去掉虚线框，改纯文字 + 悬停变深。`.avi-nav` 是 `position:sticky`，本身建立定位上下文，`::after` 正常定位。
- **问题 2 根因（返场车轮错位）**：关键证据是卡片 `centerY`——开场结束时 16 张卡全部 `centerY=480`（视口垂直中心），返场后散成 `-198 ~ 1698`。排查发现 CSS 变量完全一致（tilt/roll 均 0、pox=66%、persp=450），但 `stageDisplay` 从 `grid` 变成 `block`。
  - `.reel-stage` 原始是 `display:grid; place-items:center` 让 ring（`width:0;height:0`）居中；而 `hero-mode / hero-returning` 用 `display:block!important` 覆盖 `intro-done` 的 `display:none` 时，把 grid 居中一并破坏 → ring 原点从舞台中心 (720,480) 掉到左上角 (0,0)，整个环被甩出视口，表现为「倾斜对角线」。
  - **修复**：`hero-mode / hero-returning` 下的 `.reel-stage` 单独恢复为 `display:grid!important; place-items:center`；`.reel-chrome` / `.reel-skip` 仍用 `display:block!important`。
- **验证（CDP 禁缓存）**：
  - 桌面 1440×960：开场结束 `centerY=480~480 spread=0`；**暴力往返 5 次**每次 `display=grid placeItems=center tilt=0 roll=0 pox=66% centerY=480~480 spread=0`，完全稳定。
  - 手机 390×844：开场 `565~566`、返场 `565~566`（spread=1 为亚像素舍入），一致；无横向溢出（scrollW=innerW=390）。
  - 导航栏：正文态 `bg=rgba(255,255,255,.86)`、`border-bottom=0px none`；返场态 `visibility:hidden opacity:0` 正确隐藏。截图确认米黄色带与方框感消失。
- **上线**：commit `db4fcf1`（仅改 `merged.css`，+29/-9）。push 遇 HTTP2 framing 错误 + 代理 `CONNECT tunnel failed, response 502`（curl 正常、git 隧道失败，直连不通），**间隔重试后成功**（`7e58ffc..db4fcf1`）。线上校验：返场 stage 为 `display:grid!important;place-items:center`、导航 `rgba(255,255,255,.86)`、`avi-nav::after` 存在、旧米黄底与虚线框均已消失，homepage/merged.css 均 200。
- **经验**：①`display:none → block` 覆盖时必须还原元素原本的 display（grid/flex 的居中/对齐会一并丢失），这是「返场后位置不同」的典型陷阱；②判断 3D 错位先比对卡片的 `centerY` / `getBoundingClientRect`，比只看 CSS 变量更快定位；③git push 遇 HTTP2 framing 错误用 `git -c http.version=HTTP/1.1` 降级，代理 502 则间隔重试。

---

## 当前状态

- 阶段：**首页已合并为单页版，开场到正文是非线性无缝转场；Build 区已精简**。向下滑 / 卡片 / Skip 都会让横向车轮加速拉远、开场标题先退场、正文随后淡入，最后才收起开场层；没有硬切和双标题闪回。横向卡片车轮持续缓慢自转，每张卡定位到具体案例/区块。与开场重复的 Hero / brief / 图片 case 卡已删除；正文从 WORKED WITH + 数据 + 履历开始，Learn / Cases / Contact 仍在同一页（Brand 区块已按用户要求移除）。视觉统一为白底极简 + 蓝/红强调线。
- 当前首页：`v2/index.html`（单页合并版，约 44 KB）。
- 保留的独立旧页（不删，作为备份/深读入口）：
  - `index-editorial.html`：杂志风旧版首页
  - `brand.html`：Avi Brand 独立页
  - `brands.html`：合作实录独立页
  - `reel.html`：Reel 开场独立演示页
  - `case-*.html` ×7：完整案例长页（单页版折叠内容是它们的摘要，数字口径一致）
- 本轮新增 / 修改：
  - 新增 `merged.css`、`merged.js`
  - 重写 `index.html`
  - 改 `reel.js`：单页模式分支 + 横向案例卡 + 信息卡 + 持续慢速自转 + 卡片精准定位 + 纵向滚轮让位给页面滚动
  - 改 `reel.css`：横向卡尺寸、信息卡样式、移动端舞台下沉
  - 改 `merged.css` / `index.html`：白底极简主题与向下滑动提示
  - 改 `merged.js`（步骤 10）：自定义 easeInOutCubic 滚动 `animateScrollToY` + 修复 `setTimeout` 时间戳 bug + `closeIntro` 提前解除 `.avi-rise`
  - 改 `merged.css`（步骤 10）：横向裁剪挪到 `html`，`body.merged-page{overflow:visible}` 修复 body 滚动容器
  - 重启 8765 预览服务（此前已停止，`HTTP 000` → `HTTP 200`）
  - 备份 `_backup/pre-merge/`（11 个合并前文件）
- 未改：`style.css`、`app.js`（继续保留成熟底层交互）；`avi.css` / `avi.js` / `brand.css` / `brands.css` 只被复用，未破坏。
- 调试入口：
  - `?intro=1` 重播开场；`?intro=0` 跳过开场；`?snap=deal` 发牌中间态；`?snap=hero` 展开终态。
  - `?to=brand|learn|cases|contact` 直接落位（截图/弱环境验证用）。
- 待办 / 可选：
  - 若后续要彻底下线子页，可在确认单页版稳定后再处理 `case-*.html` / `brand.html` / `brands.html`；目前保留为深读与历史备份。
  - 案例页 4 个缺现场照页面若补图，仍须使用本人出镜的讲师 / 工作照并明确标注，不可用无关图冒充现场。
  - 无头截图验证注意 500px 最小视口限制；移动端用 ≥520px 或 CDP 设备模拟。
