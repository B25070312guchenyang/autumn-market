# 秋日造物集

《秋日造物集》校园市集活动发布页，使用原生 HTML、CSS 和 JavaScript 实现，不依赖框架、构建工具或任何外部资源，可直接部署到 GitHub Pages。

## 项目结构

```text
.
├── index.html
├── assets/
│   ├── style.css
│   ├── main.js
│   └── img/
│       └── .gitkeep
├── README.md
└── .nojekyll
```

## 本地预览

可以直接双击 `index.html`，页面中的样式、脚本和交互均可离线使用。

也可以在项目根目录启动本地静态服务器：

```powershell
python -m http.server 8000
```

然后访问 `http://localhost:8000/`。如本机没有 Python，可使用任意静态文件服务器。

## 部署到 GitHub Pages

1. 新建 GitHub 仓库，例如 `autumn-market`。
2. 将本项目全部文件提交到默认分支。
3. 打开仓库的 **Settings → Pages**。
4. 在 **Build and deployment** 中将来源设为 **Deploy from a branch**。
5. 选择默认分支和根目录 `/ (root)`，保存设置。
6. 等待 GitHub Pages 构建完成，通过 `https://<用户名>.github.io/autumn-market/` 访问。

仓库根目录已包含 `.nojekyll`，避免 GitHub Pages 的 Jekyll 处理静态文件。所有页面资源都使用相对路径，部署到子目录时无需额外配置。

## 替换图片

亮点区的五张插画目前使用内联 SVG，保证离线可用且不会发生布局抖动。替换真实图片时，在 `index.html` 中搜索「替换图片」，将对应 SVG 外层内容替换为：

```html
<img src="assets/img/market-stalls.jpg" alt="40+ 摊位，一次逛够" class="media-cover">
```

把照片放入 `assets/img/`，并将 `src` 改为实际文件名。`alt` 应准确描述图片内容。`.media-cover` 样式会使用 `object-fit: cover` 与 4:3 画幅。

## 修改文案

- 活动标题、时间、地点和入口信息：编辑 `index.html` 中对应的首屏、基本信息与页脚区块。
- 活动亮点、日程、参观指南和报名信息：搜索对应中文标题后直接修改 HTML 文本。
- 配色、圆角、阴影和字体：在 `assets/style.css` 顶部的 `:root` 变量中统一调整。
- 移动端日程切换、弹窗与表单行为：在 `assets/main.js` 顶部的配置对象和对应模块中修改。

建议同步替换以下模拟信息：

- 学校名称或主办单位：搜索「校学生会」「创新创业协会」。
- 咨询与联系邮箱：搜索 `market@example.edu`。
- 活动日期：搜索「12月19」和「12月20」，并检查日程与首屏。
- 活动地点、交通方式与停车信息：在基本信息、参观指南和页脚中同步修改。
- `alt` 文本与图片文件名：替换图片时一并更新。

## 功能概览

- Sticky 导航、平滑锚点滚动、滚动区块高亮与手机全屏菜单。
- 共用无障碍模态面板，支持遮罩、Esc、关闭按钮、焦点循环和焦点返回。
- 摊位报名演示表单，包含字段校验、错误提示、字数统计和页面内 Toast。
- 手机日程 Tab（支持左右方向键）与桌面双列日程。
- 单开式 FAQ 折叠、返回顶部按钮和基于 `IntersectionObserver` 的进入视口动效。
- 完整支持 `prefers-reduced-motion`，页面无外部请求。

## 验证建议

在 375px、768px 与 1440px 宽度分别检查页面，无横向滚动；键盘完成导航、弹窗、日程切换与 FAQ 操作；浏览器控制台应无报错。
