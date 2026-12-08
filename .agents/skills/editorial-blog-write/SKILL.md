---
name: editorial-blog-write
description: 为本 Hugo 暖纸极简博客仓库撰写、配图、制作封面并执行本地构建质检。当用户说「写篇博客」「补充文章」「润色文章」「重做封面/图表」时触发。
---

# Editorial Blog Write Skill

用于在本 Hugo 博客仓库中撰写符合 **极简纸媒编辑部标准** 的长文与技术笔记，并完成配图、封面压缩与本地 Hugo 构建质检。

## 1. 目录与分类规范

- **文章目录**：`content/blog/<english-kebab-slug>/index.md`（Page Bundle 模式，封面 `cover.jpg` / `cover.svg` 与正文配图放在同目录）
- **一级 / 二级分类映射**：由 `data/category_groups.yaml` 维护。
  - 文章 frontmatter 只需写二级分类名（如 `categories: ["工程实践"]`）；
  - 若需新增专题分类，同步在 `data/category_groups.yaml` 对应主域下追加即可。

### Frontmatter 模板

```yaml
---
title: "主标题：克制、有因果张力或明确工程切入点"
date: 2026-XX-XXT21:00:00+08:00
draft: false
description: "1-2 句高信息密度摘要，用于首页列表、精选卡片与全局 ⌘K 搜索预览。"
categories: ["工程实践"]
tags: ["关键词1", "关键词2", "关键词3"]
featured: false
---
```

> **排序与精选说明**：
> - 首页顶部 Hero 卡片默认展示最新 `date` 的文章；
> - 加上 `featured: true` 的文章会自动进入首页「精选推荐」网格。

---

## 2. 写作质量与渲染避坑

1. **叙事结构**：深度技术长文建议 **3,000–5,000 字**，遵循「**真实痛点切入 → 第一直觉的坑 → 因果取舍与实测/源码证据 → 结语收束**」。
2. **禁止虚假互动过渡**：不要出现「上一篇发完后收到很多读者追问」「后台私信爆了」等模板化过渡语。
3. **脱敏红线**：发布前确保不含内部项目代号、内网域名/IP、未公开业务数据或个人隐私信息。
4. **Goldmark 粗体边界避坑**：Hugo 的 Goldmark 渲染器在中文标点紧贴 `**` 时会失效输出字面 `**`。
   - **禁止**：`**「核心概念」**`、`**（说明）**`
   - **正确**：`「**核心概念**」` 或 ` **核心概念** `（引号/括号放加粗外面，或加粗外侧留空格）。
5. **KaTeX 美元符号避坑**：站点已启用 KaTeX 行内公式。正文出现货币金额时，**必须转义为 `\$`**（如 `\$20`、`\$1.00`），避免同一段两个 `$` 把中间中文渲染为公式；代码反引号内不加反斜杠（`` `$HOME` ``）。

---

## 3. 封面图体系（无文字 + 5 种分类风格 + 1280px）

- **硬约束**：封面图**严禁任何文字、字母、数字、标签、水印或 `A → B → C` 流程图盒子**。
- **按分类匹配 5 种编辑部视觉语言**：
  1. **底层原理 / 基础学科**：*Quanta Magazine* 暖纸科学版画与几何插画（`#F5F1E8` 暖米纸底、陶土橙/普鲁士蓝/梅紫/松绿低饱和油墨）
  2. **开源拆解 / 计算机网络**：工程蓝图（深靛氰版 `#1B314C` 或暖米硫酸纸 `#EFECE4`）与精密机械/架构剖面图
  3. **工程实践**：Dieter Rams / Braun 极简工业设计自然光微距（哑光白陶瓷、阳极氧化铝、浅石台、一点暖橘点缀）
  4. **知识管理 / 随笔思考**：极简建筑光影或自然光静物摄影（清水混凝土、暖橡木、柔和阴影）
  5. **系统架构 / 平台**：极简雕塑感光学玻璃或深色精密微距，与浅色卡片穿插形成视觉节奏
- **压缩规范**：若使用位图封面，建议统一压缩为 **1280px JPEG（~120–200KB）** 并命名为 `cover.jpg`（模板通过 `.Resources.GetMatch "cover.*"` 自动识别）：
  ```bash
  # macOS 示例
  sips -s format jpeg -s formatOptions 82 -Z 1280 input.png --out content/blog/<slug>/cover.jpg
  ```

---

## 4. 正文配图体系（官方原图优先 + 多样化非流程图 SVG）

1. **优先本地化引入权威官方图**：涉及经典论文、公有领域数学图或开源仓库官方架构图时，下载到文章目录本地保存，校验非 404 HTML 且大小正常，并在图下注明来源（`*图源：...*`）。
2. **自绘 SVG 避免千篇一律方块流程图**：按内容形态选用真正合适的信息可视化（曲线图、2×2 象限散点、雷达图、分组柱状图、延迟瀑布流、并发泳道、同心安全环、协议帧切片、分层剖面图等）。
3. **按分类匹配低饱和纸媒配色**：
   - 工程实践：暖纸 `#f8f6f3` + 陶土 `#c96442` / 鼠尾草 `#4a8c6f` / 暖金 `#c48b3b`
   - 底层原理 / 数学：淡紫纸 `#f7f5f8` + 梅紫 `#8b4a6b` / 午夜靛 `#3a5a8c` / 暖铜 `#b57c4a`
   - 开源拆解 / 网络：冰灰纸 `#f4f6f9` + 普鲁士蓝 `#1e3a5f` / 钢青 `#2d5f7c` / 铜橘 `#b86b3a`
   - 平台与系统：浅暖灰 `#f6f5f2` + 单色阶炭灰 `#3f4d5a`/`#6e685f` + 陶土强调 `#c45b38`
   - 阅读与随笔：暖米 `#f6f6f2` + 松烟绿 `#2e5e4e` / 复古赭 `#9e7b3b` / 岩灰 `#5a6570`

---

## 5. 本地构建与渲染质检

在仓库根目录执行构建与渲染审计（确认 0 报错、0 断图、0 裸露 `**`）：

```bash
hugo --minify --cleanDestinationDir && python3 - <<'PY'
import glob, os, re
blog_root, pub_root = "content/blog", "public/blog"
pub, broken, bolds = 0, [], []
for md in sorted(glob.glob(f"{blog_root}/*/index.md")):
    txt = open(md, encoding="utf-8").read()
    if re.search(r"^draft:\s*true\s*$", txt, re.M): continue
    pub += 1
    slug, d = os.path.basename(os.path.dirname(md)), os.path.dirname(md)
    if not glob.glob(f"{d}/cover.*"): broken.append(f"{slug}: missing cover")
    for img in re.findall(r"!\[[^\]]*\]\(([^)]+)\)", txt):
        if not img.startswith("http") and not os.path.exists(os.path.join(d, img)):
            broken.append(f"{slug}/{img}")
    html = open(os.path.join(pub_root, slug, "index.html"), encoding="utf-8").read()
    cleaned = re.sub(r"<(pre|code|script|style)[^>]*>.*?</\1>", "", html, flags=re.S | re.I)
    if "**" in cleaned: bolds.append(slug)
print(f"Published: {pub} | Broken: {len(broken)} | Bold ** errs: {len(bolds)}")
for x in broken + bolds: print("  ISSUE:", x)
PY
```
