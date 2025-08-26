import { Toaster } from '@/components/ui/toaster';
import * as React from 'react';
import TopNavBarMain from '@/components/A_top-nav-bar/top-nav-bar-main';
import RightSidebar from '@/components/A_right-sidebar/right-sidebar';
import { AIAssistantProvider } from '@/providers/ai-assistant-provider';
import { usePage } from '@inertiajs/react';
import { useProjectStore } from '@/stores/projectStore';
import { useEffect } from 'react';

export default function _app({ children }: { children: React.ReactNode }) {
	const { auth } = usePage().props;
	const initializeSelectedProject = useProjectStore(state => state.initializeSelectedProject);

	useEffect(() => {
		if (auth?.user?.id) {
			initializeSelectedProject(auth.user.id);
		}
	}, [auth]);
	return (
		<AIAssistantProvider>
			<div className='flex min-h-screen'>
				{/* Main Content Area */}
				<div className='flex flex-1 flex-col'>
					<div className='fixed left-0 right-0 top-0 z-40 lg:right-16'>
						<TopNavBarMain />
					</div>
					<main className='mt-16 pr-0 lg:pr-16'>
						<div className='mx-auto max-w-full'>{children}</div>
					</main>
				</div>

				{/* Right Sidebar */}
				<div className='fixed right-0 top-0 z-50 hidden h-screen w-16 lg:block'>
					<RightSidebar />
				</div>

				<Toaster />
			</div>
		</AIAssistantProvider>
	);
}
