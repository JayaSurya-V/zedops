import React from 'react';
import { usePage } from '@inertiajs/react';

const Index = () => {
	const { flash } = usePage<any>().props;

	return <div>{flash.message && <div className='alert alert-success'>{flash.message}</div>}</div>;
};

export default Index;
