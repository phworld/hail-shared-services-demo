// src/Charts.tsx
import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from "recharts";

/* -------------------------------------------------------------------------- */
/* TENURE PERFORMANCE CHART – BASELINE vs COMPLEX                             */
/* -------------------------------------------------------------------------- */

type TenureVariant = "baseline" | "complex";

interface TenurePerformanceChartProps {
  variant?: TenureVariant; // default = "baseline"
}

// Baseline – ALL CLAIM TYPES (nice clean learning curve 71 → 92%)
const baselineData = [
  { month: 3, rate: 72 },
  { month: 4, rate: 75 },
  { month: 5, rate: 78 },
  { month: 6, rate: 82 },
  { month: 7, rate: 85 },
  { month: 8, rate: 87 },
  { month: 9, rate: 89 },
  { month: 10, rate: 90 },
  { month: 11, rate: 91 },
  { month: 12, rate: 91 },
  { month: 13, rate: 92 },
  { month: 14, rate: 92 },
  { month: 15, rate: 92 },
  { month: 16, rate: 91 },
  { month: 17, rate: 91 },
  { month: 18, rate: 91 },
  { month: 19, rate: 90 },
  { month: 20, rate: 90 },
  { month: 21, rate: 90 },
  { month: 22, rate: 90 },
  { month: 23, rate: 90 },
  { month: 24, rate: 90 },
];

// Complex – DISPUTED CLAIMS ONLY (peak ≈ Month 9, then decline to 68%)
const complexData = [
  { month: 3, rate: 70 },
  { month: 4, rate: 74 },
  { month: 5, rate: 79 },
  { month: 6, rate: 83 },
  { month: 7, rate: 85 },
  { month: 8, rate: 86 },
  { month: 9, rate: 87 }, // peak
  { month: 10, rate: 85 },
  { month: 11, rate: 83 },
  { month: 12, rate: 81 },
  { month: 13, rate: 79 },
  { month: 14, rate: 77 },
  { month: 15, rate: 75 },
  { month: 16, rate: 73 },
  { month: 17, rate: 72 },
  { month: 18, rate: 71 },
  { month: 19, rate: 70 },
  { month: 20, rate: 69 },
  { month: 21, rate: 69 },
  { month: 22, rate: 68 },
  { month: 23, rate: 68 },
  { month: 24, rate: 68 }, // lower than Month 9
];

export const TenurePerformanceChart: React.FC<TenurePerformanceChartProps> = ({
  variant = "baseline",
}) => {
  const data = variant === "complex" ? complexData : baselineData;
  const label =
    variant === "complex"
      ? "Complex Disputed Claims – Appropriate Decision Rate"
      : "All Claim Types – Appropriate Decision Rate";

  return (
    <div className="h-48 mt-3">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 5, right: 10, left: -10, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 10 }}
            label={{ value: "Month of Tenure", position: "insideBottom", offset: -2, fontSize: 10 }}
          />
          <YAxis
            unit="%"
            domain={[60, 100]}
            tick={{ fontSize: 10 }}
            label={{ value: "Appropriate Decision Rate", angle: -90, position: "insideLeft", fontSize: 10 }}
          />
          <Tooltip formatter={(value) => `${value}%`} />
          <Legend wrapperStyle={{ fontSize: 10 }} />
          <Line
            type="monotone"
            dataKey="rate"
            name={label}
            stroke="#8C1515"
            strokeWidth={2}
            dot={{ r: 2 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* COST TREND CHART – LEAVE AS-IS BUT KEEP EXPORT                             */
/* -------------------------------------------------------------------------- */

const costTrendData = [
  { month: "M1", cost: 14200 },
  { month: "M4", cost: 15600 },
  { month: "M8", cost: 18900 },
  { month: "M12", cost: 21400 },
  { month: "M16", cost: 24800 },
  { month: "M20", cost: 29600 },
  { month: "M24", cost: 35100 },
];

export const CostTrendChart: React.FC = () => (
  <div className="h-48 mt-3">
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        data={costTrendData}
        margin={{ top: 5, right: 10, left: -10, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" tick={{ fontSize: 10 }} />
        <YAxis
          tick={{ fontSize: 10 }}
          tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
        />
        <Tooltip
          formatter={(value) => [`$${Number(value).toLocaleString()}`, "Avg Cost/Claim"]}
        />
        <Legend wrapperStyle={{ fontSize: 10 }} />
        <Line
          type="monotone"
          dataKey="cost"
          name="Average Cost per Complex Claim"
          stroke="#006B5F"
          strokeWidth={2}
          dot={{ r: 2 }}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  </div>
);