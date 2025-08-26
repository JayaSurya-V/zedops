import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileIcon, FileTextIcon, ImageIcon, DownloadIcon, EyeIcon, ClockIcon, ArrowRight } from 'lucide-react';
import moment from 'moment';

interface Document {
	id: number;
	name: string;
	type: 'PDF' | 'CAD' | 'ZIP' | 'DOC';
	status: 'Under Review' | 'Approved' | 'New Updates' | 'Pending Review';
	lastUpdated: string;
	uploadedBy: string;
}

const getDocumentIcon = (type: Document['type']) => {
	switch (type) {
		case 'PDF':
			return FileTextIcon;
		case 'CAD':
			return FileIcon;
		case 'ZIP':
			return FileIcon;
		case 'DOC':
			return FileTextIcon;
		default:
			return FileIcon;
	}
};

const getStatusColor = (status: Document['status']) => {
	const colors = {
		'Under Review': 'bg-yellow-100 text-yellow-800',
		'Approved': 'bg-green-100 text-green-800',
		'New Updates': 'bg-blue-100 text-blue-800',
		'Pending Review': 'bg-orange-100 text-orange-800'
	};
	return colors[status];
};

const recentDocuments: Document[] = [
	{
		id: 1,
		name: 'Site Plan Review.pdf',
		type: 'PDF',
		status: 'Under Review',
		lastUpdated: '2024-03-10T10:00:00',
		uploadedBy: 'John Smith'
	},
	{
		id: 2,
		name: 'Construction Drawings v2.dwg',
		type: 'CAD',
		status: 'Approved',
		lastUpdated: '2024-03-09T15:30:00',
		uploadedBy: 'Mike Johnson'
	},
	{
		id: 3,
		name: 'Progress Photos March.zip',
		type: 'ZIP',
		status: 'New Updates',
		lastUpdated: '2024-03-10T09:30:00',
		uploadedBy: 'Sarah Wilson'
	},
	{
		id: 4,
		name: 'Structural Analysis Report.pdf',
		type: 'PDF',
		status: 'Pending Review',
		lastUpdated: '2024-03-10T08:00:00',
		uploadedBy: 'Jane Doe'
	}
];

export function RecentDocumentUploads() {
	return (
		<Card>
			<CardHeader>
				<div className="flex items-center justify-between">
					<div>
						<CardTitle>Recent Documents</CardTitle>
						<CardDescription>Latest uploaded files</CardDescription>
					</div>
					<Button variant="outline" size="sm">
						View All
						<ArrowRight className="ml-2 h-4 w-4" />
					</Button>
				</div>
			</CardHeader>
			<CardContent>
				<ScrollArea className="h-[300px] pr-4">
					<div className="space-y-4">
						{recentDocuments.map((doc) => {
							const Icon = getDocumentIcon(doc.type);
							return (
								<div
									key={doc.id}
									className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50"
								>
									<div className="flex items-center gap-3">
										<div className="rounded-md bg-muted p-2">
											<Icon className="h-4 w-4" />
										</div>
										<div>
											<h4 className="text-sm font-medium">{doc.name}</h4>
											<div className="flex items-center gap-2 text-xs text-muted-foreground">
												<ClockIcon className="h-3 w-3" />
												<span>{moment(doc.lastUpdated).fromNow()}</span>
												<span>•</span>
												<span>{doc.uploadedBy}</span>
											</div>
										</div>
									</div>
									<div className="flex items-center gap-3">
										<Badge className={getStatusColor(doc.status)}>
											{doc.status}
										</Badge>
										<div className="flex gap-1">
											<Button variant="ghost" size="icon" className="h-8 w-8">
												<EyeIcon className="h-4 w-4" />
											</Button>
											<Button variant="ghost" size="icon" className="h-8 w-8">
												<DownloadIcon className="h-4 w-4" />
											</Button>
										</div>
									</div>
								</div>
							);
						})}
					</div>
				</ScrollArea>
			</CardContent>
		</Card>
	);
}
