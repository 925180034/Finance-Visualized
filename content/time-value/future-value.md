---
id: future-value
title: 终值
titleEn: Future Value
topic: time-value
summary: 今天的一笔钱如果持续生息，到了约定日期能累积到多少？
level: 入门
aliases:
  - FV
  - 未来值
prerequisites:
  - compound-interest
related:
  - present-value
sources:
  - id: sec-compound
    locator: Compound Interest 定义
  - id: annuity
    locator: 5.2，单笔付款累积至期末
lab: compound
diagram:
  id: future-value
  caption: 把今天的本金推到两年后
  alt: 5,000 元按固定年利率 4% 逐年复利，无额外收支，一年后 5,200 元，两年后 5,408 元。
exercise:
  question: 两年共增加多少，其中多少来自利息再投资？
  answer: 增加 408 元。单利为 400 元，另外的 8 元来自第一年利息的再投资。
review:
  date: 2026-12-23
  status: 已复核
  version: 1
  timeSensitive: false
  method: AI 辅助核对
  note: 按 5,000 × 1.04² 和分年累积复算。
---

## 终值对应哪一天？

终值指一笔资金在指定未来时点的金额。设今天的本金为 P，每期利率为 r，复利期数为 n。没有额外存取时，**终值 = P × (1 + r)ⁿ**。

## 为什么先确认复利频率？

假设 5,000 元按年复利 4% 累积两年，不计税费。第一年末得到 5,200 元，第二年末得到 5,200 × 1.04 = 5,408 元。若改成按月计息，就要同时换成每月利率和 24 个月的期数，不能把年利率直接用 24 次。
