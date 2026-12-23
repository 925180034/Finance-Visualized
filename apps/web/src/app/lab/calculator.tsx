"use client";
import {
  calculate,
  defaults,
  type LabId,
  money,
  type Params,
  tools,
} from "@finance-visualized/knowledge/lab";
import { useState } from "react";
import Amount from "../amount";

type Field = {
  key: keyof Params;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
};
function Chart({ id, result }: { id: LabId; result: ReturnType<typeof calculate> }) {
  const { points, unit, focus, legend, value } = result;
  const ys = points.flat().map((n) => Math.round(n * 100) / 100);
  const max = Math.max(...ys),
    min = Math.min(...ys);
  const padding = max === min ? 1 : (max - min) * 0.1;
  const x = (index: number) => 64 + (index / (points.length - 1)) * 419;
  const y = (v: number) => 24 + (178 * (max + padding - v)) / (max - min + 2 * padding);
  const axisLabel = (v: number) =>
    v >= 1e8
      ? `${+(v / 1e8).toPrecision(4)}亿`
      : v >= 1e4
        ? `${+(v / 1e4).toPrecision(4)}万`
        : String(+v.toFixed(2));
  const step = id === "loan" ? 1 : 0;
  const ticks = Array.from(
    new Set(
      [0, 0.25, 0.5, 0.75, 1].map((t) =>
        Math.max(0, Math.round(t * (points.length - 1 + step)) - step),
      ),
    ),
  );
  const yTicks = Array.from(
    new Map([min, (min + max) / 2, max].map((v) => [axisLabel(v), v])).values(),
  );
  return (
    <div className="plot">
      <div>
        {legend.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      <svg
        viewBox="0 0 520 248"
        role="img"
        aria-label={`${legend.join("和")}对比图，纵轴金额单位元，数据见下方明细表`}
      >
        <title>{`${tools[id].title}（元）`}</title>
        {yTicks.map((t) => (
          <g key={t}>
            <path d={`M64 ${y(t)}H483`} stroke="var(--rule)" />
            <text
              x="57"
              y={y(t) + 5}
              textLength={axisLabel(t).length > 5 ? 54 : undefined}
              lengthAdjust="spacingAndGlyphs"
              textAnchor="end"
            >
              {axisLabel(t)}
            </text>
          </g>
        ))}
        <path d="M64 16V204H483" stroke="var(--line)" fill="none" />
        {ticks.map((i) => (
          <text key={i} x={x(i)} y="227" textAnchor="middle">
            {id === "bond" ? i / 10 : i + step}
            {unit}
          </text>
        ))}
        {[1, 0].map((i) => (
          <polyline
            key={i}
            points={points.map((p, j) => `${x(j)},${y(Math.round(p[i] * 100) / 100)}`).join(" ")}
            fill="none"
            stroke={i ? "var(--accent)" : "var(--primary)"}
            strokeDasharray={i ? "7 4" : undefined}
            strokeWidth={i ? 2.5 : 3.5}
          />
        ))}
        <circle
          cx={x(focus)}
          cy={y(Math.round(value * 100) / 100)}
          r="5.5"
          fill="var(--amber)"
          stroke="var(--deep)"
          strokeWidth="2"
        />
      </svg>
      <p>
        横轴为
        {id === "bond"
          ? "年折现率"
          : id === "loan"
            ? "还款月份"
            : id === "discount"
              ? "距收款年数"
              : "经过年数"}
        ，纵轴为金额（元）。
      </p>
    </div>
  );
}
export default function Calculator({ id }: { id: LabId }) {
  const initial = defaults(id);
  const [values, setValues] = useState<Partial<Record<keyof Params, string>>>({});
  const fields: Field[] = [
    {
      key: "amount",
      label:
        id === "discount"
          ? "未来收款"
          : id === "bond"
            ? "债券面值"
            : id === "inflation"
              ? "现金金额"
              : "本金",
      unit: "元",
      min: 1,
      max: 10000000,
      step: 1,
    },
    {
      key: "rate",
      label:
        id === "bond" || id === "discount"
          ? "年折现率"
          : id === "inflation"
            ? "年通胀率"
            : "年利率",
      unit: "%",
      min: id === "inflation" ? -5 : 0,
      max: id === "bond" ? 12 : 25,
      step: 0.01,
    },
    {
      key: "years",
      label: id === "discount" ? "距收款时间" : "期限",
      unit: "年",
      min: 1,
      max: 40,
      step: 1,
    },
  ];
  if (id === "bond")
    fields.splice(1, 0, {
      key: "coupon",
      label: "票面年利率",
      unit: "%",
      min: 0,
      max: 25,
      step: 0.01,
    });
  const params = { ...initial };
  const invalid = new Set<string>();
  for (const f of fields) {
    const n = Number(values[f.key] ?? initial[f.key]);
    if (
      values[f.key] === "" ||
      !Number.isFinite(n) ||
      n < f.min ||
      n > f.max ||
      Math.abs(n / f.step - Math.round(n / f.step)) > 1e-6
    )
      invalid.add(f.key);
    else params[f.key] = n;
  }
  const result = invalid.size ? null : calculate(id, params);
  return (
    <>
      <div className="calc-grid">
        <section className="controls">
          <h2>{tools[id].title}</h2>
          <p>{tools[id].description}</p>
          {fields.map(({ key, label, unit, min, max, step }) => {
            const change = (n: string) => setValues({ ...values, [key]: n });
            return (
              <div key={key} className="parameter">
                <label htmlFor={key}>
                  {label}（{unit}）
                </label>
                <input
                  type="number"
                  id={key}
                  value={values[key] ?? initial[key]}
                  min={min}
                  max={max}
                  step={step}
                  onChange={(e) => change(e.target.value)}
                  aria-invalid={invalid.has(key)}
                />
                {key !== "amount" && (
                  <input
                    aria-label={`调整${label}`}
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={params[key]}
                    onChange={(e) => change(e.target.value)}
                  />
                )}
                {invalid.has(key) && (
                  <small role="alert">
                    请输入 {min} 至 {max} {unit}，{step === 1 ? "仅限整数" : "最多两位小数"}。
                  </small>
                )}
              </div>
            );
          })}
          <button type="button" onClick={() => setValues({})}>
            恢复示例值
          </button>
        </section>
        <section className="readout">
          {result ? (
            <>
              <p>{result.label}（元）</p>
              <Amount text={money(result.value)} />
              <p>{result.comparison}</p>
              <Chart id={id} result={result} />
            </>
          ) : (
            <p>请修正标出的参数后查看结果。</p>
          )}
        </section>
      </div>
      {result && (
        <div className="breakdown">
          <p>{result.detail}</p>
          <details>
            <summary>展开逐期明细（{result.rows.length} 行）</summary>
            <div>
              <table>
                <caption>除期数外，金额单位为元</caption>
                <thead>
                  <tr>
                    {result.columns.map((name) => (
                      <th key={name} scope="col">
                        {name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((row) => (
                    <tr key={row[0]}>
                      {row.map((v, i) => (
                        <td key={result.columns[i]}>{i ? money(v) : v}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </div>
      )}
    </>
  );
}
