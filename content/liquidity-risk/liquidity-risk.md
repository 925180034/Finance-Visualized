---
id: liquidity-risk
title: 流动性风险
titleEn: Liquidity Risk
topic: liquidity-risk
summary: 屏幕上的最新成交价是 10 元，卖出 1,000 股就能收回一万元吗？
level: 进阶
aliases:
  - 流动性
  - 买卖价差
prerequisites:
  - stock
related:
  - credit-risk
sources:
  - id: finra-liquid
    locator: Market liquidity 与 bid-ask spread
diagram:
  id: liquidity-risk
  caption: 卖单遇上两档买盘
  alt: 立即卖出 1,000 股，400 股按 10 元成交，剩下 600 股按 9.80 元成交，合计 9,880 元。
exercise:
  question: 若只卖出 300 股，在相同买盘下能成交多少元？
  answer: 第一档足够承接，假设按该档成交，金额为 3,000 元。
review:
  date: 2026-12-23
  status: 已复核
  version: 1
  timeSensitive: false
  method: AI 辅助核对
  note: 逐档计算成交金额并反算加权均价。
---

## 价格旁边还有一个重要数字

流动性关系到能否在需要的时候，以接近合理市价的价格成交。假设最高买价为 10 元，但只愿买 400 股。下一档买价为 9.80 元，愿买 600 股。

## 立刻卖出有何代价？

假设买盘不变，全部成交且不计费用。总款为 **400 × 10 + 600 × 9.80 = 9,880 元**，平均每股 9.88 元。与全部按 10 元卖出相比少了 120 元。若坚持限价 10 元，剩余部分可能暂时卖不出去。
