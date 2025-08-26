import { Carousel, CarouselContent, CarouselItem } from '@/components/ui';
import { Link } from '@inertiajs/react';
import Autoplay from 'embla-carousel-autoplay';
import { ArrowUpRight } from 'lucide-react';

export default function LoginCarousel() {
	const carouselContent = [
		{
			title: 'Enhanced Communication and Collaboration',
			content: 'Effective communication is crucial in construction projects. Our system facilitates collaboration among all stakeholders, including contractors, subcontractors, and clients.',
			image: '/images/cad.jpg',
			highlight: 'Real-time messaging & document sharing',
		},
		{
			title: 'Streamlined Project Management',
			content: 'Our construction management system streamlines project management by providing tools for scheduling, budgeting, and resource allocation.',
			image: '/images/about_company_story02.jpeg',
			highlight: 'Track progress in real-time',
		},
		{
			title: 'Data-Driven Decision Making',
			content: 'Leverage data analytics to make informed decisions. Our construction management system provides insightful reports and analytics on project performance.',
			image: '/images/about_company_story01.jpeg',
			highlight: 'Optimize with analytics',
		},
	];

	return (
		<div className="relative h-full w-full overflow-hidden">
			<Carousel
				className="h-full"
				plugins={[
					Autoplay({
						delay: 10000,
					}),
				]}
			>
				<CarouselContent className="h-full">
					{carouselContent.map((item, index) => (
						<CarouselItem key={index} className="relative h-full">
							{/* Background Image with Gradient Overlay */}
							<div className="absolute inset-0">
								<img
									src={item.image}
									alt={item.title}
									className="h-full w-full object-cover"
								/>
								<div className="absolute inset-0 bg-gradient-to-r from-black/80 to-black/40" />
							</div>

							{/* Content */}
							<div className="relative z-10 flex h-full flex-col justify-end p-12 lg:p-16">
								<div className="max-w-lg">
									{/* Highlight Tag */}
									<div className="mb-6 inline-block rounded-full bg-primary/20 px-4 py-1.5 text-sm font-medium text-accent backdrop-blur-sm">
										{item.highlight}
									</div>

									{/* Title and Content */}
									<h2 className="text-3xl font-semibold tracking-tight text-white lg:text-4xl">
										{item.title}
									</h2>
									<p className="mt-4 text-base text-gray-300 lg:text-lg">
										{item.content}
									</p>

									{/* Learn More Link */}
									<Link
										href="#"
										className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-accent hover:text-accent/90"
									>
										Learn more about our features
										<ArrowUpRight className="h-4 w-4" />
									</Link>
								</div>
							</div>
						</CarouselItem>
					))}
				</CarouselContent>
			</Carousel>

			{/* Bottom Gradient */}
			<div className="absolute inset-x-0 bottom-0 z-20 h-32 bg-gradient-to-t from-black/20 to-transparent" />
		</div>
	);
}
