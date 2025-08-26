import React, { useState, useEffect } from 'react';
import { ArrowRight, Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button, Input } from '@/components/ui';
import { router } from '@inertiajs/react';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const stats = [
	{ name: 'Total PO', value: '10' },
	{ name: 'Pending Approval', value: '05' },
	{ name: 'PO Fulfilled', value: '05' },
	{ name: 'Total Worth', value: '$12,309' },
];

export default function POStats() {
	return (
		<div className='mx-auto grid grid-cols-1 gap-y-px overflow-hidden rounded-lg border bg-gray-900/5'>
			<div className='bg-white'>
				<dl className='mx-auto grid grid-cols-1 gap-px bg-gray-900/5 sm:grid-cols-2 lg:grid-cols-4'>
					{stats.map(stat => (
						<div
							key={stat.name}
							className='flex flex-wrap items-baseline justify-between gap-x-4 bg-white px-6 py-4'
						>
							<dt className='text-sm/6 font-medium text-gray-500'>{stat.name}</dt>
							<dd className='w-full flex-none text-xl/10 font-medium text-gray-900'>{stat.value}</dd>
						</div>
					))}
				</dl>
			</div>
		</div>
	);
}
