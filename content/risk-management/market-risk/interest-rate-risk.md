---
id: interest-rate-risk
title: 利率风险
titleEn: Interest Rate Risk
topic: market-risk
summary: 每年收到的票息没有变，为什么债券的转手价格可能下跌？
prerequisites:
  - bond-pricing
related:
  - market-risk
  - yield-to-maturity
diagram:
  id: interest-rate-risk
  caption: 同一估值日，两种市场利率情景
  alt: 假设要求收益率从 1.62% 升至 3%，三笔固定收款不变，估值从一万元降至 9609.65 元，减少约 390.35 元。
sources:
  - id: sec-bond-risk
    locator: Interest rate risk
  - id: mof-2024-174
    locator: 一、债券要素（三）（四）
  - id: openstax-bonds
    locator: 10.2 Bond Valuation
aliases:
  - 利率敏感性
level: 进阶
lab: bond
exercise:
  question: 1.62% 升到 3% 相差多少个百分点？
  answer: 相差 1.38 个百分点，即 138 个基点。
review:
  version: 1
  date: 2026-12-23
  status: 已复核
  timeSensitive: false
  method: AI 辅助核对
  note: 对照同日不变现金流，核实 390.35 元价差。
---

## 价格为什么会下降？

假设一张债券的面值为 10,000 元，剩余三年，每年付息 162 元，到期还本。比较同一估值日的两个情景，假设都按期兑付，各期限使用相同年折现率，按年复利，忽略税费。

市场要求收益率为 1.62% 时，这些收款折回今天正好是 10,000 元。若要求收益率升至 3%，新买家只愿为相同的收款支付约 9,609.65 元。两种情景相差约 **390.35 元**。

## 估值下降意味着已经亏损吗？

两种价格的差额反映同一组现金流对利率变化的敏感程度。它不是一笔已经发生的交易损失。若在到期前卖出，实际结果还取决于买入成本、卖出价格、已收票息和费用。若按约持有至到期，合同规定的本金和票息金额不会因这次利率变化而改变。
