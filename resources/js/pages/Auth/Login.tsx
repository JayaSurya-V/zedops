import { LoginCarousel, LoginForm } from '@/components/Login';
import { Head } from '@inertiajs/react';

interface AuthenticationProps {
	title: string;
}

export default function Authentication({ title }: AuthenticationProps) {
	return (
		<>
			<Head title={title} />
			<div className="flex min-h-screen">
				

				{/* Right side - Login Form */}
				<div className="flex w-full items-center justify-center bg-white lg:w-[40%] xl:w-[35%]">
					<LoginForm />
				</div>
				{/* Left side - Carousel */}
				<div className="hidden lg:flex lg:w-[60%] xl:w-[65%]">
					<LoginCarousel />
				</div>
			</div>
		</>
	);
}
