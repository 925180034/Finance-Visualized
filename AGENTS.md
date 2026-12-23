# 图解金融项目指南

- 在仓库根目录使用 npm workspaces。开发命令见 README.md，内容修改遵循 CONTRIBUTING.md。
- 网站代码放在 apps/web，知识结构和校验放在 packages/knowledge。CLI 与网站共用读取逻辑。
- 公开内容以 Git 中的 Markdown、catalog.json 和 design-system 的 SVG 或 JSON 模板为准。保留已发布的知识点 ID，不随文件夹、教材编号或标题变动。
- 改动数字、定义或条款时核对原始资料，复算示例，同时检查引用该内容的图和文章。将缺少依据的结论留在草稿中。
- 不把凭据、未授权教材、私有笔记放进公开内容。首次引入数据库或在线编辑前，先阅读 docs/architecture.md 中的内容归属与迁移方案。
- 修改后执行 npm run check。涉及页面、路由或内容时再执行 npm run build，检查桌面和手机上的图解与来源。
- 设计或调整网站前先读 apps/web/PRODUCT.md 和 DESIGN.md。使用项目内的设计工具时，按 docs/design-tools.md 分工，保持中文正文、来源与数字准确。
- 编辑金融知识时参考 docs/financial-skills.md。网站与图解配色来自 DESIGN.md，修改 design-system/ 源文件后执行 npm run diagrams，并提交生成结果。用 npm run impact -- <ID> 检查受影响的文章和图解。
