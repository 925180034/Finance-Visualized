---
id: yield-to-maturity
title: 到期收益率
titleEn: Yield to Maturity · YTM
topic: bond-valuation
order: 5
summary: 如果知道买入价格，怎样反推让所有未来收款现值之和等于价格的年利率？
diagram:
  id: yield-to-maturity
  caption: 由债券价格反查到期收益率
  alt: 其他条件不变，收益率为 1.62% 时价格为一万元，3% 时约为 9609.65 元，5% 时约为 9079.54 元。
sources:
  - id: finra-yield
    locator: Yield to maturity (YTM)
  - id: mof-2024-174
    locator: 一、债券要素（三）（四）
prerequisites:
  - bond-pricing
related:
  - coupon-rate
  - interest-rate-risk
aliases:
  - YTM
level: 进阶
lab: bond
exercise:
  question: 在文中条件下，按面值买入时到期收益率是多少？
  answer: 1.62%。按票面利率折现，现值合计恰好等于面值。
review:
  version: 1
  date: 2026-12-23
  status: 已复核
  timeSensitive: false
  method: AI 辅助核对
  note: 核对 FINRA 定义，用三档利率代回核算。
---

## 从价格倒推利率

假设在起息日以 9,609.65 元的教学示例价买入，未来三个年末依次收到 162 元、162 元和 10,162 元。寻找一个年利率，让三笔收款按这个利率折现后正好等于买价。

试算发现，用 1.62% 折现时，现值合计为 10,000 元，高于买价。用 5% 时只有约 9,079.54 元，低于买价。逐步缩小范围，可以得到 **到期收益率约为 3%**。

## 持有到期就能赚到这个收益率吗？

本例假设按约付息还本，忽略税费。要让持有期末财富对应的年化复合回报达到这一收益率，还需中途收到的票息也能按相同利率再投资。若提前出售、兑付情况变化或再投资利率不同，实际回报会发生变化。
