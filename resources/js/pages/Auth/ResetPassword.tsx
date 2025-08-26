import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Toast } from '@/utils/toast';
import { useForm, usePage } from '@inertiajs/react';
import { PageProps } from '@inertiajs/core';
import { Mail } from 'lucide-react';

interface User {
	id: number;
	name: string;
	email: string;
}

interface ResetPasswordForm {
	email: string;
	password: string;
	password_confirmation: string;
	token: string;
}

interface Props extends PageProps {
	token: string;
	email?: string;
}

export default function ResetPassword() {
	const { token, email: emailFromProps } = usePage<Props>().props;
	const { data, setData, post, errors, processing, reset } = useForm({
		email: emailFromProps ?? '',
		password: '',
		password_confirmation: '',
		token,
	} as ResetPasswordForm);

	const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		post(route('password.update'), {
			onSuccess: () => {
				Toast.success('Your password has been reset successfully.');
			},
			onError: () => {
				Toast.error('Failed to reset password.');
			},
		});
	};

	return (
		<div className='mx-auto w-full max-w-[400px] px-8'>
			{/* Logo Section */}
			<div className='mb-8 text-center'>
				<a href='/' className='inline-flex items-center gap-2'>
					<img src='/images/logo.png' alt='logo' className='h-10 w-10 rounded-xl' />
					<span className='text-2xl font-bold tracking-tight'>ZedOps</span>
				</a>
				<h2 className='mt-6 text-2xl font-semibold tracking-tight'>Reset Password</h2>
				<p className='mt-2 text-sm text-muted-foreground'>Enter your new password and confirm it below</p>
			</div>

			{/* Form Section */}
			<form onSubmit={handleSubmit} className='space-y-6'>
				<div className='space-y-4'>
					<div className='space-y-2'>
						<label
							htmlFor='password'
							className='text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70'
						>
							New Password
						</label>
						<div className='relative'>
							<Mail className='absolute left-3 top-2.5 h-5 w-5 text-muted-foreground' />
							<Input
								id='password'
								type='password'
								placeholder='New Password'
								className='pl-10'
								value={data.password}
								onChange={e => setData('password', e.target.value)}
								required
							/>
						</div>
						{errors.password && <p className='text-sm text-destructive'>{errors.password}</p>}
					</div>

					<div className='space-y-2'>
						<label
							htmlFor='password_confirmation'
							className='text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70'
						>
							Confirm New Password
						</label>
						<div className='relative'>
							<Mail className='absolute left-3 top-2.5 h-5 w-5 text-muted-foreground' />
							<Input
								id='password_confirmation'
								type='password'
								placeholder='Confirm New Password'
								className='pl-10'
								value={data.password_confirmation}
								onChange={e => setData('password_confirmation', e.target.value)}
								required
							/>
						</div>
						{errors.password_confirmation && <p className='text-sm text-destructive'>{errors.password_confirmation}</p>}
					</div>
				</div>

				<Button type='submit' className='w-full' disabled={processing}>
					Reset Password
				</Button>
				{errors.email && <p className='text-sm text-destructive'>{errors.email}</p>}
			</form>
		</div>
	);
}
