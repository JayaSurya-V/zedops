import React from 'react';

interface ProjectTeamFormFieldsProps {
	formData: any;
	handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
}

export default function ProjectTeamFormFields({ formData, handleChange }: ProjectTeamFormFieldsProps) {
	return (
		<div className='mx-auto space-y-12'>
			<div className='grid grid-cols-1 gap-6'>
				<div className='grid grid-cols-1 gap-y-8 pt-6'>
					<div className='grid grid-cols-2 gap-x-6 gap-y-8'>
						<div className='col-span-2 border-t bg-white'>
							<div className='grid grid-cols-2 gap-x-4 gap-y-6 p-6'>
								{/*<div className=''>
									<AppInputField id='country' label='Country' value={formData.country} onChange={handleChange} />
								</div>*/}

								<div className='mx-auto my-6 max-w-5xl'></div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
