# 设计工具的选择与复现

当前项目在 [产品说明](../apps/web/PRODUCT.md) 中记录读者与学习目标，在 [DESIGN.md](../DESIGN.md) 中维护视觉规则。一个项目只保留一套视觉规则，设计工具分工如下。

- [Taste Skill](https://github.com/Leonxlnx/taste-skill/tree/bada7b70eb0c0f0d59ebfeac5c3022d54646b0eb/skills/taste-skill) 用于页面构图、排版和跨设备检查。保留内容出处、既有交互和中文阅读顺序。
- [Impeccable](https://github.com/pbakaus/impeccable/tree/c65dbb6b6fa75df118629698b53190564d2e7843/.agents/skills/impeccable) 用于审查层级、对比度、响应式、键盘与异常状态。按需手动运行，不启用全局钩子。
- [DESIGN.md](https://github.com/google-labs-code/design.md) 的结构用于组织设计参数。图解采用能独立阅读的本地 SVG。当前没有引入外部组件服务、动效库或第二套配色生成器。

## 新工作区

在仓库根目录按需执行以下命令。它们面向 Codex，省略全局安装开关。无需这些工具也能开发和构建网站。

```sh
npx skills add Leonxlnx/taste-skill@bada7b70eb0c0f0d59ebfeac5c3022d54646b0eb --skill design-taste-frontend --agent codex
npx skills add pbakaus/impeccable@c65dbb6b6fa75df118629698b53190564d2e7843 --skill impeccable --agent codex
```

仓库不打包第三方工具、浏览器或检查缓存。首次使用 Impeccable 命令行可能需要下载对应版本的执行文件，浏览器截图需要 Chrome 或 Chromium。项目目录内的安装位置分别为 `.agents/skills/design-taste-frontend` 和 `.agents/skills/impeccable`。从仓库根目录打开 Codex 即可在后续任务中使用。
