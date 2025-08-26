import React, { useState } from 'react';
import { Button, Input } from '@/components/ui';
import { CheckCircle, SendIcon } from 'lucide-react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

export const RFQEmailPreview: React.FC = () => {
	const [subject, setSubject] = useState('Request for Quotation - Steel & Cement');
	const [body, setBody] = useState(`Dear Vendor,<br><br>
We are requesting your quotation for the materials listed above. Kindly provide your best rates, delivery timelines, and payment terms.<br><br>
Regards,<br>
Procurement Team`);

	return (
		<>
			<div className={'pb-2 pl-8 pt-5'}>
				<div className={'text-base font-bold'}>Send Mail</div>
				<div className={'mt-1 text-sm font-medium text-gray-800'}>
					RFQ Email to <strong>BuildWell Supplies</strong>
				</div>
			</div>

			<Card className='m-4'>
				<CardContent className={'mt-4'}>
					<Tabs defaultValue='edit' className='w-full'>
						<TabsList className='mb-2'>
							<TabsTrigger value='edit'>Edit Email</TabsTrigger>
							<TabsTrigger value='preview'>Preview Email</TabsTrigger>
						</TabsList>

						<TabsContent value='edit'>
							<div className='rounded-lg border'>
								<div className='border-b bg-gray-100 px-6 py-4'>
									<div className='flex flex-wrap text-sm'>
										<p className='ml-1 w-12 font-semibold'>From:</p>
										<p className='ml-3 font-medium text-gray-900'>Ajay Sharvesh</p>
										<p className='ml-2 font-medium text-gray-900'>(ajay@gb-engg.com)</p>
									</div>

									<div className='mt-3 flex flex-wrap text-sm'>
										<p className='ml-1 w-12 font-semibold'>To:</p>
										<p className='ml-3 font-medium text-gray-900'>BuildWell Supplies</p>
										<p className='ml-2 font-medium text-gray-900'>(contact@buildwell.com)</p>
									</div>
								</div>

								<div className=''>
									<div className='border-b px-6 py-4'>
										<p className='mb-3 ml-1 text-sm font-semibold'>Subject:</p>
										<Input value={subject} onChange={e => setSubject(e.target.value)} />
									</div>

									<div className='border-b px-6 py-4'>
										<p className='mb-3 ml-1 text-sm font-semibold'>Items Requested:</p>
										<ul className={'ml-8 list-disc text-sm leading-6'}>
											<li>Portland Cement - Ultra Tech - OPC 43 Grade - 1000 Bags</li>
											<li>TMT Bar 16mm - Tata - TMT 500D - 300 Bags</li>
											<li>Electrical Cable - Havells - Havells 3C 1.5mm - 500 Bags</li>
										</ul>
									</div>

									<div className='border-b px-6 py-4'>
										<p className='mb-3 ml-1 text-sm font-semibold'>Email Body:</p>
										<div className='quill-rounded overflow-hidden'>
											<ReactQuill theme='snow' value={body} onChange={setBody} />
										</div>
									</div>
								</div>
							</div>
						</TabsContent>

						<TabsContent value='preview'>
							<div className='overflow-hidden rounded-lg border'>
								<div className='border-b bg-gray-100 px-6 py-4'>
									<div className='flex flex-wrap text-sm'>
										<p className='ml-1 w-12 font-semibold'>From:</p>
										<p className='ml-3 font-medium text-gray-900'>Ajay Sharvesh</p>
										<p className='ml-2 font-medium text-gray-900'>(ajay@gb-engg.com)</p>
									</div>

									<div className='mt-3 flex flex-wrap text-sm'>
										<p className='ml-1 w-12 font-semibold'>To:</p>
										<p className='ml-3 font-medium text-gray-900'>BuildWell Supplies</p>
										<p className='ml-2 font-medium text-gray-900'>(contact@buildwell.com)</p>
									</div>
								</div>

								<div className='border-b px-6 py-4'>
									<p className='mb-1 ml-1 text-sm font-semibold'>Subject:</p>
									<p className='ml-1 text-sm text-gray-800'>{subject}</p>
								</div>

								<div className='px-6 py-4'>
									<p className='mb-3 ml-1 text-sm font-semibold'>Items Requested:</p>
									<ul className={'ml-8 list-disc text-sm leading-6'}>
										<li>Portland Cement - Ultra Tech - OPC 43 Grade - 1000 Bags</li>
										<li>TMT Bar 16mm - Tata - TMT 500D - 300 Bags</li>
										<li>Electrical Cable - Havells - Havells 3C 1.5mm - 500 Bags</li>
									</ul>
								</div>

								<div className='border-b px-6 pb-6 pt-2'>
									<div className='quill-rounded overflow-hidden'>
										<div
											className='prose prose-sm pl-1 text-sm'
											dangerouslySetInnerHTML={{ __html: body }}
										/>
									</div>
								</div>
							</div>
						</TabsContent>
					</Tabs>
				</CardContent>

				<CardFooter>
					<div className='flex items-center space-x-2 ml-auto'>
						<Button variant='outline' className={'ml-auto'} onClick={() => {}}>
							Close
						</Button>
						<Button variant='default' className={'ml-auto'} onClick={() => {}}>
							<SendIcon className='mr-2 h-4 w-4' />
							Send Mail
						</Button>
					</div>
				</CardFooter>
			</Card>
		</>
	);
};
