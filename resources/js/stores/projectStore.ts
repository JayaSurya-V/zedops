import { create } from 'zustand';

interface ProjectState {
	projectName: string;
	setProjectName: (projectName: string) => void;
	projectsAssignToSurvey: number[];
	setProjectsAssignToSurvey: (projectsAssignToSurvey: number[]) => void;
	selectedProject: { id: number | null; project_name: string; project_id: string };
	setSelectedProject: (selectedProject: { id: number | null; project_name: string; project_id: string }) => void;
	initializeSelectedProject: (userId: number) => void;
}

export const useProjectStore = create<ProjectState>(set => ({
	projectName: 'Select Project',
	setProjectName: projectName => set({ projectName }),
	projectsAssignToSurvey: [],
	setProjectsAssignToSurvey: projectsAssignToSurvey => set({ projectsAssignToSurvey }),
	selectedProject: { id: null, project_name: '', project_id: '' },
	setSelectedProject: selectedProject => set({ selectedProject }),
	initializeSelectedProject: userId => {
		const storedProject = localStorage.getItem(`selected_project_${userId}`);
		if (storedProject) {
			try {
				set({ selectedProject: JSON.parse(storedProject) });
			} catch (e) {
				console.error('Invalid stored project data:', e);
			}
		}
	},
}));
