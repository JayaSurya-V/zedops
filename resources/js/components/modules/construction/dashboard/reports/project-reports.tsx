import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Download, Filter } from "lucide-react";

const reports = [
  {
    id: "REP001",
    name: "Monthly Progress Report",
    project: "Downtown Office Complex",
    date: "2024-03-10",
    type: "Progress",
    status: "Completed",
  },
  {
    id: "REP002",
    name: "Safety Inspection Report",
    project: "Residential Tower Phase 2",
    date: "2024-03-12",
    type: "Safety",
    status: "Pending Review",
  },
  {
    id: "REP003",
    name: "Budget Analysis Q1",
    project: "Shopping Mall Renovation",
    date: "2024-03-15",
    type: "Financial",
    status: "In Progress",
  },
  {
    id: "REP004",
    name: "Equipment Maintenance Log",
    project: "All Projects",
    date: "2024-03-08",
    type: "Maintenance",
    status: "Completed",
  },
  {
    id: "REP005",
    name: "Material Usage Report",
    project: "Downtown Office Complex",
    date: "2024-03-14",
    type: "Inventory",
    status: "In Progress",
  },
];

export function ProjectReports() {
  return (
    <div className="grid gap-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Project Reports</CardTitle>
              <CardDescription>View and manage all project reports</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Filter className="mr-2 h-4 w-4" />
                Filter
              </Button>
              <Button variant="default" size="sm">
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <Input
              placeholder="Search reports..."
              className="max-w-sm"
            />
          </div>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Report ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Project</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reports.map((report) => (
                  <TableRow key={report.id}>
                    <TableCell className="font-medium">{report.id}</TableCell>
                    <TableCell>{report.name}</TableCell>
                    <TableCell>{report.project}</TableCell>
                    <TableCell>{report.date}</TableCell>
                    <TableCell>{report.type}</TableCell>
                    <TableCell>
                      <div className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium
                        ${report.status === 'Completed' ? 'bg-green-100 text-green-700' : 
                          report.status === 'In Progress' ? 'bg-blue-100 text-blue-700' : 
                          'bg-yellow-100 text-yellow-700'}`}>
                        {report.status}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 