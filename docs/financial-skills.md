# 项目内的金融知识工作流程

在 Finance-Visualized 仓库根目录打开 Codex 新会话，用下表中的名字指定工作流程。五个专项 Skill 和一个批量创作 Skill 随仓库保存，供编辑和校对时调用。网站构建和读者访问无需运行模型。

| 阶段与说明 | 可直接使用的提示 |
| --- | --- |
| [资料提取](../.agents/skills/knowledge-extraction/SKILL.md) | `$knowledge-extraction 从指定公告中提取票息条款和原文定位，把教学假设分开列出。` |
| [知识组织](../.agents/skills/knowledge-organization/SKILL.md) | `$knowledge-organization 检查复利、折现、债券定价的学习顺序和跨专题关系。` |
| [概念讲解](../.agents/skills/financial-explanation/SKILL.md) | `$financial-explanation 用两年期例子解释复利，列出第二年利息的组成。` |
| [图解制作](../.agents/skills/financial-visualization/SKILL.md) | `$financial-visualization 为两种利率情景制作对照图，在图中标出不变的条件。` |
| [内容复核](../.agents/skills/knowledge-review/SKILL.md) | `$knowledge-review 按照原文与独立复算结果审阅 bond-pricing 及引用它的文章和图解。` |

## 从选题到网站

项目级 [finance-publishing](../.agents/skills/finance-publishing/SKILL.md) 串起上面的五个步骤。示例请求为“$finance-publishing 以息票再投资为主题核对资料，撰写一篇含计算、自测和图解的中文草稿，给出图文预览和待核项”。它使用当前 Codex 会话执行检索、写作和复核。下面的命令负责生成工作文件、校验和转换，不会自行调用付费模型、上传资料或推送 Git。

1. 运行 `npm run author -- init coupon-reinvestment`。在忽略提交的 `drafts/` 下生成 JSON 空表与 `.prompt.md` 创作任务。已存在的文件会保留。可一次传入多个用空格分隔的 ID。
2. 模型根据查证结果填写 `lesson` 和 `graphic`。参考 [股票正文](../content/stocks/stock.md) 与[三项绘图数据](../design-system/templates/stock.json)。来源定位、复核说明和教学假设应能由他人核对。填写完成后，将状态设为“待复核”。
3. 运行 `npm run author -- review coupon-reinvestment`。生成草稿 Markdown、SVG 和一份记录正文、图形、出处与专题的预览快照。相互引用的草稿一起检查。重名、错误出处 ID、无效图形、悬空或循环的前置关系会报错。
4. 打开预览，回到原始依据，独立复算数字，核对字号、方向、自测解答与教学边界。通过后改为“已复核”，填写实际核查方式、日期和依据，重新运行 review。缺乏依据时让条目留在草稿。
5. 需要正式写入项目时，运行 `npm run author -- publish coupon-reinvestment`。只有已复核、通过检查且与快照一致的新条目可以写入。命令输出 Markdown、JSON 模板及独立 SVG，保留已有内容。若要加入指定学习路径，更新 `content/catalog.json` 内的 `paths`。最后运行 `npm run diagrams`、`npm run check` 与 `npm run build`。

状态和说明由编写者或审核者填写。快照用于发现预览后的变化，无法证明引用本身准确或已经由独立人员签审。公开部署前还需人工核对内容、时效与授权。

## 在本地检查变更范围

在仓库根目录执行以下任一命令。

```sh
npm run impact -- sec-compound
npm run impact -- bond-pricing
```

输入来源 ID 或知识点 ID，输出文章网址、图解模板和检查理由。直接引用和沿前置关系依赖的文章标为「核查」。相邻的普通关联和共用图解标为「建议对照」。命令只读取显式关系，正文里未登记的同一笔金额、假设和条款还需全文检索。

## 接入教材前后

现在可以用公开资料完成整理、制图和复核。教材到位后，先在本地记录书名、版次、章节、页码、考试要求及知识点 ID，逐条核对定义、例题和口径差异。原始材料留在 `private/` 或仓库外，未核实的提取结果留在 `drafts/`。正式文章遵守[贡献约定](../CONTRIBUTING.md)。教材批量导入和版次映射仍待实现。
