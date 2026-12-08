---
title: "为什么选择暖纸极简风：Hugo Editorial Starter 设计说明"
date: 2026-10-03T10:00:00+08:00
description: "介绍这套零外部依赖的 Hugo 暖纸极简博客模板的排版系统、深浅色配色令牌、目录结构与自定义方法。"
categories: ["工程实践"]
tags: ["Hugo", "排版设计", "静态博客"]
featured: true
---

这套模板的核心目标很克制：**让长文读起来像一本精心排版的独立技术刊物**，而不是堆满弹窗、侧边栏和渐变光效的 SaaS 落地页。

## 一、配色与字体系统

所有视觉令牌定义在 `layouts/_default/baseof.html` 的 `:root` 与 `[data-theme="dark"]` 中，支持一键无缝切换：

| 令牌 | 浅色（Warm Paper） | 深色（Charcoal Ink） | 用途 |
| --- | --- | --- | --- |
| `--bg` | `#f6f4ee` | `#121210` | 页面纸底 |
| `--surface` | `#ffffff` | `#1a1917` | 卡片与浮层表面 |
| `--ink` | `#1a1917` | `#f3f0e8` | 正文主文字 |
| `--accent` | `#c85a32` | `#e07046` | 朱砂强调色、链接与激活态 |

## 二、快速自定义站点信息

只需要修改 `config/_default/hugo.toml` 中的 `[params]` 区块，即可替换整站品牌名、副标题、页脚与 GitHub 链接：

```toml
[params]
  brand = "YourName"
  tagline = "技术与系统架构笔记"
  homeHeading = "技术写作与系统思考"
  homeSubtitle = "一句话介绍你的写作方向。"
  github = "https://github.com/yourname"
```

## 三、如何置顶「精选推荐」

在任意文章的 Frontmatter 中加上 `featured: true`，首页就会自动渲染在「精选推荐」网格中：

```yaml
---
title: "你的文章标题"
date: 2026-10-03T10:00:00+08:00
categories: ["工程实践"]
tags: ["架构", "笔记"]
featured: true
---
```
