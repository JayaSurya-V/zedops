import { Button } from '@/components/ui/button';
import { Link } from '@inertiajs/react';
export default function MenuOption({ Icon, text, href }: any) {
	return (
		<>
			<Link href={href} className='flex items-center space-x-2'>
				<Button variant='ghost' className='flex items-center space-x-2'>
					<Icon className='h-5 w-5' />
					<span>{text}</span>
				</Button>
			</Link>
		</>
	);
}
