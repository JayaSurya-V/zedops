import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";

const data = [
  {
    name: "Jan",
    actual: 240000,
    projected: 220000,
  },
  {
    name: "Feb",
    actual: 315000,
    projected: 300000,
  },
  {
    name: "Mar",
    actual: 280000,
    projected: 290000,
  },
  {
    name: "Apr",
    actual: 345000,
    projected: 320000,
  },
  {
    name: "May",
    actual: 290000,
    projected: 300000,
  },
  {
    name: "Jun",
    actual: 355000,
    projected: 340000,
  },
];

export function CostAnalysis() {
  const formatCurrency = (value: number) => 
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(value);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <XAxis
          dataKey="name"
          stroke="#888888"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke="#888888"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={formatCurrency}
        />
        <Tooltip 
          formatter={formatCurrency}
          contentStyle={{
            backgroundColor: "hsl(var(--background))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "6px",
          }}
          cursor={{ fill: "hsl(var(--muted))" }}
        />
        <Bar
          dataKey="projected"
          fill="hsl(var(--primary))"
          radius={[4, 4, 0, 0]}
          opacity={0.3}
        />
        <Bar
          dataKey="actual"
          fill="hsl(var(--primary))"
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
} 