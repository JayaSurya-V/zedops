import React from 'react';

const NotFound = () => {
	return (
		<div className='flex min-h-screen flex-col items-center justify-center p-4 text-center'>
			<h1 className='text-6xl font-bold'>404</h1>
			<p className='text-2xl'>You do not have access to this page.</p>
			<p className='text-xl'>Please contact your administrator to request access to this page.</p>
			<a href='/' className='mt-8 rounded bg-primary px-4 py-2 text-lg font-semibold text-white'>
				Go back to Home
			</a>
		</div>
	);
};

export default NotFound;
