"use client";

import { useState } from "react";

export interface DonutChartDatum {
  label: string;
  value: number;
  ratio: number;
  extraLabel?: string;
}

interface InteractiveDonutChartProps {
  data: DonutChartDatum[];
  centerTitle?: string;
  unit?: string;
  emptyMessage?: string;
}

const PALETTE = [
  "#8EAEE8",
  "#E8B87D",
  "#95D6B5",
  "#C4A9F0",
  "#E2A295",
  "#9ED1E8",
  "#DDE28E",
  "#A8B0BA",
];

export function InteractiveDonutChart({
  data,
  centerTitle = "전체",
  unit = "강좌",
  emptyMessage = "표시할 데이터가 없습니다.",
}: InteractiveDonutChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number } | null>(
    null
  );

  const total = data.reduce((acc, item) => acc + item.value, 0);

  if (data.length === 0 || total === 0) {
    return (
      <div className="flex h-56 items-center justify-center text-sm text-slate-400">
        {emptyMessage}
      </div>
    );
  }

  const size = 180;
  const strokeWidth = 28;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const slices = data.reduce<
    Array<{
      item: DonutChartDatum;
      color: string;
      dashArray: string;
      dashOffset: number;
      nextOffset: number;
    }>
  >((acc, item, index) => {
    const prevOffset = index === 0 ? 0 : acc[index - 1].nextOffset;
    const fraction = item.value / total;
    const segmentLength = fraction * circumference;
    acc.push({
      item,
      color: PALETTE[index % PALETTE.length],
      dashArray: `${segmentLength} ${circumference - segmentLength}`,
      dashOffset: -prevOffset,
      nextOffset: prevOffset + segmentLength,
    });
    return acc;
  }, []);

  const activeItem = hoveredIndex !== null ? data[hoveredIndex] : null;

  const handlePointer = (
    e: React.MouseEvent<SVGElement | HTMLElement>,
    index: number
  ) => {
    const container = e.currentTarget.closest(
      "[data-donut-container]"
    ) as HTMLElement | null;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    setHoveredIndex(index);
    setPointerPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <div
      data-donut-container
      className="relative flex flex-col items-center gap-5"
    >
      {/* Donut SVG */}
      <div className="relative h-[180px] w-[180px] shrink-0">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          role="img"
          aria-label="분포 도넛 차트"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="#F1F5F9"
            strokeWidth={strokeWidth}
          />
          {slices.map((slice, idx) => {
            const isHovered = hoveredIndex === idx;
            const isDimmed = hoveredIndex !== null && hoveredIndex !== idx;
            return (
              <circle
                key={slice.item.label}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke={slice.color}
                strokeWidth={isHovered ? strokeWidth + 6 : strokeWidth}
                strokeDasharray={slice.dashArray}
                strokeDashoffset={slice.dashOffset}
                className="cursor-pointer transition-all duration-200"
                style={{ opacity: isDimmed ? 0.35 : 1 }}
                onMouseEnter={(e) => handlePointer(e, idx)}
                onMouseMove={(e) => handlePointer(e, idx)}
                onMouseLeave={() => {
                  setHoveredIndex(null);
                  setPointerPos(null);
                }}
              />
            );
          })}
        </svg>

        {/* Center Readout */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
          <span className="max-w-[100px] truncate text-[11px] font-medium text-slate-500">
            {activeItem ? activeItem.label : centerTitle}
          </span>
          <span className="mt-0.5 text-lg font-bold text-slate-900 tabular-nums">
            {activeItem
              ? `${activeItem.value.toLocaleString("ko-KR")}${unit}`
              : `${total.toLocaleString("ko-KR")}${unit}`}
          </span>
          <span className="text-[11px] font-semibold text-[#014697] tabular-nums">
            {activeItem ? `${activeItem.ratio}%` : "100%"}
          </span>
        </div>
      </div>

      {/* Interactive Legend */}
      <ul className="grid w-full grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-2">
        {slices.map((slice, idx) => {
          const isHovered = hoveredIndex === idx;
          const isDimmed = hoveredIndex !== null && hoveredIndex !== idx;
          return (
            <li
              key={slice.item.label}
              tabIndex={0}
              onMouseEnter={(e) => handlePointer(e, idx)}
              onMouseMove={(e) => handlePointer(e, idx)}
              onMouseLeave={() => {
                setHoveredIndex(null);
                setPointerPos(null);
              }}
              onFocus={() => setHoveredIndex(idx)}
              onBlur={() => setHoveredIndex(null)}
              className={`flex cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1 text-xs transition-all outline-none focus:ring-2 focus:ring-[#014697]/30 ${
                isHovered ? "bg-slate-100" : "hover:bg-slate-50"
              } ${isDimmed ? "opacity-45" : "opacity-100"}`}
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: slice.color }}
                />
                <span className="truncate font-medium text-slate-700">
                  {slice.item.label}
                </span>
              </div>
              <div className="shrink-0 text-right tabular-nums">
                <span className="font-semibold text-slate-900">
                  {slice.item.value.toLocaleString("ko-KR")}
                  {unit}
                </span>
                <span className="ml-1.5 text-slate-400">
                  ({slice.item.ratio}%)
                </span>
              </div>
            </li>
          );
        })}
      </ul>

      {activeItem && pointerPos && (
        <div
          className="pointer-events-none absolute z-20 max-w-[220px] rounded-lg border border-slate-700 bg-slate-900/95 px-3 py-2 text-xs text-white shadow-lg"
          style={{
            left: `min(max(${pointerPos.x + 12}px, 8px), calc(100% - 190px))`,
            top: `${Math.max(pointerPos.y - 62, 4)}px`,
          }}
        >
          <p className="font-semibold text-amber-300">{activeItem.label}</p>
          <p className="mt-0.5 font-bold tabular-nums">
            {activeItem.value.toLocaleString("ko-KR")}
            {unit} ({activeItem.ratio}%)
          </p>
          {activeItem.extraLabel && (
            <p className="mt-0.5 text-[11px] text-slate-300">
              {activeItem.extraLabel}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
