import { Head } from '@inertiajs/react';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { useState } from 'react';
import { SettingCard } from './components/SettingCard';
import { allSettings } from './data/settings';
import _app from '@/pages/_app';
import { router, usePage } from '@inertiajs/react';

export default function Settings() {
	const [searchQuery, setSearchQuery] = useState('');
	const { auth } = usePage().props as unknown as { auth: any };

	const noAccess = auth.user.permissions.includes('survey_template.none');
	const noInspectionAccess = auth.user.permissions.includes('inspection_template.none');


	const filteredSettings = allSettings.filter(setting => {
		const searchLower = searchQuery.toLowerCase();

		// Search condition
		const matchesSearch =
			setting.title.toLowerCase().includes(searchLower) ||
			setting.description.toLowerCase().includes(searchLower) ||
			setting.tags.some(tag => tag.toLowerCase().includes(searchLower));


		const blocked = setting.title === 'Survey Template' && noAccess;
		const blockedInspection = setting.title === 'Inspection Template' && noInspectionAccess;

		return matchesSearch && !blocked && !blockedInspection;
	});

	const featuredSettings = filteredSettings.filter(setting => setting.featured);
	const systemSettings = filteredSettings.filter(setting => setting.category === 'system' && !setting.featured);
	const moduleSettings = filteredSettings.filter(setting => setting.category === 'module');
	const templateSettings = filteredSettings.filter(setting => setting.category === 'template');

	const handleCardClick = (link: string) => {
		window.location.href = link;
	};

	return (
		<>
			<Head title='Settings' />
			<div className='container mx-auto space-y-8 py-6'>
				<div className='flex flex-col space-y-4'>
					<h1 className='text-2xl font-bold tracking-tight'>Settings</h1>
					<Input
						placeholder='Search settings...'
						value={searchQuery}
						onChange={e => setSearchQuery(e.target.value)}
						className='max-w-md'
					/>
				</div>

				{featuredSettings.length > 0 && (
					<div className='space-y-4'>
						<h2 className='text-lg font-semibold'>Quick Access</h2>
						<div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
							{featuredSettings.map(setting => (
								<SettingCard
									key={setting.link}
									setting={setting}
									variant='featured'
									onClick={() =>
										handleCardClick(setting.title == 'Profile' ? `${setting.link}/${auth?.user?.id}` : setting.link)
									}
								/>
							))}
						</div>
					</div>
				)}

				<Separator />

				<Tabs defaultValue='all' className='w-full'>
					<TabsList>
						<TabsTrigger value='all'>All Settings</TabsTrigger>
						<TabsTrigger value='system'>System</TabsTrigger>
						<TabsTrigger value='modules'>Modules</TabsTrigger>
						<TabsTrigger value='template'>Templates</TabsTrigger>
					</TabsList>

					<TabsContent value='all' className='mt-4 space-y-4'>
						<div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
							{filteredSettings
								.filter(setting => !setting.featured)
								.map(setting => (
									<SettingCard key={setting.link} setting={setting} onClick={() => handleCardClick(setting.link)} />
								))}
						</div>
					</TabsContent>

					<TabsContent value='system' className='mt-4 space-y-4'>
						<div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
							{systemSettings.map(setting => (
								<SettingCard key={setting.link} setting={setting} onClick={() => handleCardClick(setting.link)} />
							))}
						</div>
					</TabsContent>

					<TabsContent value='modules' className='mt-4 space-y-4'>
						<div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
							{moduleSettings.map(setting => (
								<SettingCard key={setting.link} setting={setting} onClick={() => handleCardClick(setting.link)} />
							))}
						</div>
					</TabsContent>

					<TabsContent value='template' className='mt-4 space-y-4'>
						<div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
							{templateSettings.map(template => (
								<SettingCard key={template.link} setting={template} onClick={() => handleCardClick(template.link)} />
							))}
						</div>
					</TabsContent>
				</Tabs>

				{filteredSettings.filter(setting => !setting.featured).length === 0 && (
					<div className='py-12 text-center'>
						<p className='text-muted-foreground'>No settings found matching your search.</p>
					</div>
				)}
			</div>
		</>
	);
}

Settings.layout = (page: React.ReactNode) => <_app>{page}</_app>;
