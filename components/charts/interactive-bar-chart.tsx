"use client";

import { useState } from "react";

export interface BarChartDatum {
  label: string;
  value: number;
  formattedValue: string;
  subText?: string;
}

interface InteractiveBarChartProps {
  data: BarChartDatum[];
  orientation?: "vertical" | "horizontal";
  barColor?: string;
  accentColor?: string;
  emptyMessage?: string;
  height?: number;
}

export function InteractiveBarChart({
  data,
  orientation = "vertical",
  barColor = "#014697",
  accentColor = "#EFA71A",
  emptyMessage = "표시할 데이터가 없습니다.",
  height = 240,
}: InteractiveBarChartProps) {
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
        {emptyMessage}
      </div>
    );
  }

  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const hoveredItem = hoveredIndex !== null ? data[hoveredIndex] : null;

  const handleMouseMove = (
    e: React.MouseEvent<HTMLElement>,
    index: number
  ) => {
    const container = e.currentTarget.closest(
      "[data-chart-container]"
    ) as HTMLElement | null;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    setHoveredIndex(index);
    setPointerPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  if (orientation === "horizontal") {
    return (
      <div data-chart-container className="relative space-y-1.5">
        {data.map((item, idx) => {
          const widthPct = Math.max((item.value / maxVal) * 100, 2);
          const isHovered = hoveredIndex === idx;
          const isDimmed = hoveredIndex !== null && hoveredIndex !== idx;

          return (
            <div
              key={item.label}
              tabIndex={0}
              onMouseEnter={(e) => handleMouseMove(e, idx)}
              onMouseMove={(e) => handleMouseMove(e, idx)}
              onMouseLeave={() => {
                setHoveredIndex(null);
                setPointerPos(null);
              }}
              onFocus={() => setHoveredIndex(idx)}
              onBlur={() => setHoveredIndex(null)}
              className={`group rounded-lg px-2 py-1 transition-all outline-none focus:ring-2 focus:ring-[#014697]/30 ${
                isHovered ? "bg-slate-50" : ""
              } ${isDimmed ? "opacity-55" : "opacity-100"}`}
            >
              <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-medium text-slate-700">
                  {item.label}
                </span>
                <span className="shrink-0 font-semibold text-slate-900 tabular-nums">
                  {item.formattedValue}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${widthPct}%`,
                    backgroundColor: isHovered ? accentColor : barColor,
                  }}
                />
              </div>
            </div>
          );
        })}

        {hoveredItem && (
          <div
            className="pointer-events-none absolute z-20 rounded-lg border border-slate-700 bg-slate-900/95 px-3 py-2 text-xs text-white shadow-lg backdrop-blur-xs"
            style={{
              left: pointerPos
                ? `min(max(${pointerPos.x + 12}px, 8px), calc(100% - 175px))`
                : "50%",
              top: pointerPos ? `${Math.max(pointerPos.y - 54, 4)}px` : "8px",
            }}
          >
            <p className="font-semibold text-amber-300">{hoveredItem.label}</p>
            <p className="mt-0.5 font-bold tabular-nums">
              {hoveredItem.formattedValue}
            </p>
            {hoveredItem.subText && (
              <p className="mt-0.5 text-[11px] text-slate-300">
                {hoveredItem.subText}
              </p>
            )}
          </div>
        )}
      </div>
    );
  }

  // Vertical Bar Chart
  const tickCount = 4;
  const ticks = Array.from({ length: tickCount + 1 }, (_, i) =>
    Math.round((maxVal / tickCount) * (tickCount - i))
  );

  return (
    <div
      data-chart-container
      className="relative flex select-none flex-col"
      style={{ height }}
    >
      <div className="relative flex flex-1">
        {/* Y-axis ticks */}
        <div className="flex w-10 shrink-0 flex-col justify-between pb-7 pr-2 text-right text-[11px] text-slate-400 tabular-nums">
          {ticks.map((tick, idx) => (
            <span key={idx}>{tick.toLocaleString("ko-KR")}</span>
          ))}
        </div>

        {/* Plot area */}
        <div className="relative flex-1 pb-7">
          {/* Grid lines */}
          <div className="pointer-events-none absolute inset-x-0 top-1.5 bottom-7 flex flex-col justify-between">
            {ticks.map((_, idx) => (
              <div
                key={idx}
                className="w-full border-b border-dashed border-slate-200/80"
              />
            ))}
          </div>

          {/* Bars */}
          <div className="relative z-10 flex h-full items-end gap-2 px-1 pt-1.5">
            {data.map((item, idx) => {
              const barPct = (item.value / maxVal) * 100;
              const isHovered = hoveredIndex === idx;
              const isDimmed = hoveredIndex !== null && hoveredIndex !== idx;

              return (
                <div
                  key={item.label}
                  tabIndex={0}
                  onMouseEnter={(e) => handleMouseMove(e, idx)}
                  onMouseMove={(e) => handleMouseMove(e, idx)}
                  onMouseLeave={() => {
                    setHoveredIndex(null);
                    setPointerPos(null);
                  }}
                  onFocus={() => setHoveredIndex(idx)}
                  onBlur={() => setHoveredIndex(null)}
                  className="group relative flex h-full flex-1 cursor-pointer flex-col items-center justify-end outline-none"
                >
                  <div
                    className={`w-full max-w-[44px] rounded-t-md transition-all duration-200 ${
                      isDimmed ? "opacity-50" : "opacity-100"
                    }`}
                    style={{
                      height: `${Math.max(barPct, item.value > 0 ? 4 : 0)}%`,
                      backgroundColor: isHovered ? accentColor : barColor,
                      transform: isHovered ? "translateY(-2px)" : "none",
                    }}
                  />
                  <span
                    className={`absolute -bottom-6 w-full truncate text-center text-[11px] transition-colors ${
                      isHovered
                        ? "font-bold text-[#014697]"
                        : "font-medium text-slate-500"
                    }`}
                    title={item.label}
                  >
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {hoveredItem && (
        <div
          className="pointer-events-none absolute z-20 min-w-[140px] rounded-lg border border-slate-700 bg-slate-900/95 px-3 py-2 text-xs text-white shadow-lg"
          style={{
            left: pointerPos
              ? `min(max(${pointerPos.x + 12}px, 8px), calc(100% - 170px))`
              : "50%",
            top: pointerPos ? `${Math.max(pointerPos.y - 62, 4)}px` : "8px",
          }}
        >
          <p className="font-semibold text-amber-300">{hoveredItem.label}</p>
          <p className="mt-0.5 font-bold tabular-nums">
            {hoveredItem.formattedValue}
          </p>
          {hoveredItem.subText && (
            <p className="mt-0.5 text-[11px] text-slate-300">
              {hoveredItem.subText}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
