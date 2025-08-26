import { CheckIcon } from '@heroicons/react/20/solid';

const steps = [
	{ name: 'Create account', description: 'Vitae sed mi luctus laoreet.', href: '#', status: 'complete' },
	{
		name: 'Profile information',
		description: 'Cursus semper viverra facilisis et et some more.',
		href: '#',
		status: 'current',
	},
	{ name: 'Business information', description: 'Penatibus eu quis ante.', href: '#', status: 'upcoming' },
	{ name: 'Theme', description: 'Faucibus nec enim leo et.', href: '#', status: 'upcoming' },
	{ name: 'Preview', description: 'Iusto et officia maiores porro ad non quas.', href: '#', status: 'upcoming' },
];

export default function ProjectProgressBar() {
	return (
		<nav aria-label='Progress' className='w-full px-4'>
			<ol role='list' className='flex w-full items-center justify-between'>
				{steps.map((step, stepIdx) => (
					<li key={step.name} className='relative flex flex-1 items-center'>
						{stepIdx !== 0 && (
							<div className='absolute left-0 top-1/2 h-0.5 w-full -translate-y-1/2 bg-gray-300' aria-hidden='true' />
						)}
						{step.status === 'complete' ? (
							<a href={step.href} className='group relative flex flex-col items-center text-center'>
								<span className='flex size-8 items-center justify-center rounded-full bg-indigo-600 group-hover:bg-indigo-800'>
									<CheckIcon className='size-5 text-white' aria-hidden='true' />
								</span>
								<span className='mt-2 text-sm font-medium'>{step.name}</span>
							</a>
						) : step.status === 'current' ? (
							<a href={step.href} aria-current='step' className='group relative flex flex-col items-center text-center'>
								<span className='flex size-8 items-center justify-center rounded-full border-2 border-indigo-600 bg-white'>
									<span className='size-2.5 rounded-full bg-indigo-600' />
								</span>
								<span className='mt-2 text-sm font-medium text-indigo-600'>{step.name}</span>
							</a>
						) : (
							<a href={step.href} className='group relative flex flex-col items-center text-center'>
								<span className='flex size-8 items-center justify-center rounded-full border-2 border-gray-300 bg-white group-hover:border-gray-400'>
									<span className='size-2.5 rounded-full bg-transparent group-hover:bg-gray-300' />
								</span>
								<span className='mt-2 text-sm font-medium text-gray-500'>{step.name}</span>
							</a>
						)}
					</li>
				))}
			</ol>
		</nav>
	);
}
