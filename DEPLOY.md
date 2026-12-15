# GitHub Pages 发布

1. 在新目录解压预览，或使用 `py -m http.server 8000` 后打开 `http://localhost:8000/`。
2. 检查 GitHub 仓库的 Settings → Pages，沿用既有发布分支/目录。让 `index.html`、`.nojekyll`、`assets/`、`bili.json`、`bili.data.js` 同在发布根目录。
3. 只更新要发布的网页文件，不覆盖本地修改或比此包新的快照。若已经提交过旧版，确认仓库备份或历史可恢复后再删除 `classic.html`。保留现有 `.github/workflows/fetch-bili.yml` 与 `scripts/fetch_bili.py`，不必新增部署工作流。提交前用 `git diff` 核对改动。
4. 推送并等原 Pages 部署成功，再检查线上首页、作品详情锚点刷新、手机蓝条和控制台资源错误。GitHub Pages 只需要静态资源，无需 NPM、Jekyll 插件或服务器配置。

注意：此文档是给站点所有者的发布步骤，预览包本身不会自动上线。
