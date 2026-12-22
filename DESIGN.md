---
name: 图解金融
colors:
  ink: "#192841"
  primary: "#234f9e"
  muted: "#51617c"
  deep: "#102954"
  gold: "#88551a"
  accent: "#af6817"
  rule: "#d9e0ed"
  paper: "#f6f8fc"
  canvas: "#f0f4fc"
  white: "#ffffff"
  cream: "#fffaf0"
  selection: "#d4e3ff"
  blue: "#4975ba"
  line: "#809cc9"
  edge: "#b5c9e9"
  ice: "#e3ecff"
  mist: "#f6f9ff"
  amber: "#edab40"
  honey: "#ffdc8c"
  sand: "#fff3d5"
  ochre: "#98601c"
  bronze: "#66390e"
  faint: "#e3cc9c"
typography:
  chapter:
    fontFamily: Georgia
    fontSize: 1.4375rem
  display:
    fontFamily: Noto Serif SC
    fontSize: 3.5rem
  body:
    fontFamily: system-ui
    fontSize: 1.0625rem
spacing:
  sm: 8px
  md: 16px
  lg: 32px
rounded:
  compact: 4px
  small: 6px
  medium: 12px
---

# 图解金融的视觉语言

## 阅读与品牌
主视觉采用深蓝色铜版票据、象牙白纸面和琥珀色印章。大标题使用中文宋体，正文与控件使用系统黑体。数字使用等宽数字字形，让小数点、金额和百分号容易对照。深蓝标记当前阅读位置和主要操作，金色提示利息。对比项同时标明名称，颜色不单独承担含义。

## 首页
一张教学债券串起同一组数字。票面的弧线、网纹、分券和印记仅用于教学插图。学习目录按知识顺序排列，旁边提供可操作的价格试算。保持可见的单位与假设。首页只推荐已有课程。

## 阅读页
宽屏左边显示学习路径，中间放问题、原理图和解释，右边放本篇目录。窄屏先收起页内导航，再将学习路径折叠到正文之前。正文约 38 至 44 个汉字一行，行高 1.9。标题与图解之间只留一个导读段落。翻页时保留稳定网址。

## 图解
颜色以本文件的 colors 为准。图解模板与符号见 [制作规范](design-system/README.md)，用 `npm run diagrams` 生成独立 SVG 文件，带 title、desc 和 viewBox，正文另提供可读替代文字和原图入口。默认横图 880 × 300。时间轴由左至右，箭头说明资金或计算方向，横纵轴注明量纲。金额默认单位为元，演算保留完整精度，展示时四舍五入到分。公式先定义符号，再代入金额和时点。复用图解前核对条件。

## 交互验收
对话框打开后焦点进入控件，Esc 返回触发元素。搜索支持中文、英文名、简称和正文，空结果说明如何改关键词。检查 320、390、768、1024 与 1440 像素宽度，键盘焦点清楚，放大原图后可平移。避免自动播放动效与无意义的进度百分比。

## 知识全景
桌面按领域分行，沿学习方向从左向右阅读。手机把领域改为列，沿上到下阅读。深蓝实心节点表示当前选择，蓝色实线箭头由前置知识指向后续知识，琥珀色虚线表示双向关联。文字目录、分组链接和文章入口提供同样的阅读路径。网址片段保留所选知识点。
