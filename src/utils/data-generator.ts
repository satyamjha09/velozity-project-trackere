import { Task, USERS, PRIORITIES, STATUSES } from '../types';
import { addDays, subDays, formatISO } from 'date-fns';

export const generateTasks = (count: number): Task[] => {
  const tasks: Task[] = [];
  const today = new Date();

  for (let i = 0; i < count; i++) {
    const randomUser = USERS[Math.floor(Math.random() * USERS.length)];
    const randomPriority = PRIORITIES[Math.floor(Math.random() * PRIORITIES.length)];
    const randomStatus = STATUSES[Math.floor(Math.random() * STATUSES.length)];
    
    // Random days offset from today (-30 to +30)
    const daysOffset = Math.floor(Math.random() * 61) - 30;
    const dueDate = addDays(today, daysOffset);
    
    // Optional start date (70% chance)
    const hasStartDate = Math.random() > 0.3;
    const startDate = hasStartDate ? subDays(dueDate, Math.floor(Math.random() * 10) + 1) : undefined;

    tasks.push({
      id: `task-${i + 1}`,
      title: `Task ${i + 1}: ${getRandomTitle()}`,
      description: `Detailed description for task ${i + 1}. This is a randomly generated task for testing purposes.`,
      status: randomStatus,
      priority: randomPriority,
      assigneeId: randomUser.id,
      startDate: startDate ? formatISO(startDate) : undefined,
      dueDate: formatISO(dueDate),
    });
  }

  return tasks;
};

const getRandomTitle = () => {
  const verbs = ['Implement', 'Fix', 'Design', 'Review', 'Test', 'Deploy', 'Update', 'Refactor'];
  const nouns = ['Authentication', 'Dashboard', 'API', 'Database', 'UI Components', 'Performance', 'Security', 'Documentation'];
  const suffixes = ['Module', 'System', 'Feature', 'Bug', 'Enhancement', 'Integration', 'Flow', 'Service'];
  
  const v = verbs[Math.floor(Math.random() * verbs.length)];
  const n = nouns[Math.floor(Math.random() * nouns.length)];
  const s = suffixes[Math.floor(Math.random() * suffixes.length)];
  
  return `${v} ${n} ${s}`;
};
