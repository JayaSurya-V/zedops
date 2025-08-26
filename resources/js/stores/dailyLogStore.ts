import { create } from 'zustand';

interface Person {
	id: number;
	name: string;
	email?: string;
}

interface Operator {
	id: number;
	name: string;
	email?: string;
}

interface DailyLogState {
	dailyLogData: {};
	setDailyLogData: (dailyLogData: {}) => void;
	enableSaveAll: boolean;
	setEnableSaveAll: (enableSaveAll: boolean) => void;
	peopleOnsite: { [key: number]: Person[] };
	setPeopleOnsite: (peopleOnsite: { [key: number]: Person[] }) => void;
	operators: { [key: number]: Operator[] };
	setOperators: (operators: { [key: number]: Operator[] }) => void;
	inspectionPeople: { people: Person[] };
	setInspectionPeople: (inspectionPeople: { people: Person[] }) => void;
	workLogPeople: { people: Person[] };
	setWorkLogPeople: (workLogPeople: { people: Person[] }) => void;
	issuesPeople: { people: Person[] };
	setIssuesPeople: (issuesPeople: { people: Person[] }) => void;
}

export const useDailyLogStore = create<DailyLogState>(set => ({
	dailyLogData: {},
	setDailyLogData: dailyLogData => set({ dailyLogData }),
	enableSaveAll: false,
	setEnableSaveAll: enableSaveAll => set({ enableSaveAll }),
	peopleOnsite: {},
	setPeopleOnsite: peopleOnsite => set({ peopleOnsite: { ...peopleOnsite } }),
	operators: [],
	setOperators: operators => set({ operators }),
	inspectionPeople: { people: [] },
	setInspectionPeople: inspectionPeople => set({ inspectionPeople }),
	workLogPeople: { people: [] },
	setWorkLogPeople: workLogPeople => set({ workLogPeople }),
	issuesPeople: { people: [] },
	setIssuesPeople: issuesPeople => set({ issuesPeople }),
}));
