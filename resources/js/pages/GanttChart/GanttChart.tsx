import 'gantt-task-react/dist/index.css';
import { Gantt, Task, ViewMode } from 'gantt-task-react';
import { useState } from 'react';
import _app from '../_app';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

function GanttChart() {
	const [view, setView] = useState(ViewMode.Day);
	const [isChecked, setIsChecked] = useState(true);
	const [tasks, setTasks] = useState<Task[]>([]);

	// Dialog states
	const [showProjectDialog, setShowProjectDialog] = useState(false);
	const [showTaskDialog, setShowTaskDialog] = useState(false);
	const [showSubtaskDialog, setShowSubtaskDialog] = useState(false);

	const [selectedProject, setSelectedProject] = useState<string | null>(null);
	const [selectedTask, setSelectedTask] = useState<string | null>(null);

	const [newProjectName, setNewProjectName] = useState('');
	const [projectStartDate, setProjectStartDate] = useState('');
	const [projectEndDate, setProjectEndDate] = useState('');

	const [newTaskName, setNewTaskName] = useState('');
	const [taskStartDate, setTaskStartDate] = useState('');
	const [taskEndDate, setTaskEndDate] = useState('');

	const [newSubtaskName, setNewSubtaskName] = useState('');
	const [subtaskStartDate, setSubtaskStartDate] = useState('');
	const [subtaskEndDate, setSubtaskEndDate] = useState('');

	let columnWidth = view === ViewMode.Month ? 300 : view === ViewMode.Week ? 250 : 65;

	const handleTaskChange = (task: Task) => {
		let newTasks = tasks.map(t => (t.id === task.id ? task : t));
		if (task.project) {
			const [start, end] = getStartEndDateForProject(newTasks, task.project);
			const project = newTasks.find(t => t.id === task.project);
			if (project && (project.start.getTime() !== start.getTime() || project.end.getTime() !== end.getTime())) {
				const changedProject = { ...project, start, end };
				newTasks = newTasks.map(t => (t.id === task.project ? changedProject : t));
			}
		}
		setTasks(newTasks);
	};

	const handleTaskDelete = (task: Task) => {
		const conf = window.confirm('Are you sure you want to delete ' + task.name + '?');
		if (conf) {
			if (task.type === 'project') {
				setTasks(tasks.filter(t => t.id !== task.id && t.project !== task.id));
			} else {
				setTasks(tasks.filter(t => t.id !== task.id));
			}
		}
		return conf;
	};

	const handleProgressChange = (task: Task) => {
		setTasks(tasks.map(t => (t.id === task.id ? task : t)));
	};

	const handleDblClick = (task: Task) => {
		if (task.type === 'project') {
			setSelectedProject(task.id);
			setShowTaskDialog(true);
		} else {
			alert('Double Click on: ' + task.name);
		}
	};

	const handleSelect = (task: Task, isSelected: boolean) => {
		console.log(task.name + ' has been ' + (isSelected ? 'selected' : 'unselected'));
	};

	const handleExpanderClick = (task: Task) => {
		setTasks(tasks.map(t => (t.id === task.id ? task : t)));
	};

	const addNewProject = () => {
		const id = `project-${Date.now()}`;
		const newProject: Task = {
			start: new Date(projectStartDate),
			end: new Date(projectEndDate),
			name: newProjectName,
			id,
			type: 'project',
			progress: 0,
			hideChildren: false,
			displayOrder: tasks.length + 1,
		};
		setTasks([...tasks, newProject]);
		setShowProjectDialog(false);
		setNewProjectName('');
		setProjectStartDate('');
		setProjectEndDate('');
	};

	const addNewTask = () => {
		if (!selectedProject) return;
		const id = `task-${Date.now()}`;
		const projectTasks = tasks.filter(t => t.project === selectedProject);
		const dependencies = projectTasks.length > 0 ? [projectTasks[projectTasks.length - 1].id] : [];

		const newTask: Task = {
			start: new Date(taskStartDate),
			end: new Date(taskEndDate),
			name: newTaskName,
			progress: 0,
			id,
			type: 'task',
			project: selectedProject,
			dependencies: dependencies.length ? dependencies : undefined,
			displayOrder: tasks.length + 1,
		};
		setTasks([...tasks, newTask]);
		setShowTaskDialog(false);
		setNewTaskName('');
		setTaskStartDate('');
		setTaskEndDate('');
	};

	const addNewSubtask = () => {
		if (!selectedTask) return;
		const id = `subtask-${Date.now()}`;
		const parentTask = tasks.find(t => t.id === selectedTask);
		if (!parentTask) return;

		const newSubtask: Task = {
			start: new Date(subtaskStartDate),
			end: new Date(subtaskEndDate),
			name: newSubtaskName,
			progress: 0,
			id,
			type: 'task',
			project: parentTask.project,
			dependencies: [parentTask.id],
			displayOrder: tasks.length + 1,
		};
		setTasks([...tasks, newSubtask]);
		setShowSubtaskDialog(false);
		setNewSubtaskName('');
		setSubtaskStartDate('');
		setSubtaskEndDate('');
	};

	const openAddSubtaskDialog = (taskId: string) => {
		setSelectedTask(taskId);
		setShowSubtaskDialog(true);
	};

	return (
		<div className='relative'>
			<div className='sticky top-[64px] z-30 flex items-center justify-between border-b bg-gray-50 p-4 shadow-sm'>
				<ViewSwitcher onViewModeChange={setView} onViewListChange={setIsChecked} isChecked={isChecked} />
				<Button onClick={() => setShowProjectDialog(true)} className='fixed right-20 text-white'>
					Add Project
				</Button>
			</div>

			<div className='p-4'>
				{tasks.length > 0 ? (
					<Gantt
						tasks={tasks}
						viewMode={view}
						onDateChange={handleTaskChange}
						onDelete={handleTaskDelete}
						onProgressChange={handleProgressChange}
						onDoubleClick={handleDblClick}
						onSelect={handleSelect}
						onExpanderClick={handleExpanderClick}
						listCellWidth={isChecked ? '155px' : ''}
						columnWidth={columnWidth}
					/>
				) : (
					<div className='rounded-md bg-gray-50 p-8 text-center'>
						<p className='text-gray-500'>No projects yet. Click "Add Project" to get started.</p>
					</div>
				)}

				<div className='mt-8'>
					<h3 className='mb-4 text-lg font-medium'>Projects</h3>
					<div className='space-y-4'>
						{tasks
							.filter(task => task.type === 'project')
							.map(project => (
								<div key={project.id} className='rounded-md border p-4'>
									<div className='mb-2 flex items-center justify-between'>
										<h4 className='font-medium'>{project.name}</h4>
										<Button
											size='sm'
											onClick={() => {
												setSelectedProject(project.id);
												setShowTaskDialog(true);
											}}
											className='fixed right-20 text-white'
										>
											Add Task
										</Button>
									</div>
									<div className='border-l-2 border-gray-200 pl-4'>
										{tasks
											.filter(task => task.project === project.id && task.type === 'task')
											.map(task => (
												<div key={task.id} className='flex items-center justify-between py-1'>
													<span>
														• {task.name} ({formatDateRange(task.start, task.end)})
													</span>
													<Button
														size='sm'
														onClick={() => openAddSubtaskDialog(task.id)}
														className='sticky right-20 mt-4 text-white'
													>
														+ Subtask
													</Button>
												</div>
											))}
									</div>
								</div>
							))}
					</div>
				</div>
			</div>

			{/* Dialogs */}
			<Dialog open={showProjectDialog} onOpenChange={setShowProjectDialog}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Add New Project</DialogTitle>
					</DialogHeader>
					<div className='space-y-4 py-4'>
						<Label>Project Name</Label>
						<Input value={newProjectName} onChange={e => setNewProjectName(e.target.value)} />
						<Label>Start Date</Label>
						<Input type='date' value={projectStartDate} onChange={e => setProjectStartDate(e.target.value)} />
						<Label>End Date</Label>
						<Input type='date' value={projectEndDate} onChange={e => setProjectEndDate(e.target.value)} />
					</div>
					<DialogFooter>
						<Button variant='outline' onClick={() => setShowProjectDialog(false)}>
							Cancel
						</Button>
						<Button onClick={addNewProject}>Add Project</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			<Dialog open={showTaskDialog} onOpenChange={setShowTaskDialog}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Add Task</DialogTitle>
					</DialogHeader>
					<div className='space-y-4 py-4'>
						<Label>Task Name</Label>
						<Input value={newTaskName} onChange={e => setNewTaskName(e.target.value)} />
						<Label>Start Date</Label>
						<Input type='date' value={taskStartDate} onChange={e => setTaskStartDate(e.target.value)} />
						<Label>End Date</Label>
						<Input type='date' value={taskEndDate} onChange={e => setTaskEndDate(e.target.value)} />
					</div>
					<DialogFooter>
						<Button variant='outline' onClick={() => setShowTaskDialog(false)}>
							Cancel
						</Button>
						<Button onClick={addNewTask}>Add Task</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			<Dialog open={showSubtaskDialog} onOpenChange={setShowSubtaskDialog}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Add Subtask</DialogTitle>
					</DialogHeader>
					<div className='space-y-4 py-4'>
						<Label>Subtask Name</Label>
						<Input value={newSubtaskName} onChange={e => setNewSubtaskName(e.target.value)} />
						<Label>Start Date</Label>
						<Input type='date' value={subtaskStartDate} onChange={e => setSubtaskStartDate(e.target.value)} />
						<Label>End Date</Label>
						<Input type='date' value={subtaskEndDate} onChange={e => setSubtaskEndDate(e.target.value)} />
					</div>
					<DialogFooter>
						<Button variant='outline' onClick={() => setShowSubtaskDialog(false)}>
							Cancel
						</Button>
						<Button onClick={addNewSubtask}>Add Subtask</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}

export default GanttChart;

// Helpers
function getStartEndDateForProject(tasks: Task[], projectId: string): [Date, Date] {
	const projectTasks = tasks.filter(t => t.project === projectId);
	if (!projectTasks.length) return [new Date(), new Date()];
	let start = projectTasks[0].start;
	let end = projectTasks[0].end;
	for (const task of projectTasks) {
		if (task.start < start) start = task.start;
		if (task.end > end) end = task.end;
	}
	return [start, end];
}

function formatDateRange(start: Date, end: Date): string {
	return `${start.toLocaleDateString()} - ${end.toLocaleDateString()}`;
}

export const ViewSwitcher = ({
	onViewModeChange,
	onViewListChange,
	isChecked,
}: {
	onViewModeChange: (mode: ViewMode) => void;
	onViewListChange: (checked: boolean) => void;
	isChecked: boolean;
}) => (
	<div className='flex items-center gap-4'>
		{Object.values(ViewMode).map(mode => (
			<Button key={mode} variant='outline' onClick={() => onViewModeChange(mode)}>
				{mode}
			</Button>
		))}
		<Label className='flex items-center gap-2 text-sm'>
			<input
				type='checkbox'
				checked={isChecked}
				onChange={() => onViewListChange(!isChecked)}
				className='form-checkbox'
			/>
			Show Task List
		</Label>
	</div>
);

GanttChart.layout = (page: any) => <_app>{page}</_app>;
