"use client";
import { money } from "@finance-visualized/knowledge/lab";
import {
  type Inputs,
  inputsFor,
  type ModelId,
  models,
  runModel,
  scenes,
} from "@finance-visualized/knowledge/models";
import { useState } from "react";
import Amount from "../amount";
import Plot from "./plot";

type Snapshot = { params: Inputs; value: number };
function difference(a: number, b: number, unit: string) {
  const delta = money(Math.abs(a - b));
  if (delta === money(0)) return "与对照相同（保留两位小数）";
  return `比对照${a > b ? "高" : "低"} ${delta} ${unit === "%" ? "个百分点" : unit}`;
}

export default function Calculator({ id }: { id: ModelId }) {
  const [values, setValues] = useState<Partial<Record<keyof Inputs, string>>>({});
  const [snapshot, setSnapshot] = useState<Snapshot>();
  const [reset, resetPlot] = useState(0);
  const { fields, params, invalid } = inputsFor(id, values);
  const result = invalid.size ? null : runModel(id, params);
  function apply(numbers: Partial<Inputs>) {
    setValues(Object.fromEntries(Object.entries(numbers).map(([key, v]) => [key, String(v)])));
    resetPlot((n) => n + 1);
  }
  function change(key: keyof Inputs, value: string) {
    setValues((old) => ({ ...old, [key]: value }));
  }
  return (
    <>
      <div className="calc-grid">
        <section className="controls">
          <h2>{models[id].title}</h2>
          <p>{models[id].description}</p>
          {fields.map(({ key, label, unit, min, max, step }) => (
            <div className="parameter" key={key}>
              <label htmlFor={key}>
                {label}（{unit}）
              </label>
              <input
                type="number"
                id={key}
                value={values[key] ?? params[key]}
                min={min}
                max={max}
                step={step}
                onChange={(e) => change(key, e.target.value)}
                aria-invalid={invalid.has(key)}
                aria-describedby={invalid.has(key) ? `error-${key}` : undefined}
              />
              {key !== "amount" && (
                <input
                  aria-label={`调整${label}`}
                  type="range"
                  min={min}
                  max={max}
                  step={step}
                  value={params[key]}
                  onChange={(e) => change(key, e.target.value)}
                />
              )}
              {invalid.has(key) && (
                <small role="alert" id={`error-${key}`}>
                  请输入 {min} 至 {max} {unit}，
                  {step === 1 ? "仅限整数" : step === 0.01 ? "最多两位小数" : `步长为 ${step}`}。
                </small>
              )}
            </div>
          ))}
          {id === "diversification" && result && (
            <div className="allocation">
              <div>
                甲 {params.weight}% <span>乙 {100 - params.weight}%</span>
              </div>
              <div>
                <i style={{ width: `${params.weight}%` }} />
              </div>
            </div>
          )}
          <div className="scenario-title">
            换个情景{" "}
            <button type="button" onClick={() => apply({})}>
              恢复示例值
            </button>
          </div>
          <div className="scenarios">
            {scenes[id].map(([title, preset]) => (
              <button type="button" key={title} onClick={() => apply(preset)}>
                {title}
              </button>
            ))}
          </div>
        </section>
        <section className="readout" aria-label="试算结果">
          {result ? (
            <>
              <div className="result-title">
                <p>
                  {result.label}（{result.valueUnit}）
                </p>
                <button
                  className="pin"
                  type="button"
                  onClick={() => setSnapshot({ params, value: result.value })}
                >
                  {snapshot ? "更新对照" : "设为对照"}
                </button>
              </div>
              <Amount text={money(result.value)} />
              <p>{result.comparison}</p>
              {snapshot && (
                <section className="compare">
                  <div>
                    <b>{difference(result.value, snapshot.value, result.valueUnit)}</b>
                    <button type="button" onClick={() => setSnapshot(undefined)}>
                      清除对照
                    </button>
                  </div>
                  <p>
                    对照值 {money(snapshot.value)} {result.valueUnit}　
                    <button type="button" onClick={() => apply(snapshot.params)}>
                      载入参数
                    </button>
                  </p>
                  <small>
                    {fields.map((f) => `${f.label} ${snapshot.params[f.key]}${f.unit}`).join(" · ")}
                  </small>
                </section>
              )}
              <Plot
                key={reset}
                result={result}
                change={(n) => {
                  if (result.control) change(result.control, String(n));
                }}
              />
            </>
          ) : (
            <p role="status">请修正标出的参数后查看结果。</p>
          )}
        </section>
      </div>
      {result && (
        <div className="breakdown">
          <p>{result.detail}</p>
          <details>
            <summary>
              展开{result.control && id !== "bond" ? "计算" : "逐期"}明细（{result.rows.length} 行）
            </summary>
            <div>
              <table>
                <caption>{result.caption}</caption>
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
                        <td key={result.columns[i]}>
                          {i
                            ? money(v)
                            : id === "etf"
                              ? ["当前", "平价"][v - 1]
                              : id === "market-cap" || id === "diversification"
                                ? ["甲", "乙"][v - 1]
                                : v}
                        </td>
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
