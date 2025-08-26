import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  TrendingUp,
  Target,
  AlertTriangle,
  CheckCircle2,
  BarChart3,
} from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Line, LineChart, Area, AreaChart } from 'recharts';

const performanceData = [
  { month: 'Jan', planned: 45, actual: 42 },
  { month: 'Feb', planned: 52, actual: 49 },
  { month: 'Mar', planned: 58, actual: 55 },
  { month: 'Apr', planned: 63, actual: 62 },
  { month: 'May', planned: 70, actual: 65 },
  { month: 'Jun', planned: 78, actual: 73 }
];

const budgetData = [
  { month: 'Jan', allocated: 100000, spent: 95000 },
  { month: 'Feb', allocated: 120000, spent: 118000 },
  { month: 'Mar', allocated: 140000, spent: 135000 },
  { month: 'Apr', allocated: 160000, spent: 158000 },
  { month: 'May', allocated: 180000, spent: 175000 },
  { month: 'Jun', allocated: 200000, spent: 195000 }
];

const riskData = [
  { name: 'High', value: 4 },
  { name: 'Medium', value: 8 },
  { name: 'Low', value: 12 }
];

const resourceUtilization = [
  { resource: 'Equipment', utilized: 85, available: 15 },
  { resource: 'Labor', utilized: 92, available: 8 },
  { resource: 'Materials', utilized: 78, available: 22 },
  { resource: 'Budget', utilized: 95, available: 5 }
];

export function ProjectAnalytics() {
  return (
    <div className="space-y-4">
      {/* Performance Metrics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Performance Index</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0.94</div>
            <p className="text-xs text-muted-foreground">
              Schedule Performance Index (SPI)
            </p>
            <Progress value={94} className="mt-2 h-1" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Project Completion</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">68%</div>
            <p className="text-xs text-muted-foreground">
              Average completion rate
            </p>
            <Progress value={68} className="mt-2 h-1" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Risk Level</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Medium</div>
            <p className="text-xs text-muted-foreground">
              Overall project risk assessment
            </p>
            <Progress value={50} className="mt-2 h-1" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Milestone Status</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12/15</div>
            <p className="text-xs text-muted-foreground">
              Completed milestones
            </p>
            <Progress value={80} className="mt-2 h-1" />
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Performance Tracking</CardTitle>
            <CardDescription>Planned vs Actual Progress</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={performanceData}>
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="planned"
                    stroke="#8884d8"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="actual"
                    stroke="#82ca9d"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Budget Analysis</CardTitle>
            <CardDescription>Allocated vs Spent Budget</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={budgetData}>
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="allocated"
                    stackId="1"
                    stroke="#8884d8"
                    fill="#8884d8"
                  />
                  <Area
                    type="monotone"
                    dataKey="spent"
                    stackId="2"
                    stroke="#82ca9d"
                    fill="#82ca9d"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Risk Distribution</CardTitle>
            <CardDescription>Project risks by severity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={riskData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#8884d8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Resource Utilization</CardTitle>
            <CardDescription>Current resource allocation</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {resourceUtilization.map((resource) => (
                <div key={resource.resource} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>{resource.resource}</span>
                    <span className="text-muted-foreground">{resource.utilized}%</span>
                  </div>
                  <Progress value={resource.utilized} className="h-2" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Metrics */}
      <Card>
        <CardHeader>
          <CardTitle>Project Health Indicators</CardTitle>
          <CardDescription>Key performance indicators and metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <p className="text-sm font-medium">Schedule Variance</p>
              <p className="text-2xl font-bold text-green-600">+2.3%</p>
              <p className="text-xs text-muted-foreground">Ahead of schedule</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium">Cost Variance</p>
              <p className="text-2xl font-bold text-yellow-600">-1.2%</p>
              <p className="text-xs text-muted-foreground">Slightly over budget</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium">Quality Score</p>
              <p className="text-2xl font-bold">94/100</p>
              <p className="text-xs text-muted-foreground">Based on inspections</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium">Team Productivity</p>
              <p className="text-2xl font-bold">87%</p>
              <p className="text-xs text-muted-foreground">Average efficiency</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 