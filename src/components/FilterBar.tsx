import React, { useEffect, useState, useRef } from 'react';
import { useStore } from '../store';
import { STATUSES, PRIORITIES, USERS, Status, Priority } from '../types';
import { X, Filter, ChevronDown } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const FilterBar: React.FC = () => {
  const { filters, setFilters, clearFilters } = useStore();
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Sync with URL on mount and on popstate
  const syncFromUrl = () => {
    const params = new URLSearchParams(window.location.search);
    const urlFilters: any = {
      status: params.get('status')?.split(',').filter(Boolean) || [],
      priority: params.get('priority')?.split(',').filter(Boolean) || [],
      assignee: params.get('assignee')?.split(',').filter(Boolean) || [],
      dateFrom: params.get('dateFrom') || null,
      dateTo: params.get('dateTo') || null,
    };
    
    setFilters(urlFilters);
  };

  useEffect(() => {
    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.status.length) params.set('status', filters.status.join(','));
    if (filters.priority.length) params.set('priority', filters.priority.join(','));
    if (filters.assignee.length) params.set('assignee', filters.assignee.join(','));
    if (filters.dateFrom) params.set('dateFrom', filters.dateFrom);
    if (filters.dateTo) params.set('dateTo', filters.dateTo);

    const newUrl = `${window.location.pathname}${params.toString() ? '?' + params.toString() : ''}`;
    window.history.replaceState({}, '', newUrl);
  }, [filters]);

  const hasActiveFilters = filters.status.length > 0 || 
                          filters.priority.length > 0 || 
                          filters.assignee.length > 0 || 
                          filters.dateFrom !== null || 
                          filters.dateTo !== null;

  const toggleFilter = (type: keyof typeof filters, value: string) => {
    const current = filters[type] as string[];
    if (current.includes(value)) {
      setFilters({ [type]: current.filter(v => v !== value) });
    } else {
      setFilters({ [type]: [...current, value] });
    }
  };

  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-30" ref={dropdownRef}>
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2 bg-gray-100 px-3 py-1.5 rounded-md text-sm font-medium text-gray-700">
            <Filter size={14} />
            <span>Filters</span>
          </div>
          
          {/* Status Filter */}
          <div className="relative">
            <button 
              onClick={() => setActiveDropdown(activeDropdown === 'status' ? null : 'status')}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm border transition-colors",
                activeDropdown === 'status' ? "border-blue-500 bg-blue-50 text-blue-600" : "border-gray-200 hover:bg-gray-50"
              )}
            >
              Status {filters.status.length > 0 && `(${filters.status.length})`}
              <ChevronDown size={14} className={cn("transition-transform", activeDropdown === 'status' && "rotate-180")} />
            </button>
            {activeDropdown === 'status' && (
              <div className="absolute top-full left-0 mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50 p-2">
                {STATUSES.map(status => (
                  <label key={status} className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded cursor-pointer text-sm">
                    <input 
                      type="checkbox" 
                      checked={filters.status.includes(status)}
                      onChange={() => toggleFilter('status', status)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    {status}
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Priority Filter */}
          <div className="relative">
            <button 
              onClick={() => setActiveDropdown(activeDropdown === 'priority' ? null : 'priority')}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm border transition-colors",
                activeDropdown === 'priority' ? "border-blue-500 bg-blue-50 text-blue-600" : "border-gray-200 hover:bg-gray-50"
              )}
            >
              Priority {filters.priority.length > 0 && `(${filters.priority.length})`}
              <ChevronDown size={14} className={cn("transition-transform", activeDropdown === 'priority' && "rotate-180")} />
            </button>
            {activeDropdown === 'priority' && (
              <div className="absolute top-full left-0 mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50 p-2">
                {PRIORITIES.map(priority => (
                  <label key={priority} className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded cursor-pointer text-sm">
                    <input 
                      type="checkbox" 
                      checked={filters.priority.includes(priority)}
                      onChange={() => toggleFilter('priority', priority)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    {priority}
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Assignee Filter */}
          <div className="relative">
            <button 
              onClick={() => setActiveDropdown(activeDropdown === 'assignee' ? null : 'assignee')}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm border transition-colors",
                activeDropdown === 'assignee' ? "border-blue-500 bg-blue-50 text-blue-600" : "border-gray-200 hover:bg-gray-50"
              )}
            >
              Assignee {filters.assignee.length > 0 && `(${filters.assignee.length})`}
              <ChevronDown size={14} className={cn("transition-transform", activeDropdown === 'assignee' && "rotate-180")} />
            </button>
            {activeDropdown === 'assignee' && (
              <div className="absolute top-full left-0 mt-1 w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-50 p-2 max-h-64 overflow-y-auto">
                {USERS.map(user => (
                  <label key={user.id} className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded cursor-pointer text-sm">
                    <input 
                      type="checkbox" 
                      checked={filters.assignee.includes(user.id)}
                      onChange={() => toggleFilter('assignee', user.id)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] text-white font-bold" style={{ backgroundColor: user.color }}>
                      {user.initials}
                    </div>
                    {user.name}
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Date Range */}
          <div className="flex items-center gap-2 ml-2">
            <input 
              type="date" 
              value={filters.dateFrom || ''}
              onChange={(e) => setFilters({ dateFrom: e.target.value || null })}
              className="text-sm border border-gray-200 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <span className="text-gray-400 text-sm">to</span>
            <input 
              type="date" 
              value={filters.dateTo || ''}
              onChange={(e) => setFilters({ dateTo: e.target.value || null })}
              className="text-sm border border-gray-200 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>

        {hasActiveFilters && (
          <button 
            onClick={clearFilters}
            className="flex items-center gap-1.5 text-sm text-red-600 hover:text-red-700 font-medium whitespace-nowrap"
          >
            <X size={14} />
            Clear all
          </button>
        )}
      </div>
    </div>
  );
};
