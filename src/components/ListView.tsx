import React, { useState, useRef, useMemo, useEffect } from 'react';
import { useStore } from '../store';
import { Task, USERS, STATUSES, PRIORITIES, Priority, Status, getPriorityColor, getDueDateLabel, isOverdue } from '../types';
import { ChevronUp, ChevronDown, Calendar, User } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type SortKey = 'title' | 'priority' | 'dueDate';
type SortDir = 'asc' | 'desc';

const ROW_HEIGHT = 56;
const BUFFER = 5;

export const ListView: React.FC = () => {
  const { tasks, filters, updateTaskStatus } = useStore();
  const [sort, setSort] = useState<{ key: SortKey; dir: SortDir }>({ key: 'dueDate', dir: 'asc' });
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);
  const [openStatusId, setOpenStatusId] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenStatusId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const statusMatch = filters.status.length === 0 || filters.status.includes(task.status);
      const priorityMatch = filters.priority.length === 0 || filters.priority.includes(task.priority);
      const assigneeMatch = filters.assignee.length === 0 || filters.assignee.includes(task.assigneeId);
      const dateFromMatch = !filters.dateFrom || new Date(task.dueDate) >= new Date(filters.dateFrom);
      const dateToMatch = !filters.dateTo || new Date(task.dueDate) <= new Date(filters.dateTo);
      return statusMatch && priorityMatch && assigneeMatch && dateFromMatch && dateToMatch;
    }).sort((a, b) => {
      let valA: any = a[sort.key];
      let valB: any = b[sort.key];

      if (sort.key === 'priority') {
        valA = PRIORITIES.indexOf(a.priority);
        valB = PRIORITIES.indexOf(b.priority);
      } else if (sort.key === 'dueDate') {
        valA = new Date(a.dueDate).getTime();
        valB = new Date(b.dueDate).getTime();
      }

      if (valA < valB) return sort.dir === 'asc' ? -1 : 1;
      if (valA > valB) return sort.dir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [tasks, filters, sort]);

  useEffect(() => {
    const updateHeight = () => {
      if (containerRef.current) {
        setContainerHeight(containerRef.current.clientHeight);
      }
    };
    updateHeight();
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, []);

  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  };

  const totalHeight = filteredTasks.length * ROW_HEIGHT;
  const startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - BUFFER);
  const endIndex = Math.min(filteredTasks.length - 1, Math.floor((scrollTop + containerHeight) / ROW_HEIGHT) + BUFFER);
  
  const visibleTasks = filteredTasks.slice(startIndex, endIndex + 1);
  const offsetY = startIndex * ROW_HEIGHT;

  const toggleSort = (key: SortKey) => {
    if (sort.key === key) {
      setSort({ key, dir: sort.dir === 'asc' ? 'desc' : 'asc' });
    } else {
      setSort({ key, dir: 'asc' });
    }
  };

  const SortIcon = ({ column }: { column: SortKey }) => {
    if (sort.key !== column) return null;
    return sort.dir === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />;
  };

  if (filteredTasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-gray-500">
        <p className="text-lg font-medium">No tasks found matching your filters.</p>
        <button 
          onClick={() => useStore.getState().clearFilters()}
          className="mt-4 text-blue-600 hover:underline font-medium"
        >
          Clear all filters
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Table Header */}
      <div className="flex border-b border-gray-200 bg-gray-50 sticky top-0 z-20">
        <div 
          className="flex-1 px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer flex items-center gap-1 hover:bg-gray-100 transition-colors"
          onClick={() => toggleSort('title')}
        >
          Title <SortIcon column="title" />
        </div>
        <div 
          className="w-32 px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer flex items-center gap-1 hover:bg-gray-100 transition-colors"
          onClick={() => toggleSort('priority')}
        >
          Priority <SortIcon column="priority" />
        </div>
        <div className="w-40 px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">
          Status
        </div>
        <div className="w-40 px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">
          Assignee
        </div>
        <div 
          className="w-40 px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer flex items-center gap-1 hover:bg-gray-100 transition-colors"
          onClick={() => toggleSort('dueDate')}
        >
          Due Date <SortIcon column="dueDate" />
        </div>
      </div>

      {/* Virtual List Container */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-y-auto relative"
        onScroll={onScroll}
        style={{ height: 'calc(100vh - 200px)' }}
      >
        <div style={{ height: totalHeight, position: 'relative' }}>
          <div style={{ transform: `translateY(${offsetY}px)`, position: 'absolute', top: 0, left: 0, right: 0 }}>
            {visibleTasks.map((task) => {
              const assignee = USERS.find(u => u.id === task.assigneeId);
              const overdue = isOverdue(task.dueDate);

              return (
                <div 
                  key={task.id} 
                  className="flex items-center border-b border-gray-100 hover:bg-gray-50 transition-colors h-[56px]"
                >
                  <div className="flex-1 px-6 py-3 text-sm font-medium text-gray-900 truncate" title={task.title}>
                    {task.title}
                  </div>
                  <div className="w-32 px-6 py-3">
                    <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded border ${getPriorityColor(task.priority)}`}>
                      {task.priority}
                    </span>
                  </div>
                  <div className="w-40 px-6 py-3 relative" ref={openStatusId === task.id ? dropdownRef : null}>
                    <div 
                      onClick={() => setOpenStatusId(openStatusId === task.id ? null : task.id)}
                      className={cn(
                        "flex items-center justify-between text-xs border rounded px-2 py-1 bg-white cursor-pointer transition-colors",
                        openStatusId === task.id ? "border-blue-500 ring-1 ring-blue-500" : "border-gray-200 hover:border-blue-400"
                      )}
                    >
                      {task.status}
                      <ChevronDown size={12} className={cn("text-gray-400 transition-transform", openStatusId === task.id && "rotate-180")} />
                    </div>
                    {openStatusId === task.id && (
                      <div className="absolute top-full left-6 right-6 mt-1 bg-white border border-gray-200 rounded shadow-lg z-50 py-1">
                        {STATUSES.map(s => (
                          <div 
                            key={s} 
                            onClick={() => {
                              updateTaskStatus(task.id, s);
                              setOpenStatusId(null);
                            }}
                            className={cn(
                              "px-3 py-1.5 text-xs hover:bg-blue-50 cursor-pointer transition-colors",
                              task.status === s ? "text-blue-600 font-bold bg-blue-50/50" : "text-gray-600"
                            )}
                          >
                            {s}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="w-40 px-6 py-3 flex items-center gap-2">
                    <div 
                      className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] text-white font-bold shrink-0" 
                      style={{ backgroundColor: assignee?.color }}
                    >
                      {assignee?.initials}
                    </div>
                    <span className="text-xs text-gray-600 truncate">{assignee?.name}</span>
                  </div>
                  <div className={`w-40 px-6 py-3 text-xs font-medium ${overdue ? 'text-red-600' : 'text-gray-500'}`}>
                    {getDueDateLabel(task.dueDate)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
