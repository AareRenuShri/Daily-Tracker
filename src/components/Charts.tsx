import React, { useState } from 'react';

export function CircularProgress({
  percent,
  size = 116,
  stroke = 11,
  label,
}: {
  percent: number;
  size?: number;
  stroke?: number;
  label?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(100, Math.max(0, percent)) / 100) * c;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#EFEBF9"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#pastelGrad)"
          strokeWidth={stroke}
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700 ease-out"
        />
        <defs>
          <linearGradient id="pastelGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#B8A9F0" />
            <stop offset="100%" stopColor="#93D2B2" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-pixel text-lg text-[#514D60]">{percent}%</span>
        {label && <span className="text-[10px] font-bold text-[#7E7991]">{label}</span>}
      </div>
    </div>
  );
}

export function DonutChart({
  completed,
  pending,
  missed,
  skipped,
  centerLabel = 'Done',
}: {
  completed: number;
  pending: number;
  missed: number;
  skipped: number;
  centerLabel?: string;
}) {
  const total = completed + pending + missed + skipped;
  const size = 140;
  const stroke = 18;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;

  const segments = [
    { label: 'Completed', value: completed, color: '#9BD7B7' },
    { label: 'Pending', value: pending, color: '#DCD6F7' },
    { label: 'Skipped', value: skipped, color: '#F6DE97' },
    { label: 'Missed', value: missed, color: '#F1B4CA' },
  ];

  let cumulative = 0;
  const pct = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5">
      <div className="relative w-[140px] h-[140px] shrink-0">
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#F4F1FA" strokeWidth={stroke} />
          {total > 0 &&
            segments.map((seg) => {
              if (seg.value === 0) return null;
              const dash = (seg.value / total) * c;
              const offset = -cumulative;
              cumulative += dash;
              return (
                <circle
                  key={seg.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={stroke}
                  strokeDasharray={`${dash} ${c - dash}`}
                  strokeDashoffset={offset}
                  className="transition-all duration-500"
                />
              );
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-pixel text-lg text-[#514D60]">{pct}%</span>
          <span className="text-[11px] font-semibold text-[#7E7991]">{centerLabel}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-5 gap-y-2 text-xs">
        {segments.map((s) => (
          <div key={s.label} className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
            <span className="text-[#6B667C] font-semibold">{s.label}:</span>
            <span className="font-bold text-[#514D60]">{s.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export interface BarDatum {
  label: string;
  value: number; // 0-100
  sublabel?: string;
}

export function PastelBarChart({
  data,
  height = 170,
  barColor = '#C6BBF3',
}: {
  data: BarDatum[];
  height?: number;
  barColor?: string;
}) {
  const [hovered, setHovered] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="h-40 flex items-center justify-center text-xs text-[#7E7991]">
        No data yet for this range.
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex items-end gap-1.5 sm:gap-2.5 w-full" style={{ height }}>
        {data.map((d, idx) => {
          const isHover = hovered === idx;
          return (
            <div
              key={d.label + idx}
              onMouseEnter={() => setHovered(idx)}
              onMouseLeave={() => setHovered(null)}
              className="flex-1 flex flex-col items-center h-full justify-end group relative min-w-0"
            >
              {isHover && (
                <div className="absolute -top-8 z-10 whitespace-nowrap rounded-xl bg-[#514D60] text-white px-2.5 py-1 text-[11px] font-bold shadow-md">
                  {d.label}: {d.value}% {d.sublabel ? `(${d.sublabel})` : ''}
                </div>
              )}
              <div className="w-full flex-1 flex items-end justify-center">
                <div
                  className="w-full max-w-[34px] rounded-t-xl transition-all duration-500"
                  style={{
                    height: `${Math.max(d.value, 4)}%`,
                    backgroundColor: d.value >= 80 ? '#9BD7B7' : d.value > 0 ? barColor : '#F1EEF8',
                    opacity: isHover ? 0.9 : 1,
                  }}
                />
              </div>
              <span className="mt-1.5 text-[10px] font-bold text-[#7E7991] truncate max-w-full">
                {d.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PastelTrendChart({ data }: { data: BarDatum[] }) {
  if (data.length < 2) {
    return (
      <div className="h-36 flex items-center justify-center text-xs text-[#7E7991]">
        Log at least 2 days to see your trend line.
      </div>
    );
  }

  const w = 480;
  const h = 130;
  const padX = 18;
  const padY = 14;
  const innerW = w - padX * 2;
  const innerH = h - padY * 2;

  const pts = data.map((d, i) => {
    const x = padX + (i / (data.length - 1)) * innerW;
    const y = padY + innerH - (d.value / 100) * innerH;
    return { x, y, ...d };
  });

  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${h - padY} L ${pts[0].x} ${h - padY} Z`;

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-36 overflow-visible">
        <defs>
          <linearGradient id="trendArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DCD6F7" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#DCD6F7" stopOpacity="0.05" />
          </linearGradient>
        </defs>
        {[0, 50, 100].map((v) => {
          const y = padY + innerH - (v / 100) * innerH;
          return (
            <line
              key={v}
              x1={padX}
              x2={w - padX}
              y1={y}
              y2={y}
              stroke="#EFEBF8"
              strokeDasharray="4 4"
            />
          );
        })}
        <path d={areaPath} fill="url(#trendArea)" />
        <path d={linePath} fill="none" stroke="#9F8FE5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {pts.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="4.5" fill="#FFFDF8" stroke="#8C7AD9" strokeWidth="2.5">
              <title>{`${p.label}: ${p.value}%`}</title>
            </circle>
          </g>
        ))}
      </svg>
      <div className="flex justify-between px-2 text-[10px] font-bold text-[#7E7991]">
        <span>{data[0]?.label}</span>
        <span>{data[Math.floor(data.length / 2)]?.label}</span>
        <span>{data[data.length - 1]?.label}</span>
      </div>
    </div>
  );
}
