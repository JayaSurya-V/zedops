export const parseDate = (dateStr: string): Date => {
	if (!dateStr) return new Date();

	// Handle DD-MMM-YY format (e.g., "29-Oct-24")
	const parts = dateStr.split('-');
	if (parts.length === 3) {
		const day = parseInt(parts[0]);
		const monthMap: { [key: string]: number } = {
			'Jan': 0, 'Feb': 1, 'Mar': 2, 'Apr': 3, 'May': 4, 'Jun': 5,
			'Jul': 6, 'Aug': 7, 'Sep': 8, 'Oct': 9, 'Nov': 10, 'Dec': 11
		};
		const month = monthMap[parts[1]];
		const year = 2000 + parseInt(parts[2]);
		return new Date(year, month, day);
	}

	return new Date(dateStr);
};

export const formatDate = (date: Date, format: 'short' | 'medium' | 'long' = 'medium'): string => {
	const options: any = {
		short: { month: 'short', day: 'numeric' },
		medium: { month: 'short', day: 'numeric', year: '2-digit' },
		long: { month: 'long', day: 'numeric', year: 'numeric' }
	}[format];

	return date.toLocaleDateString('en-US', options);
};

export const addDays = (date: Date, days: number): Date => {
	const result = new Date(date);
	result.setDate(result.getDate() + days);
	return result;
};

export const getWeekStart = (date: Date): Date => {
	const result = new Date(date);
	const day = result.getDay();
	const diff = result.getDate() - day;
	return new Date(result.setDate(diff));
};

export const getMonthStart = (date: Date): Date => {
	return new Date(date.getFullYear(), date.getMonth(), 1);
};

export const generateTimelineColumns = (
	startDate: Date,
	endDate: Date,
	viewMode: 'weekly' | 'monthly'
) => {
	const columns = [];
	const current = viewMode === 'weekly' ? getWeekStart(startDate) : getMonthStart(startDate);
	const today = new Date();

	while (current <= endDate) {
		columns.push({
			date: new Date(current),
			label: viewMode === 'weekly'
				? formatDate(current, 'short')
				: current.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
			isToday: viewMode === 'weekly'
				? current <= today && addDays(current, 6) >= today
				: current.getMonth() === today.getMonth() && current.getFullYear() === today.getFullYear()
		});

		if (viewMode === 'weekly') {
			current.setDate(current.getDate() + 7);
		} else {
			current.setMonth(current.getMonth() + 1);
		}
	}

	return columns;
};
