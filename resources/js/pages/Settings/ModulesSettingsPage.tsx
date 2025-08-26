import _app from '@/pages/_app';
import React, { Suspense } from 'react';
import { ArrowUpRightIcon } from '@heroicons/react/16/solid';
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Link, router } from '@inertiajs/react';
import { TOP_MENUS } from '@/constants/top-menu.constants';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Settings,
	DollarSign,
	Sliders,
	Globe,
	Bell,
	UserCircle,
	Users2,
	FileText,
	Building2,
	FileStack,
	ClipboardList,
	Database,
	Scale,
} from 'lucide-react';

interface SettingCard {
	icon: React.ReactNode;
	title: string;
	description: string;
	link: string;
}

export default function ModulesSettingsPage() {
	const systemSettings: SettingCard[] = [
		{
			icon: <Scale className="w-5 h-5" />,
			title: 'Unit of Measures',
			description: 'Please Fill Out detail on UOM Details',
			link: '/settings/uom',
		},
		{
			icon: <DollarSign className="w-5 h-5" />,
			title: "Cost Codes",
			description: "Please Fill Out detail on Cost Code: General Requirements",
			link: "/settings/cost-codes"
		},
		{
			icon: <Sliders className="w-5 h-5" />,
			title: "Custom",
			description: "Select Your Custom Field & Value, Customized Starting Number & Custom Status Labels",
			link: "/settings/custom"
		},
		{
			icon: <Settings className="w-5 h-5" />,
			title: "Defaults",
			description: "General Settings, Project Selection",
			link: "/settings/defaults"
		},
		{
			icon: <Settings className="w-5 h-5" />,
			title: "Enable/Disable Features",
			description: "Enable/Disable Any Features",
			link: "/settings/features"
		},
		{
			icon: <DollarSign className="w-5 h-5" />,
			title: "Financial",
			description: "Financial Settings, Tax Rates, Online Approval & Accounting Integration & 'Tax'",
			link: "/settings/financial"
		},
		{
			icon: <Settings className="w-5 h-5" />,
			title: "Integrations",
			description: "Calendar Settings, QuickBooks Integration, Stripe Settings, Zapier Settings, 1build.com Settings",
			link: "/settings/integrations"
		},
		{
			icon: <Globe className="w-5 h-5" />,
			title: "Languages",
			description: "Change Orders, Estimates, Repair and Maintenance, Work Orders, Purchase Orders, Sub-Contracts, Invoices, Bills",
			link: "/settings/languages"
		},
		{
			icon: <FileStack className="w-5 h-5" />,
			title: "Logs",
			description: "Login Action, Module Name, Record ID, Date & Time",
			link: "/settings/logs"
		},
		{
			icon: <Bell className="w-5 h-5" />,
			title: "Notifications",
			description: "The Notification Center allows you to specify who should be notified based on items being created, edited...",
			link: "/settings/notifications"
		},
		{
			icon: <UserCircle className="w-5 h-5" />,
			title: "Profile",
			description: "Fill Your Company Details & your Contact Information",
			link: "/settings/profile"
		},
		{
			icon: <Users2 className="w-5 h-5" />,
			title: "Roles",
			description: "Role Name, Role Note, Status, Added on & Action",
			link: "/settings/roles"
		},
		{
			icon: <FileText className="w-5 h-5" />,
			title: "Templates",
			description: "Bill, Change Order, Daily Log, Estimate, Invoice, Time Card & Work Order",
			link: "/settings/templates"
		}
	];

	const moduleSettings: SettingCard[] = [
		{
			icon: <Building2 className="w-5 h-5" />,
			title: "Bid Manager",
			description: "Manage bid settings and configurations",
			link: "/settings/bid-manager"
		},
		{
			icon: <FileText className="w-5 h-5" />,
			title: "Bills",
			description: "Configure billing settings and templates",
			link: "/settings/bills"
		},
		{
			icon: <ClipboardList className="w-5 h-5" />,
			title: "Change Orders",
			description: "Manage change order settings",
			link: "/settings/change-orders"
		},
		{
			icon: <Database className="w-5 h-5" />,
			title: "Cost Items Database",
			description: "Configure cost items and database settings",
			link: "/settings/cost-items"
		}

	];

	return (
		<div className={'px-8'}>
			<Suspense fallback={<div>Loading...</div>}>
				<div className='mx-auto mt-2 max-w-5xl pb-12'>
					<div className='mb-6 ml-1'>
						<Breadcrumb>
							<BreadcrumbList>
								<BreadcrumbItem>
									<BreadcrumbLink>Settings</BreadcrumbLink>
								</BreadcrumbItem>
								<BreadcrumbSeparator />
								<BreadcrumbItem>
									<BreadcrumbLink>
										<Link href='/settings/modules'>Modules Settings</Link>
									</BreadcrumbLink>
								</BreadcrumbItem>
							</BreadcrumbList>
						</Breadcrumb>
					</div>

					<div className='pl-1 sm:flex sm:items-center'>
						<div className='sm:flex-auto'>
							<h1 className='text-xl font-bold text-gray-900'>Modules Settings</h1>
							<p className='mt-2 text-sm text-gray-700'>Manage your modules settings here</p>
						</div>
					</div>

					<div className="container mx-auto py-6 space-y-8">
						<div>
							<h2 className="text-2xl font-semibold flex items-center gap-2 mb-6">
								<Settings className="w-6 h-6" />
								System Settings
							</h2>
							<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
								{systemSettings.map((setting, index) => (
									<Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer">
										<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
											<CardTitle className="text-sm font-medium flex items-center gap-2">
												{setting.icon}
												{setting.title}
											</CardTitle>
											<span className="text-gray-400">→</span>
										</CardHeader>
										<CardContent>
											<p className="text-xs text-muted-foreground">{setting.description}</p>
										</CardContent>
									</Card>
								))}
							</div>
						</div>

						<div>
							<h2 className="text-2xl font-semibold flex items-center gap-2 mb-6">
								<Settings className="w-6 h-6" />
								Module Settings
							</h2>
							<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
								{moduleSettings.map((setting, index) => (
									<Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer">
										<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
											<CardTitle className="text-sm font-medium flex items-center gap-2">
												{setting.icon}
												{setting.title}
											</CardTitle>
											<span className="text-gray-400">→</span>
										</CardHeader>
										<CardContent>
											<p className="text-xs text-muted-foreground">{setting.description}</p>
										</CardContent>
									</Card>
								))}
							</div>
						</div>
					</div>
				</div>
			</Suspense>
		</div>
	);
}

ModulesSettingsPage.layout = (page: React.ReactNode) => <_app>{page}</_app>;
