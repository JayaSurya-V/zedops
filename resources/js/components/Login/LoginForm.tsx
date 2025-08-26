import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/passwordInput';
import { useForm } from '@inertiajs/react';
import axios from 'axios';
import { Mail, Lock, Loader2 } from 'lucide-react';
import { useState } from 'react';

interface LoginForm {
	email: string;
	password: string;
}

export default function LoginForm() {
	const { data, setData, post, processing } = useForm<LoginForm>({
		email: '',
		password: '',
	});

	const [errors, setErrors] = useState({ email: '', password: '' });

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		try {
			const response = await axios.post(route('login'), data);
			if (response.data.redirect) {
				window.location.href = response.data.redirect;
			}
		} catch (error) {
			const msg = (error as any).response.data.errors;
			setErrors(msg);
			console.log('error occurred in login', msg);
		}
	};

	return (
		<div className='w-full max-w-[400px] px-8'>
			{/* Logo Section */}
			<div className='mb-8 text-center'>
				<a href='/' className='inline-flex items-center gap-2'>
					<img src='/images/logo.png' alt='logo' className='h-10 w-10 rounded-lg' />
					<span className='text-2xl font-bold tracking-tight'>ZedOps</span>
				</a>
				<h2 className='mt-6 text-2xl font-semibold tracking-tight'>Welcome back</h2>
				<p className='mt-2 text-sm text-muted-foreground'>Enter your credentials to access your account</p>
			</div>

			{/* Form Section */}
			<form onSubmit={handleSubmit} className='space-y-6'>
				<div className='space-y-4'>
					<div className='space-y-2'>
						<label
							htmlFor='email'
							className='text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70'
						>
							Email
						</label>
						<div className='relative'>
							<Mail className='absolute left-3 top-2.5 h-5 w-5 text-muted-foreground' />
							<Input
								id='email'
								type='email'
								placeholder='name@example.com'
								className={`pl-10 ${processing ? 'opacity-50' : ''}`}
								value={data.email}
								onChange={e => setData('email', e.target.value)}
								required
								disabled={processing}
							/>
						</div>
						{errors?.email && <p className='text-sm text-destructive'>{errors.email}</p>}
					</div>

					<div className='space-y-2'>
						<div className='flex items-center justify-between'>
							<label
								htmlFor='password'
								className='text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70'
							>
								Password
							</label>
							<a
								href='/forgot-password'
								className={`text-sm text-primary hover:text-primary/90 hover:underline ${processing ? 'pointer-events-none opacity-50' : ''}`}
							>
								Forgot password?
							</a>
						</div>
						<div className='relative'>
							<Lock className='absolute left-3 top-2.5 z-10 h-5 w-5 text-muted-foreground' />
							<PasswordInput
								id='password'
								value={data.password}
								onChange={e => setData('password', e.target.value)}
								required
								className={`pl-10 ${processing ? 'opacity-50' : ''}`}
								disabled={processing}
							/>
						</div>
						{errors?.password && <p className='text-sm text-destructive'>{errors.password}</p>}
					</div>
				</div>

				<Button type='submit' className='w-full' disabled={processing}>
					{processing ? (
						<>
							<Loader2 className='mr-2 h-4 w-4 animate-spin' />
							Signing in...
						</>
					) : (
						'Sign in'
					)}
				</Button>
			</form>

			{/* Additional Links */}
			<div className='mt-6 text-center text-sm text-muted-foreground'>
				Don't have an account?{' '}
				<a
					href='https://www.zedops.com/book-a-demo'
					target='_blank'
					className={`font-medium text-primary hover:text-primary/90 hover:underline ${processing ? 'pointer-events-none opacity-50' : ''}`}
					rel='noreferrer'
				>
					Book a Demo
				</a>
			</div>

			{/* Footer */}
			<footer className='mt-16 text-center text-xs text-muted-foreground'>
				<p> 2025 ZedOps Technologies, Inc.</p>
				<div className='mt-2 space-x-4'>
					<a
						href='#'
						className={`hover:text-primary hover:underline ${processing ? 'pointer-events-none opacity-50' : ''}`}
					>
						Privacy Policy
					</a>
					<a
						href='#'
						className={`hover:text-primary hover:underline ${processing ? 'pointer-events-none opacity-50' : ''}`}
					>
						Terms of Service
					</a>
				</div>
			</footer>
		</div>
	);
}
