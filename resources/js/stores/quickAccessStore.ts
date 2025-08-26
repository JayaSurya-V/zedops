import { create } from 'zustand';

interface QuickAccessState {
	dailyLogStatus: boolean;
	setDailyLogStatus: (projectName: boolean) => void;
}

export const useQuickAccessStore = create<QuickAccessState>(set => ({
	dailyLogStatus: false,
	setDailyLogStatus: dailyLogStatus => set({ dailyLogStatus }),
}));
