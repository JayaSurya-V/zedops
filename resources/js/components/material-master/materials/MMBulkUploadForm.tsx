import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from '@inertiajs/react';
import { Upload, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import AppButtonSolid from '@/components/A_shared/AppSolidButton';
import { Toast } from '@/utils/toast';
import axios from 'axios';
import * as z from 'zod';
import { Button } from '@/components/ui';

export default function MMBulkUploadForm() {
	return (
		<div className='mx-4 mt-4 max-w-2xl space-y-8'>
			<Card className=''>
				<CardHeader>
					<div className='mt-0 text-lg font-semibold capitalize text-gray-700'>
						Bulk Upload Material Master Data
					</div>
					<p className='text-sm text-gray-500'>
						Upload a CSV file to bulk create or update material master data. Ensure the file is in the correct format.
					</p>
				</CardHeader>
				<CardContent>
					<div className='space-y-4'>
						<Label htmlFor='file-upload' className='block text-sm font-medium text-gray-600'>
							Upload CSV File
						</Label>
						<div className='relative flex w-full flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 p-6 text-center hover:border-gray-400'>
							<Upload className='mb-3 size-10 text-gray-400' />
							<span className='mt-2 text-sm text-gray-500'>
								Click to upload or drag and drop
							</span>
							<p className='text-sm text-gray-600'>
								Drag & drop a CSV file here, or click to select one.
							</p>
							<Input
								type='file'
								accept='.xlsx, .xls, .csv'
								id='file-upload'
								// disabled={isUploading}
								onChange={e => {
									e.preventDefault();
									// const file = e.target.files?.[0];
									// if (file) {
									// 	setFile(file);
									// 	form.setValue('file', file);
									// }
								}}
								className='absolute inset-0 h-full w-full opacity-0'
							/>
						</div>
						<Button variant={'default'} className={'w-full'}>Upload CSV File</Button>
					</div>
				</CardContent>
			</Card>
			<div className='text-center'>
				<Button variant={'link'} className={'w-full -mt-6'}>Download Sample CSV</Button>
			</div>
		</div>
	);
}
