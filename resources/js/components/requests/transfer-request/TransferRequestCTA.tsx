import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Settings } from 'lucide-react';
import { router } from '@inertiajs/react';
import { Toast } from '@/utils/toast';

export function TransferRequestCTA({
									   isConfigOpen,
									   setIsConfigOpen,
									   prefix,
									   setPrefix,
									   serialStart,
									   setSerialStart,
									   currentYear,
									   errors,
									   validate,
									   fetchConfig,
									   fetchRequests
								   }: any) {
	const handleSaveConfig = () => {
		if (!validate()) return;

		const payload = {
			request_type: 'transfer_request',
			prefix,
			next_serial_number: Number(serialStart),
		};

		router.post(route('request-configuration.store'), payload, {
			preserveScroll: true,
			onSuccess: () => {
				Toast.success('Transfer Request configuration saved successfully.');
				setIsConfigOpen(false);
				fetchConfig();
				fetchRequests();
			},
			onError: errors => {
				console.error(errors);
				Toast.error(Object.values(errors)[0] || 'Failed to save configuration.');
			},
		});
	};

	return (
		<div className='flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 bg-white py-16 shadow-sm'>
			<Settings className='mb-4 h-12 w-12 text-gray-400' />
			<h2 className='mb-2 text-xl font-semibold'>No Transfer Request ID Configured</h2>
			<p className='mb-6 max-w-sm text-center text-gray-500'>
				Set up your Transfer Request ID format to start creating requests.
			</p>

			<Dialog open={isConfigOpen} onOpenChange={setIsConfigOpen}>
				<DialogTrigger asChild>
					<Button size='lg' className='px-6'>
						Configure Now
					</Button>
				</DialogTrigger>
				<DialogContent className='rounded-xl sm:max-w-[640px]'>
					<DialogHeader>
						<DialogTitle className='text-lg font-bold'>Configure Transfer Request ID</DialogTitle>
					</DialogHeader>

					<div className='mt-4 flex items-end gap-3 rounded-lg border bg-gray-50 p-4'>
						<div className='flex-1'>
							<label htmlFor='mr-prefix' className='filter-label'>
								Prefix
							</label>
							<Input
								id='mr-prefix'
								value={prefix}
								onChange={e => setPrefix(e.target.value.toUpperCase())}
								placeholder='TRQ'
								maxLength={3}
								className='uppercase'
							/>
							{errors.prefix && <div className='text-xs text-destructive'>{errors.prefix}</div>}
						</div>

						<div className='flex items-center pb-2 text-lg font-bold text-gray-500'>-</div>

						<div className='flex-1'>
							<label htmlFor='mr-serial' className='filter-label'>
								Serial
							</label>
							<Input
								id='mr-serial'
								value={serialStart}
								onChange={e => setSerialStart(e.target.value.replace(/[^0-9]/g, '').slice(0, 5))}
								placeholder='00001'
							/>
							{errors.serialStart && <div className='text-xs text-destructive'>{errors.serialStart}</div>}
						</div>

						<div className='flex items-center pb-2 text-lg font-bold text-gray-500'>-</div>

						<div className='flex-1'>
							<label htmlFor='mr-suffix' className='filter-label'>
								Suffix
							</label>
							<Input id='mr-suffix' value={currentYear} className='text-gray-900' disabled />
						</div>
					</div>

					<div className='mt-4 rounded-lg border bg-gray-50 py-4 text-center'>
						<p className='mb-1 text-sm text-gray-500'>Preview</p>
						<p className='font-mono text-lg font-semibold tracking-wider text-primary'>
							{prefix || 'TRQ'}-{serialStart || '00001'}-{currentYear}
						</p>
					</div>

					<DialogFooter className='mt-6'>
						<DialogClose asChild>
							<Button variant='ghost' type='button'>
								Cancel
							</Button>
						</DialogClose>
						<Button type='button' onClick={handleSaveConfig}>
							Save Configuration
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}
