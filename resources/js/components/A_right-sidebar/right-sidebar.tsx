import { Button } from '@/components/ui/button';
import { Sparkles, MessageSquare, Calculator, Calendar, Settings, DollarSign } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useAIAssistant } from '@/providers/ai-assistant-provider';
import { router, usePage } from '@inertiajs/react';
import { cn } from '@/lib/utils';
import React, { useState } from 'react';
import DrawerWrapperRight from '@/components/A_shared/DrawerWrapperRight';
import ChangeCurrencyForm from '@/components/settings/language/ChangeCurrencyForm';
import { useToast } from '@/hooks/use-toast';
export default function RightSidebar() {
	const { openAI } = useAIAssistant();
	const {
		props: { project },
	} = usePage() as unknown as { props: { project: { currency: { flag: string } } } };

	const [openCurrencyDrawer, setOpenCurrencyDrawer] = useState(false);
	const { toast } = useToast();

	const showComingSoon = (featureName: string) => {
		toast({
			title: `${featureName} is coming soon 🚧`,
			description: 'This feature is currently under development.',
			variant: 'success',
			duration: 3000,
		});
	};

	const quickTools = [
		{
			icon: <Sparkles className='h-5 w-5' />,
			label: 'Zed AI',
			action: () => showComingSoon('Zed AI'),
		},
		{
			icon: <MessageSquare className='h-5 w-5' />,
			label: 'Quick Chat',
			action: () => showComingSoon('Quick Chat'),
		},
		{
			icon: <Calculator className='h-5 w-5' />,
			label: 'Calculator',
			action: () => showComingSoon('Calculator'),
		},
		{
			icon: <Calendar className='h-5 w-5' />,
			label: 'Schedule',
			action: () => showComingSoon('Schedule'),
		},
	];

	return (
		<TooltipProvider>
			{/* Desktop Layout */}
			<div className='hidden h-full flex-col items-center gap-2 bg-white py-4 lg:flex'>
				{/* {project && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant='ghost'
              size='icon'
              className='text-4xl text-primary hover:scale-110 hover:text-primary/80'
              onClick={() => setOpenCurrencyDrawer(true)}
            >
              {project?.currency?.flag || <DollarSign className='h-5 w-5' />}
            </Button>
          </TooltipTrigger>
          <TooltipContent side='left' className='border-0 bg-[#0B3B3C]'>
            <p className='text-white'>UAE Dirham</p>
          </TooltipContent>
        </Tooltip>
        */}

				{quickTools.map((tool, index) => (
					<Tooltip key={index}>
						<TooltipTrigger asChild>
							<Button
								variant='ghost'
								size='icon'
								className='text-primary transition-all hover:scale-110 hover:bg-primary/10 hover:text-primary/80'
								onClick={tool.action}
							>
								{tool.icon}
							</Button>
						</TooltipTrigger>
						<TooltipContent side='left' className='border-0 bg-[#0B3B3C]'>
							<p className='text-white'>{tool.label}</p>
						</TooltipContent>
					</Tooltip>
				))}

				<div className='mt-auto'>
					<Tooltip>
						<TooltipTrigger asChild>
							<Button
								variant='ghost'
								size='icon'
								className='text-primary hover:scale-110 hover:bg-primary/10 hover:text-primary/80'
								onClick={() => router.visit('/settings')}
							>
								<Settings className='h-5 w-5' />
							</Button>
						</TooltipTrigger>
						<TooltipContent side='left' className='border-0 bg-[#0B3B3C]'>
							<p className='text-white'>Settings</p>
						</TooltipContent>
					</Tooltip>
				</div>
			</div>

			{/* Currency Drawer */}
			<DrawerWrapperRight open={openCurrencyDrawer} setOpen={setOpenCurrencyDrawer} title='Change Currency'>
				<ChangeCurrencyForm setOpen={setOpenCurrencyDrawer} />
			</DrawerWrapperRight>

			{/* Mobile Bottom Toolbar */}
			{/* <div className='fixed bottom-0 left-0 z-50 flex w-full justify-around border-t bg-white px-4 py-2 shadow lg:hidden'>
				{quickTools.map((tool, index) => (
					<Button
						key={index}
						variant='ghost'
						size='icon'
						className='text-primary hover:bg-primary/10 hover:text-primary/80'
						onClick={tool.action}
					>
						{tool.icon}
					</Button>
				))}
				<Button
					variant='ghost'
					size='icon'
					className='text-primary hover:bg-primary/10 hover:text-primary/80'
					onClick={() => router.visit('/settings')}
				>
					<Settings className='h-5 w-5' />
				</Button>
			</div> */}
		</TooltipProvider>
	);
}
