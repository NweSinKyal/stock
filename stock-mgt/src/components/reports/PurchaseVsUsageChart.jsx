"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

const PURCHASE_COLOR = "#FF8400";
const USAGE_COLOR = "#90CAF9";

export default function PurchaseVsUsageChart({ data }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-5 lg:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold text-[#1C1B1F]">
              Purchase vs Usage
            </h3>
            <span className="text-[11px] font-medium text-white bg-slate-600 rounded px-2 py-0.5">
              Bar
            </span>
          </div>
          <p className="text-[12px] text-[#666666] mt-0.5">
            Monthly purchases vs monthly usage
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4 text-[12px] text-gray-600 pt-1 mb-5">
        <div className="flex items-center gap-1.5">
          <span
            className="w-3 h-3 rounded-sm inline-block"
            style={{ backgroundColor: PURCHASE_COLOR }}
          />
          <span>Purchases</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className="w-3 h-3 rounded-sm inline-block"
            style={{ backgroundColor: USAGE_COLOR }}
          />
          <span>Usage</span>
        </div>
      </div>

      <div className="h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={6} maxBarSize={24}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#EEEEEE"
            />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#999999" }} />
            <YAxis tick={{ fontSize: 11, fill: "#999999" }} />
            <Bar
              dataKey="purchase"
              name="Purchases"
              fill={PURCHASE_COLOR}
              radius={[4, 4, 0, 0]}
              barSize={20}
            />
            <Bar
              dataKey="usage"
              name="Usage"
              fill={USAGE_COLOR}
              radius={[4, 4, 0, 0]}
              barSize={20}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
