# 金融图解制作规范

[DESIGN.md](../DESIGN.md) 中的 `colors` 同时生成网站的 CSS 变量和可独立下载的 SVG。页面通过 `var(--primary)` 引用主色，图解中写 `{{primary}}`。图稿、符号和品牌插图都保留在这个目录。

`npm run diagrams` 使用 `night` 覆盖相应颜色，把同一份模板的深色版写入 `apps/web/public/diagrams/night/`。两种配色共用一组读图提示。调整图中对象或数字时，同步核对 [diagram-guide.ts](../apps/web/src/app/diagram-guide.ts) 里对应 ID 的矩形范围和讲解顺序。坐标按 880 × 300 的画布填写。未配置提示的新图仍可查看、收藏和下载。

## 两种图稿来源

`templates/` 下每个图解 ID 只选一种源文件。需要精细布局时直接编写带变量的 SVG。三项式图解用 JSON 表达数据，由 [graphic.ts](../packages/knowledge/graphic.ts) 排版，参考[市盈率](templates/pe-ratio.json)。两者均由 `npm run diagrams` 生成独立图。图题和替代文字在 JSON 与正文中保持一致。

JSON 使用 `type`、`caption`、`alt` 和含三项的 `items`。每项有 `symbol`、`label`、`value`，后两个字段各不超过 11 字。标题上限 28 字。下列类型可一起用于新文章。

| 场景 | 类型 | 例图 |
| --- | --- | --- |
| 时间轴、生命周期 | `timeline`、`lifecycle` | [普通年金](../apps/web/public/diagrams/annuity.svg)、[债券](../apps/web/public/diagrams/bond.svg) |
| 资金流、交易流程、因果 | `flow`、`cause` | [基金](../apps/web/public/diagrams/mutual-fund.svg)、[市场风险](../apps/web/public/diagrams/market-risk.svg) |
| 循环、层级、汇总 | `cycle`、`tree`、`split` | [信用](../apps/web/public/diagrams/credit.svg)、[指数基金](../apps/web/public/diagrams/index-fund.svg)、[流动性](../apps/web/public/diagrams/liquidity-risk.svg) |
| 情景比较、乘除公式、资产减负债 | `compare`、`multiply`、`divide`、`balance` | [风险分散](../apps/web/public/diagrams/diversification.svg)、[股票市值](../apps/web/public/diagrams/market-cap.svg)、[利率](../apps/web/public/diagrams/interest-rate.svg)、[基金净值](../apps/web/public/diagrams/nav.svg) |

可用符号名包括 `bank`、`person`、`company`、`coins`、`coin`、`basket`、`wallet`、`chart`、`stock`、`clock`、`fund`、`shield`、`book`、`ticket`、`scale`、`percent` 与 `certificate`。独立图标见 [symbols 成图](../apps/web/public/symbols/)。首页两幅场景插图保存在 [brand](brand/)。

## 曲线与关系模板

[plots.ts](plots.ts) 中的 `plot` 将实际数值映射到坐标轴，支持折线、散点和图例。示例数据为教学假设，不计入正式图库。

- [供需交点](examples/supply-demand.svg) 演示两条曲线的均衡点，概念参照[圣路易斯联储对市场均衡的解释](https://www.stlouisfed.org/publications/regional-economist/2022/dec/employment-fluctuations-world-oil-market)。
- [期权到期损益](examples/option-payoff.svg) 按每单位 `max(到期价 − 100, 0) − 5` 计算，忽略费用与资金时间价值。术语参照 [Investor.gov 期权入门](https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins-63)。
- [风险与收益](examples/risk-return.svg) 用三组虚构的同期间年化波动率和收益率展示散点。
- [机构关系](examples/institutions.svg) 按存款和贷款两份合同标出资金方向，参照 [IMF 对银行职能的介绍](https://www.imf.org/en/publications/fandd/issues/series/back-to-basics/banks)。

## 手工排版的原理图

从一个读者问题出发，选取与数据关系相符的模板。每个模板都有一张可直接查看的成图。

| 读者问题 | 表达方式 | 可编辑模板 | 独立图解 |
| --- | --- | --- | --- |
| 每年收到多少利息 | 两个已知量与一个结果 | [票面利率](templates/coupon-rate.svg) | [看图](../apps/web/public/diagrams/coupon-rate.svg) |
| 在什么时点收到钱 | 从起息到还本的时间轴 | [债券现金流](templates/bond-cash-flows.svg) | [看图](../apps/web/public/diagrams/bond-cash-flows.svg) |
| 上一期的利息如何继续计息 | 连续时点的本息变化 | [复利](templates/compound-interest.svg) | [看图](../apps/web/public/diagrams/compound-interest.svg) |
| 同一金额晚收到会怎样 | 逐期比较现值 | [现金流折现](templates/present-value.svg) | [看图](../apps/web/public/diagrams/present-value.svg) |
| 三笔未来收款如何得到一个价格 | 分项折现后合计 | [债券定价](templates/bond-pricing.svg) | [看图](../apps/web/public/diagrams/bond-pricing.svg) |
| 价格与收益率如何对应 | 坐标曲线与关键点 | [到期收益率](templates/yield-to-maturity.svg) | [看图](../apps/web/public/diagrams/yield-to-maturity.svg) |
| 只改变利率会怎样 | 同一估值日的两种情景 | [利率风险](templates/interest-rate-risk.svg) | [看图](../apps/web/public/diagrams/interest-rate-risk.svg) |

## 版式与语义

- 横图采用 `viewBox="0 0 880 300"`。主体距左右边缘宜留 32 至 48 个单位。说明文字通常为 18 至 22，重点金额为 24 至 34。使用系统黑体与明确的字重，金额对齐，图内保留单位和计算时点。
- 用 `mist` 作图底，`ink` 和 `muted` 区分正文与辅助标注，`primary` 强调本金、主要路径与数值，`gold` 和 `amber` 提示利息、变化或需要对照的结果。浅色填充配深色文字，另用线型、文字和位置区分数据。
- 时间轴从左向右。先标明收付款视角，流入、流出分别标正负号。图标只表达种类，金额写在对应时点。比较情景时标明保持不变的条件。曲线标明轴名、单位和取值范围，关键点按公式核算。
- 定义本金、每期利率、期数和计息频率后再代入。区分百分比和百分点。采用未舍入数值计算总额，展示人民币时精确到分，整数可省略小数。约数加上“约”或“≈”。

## 复用符号

在每张图的 `<defs>` 中按需引入一次符号文件。图形以局部原点定位，使用 `<use>` 平移、旋转或缩放。独立的金额、利率、时点留在模板中，复用时便于替换。

| 引入 | 内部 ID | 用法 |
| --- | --- | --- |
| `{{@certificate}}` | `#certificate` | 空白债券和印章，另放票面利率文字 |
| `{{@cash}}` | `#note`、`#coin`、`#interest` | 本金纸钞、单枚硬币、利息币堆 |
| `{{@arrow}}` | `#arrow` | 计算或变化方向，两端另标含义 |
| `{{@dots}}` | `#dots` | 背景点阵，使用 `fill="url(#dots)"` |

```svg
<defs>{{@cash}} {{@arrow}}</defs>
<use href="#note" x="180" y="110"/>
<use href="#arrow" x="310" y="110"/>
<use href="#interest" x="440" y="110"/>
```

## 制作与验收

1. 复制模板到 `templates/<图解ID>.svg`，填写 `title` 和 `desc`，标明假设和结论。使用本地图形、内部 ID 和颜色变量。首页教学票据及站点图标在 `brand/`。
2. 在文章 YAML 填入 `diagram.id`、`caption` 和 `alt`。图题概括问题，替代文字应让无法看图的读者听到关键数字和结论。
3. 在仓库根目录运行 `npm run diagrams`。提交源模板和生成的 `apps/web/public/diagrams/` 文件。若更新品牌或色板，还要提交相应的 `public/bond.svg`、`src/app/icon.svg` 和 `src/app/palette.css`。
4. `npm run check:diagrams` 只读检查 XML、图题、描述、内部引用、常见主动内容和生成结果是否同步。人工检查原稿、外部依赖和金融准确性。在图库、正文和下载原图中分别检查窄屏标签与图形是否相互遮挡。
