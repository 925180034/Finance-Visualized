# 图解金融 · Finance Visualized

用一张可编辑的图、一个具体问题和可核对的来源解释一个金融概念。

第一条学习路径从一张面值 10,000 元的三年期附息国债出发，用五张图串起票息、收款、折现与估值。票面利率和付息方式取自财政部发行文件，面值和试算折现率是教学假设。样例尚未与考试教材逐章核对。

[票面利率](content/financial-markets/bonds/coupon-rate.md) → [债券现金流](content/financial-markets/bonds/bond-cash-flows.md) → [现金流折现](content/financial-markets/bonds/present-value.md) → [债券定价](content/financial-markets/bonds/bond-pricing.md) → [到期收益率](content/financial-markets/bonds/yield-to-maturity.md)

![面值一万元的三年期国债每年收息 162 元，最后一期另收本金](apps/web/public/diagrams/bond-cash-flows.svg)

## 本地运行

使用 Node.js 24 和 npm，在有 `package-lock.json` 的项目根目录执行。开发环境无需数据库、云账号或环境变量。

```sh
npm ci
npm run dev
```

打开 [图解金融首页](http://localhost:4521/)，应进入「读懂一张债券」。开发和生产预览都只监听本机的 `127.0.0.1:4521`，同一时间运行其中一个。远程开发时，请转发服务器的 `4521` 端口，使用客户端为它分配的本地地址。

从首页按顺序学习，拖动年折现率查看价格变化。用 Ctrl / Cmd + K 搜索知识点，用图解图库按图查找。点击图片可放大查看，按 Esc 退出，图下方可下载 SVG。修改 Markdown 后刷新页面即可查看，新增路由后如未出现可重启开发服务器。

| 命令 | 用途 |
| --- | --- |
| `npm run check:content` | 检查知识点结构、首页、专题、关联、来源和图解文件 |
| `npm run check` | 内容校验、单元测试、TypeScript 和 Biome 检查 |
| `npm run format` | 格式化代码，保留 Markdown 头部的 YAML 缩进 |
| `npm run build` | 校验内容并构建 Next.js 生产版本 |
| `npm start` | 在构建后本地预览生产版本 |

## 项目目录

```text
Finance-Visualized/
├── apps/web/
│   ├── src/app/                 网站入口和 /learn/[id] 知识页
│   ├── src/library.ts           网站读取内容的入口
│   └── public/diagrams/         可公开的 SVG 源文件
├── content/
│   ├── catalog.json             首页 ID、专题路径、来源索引
│   └── financial-markets/       按领域归档的 Markdown
├── packages/knowledge/          读取、校验、关联检查及测试
├── scripts/check-content.ts     内容检查命令
└── docs/architecture.md         选型理由、数据库引入条件与阶段计划
```

- [新增图解与提交检查](CONTRIBUTING.md)
- [架构评估与后续路线](docs/architecture.md)
- [视觉规范](DESIGN.md) 与 [设计工具](docs/design-tools.md)
- [项目协作约定](AGENTS.md)

当前包含学习路径、图解图库、关键词搜索和债券试算，尚未部署或接入账号、在线后台和云数据库。代码与图文的对外授权方式待维护者确定。
