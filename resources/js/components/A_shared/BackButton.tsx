import React from 'react';
import { Button } from "@/components/ui/button";
import { ArrowLeft } from 'lucide-react';
import { router } from '@inertiajs/react';

interface BackButtonProps {
	to?: string;
	label?: string;
}

const BackButton = ({ to, label = "Back" }: BackButtonProps) => {

	const handleBack = () => {
		console.log("Back button clicked", to);
		if (to) {
			router.get(to);
		} else {
			window.history.back();
		}
	};

	return (
		<Button
			variant="outline"
			className="gap-2"
			onClick={handleBack}
		>
			<ArrowLeft className="h-4 w-4" />
			{label}
		</Button>
	);
};

export default BackButton;
