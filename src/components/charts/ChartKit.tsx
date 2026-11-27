import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export const chartColors = ["#176B55", "#B9DDC8", "#D99B3D", "#7FB69A", "#2F6A8C", "#CBD6D0"];

const axis = { fontSize: 12, fill: "#718078" };

function Tip({ active, payload, label, fmt }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string; fmt?: (v: number) => string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-line bg-white px-3 py-2 text-xs shadow-lift">
      {label && <div className="mb-1 font-display font-bold text-ink">{label}</div>}
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 text-muted">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
          {p.name}: <b className="num text-ink">{fmt ? fmt(p.value) : p.value}</b>
        </div>
      ))}
    </div>
  );
}

interface SeriesProps {
  data: Record<string, string | number>[];
  xKey: string;
  series: { key: string; name?: string; color?: string }[];
  height?: number;
  fmt?: (v: number) => string;
  yDomain?: [number, number];
  hideY?: boolean;
}

export function AreaTrend({ data, xKey, series, height = 260, fmt, yDomain, hideY }: SeriesProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: hideY ? -30 : -12, bottom: 0 }}>
        <defs>
          {series.map((s, i) => (
            <linearGradient key={s.key} id={`g-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color ?? chartColors[i]} stopOpacity={0.22} />
              <stop offset="100%" stopColor={s.color ?? chartColors[i]} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid vertical={false} stroke="#E5EBE7" strokeDasharray="3 3" />
        <XAxis dataKey={xKey} tick={axis} axisLine={false} tickLine={false} />
        <YAxis tick={axis} axisLine={false} tickLine={false} domain={yDomain} tickFormatter={fmt && !hideY ? (v: number) => fmt(v) : undefined} hide={hideY} />
        <Tooltip content={<Tip fmt={fmt} />} cursor={{ stroke: "#B9DDC8" }} />
        {series.map((s, i) => (
          <Area key={s.key} type="monotone" dataKey={s.key} name={s.name ?? s.key} stroke={s.color ?? chartColors[i]} strokeWidth={2.2} fill={`url(#g-${s.key})`} animationDuration={900} />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function LineTrend({ data, xKey, series, height = 220, yDomain }: SeriesProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="#E5EBE7" strokeDasharray="3 3" />
        <XAxis dataKey={xKey} tick={axis} axisLine={false} tickLine={false} />
        <YAxis tick={axis} axisLine={false} tickLine={false} domain={yDomain} />
        <Tooltip content={<Tip />} />
        {series.map((s, i) => (
          <Line key={s.key} type="monotone" dataKey={s.key} name={s.name ?? s.key} stroke={s.color ?? chartColors[i]} strokeWidth={2.4} dot={{ r: 3.5, fill: "#fff", strokeWidth: 2 }} animationDuration={900} />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

export function Bars({ data, xKey, series, height = 240, fmt, stacked }: SeriesProps & { stacked?: boolean }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }} barCategoryGap="28%">
        <CartesianGrid vertical={false} stroke="#E5EBE7" strokeDasharray="3 3" />
        <XAxis dataKey={xKey} tick={axis} axisLine={false} tickLine={false} />
        <YAxis tick={axis} axisLine={false} tickLine={false} tickFormatter={fmt ? (v: number) => fmt(v) : undefined} />
        <Tooltip content={<Tip fmt={fmt} />} cursor={{ fill: "#E8F1EC", opacity: 0.6 }} />
        {series.map((s, i) => (
          <Bar key={s.key} dataKey={s.key} name={s.name ?? s.key} stackId={stacked ? "a" : undefined} fill={s.color ?? chartColors[i]} radius={stacked ? 0 : [4, 4, 0, 0]} animationDuration={800} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

export function Donut({ data, height = 220 }: { data: { name: string; value: number }[]; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="92%" paddingAngle={2} stroke="none" animationDuration={900}>
          {data.map((_, i) => (
            <Cell key={i} fill={chartColors[i % chartColors.length]} />
          ))}
        </Pie>
        <Tooltip content={<Tip fmt={(v) => v + "%"} />} />
      </PieChart>
    </ResponsiveContainer>
  );
}
