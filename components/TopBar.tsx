'use client';
import { useEffect, useState } from 'react';

export default function TopBar({ onToggleSidebar }: { onToggleSidebar?: () => void }) {
  const [dark, setDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('theme:dark');
      if (saved != null) return saved === '1';
      // default to dark
      return true;
    } catch {
      return true;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try { localStorage.setItem('theme:dark', dark ? '1' : '0'); } catch {}
  }, [dark]);

  return (
    <header className="sticky top-0 z-10 backdrop-blur bg-subtle/70 border-b border-gray-200 dark:border-gray-800">
      <div className="mx-auto w-full px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleSidebar}
            className="rounded-md border border-gray-200 dark:border-gray-700 px-2 py-1.5 text-sm hover:bg-bg"
            title="Toggle sidebar"
          >
            ☰
          </button>
          <div className="font-medium">My Resume Chatbot</div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setDark(v => !v)}
            className="rounded-lg border border-gray-200 dark:border-gray-700 px-3 py-1.5 text-sm hover:bg-bg"
            title="Toggle theme"
          >
            {dark ? 'Light' : 'Dark'}
          </button>
        </div>
      </div>
    </header>
  );
}
