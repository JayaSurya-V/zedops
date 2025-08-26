import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useForm, usePage } from '@inertiajs/react';
import { Mail } from 'lucide-react';

interface ForgotPasswordForm {
	email: string;
}

export default function ForgotPassword() {
	const { token, email } = usePage().props;
	const { data, setData, post, errors, processing, reset } = useForm<ForgotPasswordForm>({
		email: '',
	});

	const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		post(route('password.email'), {
			onSuccess: () => reset('email'),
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
				<h2 className='mt-6 text-2xl font-semibold tracking-tight'>Forgot Password</h2>
				<p className='mt-2 text-sm text-muted-foreground'>
					Enter your email address and we'll send you a link to reset your password
				</p>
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
								className='pl-10'
								value={data.email}
								onChange={e => setData('email', e.target.value)}
								required
							/>
						</div>
						{errors.email && <p className='text-sm text-destructive'>{errors.email}</p>}
					</div>
				</div>

				<Button type='submit' className='w-full' disabled={processing}>
					Send Reset Link
				</Button>

				<div className='text-center'>
					<a href={route('login')} className='text-sm text-primary hover:text-primary/90 hover:underline'>
						Back to Login
					</a>
				</div>
			</form>

			{/* Footer */}
			<footer className='mt-16 text-center text-xs text-muted-foreground'>
				<p>© 2025 ZedOps Technologies, Inc.</p>
				<div className='mt-2 space-x-4'>
					<a href='#' className='hover:text-primary hover:underline'>
						Privacy Policy
					</a>
					<a href='#' className='hover:text-primary hover:underline'>
						Terms of Service
					</a>
				</div>
			</footer>
		</div>
	);
}
