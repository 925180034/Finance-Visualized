---
id: simple-interest
title: 单利
titleEn: Simple Interest
topic: time-value
summary: 每年都用最初的本金计算利息，两年后能得到多少？
level: 入门
aliases:
  - 单利计息
prerequisites:
  - interest-rate
related:
  - compound-interest
sources:
  - id: simple
    locator: 6.3，Simple Interest 与 Future Value
lab: compound
diagram:
  id: simple-interest
  caption: 单利下每年的利息相同
  alt: 一万元按年利率 3% 计单利，每年增加 300 元，第二年末本息累计 10,600 元。
exercise:
  question: 同样条件延长到三年，单利合计多少？
  answer: 利息为 900 元，本息合计 10,900 元。
review:
  date: 2026-12-23
  status: 已复核
  version: 1
  timeSensitive: false
  method: AI 辅助核对
  note: 本金固定，核对每年 300 元与两年累计值。
---

## 每年的计息基数是多少？

单利始终用原始本金计算利息。设本金为 P，年利率为 r，时间为 t 年。整段时间的利息为 **P × r × t**，期末本息合计为本金加上这笔利息。

## 复利比它多了哪一笔？

假设 10,000 元按年利率 3% 存两年，不计税费。单利下两年各得 300 元。若每年末把利息再投入，第二年会多计 300 × 3% = 9 元。复利下的 10,609 元与单利下的 10,600 元就差在这里。
