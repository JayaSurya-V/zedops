'use client';

import { toast as shadcnToast } from '@/hooks/use-toast';
import { ReactNode } from 'react';
import { ToastAction } from '@/components/ui/toast';

type ToastType = 'default' | 'success' | 'error' | 'warning' | 'destructive';

const DEFAULT_DURATION = 5000;

const notify = (
	title: string,
	description?: string,
	action?: ReactNode,
	duration: number = DEFAULT_DURATION,
	variant: ToastType = 'default'
) => {
	shadcnToast({
		title,
		description,
		action: action as any,
		variant: variant as 'default' | 'destructive' | 'success' | 'warning' | 'info',
		duration,
	});
};

export const Toast = {
	success: (title: string, description?: string, action?: ReactNode, duration?: number) =>
		notify(title, description, action, duration, 'success'),

	error: (title: string, description?: string, action?: ReactNode, duration?: number) =>
		notify(title, description, action, duration, 'error'),

	info: (title: string, description?: string, action?: ReactNode, duration?: number, variant?: ToastType) =>
		notify(title, description, action, duration, variant || 'default'),

	warning: (title: string, description?: string, action?: ReactNode, duration?: number) =>
		notify(title, description, action, duration, 'warning'),

	default: (title: string, description?: string, action?: ReactNode, duration?: number) =>
		notify(title, description, action, duration, 'default'),

	formSuccess: (title: string, description?: string, action?: ReactNode, duration?: number) =>
		notify(title, description, action, duration, 'success'),

	formError: (title: string, description?: string, action?: ReactNode, duration?: number) =>
		notify(title, description, action, duration, 'error'),

	loading: (title: string, description?: string, action?: ReactNode, duration?: number) =>
		notify(title, description, action, duration, 'warning'),
};
