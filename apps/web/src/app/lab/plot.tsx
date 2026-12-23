"use client";
import { money } from "@finance-visualized/knowledge/lab";
import type { runModel } from "@finance-visualized/knowledge/models";
import { useState } from "react";

type Model = ReturnType<typeof runModel>;
const rounded = (v: number) => +v.toFixed(2);
export default function Plot({
  result,
  change,
}: {
  result: Model;
  change: (value: number) => void;
}) {
  const { points, axis, axisStart, axisStep, control, unit, valueUnit, focus, legend } = result;
  const [selected, select] = useState<number>();
  const last = points.length - 1;
  const position = control ? focus : Math.min(last, selected ?? focus);
  const currentX = rounded(axisStart + position * axisStep);
  // 债券价格曲线每 0.1 个百分点采样一次，拖动时按实际选中利率重新算价。
  const ref = points[Math.round(position)];
  const values = [control ? result.value : ref[0], ref[1]];
  const ys = points.flat().map(rounded);
  const min = Math.min(...ys),
    max = Math.max(...ys);
  const scale = valueUnit === "元" && max >= 1e6 ? (max >= 1e9 ? 1e8 : 1e4) : 1;
  const yUnit = scale === 1 ? valueUnit : scale === 1e8 ? "亿元" : "万元";
  const tickLabel = (v: number) => String(scale === 1 ? rounded(v) : +(v / scale).toPrecision(5));
  const padding = max === min ? 1 : (max - min) * 0.1;
  const x = (i: number) => 66 + (418 * i) / last;
  const y = (v: number) => 24 + (176 * (max + padding - rounded(v))) / (max - min + 2 * padding);
  const ticks = Array.from(
    new Set(
      [0, 0.25, 0.5, 0.75, 1].map((t) =>
        Math.max(0, Math.round(t * (last + (unit === "月" ? 1 : 0))) - (unit === "月" ? 1 : 0)),
      ),
    ),
  );
  const levels = Array.from(
    new Map([min, (min + max) / 2, max].map((v) => [tickLabel(v), v])).values(),
  );
  function coords(i: number) {
    return points.map((p, j) => `${x(j)},${y(p[i])}`);
  }
  const line = coords(0),
    base = coords(1);
  const info = legend.map((name, i) => `${name} ${money(values[i])} ${valueUnit}`);
  return (
    <div className="plot">
      <div className="legend">
        {legend.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      <div className="plot-area">
        <svg
          viewBox="0 0 520 242"
          role="img"
          aria-label={`横轴${axis}（${unit}），纵轴${yUnit}，${info.join("，")}`}
        >
          <title>{`${legend.join("与")}对比`}</title>
          {levels.map((t) => (
            <g key={t}>
              <path d={`M66 ${y(t)}H484`} stroke="var(--rule)" />
              <text
                x="59"
                y={y(t) + 5}
                textLength={tickLabel(t).length > 5 ? 54 : undefined}
                lengthAdjust="spacingAndGlyphs"
                textAnchor="end"
              >
                {tickLabel(t)}
              </text>
            </g>
          ))}
          <path d="M66 16V204H484" stroke="var(--line)" fill="none" />
          {ticks.map((i) => (
            <text key={i} x={x(i)} y="228" textAnchor="middle">
              {rounded(axisStart + i * axisStep)}
              {unit}
            </text>
          ))}
          <polygon
            points={[...line, ...base.slice().reverse()].join(" ")}
            fill="var(--selection)"
            opacity=".58"
          />
          <polyline points={line.join(" ")} fill="none" stroke="var(--primary)" strokeWidth="3.5" />
          <polyline
            points={base.join(" ")}
            fill="none"
            stroke="var(--accent)"
            strokeDasharray="7 4"
            strokeWidth="2.5"
          />
          <path d={`M${x(position)} 16V204`} stroke="var(--muted)" strokeDasharray="3 3" />
          <circle
            cx={x(position)}
            cy={y(values[1])}
            r="5"
            fill="var(--white)"
            stroke="var(--accent)"
            strokeWidth="2.5"
          />
          <circle cx={x(position)} cy={y(values[0])} r="14" fill="var(--primary)" opacity=".12" />
          <circle
            cx={x(position)}
            cy={y(values[0])}
            r="7"
            fill="var(--amber)"
            stroke="var(--deep)"
            strokeWidth="2"
          />
        </svg>
        <input
          type="range"
          className="trace"
          aria-label={`图上${control ? "调整" : "查看"}${axis}`}
          aria-valuetext={`${currentX}${unit}，${info.join("，")}`}
          min={axisStart}
          max={rounded(axisStart + last * axisStep)}
          step={control === "rate" ? 0.01 : axisStep}
          value={currentX}
          onChange={(e) => {
            const n = e.currentTarget.valueAsNumber;
            if (control) change(n);
            else select(Math.round((n - axisStart) / axisStep));
          }}
        />
      </div>
      <div className="probe">
        <b>
          {axis} {currentX}
          {unit}
        </b>
        <span>{info[0]}</span>
        <span>{info[1]}</span>
      </div>
      <p>
        在图上横向拖动或用方向键{control ? "调整" : "查看"}
        {axis}，纵轴单位为{yUnit}。
      </p>
    </div>
  );
}
