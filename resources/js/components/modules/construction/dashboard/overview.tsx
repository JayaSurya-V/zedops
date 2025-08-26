import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';

const data = [
	{
		name: 'On Going',
		total: 0,
	},
	{
		name: 'Bidding',
		total: 0,
	},
	{
		name: 'On Hold',
		total: 0,
	},
	{
		name: 'Completed',
		total: 0,
	},
	{
		name: 'Others',
		total: 0,
	},
];

export function Overview({ projectStatus }: { projectStatus: { name: string; total: number }[] }) {
	return (
		<ResponsiveContainer width='100%' height={350}>
			<BarChart data={projectStatus ?? data}>
				<XAxis dataKey='name' stroke='#888888' fontSize={12} tickLine={false} axisLine={false} />
				<YAxis stroke='#888888' fontSize={12} tickLine={false} axisLine={false} tickFormatter={value => `${value}`} />
				<Bar dataKey='total' fill='currentColor' radius={[4, 4, 0, 0]} className='fill-primary' />
			</BarChart>
		</ResponsiveContainer>
	);
}
