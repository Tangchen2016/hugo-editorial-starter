# Hugo Editorial Starter

> 一个专注长文阅读体验的 **Hugo 暖纸极简博客模板** —— 零外部主题依赖、开箱即用。

🌐 **线上实装效果**：[https://blog.tangchen02.top/](https://blog.tangchen02.top/) ｜ 🎨 **在线交互式主题预览**：[https://blog.tangchen02.top/theme-preview.html](https://blog.tangchen02.top/theme-preview.html)

---

## 主题预览

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/previews/editorial-light.png" alt="1 · Editorial 独立刊物风" width="100%" /><br />
      <strong>1 · Editorial 独立刊物风（Craig Mod / Anthropic）</strong>
    </td>
    <td width="50%" align="center">
      <img src="docs/previews/overreacted-light.png" alt="2 · Overreacted 纯文极简流" width="100%" /><br />
      <strong>2 · Overreacted 纯文极简流（680px 无卡片）</strong>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/previews/sidebar-light.png" alt="3 · Sidebar 左侧书房栏" width="100%" /><br />
      <strong>3 · Sidebar 左侧书房栏（240px 固定双栏）</strong>
    </td>
    <td width="50%" align="center">
      <img src="docs/previews/broadsheet-light.png" alt="4 · Broadsheet 铅印报刊" width="100%" /><br />
      <strong>4 · Broadsheet 铅印报刊头版（居中报头 + 两栏）</strong>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/previews/index-light.png" alt="5 · Index 高密度索引表" width="100%" /><br />
      <strong>5 · Index 高密度索引表（Bear Blog / Changelog）</strong>
    </td>
    <td width="50%" align="center">
      <img src="docs/previews/garden-light.png" alt="6 · Garden 数字花园" width="100%" /><br />
      <strong>6 · Garden 数字花园（非对称虚线笔记网格）</strong>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/previews/retro-os.png" alt="7 · Retro OS 复古桌面窗口" width="100%" /><br />
      <strong>7 · Retro OS 复古桌面窗口（Classic Mac / Poolsuite）</strong>
    </td>
    <td width="50%" align="center">
      <img src="docs/previews/cyber-hud.png" alt="8 · Cyber HUD 赛博终端" width="100%" /><br />
      <strong>8 · Cyber HUD 赛博终端（切角 FUI + 扫描线）</strong>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/previews/zine.png" alt="9 · Indie Zine 独立印刷志" width="100%" /><br />
      <strong>9 · Indie Zine 独立印刷志（Risograph 撞色套印）</strong>
    </td>
    <td width="50%" align="center">
      <img src="docs/previews/timeline.png" alt="10 · Timeline 编年史时间轴" width="100%" /><br />
      <strong>10 · Timeline 编年史时间轴（纵轴里程碑日志）</strong>
    </td>
  </tr>
</table>

<details>
  <summary><strong>点击展开：独立「特效」Tab（<code>/effects/</code> · 32 种原生特效实验室）预览</strong></summary>
  <p align="center">
    <img src="docs/previews/effects-lab.png" alt="特效实验室 32 种特效" width="100%" />
  </p>
</details>

---

## 核心特性

- **内置十套强个性博客架构 + 独立「风格」Tab（`/themes/`）**（拒绝换色套壳，真正重构页面骨架、导航形态与视觉人格）：
  - `Editorial`（默认）：Craig Mod / Anthropic 暖纸独立刊物
  - `Overreacted`：680px 无卡片、无封面纯文极简流
  - `Sidebar`：左侧 240px 固定书房导航栏 + 右侧主内容流
  - `Broadsheet`：居中大写报头 + 双横线 + 零圆角两栏铅印报刊
  - `Index`：Bear Blog / Changelog 高密度等宽索引表（悬浮整行反白）
  - `Garden`：Maggie Appleton 非对称虚线数字花园
  - `Retro OS`：Classic Mac / Poolsuite 复古桌面窗口与点阵背景
  - `Cyber HUD`：暗夜电光青切角科幻控制台与扫描线
  - `Indie Zine`：Risograph 独立印刷志暖黄/玫红撞色套印
  - `Timeline`：纵向发光编年史时间轴日志
- **独立「特效」Tab（`/effects/` · 32 种零依赖原生特效）**（由 [`static/js/effects.js`](static/js/effects.js) 驱动，四类特效完全解耦、支持自由组合与 `hugo.toml` 一键导出）：
  - **10 种背景环境粒子**（锚定顶部 Hero 随页滚动）：星轨连线、暖纸微尘、极客微雨、静谧飘雪、代码雨矩阵、夏夜萤火、落樱花瓣、轻盈气泡、流动正弦波、漂移极光
  - **8 种鼠标跟随动效**（独立开关）：柔和光晕、流光尾迹、丝带轨迹、磁吸光环、极客准星（含坐标）、星尘洒落、卫星轨道、双圈雷达
  - **6 种点击反馈交互**：微光散射、水波涟漪、重力烟花、纸屑礼炮、三圈声波、极客弹词
  - **8 种页面与阅读增强（多选叠加）**：顶部阅读进度条、卡片 3D 微倾斜、Linear 卡片流光、首屏错峰渐显、终端闪烁光标、坐标点阵底纹、打字机副标题、导航微弹动效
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
- **内置零依赖本地管理后台（Blog Studio）**：运行 `npm run studio` 即可在 `http://127.0.0.1:4321` 启动本地可视化后台（Node.js 原生零依赖，首次启动自动生成高强度随机账号密码并以 `scrypt` 加密保存在 `.studio-auth.json`），支持可视化切换 10 套架构 + 32 种特效、管理文章/草稿与在线 Markdown 编辑、配置版权防护开关与一键构建质检。
- **内置 AI 写作 & 主题设计 Skill**：
  - [`.agents/skills/editorial-blog-write/SKILL.md`](.agents/skills/editorial-blog-write/SKILL.md)：封装暖纸 5 种封面视觉体系、非流程图 SVG 配色、Goldmark/KaTeX 避坑与本地质检脚本；
  - [`.agents/skills/editorial-theme-designer/SKILL.md`](.agents/skills/editorial-theme-designer/SKILL.md)：一句自然语言即可让 AI Agent 为你生成并接入一套新的自定义主题（含浅色/深色双模式与 `/themes/` 预览卡片）。

---

## 快速开始

确保本地已安装 **Hugo Extended**（建议 `v0.140+`）：

```bash
git clone https://github.com/Tangchen2016/hugo-editorial-starter.git
cd hugo-editorial-starter

# 启动本地预览
hugo server

# 启动本地可视化管理后台（首次运行会在终端打印随机管理员账号与密码）
npm run studio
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
请为 Hugo Editorial Starter 博客模板设计一套全新的自定义主题风格（代号 <slug>）。

【核心反 AI 味原则 —— 禁止只换颜色】
1. 必须从「页面骨架 / 导航形态 / 信息密度 / 排版性格」中至少重构 2 项（例如：左侧固定栏、居中报头、纯文无卡片流、双栏瀑布、高密度索引表等），禁止只在现有 Hero + 三列卡片上换一个主色；
2. 减少无意义的装饰性 badge、渐变光效和过度圆角卡片，让排版层级本身成为视觉主角；
3. 同时提供浅色 [data-style="<slug>"] 与深色 [data-theme="dark"][data-style="<slug>"] 两套完整变量（--bg/--surface/--soft/--border/--border-strong/--ink/--ink-2/--ink-3/--accent/--accent-soft），正文对比度 >= 7:1；
4. 同步更新 layouts/_default/baseof.html（CSS + 两处白名单）、layouts/_default/themes.html（结构线框预览卡片 + labels）与 config/_default/hugo.toml，保持零外部 CSS 依赖与 390px 移动端适配。

【我想要的参考博客与风格】
参考站点：<例如：paulgraham.com / rauno.me / stripe.press / 日式独立杂志>
版式骨架：<例如：600px 纯白极简单栏，顶部只有站点名和两个链接，文章按年份分组>
配色气质：<例如：极克制黑白灰，只用一抹普鲁士蓝作为链接 hover 强调>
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
