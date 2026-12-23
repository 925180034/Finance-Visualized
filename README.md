# 图解金融 · Finance Visualized

用一张可编辑的图、一个具体问题和可核对的来源解释一个金融概念。

通过 6 条入门路径阅读 30 篇中英双语标题的中文讲解。每篇都有可下载图解、原始资料定位、原创自测和复核记录。当前内容取自公开资料与教学演算，使用 AI 辅助核对，仍待专业人员和指定教材逐章审阅。

| 学习路径 | 入口 | 内容 |
| --- | --- | --- |
| 货币基础 | [货币](content/money/money.md) | 信用、利率、通胀与购买力 |
| 时间价值 | [单利](content/time-value/simple-interest.md) | 复利、终值、现值与年金 |
| 股票入门 | [股票](content/stocks/stock.md) | 股息、市值、市盈率与市净率 |
| 债券入门 | [债券](content/bonds/bond.md) | 票息、现金流、定价与到期收益率 |
| 基金入门 | [基金](content/funds/mutual-fund.md) | 净值、ETF、主动基金与指数基金 |
| 风险管理 | [信用风险](content/credit-risk/credit-risk.md) | 市场、流动性、利率与风险分散 |

原有的「读懂一张债券」五节课保留在首页下方。票面利率和付息方式取自财政部发行文件，持有面值和试算折现率为教学假设。

![面值一万元的三年期国债每年收息 162 元，最后一期另收本金](apps/web/public/diagrams/bond-cash-flows.svg)

[知识全景](http://localhost:4521/map) 的完整目录规划了 12 个领域、53 个专题。目前有讲解的 6 个领域、14 个专题出现在互动目录里。选择节点可沿前置或相关关系阅读，也能只看跨专题关系。[图解图库](http://localhost:4521/gallery) 可按学习路径筛选。

### 金融实验室

[实验室](http://localhost:4521/lab) 提供 8 个交互模型。图上可横向拖动、点按或聚焦后用方向键移动。复利、折现、还款和购买力图可逐年或逐月读数，债券、股票市值、ETF 折溢价和风险分散图会同步调整参数。每页附有假设、计算明细、讲解与来源。

进入[风险分散](http://localhost:4521/lab/diversification)，点击「设为对照」，再选「两只都跌 20%」，拖动甲的期初权重观察期末价值。情景按钮会以默认示例为基础重设所有输入。「载入参数」可还原对照时的输入。对照仅在当前模型页面暂存。

### 练习与错题

[练习与错题](http://localhost:4521/practice) 按现有 6 条学习路径分章，每章 5 道单选题，共 30 题。每题提交后显示答案和解析，可离开后继续。成绩页可逐题回看或重练错题。再次开始同一章会替换该章上一次的答卷。

随堂自测、章节测试与重练共用错题本。答错自动收录，再答对自动移出，重练不会改写原章节成绩或手动设置的学习进度。练习记录与笔记均保存在当前浏览器。

## 本地运行

使用 Node.js 24 和 npm，在有 `package-lock.json` 的项目根目录执行。开发环境无需数据库、云账号或环境变量。

```sh
npm ci
npm run dev
```

打开 [图解金融首页](http://localhost:4521/)，应看到「用图解，读懂金融」。开发和生产预览都只监听本机的 `127.0.0.1:4521`，同一时间运行其中一个。远程开发时，请转发服务器的 `4521` 端口，使用客户端为它分配的本地地址。

### 试用阅读与学习记录

- 从[复利](http://localhost:4521/learn/compound-interest?path=time)试读。点「逐步读图」依次看讲解，也可以直接点图中对应位置。图下可放大或下载浅底 SVG。
- 用阅读工具调整字号、进入专注模式、记笔记或加入待复习。打开文章会记录浏览，点文末的「标记为已学完」才计入专题完成进度。
- 从首页继续上一次阅读，或在[我的学习](http://localhost:4521/study)查看专题进度、文章与图解收藏、笔记和历史。点近 16 周日历中有记录的日期，可筛选当日读过的文章。
- 按 Ctrl / Cmd + K 搜索，使用上下方向键和回车打开结果。空输入时可查看或清空最近六次选中结果的搜索词。按 Esc 退出弹窗。

学习数据只存于当前浏览器的本地存储。同一浏览器需使用相同协议、主机名和端口才能读到原记录。更换设备或转发端口不会同步，清除网站数据会删除记录和笔记。

修改 Markdown 后刷新页面即可查看，新增路由后如未出现可重启开发服务器。

| 命令 | 用途 |
| --- | --- |
| `npm run author -- init <id>` | 生成结构化草稿和 AI 写作任务，后续步骤见[工作流程](docs/financial-skills.md) |
| `npm run diagrams` | 由设计规范、模板和图形符号生成配色、品牌图与可下载 SVG |
| `npm run check:diagrams` | 检查图稿结构、引用与生成文件是否同步 |
| `npm run impact -- bond-pricing` | 用知识点 ID 或来源 ID 查询受影响文章与图解 |
| `npm run check:content` | 检查知识点结构、首页、专题、关联、来源和图解文件 |
| `npm run check` | 内容校验、单元测试、TypeScript 和 Biome 检查 |
| `npm run format` | 格式化代码，保留 Markdown 头部的 YAML 缩进 |
| `npm run build` | 校验内容并构建 Next.js 生产版本 |
| `npm start` | 在构建后本地预览生产版本 |

## 项目目录

```text
Finance-Visualized/
├── apps/web/
│   ├── src/app/                 首页、全景图、图库、实验室、练习、知识页和学习中心
│   ├── src/library.ts           网站读取内容的入口
│   └── public/diagrams/         可下载的生成版 SVG
├── .agents/skills/              金融知识编写和复核流程
├── design-system/               图解模板、符号和品牌图源文件
├── content/
│   ├── catalog.json             领域、专题、学习路径与来源索引
│   ├── practice.json            以知识点 ID 关联的补充题干、选项与正确选项索引
│   └── 各领域目录/              按领域归档的 Markdown
├── packages/knowledge/          读取、校验、关联检查及测试
├── scripts/                     图解生成、内容检查和影响查询
└── docs/architecture.md         选型理由、数据库引入条件与阶段计划
```

- [新增图解与提交检查](CONTRIBUTING.md)
- [架构评估与后续路线](docs/architecture.md)
- [视觉规范](DESIGN.md) 与 [设计工具](docs/design-tools.md)
- [图解模板与符号](design-system/README.md) 和 [金融内容创作与复核流程](docs/financial-skills.md)
- [项目协作约定](AGENTS.md)

当前尚未部署或接入账号、在线后台和云数据库。代码与图文的对外授权方式待维护者确定。
