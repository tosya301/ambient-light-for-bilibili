# Ambient light for Bilibili

为 Bilibili 桌面播放页添加随视频变化的氛围光。当前源码版本 **0.5.10**。GitHub 下载见下方，各商店版本以商店页面为准。Manifest V3，原生 JavaScript，无第三方构建或运行时依赖。

![扩展图标](extension/icons/128.png)

## 0.5.10 · 播放器切换、弹幕与宽屏去边优化

- 切换视频后，旧播放器的事件不会再清空光效或触发多余绘制。支持简体中文、繁体中文和英文路径下的视频与番剧。
- 减少密集弹幕移动、评论区滚动和黑边检测的重复计算。修复播放器缩放时宽屏去边偏移，以及直播弹幕复用旧轨道的问题。
- 在多个标签页使用设置时，恢复默认偏好会保留最近的同意选择。修复了清晰背景预览隐藏后重新打开时可能不显示的问题。

[GitHub Release](https://github.com/tosya301/ambient-light-for-bilibili/releases/tag/v0.5.10)

- **Chrome / Edge**：下载并解压，在扩展管理页打开开发者模式，选择「加载已解压的扩展」，然后刷新 B 站页面。[Chromium 包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.10/Ambient-light-for-Bilibili-0.5.10-chromium.zip)
- **Firefox 桌面版 140+**：下载并解压，在 `about:debugging#/runtime/this-firefox` 选择「临时载入附加组件」，再选择解压目录内的 `manifest.json`。这是未签名的临时包，完全退出并重启 Firefox 后需要重新载入。[Firefox 包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.10/Ambient-light-for-Bilibili-0.5.10-firefox.zip)
- **匹配源码**：解压后依照 `BUILDING.txt` 离线构建两个浏览器包。[源码包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.10/Ambient-light-for-Bilibili-0.5.10-source.zip)

## 0.5.9：评论区透明与标签显示修复（历史正式版）

修复折叠回复“共 N 条回复，点击查看”的不透明底条。“UP主觉得很赞”等评论标签改为透明背景，文字颜色、字号和对齐与日期一致，避免在绚彩背景上出现突兀的色块；空标签占位保持不可见。展开楼中楼或翻页时，加载遮罩保持透明，并暂时隐藏旧回复以避免文字重叠。

2026-11-05：[GitHub 0.5.9](https://github.com/tosya301/ambient-light-for-bilibili/releases/tag/v0.5.9) 提供：[Chromium 包（Chrome / Edge）](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.9/Ambient-light-for-Bilibili-0.5.9-chromium.zip) · [Firefox 临时体验包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.9/Ambient-light-for-Bilibili-0.5.9-firefox.zip) · [匹配源码包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.9/Ambient-light-for-Bilibili-0.5.9-source.zip)。Chrome / Edge 解压后通过扩展管理页加载；Firefox 桌面 140+ 请在 `about:debugging#/runtime/this-firefox` 临时载入，完全退出并重启后需要重新载入。

- 关闭氛围光或撤回同意后恢复站点原样；不改变表情菜单、回复高亮及点击行为。
- 231 项 Node 测试、Chrome／Firefox 各 37 项评论回归通过；三个包通过 82 项校验，从匹配源码重建逐字节一致。本地 0.5.9 已在真实 Chrome B 站页面重载核验，用户确认修复。详见 [QA.txt](QA.txt)。
- 三个附件的匿名公开下载均返回 HTTP 200，完整字节、SHA-256 和 ZIP CRC 与本地包一致；见[公开下载记录](qa/release-0.5.9-public-download-verification.json)。
- manifest、设置面板及运行时版本统一为 0.5.9；不增加权限、依赖或数据传输。商店提交结果见下方。

- 2026-11-05 商店更新：Chrome 0.5.9 已提交审核（Pending review），审核通过后自动发布；Edge 0.5.9 为 In review；Firefox 0.5.9 为 Awaiting Review，匹配源码、中文版本说明和审核备注已保存。提交时三个商店的公开版均为 0.5.8。提交审核不代表新版已经公开上架。见[商店提交记录](qa/release-0.5.9-store-submission.json)。

## 0.5.8：密集点播弹幕稳定性修复（历史正式版）

修复密集点播弹幕被压到顶部，以及已有弹幕随其他弹幕进出而上下跳位的问题（[issue #3](https://github.com/tosya301/ambient-light-for-bilibili/issues/3)）。旧逻辑将原生弹幕的不同纵向位置当成互不重叠的整行反复挤排，密集时会将多条弹幕挤向顶边。0.5.8 保留原生密集轨道并固定活动弹幕的位置，只在需要时进行上下边界保护；继续保留原生字号、横向动画、圆角和底部控制栏避让。

2026-10-24：[GitHub 0.5.8](https://github.com/tosya301/ambient-light-for-bilibili/releases/tag/v0.5.8) 提供：[Chromium 包（Chrome / Edge）](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.8/Ambient-light-for-Bilibili-0.5.8-chromium.zip) · [Firefox 临时体验包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.8/Ambient-light-for-Bilibili-0.5.8-firefox.zip) · [匹配源码包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.8/Ambient-light-for-Bilibili-0.5.8-source.zip)。Chrome / Edge 包解压后，在扩展管理页开启开发者模式，选择「加载已解压的扩展」，再刷新 B 站播放页面；Firefox 须按下方临时加载步骤使用。

- 231/231 项 Node 测试通过，包括 58 项点播弹幕检查；同一回归集在 0.5.7 中有 7 项失败。
- Chrome 与 Firefox 使用本地合成媒体和生产代码，各通过 20 项密集弹幕动态检查、31 项普通／宽屏／网页全屏与柔和／影院预设组合检查，以及 11 项原生全屏与退出恢复检查。原生全屏通过真实界面进入，已有弹幕最大纵向漂移均为 0px。“影院”在这里指光效预设，与宽屏布局分别验证。
- Chrome 另通过 328 项画面比例、弹幕边界、去边、小窗及清理回归。三包通过 27 项校验，匹配源码独立重建三份 ZIP 的结果逐字节一致；不增加权限、依赖或网络传输。
- 报告者的浏览器、系统、扩展版本和视频仍未知，尚未在其原环境独立复现；本次真实 B 站页面未取得活动弹幕样本。未验证 Edge 宿主、Windows／Linux，以及签名扩展的安装或升级。
- 三份发行附件的匿名公开下载均返回 HTTP 200，大小、SHA-256、完整内容和 ZIP CRC 与已验证包一致；见[公开下载记录](qa/release-0.5.8-public-download-verification.json)。
- 2026-10-24 商店更新：Chrome 0.5.8 已提交审核（Pending review），审核通过后自动发布；Edge 0.5.8 为 In review；两者此次核验时公开版均为 0.5.7。Firefox 0.5.8 已通过审核并公开上架，匹配源码、版本说明与审核备注已保存。Chrome／Edge 提交审核不代表新版已公开上架；Firefox 上架不代表已实测签名安装或升级。见[商店提交记录](qa/release-0.5.8-store-submission.json)。

详细证据和范围见 [QA.txt](QA.txt)。本地检查入口：[密集弹幕动态测试](demo/danmaku-stability.html) · [完整播放器与模式测试](demo/danmaku.html)。

## 0.5.7：清晰全屏背景与全屏黑边保护（历史正式版）

新增默认关闭的「光效」→「清晰全屏背景」：普通点播模式下，将当前画面的背景副本按比例居中铺满窗口，无空间模糊、无旧帧叠加；背景采样最长边最高 1920 像素。主视频不裁切、不放大，已保存的扩散、柔化和平滑参数保留，关闭选项或切到宽屏、全屏、直播、小窗后恢复原光效。

全屏时，居中窄留白每侧不超过对应方向的 3% 即保持纯黑；外侧为上下留白、片源内也稳定识别到上下黑边时，同样停止外侧投光，允许黑带内有少量水印或字幕。保留源内黑边和完整画面，不改变原有宽屏去边规则。普通与宽屏点播还修复了固定光层遮罩在滚动时露出滞后黑底的问题。

- 2026-10-16：[GitHub 0.5.7](https://github.com/tosya301/ambient-light-for-bilibili/releases/tag/v0.5.7) 提供：[Chromium 包（Chrome / Edge）](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.7/Ambient-light-for-Bilibili-0.5.7-chromium.zip) · [Firefox 临时体验包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.7/Ambient-light-for-Bilibili-0.5.7-firefox.zip) · [匹配源码包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.7/Ambient-light-for-Bilibili-0.5.7-source.zip)。Firefox 包须按下方临时加载步骤使用。
- 最终功能源码通过 223/223 项 Node 测试。新功能及相关回归已在 Chrome 中使用生产脚本、本地合成视频检查；窄留白和片源黑边专项包含网页与原生全屏。后续水印与清晰背景组合检查未完成原生全屏重测，不将早期结果作为最终组合的全屏证明。详细证据与范围见 [QA.txt](QA.txt)。
- 三包通过 [48 项独立检查](qa/release-0.5.7-package-verification.json)，匹配源码独立重建的三份 ZIP 与发行包逐字节一致，权限未扩张。
- 三份附件的匿名公开下载均为 HTTP 200，大小、SHA-256、完整内容与 ZIP CRC 核对通过；见[公开下载核验记录](qa/release-0.5.7-public-download-verification.json)。
- 0.5.7 的该功能组合当时未验证真实 B 站重新加载扩展后的效果、Firefox／Edge 宿主、签名安装／升级或 Windows／Linux。黑边初次识别需连续确认；复杂字幕、暗场或像素读取限制可能延后识别并保留光效。
- 不增加权限、依赖或网络传输。GitHub 发布时尚未提交商店；用户随后授权更新三家商店，均复用已验证的同版发行包。
- 2026-10-16 商店更新：Chrome 0.5.7 已提交审核，状态 **Pending review**，保留审核通过后自动发布，提交时公开版为 0.5.6；Edge 0.5.7 为 **In review**，旧版 0.5.6 仍为 Live；Firefox 的 AMO 后台显示 0.5.7 **已通过审核且为上架版本**。Chrome 与 Edge 提交审核不代表新版已公开上架，Firefox 审核及上架状态也不代表已实测签名安装／升级；见[商店提交记录](qa/release-0.5.7-store-submission.json)。

## 0.5.6：直播悬停底栏圆角与白线修复（历史正式版）

修复鼠标划过直播画面或停在底栏时，黑色渐变重新露出尖角的问题；同时补齐普通与网页模式圆角边缘的细白线。只调整底栏背景的绘制，视频仍保持原来的 12px 圆角、尺寸与位置，播放按钮和向上展开的菜单保持可用。

- 2026-10-15：[GitHub 0.5.6](https://github.com/tosya301/ambient-light-for-bilibili/releases/tag/v0.5.6) 发布时设为最新正式版，提供：[Chromium 包（Chrome / Edge）](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.6/Ambient-light-for-Bilibili-0.5.6-chromium.zip) · [Firefox 临时体验包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.6/Ambient-light-for-Bilibili-0.5.6-firefox.zip) · [匹配源码包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.6/Ambient-light-for-Bilibili-0.5.6-source.zip)。
- 本地修复版通过 181/181 项 Node 测试；Chrome 与 Firefox 各通过 188/188 项生产代码合成场景检查，覆盖原生样式重写、控件重建、模式切换和关闭还原。Chrome 真实直播普通与网页模式中，已实际将鼠标停在底栏检查，用户随后确认修复完成。
- Firefox 本轮使用原生应用、本地合成媒体及当前生产源码验证；未验证签名安装／升级、真实 B 站 Firefox 页面或原生系统全屏。详细范围见 [QA.txt](QA.txt)。
- 三包通过 38 项独立检查，匹配源码可逐字节重建 Chromium、Firefox 与源码 ZIP。三份附件的匿名公开下载均返回 HTTP 200，大小、SHA-256、完整内容和 ZIP CRC 均与已验证本地包一致，GitHub 附件摘要一致；见[公开下载验证记录](qa/release-0.5.6-public-download-verification.json)。
- 保留 0.5.5 的弹幕稳定性与竖屏弹幕全宽修复，不增加权限或数据传输。
- 2026-10-15 商店更新：Chrome 0.5.6 已提交审核（Pending review，通过后自动发布），提交时公开版为 0.5.3.17；Edge 0.5.6 为 In review，提交时在线版为 0.5.4；Firefox 0.5.6 的 AMO 后台显示已通过审核且为上架版本。Chrome 与 Edge 提交审核不代表新版已公开上架，后续状态以各商店页面为准。

## 0.5.5：直播弹幕不再上下跳动，竖屏弹幕扩展为全宽（历史正式版）

修复直播弹幕在飘动时反复上下跳动的问题。新弹幕进入、旧弹幕离场或同轨出现高表情时，保留已经在屏幕上的弹幕纵向位置；继续保留原生字号、横向动画和上下安全边界。

直播文字弹幕，以及竖屏点播视频的弹幕，使用与横屏相同的播放器完整宽度，不再被限制在窄竖屏画面内。覆盖普通、宽屏和网页全屏模式；视频比例、圆角、装饰动画、系统通知与底部控制栏仍按实际画面处理。不新增权限或数据传输。

- 2026-10-15：[GitHub 0.5.5](https://github.com/tosya301/ambient-light-for-bilibili/releases/tag/v0.5.5) 发布时设为最新正式版，提供：[Chromium 包（Chrome / Edge）](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.5/Ambient-light-for-Bilibili-0.5.5-chromium.zip) · [Firefox 临时体验包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.5/Ambient-light-for-Bilibili-0.5.5-firefox.zip) · [匹配源码包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.5/Ambient-light-for-Bilibili-0.5.5-source.zip)。
- 本地修复版通过 179/179 项 Node 测试；Chrome 与 Firefox 使用本地合成媒体，各通过 100/100 项动态浏览器检查，另有 90/90 项 Chrome 集成检查通过。动态场景中旧版可复现跳动，修复版已有弹幕的最大纵向漂移为 0px。真实 B 站竖屏视频的普通、宽屏、网页全屏三种模式已核验，用户随后确认修复可用。
- Firefox 本轮使用生产脚本与本地合成媒体，未验证签名安装、升级或真实 B 站页面；原生系统全屏因浏览器未授予 Fullscreen API 而跳过，不计为通过。真实高密度直播及与 BewlyCat 同时启用的组合尚未专项复测。详细范围见 [QA.txt](QA.txt)。
- Chromium、Firefox 和匹配源码包通过 37 项独立检查，从源码包重新构建的三份 ZIP 均与原包逐字节相同。三份附件的匿名公开下载均返回 HTTP 200，大小、SHA-256、完整文件内容与 ZIP CRC 均核对通过，GitHub 附件摘要与已验证本地包一致；见[公开下载验证记录](qa/release-0.5.5-public-download-verification.json)。
- 本轮仅更新 GitHub，未提交 0.5.5 到扩展商店；下方商店状态均为附日期的历史记录。

## 0.5.4：直播画面边界与榜单底板（历史正式版）

直播观众／高能榜及大航海展开面板使用深色不透明圆角底板，避免后方页面内容透入。开启圆角后，普通与网页模式的 12px 圆角贴合实际视频画面；底部悬停遮罩和控制栏同步对齐画面的左右边及底边，保留按钮与上拉菜单交互。

直播弹幕、动画及系统通知层跟随实际画面边界。普通、网页和原生全屏模式中，普通弹幕整行及表情在上下安全范围内完整显示，保留原字号和横向动画。原生全屏继续沿用既有光效、画面尺寸及直角外观，仅增加消息边界约束。保留 0.5.3.17 已发布的烟灰磨砂评论栏及左右 16px 留白；不新增权限或网络传输。

- 2026-10-15：[GitHub 0.5.4](https://github.com/tosya301/ambient-light-for-bilibili/releases/tag/v0.5.4) 发布时设为最新正式版，提供 [Chromium 包（Chrome / Edge）](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.4/Ambient-light-for-Bilibili-0.5.4-chromium.zip)、[Firefox 临时体验包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.4/Ambient-light-for-Bilibili-0.5.4-firefox.zip) 和 [匹配源码包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.4/Ambient-light-for-Bilibili-0.5.4-source.zip)。三份附件的匿名公开下载均返回 HTTP 200，大小、SHA-256、ZIP CRC 与文件内容均通过核对，与已验证本地包一致；见[公开下载验证记录](qa/release-0.5.4-public-download-verification.json)。
- 172/172 项 Node 测试通过；Firefox 与内置浏览器各通过 120/120 项本地生产代码检查。Chrome 真实直播页面的圆角、底栏和榜单已核验；Firefox 使用本地合成媒体与生产代码检查，未验证签名安装或升级。详细范围见 [QA.txt](QA.txt)。
- 历史商店记录（2026-10-15）：Chrome 0.5.4 已提交审核（Pending review），审核通过后自动发布；Edge 0.5.4 已提交审核（In review），提交时在线版为 0.5.3.17；Firefox 0.5.4 的 AMO 后台显示已通过审核且为上架版本。Chrome 与 Edge 提交审核不代表新版已公开上架，后续状态以各商店页面为准。

## 0.5.3.17：烟灰磨砂评论栏（历史）

深色页面中的吸底评论栏改为烟灰色半透明磨砂底板，让底栏与周围氛围光衔接得更自然。底板上方使用 14px 圆角，输入框使用 9px 圆角，左右各留出 16px 空隙，避免头像和发布按钮紧贴边框；保留原生输入、聚焦与工具栏交互。仅在氛围光与深色页面背景启用时使用新样式，关闭后恢复原生外观，不支持背景模糊的浏览器使用不透明底色。

- [GitHub 0.5.3.17](https://github.com/tosya301/ambient-light-for-bilibili/releases/tag/v0.5.3.17)：[Chromium 包（Chrome / Edge）](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.3.17/Ambient-light-for-Bilibili-0.5.3.17-chromium.zip) · [Firefox 临时体验包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.3.17/Ambient-light-for-Bilibili-0.5.3.17-firefox.zip) · [匹配源码包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.3.17/Ambient-light-for-Bilibili-0.5.3.17-source.zip)。
- 2026-10-14：GitHub 0.5.3.17 发布时设为最新正式版。三份附件均通过匿名公开下载，大小与 SHA-256 和已验证的本地包一致；匹配源码可逐字节重建两个浏览器包。
- Chromium 与 Firefox 包使用同一版本功能源码，保留此前弹幕边界、圆角尺寸与评论滚动修复；不新增权限、采样循环或网络传输。
- 148/148 项 Node 测试通过；Chrome 与 Firefox 各通过 23/23 项本地生产代码评论组件检查，磨砂、圆角及左右留白已核对。Chrome 已在真实 B 站验证 0.5.3.17 吸底评论栏；Firefox 使用本地合成媒体与生产脚本验证，未验证签名安装或升级。详见 [QA.txt](QA.txt)。
- 历史记录（2026-10-14）：0.5.3.17 已提交三个商店。Chrome 为 Pending review，审核通过后自动发布；Edge 为 In review；两者此次提交时的公开版均为 0.5.3.16。Firefox 已通过审核，AMO 后台显示上架版本为 0.5.3.17。Chrome 与 Edge 的提交审核不代表新版已公开上架，后续状态以各商店页面为准。

## 0.5.3.16：弹幕画面边界修复（正式版）

弹幕渲染区域跟随当前视频实际画面，覆盖普通、宽屏和网页全屏模式。圆角、原生尺寸与宽屏去边继续保留；普通与固定弹幕的整行文字排入画面，顶部、底部不再截字，并避开控制条。高级与 BAS 弹幕在画面四边和圆角处裁切，不再在外围透明区域滚动。关闭扩展或撤回同意时恢复原生弹幕布局，不增加权限或网络传输。

本地验证入口：[弹幕边界测试](demo/danmaku.html)。测试使用生产代码、动画文本、Canvas 和互动弹幕，覆盖五种媒体比例、模式切换、去边、小窗及播放器重建。148 项 Node 测试、Chrome 与 Firefox 各 328 项弹幕检查通过；Chrome 原有 196 项比例／布局和 60 项小窗滚动检查通过。已加载的 Chrome 扩展在真实 B 站普通、宽屏和网页全屏均验证完整弹幕行位于画面内、控制条上方。Firefox 使用本地合成媒体与生产脚本，未验证签名安装或升级；详细范围见 [QA.txt](QA.txt)。

- [GitHub 0.5.3.16](https://github.com/tosya301/ambient-light-for-bilibili/releases/tag/v0.5.3.16)：[Chromium 包（Chrome / Edge）](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.3.16/Ambient-light-for-Bilibili-0.5.3.16-chromium.zip) · [Firefox 临时体验包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.3.16/Ambient-light-for-Bilibili-0.5.3.16-firefox.zip) · [匹配源码包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.3.16/Ambient-light-for-Bilibili-0.5.3.16-source.zip)。
- 2026-10-09：GitHub 0.5.3.16 已发布为最新正式版；三个附件均通过匿名公开下载，大小、SHA-256 与已验证发行包一致，匹配源码可逐字节重建浏览器包。
- 历史提交记录（2026-10-09）：0.5.3.16 已提交三个商店。Chrome 为 Pending review，审核通过后自动发布，当时公开版为 0.5.3.15；Edge 为 In review，当时在线版为 0.5.3.15；Firefox 为等待审核，匹配源码、中文发行说明和审核备注已保存。提交审核不代表 0.5.3.16 当时已公开上架。

## 0.5.3.15：圆角尺寸与评论滚动修复

- 小窗期间保留主播放器原有占位，停止用固定小窗的位置撑高页面，恢复正常评论区滚动。
- 方形、4:3 及更高的竖向比例保持原生尺寸；Mac 录屏和 16:10 保留较大画面与按钮区下移。
- 12px 圆角贴合实际视频画面，侧边留白继续透光；播放控件与视频去边独立处理。
- [GitHub 0.5.3.15](https://github.com/tosya301/ambient-light-for-bilibili/releases/tag/v0.5.3.15)：[Chromium 包（Chrome / Edge）](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.3.15/Ambient-light-for-Bilibili-0.5.3.15-chromium.zip) · [Firefox 临时体验包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.3.15/Ambient-light-for-Bilibili-0.5.3.15-firefox.zip) · [匹配源码包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.3.15/Ambient-light-for-Bilibili-0.5.3.15-source.zip)。
- Chrome 与 Firefox 各通过 196 项比例／布局／去边组合检查、60 项小窗滚动检查；101 项 Node 测试通过。Chrome 真实 B 站方形视频普通／宽屏尺寸与评论区滚动已验证，详细范围见 [QA.txt](QA.txt)。
- 2026-10-08：GitHub 0.5.3.15 发布时设为最新正式版；三份公开下载的大小与 SHA-256 均与已验证的正式包一致，匹配源码可逐字节重建浏览器包。
- 2026-10-08：0.5.3.15 已提交三家商店。Chrome 为 Pending review，审核通过后自动发布；Edge 为 In review；Firefox 为等待审核。此次提交时 Chrome 公开版为 0.5.3.12，Edge 0.5.3.14 已为 Live。提交审核不代表 0.5.3.15 已公开上架。2026-10-09 核实 Chrome 0.5.3.15 已为 Published，Edge 0.5.3.15 已为 Live；Firefox 后续提交见上方 0.5.3.16 记录。

## 0.5.3.14：高比例视频圆角布局修复

- 修复 Mac 录屏等较高比例视频开启圆角后，视频和发送栏覆盖下方点赞、投币、收藏、分享区域的问题。
- 保留较高比例视频自然增大的完整画面，为播放器外层补足实际超出的空间，让按钮区随内容自然下移。沿用已有圆角开关，不增加全局放大开关；普通 16:9 视频布局不变。
- 关闭圆角或氛围光、撤回同意、进入全屏时清理额外空间；同一播放器换回 16:9 视频时自动恢复，不累加高度。保留此前玻璃控制栏、圆角边缘与章节透明修复。
- [GitHub 0.5.3.14](https://github.com/tosya301/ambient-light-for-bilibili/releases/tag/v0.5.3.14)：[Chromium 包（Chrome / Edge）](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.3.14/Ambient-light-for-Bilibili-0.5.3.14-chromium.zip) · [Firefox 专用包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.3.14/Ambient-light-for-Bilibili-0.5.3.14-firefox.zip) · [匹配源码包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.3.14/Ambient-light-for-Bilibili-0.5.3.14-source.zip)。
- 历史提交记录（2026-10-08）：0.5.3.14 提交三家商店时，Chrome 为 Pending review（审核通过后自动发布），Edge 为 In review，Firefox 为等待审核；Chrome 与 Edge 当时的公开版为 0.5.3.12。后续 0.5.3.15、0.5.3.16 及当前版本记录见上方。
- Chrome 与 Firefox 各通过 118 项视频比例与布局专项检查、26 项既有圆角检查；85 项 Node 测试通过。Chrome 真实 B 站问题视频已验证普通和宽屏下按钮区正确顺延。范围见 [QA.txt](QA.txt)。

0.5.3.13 存在上述高比例布局回归，GitHub Release、附件和远程标签已删除；已安装的用户请更新到 0.5.3.15 或后续正式版。0.5.3.13 的圆角边缘与章节透明修复继续保留，历史验证和提交记录保存在 [QA.txt](QA.txt)。

## 0.5.3.12：玻璃控制栏、宽屏圆角与评论栏修复

2026-10-07：[GitHub 正式版已发布](https://github.com/tosya301/ambient-light-for-bilibili/releases/tag/v0.5.3.12)。Chrome 状态 Pending review（通过后自动发布），Edge 状态 In review；提交时两家商店公开版本均为 0.5.3.9。

在「画面」→「播放器外观」开启「玻璃控制栏」，即可将点播播放器底部的黑色渐变换成半透明磨砂底色。默认关闭；只模糊按钮后方的背景，进度条、文字、图标和设置菜单保留清晰度。支持普通、宽屏和播放器全屏；直播控制栏不受影响。关闭选项或氛围光即可恢复原有外观，设置保存于本机，不新增权限。

圆角开启后，普通与宽屏模式都保留 12px 圆角，只在网页全屏和原生全屏恢复直角，无需单独设置。

同时包含 0.5.3.11 的吸底评论栏修复：保留完整的不透明底板，避免后方评论文字和配图透进头像、输入框与工具栏；普通内联评论继续透光。验证范围见 [QA.txt](QA.txt)。

## Firefox 商店历史记录（2026-10-16）

**历史记录（2026-10-16）：Mozilla Add-ons 后台显示 0.5.7 已通过审核，且为当时的上架版本。** 同一份已验证的 Firefox ZIP 与匹配源码包已上传，中文版本说明和英文审核构建备注已保存并在新加载页面核对；在线校验为 0 错误、3 项 `Unsafe assignment to innerHTML` 警告。提交按 America/New_York 当地日期记为 2026-10-16，Mozilla 后台时间显示 Oct. 17。此次为商店后台提交与状态核对，未实测签名安装或升级；GitHub ZIP 仍为桌面 Firefox 140+ 未签名临时体验包，重启后需要重新载入。详见[商店提交记录](qa/release-0.5.7-store-submission.json)。

## Firefox 商店历史记录（2026-10-15）

**历史记录（2026-10-15）：Mozilla Add-ons 0.5.6 的后台显示已通过审核，当时上架版本为 0.5.6。** 匹配源码、中文版本说明和英文审核构建备注已保存；在线校验为 0 错误、3 项警告。普通安装见 [Firefox Add-ons 商店页面](https://addons.mozilla.org/zh-CN/firefox/addon/ambient-light-for-bilibili/)。GitHub ZIP 仍为 Firefox 140+ 未签名临时体验包，需要按下方步骤加载，重启浏览器后重新载入；本轮未验证签名安装或升级。

历史记录（2026-10-15）：0.5.4 的 AMO 后台显示已通过审核，当时上架版本为 0.5.4；匹配源码已上传，在线校验为 0 错误、3 项警告。0.5.5 未提交商店。

## Firefox 商店历史记录（2026-10-14）

**2026-10-14，Mozilla Add-ons 0.5.3.17 已通过审核，AMO 后台当时显示上架版本为 0.5.3.17。匹配源码、中文发行说明和英文审核备注已保存；本次在线校验为 0 错误、3 项警告。** 可通过 [Firefox Add-ons 商店页面](https://addons.mozilla.org/zh-CN/firefox/addon/ambient-light-for-bilibili/) 普通安装。发布者为 Deperenn，采用 MIT 许可证，面向 Firefox 桌面端 140 及以上版本，不声明 Android 支持。GitHub 下方 ZIP 仍为未签名临时体验包，商店通过审核不改变该 ZIP 的安装方式；本次未实测签名包安装或升级。

历史记录（2026-10-09）：0.5.3.16 已提交并等待审核，匹配源码、中文发行说明和审核备注已保存并刷新核对。当次在线校验为 0 错误、3 项已有警告。

历史记录（2026-10-08）：0.5.3.15 的 AMO 在线校验与本地 web-ext 校验均为 0 错误、3 项已有警告。Chrome 与 Firefox 各通过 196 项本地比例／布局／去边组合检查和 60 项小窗滚动检查；Firefox 当次结果来自生产代码与本地合成视频，不等同于真实 B 站或签名安装、升级验证。提交版本与验证范围详见 [QA.txt](QA.txt)。上传 0.5.3.15 后，AMO 已将 0.5.3.14 和 0.5.3.13 列为停用旧版；没有手动取消或删除这些 AMO 版本。GitHub 0.5.3.14 Release 与三份附件仍保留。

## Firefox 提前体验

使用 **Firefox 桌面版 140 或更高版本**。[下载 0.5.10 未签名临时体验包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.10/Ambient-light-for-Bilibili-0.5.10-firefox.zip)

1. 解压 `Ambient-light-for-Bilibili-0.5.10-firefox.zip`。
2. 在 Firefox 地址栏打开 `about:debugging#/runtime/this-firefox`。
3. 点击「临时载入附加组件」，选择解压目录内的 `manifest.json`。
4. 刷新 Bilibili 播放页面，从小电视按钮或工具栏扩展图标打开设置并开启氛围光。

**这是未签名的临时体验包，完全退出并重启 Firefox 后需要重新载入。** 下载 ZIP 本身不会完成普通安装，不要选择 Chromium 包或仓库原始 `extension/manifest.json`。无需关闭签名检查或其他安全设置。长期安装请使用 [Firefox Add-ons 商店页面](https://addons.mozilla.org/zh-CN/firefox/addon/ambient-light-for-bilibili/)。机制见 [Mozilla 临时安装说明](https://extensionworkshop.com/documentation/develop/temporary-installation-in-firefox/)。

## Firefox 桌面发行方式（自 0.5.3.10）

同一套功能源码分别生成 Chromium（Chrome/Edge）与 Firefox 发行包。Firefox 包使用 MV3 后台脚本、固定扩展 ID `ambient-light-for-bilibili@tosya301`，最低版本设为桌面 Firefox 140；不声明 Android 支持。权限仍为 `storage`，内容脚本站点仍限 `www.bilibili.com` 与 `live.bilibili.com`。Firefox 声明无数据传输，并附带可离线查看的内置隐私政策。

首个 0.5.3.10 的历史验证：Firefox 157.0.1 通过 9 组本地合成场景、136 项检查，76 项 Node 测试通过；临时扩展已在真实 B 站视频页和直播间轮播验证。原生容器全屏、快捷键、工具栏入口与内置隐私政策已检查。后续版本的审核状态与签名安装、升级的验证范围，详见 [QA.txt](QA.txt)。

使用下方打包命令生成两个发行包；原始 `extension/manifest.json` 保持 Chromium 入口，不能直接作为 Firefox 包使用。Firefox 发行 ZIP 需经 Mozilla 签名后用于普通用户安装，本地开发可在 `about:debugging#/runtime/this-firefox` 临时加载生成目录中的 `firefox/manifest.json`，重启浏览器后临时扩展会移除。

## 0.5.3.9 正式版：播放器圆角与阴影

「画面」页新增「播放器外观」：YouTube 同款圆角开关，以及 0–100% 的边框阴影滑块。两项默认关闭，保留已有外观；0% 完全关闭阴影，设置保存于本机，切换光效预设不会重置。

2026-10-05 实测 YouTube 桌面直播页 `#ytd-player`：普通模式 `border-radius: 12px; overflow: hidden`，影院模式恢复 0px。B 站普通视频、稍后再看和直播使用相同的 12px 圆角；宽屏恢复直角，网页／原生全屏撤去圆角与阴影，退出后恢复。阴影只围绕画面区，不包含发送栏、主播顶栏或聊天框；不缩放、拉伸或淡化视频。

启动本地服务器后，可打开 [直播预览](http://127.0.0.1:8768/demo/live.html) 或 [视频预览](http://127.0.0.1:8768/demo/index.html)，开启氛围光，在「画面」调整这两项。支持运行「圆角与阴影自检」。正式安装包见 [GitHub 0.5.3.9](https://github.com/tosya301/ambient-light-for-bilibili/releases/tag/v0.5.3.9)，验证记录见 [QA.txt](QA.txt)。

2026-10-05：0.5.3.9 已发布 GitHub；Chrome 与 Edge 商店均已提交审核，提交时的公开版本为 0.5.3.8。

## 0.5.3.8 正式版（历史）

[GitHub 0.5.3.8](https://github.com/tosya301/ambient-light-for-bilibili/releases/tag/v0.5.3.8) 修复普通视频、番剧与稍后再看网页全屏时，顶部头像与导航、标题和推荐等网页 UI 透入视频留白的问题。竖屏两侧仍有动态氛围光，画面保持完整比例；弹幕和播放器控件保留。

退出全屏恢复普通页面透光；零光强、关闭深色页面背景或暂停时仍保持全屏遮挡。保留 0.5.3.7 的直播修复和所有已有设置，权限不变。

本地浏览器验证使用同一套生产代码与 540×960 合成视频，并复现真实站点的固定顶部导航层级。真实 B 站已核对全屏与导航结构；新版已安装扩展、Windows F11 和第三方扩展组合尚未实机复测。68 项 Node 测试与 77 项本地浏览器检查通过，详细结果见 [QA.txt](QA.txt)。

更新后重新加载扩展并刷新视频页。启动本地预览服务器后，可打开 [竖屏验证页](http://127.0.0.1:8768/demo/index.html?portrait=1) 或 [稍后再看竖屏验证页](http://127.0.0.1:8768/demo/watchlater.html?portrait=1)，开启氛围光并运行「竖屏全屏专项自检」。

## 0.5.3.7 正式版（历史）

[GitHub 0.5.3.7](https://github.com/tosya301/ambient-light-for-bilibili/releases/tag/v0.5.3.7) 修复直播网页模式上下留白透出主播顶栏、活动横幅和下方内容的问题。支持保留聊天栏的网页模式及全宽网页全屏；背景先遮挡底层页面，再叠加氛围光，视频仍按原比例完整显示。

退出网页模式、关闭氛围光或停播时移除新增背景，普通直播页面继续透光。保留 `/blanc/房间号` 原版直播间、稍后再看、可拖动圆形入口和「更多」→「页面图标」→「隐藏悬浮图标」设置；权限仍仅为 `storage`。

64 项 Node 测试、15 项网页模式专项和 19 项既有直播浏览器检查通过。成图覆盖 1728×1117 与 917×968 视口，另验证铺满画面时的背景和退出还原。旧版问题已在真实直播间复现；修复后的成图与检查使用同一套生产代码、本地合成视频及实际观察到的页面层级。Windows F11 按键和更新后的已安装扩展尚未实机复测，不能以本地验证替代。详见 [QA.txt](QA.txt)。

更新时替换原加载目录的文件，重新加载扩展并刷新直播页，已有设置会保留。可在 [合成直播验证页](http://127.0.0.1:8768/demo/live.html) 运行「直播自检」及「网页模式回归」。

## 0.5.3.6 隐藏悬浮图标

「更多」中，在「深色页面背景」下新增「页面图标」区域，可打开「隐藏悬浮图标」。默认关闭，选择保存于当前浏览器本机；隐藏只影响页面入口，不关闭氛围光。需要恢复时，从浏览器工具栏的扩展图标进入设置，关闭此选项即可。

## 0.5.3.4 可拖动圆形入口（随 0.5.3.5 发布）

上一版本 `0.5.3.4`，基于已发布的 `v0.5.3.3`。右下角入口改为 48px 圆形小电视，可用鼠标或主触控指针拖动避开页面按钮；点击仍打开设置。拖动不会触发点击，窗口缩小后入口仍保留在可见范围内，面板随位置避让。

每次开启或关闭氛围光时回到右下角默认位置；关闭设置面板、调整预设及其他参数时保留当前位置。刷新页面后也回到默认位置，拖动位置不会写入存储。加载本目录 `extension` 后重新加载扩展并刷新播放页即可使用。该功能已随 0.5.3.5 正式版发布，验证范围见 [QA.txt](QA.txt)。

## 0.5.3.3 稍后再看修复（历史预发布）

已发布版本为 `0.5.3.3`，基于 GitHub `v0.5.3.2`（`391ef5f`）。新增 `/list/watchlater/` 详情播放页支持，复用普通点播的光效设置、深色背景、透明组件、宽屏／全屏及可选自动去边。稍后再看队列、分 P 与选中项透光，封面和当前项高亮保留；连续换片、播放器替换、离开和返回时自动处理。

重新加载本目录的 `extension` 后刷新详情播放页即可沿用已有设置。首页按钮打开的迷你浮窗与最终详情播放页是不同页面，本次适配后者。权限和注入域名不变，安装包见 [GitHub Release](https://github.com/tosya301/ambient-light-for-bilibili/releases/tag/v0.5.3.3)。

使用下方本地预览服务器可打开 [稍后再看验证页](http://127.0.0.1:8768/demo/watchlater.html)，开启氛围光后运行点播功能和稍后再看专项自检。该页面使用合成视频及真实组件结构，不是 B 站内容副本。

本次验证：43 项 Node 测试和 47 项本地浏览器检查通过；真实页面已检查路由与组件结构，更新后的扩展注入仍需重新加载后验收。详情见 [QA.txt](QA.txt)。

## 0.5.3.2 直播预览版（基于 0.5.3）

直播适配基线提交 `753b8b2`，已发布扩展版本 `0.5.3.2`，界面标记 `0.5.3 · LIVE 2`。通过 [GitHub Release](https://github.com/tosya301/ambient-light-for-bilibili/releases/tag/v0.5.3.2) 提供源码与安装包，保留预发布标记。

直播复用原有 256px 低分辨率采样、帧率上限和过渡平滑，将光投射到导航、标题、聊天区和礼物栏背后。只调整底板，不改变视频、头像、勋章、礼物图或聊天内容。直播保留完整画面，自动去边仍仅用于点播宽屏。

- 支持 `https://live.bilibili.com/数字房间号`；首页、分区和活动页不启用。
- 只取 `#live-player` 中可见的视频，排除礼物和预览播放器；换清晰度或重建播放器后自动重新绑定。
- 暂停保留光色并停绘，隐藏页面停绘；视频结束/移除时恢复底板，重连后继续。
- 网页全屏检测实际固定布局；原生容器全屏沿用原逻辑。画面铺满窗口时没有外侧投光空间，会待机。
- 保留 0.5.3 设置与同意门禁。权限仍仅 `storage`，内容脚本新增直播域名。
- SC 轮播底板、下方动态与直播卡片、公告／荣誉／简介区域透明；保留金额标签、图片和操作菜单，修正深色公告文字。

本地预览：`python3 -m http.server 8768 --bind 127.0.0.1`，打开 [合成直播演示](http://127.0.0.1:8768/demo/live.html)。首次点击右下角“氛围光”并开启；选择“绚彩”，扩散设为 400%，可观察接近参考图的整页效果。演示使用真实生产脚本与持续变化的合成视频，不代表真实 CDN/浏览器扩展注入验收。

本地安装：加载本目录的 `extension` 文件夹。若另有旧版扩展启用，测试时先禁用旧版，避免两份脚本同时运行。刷新直播页后开启氛围光。回退时禁用此实验版，恢复旧版并刷新。

已安装本地实验版：替换原加载目录内的文件，重新加载扩展，再刷新直播页。SC 与下方卡片的静态样式验证页为 [live-surfaces.html](http://127.0.0.1:8768/demo/live-surfaces.html)。

验证证据与尚未验证项见 [QA.txt](QA.txt)。

## 功能

- 随视频画面变化的柔和光效，提供柔和、影院、绚彩三个预设。
- 调整强度、30–400% 扩散、柔化、饱和度、平滑和 8–30 fps 采样上限。
- 设置面板中的山峦预览随参数变化；支持可切换的深色页面背景。
- 可选清晰全屏背景，仅普通点播模式生效，按比例铺满窗口，无模糊或旧帧叠加，默认关闭。
- 点播全屏的窄留白及稳定识别到源内上下黑边的外侧上下留白保持纯黑，不改视频画面。
- 宽屏模式可选上下黑边、左右黑边、纯色边框识别及等比例填充，四项默认关闭。
- 所有视频处理在本机完成，设置保存于浏览器本地。

## 安装与使用

本地安装可直接使用 [0.5.10 Chromium 包](https://github.com/tosya301/ambient-light-for-bilibili/releases/download/v0.5.10/Ambient-light-for-Bilibili-0.5.10-chromium.zip)。各商店的当前可用版本见 [Chrome Web Store](https://chromewebstore.google.com/detail/ambient-light-for-bilibil/inmkpmcmgnhbljonlgacogfbffdcckjj)、[Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/fhdfccdfkecapkgldeifoplbjoccnjak) 和上方的商店状态记录。

Chromium 本地安装：下载本仓库，在浏览器扩展管理页打开开发者模式，选择“加载已解压的扩展”，加载 **extension** 文件夹，然后刷新 Bilibili 播放页面。Firefox 请下载上方的专用体验包，按「Firefox 提前体验」步骤临时加载。

点击页面右下角的小电视按钮或工具栏扩展图标打开设置，阅读本地处理说明并明确同意后才会开启。可在“更多”撤回同意并停止处理。默认快捷键为 **Alt+Shift+A**；可在浏览器的扩展快捷键设置中调整。更新时替换同一目录内的文件，再重新加载扩展并刷新页面，以保留扩展 ID 和设置。

## 支持范围与限制

支持桌面端普通视频 `/video/` 和番剧 `/bangumi/play/`，包括使用 `/zh-Hans/`、`/zh-Hant/`、`/en/` 前缀的页面。稍后再看支持 `/list/watchlater/` 详情播放页。直播支持 `live.bilibili.com/数字房间号` 与 `live.bilibili.com/blanc/数字房间号`；不支持移动端或第三方嵌入播放器。Bilibili 页面更新或其他主题扩展可能影响显示。

去边仅在 Bilibili 宽屏模式启用，不在网页全屏或原生全屏裁切视频。全屏黑边保护只决定外侧是否投光，仍保留完整原画；复杂字幕、暗场或无法读取像素时可能保留光效。清晰全屏背景仅用于普通点播模式，背景采样最长边最高 1920 像素，主视频画质不变。不修改视频地址，不绕过受保护媒体或访问限制。

历史验证（0.5.3.2）：39 项 Node 测试通过；直播适配阶段完成 28 项本地点播与 19 项本地合成直播浏览器检查，0.5.3.2 另验证 SC、下方卡片透光、深浅色和关闭还原。真实直播页已检查组件结构，用户确认本地版本可用；这些记录不代表已完成全部浏览器宿主场景验收。Edge 宿主、原生全屏、清晰度切换、其他房间皮肤及实际设备性能仍待专项验证。详见 [QA.txt](QA.txt)。

## 隐私与支持

扩展在同意并开启后，在本机临时处理当前视频画面以生成光效；宽屏去边与全屏黑边保护会分析低分辨率像素。默认关闭的清晰全屏背景仅在普通点播模式生成最长边最高 1920 像素的背景副本。画面及分析只保留在页面内存，设置仅保存在 `chrome.storage.local`；没有视频上传、广告、统计或遥测服务，不读取 Cookie 或账号密码。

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

发行打包需要 Node.js 18 或更高版本，不需要 `npm install`：

```sh
npm run package
# 或只生成 Firefox 包：
npm run package:firefox -- --out-dir dist-firefox
```

默认在 `dist/chromium/` 和 `dist/firefox/` 写出加载目录，并生成带版本与浏览器名称的 ZIP，以及可重现的 `-source.zip`。打包只白名单复制运行文件、MIT 许可证和 Firefox 内置隐私政策，排除演示、测试、调查截图及未使用的图标；不会改写源码 manifest。脚本拒绝覆盖已有发行目录或 ZIP，重复打包应通过 `--out-dir` 选择新的输出目录。

源码 ZIP 内的 `BUILDING.txt` 提供离线重现步骤。JavaScript、HTML 和 CSS 原样复制，仅生成 Firefox manifest；ZIP 使用固定时间、文件权限和顺序，因此相同源码得到相同归档内容。源码 ZIP 中保留隐私页来源和打包脚本，可作为 AMO 对应版本的审核材料。固定 Gecko ID 用于同一 AMO 条目的后续升级，版本号必须递增；不同浏览器的本地设置不会自动迁移。

### GitHub 发布约定

每个后续版本的 GitHub Release（包括预发布）必须同时附带同版本的三份文件：

- `Ambient-light-for-Bilibili-<版本>-chromium.zip`：Chrome / Edge 本地加载包。
- `Ambient-light-for-Bilibili-<版本>-firefox.zip`：Firefox 专用临时体验包。
- `Ambient-light-for-Bilibili-<版本>-source.zip`：可复现两个浏览器包的匹配源码。

从已验证的同一版本源码运行 `npm run package` 生成三份文件，核对 manifest 版本与 Release 标签一致。完成相应浏览器验证后一起上传；不能只发布 Chromium 包而遗漏 Firefox 包。补发已有版本时复用该版本已验证的包或匹配源码，不能以更新中的源码覆盖旧版本产物。

上传后核对三份附件的版本、大小和 SHA-256，并检查公开下载链接。Release 说明、README 和项目网站须同时列出两个浏览器的下载方式；未签名 Firefox 包必须明确写明临时加载步骤、最低版本及重启后需要重载。商店审核状态单独记录，不把临时包称为已签名或已上架。取得签名的 `.xpi` 后可另行提供并明确区分。

```text
extension/    可加载的扩展源码与图标
scripts/      无依赖的多浏览器发行打包脚本
demo/         本地合成视频演示、界面预览及浏览器检查
tests/        Node 测试
docs/         GitHub Pages 项目与隐私政策页面
branding/     图标原图
```

[历史开发记录](CHANGELOG.md)

## 项目说明

灵感来自 [Ambient light for YouTube](https://chromewebstore.google.com/detail/ambient-light-for-youtube/paponcgjfojgemddooebbgniglhkajkj)。本项目独立实现，与 Bilibili 或原扩展作者无隶属或合作关系。

本项目采用 [MIT 许可证](LICENSE)，Copyright (c) 2026 Deperenn。发行包包含许可与版权声明。图标原图保留 AI 生成来源凭证。
