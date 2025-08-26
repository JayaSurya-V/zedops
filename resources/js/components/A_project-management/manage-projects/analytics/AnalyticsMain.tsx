import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    LineChart,
    Line,
    AreaChart,
    Area
} from 'recharts';
import { ArrowUpRight, ArrowDownRight, Clock, DollarSign, Users, AlertTriangle } from 'lucide-react';

// Mock data for charts
const performanceData = [
    { month: 'Jan', planned: 30, actual: 28 },
    { month: 'Feb', planned: 45, actual: 40 },
    { month: 'Mar', planned: 60, actual: 55 },
    { month: 'Apr', planned: 75, actual: 68 },
];

const budgetData = [
    { month: 'Jan', allocated: 50000, spent: 48000 },
    { month: 'Feb', allocated: 45000, spent: 42000 },
    { month: 'Mar', allocated: 60000, spent: 58000 },
    { month: 'Apr', allocated: 55000, spent: 52000 },
];

const riskData = [
    { category: 'High', value: 4 },
    { category: 'Medium', value: 8 },
    { category: 'Low', value: 15 },
];

export default function AnalyticsMain() {
    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-semibold tracking-tight">Project Analytics</h2>
                <p className="text-sm text-muted-foreground">Track project performance, budget, and risk metrics</p>
            </div>

            {/* Key Metrics */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <Clock className="h-5 w-5 text-muted-foreground" />
                            <span className="text-green-600 bg-green-100 px-2 py-1 rounded-full text-xs font-medium flex items-center">
                                <ArrowUpRight className="h-3 w-3 mr-1" />
                                +4.3%
                            </span>
                        </div>
                        <div className="mt-4">
                            <p className="text-2xl font-bold">68%</p>
                            <p className="text-sm text-muted-foreground">Schedule Performance</p>
                        </div>
                        <Progress value={68} className="mt-2" />
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <DollarSign className="h-5 w-5 text-muted-foreground" />
                            <span className="text-red-600 bg-red-100 px-2 py-1 rounded-full text-xs font-medium flex items-center">
                                <ArrowDownRight className="h-3 w-3 mr-1" />
                                -2.1%
                            </span>
                        </div>
                        <div className="mt-4">
                            <p className="text-2xl font-bold">$52,438</p>
                            <p className="text-sm text-muted-foreground">Budget Utilized</p>
                        </div>
                        <Progress value={75} className="mt-2" />
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <Users className="h-5 w-5 text-muted-foreground" />
                            <span className="text-green-600 bg-green-100 px-2 py-1 rounded-full text-xs font-medium flex items-center">
                                <ArrowUpRight className="h-3 w-3 mr-1" />
                                +12%
                            </span>
                        </div>
                        <div className="mt-4">
                            <p className="text-2xl font-bold">85%</p>
                            <p className="text-sm text-muted-foreground">Resource Utilization</p>
                        </div>
                        <Progress value={85} className="mt-2" />
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <AlertTriangle className="h-5 w-5 text-muted-foreground" />
                            <span className="text-yellow-600 bg-yellow-100 px-2 py-1 rounded-full text-xs font-medium flex items-center">
                                <ArrowDownRight className="h-3 w-3 mr-1" />
                                -1.5%
                            </span>
                        </div>
                        <div className="mt-4">
                            <p className="text-2xl font-bold">4</p>
                            <p className="text-sm text-muted-foreground">Active Risk Items</p>
                        </div>
                        <Progress value={40} className="mt-2" />
                    </CardContent>
                </Card>
            </div>

            {/* Charts */}
            <div className="grid gap-6 md:grid-cols-2">
                {/* Performance Tracking */}
                <Card>
                    <CardHeader>
                        <CardTitle>Performance Tracking</CardTitle>
                        <CardDescription>Planned vs Actual Progress</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={performanceData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="month" />
                                    <YAxis />
                                    <Tooltip />
                                    <Line type="monotone" dataKey="planned" stroke="#8884d8" name="Planned" />
                                    <Line type="monotone" dataKey="actual" stroke="#82ca9d" name="Actual" />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Budget Analysis */}
                <Card>
                    <CardHeader>
                        <CardTitle>Budget Analysis</CardTitle>
                        <CardDescription>Allocated vs Spent Budget</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={budgetData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="month" />
                                    <YAxis />
                                    <Tooltip />
                                    <Area type="monotone" dataKey="allocated" stackId="1" stroke="#8884d8" fill="#8884d8" name="Allocated" />
                                    <Area type="monotone" dataKey="spent" stackId="1" stroke="#82ca9d" fill="#82ca9d" name="Spent" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Risk Distribution */}
                <Card>
                    <CardHeader>
                        <CardTitle>Risk Distribution</CardTitle>
                        <CardDescription>Number of risks by severity</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={riskData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="category" />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey="value" fill="#8884d8" name="Risks" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
} 