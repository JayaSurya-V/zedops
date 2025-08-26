import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Headers {
	title: string;
}
export default function Header({ title }: Headers) {
	return (
		<>
			<header className='mb-4 flex items-center justify-between'>
				<h2 className='text-2xl font-bold'>{title}</h2>
				<Select>
					<SelectTrigger className='w-48'>
						<SelectValue placeholder='Sort by Name' />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value='name'>Sort by Name</SelectItem>
						<SelectItem value='date'>Sort by Date</SelectItem>
					</SelectContent>
				</Select>
			</header>
		</>
	);
}
