---
id: bond-cash-flows
title: 债券现金流
titleEn: Bond Cash Flows
summary: 一张每年付息、到期还本的债券，持有人在哪些时间能收到多少钱？
topic: bonds
order: 2
diagram:
  id: bond-cash-flows
  caption: 三年期国债的本息兑付
  alt: 从起息日持有面值一万元的三年期国债，前两年每年收息 162 元，第三年收息 162 元并收回本金 10,000 元。
sources:
  - id: mof-2024-174
    locator: 一、债券要素（三）（四）
  - id: sec-coupon-payment
    locator: 票息的计算
prerequisites:
  - coupon-rate
related:
  - present-value
aliases:
  - 付息
level: 入门
lab: bond
exercise:
  question: 三年总收款 10,486 元都是利息吗？
  answer: 其中 10,000 元是本金，162 × 3 = 486 元是利息。
review:
  version: 1
  date: 2026-12-23
  status: 已复核
  timeSensitive: false
  method: AI 辅助核对
  note: 核对还本日与年付息频率，第三年本金只计一次。
---

## 为什么最后一笔特别大？

以 2024 年记账式附息（十六期）国债为例。它的期限是 3 年，票面年利率是 1.62%，每年付息一次。假设从起息日起持有面值 10,000 元的这期国债，发行人按约兑付，暂不考虑税费。

每年的利息都是 **10,000 × 1.62% = 162 元**。第三年收到的 10,162 元中，有 10,000 元是收回的本金。三年合计利息为 **486 元**。

## 收到的钱都算收益吗？

计算净收益时，还要扣除买入支出。上图只列出持有期间的收款，实际买入价格可能与面值不同。图中按计息年度展示，约定付息日为每年 8 月 15 日，遇节假日顺延。
