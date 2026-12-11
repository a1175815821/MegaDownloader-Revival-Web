# MegaDownloader-Revival-Web

**Language**: **English** · [中文](#中文)

## English

The official landing page for MegaDownloader Revival — updated for 2.6.8, a systematic fix round covering Reset semantics, extraction rollback, subscription conflict isolation, unified public subfile link parsing and restored streaming library management. Static files, no build step.

Cloudflare deployment is configured in `wrangler.jsonc`. `.assetsignore` lists the public website files, excluding development dependencies, tests, and local working data from uploads.

🌐 Live site: https://megadownloader-revival-web.a1175815821.workers.dev/ (hosted on [Cloudflare Workers](https://workers.cloudflare.com/), auto-deploys on push to main)

> ⭐ Like the project? Please Star the main repo: **[a1175815821/MegaDownloader-Revival](https://github.com/a1175815821/MegaDownloader-Revival)** — downloads and issues live there too; this repo hosts the site only.

### Main repo shortcuts

- 🏠 Main repo: https://github.com/a1175815821/MegaDownloader-Revival
- ⬇️ Download latest: https://github.com/a1175815821/MegaDownloader-Revival/releases/latest
- 🐞 Report issues: https://github.com/a1175815821/MegaDownloader-Revival/issues

### Local preview

```bash
python -m http.server 8471
# open http://127.0.0.1:8471/
```

Site data (stable version, release date, package sizes, download links, download counts, stars) syncs at runtime from the main repo's GitHub API. Counts are checked every 5 minutes while the page is visible; release metadata is cached for 6 hours. The download total sums GitHub Release asset downloads across all pages, including prereleases, rather than clicks on this website. The changelog cards are curated historical highlights.

Successful values are saved per field. Failed or rate-limited requests keep the last successful value and show an update status; a first visit without data shows `--`, never a built-in snapshot. The page retries while open and rechecks expired data when returning to the tab. GitHub's public API may itself cache counts, so this is not an instantaneous counter.

### The 2.6 workbench section

`#workbench` is a hands-on recreation of the 2.6 interface, not a screenshot. Seven tour entries switch the simulated window between:

| Tour entry | What it demonstrates |
| --- | --- |
| One window, two steps | Paste links (step 1) → file selection (step 2); the “parse and pick files” button advances the demo |
| File tree · tri-state | Click any row or checkbox to tick it; folder checkboxes recompute to checked / partial / empty and the selected file count and size follow |
| Ctrl+F task search | Types into a real input; rows filter live on package name, filename and path, `Esc` clears and restores the queue |
| Scheduled downloads | Shows the daily window, cross-midnight / pause-at-end / restart-persistence toggles and the next-run strip |
| Cloud drive | Browse a signed-in drive, tick rows to update the selected count, and see files already queued |
| Cloud subscriptions | Toggle extension filters and queue mode, then run “Check now” to watch a scan finish and a new file join the list |
| Public share subscriptions | Switch between follow-new and backfill, pick anonymous or an account, and subscribe — the added count and toast follow |

The panel is decorative only: nothing is downloaded, stored, or sent anywhere. All text is bilingual and the whole section degrades to a static layout with `prefers-reduced-motion`.

### 2.6.8 release content and native screenshots

Curated copy follows the main repository's [v2.6.8 release](https://github.com/a1175815821/MegaDownloader-Revival/releases/tag/v2.6.8) (2026-12-11). The page covers the eight user-visible fixes, the unified Reset / retry rule, extraction rollback and shutdown-safe resume, subscription conflict isolation, unified public subfile link parsing and the restored streaming library, with 2.6.7 / 2.6.6 / 2.6.5 kept as shorter cards and 2.6.4 / 2.6.3 / 2.6.0 in the compact grid. The 2.6 interactive demo remains an illustration of the workbench features, including public-share subscriptions.

The bundled images come unchanged from the v2.6.8 tag's `docs/screenshots/` directory; that tag still ships the 2.6.6 captures because the visible windows did not change. These are native WinForms windows with demonstration data in Simplified Chinese, not live downloads or real accounts.

| Website file in `assets/img/` | Main repository source |
| --- | --- |
| `workbench-dark.png` / `workbench-light.png` | `main-dark.png` / `main-light.png` |
| `mega-drive.png` | `mega-drive.png` |
| `mega-account.png` | `mega-account.png` |
| `preflight.png` | `preflight.png` (light theme only) |
| `settings-dark.png` / `settings-light.png` | `settings-dark.png` / `settings-general.png` |

The gallery follows the site theme, falls back to the available image, hides missing slots, and links to each full-size image. Source images retain their original dimensions. Release-versioned asset URLs refresh existing browser caches. When refreshing a release, update the curated bilingual copy, imported captures, share card and sitemap together; download versions and counts continue to come from the API.

Regenerate the 1200×630 share card with `npm run generate:og` after updating `scripts/generate-og.cjs`. It renders local HTML and the bundled workbench capture using the existing Playwright dependency; it needs no network access or production build step.

### Browser regression checks

The production site still needs no build step. Tests use Node.js 18+ and Playwright:

```bash
npm ci
npx playwright install chromium
npm test
```

To use an installed Chrome instead, set `PLAYWRIGHT_CHANNEL=chrome` before running the tests, or set `PLAYWRIGHT_EXECUTABLE_PATH` to its full executable path. Both options also work for share-card generation. The tests mock GitHub responses and cover cache reloads, failed requests, pagination, zero counts, refresh timers, language changes, themes, the workbench demo interactions, native screenshots, mobile navigation, keyboard tabs, offscreen/hidden-page animation suspension and unavailable browser APIs. Set `LIVE_GITHUB=1` to also run the optional live API smoke check. Layout screenshots are saved under `test-results/`.

### Repo layout

| File | Purpose |
| --- | --- |
| `index.html` | markup only — structure and copy |
| `assets/css/style.css` | all styles (design system, components, workbench demo, motion) |
| `assets/js/main.js` | all logic (i18n, theme, GitHub sync, canvas FX, live demo, workbench tour, screenshot probes) |
| `assets/img/` | bundled 2.6.6 native captures, still current in 2.6.8 — see the source mapping above |
| `og.png` | 1200×630 share card used by the `og:image` / `twitter:image` tags |
| `scripts/generate-og.cjs` | local HTML renderer for the share card (not uploaded) |
| `_headers` | security & cache headers (CSP allows Google Fonts + api.github.com, images are same-origin) |
| `robots.txt`, `sitemap.xml` | crawler hints |

### Site highlights

- Dark/light themes (system-following + manual), zh/en bilingual (browser detection + toggle), mobile section navigation and keyboard-operable workbench tabs
- Live GitHub sync: stars / total downloads (5-minute checks), latest stable version / package metadata (6-hour cache), last-successful-data fallback
- Interactive 2.6 workbench recreation: two-step add, tri-state file tree, live task search, schedule panel, cloud-drive browsing, cloud subscriptions and public-share subscriptions
- 2.6.8 fix highlights: Reset keeps resume progress, deleting an extracting task rolls back, one subscription conflict no longer stalls the round, and public subfile links parse through one path
- 2.6.7 performance figures: completion verification 3.64 s → 0.20 s for 512 MiB and about 139 → 553 MB/s batch AES decryption, taken from the release notes; the page links to the release for measurement context.
- Pure-canvas FX: particle network with download beams, live demo download window (3D tilt, throughput graph, quota countdown), decrypt-style headline
- 2.6.8 release highlights and native screenshot gallery, `prefers-reduced-motion` fully respected, mobile sticky download bar, JSON-LD structured data

Decorative canvas and demo updates stop outside the viewport or while the page is hidden; active canvas loops are capped at 30 FPS, pointer glow stops after settling, and scroll work is batched per frame.

### License

[MIT](LICENSE)

## 中文

MegaDownloader Revival 的官网落地页 —— 已同步 2.6.8 的系统性修复：重置保留断点、删除解压任务回滚、订阅冲突隔离、公开子文件链接统一解析，以及恢复的流媒体库管理。纯静态文件，无构建步骤。

Cloudflare 部署配置见 `wrangler.jsonc`。`.assetsignore` 指定公开站点文件，开发依赖、测试和本地工作数据不会上传。

🌐 线上地址：https://megadownloader-revival-web.a1175815821.workers.dev/（[Cloudflare Workers](https://workers.cloudflare.com/) 托管，push 到 main 自动部署）

> ⭐ 觉得项目不错请 Star 主仓库：**[a1175815821/MegaDownloader-Revival](https://github.com/a1175815821/MegaDownloader-Revival)** —— 下载、提 Issue 也都在那边，本仓只放站点。

### 主仓库直达

- 🏠 主仓库：https://github.com/a1175815821/MegaDownloader-Revival
- ⬇️ 下载最新版：https://github.com/a1175815821/MegaDownloader-Revival/releases/latest
- 🐞 反馈 Issue：https://github.com/a1175815821/MegaDownloader-Revival/issues

### 本地预览

```bash
python -m http.server 8471
# 打开 http://127.0.0.1:8471/
```

站点数据（稳定版本号、发布日期、包大小、下载链接、下载量、Stars）运行时从主仓库 GitHub API 同步。页面可见时每 5 分钟检查统计数据，版本元数据缓存 6 小时。累计下载汇总所有分页中的 GitHub Release 附件下载次数（含预发布版本），不统计官网按钮点击。更新日志卡片为人工精选的历史版本记录。

各项数据分别保存成功结果；接口失败或触发限流时保留上次成功值，并显示更新状态。首次访问且没有可用数据时显示 `--`，不使用固定快照。页面保持打开时会重试，返回标签页时会检查过期数据。GitHub 公共接口自身也可能存在缓存，因此不是瞬时计数。

### 2.6 工作台演示区

`#workbench` 是 2.6 界面的可交互仿真，不是截图。左侧七条导览会把右侧窗口切到不同状态：

| 导览 | 演示内容 |
| --- | --- |
| 一个窗口，两步完成 | 粘贴链接（第 1 步）→ 选择文件（第 2 步），点「解析并选择文件」进入下一步 |
| 文件树 · 三态勾选 | 点整行或勾选框切换；目录自动在「全选 / 半选 / 未选」之间重算，底部已选文件数与总大小实时更新 |
| Ctrl+F 任务搜索 | 真实输入框，按包名 / 文件名 / 路径实时过滤；`Esc` 清空并恢复队列 |
| 定时下载 | 展示每日时段、跨午夜 / 到点暂停 / 重启沿用开关与「下次启动」提示 |
| 云盘浏览 | 登录后的云盘目录、面包屑与搜索；点行切换勾选，底部已选数量实时更新，并标出已在队列中的文件 |
| 云盘订阅 | 扩展名与入队方式可切换；点「检查新增」跑完扫描，列表里新文件滑入，计数与提示同步更新 |
| 公开分享订阅 | 切换「只跟新增 / 补齐已有」与匿名 / 账号身份，点「订阅此目录」；本次加入数量与提示同步更新 |

演示不下载、不存储、不上传任何内容。文案中英双语，`prefers-reduced-motion` 下退化为静态布局。

### 2.6.8 版本内容与原生截图

精选内容依据主仓库 [v2.6.8 发布说明](https://github.com/a1175815821/MegaDownloader-Revival/releases/tag/v2.6.8)（2026-12-11），覆盖 8 个用户可感知问题的修复、重置 / 重试统一语义、解压回滚与关机续解、订阅冲突隔离、公开子文件链接统一解析与恢复的流媒体库管理，并保留 2.6.7 / 2.6.6 / 2.6.5 的简要卡片，以及 2.6.4 / 2.6.3 / 2.6.0 的紧凑卡片。2.6 交互演示继续展示工作台基础功能，包括公开分享订阅导览。

站内图片原样取自主仓库该标签的 `docs/screenshots/`；该标签仍沿用 2.6.6 的截图，因为窗口本身没有可见变化。截图使用原生 WinForms 窗口及简体中文示例数据，不涉及真实下载或真实账号。

| 网站 `assets/img/` 文件 | 主仓库来源 |
| --- | --- |
| `workbench-dark.png` / `workbench-light.png` | `main-dark.png` / `main-light.png` |
| `mega-drive.png` | `mega-drive.png` |
| `mega-account.png` | `mega-account.png` |
| `preflight.png` | `preflight.png`（仅浅色） |
| `settings-dark.png` / `settings-light.png` | `settings-dark.png` / `settings-general.png` |

图库跟随网站主题，缺图时使用可用的另一张或隐藏该位置，可点击查看原图；图片保留原始尺寸，通过版本化资源地址刷新浏览器缓存。下次同步版本时一起更新中英文精选文案、截图、分享卡与站点地图；下载版本及统计继续从 API 获取。

更新 `scripts/generate-og.cjs` 后，运行 `npm run generate:og` 重新生成 1200×630 分享卡。脚本通过已有 Playwright 依赖渲染本地 HTML 和工作台截图，不需要联网，生产网站仍无需构建。

### 浏览器回归测试

生产网站仍无需构建。测试需要 Node.js 18+ 和 Playwright：

```bash
npm ci
npx playwright install chromium
npm test
```

也可以设置环境变量 `PLAYWRIGHT_CHANNEL=chrome`，或用 `PLAYWRIGHT_EXECUTABLE_PATH` 指定已安装浏览器的完整路径；两种方式同样适用于分享卡生成。测试模拟 GitHub 响应，覆盖缓存刷新、请求失败、分页、零计数、定时同步、语言和主题切换、工作台演示交互、原生截图、手机导航、键盘导览、离屏和后台页面暂停动效，以及浏览器 API 不可用的降级情况。设置 `LIVE_GITHUB=1` 可额外运行真实接口检查。布局截图保存在 `test-results/`。

### 仓库结构

| 文件 | 用途 |
| --- | --- |
| `index.html` | 纯标记（结构 + 文案） |
| `assets/css/style.css` | 全部样式（设计系统 / 组件 / 工作台演示 / 动效） |
| `assets/js/main.js` | 全部逻辑（双语 / 主题 / GitHub 同步 / Canvas 特效 / 仿真演示 / 工作台导览 / 截图探测） |
| `assets/img/` | 已包含 2.6.6 原生截图，2.6.8 仍沿用，来源映射见上表 |
| `og.png` | 1200×630 分享卡，供 `og:image` / `twitter:image` 引用 |
| `scripts/generate-og.cjs` | 分享卡的本地 HTML 渲染脚本（不上传） |
| `_headers` | 安全与缓存响应头（CSP 放行 Google Fonts 与 api.github.com，图片同源） |
| `robots.txt`、`sitemap.xml` | 爬虫提示 |

### 站点亮点

- 深/浅双主题（跟随系统 + 手动切换）、中英双语（浏览器检测 + 手动切换）、手机章节导航与键盘工作台导览
- GitHub 同步：Stars / 累计下载每 5 分钟检查，最新稳定版本与包信息缓存 6 小时，失败保留上次成功数据
- 2.6 工作台交互仿真：两步添加、文件树三态勾选、实时任务搜索、定时下载面板、云盘浏览、云盘订阅、公开分享订阅
- 2.6.8 修复亮点：重置保留断点、删除解压任务回滚、单个订阅冲突不再拖垮整轮、公开子文件链接统一解析
- 2.6.7 性能数据：512 MiB 完成校验 3.64 秒 → 0.20 秒，批量 AES 解密约 139 → 553 MB/s，均取自发布说明，页面附发布链接说明测量范围
- 纯 Canvas 特效：粒子网络 + 下载光束流星、3D 倾斜仿真下载窗口（吞吐曲线 / 配额倒计时）、解密式标题动画
- 2.6.8 精选更新与原生截图图库；完整支持 `prefers-reduced-motion`；移动端常驻下载条；JSON-LD 结构化数据

Canvas 与演示离开视野或页面隐藏时暂停刷新；持续绘制最高 30 FPS，光标光晕到位后停止，滚动计算按帧合并。

### License

[MIT](LICENSE)
