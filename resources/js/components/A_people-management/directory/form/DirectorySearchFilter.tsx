import { useState } from 'react';
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

interface Props {
	onSearch: (val: string) => void;
	onRoleChange?: (role: string) => void;
	roleOptions?: string[];
	directoryType: string
}

function DirectorySearchFilter({ onSearch, onRoleChange, roleOptions, directoryType }: Props) {
	const [searchTerm, setSearchTerm] = useState('');
	const [selectedRole, setSelectedRole] = useState('');

	const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value;
		setSearchTerm(value);
		onSearch(value);
	};

	const handleRoleChange = (value: string) => {
		const role = value === '__all__' ? '' : value;
		setSelectedRole(role);
		onRoleChange?.(role);
	};

	return (
		<div className='flex w-full flex-col space-y-2 sm:flex-row sm:items-center sm:space-x-4 sm:space-y-0'>
			{/* Search Input */}
			<Input
				type='text'
				value={searchTerm}
				onChange={handleSearchChange}
				placeholder='Search...'
				className='w-full max-w-md'
			/>

			{/* Role Dropdown (shadcn Select) */}
			{directoryType === 'users' && (
				<Select value={selectedRole} onValueChange={handleRoleChange}>
					<SelectTrigger className='w-full max-w-xs'>
						<SelectValue placeholder='All Roles' />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="__all__">All Roles</SelectItem>
						{roleOptions?.map(role => (
							<SelectItem key={role} value={role}>
								{role}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			)}
		</div>
	);
}

export default DirectorySearchFilter;
