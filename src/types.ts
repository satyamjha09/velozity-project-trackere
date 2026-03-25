import { format, isToday, isBefore, subDays, addDays, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';

export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';
export type Status = 'To Do' | 'In Progress' | 'In Review' | 'Done';

export interface User {
  id: string;
  name: string;
  initials: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  assigneeId: string;
  startDate?: string; // ISO string
  dueDate: string; // ISO string
}

export interface CollaborationUser {
  id: string;
  name: string;
  initials: string;
  color: string;
  currentTaskId: string | null;
}

export const USERS: User[] = [
  { id: '1', name: 'Alice Johnson', initials: 'AJ', color: '#3b82f6' },
  { id: '2', name: 'Bob Smith', initials: 'BS', color: '#ef4444' },
  { id: '3', name: 'Charlie Davis', initials: 'CD', color: '#10b981' },
  { id: '4', name: 'Diana Prince', initials: 'DP', color: '#f59e0b' },
  { id: '5', name: 'Ethan Hunt', initials: 'EH', color: '#8b5cf6' },
  { id: '6', name: 'Fiona Gallagher', initials: 'FG', color: '#ec4899' },
];

export const PRIORITIES: Priority[] = ['Low', 'Medium', 'High', 'Critical'];
export const STATUSES: Status[] = ['To Do', 'In Progress', 'In Review', 'Done'];

export interface PriorityStyle {
  bg: string;
  text: string;
  border: string;
  hex: string;
}

export const getPriorityStyle = (priority: Priority): PriorityStyle => {
  switch (priority) {
    case 'Low': return { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-200', hex: '#3b82f6' };
    case 'Medium': return { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-200', hex: '#10b981' };
    case 'High': return { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200', hex: '#f59e0b' };
    case 'Critical': return { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200', hex: '#ef4444' };
    default: return { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-200', hex: '#6b7280' };
  }
};

export const getPriorityColor = (priority: Priority) => {
  const style = getPriorityStyle(priority);
  return `${style.bg} ${style.text} ${style.border}`;
};

export const getDueDateLabel = (dueDate: string) => {
  const date = new Date(dueDate);
  if (isToday(date)) return 'Due Today';
  
  const today = new Date();
  if (isBefore(date, subDays(today, 7))) {
    const diff = Math.floor((today.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    return `${diff} days overdue`;
  }
  
  if (isBefore(date, today)) {
    return format(date, 'MMM d'); // Overdue but less than 7 days
  }
  
  return format(date, 'MMM d');
};

export const isOverdue = (dueDate: string) => {
  const date = new Date(dueDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return isBefore(date, today) && !isToday(date);
};
