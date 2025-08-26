import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bar, BarChart, Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from "recharts";

const projectData = [
  { month: "Jan", completed: 4, ongoing: 8, planned: 3 },
  { month: "Feb", completed: 6, ongoing: 10, planned: 4 },
  { month: "Mar", completed: 8, ongoing: 12, planned: 5 },
  { month: "Apr", completed: 10, ongoing: 9, planned: 6 },
  { month: "May", completed: 12, ongoing: 11, planned: 4 },
  { month: "Jun", completed: 9, ongoing: 13, planned: 5 },
];

const budgetData = [
  { month: "Jan", actual: 850000, projected: 800000 },
  { month: "Feb", actual: 920000, projected: 900000 },
  { month: "Mar", actual: 880000, projected: 850000 },
  { month: "Apr", actual: 950000, projected: 920000 },
  { month: "May", actual: 1020000, projected: 980000 },
  { month: "Jun", actual: 980000, projected: 950000 },
];

export function ProjectAnalytics() {
  const formatCurrency = (value: number) => 
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(value);

  return (
    <div className="grid gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Project Distribution</CardTitle>
          <CardDescription>Project status breakdown by month</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={projectData}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="completed" name="Completed" fill="hsl(var(--success))" stackId="a" />
              <Bar dataKey="ongoing" name="Ongoing" fill="hsl(var(--primary))" stackId="a" />
              <Bar dataKey="planned" name="Planned" fill="hsl(var(--muted))" stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Budget Trends</CardTitle>
          <CardDescription>Actual vs Projected Budget</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={budgetData}>
              <XAxis dataKey="month" />
              <YAxis tickFormatter={formatCurrency} />
              <Tooltip formatter={formatCurrency} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="actual" 
                name="Actual Spend"
                stroke="hsl(var(--primary))" 
                strokeWidth={2} 
              />
              <Line 
                type="monotone" 
                dataKey="projected" 
                name="Projected Spend"
                stroke="hsl(var(--muted))" 
                strokeWidth={2} 
                strokeDasharray="5 5" 
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
} 