---
id: bond-pricing
title: 债券定价
titleEn: Bond Pricing
topic: bond-valuation
order: 4
summary: 把每笔收款折算到今天，再相加，就得到这张债券的理论价格。
diagram:
  id: bond-pricing
  caption: 三笔现金流如何合成一个价格
  alt: 假设按年折现 3%，三年末的现金流现值依次约为 157.28 元、152.70 元、9299.67 元，合计约 9609.65 元。
sources:
  - id: openstax-bonds
    locator: 10.2 Bond Valuation，图 10.4
  - id: mof-2024-174
    locator: 一、债券要素（三）（四）
prerequisites:
  - bond-cash-flows
  - present-value
aliases:
  - 债券估值
level: 进阶
lab: bond
exercise:
  question: 折现率为零时，这三笔收款合计值多少？
  answer: 162 + 162 + 10,162 = 10,486 元。
review:
  version: 1
  date: 2026-12-23
  status: 已复核
  timeSensitive: false
  method: AI 辅助核对
  note: 逐期折现与年金加本金交叉计算。
---

## 每一笔收款值多少？

沿用面值 10,000 元、票面年利率 1.62% 的三年期国债。假设在起息日估值，按年付息、按期兑付，不计税费。为便于演算，三个期限都用 3% 的年折现率。

将三笔收款分别折现，得到 **162 ÷ 1.03 + 162 ÷ 1.03² + 10,162 ÷ 1.03³ ≈ 9,609.65 元**。这是根据假设算出的价格，实际市场报价还取决于交易时点和市场条件。

## 为什么价格低于面值？

如果按面值买入，每年 162 元的票息只相当于面值的 1.62%。当要求的收益率提高到 3% 时，同一组未来收款所对应的买入价格会降低。其他条件相同，折现率越高，现值越小。
