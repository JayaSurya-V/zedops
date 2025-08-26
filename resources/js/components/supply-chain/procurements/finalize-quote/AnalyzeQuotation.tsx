import React from 'react';

const stats = [
	{ name: 'Lowest Price', value: 'BuildWell Supplies' },
	{ name: 'Fastest Delivery', value: 'Prakash Hardware' },
	{ name: 'Best Value', value: 'BuildWell Supplies' },
]

const AnalyzeQuotation = () => {

	return (
		<div className='overflow-hidden rounded-lg border bg-white mt-5'>
			<dl className="mx-auto grid grid-cols-1 gap-px bg-gray-900/5 sm:grid-cols-2 lg:grid-cols-3">
				{stats.map((stat) => (
					<div
						key={stat.name}
						className="flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-4 py-4 sm:px-6 xl:px-8"
					>
						<dt className="text-sm/6 font-bold uppercase text-gray-900">{stat.name}</dt>
						<dd className="w-full text-xl/10 text-gray-500">{stat.value}</dd>
					</div>
				))}
			</dl>
		</div>
	);
};

export default AnalyzeQuotation;
