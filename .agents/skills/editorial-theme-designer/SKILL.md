---
name: editorial-theme-designer
description: 为 Hugo Editorial Starter 生成并接入一套全新的自定义视觉主题风格（浅色 + 深色双模式、CSS 令牌、版式覆写、/themes/ 预览卡片与构建验证）。当用户说「加一个新主题风格」「帮我设计一个 XX 风格的博客主题」「定制主题配色」时触发。
---

# Editorial Theme Designer Skill

用于为本 Hugo 模板仓库设计、实现并验证一套全新的全站主题风格（`data-style="<slug>"`），保持零外部依赖、高可读性与浅色/深色正交兼容。

## 1. 设计约束

1. **可读性红线**：浅色与深色模式的正文（`--ink`）与背景（`--bg` / `--surface`）对比度均须 ≥ 7:1（WCAG AAA 级别），次级文字（`--ink-2`）≥ 4.5:1。
2. **差异化人格**：新主题不应只是换个主色，应在以下至少 **3 个维度** 形成明确辨识度：
   - 纸底与表面层次（暖纸 / 纯白 / 冰灰 / 羊皮纸 / 深墨）
   - 字体体系（衬线 `--serif` / 几何无衬线 `--sans` / 等宽 `--mono`）
   - 几何与边框语言（圆角大小、边框粗细、双线分割、硬投影、极简无框）
   - 布局密度与容器宽度（`760px` 单栏 / `980px` 紧凑 / `1040px` 宽松）
3. **零外部依赖**：仅使用原生 CSS 变量与系统/标准字体栈，不引入外部 CSS 框架。

## 2. 必须修改的 4 个位置

假设新风格代号为 `<slug>`（全小写英文单词，如 `cyanotype`、`sakura`、`cyber`）：

1. **`layouts/_default/baseof.html` — CSS 令牌与版式覆写**：
   - 新增 `[data-style="<slug>"]`（浅色）与 `[data-theme="dark"][data-style="<slug>"]`（深色），完整定义：
     `--bg`, `--surface`, `--soft`, `--border`, `--border-strong`, `--ink`, `--ink-2`, `--ink-3`, `--accent`, `--accent-soft`
   - 按需覆写 `.site-nav`、`.wrap`、`.featured`、`.card`、`.post-row`、`.cat-tab`、`.brand` 的圆角、边框、阴影或字体。
2. **`layouts/_default/baseof.html` — 白名单同步**：
   - 将 `<slug>` 加入 `<head>` 防闪烁脚本的允许数组；
   - 将 `<slug>` 加入底部 `window.setBlogStyle` 的允许数组。
3. **`layouts/_default/themes.html` — 风格画廊卡片**：
   - 添加 `.m-<slug>` 微型预览样式；
   - 在 `#styleGrid` 中追加 `<article class="style-card" data-preset="<slug>">`；
   - 在 `labels` 映射表中添加 `<slug>: '切换为<中文名>'`。
4. **`config/_default/hugo.toml`**（若用户希望设为默认风格）：
   - 将 `[params].style` 更新为 `"<slug>"`。

## 3. 验证清单

完成后执行：
```bash
hugo --minify --cleanDestinationDir
```
确认：
- 0 errors、0 warnings；
- 浏览器访问 `/themes/` 点击新卡片可实时切换，切至深色模式与刷新页面均无闪烁、无对比度缺陷；
- 同步测试首页 `/`、文章详情页与移动端宽度（390px）无横向溢出。
