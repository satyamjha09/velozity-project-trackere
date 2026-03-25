import React, { useMemo, useRef, useEffect } from 'react';
import { useStore } from '../store';
import { Task, PRIORITIES, getPriorityStyle, USERS } from '../types';
import { startOfMonth, endOfMonth, eachDayOfInterval, format, isSameDay, isToday, differenceInDays, addDays, startOfDay } from 'date-fns';

const DAY_WIDTH = 100;
const ROW_HEIGHT = 48;

export const TimelineView: React.FC = () => {
  const { tasks, filters } = useStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const statusMatch = filters.status.length === 0 || filters.status.includes(task.status);
      const priorityMatch = filters.priority.length === 0 || filters.priority.includes(task.priority);
      const assigneeMatch = filters.assignee.length === 0 || filters.assignee.includes(task.assigneeId);
      const dateFromMatch = !filters.dateFrom || new Date(task.dueDate) >= new Date(filters.dateFrom);
      const dateToMatch = !filters.dateTo || new Date(task.dueDate) <= new Date(filters.dateTo);
      return statusMatch && priorityMatch && assigneeMatch && dateFromMatch && dateToMatch;
    });
  }, [tasks, filters]);

  const monthStart = startOfMonth(new Date());
  const monthEnd = endOfMonth(new Date());
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  useEffect(() => {
    // Scroll to today on mount
    if (scrollRef.current) {
      const today = new Date();
      const daysSinceStart = differenceInDays(today, monthStart);
      scrollRef.current.scrollLeft = (daysSinceStart * DAY_WIDTH) - (scrollRef.current.clientWidth / 2) + (DAY_WIDTH / 2);
    }
  }, []);

  const getTaskPosition = (task: Task) => {
    const start = task.startDate ? new Date(task.startDate) : new Date(task.dueDate);
    const end = new Date(task.dueDate);
    
    // Clamp to month
    const effectiveStart = start < monthStart ? monthStart : start;
    const effectiveEnd = end > monthEnd ? monthEnd : end;
    
    if (effectiveEnd < monthStart || effectiveStart > monthEnd) return null;

    const left = differenceInDays(startOfDay(effectiveStart), startOfDay(monthStart)) * DAY_WIDTH;
    const duration = Math.max(1, differenceInDays(startOfDay(effectiveEnd), startOfDay(effectiveStart)) + 1);
    const width = duration * DAY_WIDTH;

    return { left, width };
  };

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">
      {/* Header with Days */}
      <div className="flex border-b border-gray-200 bg-gray-50 overflow-hidden sticky top-0 z-20">
        <div className="w-48 shrink-0 border-r border-gray-200 p-4 font-bold text-xs text-gray-500 uppercase tracking-wider">
          Task Name
        </div>
        <div className="flex-1 overflow-x-auto no-scrollbar" ref={scrollRef}>
          <div className="flex" style={{ width: days.length * DAY_WIDTH }}>
            {days.map((day) => (
              <div 
                key={day.toISOString()} 
                className={`w-[100px] shrink-0 border-r border-gray-100 py-3 text-center text-xs font-medium ${isToday(day) ? 'bg-blue-50 text-blue-600' : 'text-gray-500'}`}
              >
                <div className="font-bold">{format(day, 'EEE')}</div>
                <div>{format(day, 'd')}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Timeline Content */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden">
        <div className="flex min-h-full">
          {/* Task Names Sidebar */}
          <div className="w-48 shrink-0 border-r border-gray-200 bg-white sticky left-0 z-10">
            {filteredTasks.map((task) => (
              <div key={task.id} className="h-12 border-b border-gray-100 px-4 py-2 flex items-center text-xs font-medium text-gray-700 truncate" title={task.title}>
                {task.title}
              </div>
            ))}
          </div>

          {/* Grid and Bars */}
          <div className="flex-1 overflow-x-auto" onScroll={(e) => {
            if (scrollRef.current) scrollRef.current.scrollLeft = e.currentTarget.scrollLeft;
          }}>
            <div className="relative" style={{ width: days.length * DAY_WIDTH, height: filteredTasks.length * ROW_HEIGHT }}>
              {/* Vertical Grid Lines */}
              <div className="absolute inset-0 flex pointer-events-none">
                {days.map((day) => (
                  <div 
                    key={day.toISOString()} 
                    className={`w-[100px] shrink-0 border-r border-gray-50 h-full ${isToday(day) ? 'bg-blue-50/30 border-blue-100' : ''}`}
                  >
                    {isToday(day) && (
                      <div className="absolute top-0 bottom-0 left-0 w-0.5 bg-blue-500 z-10" />
                    )}
                  </div>
                ))}
              </div>

              {/* Task Bars */}
              {filteredTasks.map((task, index) => {
                const pos = getTaskPosition(task);
                if (!pos) return null;

                const style = getPriorityStyle(task.priority);
                const assignee = USERS.find(u => u.id === task.assigneeId);

                return (
                  <div 
                    key={task.id}
                    className="absolute h-8 rounded-md shadow-sm border flex items-center px-2 transition-all hover:z-20 hover:shadow-md cursor-pointer overflow-hidden"
                    style={{ 
                      left: pos.left + 4, 
                      width: pos.width - 8, 
                      top: (index * ROW_HEIGHT) + 8,
                      backgroundColor: style.hex + '22', // 22 is ~13% opacity for light background
                      borderColor: style.hex + '44', // 44 is ~26% opacity for border
                      color: style.hex
                    }}
                  >
                    <div 
                      className="w-4 h-4 rounded-full flex items-center justify-center text-[7px] text-white font-bold shrink-0 mr-2" 
                      style={{ backgroundColor: assignee?.color }}
                    >
                      {assignee?.initials}
                    </div>
                    <span className="text-[10px] font-bold truncate">{task.title}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
