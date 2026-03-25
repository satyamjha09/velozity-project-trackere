import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../store';
import { Task, Status, USERS, getPriorityColor, getDueDateLabel, isOverdue } from '../types';
import { Calendar, User, MoreVertical, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface KanbanColumnProps {
  status: Status;
  tasks: Task[];
  onDragStart: (e: React.DragEvent, taskId: string) => void;
  onDragEnd: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent, status: Status) => void;
  onDrop: (e: React.DragEvent, status: Status) => void;
  isOver: boolean;
  draggedTaskId: string | null;
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({ status, tasks, onDragStart, onDragEnd, onDragOver, onDrop, isOver, draggedTaskId }) => {
  const { collaborationUsers } = useStore();

  return (
    <div 
      className={`flex flex-col w-80 min-w-80 bg-gray-50 rounded-xl border border-gray-200 transition-colors ${isOver ? 'bg-blue-50 border-blue-300' : ''}`}
      onDragOver={(e) => onDragOver(e, status)}
      onDrop={(e) => onDrop(e, status)}
    >
      <div className="p-4 flex items-center justify-between border-b border-gray-200">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-gray-700">{status}</h3>
          <span className="bg-gray-200 text-gray-600 text-xs px-2 py-0.5 rounded-full font-medium">
            {tasks.length}
          </span>
        </div>
        <button className="text-gray-400 hover:text-gray-600 transition-colors">
          <Plus size={18} />
        </button>
      </div>

      <div className="flex-1 p-3 space-y-3 overflow-y-auto min-h-[500px]">
        {tasks.length === 0 ? (
          <div className="h-32 border-2 border-dashed border-gray-200 rounded-lg flex flex-center items-center justify-center text-gray-400 text-sm italic">
            No tasks in {status}
          </div>
        ) : (
          tasks.map((task) => {
            const assignee = USERS.find(u => u.id === task.assigneeId);
            const collabUsers = collaborationUsers.filter(u => u.currentTaskId === task.id);
            const overdue = isOverdue(task.dueDate);

            return (
              <div
                key={task.id}
                draggable
                onDragStart={(e) => onDragStart(e, task.id)}
                onDragEnd={onDragEnd}
                className={`bg-white p-4 rounded-lg border shadow-sm transition-all cursor-grab active:cursor-grabbing group relative ${
                  draggedTaskId === task.id ? 'opacity-20 border-dashed border-gray-400 shadow-none' : 'border-gray-200 hover:shadow-md'
                }`}
              >
                <div className={`${draggedTaskId === task.id ? 'invisible' : ''}`}>
                  <div className="flex justify-between items-start mb-2">
                    <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded border ${getPriorityColor(task.priority)}`}>
                      {task.priority}
                    </span>
                    <button className="text-gray-300 hover:text-gray-600 transition-colors opacity-0 group-hover:opacity-100">
                      <MoreVertical size={14} />
                    </button>
                  </div>
                  
                  <h4 className="text-sm font-semibold text-gray-800 mb-3 line-clamp-2">{task.title}</h4>
                  
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] text-white font-bold" 
                        style={{ backgroundColor: assignee?.color }}
                        title={assignee?.name}
                      >
                        {assignee?.initials}
                      </div>
                      <div className={`flex items-center gap-1 text-[10px] font-medium ${overdue ? 'text-red-600' : 'text-gray-500'}`}>
                        <Calendar size={10} />
                        {getDueDateLabel(task.dueDate)}
                      </div>
                    </div>

                    {/* Collaboration Indicators */}
                    <div className="flex -space-x-1.5">
                      <AnimatePresence>
                        {collabUsers.slice(0, 2).map((user) => (
                          <motion.div
                            key={user.id}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            className="w-5 h-5 rounded-full border-2 border-white flex items-center justify-center text-[8px] text-white font-bold ring-1 ring-gray-100"
                            style={{ backgroundColor: user.color }}
                            title={`${user.name} is viewing`}
                          >
                            {user.initials}
                          </motion.div>
                        ))}
                      </AnimatePresence>
                      {collabUsers.length > 2 && (
                        <div className="w-5 h-5 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-[8px] text-gray-600 font-bold ring-1 ring-gray-100">
                          +{collabUsers.length - 2}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export const KanbanView: React.FC = () => {
  const { tasks, filters, updateTaskStatus } = useStore();
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [overStatus, setOverStatus] = useState<Status | null>(null);

  const filteredTasks = tasks.filter(task => {
    const statusMatch = filters.status.length === 0 || filters.status.includes(task.status);
    const priorityMatch = filters.priority.length === 0 || filters.priority.includes(task.priority);
    const assigneeMatch = filters.assignee.length === 0 || filters.assignee.includes(task.assigneeId);
    const dateFromMatch = !filters.dateFrom || new Date(task.dueDate) >= new Date(filters.dateFrom);
    const dateToMatch = !filters.dateTo || new Date(task.dueDate) <= new Date(filters.dateTo);
    return statusMatch && priorityMatch && assigneeMatch && dateFromMatch && dateToMatch;
  });

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.setData('taskId', taskId);
    e.dataTransfer.effectAllowed = 'move';
    
    // Custom drag image logic could go here, but native is fine for now
    // To implement "slight opacity reduction and drop shadow" we can use a ghost element
    const target = e.currentTarget as HTMLElement;
    target.style.opacity = '0.4';
  };

  const handleDragEnd = (e: React.DragEvent) => {
    const target = e.currentTarget as HTMLElement;
    target.style.opacity = '1';
    setDraggedTaskId(null);
    setOverStatus(null);
  };

  const handleDragOver = (e: React.DragEvent, status: Status) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (overStatus !== status) {
      setOverStatus(status);
    }
  };

  const handleDrop = (e: React.DragEvent, status: Status) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) {
      updateTaskStatus(taskId, status);
    }
    setDraggedTaskId(null);
    setOverStatus(null);
  };

  return (
    <div className="flex gap-6 p-6 overflow-x-auto h-full min-h-[calc(100vh-140px)]">
      {(['To Do', 'In Progress', 'In Review', 'Done'] as Status[]).map(status => (
        <KanbanColumn
          key={status}
          status={status}
          tasks={filteredTasks.filter(t => t.status === status)}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          isOver={overStatus === status}
          draggedTaskId={draggedTaskId}
        />
      ))}
    </div>
  );
};
