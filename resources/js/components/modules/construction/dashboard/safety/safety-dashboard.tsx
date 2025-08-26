import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { AlertTriangle, HardHat, ShieldCheck, AlertCircle, FileWarning, ArrowUpRight } from "lucide-react";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const safetyData = [
  { date: "2024-03-01", incidents: 0, nearMisses: 2 },
  { date: "2024-03-02", incidents: 0, nearMisses: 1 },
  { date: "2024-03-03", incidents: 0, nearMisses: 0 },
  { date: "2024-03-04", incidents: 0, nearMisses: 1 },
  { date: "2024-03-05", incidents: 0, nearMisses: 0 },
  { date: "2024-03-06", incidents: 0, nearMisses: 2 },
  { date: "2024-03-07", incidents: 0, nearMisses: 1 },
];

const recentIncidents = [
  {
    type: "Near Miss",
    description: "Unsecured equipment on scaffolding",
    location: "Floor 3, Section B",
    date: "2024-03-07",
    severity: "Low",
  },
  {
    type: "Near Miss",
    description: "Improper PPE usage observed",
    location: "Ground Floor, East Wing",
    date: "2024-03-06",
    severity: "Medium",
  },
  {
    type: "Hazard Report",
    description: "Exposed electrical wiring",
    location: "Floor 2, North Wing",
    date: "2024-03-05",
    severity: "High",
  },
];

export function SafetyDashboard() {
  return (
    <div className="grid gap-4">
      {/* Safety Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Days Without Incidents</CardTitle>
            <ShieldCheck className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">30</div>
            <div className="flex items-center text-xs text-green-500 font-medium mt-1">
              <ArrowUpRight className="h-3 w-3 mr-1" />
              Best streak this year
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Safety Score</CardTitle>
            <HardHat className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">98%</div>
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">Monthly Assessment</p>
              <Progress value={98} className="h-1" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Near Misses</CardTitle>
            <AlertCircle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">6</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Hazards</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2</div>
            <p className="text-xs text-muted-foreground">Requiring attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Safety Trend Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Safety Incidents Trend</CardTitle>
          <CardDescription>Daily incident and near-miss tracking</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={safetyData}>
              <XAxis 
                dataKey="date" 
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
              />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="incidents"
                stroke="hsl(var(--destructive))"
                strokeWidth={2}
                dot={true}
              />
              <Line
                type="monotone"
                dataKey="nearMisses"
                stroke="hsl(var(--warning))"
                strokeWidth={2}
                dot={true}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Recent Incidents */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Safety Reports</CardTitle>
              <CardDescription>Latest incidents and near-misses</CardDescription>
            </div>
            <Button variant="outline" size="sm">
              <FileWarning className="mr-2 h-4 w-4" />
              Report Incident
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentIncidents.map((incident, index) => (
              <div key={index} className="flex items-start space-x-4 rounded-lg border p-3">
                <div className={`mt-0.5 rounded-full p-1
                  ${incident.severity === 'High' ? 'bg-red-100 text-red-700' : 
                    incident.severity === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 
                    'bg-blue-100 text-blue-700'}`}>
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium leading-none">
                    {incident.type}
                    <span className={`ml-2 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium
                      ${incident.severity === 'High' ? 'bg-red-100 text-red-700' : 
                        incident.severity === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 
                        'bg-blue-100 text-blue-700'}`}>
                      {incident.severity}
                    </span>
                  </p>
                  <p className="text-sm text-muted-foreground">{incident.description}</p>
                  <div className="flex items-center text-xs text-muted-foreground">
                    <span>{incident.location}</span>
                    <span className="mx-1">•</span>
                    <span>{incident.date}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 