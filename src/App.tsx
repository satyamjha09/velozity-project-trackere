import React, { useEffect, useState } from 'react';
import { useStore } from './store';
import { FilterBar } from './components/FilterBar';
import { KanbanView } from './components/KanbanView';
import { ListView } from './components/ListView';
import { TimelineView } from './components/TimelineView';
import { LayoutGrid, List, Calendar as CalendarIcon, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const { view, setView, collaborationUsers, updateCollaboration } = useStore();

  // Simulate collaboration
  useEffect(() => {
    const interval = setInterval(() => {
      updateCollaboration();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const renderView = () => {
    switch (view) {
      case 'Kanban': return <KanbanView />;
      case 'List': return <ListView />;
      case 'Timeline': return <TimelineView />;
      default: return <KanbanView />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900">
      {/* Top Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-200">
            <LayoutGrid size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Velozity Project Tracker</h1>
            <p className="text-xs text-gray-500 font-medium">Technical Hiring Assessment</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          {/* Collaboration Bar */}
          <div className="flex items-center gap-3 bg-gray-50 px-4 py-2 rounded-full border border-gray-100">
            <div className="flex -space-x-2">
              {collaborationUsers.map((user) => (
                <div 
                  key={user.id}
                  className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-xs text-white font-bold shadow-sm"
                  style={{ backgroundColor: user.color }}
                  title={user.name}
                >
                  {user.initials}
                </div>
              ))}
            </div>
            <span className="text-xs font-semibold text-gray-600">
              {collaborationUsers.length} people viewing
            </span>
          </div>

          {/* View Switcher */}
          <div className="flex bg-gray-100 p-1 rounded-lg border border-gray-200">
            <button 
              onClick={() => setView('Kanban')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-bold transition-all ${view === 'Kanban' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <LayoutGrid size={16} />
              Kanban
            </button>
            <button 
              onClick={() => setView('List')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-bold transition-all ${view === 'List' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <List size={16} />
              List
            </button>
            <button 
              onClick={() => setView('Timeline')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-bold transition-all ${view === 'Timeline' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <CalendarIcon size={16} />
              Timeline
            </button>
          </div>
        </div>
      </header>

      {/* Filter Bar */}
      <FilterBar />

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer / Status Bar */}
      <footer className="bg-white border-t border-gray-200 px-6 py-2 flex items-center justify-between text-[10px] uppercase tracking-widest font-bold text-gray-400">
        <div className="flex items-center gap-4">
          <span>Status: System Operational</span>
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
        </div>
        <div>
          © 2026 Velozity Global Solutions
        </div>
      </footer>
    </div>
  );
}
