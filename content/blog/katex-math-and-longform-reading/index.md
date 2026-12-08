---
title: "长文排版与 KaTeX 数学公式渲染演示"
date: 2026-10-02T10:00:00+08:00
description: "演示模板内置的 KaTeX 行内/块级公式渲染、Scroll-Spy 单轨目录、引用块以及点击图片 Lightbox 放大体验。"
categories: ["基础学科"]
tags: ["KaTeX", "数学", "长文阅读"]
featured: true
---

写技术原理、算法或基础学科文章时，数学公式和长文目录是刚需。本模板已通过 Goldmark Passthrough 与 KaTeX 完成开箱即用的配置。

## 一、行内与块级数学公式

支持标准的 `\( ... \)` 行内公式，例如欧拉恒等式 \( e^{i\pi} + 1 = 0 \)，也支持 `$$ ... $$` 块级公式：

$$
\text{Attention}(Q, K, V) = \text{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}\right)V
$$

以及黎曼 $\zeta$ 函数在 $\text{Re}(s) > 1$ 时的欧拉乘积展开：

$$
\zeta(s) = \sum_{n=1}^{\infty} \frac{1}{n^s} = \prod_{p\text{ prime}} \frac{1}{1 - p^{-s}}
$$

## 二、Scroll-Spy 目录与移动端折叠

> 桌面端右侧会自动固定单轨目录，并随阅读进度实时高亮当前小节；移动端则自动折叠为顶部可展开的 `<details>` 目录，不挤占正文宽度。

## 三、图片点击 Lightbox 放大

文章内任意插图（包括 SVG 架构图）均可直接点击全屏放大，按 `ESC` 或点击遮罩即可关闭。
