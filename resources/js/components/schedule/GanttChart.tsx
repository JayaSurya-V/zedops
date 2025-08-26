import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Calendar, Search, Download, BarChart3, Table } from 'lucide-react';
import { GanttViewModeInterface, ProjectActivityInterface } from '@/interface/schedule.interface';
import { addDays, generateTimelineColumns, parseDate } from '@/lib/dateUtil';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button, Input } from '../ui';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import TableView from '@/components/schedule/TableView';
import GanttRow from '@/components/schedule/GanttRow';
import TimelineHeader from './TimelineHeader';
import { Badge } from '../ui/badge';

interface GanttChartProps {
	data: ProjectActivityInterface[];
}

const GanttChart: React.FC<GanttChartProps> = ({ data }) => {
	const [viewMode, setViewMode] = useState<'weekly' | 'monthly' | 'table'>('weekly');
	const [searchTerm, setSearchTerm] = useState('');
	const [statusFilter, setStatusFilter] = useState<string>('all');
	const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
	const scrollContainerRef = useRef<HTMLDivElement>(null);
	const [isInitialized, setIsInitialized] = useState(false);

	const viewModes: GanttViewModeInterface[] = [
		{ type: 'table', label: 'Table View' },
		{ type: 'weekly', label: 'Weekly View' },
		{ type: 'monthly', label: 'Monthly View' }
	];

	const filteredData = useMemo(() => {
		return data.filter(item => {
			const matchesSearch = item.activity_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
				item.activity_id.toLowerCase().includes(searchTerm.toLowerCase());
			const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
			return matchesSearch && matchesStatus;
		});
	}, [data, searchTerm, statusFilter]);

	const { startDate, endDate, timelineColumns } = useMemo(() => {
		const dates = data
			.filter(item => item.bl1_start)
			.map(item => parseDate(item.bl1_start));

		const endDates = data
			.filter(item => item.end_date)
			.map(item => parseDate(item.end_date + ""));

		const allDates = [...dates, ...endDates];
		const minDate = new Date(Math.min(...allDates.map(d => d.getTime())));
		const maxDate = new Date(Math.max(...allDates.map(d => d.getTime())));

		// Add some padding
		const start = addDays(minDate, -30);
		const end = addDays(maxDate, 30);

		return {
			startDate: start,
			endDate: end,
			timelineColumns: generateTimelineColumns(start, end, viewMode === 'table' ? 'weekly' : viewMode)
		};
	}, [data, viewMode]);

	// Initialize expanded items to show all activities
	useEffect(() => {
		if (!isInitialized && data.length > 0) {
			const allItemIds = new Set(data.map(item => item.activity_id));
			setExpandedItems(allItemIds);
			setIsInitialized(true);
		}
	}, [data, isInitialized]);

	// Auto-scroll to current date
	useEffect(() => {
		if (viewMode !== 'table' && timelineColumns.length > 0 && scrollContainerRef.current && isInitialized) {
			const today = new Date();
			const todayColumnIndex = timelineColumns.findIndex(column => column.isToday);

			if (todayColumnIndex !== -1) {
				const columnWidth = viewMode === 'weekly' ? 96 : 128; // w-24 = 96px, w-32 = 128px
				const scrollPosition = Math.max(0, (todayColumnIndex * columnWidth) - (scrollContainerRef.current.clientWidth / 2));

				// Delay scroll to ensure DOM is ready
				setTimeout(() => {
					if (scrollContainerRef.current) {
						scrollContainerRef.current.scrollLeft = scrollPosition;
					}
				}, 100);
			}
		}
	}, [viewMode, timelineColumns, isInitialized]);

	const toggleExpanded = (itemId: string) => {
		setExpandedItems(prev => {
			const newExpanded = new Set(prev);

			if (newExpanded.has(itemId)) {
				// Collapsing: remove this item and all its descendants
				const itemsToCollapse = new Set([itemId]);

				// Find all descendants of this item
				const findDescendants = (parentId: string, level: number) => {
					data.forEach(item => {
						if (item.parent_id === parentId ||
							(item.level !== undefined && item.level > level &&
								data.findIndex(d => d.activity_id === item.activity_id) >
								data.findIndex(d => d.activity_id === parentId))) {
							itemsToCollapse.add(item.activity_id);
							if (item.level !== undefined) {
								findDescendants(item.activity_id, item.level);
							}
						}
					});
				};

				const parentItem = data.find(item => item.activity_id === itemId);
				if (parentItem && parentItem.level !== undefined) {
					findDescendants(itemId, parentItem.level);
				}

				// Remove all descendants from expanded set
				itemsToCollapse.forEach(id => newExpanded.delete(id));
			} else {
				// Expanding: add this item
				newExpanded.add(itemId);
			}

			return newExpanded;
		});
	};

	const getVisibleItems = (items: ProjectActivityInterface[]): ProjectActivityInterface[] => {
		const result: ProjectActivityInterface[] = [];

		for (let i = 0; i < items.length; i++) {
			const item = items[i];
			const level = item.level || 0;

			// Always show root level items
			if (level === 0) {
				result.push(item);
				continue;
			}

			// For child items, check if all parent levels are expanded
			let shouldShow = true;
			let currentLevel = level;

			// Look backwards to find all parent levels
			for (let j = i - 1; j >= 0 && currentLevel > 0; j--) {
				const potentialParent = items[j];
				const parentLevel = potentialParent.level || 0;

				// If we found a parent at the level we're looking for
				if (parentLevel === currentLevel - 1) {
					if (!expandedItems.has(potentialParent.activity_id)) {
						shouldShow = false;
						break;
					}
					currentLevel = parentLevel;
				}
			}

			if (shouldShow) {
				result.push(item);
			}
		}

		return result;
	};

	// Auto-scroll to current date when view mode changes or component initializes
	const scrollToCurrentDate = () => {
		if (viewMode !== 'table' && timelineColumns.length > 0 && scrollContainerRef.current) {
			const today = new Date();
			const todayColumnIndex = timelineColumns.findIndex(column => column.isToday);

			if (todayColumnIndex !== -1) {
				const columnWidth = viewMode === 'weekly' ? 96 : 128; // w-24 = 96px, w-32 = 128px
				const scrollPosition = Math.max(0, (todayColumnIndex * columnWidth) - (scrollContainerRef.current.clientWidth / 2));

				// Delay scroll to ensure DOM is ready
				setTimeout(() => {
					if (scrollContainerRef.current) {
						scrollContainerRef.current.scrollLeft = scrollPosition;
					}
				}, 100);
			}
		}
	};

	// Auto-scroll when view mode changes
	useEffect(() => {
		scrollToCurrentDate();
	}, [viewMode, timelineColumns]);

	// Auto-scroll to current date on initial load
	useEffect(() => {
		if (isInitialized) {
			scrollToCurrentDate();
		}
	}, [isInitialized]);

	const visibleItems = getVisibleItems(filteredData);

	if (viewMode === 'table') {
		return (
			<Card className="w-full">
				{/* Header Controls */}
				<CardHeader className="border-b">
					<div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
						<div className="flex items-center gap-4">
							<Calendar className="w-6 h-6 text-primary" />
							<div>
								<CardTitle className="text-xl">Project Schedule</CardTitle>
								<CardDescription>Manage and track project activities</CardDescription>
							</div>
						</div>

						<div className="flex flex-col sm:flex-row gap-3">
							{/* Search */}
							<div className="relative">
								<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
								<Input
									placeholder="Search activities..."
									value={searchTerm}
									onChange={(e) => setSearchTerm(e.target.value)}
									className="pl-10 w-64"
								/>
							</div>

							{/* Status Filter */}
							<Select value={statusFilter} onValueChange={setStatusFilter}>
								<SelectTrigger className="w-48">
									<SelectValue placeholder="Filter by status" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="all">All Status</SelectItem>
									<SelectItem value="not-started">Not Started</SelectItem>
									<SelectItem value="in-progress">In Progress</SelectItem>
									<SelectItem value="completed">Completed</SelectItem>
									<SelectItem value="delayed">Delayed</SelectItem>
								</SelectContent>
							</Select>

							{/* View Mode Toggle */}
							<div className="flex border rounded-lg p-1 bg-muted">
								{viewModes.map((mode) => (
									<Button
										key={mode.type}
										onClick={() => setViewMode(mode.type)}
										variant={viewMode === mode.type ? "default" : "ghost"}
										size="sm"
										className="flex items-center gap-2"
									>
										{mode.type === 'table' ? <Table className="w-4 h-4" /> : <BarChart3 className="w-4 h-4" />}
										{mode.label}
									</Button>
								))}
							</div>

							{/* Export Button */}
							<Button className="flex items-center gap-2">
								<Download className="w-4 h-4" />
								Export
							</Button>
						</div>
					</div>
				</CardHeader>

				<CardContent className="p-0">
					<TableView
						data={visibleItems}
						expandedItems={expandedItems}
						onToggleExpand={toggleExpanded}
						filteredData={filteredData}
					/>
				</CardContent>
			</Card>
		);
	}

	return (
		<Card className="">
			{/* Header Controls */}
			<CardHeader className="border-b">
				<div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
					<div className="flex items-center gap-4">
						<Calendar className="w-6 h-6 text-primary" />
						<div>
							<CardTitle className="text-xl">Project Gantt Chart</CardTitle>
							<CardDescription>Visual timeline of project activities</CardDescription>
						</div>
					</div>

					<div className="flex flex-col sm:flex-row gap-3">
						{/* Search */}
						<div className="relative">
							<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
							<Input
								placeholder="Search activities..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="pl-10 w-64"
							/>
						</div>

						{/* Status Filter */}
						<Select value={statusFilter} onValueChange={setStatusFilter}>
							<SelectTrigger className="w-48">
								<SelectValue placeholder="Filter by status" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="all">All Status</SelectItem>
								<SelectItem value="not-started">Not Started</SelectItem>
								<SelectItem value="in-progress">In Progress</SelectItem>
								<SelectItem value="completed">Completed</SelectItem>
								<SelectItem value="delayed">Delayed</SelectItem>
							</SelectContent>
						</Select>

						{/* View Mode Toggle */}
						<div className="flex border rounded-lg p-1 bg-muted">
							{viewModes.map((mode) => (
								<Button
									key={mode.type}
									onClick={() => setViewMode(mode.type)}
									variant={viewMode === mode.type ? "default" : "ghost"}
									size="sm"
									className="flex items-center gap-2"
								>
									{mode.type === 'table' ? <Table className="w-4 h-4" /> : <BarChart3 className="w-4 h-4" />}
									{mode.label}
								</Button>
							))}
						</div>

						{/* Export Button */}
						<Button className="flex items-center gap-2">
							<Download className="w-4 h-4" />
							Export
						</Button>
					</div>
				</div>
			</CardHeader>

			{/* Gantt Chart */}
			<CardContent className="p-0">
				<div className="overflow-hidden flex flex-col">
					{/* Headers */}
					<div className="flex border-b sticky top-0 z-10 bg-background">
						{/* Activity Header */}
						<div className="w-96 px-4 py-3 border-r font-semibold flex-shrink-0 bg-muted/50">
							Activity
						</div>
						{/* Timeline Header Placeholder - Actual header is inside scrollable area */}
						<div className="flex-1 px-4 py-3 font-semibold bg-muted/50">
							Timeline
						</div>
					</div>

					{/* Combined Scrollable Content - Both vertical and horizontal */}
					<div className="flex-1 overflow-auto" id="gantt-scroll-container" ref={scrollContainerRef}>
						<div className="flex min-w-full">
							{/* Activity Column */}
							<div className="w-96 flex-shrink-0 border-r">
								<div className="divide-y">
									{visibleItems.map((item, index) => (
										<GanttRow
											key={item.activity_id}
											activity={item}
											timelineColumns={timelineColumns}
											viewMode={viewMode}
											startDate={startDate}
											endDate={endDate}
											isExpanded={expandedItems.has(item.activity_id)}
											onToggleExpand={toggleExpanded}
											hasChildren={filteredData.some(child => child.parent_id === item.activity_id)}
											isEven={index % 2 === 0}
											showOnlyActivity={true}
										/>
									))}
								</div>
							</div>

							{/* Timeline Column - Horizontally scrollable */}
							<div className="flex-1 overflow-x-auto relative">
								<div className="min-w-max">
									{/* Timeline Header - Scrolls with content */}
									<div className="sticky top-0 z-20 bg-background border-b">
										<TimelineHeader columns={timelineColumns} viewMode={viewMode} />
									</div>

									{/* Timeline Content */}
									<div className="divide-y">
										{visibleItems.map((item, index) => (
											<GanttRow
												key={`timeline-${item.activity_id}`}
												activity={item}
												timelineColumns={timelineColumns}
												viewMode={viewMode}
												startDate={startDate}
												endDate={endDate}
												isExpanded={expandedItems.has(item.activity_id)}
												onToggleExpand={toggleExpanded}
												hasChildren={filteredData.some(child => child.parent_id === item.activity_id)}
												isEven={index % 2 === 0}
												showOnlyTimeline={true}
											/>
										))}
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>

				{/* Legend */}
				<div className="border-t p-4 bg-muted/30">
					<div className="flex flex-wrap items-center gap-6 text-sm">
						<div className="flex items-center gap-2">
							<Badge className="w-4 h-2 p-0"></Badge>
							<span className="text-muted-foreground">Completed</span>
						</div>
						<div className="flex items-center gap-2">
							<Badge variant="default" className="w-4 h-2 p-0"></Badge>
							<span className="text-muted-foreground">In Progress</span>
						</div>
						<div className="flex items-center gap-2">
							<Badge variant="secondary" className="w-4 h-2 p-0"></Badge>
							<span className="text-muted-foreground">Not Started</span>
						</div>
					</div>
				</div>
			</CardContent>
		</Card>
	);
};

export default GanttChart;
