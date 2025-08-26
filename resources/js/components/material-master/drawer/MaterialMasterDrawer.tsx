import React from 'react';
import DrawerWrapperRightLg from '@/components/A_shared/DrawerWrapperRightLg';
import MaterialMasterDrawerList from '@/components/material-master/drawer/MaterialMasterDrawerList';

export default function MaterialMasterDrawer({
	openDrawer,
	setOpenDrawer,
}: {
	openDrawer: boolean;
	setOpenDrawer: (open: boolean) => void;
}) {
	return (
		<DrawerWrapperRightLg
			open={openDrawer}
			setOpen={setOpenDrawer}
			title='Select Materials'
			children={<MaterialMasterDrawerList />}
		/>
	);
}
