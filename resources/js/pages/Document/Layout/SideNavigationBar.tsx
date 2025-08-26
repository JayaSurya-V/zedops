import React from 'react';
import InputFile from '@/components/Document/InputFile';
import InputFolder from '@/components/Document/InputFolder';
import { router, usePage } from '@inertiajs/react';
import { Home, Star, Share2, Clock, Trash2, Plus, Upload, ChevronDown, FolderIcon, Users, Cloud } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import DocumentTreeView from '@/components/Document/DocumentTreeView';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Auth {
	user: {
		id: number;
		name: string;
		email: string;
		permissions: string[];
		company_id: number;
		roles: string[];
	};
	flash: {
		message: string | null;
	};
}

interface SideNavigationBarProps {
	handleInputFolder: (e: React.ChangeEvent<HTMLInputElement>) => void;
	handleInputFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function SideNavigationBar({ handleInputFolder, handleInputFile }: SideNavigationBarProps) {
	const { auth } = usePage().props as unknown as { auth: Auth };

	const navigationItems = [
		{ icon: Home, label: 'My Drive', href: route('myFiles'), pattern: '^/document$' },
		{ icon: Users, label: 'Shared with me', href: route('sharedWithMe'), pattern: '/shared-with-me' },
		{ icon: Clock, label: 'Recent', href: route('recent'), pattern: '/recent' },
		{ icon: Star, label: 'Starred', href: '/document?favourites=1', pattern: 'favourites=1' },
		{ icon: Trash2, label: 'Trash', href: route('trash'), pattern: '/trash' },
		{ icon: Cloud, label: 'Storage', href: '#', pattern: '/storage' },
	];

	const isActive = (pattern: string) => {
		const currentPath = window.location.pathname + window.location.search;
		return pattern.startsWith('^') ? new RegExp(pattern).test(currentPath) : currentPath.includes(pattern);
	};

	return (
		<div className='flex w-72 flex-col border-r border-border bg-card/50'>
			{/* New Button */}
			<div className='p-3'>
				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<Button variant='default' className='w-full justify-between'>
							<div className='flex items-center'>
								<Plus className='mr-2 h-4 w-4' />
								New
							</div>
							<ChevronDown className='h-4 w-4' />
						</Button>
					</DropdownMenuTrigger>
					<DropdownMenuContent align='start' className='w-[200px]'>
						<DropdownMenuItem>
							<InputFolder handleInputFolder={handleInputFolder} />
						</DropdownMenuItem>
						<DropdownMenuItem></DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</div>

			{/* Navigation Links */}
			<ScrollArea className='flex-1'>
				<div className='px-2 py-2'>
					<InputFile handleInputFile={handleInputFile} />{' '}
					{navigationItems.map(item => (
						<Button
							key={item.label}
							variant='ghost'
							onClick={() => item.href !== '#' && router.visit(item.href)}
							className={cn(
								'mb-1 w-full justify-start',
								isActive(item.pattern)
									? 'bg-primary/10 font-medium text-primary hover:bg-primary/20'
									: 'text-muted-foreground hover:bg-accent/10'
							)}
						>
							<item.icon className='mr-3 h-4 w-4' />
							{item.label}
						</Button>
					))}
				</div>

				<div className='border-t border-border px-3 py-2'>
					<div className='px-2 py-2 text-xs font-medium uppercase tracking-wider text-muted-foreground'>My folders</div>
					<div className='mt-1'>
						<DocumentTreeView data={[]} />
					</div>
				</div>
			</ScrollArea>
		</div>
	);
}
