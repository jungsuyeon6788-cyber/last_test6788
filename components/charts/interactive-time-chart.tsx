"use client";

import { useState } from "react";
import type { TimeSlotStatItem } from "@/lib/analytics/course-stats";

interface InteractiveTimeChartProps {
  data: TimeSlotStatItem[];
  height?: number;
}

export function InteractiveTimeChart({
  data,
  height = 240,
}: InteractiveTimeChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number } | null>(
    null
  );

  if (data.length === 0) {
    return (
      <div
        className="flex items-center justify-center text-sm text-slate-400"
        style={{ height }}
      >
        시간표 데이터가 없습니다.
      </div>
    );
  }

  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const svgW = 560;
  const svgH = 180;
  const padX = 18;
  const padTop = 14;
  const padBottom = 10;
  const plotW = svgW - padX * 2;
  const plotH = svgH - padTop - padBottom;

  const points = data.map((d, idx) => {
    const x =
      data.length === 1
        ? svgW / 2
        : padX + (idx / (data.length - 1)) * plotW;
    const y = padTop + plotH - (d.value / maxVal) * plotH;
    return { x, y, ...d };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x} ${
          padTop + plotH
        } L ${points[0].x} ${padTop + plotH} Z`
      : "";

  const hoveredItem = hoveredIndex !== null ? points[hoveredIndex] : null;
  const ticks = [maxVal, Math.round(maxVal / 2), 0];

  const handleHover = (
    e: React.MouseEvent<HTMLElement | SVGRectElement>,
    idx: number
  ) => {
    const container = e.currentTarget.closest(
      "[data-time-container]"
    ) as HTMLElement | null;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    setHoveredIndex(idx);
    setPointerPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <div
      data-time-container
      className="relative flex select-none flex-col"
      style={{ height }}
    >
      <div className="flex flex-1">
        {/* Y-axis */}
        <div className="flex w-10 shrink-0 flex-col justify-between pb-7 pr-2 pt-2 text-right text-[11px] text-slate-400 tabular-nums">
          {ticks.map((t, i) => (
            <span key={i}>{t.toLocaleString("ko-KR")}</span>
          ))}
        </div>

        <div className="relative flex flex-1 flex-col">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            preserveAspectRatio="none"
            className="h-full w-full flex-1 overflow-visible"
            role="img"
            aria-label="수업 시간별 강좌 수 차트"
          >
            <defs>
              <linearGradient id="timeAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8EAEE8" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#8EAEE8" stopOpacity="0.05" />
              </linearGradient>
            </defs>

            {/* Gridlines */}
            {[0, 0.5, 1].map((ratio) => {
              const y = padTop + plotH * ratio;
              return (
                <line
                  key={ratio}
                  x1={padX}
                  x2={svgW - padX}
                  y1={y}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeDasharray="4 4"
                />
              );
            })}

            {/* Area & Line */}
            <path d={areaPath} fill="url(#timeAreaGrad)" />
            <path
              d={linePath}
              fill="none"
              stroke="#6F8EC9"
              strokeWidth={2.5}
              strokeLinejoin="round"
              strokeLinecap="round"
            />

            {/* Vertical guide line on hover */}
            {hoveredItem && (
              <line
                x1={hoveredItem.x}
                x2={hoveredItem.x}
                y1={padTop}
                y2={padTop + plotH}
                stroke="#E8B87D"
                strokeWidth={1.5}
                strokeDasharray="3 3"
              />
            )}

            {/* Data points */}
            {points.map((p, idx) => {
              const isHovered = hoveredIndex === idx;
              return (
                <circle
                  key={p.hour}
                  cx={p.x}
                  cy={p.y}
                  r={isHovered ? 5.5 : 3}
                  fill={isHovered ? "#E8B87D" : "#6F8EC9"}
                  stroke="#FFFFFF"
                  strokeWidth={isHovered ? 2 : 1.5}
                  className="pointer-events-none transition-all duration-150"
                />
              );
            })}

            {/* Invisible hover columns for effortless targeting */}
            {points.map((p, idx) => {
              const colWidth = plotW / Math.max(points.length, 1);
              return (
                <rect
                  key={`hit-${p.hour}`}
                  x={p.x - colWidth / 2}
                  y={0}
                  width={colWidth}
                  height={svgH}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={(e) => handleHover(e, idx)}
                  onMouseMove={(e) => handleHover(e, idx)}
                  onMouseLeave={() => {
                    setHoveredIndex(null);
                    setPointerPos(null);
                  }}
                />
              );
            })}
          </svg>

          {/* X-axis labels */}
          <div className="flex h-7 items-center justify-between px-1 text-[11px] text-slate-400 tabular-nums">
            {points.map((p, idx) => {
              const showLabel =
                points.length <= 10 ||
                idx % 2 === 0 ||
                idx === points.length - 1 ||
                hoveredIndex === idx;
              return (
                <span
                  key={p.hour}
                  className={`flex-1 text-center ${
                    hoveredIndex === idx
                      ? "font-bold text-[#014697]"
                      : "font-medium"
                  }`}
                >
                  {showLabel ? p.label : ""}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {hoveredItem && pointerPos && (
        <div
          className="pointer-events-none absolute z-20 min-w-[130px] rounded-lg border border-slate-700 bg-slate-900/95 px-3 py-2 text-xs text-white shadow-lg"
          style={{
            left: `min(max(${pointerPos.x + 12}px, 8px), calc(100% - 155px))`,
            top: `${Math.max(pointerPos.y - 60, 4)}px`,
          }}
        >
          <p className="font-semibold text-amber-300">{hoveredItem.label} 수업</p>
          <p className="mt-0.5 font-bold tabular-nums">
            {hoveredItem.value.toLocaleString("ko-KR")}강좌
          </p>
          <p className="mt-0.5 text-[11px] text-slate-300 tabular-nums">
            전체 중 {hoveredItem.ratio}%
          </p>
        </div>
      )}
    </div>
  );
}
