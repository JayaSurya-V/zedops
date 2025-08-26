import React, { useEffect, useMemo, useState } from 'react';
import { Button, Input } from '@/components/ui';
import { Toast } from '@/utils/toast';
import { router } from '@inertiajs/react';
import axios from 'axios';

interface RequestConfigFormProps {
	requestType: 'material_request' | 'purchase_request' | 'transfer_request';
	title: string;
	description: string;
}

export default function RequestConfigForm({ requestType, title, description }: RequestConfigFormProps) {
	const [prefix, setPrefix] = useState('');
	const [serialStart, setSerialStart] = useState('');
	const [loading, setLoading] = useState(false);
	const [errors, setErrors] = useState<{ prefix?: string; serialStart?: string }>({});
	const [config, setConfig] = useState<any | null>(null);

	const currentYear = useMemo(() => new Date().getFullYear().toString(), []);

	useEffect(() => {
		fetchConfig();
	}, []);

	const fetchConfig = async () => {
		setLoading(true);
		try {
			const res = await axios.get(
				route('request-configuration.show', { request_type: requestType })
			);
			if (res.data?.status === 'success') {
				setConfig(res.data.data);
				setPrefix(res.data.data.prefix);
				setSerialStart(res.data.data.next_serial_number.toString());
			}
		} catch (err) {
			console.warn(`No config found for ${requestType}`);
			setConfig(null);
		} finally {
			setLoading(false);
		}
	};

	const validate = () => {
		const nextErrors: { prefix?: string; serialStart?: string } = {};
		if (!/^[A-Za-z]{2,3}$/.test(prefix)) {
			nextErrors.prefix = 'Prefix must be 2–3 letters';
		}
		if (!/^\d{5}$/.test(serialStart)) {
			nextErrors.serialStart = 'Starting serial must be exactly 5 digits';
		}
		setErrors(nextErrors);
		return Object.keys(nextErrors).length === 0;
	};

	const handleSave = async () => {
		if (!validate()) return;
		setLoading(true);

		router.post(
			route('request-configuration.store'),
			{
				request_type: requestType,
				prefix: prefix,
				next_serial_number: Number(serialStart),
			},
			{
				preserveScroll: true,
				onSuccess: () => {
					Toast.success(`${title} configuration saved successfully`);
					fetchConfig();
				},
				onError: () => {
					Toast.error(`Failed to save ${title} configuration`);
				},
				onFinish: () => setLoading(false),
			}
		);
	};

	const handleReset = async () => {
		if (!config?.id) return;
		setLoading(true);

		router.delete(route('request-configuration.destroy', config.id), {
			preserveScroll: true,
			onSuccess: () => {
				Toast.success(`${title} configuration deleted successfully`);
				setConfig(null);
				setPrefix('');
				setSerialStart('');
				fetchConfig();
			},
			onError: () => {
				Toast.error(`Failed to delete ${title} configuration`);
			},
			onFinish: () => setLoading(false),
		});
	};

	return (
		<div className="rounded-lg border border-gray-200 bg-white shadow-sm p-3">
			<div className="rounded-lg border bg-gray-100 p-3">
				<div className="ml-3">
					<div className="text-base font-bold">{title}</div>
					<div className="mt-1 text-sm font-medium text-gray-500">{description}</div>
				</div>

				<div className="mt-3 rounded-lg border border-gray-200 bg-white shadow-sm p-3">
					{/* Inputs */}
					<div className="flex items-end gap-3 p-1">
						<div className="flex-1">
							<label htmlFor={`${requestType}-prefix`} className="filter-label">
								Prefix
							</label>
							<Input
								id={`${requestType}-prefix`}
								value={prefix}
								onChange={(e) => setPrefix(e.target.value.toUpperCase())}
								placeholder="MRQ"
								maxLength={3}
								className="uppercase"
								disabled={!!config}
							/>
							{errors.prefix && <div className="text-xs text-destructive">{errors.prefix}</div>}
						</div>

						<div className="flex items-center pb-2 text-lg font-bold text-gray-500">-</div>

						<div className="flex-1">
							<label htmlFor={`${requestType}-serial`} className="filter-label">
								Serial
							</label>
							<Input
								id={`${requestType}-serial`}
								value={serialStart}
								onChange={(e) => setSerialStart(e.target.value.replace(/[^0-9]/g, '').slice(0, 5))}
								placeholder="00001"
								disabled={!!config}
							/>
							{errors.serialStart && <div className="text-xs text-destructive">{errors.serialStart}</div>}
						</div>

						<div className="flex items-center pb-2 text-lg font-bold text-gray-500">-</div>

						<div className="flex-1">
							<label htmlFor={`${requestType}-suffix`} className="filter-label">
								Suffix
							</label>
							<Input id={`${requestType}-suffix`} value={currentYear} className="text-gray-900" disabled />
						</div>
					</div>

					{/* Preview */}
					<div className="mt-3 rounded-lg border bg-gray-100 py-4 text-center">
						<p className="mb-1 text-sm font-medium">Preview</p>
						<p className="font-mono text-lg font-semibold tracking-wider text-primary">
							{prefix || 'MRQ'}-{serialStart || '00001'}-{currentYear}
						</p>
					</div>

					{/* Actions */}
					<div className="mt-3 flex justify-center">
						{config ? (
							<Button onClick={handleReset} variant="destructive" disabled={loading}>
								{loading ? 'Deleting...' : 'Reset'}
							</Button>
						) : (
							<Button onClick={handleSave} disabled={loading}>
								{loading ? 'Saving...' : 'Save'}
							</Button>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
