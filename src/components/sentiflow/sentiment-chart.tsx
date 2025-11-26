"use client";

import { useMemo } from 'react';
import { Pie, PieChart, ResponsiveContainer, Cell, Tooltip } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { AnalysisTask, Sentiment } from '@/lib/types';

type SentimentChartProps = {
  tasks: AnalysisTask[];
};

const COLORS: Record<Sentiment, string> = {
  positive: 'hsl(var(--chart-1))',
  negative: 'hsl(var(--destructive))',
  neutral: 'hsl(var(--muted-foreground))',
};

export default function SentimentChart({ tasks }: SentimentChartProps) {
  const chartData = useMemo(() => {
    const counts: Record<Sentiment, number> = { positive: 0, negative: 0, neutral: 0 };
    tasks.forEach(task => {
      if (task.result) {
        counts[task.result.sentiment]++;
      }
    });

    return [
      { name: 'Positive', value: counts.positive, fill: COLORS.positive },
      { name: 'Negative', value: counts.negative, fill: COLORS.negative },
      { name: 'Neutral', value: counts.neutral, fill: COLORS.neutral },
    ].filter(d => d.value > 0);
  }, [tasks]);

  return (
    <div>
        <h3 className="text-lg font-semibold leading-none tracking-tight mb-2">Sentiment Distribution</h3>
        <div className="h-[200px] w-full">
        <ResponsiveContainer width="100%" height="100%">
            <PieChart>
            <Tooltip
                cursor={{ fill: 'hsl(var(--card))' }}
                contentStyle={{
                background: 'hsl(var(--background))',
                borderRadius: 'var(--radius)',
                border: '1px solid hsl(var(--border))',
                }}
            />
            <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                labelLine={false}
                label={({ cx, cy, midAngle, innerRadius, outerRadius, percent, index }) => {
                    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                    const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
                    const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));
                    return (
                        <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central">
                            {`${(percent * 100).toFixed(0)}%`}
                        </text>
                    );
                }}
            >
                {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} stroke={entry.fill} />
                ))}
            </Pie>
            </PieChart>
        </ResponsiveContainer>
        </div>
        <div className="flex justify-center gap-4 text-sm mt-4">
            {chartData.map(entry => (
                <div key={entry.name} className="flex items-center gap-2">
                    <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.fill }}></div>
                    <span>{entry.name} ({entry.value})</span>
                </div>
            ))}
        </div>
    </div>
  );
}
