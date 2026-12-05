"use client";

import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const MAROON = "#6E1F22";
const GOLD = "#D9A043";
const SAND = "#E8D9C4";

type DayPoint = { day: string; visitors: number; views: number };

const shortDay = (d: string) =>
  new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

/** Visitors per day as a filled area, with page views as a faint line behind. */
export function TrafficChart({ data, height = 240 }: { data: DayPoint[]; height?: number }) {
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
          <defs>
            <linearGradient id="fillVisitors" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={MAROON} stopOpacity={0.28} />
              <stop offset="100%" stopColor={MAROON} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#1C1714" strokeOpacity={0.07} />
          <XAxis
            dataKey="day"
            tickFormatter={shortDay}
            tickLine={false}
            axisLine={false}
            minTickGap={28}
            tick={{ fontSize: 12, fill: "#1C1714", fillOpacity: 0.55 }}
          />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={44} tick={{ fontSize: 12, fill: "#1C1714", fillOpacity: 0.55 }} />
          <Tooltip
            cursor={{ stroke: MAROON, strokeOpacity: 0.25 }}
            contentStyle={{ borderRadius: 12, border: "1px solid rgba(28,23,20,0.1)", boxShadow: "0 8px 24px -8px rgba(43,26,22,0.18)", fontSize: 13 }}
            labelFormatter={(d) => new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}
            formatter={(value: number, name: string) => [value, name === "visitors" ? "Visitors" : "Page views"]}
          />
          <Area type="monotone" dataKey="views" stroke={GOLD} strokeWidth={1.5} strokeDasharray="4 4" fill="none" dot={false} activeDot={false} />
          <Area type="monotone" dataKey="visitors" stroke={MAROON} strokeWidth={2.25} fill="url(#fillVisitors)" dot={false} activeDot={{ r: 4, strokeWidth: 0, fill: MAROON }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** A small donut, e.g. phone vs computer. */
export function Donut({ data, size = 140 }: { data: { label: string; value: number }[]; size?: number }) {
  const colors = [MAROON, GOLD, SAND, "#9A6414"];
  const total = data.reduce((a, d) => a + d.value, 0);
  return (
    <div className="flex items-center gap-5">
      <div style={{ width: size, height: size }} className="shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={total ? data : [{ label: "None", value: 1 }]} dataKey="value" nameKey="label" innerRadius="62%" outerRadius="100%" paddingAngle={total ? 2 : 0} stroke="none">
              {(total ? data : [{ label: "None", value: 1 }]).map((d, i) => (
                <Cell key={d.label} fill={total ? colors[i % colors.length] : "#EFE6DA"} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="min-w-0 flex-1 space-y-2 text-sm">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-2 text-ink/80">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: colors[i % colors.length] }} />
              <span className="truncate">{d.label}</span>
            </span>
            <span className="font-semibold tabular-nums text-ink">{total ? Math.round((d.value / total) * 100) : 0}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
