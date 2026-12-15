# 风雨铃木的小站 · Metro 桌面磁贴式入场 v5

这是 GitHub Pages 的静态发布包。新版为唯一入口，已移除旧版页面、入口和专用资源；保留 B 站投稿与动态快照、定时更新流程、头像和「关于」中的音频播放器。

## 预览

解压到新目录，双击 `index.html`。本地文件模式读 `bili.data.js`；从 HTTP(S) 打开时优先读取同源 `bili.json`。B 站封面和出站链接需要联网，头像和音频是站内资源。无需装包或构建。

建议查看：桌面在「主页 → 作品」时观察竖向蓝条与右侧作品预览；手机在「主页 → 作品 → 点一条投稿 → 返回」时观察横向蓝条、翻转方向及焦点恢复。首页横滑栏目也共享一根蓝条。系统开启减少动态时，转场和蓝条直接定位。

## 交互和动效

- 桌面首次打开时，标题、封面和栏目作为一个平面，用纵深、轻微偏转和小幅位移整体浮入。视觉灵感来自 Windows 8.1 开始屏幕，不改变站点布局，不声称逐帧还原。侧栏保持稳定，切栏目仍用上一版门轴。移动端保持 v4；减少动态时没有整组入场。

- 文字、内容块的左边缘固定，使用 `perspective() rotateY()` 让远端真正向屏幕深处转入，不在画面平面里歪转。标题先动、内容错峰，返回反向；选中桌面作品只翻右侧预览；不在后台刷新时重播。
- 桌面蓝条放回文字左侧，按标签文字行盒等高并在侧栏纵向滑动；手机蓝条和 v4 一样在文字下等宽横移。门轴和蓝条用同一条连续减速曲线，移除中途刹住后再补位的关键帧。连切标签从蓝条当时的位置接着滑，手机点选远处栏目只进行一次滚动，不会途中误亮中间标签或在浏览器对齐时补位；手指滑动仍是原生滚动。
- 头像使用 B 站公开头像，48px（手机 40px），和名字分开。浏览器标签图标也用头像，无 Windows 标志。
- 页面是原生 HTML、CSS、JS；用 URL 锚点保存导航，不需要路由重写、服务器或新工作流。

## 合并和发布

不要拿压缩包整体覆盖有未保存改动的本地目录。若升级已下载的 v2 / v3 / v4，只需复制新版的 `index.html`、`assets/metro.css`、`assets/metro.js`。不覆盖较新的数据快照、原始图片、抓取脚本或 Actions。若要让线上不再提供旧入口，请从发布目录删除旧的 `classic.html`；不用的旧版专用资源可以另行清理。包里没有旧版文件。

最终把发布内容放在 [既有 GitHub Pages 发布源](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)，保留发布根目录的 `.nojekyll`，详见 `DEPLOY.md`。此包没有帮你推送或上线。

门轴动效参考 [Microsoft Windows Phone Navigation](https://learn.microsoft.com/en-us/archive/msdn-magazine/2011/april/msdn-magazine-mobile-matters-windows-phone-navigation-part-2-advanced-recipes) 的 Turnstile 方向感，参数为本网站定制，不是逐帧复刻。
