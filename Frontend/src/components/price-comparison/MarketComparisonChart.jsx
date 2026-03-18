import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function formatCurrency(value) {
  return `Rs ${Number(value || 0).toLocaleString("en-IN")}`;
}

export default function MarketComparisonChart({ data }) {
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 20 }}>
          <CartesianGrid stroke="#e2e8f0" strokeDasharray="4 4" />
          <XAxis
            dataKey="market"
            angle={-20}
            textAnchor="end"
            height={70}
            tick={{ fill: "#64748b", fontSize: 12 }}
          />
          <YAxis tick={{ fill: "#64748b", fontSize: 12 }} tickFormatter={formatCurrency} />
          <Tooltip
            formatter={(value) => [formatCurrency(value), "Average Price"]}
            contentStyle={{
              borderRadius: "18px",
              borderColor: "#d1fae5",
              boxShadow: "0 16px 40px rgba(15,23,42,0.08)",
            }}
          />
          <Bar dataKey="averagePrice" fill="#0f172a" radius={[12, 12, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
