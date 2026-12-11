# Ambient light for Bilibili

![扩展图标](extension/icons/128.png)

让 B 站桌面视频和直播的色彩延伸到画面周围。所有图像处理都在本机进行。扩展使用 Manifest V3 和原生 JavaScript，没有第三方运行依赖。

## 安装与使用

[Chrome 应用商店](https://chromewebstore.google.com/detail/ambient-light-for-bilibil/inmkpmcmgnhbljonlgacogfbffdcckjj) · [Microsoft Edge 加载项](https://microsoftedge.microsoft.com/addons/detail/fhdfccdfkecapkgldeifoplbjoccnjak) · [Firefox 附加组件](https://addons.mozilla.org/zh-CN/firefox/addon/ambient-light-for-bilibili/)

各商店独立审核，实际版本以商店页面为准。也可下载 [GitHub 发行版 0.5.11](https://github.com/tosya301/ambient-light-for-bilibili/releases/tag/v0.5.11)。

- **Chrome 111+ / Edge**：下载并解压，在扩展管理页打开开发者模式，选择「加载已解压的扩展」，然后刷新 B 站页面。[Chromium 包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.11/Ambient-light-for-Bilibili-0.5.11-chromium.zip)
- **Firefox 桌面版 140+**：下载并解压，在 `about:debugging#/runtime/this-firefox` 选择「临时载入附加组件」，再选择解压目录内的 `manifest.json`。这是未签名的临时包，完全退出并重启 Firefox 后需要重新载入。[Firefox 包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.11/Ambient-light-for-Bilibili-0.5.11-firefox.zip)
- **匹配源码**：解压后依照 `BUILDING.txt` 离线构建两个浏览器包。[源码包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.11/Ambient-light-for-Bilibili-0.5.11-source.zip)

直接使用本仓库源码时，Chrome / Edge 可以加载 `extension/` 目录。Firefox 请用下方命令构建专用包，勿加载 Chromium 的 manifest。普通持久安装请使用签名商店版。参见 [Mozilla 临时安装说明](https://extensionworkshop.com/documentation/develop/temporary-installation-in-firefox/)。

点击页面右下角的小电视按钮或工具栏扩展图标打开设置，阅读本地处理说明并明确同意后才会开启。可在“更多”撤回同意并停止处理。默认快捷键为 **Alt+Shift+A**；可在浏览器的扩展快捷键设置中调整。更新时替换同一目录内的文件，再重新加载扩展并刷新页面，以保留扩展 ID 和设置。

## 0.5.11 · 直播弹幕、暂停同步与设置修复

- 直播密集弹幕保留能正常显示的原生位置，避免首次排布和分批入场时挤到顶部。
- 点播优先跟随主播放器。滚出视野再暂停，返回后补画当前帧。光强为零时停止背景绘制，保留独立的去边检测和页面样式。
- 保存失败会保留错误提示。存储写满时，撤回同意可以通过移除同意记录完成。首次打开悬浮面板即可用 Esc 关闭。
- 关闭去边或切换视频后清除上次的裁切比例。清空评论标签时不再留下浅色方块。

历次版本变更见 [CHANGELOG.md](CHANGELOG.md)，各版的实测范围与商店历史见 [QA.txt](QA.txt)。

## 功能

- 随视频画面变化的柔和光效，提供柔和、影院、绚彩三个预设。
- 调整强度、30–400% 扩散、柔化、饱和度、平滑和 8–30 fps 采样上限。
- 设置面板中的山峦预览随参数变化；支持可切换的深色页面背景。
- 可选清晰全屏背景，仅普通点播模式生效，按比例铺满窗口，无模糊或旧帧叠加，默认关闭。
- 点播全屏的窄留白及稳定识别到源内上下黑边的外侧上下留白保持纯黑，不改视频画面。
- 宽屏模式可选上下黑边、左右黑边、纯色边框识别及等比例填充，四项默认关闭。
- 可选播放器圆角、阴影与点播玻璃控制栏。悬浮入口支持拖动，也可从设置中隐藏。

## 支持范围与限制

支持桌面端普通视频 `/video/` 和番剧 `/bangumi/play/`，包括使用 `/zh-Hans/`、`/zh-Hant/`、`/en/` 前缀的页面。稍后再看支持 `/list/watchlater/` 详情播放页。直播支持 `live.bilibili.com/数字房间号` 与 `live.bilibili.com/blanc/数字房间号`；不支持移动端或第三方嵌入播放器。Bilibili 页面更新或其他主题扩展可能影响显示。

去边仅在 Bilibili 宽屏模式启用，不在网页全屏或原生全屏裁切视频。全屏黑边保护只决定外侧是否投光，仍保留完整原画；复杂字幕、暗场或无法读取像素时可能保留光效。清晰全屏背景仅用于普通点播模式，背景采样最长边最高 1920 像素，主视频画质不变。不修改视频地址，不绕过受保护媒体或访问限制。

## 隐私与支持

扩展在同意并开启后，在本机临时处理当前视频画面以生成光效；宽屏去边与全屏黑边保护会分析低分辨率像素。默认关闭的清晰全屏背景仅在普通点播模式生成最长边最高 1920 像素的背景副本。画面及分析只保留在页面内存，设置仅保存在 `chrome.storage.local`。不上传视频，不读取 Cookie 或账号密码，也没有广告、统计或遥测服务。

| 发行渠道 | 发布者 | 支持邮箱 | 隐私政策 |
| --- | --- | --- | --- |
| Chrome Web Store | Deperenn | txim301@gmail.com | [Chrome 版政策](https://tosya301.github.io/ambient-light-for-bilibili/privacy-chrome.html) |
| Microsoft Edge Add-ons | TXIM301 | txim301@outlook.com | [Edge 版政策](https://tosya301.github.io/ambient-light-for-bilibili/privacy-edge.html) |
| [Firefox Add-ons](https://addons.mozilla.org/zh-CN/firefox/addon/ambient-light-for-bilibili/) | Deperenn | txim301@gmail.com | [Firefox 版政策源码](docs/privacy-firefox.html)，发行包内可离线查看 |

[项目与政策页面](https://tosya301.github.io/ambient-light-for-bilibili/)

## 开发与测试

```sh
npm test
npm run demo
```

运行后访问 `http://127.0.0.1:8765/demo/` 查看合成视频演示，访问 `/demo/settings.html` 查看设置界面。演示使用与扩展相同的代码，设置仅暂存内存，不代表浏览器宿主注入或商店安装验收。

发行打包需要 Node.js 18 或更高版本，可直接运行以下命令。

```sh
npm run package
# 或只生成 Firefox 包：
npm run package:firefox -- --out-dir dist-firefox
```

默认在 `dist/chromium/` 和 `dist/firefox/` 写出加载目录，并生成带版本与浏览器名称的 ZIP，以及可重现的 `-source.zip`。打包只白名单复制运行文件、MIT 许可证和 Firefox 内置隐私政策，排除演示、测试、调查截图及未使用的图标。不会改写源码 manifest。脚本拒绝覆盖已有发行目录或 ZIP，重复打包应通过 `--out-dir` 选择新的输出目录。

源码 ZIP 内的 `BUILDING.txt` 提供离线重现步骤。JavaScript、HTML 和 CSS 原样复制，仅生成 Firefox manifest。ZIP 使用固定时间、文件权限和顺序，因此相同源码得到相同归档内容。源码 ZIP 中保留隐私页来源和打包脚本，可作为 AMO 对应版本的审核材料。固定 Gecko ID 用于同一 AMO 条目的后续升级，版本号必须递增。不同浏览器的本地设置不会自动迁移。

### GitHub 发布约定

每次发布 GitHub Release（包括预发布）都要同时提供以下三个同版本文件。

- `Ambient-light-for-Bilibili-<版本>-chromium.zip`：Chrome / Edge 本地加载包。
- `Ambient-light-for-Bilibili-<版本>-firefox.zip`：Firefox 专用临时体验包。
- `Ambient-light-for-Bilibili-<版本>-source.zip`：可复现两个浏览器包的匹配源码。

从已验证的同一版本源码运行 `npm run package` 生成三份文件，核对 manifest 版本与 Release 标签一致。完成相应浏览器验证后一起上传。补发已有版本时复用该版本已验证的包或匹配源码，不能以更新中的源码覆盖旧版本产物。

上传后核对三份附件的版本、大小和 SHA-256，并检查公开下载链接。Release 说明、README 和项目网站须同时列出两个浏览器的下载方式。未签名 Firefox 包必须明确写明临时加载步骤、最低版本及重启后需要重载。商店审核状态单独记录，不把临时包称为已签名或已上架。取得签名的 `.xpi` 后可另行提供并明确区分。

```text
extension/    可加载的扩展源码与图标
scripts/      无依赖的多浏览器发行打包脚本
demo/         本地合成视频演示、界面预览及浏览器检查
tests/        Node 测试
docs/         GitHub Pages 项目与隐私政策页面
branding/     图标原图
```

## 项目说明

灵感来自 [Ambient light for YouTube](https://chromewebstore.google.com/detail/ambient-light-for-youtube/paponcgjfojgemddooebbgniglhkajkj)。本项目独立实现，与 Bilibili 或原扩展作者无隶属或合作关系。

本项目采用 [MIT 许可证](LICENSE)，Copyright (c) 2026 Deperenn。发行包包含许可与版权声明。图标原图保留 AI 生成来源凭证。
