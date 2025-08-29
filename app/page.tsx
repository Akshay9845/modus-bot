"use client";
import ChatInterface from '@/components/ChatInterface';
import Sidebar, { type Session } from '@/components/Sidebar';
import RAGDashboard from '@/components/RAGDashboard';
import DataStatusDashboard from '@/components/DataStatusDashboard';
import { useEffect, useMemo, useState, useCallback } from 'react';
import type { Msg } from '@/types';

export default function HomePage() {
  // Client-side only state. This file runs in app dir; ensure no SSR-only APIs
  const [mounted, setMounted] = useState(false);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [currentId, setCurrentId] = useState<string | undefined>(undefined);
           const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [showDashboard, setShowDashboard] = useState(false);
  const [showDataStatus, setShowDataStatus] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  // Load from localStorage
  useEffect(() => {
    if (!mounted) return;
    try {
      const raw = localStorage.getItem('sessions');
      const data = raw ? (JSON.parse(raw) as Session[]) : [];
      setSessions(data);
      setCurrentId(data[0]?.id);
    } catch {}
  }, [mounted]);

  // Persist
  useEffect(() => {
    if (!mounted) return;
    try { localStorage.setItem('sessions', JSON.stringify(sessions)); } catch {}
  }, [mounted, sessions]);

  const current = useMemo(() => sessions.find(s => s.id === currentId), [sessions, currentId]);

  const handleNewChat = () => {
    const id = `s_${Date.now()}`;
    const title = 'New chat';
    const next: Session = { id, title, createdAt: Date.now(), messages: [] };
    setSessions(prev => [next, ...prev]);
    setCurrentId(id);
  };

  const handleSelect = (id: string) => setCurrentId(id);

  const handleMessagesChange = useCallback((msgs: Msg[]) => {
    setSessions(prev => prev.map(s => s.id === currentId ? {
      ...s,
      title: msgs.find(m => m.role === 'user')?.content?.slice(0, 40) || s.title,
      messages: msgs,
    } : s));
  }, [currentId]);

  return (
    <div className="min-h-screen text-white relative">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 w-64 glass-card border-r border-white/20 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out z-30`}>
        <Sidebar
          sessions={sessions}
          currentId={currentId}
          onSelect={handleSelect}
          onNewChat={handleNewChat}
        />
      </div>

      {/* Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 backdrop-blur-sm bg-black/40 z-20" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main content */}
      <div className={`min-h-screen transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-0'}`}>
        {/* Header */}
        <header className="flex items-center justify-between p-4 border-b border-white/20 glass-card">
          <div className="flex items-center">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-3 rounded-xl hover:bg-white/15 hover:shadow-xl hover:shadow-white/10 transition-all duration-300 glass-card border border-white/20"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <h1 className="text-xl font-semibold ml-3 bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">Akshay AI</h1>
          </div>
          
                           <div className="flex items-center gap-2">
                   <button
                     onClick={() => setShowDataStatus(true)}
                     className="p-3 rounded-xl hover:bg-white/15 hover:shadow-xl hover:shadow-white/10 transition-all duration-300 glass-card border border-white/20 text-green-300 hover:text-green-200"
                     title="Data Status Dashboard"
                   >
                     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                     </svg>
                   </button>
                   
                   <button
                     onClick={() => setShowDashboard(true)}
                     className="p-3 rounded-xl hover:bg-white/15 hover:shadow-xl hover:shadow-white/10 transition-all duration-300 glass-card border border-white/20 text-blue-300 hover:text-blue-200"
                     title="RAG System Dashboard"
                   >
                     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                     </svg>
                   </button>
                 </div>
        </header>

        {/* Chat container */}
        <div className="flex flex-col h-[calc(100vh-73px)] glass-effect">
          <ChatInterface 
            key={currentId || 'new'}
            initialMessages={current?.messages || []}
            onMessagesChange={handleMessagesChange}
          />
        </div>
      </div>
      
      {/* RAG Dashboard */}
      <RAGDashboard
        isVisible={showDashboard}
        onClose={() => setShowDashboard(false)}
      />
      
      {/* Data Status Dashboard */}
      {showDataStatus && (
        <DataStatusDashboard onClose={() => setShowDataStatus(false)} />
      )}
    </div>
  );
}
