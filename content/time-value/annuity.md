---
id: annuity
title: 年金
titleEn: Annuity
topic: time-value
summary: 连续三年，每年末存入 1,000 元，为什么最后得到的金额比一次存入 3,000 元少？
level: 进阶
aliases:
  - 普通年金
  - 等额现金流
prerequisites:
  - future-value
related:
  - present-value
sources:
  - id: annuity
    locator: 5.2，Ordinary Annuity 的终值推导
lab: loan
diagram:
  id: annuity
  caption: 三笔存款到第三年末各值多少
  alt: 每年末存入 1,000 元，按年复利 5%。三笔存款到第三年末分别为 1,102.50 元、1,050 元和 1,000 元。
exercise:
  question: 若每笔都提前一年存入，终值会怎样？
  answer: 每一笔都多计一期利息。3,152.50 × 1.05，约为 3,310.13 元。
review:
  date: 2026-12-23
  status: 已复核
  version: 1
  timeSensitive: false
  method: AI 辅助核对
  note: 逐笔累加并对照等比数列求和，期末存入末笔不生息。
---

## 每一笔存款能生息多久？

年金是一系列等间隔、等金额的现金流。普通年金在每期末发生。假设年利率固定为 5%，按年复利，不计税费。第三年末刚存入最后一笔时，第一笔已经增长了两年，第二笔只增长了一年。

## 如何在同一天合计？

把三笔都推到第三年末，**1,000 × 1.05² + 1,000 × 1.05 + 1,000 = 3,152.50 元**。若期初一次存入 3,000 元，整笔钱会增长三年。即使投入总额相同，资金在账户里停留的时间也不同。
