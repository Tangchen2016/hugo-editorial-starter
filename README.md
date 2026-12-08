# Hugo Editorial Starter

> 一个专注长文阅读体验的 **Hugo 暖纸极简博客模板** —— 零外部主题依赖、开箱即用。

🌐 **线上实装效果**：[https://blog.tangchen02.top/](https://blog.tangchen02.top/) ｜ 🎨 **在线交互式主题预览**：[https://blog.tangchen02.top/theme-preview.html](https://blog.tangchen02.top/theme-preview.html)

---

## 主题预览

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/previews/editorial-light.png" alt="Editorial 暖纸纸媒风（浅色）" width="100%" /><br />
      <strong>1 · Editorial 暖纸纸媒风（默认）</strong>
    </td>
    <td width="50%" align="center">
      <img src="docs/previews/editorial-dark.png" alt="Editorial 暖纸纸媒风（深色）" width="100%" /><br />
      <strong>1 · Editorial 暖纸纸媒风（深色）</strong>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/previews/engineering-light.png" alt="Engineering 极简工程风" width="100%" /><br />
      <strong>2 · Engineering Vercel / Linear 极简工程风</strong>
    </td>
    <td width="50%" align="center">
      <img src="docs/previews/minimal-light.png" alt="Minimal 工程师主页风" width="100%" /><br />
      <strong>3 · Minimal antfu / Paco 工程师主页风</strong>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/previews/terminal-dark.png" alt="Terminal 极客终端风" width="100%" /><br />
      <strong>4 · Terminal 极客终端风</strong>
    </td>
    <td width="50%" align="center">
      <img src="docs/previews/magazine-light.png" alt="Magazine 瑞士刊物风" width="100%" /><br />
      <strong>5 · Magazine 瑞士刊物风</strong>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/previews/nordic-light.png" alt="Nordic 北欧冷调风" width="100%" /><br />
      <strong>6 · Nordic 北欧冷调风</strong>
    </td>
    <td width="50%" align="center">
      <img src="docs/previews/sepia-light.png" alt="Sepia 古典书卷风" width="100%" /><br />
      <strong>7 · Sepia 古典书卷风</strong>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/previews/brutalist-light.png" alt="Brutalist 新粗野主义" width="100%" /><br />
      <strong>8 · Brutalist 新粗野主义</strong>
    </td>
    <td width="50%" align="center">
      <img src="docs/previews/forest-light.png" alt="Forest 京都松烟风" width="100%" /><br />
      <strong>9 · Forest 京都松烟风</strong>
    </td>
  </tr>
</table>

<details>
  <summary><strong>点击展开：站内「风格」Tab（<code>/themes/</code>）9 套风格实时切换与 AI 提示词面板</strong></summary>
  <p align="center">
    <img src="docs/previews/themes-switcher.png" alt="站内风格切换 Tab 页" width="100%" />
  </p>
</details>

---

## 核心特性

- **内置九套风格 + 在线切换 Tab（`/themes/`）**：
  - `Editorial`（默认）：Anthropic Research 暖纸纸媒风（`#F6F4EE` × `#1A1917` × `#C85A32`）
  - `Engineering`：Vercel / Linear 极简工程风（纯白/极黑 × 1px 精密网格 × `#0066FF`）
  - `Minimal`：antfu / Paco 工程师主页风（760px 单栏纯文字流，极简留白）
  - `Terminal`：极客终端风（等宽字体 × 直角细边框 × 翡翠绿 `#10B981`）
  - `Magazine`：瑞士刊物风（零圆角锐利卡片 × 2px 粗黑双线 × 勃艮第酒红 `#8B1E3F`）
  - `Nordic`：北欧冷调风（冰蓝灰 / 极夜深蓝 × 普鲁士蓝 `#2563EB` 护眼配色）
  - `Sepia`：古典书卷风（复古羊皮纸 `#F4ECD8` × 全站衬线 × 赭褐双线书眉）
  - `Brutalist`：新粗野主义（2px 硬黑实体边框 × 硬投影 × 电光橙 `#FF5500`）
  - `Forest`：京都松烟风（淡宣纸绿灰 `#F3F5F1` × 深夜松林 × 松烟墨绿 `#2D6A4F`）
  - 全部支持与右上角深浅色切换正交组合（共 **18 种**全站视觉体验），并可在 `hugo.toml` 一行锁定默认风格。
- **零外部主题依赖**：全站样式、交互与模板仅由 `layouts/` 下 6 个原生 Hugo 模板构成，无需 Node.js、Tailwind 或 Git Submodule。
- **首页三层信息架构**：最新文章 Hero 卡片 + 跨主题「精选推荐」网格 + 吸顶毛玻璃分类筛选列表。
- **两级专题分类体系**：通过 `data/category_groups.yaml` 将文章 `categories` 自由归组到宏观知识板块。
- **零后端 `⌘K` / `Ctrl+K` 全局搜索**：构建期自动生成 `/index.json`，支持标题、分类、标签与摘要的毫秒级检索与键盘导航。
- **长文阅读增强**：
  - 桌面端单轨 Scroll-Spy 目录 + 移动端可折叠目录
  - [KaTeX](https://katex.org/) 行内 / 块级数学公式渲染
  - 点击图片 Lightbox 放大查看
  - 移动端响应式表格横向滚动
  - 基于分类与标签的「延伸阅读」卡片推荐
- **原生矢量品牌标**：内联 SVG Logo 与支持 `prefers-color-scheme: dark` 自适应的 `favicon.svg`。
- **内置 AI 写作 & 主题设计 Skill**：
  - [`.agents/skills/editorial-blog-write/SKILL.md`](.agents/skills/editorial-blog-write/SKILL.md)：封装暖纸 5 种封面视觉体系、非流程图 SVG 配色、Goldmark/KaTeX 避坑与本地质检脚本；
  - [`.agents/skills/editorial-theme-designer/SKILL.md`](.agents/skills/editorial-theme-designer/SKILL.md)：一句自然语言即可让 AI Agent 为你生成并接入一套新的自定义主题（含浅色/深色双模式与 `/themes/` 预览卡片）。

---

## 快速开始

确保本地已安装 **Hugo Extended**（建议 `v0.140+`）：

```bash
git clone https://github.com/Tangchen2016/hugo-editorial-starter.git
cd hugo-editorial-starter
hugo server
```

打开浏览器访问 `http://localhost:1313/` 即可预览。

构建生产静态文件：

```bash
hugo --minify --cleanDestinationDir
```

---

## 自定义指南

1. **修改站点品牌与链接**：编辑 [`config/_default/hugo.toml`](config/_default/hugo.toml) 中的 `[params]`（`brand`、`tagline`、`homeHeading`、`homeSubtitle`、`footerText`、`github`）。
2. **自定义两级专题分类**：编辑 [`data/category_groups.yaml`](data/category_groups.yaml)。
3. **新增文章**：在 `content/blog/<your-slug>/` 下创建 `index.md` 与封面图 `cover.jpg`（或 `cover.svg`）；在 Frontmatter 中添加 `featured: true` 即可进入首页「精选推荐」。
4. **替换 Logo 与图标**：替换 `static/favicon.svg`、`static/favicon-32x32.png`、`static/apple-touch-icon.png` 以及 `layouts/_default/baseof.html` 中的 `.brand-mark` SVG。

---

## 🤖 用 AI 生成自定义主题风格

除了直接调用内置的 [`editorial-theme-designer`](.agents/skills/editorial-theme-designer/SKILL.md) Skill（或在站内 `/themes/` 页一键复制），你也可以直接把下面这段提示词发给任意 AI 编程助手，替换最后两行即可生成一套完整的浅色 + 深色新主题：

```text
请为 Hugo Editorial Starter 博客模板设计一套全新的自定义主题风格。

【架构约束】
1. 样式通过 html[data-style="<slug>"] 和 [data-theme="dark"][data-style="<slug>"] 注入到 layouts/_default/baseof.html 中；
2. 必须完整定义以下 CSS 变量（同时提供浅色与深色两套，保证正文与背景对比度 >= 7:1）：
   --bg, --surface, --soft, --border, --border-strong, --ink, --ink-2, --ink-3, --accent, --accent-soft
   按风格需要可覆写 --serif / --sans 以及 .featured / .card / .site-nav / .post-row 的圆角、边框、阴影或容器宽度；
3. 同步更新 baseof.html 中两处风格白名单（head 防闪烁脚本与 window.setBlogStyle），并在 layouts/_default/themes.html 中追加对应的预览卡片与 labels；
4. 禁止引入外部重型 CSS 框架，保持零外部依赖与移动端响应式兼容。

【我想要的主题风格】
风格名称：<例如：蓝晒氰版 Cyanotype / 赛博暗紫 Cyber / 樱花和纸 Sakura>
视觉气质：<例如：深蓝工程蓝图质感，浅色像微蓝硫酸纸，深色像经典氰版晒图，克制高对比>
```

---

## 目录结构

```text
.
├── .agents/skills/
│   └── editorial-blog-write/   # 内置 AI 写作、配图与质检 Skill
├── config/_default/
│   ├── hugo.toml               # 站点基础信息与自定义参数
│   └── markup.toml             # Goldmark 与 KaTeX 透传配置
├── content/
│   ├── _index.md               # 首页入口
│   ├── about/index.md          # 关于页
│   └── blog/                   # 示例文章（Page Bundle 结构）
├── data/
│   └── category_groups.yaml    # 两级专题分类配置
├── layouts/
│   ├── _default/
│   │   ├── baseof.html         # 全局样式、导航、⌘K 搜索、Lightbox 与脚本
│   │   ├── list.html           # 归档 / 分类列表页
│   │   ├── single.html         # 长文阅读页与 Scroll-Spy 目录
│   │   └── terms.html          # 两级专题分类总览页
│   ├── index.html              # 首页模板
│   └── index.json              # 全局搜索 JSON 索引模板
└── static/                     # 自适应 SVG Favicon 与 PNG 图标
```

---

## License

[MIT](LICENSE) © Skyblue
