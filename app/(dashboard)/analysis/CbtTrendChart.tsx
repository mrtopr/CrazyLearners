'use client';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

export type CbtTrendPoint = { name: string; accuracy: number; score: number };

/**
 * CBT accuracy trend chart. Loaded lazily via next/dynamic in
 * AnalysisClient (ssr: false) so the ~100 KB recharts bundle is not
 * part of the analysis page's initial JavaScript.
 */
export default function CbtTrendChart({ chartData }: { chartData: CbtTrendPoint[] }) {
  return (
    <div className="h-52 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="clAccuracyFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#71717A" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-1)" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-3)' }} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--text-3)' }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--surface-card)',
              borderColor: 'var(--border-2)',
              borderRadius: '10px',
              fontSize: '12px',
              color: 'var(--text-1)',
            }}
          />
          <Area
            type="monotone"
            dataKey="accuracy"
            name="Accuracy %"
            stroke="#71717A"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#clAccuracyFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
