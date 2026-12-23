---
id: interest-rate
title: 利率
titleEn: Interest Rate
topic: rates
summary: 借 1,000 元付 50 元利息，和借 2,000 元付 80 元利息，哪笔年利率更高？
level: 入门
aliases:
  - 年利率
  - 利息
prerequisites:
  - credit
related:
  - simple-interest
sources:
  - id: cfpb-rate
    locator: Interest rate 与 Annual Percentage Rate
  - id: simple
    locator: 6.3 Simple Interest
lab: loan
diagram:
  id: interest-rate
  caption: 一年期利率的计算
  alt: 一年到期一次还本付息，无其他费用。50 元利息除以本金 1,000 元，得到 5% 的年利率。
exercise:
  question: 4% 升至 5%，上升几个百分点？
  answer: 上升 1 个百分点。若看相对增幅，则是 (5% − 4%) ÷ 4% = 25%。
review:
  date: 2026-12-23
  status: 已复核
  version: 1
  timeSensitive: false
  method: AI 辅助核对
  note: 按一年期一次性还款复算两笔比率，区分费用与利息。
---

## 先把期限和还款方式对齐

假设两笔借款都用满一年，到期一次还本付息且没有其他费用。第一笔利率是 50 ÷ 1,000 = 5%，第二笔是 80 ÷ 2,000 = 4%。虽然第二笔付的钱更多，但每借 100 元，第一笔要多付 1 元利息。

## 可以直接拿总利息除以贷款额吗？

上面的算法要求本金整年都在使用。若按月归还部分本金，余额会逐渐下降，需要按每期实际占用的资金计算。另收手续费时，还应将费用和支付日期一起考虑。
