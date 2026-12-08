---
name: editorial-theme-designer
description: 为 Hugo Editorial Starter 设计并接入一套真正改变版式骨架（而非纯换色）的自定义博客主题风格（浅色 + 深色、结构 CSS、/themes/ 线框预览卡片与构建验证）。当用户说「加一个新主题风格」「参考 XX 博客做一个主题」「定制博客版式」时触发。
---

# Editorial Theme Designer Skill

用于为本 Hugo 模板仓库设计、实现并验证一套**真正改变信息架构与版式骨架**的自定义主题风格（`data-style="<slug>"`），拒绝「只换 `--accent` 颜色」的 AI 换皮套壳。

## 1. 反 AI 味设计铁律

1. **必须改变版式骨架，禁止纯换色**：至少在以下维度中重构 **2 项以上**：
   - **导航结构**：顶部水平栏 / 左侧固定 `240px` 边栏 / 居中报刊大报头
   - **内容容器形态**：Hero + 精选网格 / 纯文 680px 无卡片单栏 / 两栏无圆角报纸分栏 / 高密度等宽索引表 / 非对称虚线数字花园
   - **视觉克制度**：减少无意义的装饰性 badge、渐变光效与多余卡片边框，让排版层级与留白成为主角
2. **可读性红线**：浅色与深色模式正文（`--ink`）与背景（`--bg`/`--surface`）对比度均须 ≥ 7:1。
3. **零外部依赖**：仅用原生 CSS Grid / Flexbox 与系统字体栈，不引入外部 CSS 框架，并验证 `390px` 移动端无横向溢出。

## 2. 必须修改的 4 个位置

假设新风格代号为 `<slug>`（全小写英文单词）：

1. **`layouts/_default/baseof.html` — 令牌 + 结构 CSS**：
   - 新增 `[data-style="<slug>"]`（浅色）与 `[data-theme="dark"][data-style="<slug>"]`（深色）变量块；
   - 编写对应骨架覆写（`.site-nav`、`.wrap`、`.home-head`、`.featured`、`.highlight-grid`、`.post-list`、`.post-row`）。
2. **`layouts/_default/baseof.html` — 白名单同步**：
   - 将 `<slug>` 加入 `<head>` 防闪烁脚本与 `window.setBlogStyle` 的允许数组。
3. **`layouts/_default/themes.html` — 线框结构预览卡片**：
   - 在 `#styleGrid` 中追加对应卡片（微型线框图要能直观体现**结构差异**，而不是只画色块），并在 `labels` 中补充中文名。
4. **`config/_default/hugo.toml`**（若用户希望设为默认）：更新 `[params].style = "<slug>"`。

## 3. 验证清单

执行 `hugo --minify --cleanDestinationDir` 确认 0 报错；在浏览器访问 `/themes/` 切换新风格后，检查首页 `/`、文章详情页、深色模式与 390px 移动端布局均自然协调。
