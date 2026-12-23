"use client";
import { bond, payments, price } from "@finance-visualized/knowledge/bond";
import Link from "next/link";
import { useState } from "react";
import Amount from "./amount";

const money = (n: number) =>
  n.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export function Experiment() {
  const [bp, setBP] = useState(300);
  const rate = bp / 10000;
  return (
    <aside className="lab">
      <h2>利率变了，债券值多少？</h2>
      <p>面值 10,000 元，年息 162 元，三年后还本。</p>
      <div className="rate">
        <label htmlFor="yield">年折现率</label>
        <output htmlFor="yield">{(bp / 100).toFixed(2)}%</output>
      </div>
      <input
        id="yield"
        type="range"
        min="0"
        max="600"
        value={bp}
        aria-valuetext={`${(bp / 100).toFixed(2)}%`}
        onChange={(e) => setBP(Number(e.target.value))}
      />
      <div className="rate ends">
        <span>0%</span>
        <button type="button" onClick={() => setBP(Math.round(bond.coupon * 10000))}>
          按票面利率 1.62% 试算
        </button>
        <span>6%</span>
      </div>
      <p className="result">起息日理论价格（元）</p>
      <Amount text={money(price(rate))} />
      <details>
        <summary>查看折现过程</summary>
        {payments(rate).map((p) => (
          <div key={p.year} className="rate">
            <span>
              第 {p.year} 年末收款 {p.amount.toLocaleString("zh-CN")} 元
            </span>
            <span>现值 {money(p.present)} 元</span>
          </div>
        ))}
        <p>按年复利，按约兑付，不计税费。以上为教学试算，使用未舍入的现值合计。</p>
        <Link href="/learn/bond-pricing">阅读定价原理</Link>
      </details>
    </aside>
  );
}
