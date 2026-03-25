import { create } from 'zustand';
import { Task, Status, Priority, USERS, CollaborationUser } from './types';
import { generateTasks } from './utils/data-generator';

interface Filters {
  status: Status[];
  priority: Priority[];
  assignee: string[];
  dateFrom: string | null;
  dateTo: string | null;
}

interface AppState {
  tasks: Task[];
  filters: Filters;
  view: 'Kanban' | 'List' | 'Timeline';
  collaborationUsers: CollaborationUser[];
  
  // Actions
  setTasks: (tasks: Task[]) => void;
  updateTaskStatus: (taskId: string, status: Status) => void;
  setFilters: (filters: Partial<Filters>) => void;
  clearFilters: () => void;
  setView: (view: 'Kanban' | 'List' | 'Timeline') => void;
  updateCollaboration: () => void;
}

const INITIAL_TASKS = generateTasks(500);

const COLLAB_USERS: CollaborationUser[] = [
  { id: 'c1', name: 'User 1', initials: 'U1', color: '#f87171', currentTaskId: null },
  { id: 'c2', name: 'User 2', initials: 'U2', color: '#60a5fa', currentTaskId: null },
  { id: 'c3', name: 'User 3', initials: 'U3', color: '#34d399', currentTaskId: null },
];

export const useStore = create<AppState>((set) => ({
  tasks: INITIAL_TASKS,
  filters: {
    status: [],
    priority: [],
    assignee: [],
    dateFrom: null,
    dateTo: null,
  },
  view: 'Kanban',
  collaborationUsers: COLLAB_USERS,

  setTasks: (tasks) => set({ tasks }),
  
  updateTaskStatus: (taskId, status) => set((state) => ({
    tasks: state.tasks.map((t) => t.id === taskId ? { ...t, status } : t)
  })),

  setFilters: (newFilters) => set((state) => ({
    filters: { ...state.filters, ...newFilters }
  })),

  clearFilters: () => set({
    filters: {
      status: [],
      priority: [],
      assignee: [],
      dateFrom: null,
      dateTo: null,
    }
  }),

  setView: (view) => set({ view }),

  updateCollaboration: () => set((state) => {
    const newCollabUsers = state.collaborationUsers.map(user => {
      // 20% chance to move to a new task
      if (Math.random() > 0.8 || user.currentTaskId === null) {
        const randomTask = state.tasks[Math.floor(Math.random() * state.tasks.length)];
        return { ...user, currentTaskId: randomTask.id };
      }
      return user;
    });
    return { collaborationUsers: newCollabUsers };
  }),
}));
