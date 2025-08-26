import { Card, CardContent } from '@/components/ui/card';
import { Users, UserCircle, Briefcase, Building2, UserRound } from 'lucide-react';
import { DirectoryStatViewProps } from '@/interface/directory.interface';

export default function DirectoryStatView({ analytics }: DirectoryStatViewProps) {
	return (
		<div className='grid gap-4 md:grid-cols-2 lg:grid-cols-5'>
			{analytics.map(stat => (
				<Card key={stat.name} className='transition-shadow hover:shadow-md'>
					<CardContent className='pt-6'>
						<div className='flex items-start justify-between'>
							<div>
								<p className='text-sm font-medium text-muted-foreground'>{stat.name}</p>
								<div className='mt-2 flex items-baseline gap-2'>
									<span className='text-2xl font-semibold'>{stat.value}</span>
									{stat.unit && <span className='text-xs text-muted-foreground'>{stat.unit}</span>}
								</div>
							</div>
							{/* <stat.icon className='h-5 w-5 text-blue-500' /> */}
						</div>
					</CardContent>
				</Card>
			))}
		</div>
	);
}
