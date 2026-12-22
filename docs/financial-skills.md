# 项目内的金融知识工作流程

在 Finance-Visualized 仓库根目录打开 Codex 新会话，用下表中的名字指定工作流程。五个 Skill 随仓库保存，供编辑和校对时调用。网站构建和读者访问无需运行模型。

| 阶段与说明 | 可直接使用的提示 |
| --- | --- |
| [资料提取](../.agents/skills/knowledge-extraction/SKILL.md) | `$knowledge-extraction 从指定公告中提取票息条款和原文定位，把教学假设分开列出。` |
| [知识组织](../.agents/skills/knowledge-organization/SKILL.md) | `$knowledge-organization 检查复利、折现、债券定价的学习顺序和跨专题关系。` |
| [概念讲解](../.agents/skills/financial-explanation/SKILL.md) | `$financial-explanation 用两年期例子解释复利，列出第二年利息的组成。` |
| [图解制作](../.agents/skills/financial-visualization/SKILL.md) | `$financial-visualization 为两种利率情景制作对照图，在图中标出不变的条件。` |
| [内容复核](../.agents/skills/knowledge-review/SKILL.md) | `$knowledge-review 按照原文与独立复算结果审阅 bond-pricing 及引用它的文章和图解。` |

## 在本地检查变更范围

在仓库根目录执行以下任一命令。

```sh
npm run impact -- sec-compound
npm run impact -- bond-pricing
```

输入来源 ID 或知识点 ID，输出文章网址、图解模板和检查理由。直接引用和沿前置关系依赖的文章标为「核查」。相邻的普通关联和共用图解标为「建议对照」。命令只读取显式关系，正文里未登记的同一笔金额、假设和条款还需全文检索。

## 接入教材前后

现在可以用公开资料完成整理、制图和复核。教材到位后，先在本地记录书名、版次、章节、页码、考试要求及知识点 ID，逐条核对定义、例题和口径差异。原始材料留在 `private/` 或仓库外，未核实的提取结果留在 `drafts/`。正式文章遵守[贡献约定](../CONTRIBUTING.md)。教材批量导入和版次映射仍待实现。
