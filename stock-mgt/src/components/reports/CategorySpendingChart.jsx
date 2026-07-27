"use client";

import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

export default function CategorySpendingChart({
  donutSegments,
  totalSpendingFormatted,
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-5 lg:p-6">
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-lg font-semibold text-[#1C1B1F]">
          Category Spending Breakdown
        </h3>
        <span className="text-[11px] font-medium text-white bg-slate-600 rounded px-2 py-0.5">
          Pie
        </span>
      </div>
      <p className="text-[12px] text-[#666666] mb-3">
        Sum of purchases.net_price grouped by category
      </p>

      <div className="flex flex-col lg:flex-row items-center gap-6 mt-4">
        <div className="relative w-[240px] h-[240px] shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={donutSegments}
                dataKey="rawVal"
                nameKey="label"
                cx="50%"
                cy="50%"
                innerRadius={80}
                outerRadius={115}
                paddingAngle={2}
              >
                {donutSegments.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={
                      entry.color ||
                      getCategoryColor(index, donutSegments.length)
                    }
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-xs text-[#666666]">MMK</span>
            <span className="text-2xl font-bold text-[#1C1B1F]">
              {totalSpendingFormatted}
            </span>
            <span className="text-[10px] text-[#666666]">Total Spend</span>
          </div>
        </div>

        <div className="w-full flex-1 space-y-3 max-h-[220px] overflow-y-auto pr-2">
          {donutSegments.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between text-sm"
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-sm"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-[#1C1B1F]">{item.label}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-medium text-[#1C1B1F]">{item.value}</span>
                <span className="text-xs text-[#999999]">{item.pct}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
