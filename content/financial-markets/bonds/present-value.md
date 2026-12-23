---
id: present-value
title: 现值与现金流折现
titleEn: Present Value
topic: time-value
order: 3
summary: 同样是 162 元，明年收到和三年后收到，今天各值多少钱？
diagram:
  id: present-value
  caption: 同一笔票息在不同时点的现值
  alt: 按年折现率 3% 计算，一、二、三年后各收取的 162 元分别折合今天的 157.28、152.70、148.25 元。
sources:
  - id: openstax-bonds
    locator: 10.2 Bond Valuation，现金流现值
  - id: mof-2024-174
    locator: 一、债券要素（三）（四）
prerequisites:
  - compound-interest
related:
  - bond-cash-flows
aliases:
  - 现值
  - PV
  - 现金流折现
level: 入门
lab: discount
exercise:
  question: 按年折现率 3%，一年后的 103 元今天值多少？
  answer: 103 ÷ 1.03 = 100 元。
review:
  version: 1
  date: 2026-12-23
  status: 已复核
  timeSensitive: false
  method: AI 辅助核对
  note: 逐期核对现值，保持同一估值日。
---

## 怎样把明年的钱换成今天的钱？

假设一笔钱按年复利 3% 增长。要让它在一年后变成 162 元，今天应有 **162 ÷ 1.03 ≈ 157.28 元**。这个倒推的过程叫作折现。3% 是本例的教学假设。

如果要等两年，今天的金额还要再除一次 1.03。对第 n 年末收到的一笔钱，**现值 = 未来金额 ÷ (1 + 年折现率)ⁿ**。

## 为什么要分别折现？

同样的 162 元，在正折现率下，收款时间越晚，折算到今天的金额越少。图中只比较三次票息。为整张债券估值时，还要把第三年归还的 10,000 元本金一起折现。
