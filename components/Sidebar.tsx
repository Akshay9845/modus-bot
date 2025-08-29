'use client';

import { useMemo } from 'react';
import type { Msg } from '@/types';

export type Session = {
  id: string;
  title: string;
  createdAt: number;
  messages: Msg[];
};

export default function Sidebar({
  sessions,
  currentId,
  onSelect,
  onNewChat,
}: {
  sessions: Session[];
  currentId?: string;
  onSelect: (id: string) => void;
  onNewChat: () => void;
}) {
  const sorted = useMemo(
    () => [...sessions].sort((a, b) => b.createdAt - a.createdAt),
    [sessions]
  );

  return (
    <aside className="w-64 h-full flex flex-col transition-all duration-300">
      {/* New chat button */}
      <div className="p-3">
        <button
          onClick={onNewChat}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl glass-card text-white/90 hover:text-white hover:bg-white/15 hover:shadow-xl hover:shadow-white/10 transition-all duration-300"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2L2 7l10 5 10-5-10-5z"/>
            <path d="M2 17l10 5 10-5"/>
            <path d="M2 12l10 5 10-5"/>
          </svg>
          <span className="text-sm font-medium">New chat</span>
        </button>
      </div>

      {/* History list */}
      <div className="px-3 pb-3 overflow-y-auto flex-1 space-y-2">
        {sorted.length === 0 ? (
          <div className="text-xs text-white/50 px-3 py-2 text-center">No conversations yet</div>
        ) : (
          sorted.map((s) => (
            <button
              key={s.id}
              onClick={() => onSelect(s.id)}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-sm truncate transition-all duration-300 ${
                currentId === s.id 
                                       ? 'glass-card bg-white/15 text-white shadow-xl shadow-white/10'
                     : 'text-white/70 hover:text-white hover:bg-white/10 hover:shadow-xl hover:shadow-white/10 glass-card'
              }`}
              title={s.title}
            >
              {s.title}
            </button>
          ))
        )}
      </div>

      {/* Account panel at bottom */}
      <div className="p-3 border-t border-white/20">
        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/15 hover:shadow-xl hover:shadow-white/10 transition-all duration-300 glass-card">
          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-400 to-purple-500 text-white flex items-center justify-center text-xs font-medium shadow-lg shadow-blue-500/30">
            AN
          </div>
          <div className="min-w-0 flex-1 text-left">
            <div className="text-sm font-medium text-white truncate">Akshay naidu</div>
          </div>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-white/60 hover:text-white/80 transition-colors">
            <circle cx="12" cy="12" r="1"/>
            <circle cx="19" cy="12" r="1"/>
            <circle cx="5" cy="12" r="1"/>
          </svg>
        </button>
      </div>
    </aside>
  );
}


