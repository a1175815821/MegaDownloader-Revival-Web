# MegaDownloader Revival · Skypost

[官网](https://megadownloader-revival-web.a1175815821.workers.dev/) · [软件仓库](https://github.com/a1175815821/MegaDownloader-Revival) · [下载稳定版](https://github.com/a1175815821/MegaDownloader-Revival/releases/latest) · [反馈问题](https://github.com/a1175815821/MegaDownloader-Revival/issues) · [English](#english)

![MegaDownloader Revival 像素猫飞越海岸](og.png)

## 中文

这是 MegaDownloader Revival 的中英文静态官网。页面支持昼夜主题、交互演示、原生界面截图和常见问题搜索。所有插画、截图和字体均随站点发布，打开首页无需构建。

### 本地预览

在仓库根目录启动静态服务器，然后打开 [本地首页](http://127.0.0.1:8471/)。

~~~sh
python -m http.server 8471 --bind 127.0.0.1
~~~

### 更新内容

- 在 `index.html` 维护双语文案、精选更新和问答。更新版本时请检查首页版本条、精选记录与主仓库发布说明是否一致。
- `releases.js` 从软件仓库同步正式版、安装包信息和统计量。版本信息缓存 6 小时，下载量和 Star 数缓存 5 分钟。下载量统计所有公开发布页的附件，含预发布版本。请求失败时沿用最近一次成功的数据，首次离线时提供 GitHub 稳定版下载地址。
- `skypost.js` 管理站点交互，`preferences.js` 沿用旧版语言与主题设置。`demo.js` 的六个演示页共用一组模拟任务，关闭后重置。演示不连接真实账号或设备。
- `art/` 存放像素插画，`assets/img/` 保留原生软件截图。中文像素字体采用字形子集，修改标题后请检查新用字的显示效果。

### 测试和部署

~~~sh
npm ci
npx playwright install chromium
npm test
npm run generate:og
~~~

测试使用模拟的 GitHub 数据。生成分享图时，脚本从首页截取 1200 × 630 的日间画面并写入 `og.png`。如果已经安装浏览器，可用 `PLAYWRIGHT_CHANNEL` 或 `PLAYWRIGHT_EXECUTABLE_PATH` 指定。

推送到 `main` 会触发 Cloudflare Workers 自动部署。站点根目录由 `wrangler.jsonc` 指定，`.assetsignore` 控制发布范围，`_headers` 设置内容安全策略和缓存。新增文件时请同步检查发布清单。保留域名验证文件、`robots.txt` 和 `sitemap.xml`。

## English

This repository hosts the bilingual [MegaDownloader Revival website](https://megadownloader-revival-web.a1175815821.workers.dev/). The [application repository](https://github.com/a1175815821/MegaDownloader-Revival) hosts releases and issues.

Run the preview command above from the repository root. The site works without a build step. Set the language and theme in the header, explore the six interactive demo tabs or browse the native screenshots. Demo tasks live only in the open dialog.

Edit the copy, curated changelog and FAQ in `index.html`. The page checks GitHub for stable release metadata every six hours and refreshes counts every five minutes while visible. Totals include downloads of public prerelease assets. Failed requests retain the last successful data.

Use the test commands above to run the offline browser suite and regenerate `og.png`. The tests use Playwright with Chromium, or a browser selected through `PLAYWRIGHT_CHANNEL` or `PLAYWRIGHT_EXECUTABLE_PATH`. Pushes to `main` deploy to Cloudflare Workers. Check `.assetsignore` when adding public files.

## License

[MIT](LICENSE) · [Jersey 10](fonts/OFL.txt) · [Fusion Pixel 12px Proportional SC](fonts/OFL-fusion.txt)
