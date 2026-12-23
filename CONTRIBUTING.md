# 新增一篇图解

1. 先在 `content/` 搜索概念名称、英文名和别名。如果已存在，补充原文和来源，保留既有 ID。
2. 在 `content/catalog.json` 查找或增加专题与来源。专题用从上到下的名称数组表示。来源按文件或版本分配 ID，链接指向能核对原文的页面。同一份文件可在不同文章中引用不同条款。
3. 参考 [票面利率](content/financial-markets/bonds/coupon-rate.md)，在相应专题目录创建 Markdown，第一行从 `---` 开始。正文从二级标题开始，页面会生成一级标题。
4. 按[图解规范](design-system/README.md)编辑 `design-system/templates/<图解 ID>.json` 或同名 SVG 源文件，运行 `npm run diagrams` 生成可下载的独立图。源文件和产物一起提交。图解应有 `viewBox`、标题和描述，避免脚本、事件处理器和外部资源。确认窄屏文字可读，点击原图能查看细节。
5. 在项目根目录运行 `npm run check` 和 `npm run build`，用 `npm run dev` 打开学习路径检查新文章、图解和关联跳转。

## 内容约定

| 字段 | 写法 |
| --- | --- |
| `id` | 全局唯一的小写英文、数字和连字符，例如 `bond-cash-flows`。网址为 `/learn/bond-cash-flows` |
| `title`、`titleEn`、`summary` | 中文标题、可选英文名、一句话解释或引导问题 |
| `topic` | 引用目录中的专题 ID，路径搬迁时可保持原有链接 |
| `order` | 可选的正整数，按从小到大的顺序阅读。设置后加入首页的债券学习路径。省略时仍可从全景图、图库或搜索进入。六条独立专题学习路径在 catalog 的 `paths` 中维护，`ids` 按阅读顺序列出。正文使用 `?path=路径ID` 保留学习上下文 |
| `diagram` | 发布时填写 `id`、简短图题 `caption` 和概述核心信息的 `alt` |
| `aliases`、`level`、`lab` | 可选别名列表、必填难度（入门或进阶）、可选计算器 ID（compound、discount、bond、loan、inflation） |
| `exercise` | 一道原创自测题和解答，分别写入 `question` 和 `answer` |
| `review` | 复核状态 `status`、日期 `date`、正整数版号 `version`、时效性 `timeSensitive`、核查方式 `method` 和核对说明 `note`。正式内容要求“已复核”，模型核查标“AI 辅助核对” |
| `sources` | 至少一项，每项写来源 `id` 和具体位置 `locator`，例如章、页、条款 |
| `prerequisites` | 可选的直接前置知识点 ID 列表，箭头由前置指向本篇，不能成环 |
| `related` | 可选的普通关联 ID 列表，声明一端即可双向跳转。同一对知识点优先展示前置关系 |

批量制作请按[项目 Skill 流程](docs/financial-skills.md)操作。新建条目优先用命令行预览和发布。手工改动已发布内容时，重新核对关联图文并更新版本和复核日期。

## 人工复核

- 明确区分原始数据、教学假设和计算结果。核对币种、单位、付息频率、时点、舍入方式，确保图和文中的数字一致。
- 涉及法规时标明适用地区、文件版本、效力时间和条款。失效版本需要明确标注。未经核实的知识点留在草稿区。
- `content/` 下的 Markdown 都会参与构建，`public/` 下的文件可直接访问。把本地草稿放在根目录 `drafts/`，未授权的原始教材放在 `private/` 或仓库外，提交前检查文件清单。
- 用 `npm run impact -- <来源或知识点ID>` 查找受影响文章与模板。在 `/map#<知识点ID>` 核对方向及跨专题关系。
- 自动检查覆盖内容结构、内部引用、前置循环、SVG 基础结构和产物同步。外部链接可访问性、资料时效、图解安全性和金融准确性仍需人工核验。
- 同一次修改应包括相关正文、图解、引用和关系。提交说明注明来源与影响范围，便于审核和一起回退。
