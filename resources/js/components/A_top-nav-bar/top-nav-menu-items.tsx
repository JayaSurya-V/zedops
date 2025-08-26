import * as React from 'react';
import { Link } from '@inertiajs/react';

export function TopNavMenuItems({ menu: menu }: { menu: any }) {
	return (
		<>
			<div className='mx-5 mt-6 text-xs font-bold uppercase'>{menu.title}</div>
			<ul className='grid w-[600px] gap-3 p-4 md:w-[600px] md:grid-cols-2 lg:w-[600px]'>
				{menu.items.map((item: any) => (
					<li key={item.url}>
						<Link href={item.url}>
							<div className='flex select-none rounded-md border border-gray-100 p-3 leading-none outline-none transition-colors hover:rounded-lg hover:border-gray-200 hover:bg-gray-100'>
								{item.icon && <item.icon className='mr-3 h-5 w-5 flex-shrink-0 text-gray-600' />}
								<div>
									<div className='text-sm font-medium leading-none hover:underline'>{item.title}</div>
									<p className='mt-1.5 line-clamp-2 text-sm leading-snug text-gray-600'>
										{item.description}
									</p>
								</div>
							</div>
						</Link>
					</li>
				))}
			</ul>
		</>
	);
}
