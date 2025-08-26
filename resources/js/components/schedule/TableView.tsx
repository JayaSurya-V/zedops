import React from 'react';
import { ChevronRight, ChevronDown, CheckCircle, Clock, AlertCircle, Calendar, Users } from 'lucide-react';
import { ProjectActivityInterface } from '@/interface/schedule.interface';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Button } from '@/components/ui';
import { formatDate, parseDate } from '@/lib/dateUtil';
import { Progress } from '@/components/ui/progress';
import { Badge } from '../ui/badge';

interface TableViewProps {
	data: ProjectActivityInterface[];
	expandedItems: Set<string>;
	onToggleExpand: (itemId: string) => void;
	filteredData: ProjectActivityInterface[];
}

const TableView: React.FC<TableViewProps> = ({
												 data,
												 expandedItems,
												 onToggleExpand,
												 filteredData
											 }) => {
	const getStatusIcon = (status?: string) => {
		switch (status) {
			case 'completed': return <CheckCircle className="w-4 h-4 text-green-600" />;
			case 'in-progress': return <Clock className="w-4 h-4 text-blue-600" />;
			case 'delayed': return <AlertCircle className="w-4 h-4 text-red-600" />;
			default: return <Clock className="w-4 h-4 text-muted-foreground" />;
		}
	};

	const getStatusBadge = (status?: string) => {
		switch (status) {
			case 'completed': return 'success';
			case 'in-progress': return 'default';
			case 'delayed': return 'error';
			default: return 'secondary';
		}
	};

	const getStatusText = (status?: string) => {
		switch (status) {
			case 'completed': return 'Completed';
			case 'in-progress': return 'In Progress';
			case 'delayed': return 'Delayed';
			default: return 'Not Started';
		}
	};

	return (
		<div className="overflow-auto max-h-[600px]">
			<Table>
				<TableHeader className="sticky top-0 z-10 bg-background">
					<TableRow>
						<TableHead className="w-80">Activity</TableHead>
						<TableHead>Duration (Days)</TableHead>
						<TableHead>Start Date</TableHead>
						<TableHead>End Date</TableHead>
						<TableHead>Progress</TableHead>
						<TableHead>Status</TableHead>
						<TableHead>Resources</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{data.map((item, index) => {
						const hasChildren = filteredData.some(child => child.parent_id === item.activity_id);
						const indentLevel = (item.level || 0) * 20;
						const startDate = item.bl1_start ? parseDate(item.bl1_start) : null;
						const endDate = item.end_date ? parseDate(item.end_date) : null;

						return (
							<TableRow key={item.activity_id} className="hover:bg-muted/50">
								<TableCell>
									<div style={{ marginLeft: `${indentLevel}px` }} className="flex items-center gap-2">
										{hasChildren && (
											<Button
												variant="ghost"
												size="icon"
												className="h-6 w-6 p-0"
												onClick={() => onToggleExpand(item.activity_id)}
											>
												{expandedItems.has(item.activity_id) ? (
													<ChevronDown className="w-4 h-4" />
												) : (
													<ChevronRight className="w-4 h-4" />
												)}
											</Button>
										)}

										<div className="flex items-center gap-2 min-w-0 flex-1">
											{getStatusIcon(item.status)}
											<div className="min-w-0 flex-1">
												<div className="font-medium truncate">
													{item.activity_name || item.activity_id}
												</div>
												{item.activity_name && (
													<div className="text-xs text-muted-foreground truncate">
														{item.activity_id}
													</div>
												)}
											</div>
										</div>
									</div>
								</TableCell>

								<TableCell className="font-mono">
									{item.original_duration}
								</TableCell>

								<TableCell>
									{startDate ? (
										<div className="flex items-center gap-1">
											<Calendar className="w-3 h-3 text-muted-foreground" />
											<span className="text-sm">{formatDate(startDate, 'medium')}</span>
										</div>
									) : (
										<span className="text-muted-foreground">-</span>
									)}
								</TableCell>

								<TableCell>
									{endDate ? (
										<div className="flex items-center gap-1">
											<Calendar className="w-3 h-3 text-muted-foreground" />
											<span className="text-sm">{formatDate(endDate, 'medium')}</span>
										</div>
									) : (
										<span className="text-muted-foreground">-</span>
									)}
								</TableCell>

								<TableCell>
									{item.progress !== undefined ? (
										<div className="flex items-center gap-2">
											<Progress value={item.progress} className="w-16 h-2" />
											<span className="text-xs font-medium min-w-[3rem]">
                        {item.progress}%
                      </span>
										</div>
									) : (
										<span className="text-muted-foreground">-</span>
									)}
								</TableCell>

								<TableCell>
									<Badge variant={getStatusBadge(item.status) as any}>
										{getStatusText(item.status)}
									</Badge>
								</TableCell>

								<TableCell>
									{item.resources ? (
										<div className="flex flex-wrap gap-1">
											{item.resources.slice(0, 2).map((resource, idx) => (
												<Badge key={idx} variant="outline" className="text-xs">
													{resource}
												</Badge>
											))}
											{item.resources.length > 2 && (
												<span className="text-xs text-muted-foreground">
                          +{item.resources.length - 2} more
                        </span>
											)}
										</div>
									) : (
										<span className="text-muted-foreground">-</span>
									)}
								</TableCell>
							</TableRow>
						);
					})}
				</TableBody>
			</Table>
		</div>
	);
};

export default TableView;
