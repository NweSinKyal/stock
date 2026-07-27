"use client";

import { getCategoryColor } from "@/lib/utils/colors";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

export default function MonthlyConsumptionChart({
  data = [],
  categories = [],
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-sm">
      <div className="flex items-start justify-between mb-1">
        <h3 className="text-base font-bold text-slate-900">
          Monthly Consumption Trend
        </h3>
        <span className="text-[11px] font-semibold text-slate-200 bg-[#3B4758] rounded-md px-2.5 py-1">
          Line
        </span>
      </div>

      <p className="text-xs text-slate-400 mb-4">
        Sum of used_qty (Week 1–5) per category per month
      </p>

      <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-600 mb-4">
        {categories.map((cat, index) => (
          <div key={cat} className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0 inline-block"
              style={{
                backgroundColor: getCategoryColor(index, categories.length),
              }}
            />
            <span>{cat}</span>
          </div>
        ))}
      </div>

      <div className="h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
          >
            <CartesianGrid vertical={false} stroke="#F1F5F9" />

            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: "#94A3B8" }}
              dy={10}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: "#94A3B8" }}
              domain={[0, "auto"]}
            />

            {categories.map((category, index) => {
              const strokeColor = getCategoryColor(index, categories.length);
              return (
                <Line
                  key={category}
                  type="linear"
                  dataKey={category}
                  stroke={strokeColor}
                  strokeWidth={2}
                  dot={{
                    r: 3,
                    fill: strokeColor,
                    strokeWidth: 0,
                  }}
                  activeDot={false}
                  connectNulls={true}
                />
              );
            })}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
