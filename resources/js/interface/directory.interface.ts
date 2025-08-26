export interface DirectoryStatViewProps {
	analytics: {
		name: string;
		value: number | string;
		unit?: string;
		icon: React.ElementType | string;
	}[];
}
