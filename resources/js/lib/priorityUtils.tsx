import { Badge } from '@/components/ui/badge';
import React from 'react';

export const getPriorityBadge = (priority?: string) => {
	if (!priority) return <Badge variant="secondary">-</Badge>;
	switch (priority.toLowerCase()) {
		case "high":
			return <Badge variant="destructive">High</Badge>;
		case "medium":
			return <Badge variant="default">Medium</Badge>;
		case "low":
			return <Badge variant="secondary">Low</Badge>;
		default:
			return <Badge variant="secondary">{priority}</Badge>;
	}
};