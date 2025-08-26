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
interface IncidentState {
	incidentPeople: { people: Person[] };
	setIncidentPeople: (incidentPeople: { people: Person[] }) => void;
}

export const useIncidentStore = create<IncidentState>(set => ({
	incidentPeople: { people: [] },
	setIncidentPeople: incidentPeople => set({ incidentPeople }),
}));
