---
id: compound-interest
title: 复利
titleEn: Compound Interest
topic: time-value
summary: 上一年赚到的利息留在账户里，下一年会多赚多少钱？
diagram:
  id: compound-interest
  caption: 年复利 3% 下的两年本息变化
  alt: 初始本金一万元，第一年末有一万零三百元，第二年末有一万零六百零九元，其中九元来自第一年的利息。
sources:
  - id: sec-compound
    locator: Compound Interest 定义
prerequisites:
  - interest-rate
aliases:
  - 复息
level: 入门
lab: compound
exercise:
  question: 如果第一年取走全部利息，第二年还能收到 309 元吗？
  answer: 不能。剩下的本金只有 10,000 元，按 3% 计息仍为 300 元。
review:
  version: 1
  date: 2026-12-23
  status: 已复核
  timeSensitive: false
  method: AI 辅助核对
  note: 逐年计息与复利幂次结果一致。
---

## 第二年的 9 元从哪里来？

假设将 10,000 元按固定年利率 3% 存放两年，每年末结息并全部再投入，忽略税费。第一年得到 300 元利息，第二年开始时计息的金额变成 10,300 元。

第二年利息为 **10,300 × 3% = 309 元**。其中 300 元来自初始本金，另有 9 元来自第一年留存的 300 元利息。两年末本息合计 10,609 元。

## 如何从未来推回今天？

把 10,000 元按年复利增长两年，相当于连续乘两次 1.03。若想知道两年后的 10,609 元按同样的利率折回今天值多少，就连续除两次 1.03。
