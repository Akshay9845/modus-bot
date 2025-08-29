'use client';

import type { SourceDoc } from '@/types';
import { useState } from 'react';

interface SourcesProps {
  sources: SourceDoc[];
}

export default function Sources({ sources }: SourcesProps) {
  if (!sources || sources.length === 0) {
    return null;
  }

  const [open, setOpen] = useState(false);

  return (
    <div className="relative mt-3 p-3 glass-card rounded-xl">

      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="w-full text-left text-xs font-medium text-white/90 flex items-center justify-between transition-colors hover:text-white"
        aria-expanded={open}
      >
        <span>📚 Sources ({sources.length})</span>
        <span className="text-white/60">{open ? 'Hide' : 'Show'}</span>
      </button>
      <div className={`grid transition-all duration-300 ${open ? 'mt-2 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-80'}`}>
        <div className="overflow-hidden">
        {open && (
        <div className="space-y-2">
          {sources.map((source, index) => (
                             <div
                   key={source.id}
                   className="p-3 glass-card rounded-lg hover:bg-white/15 transition-all duration-300"
                 >
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-medium text-white bg-blue-500 rounded-full">
                    {index + 1}
                  </span>
                  <h4 className="text-sm font-medium text-slate-100 truncate">
                    {source.title}
                  </h4>
                </div>
                <p className="mt-1 text-xs text-slate-300 line-clamp-2">
                  {source.snippet}
                </p>
                {source.meta && (
                  <div className="mt-1 flex items-center space-x-2 text-xs text-slate-400">
                    {source.meta.section && (
                      <span className="px-2 py-1 bg-slate-700 rounded text-slate-200">
                        {source.meta.section}
                      </span>
                    )}
                    {source.meta.page && (
                      <span>Page {source.meta.page}</span>
                    )}
                  </div>
                )}
              </div>
              {source.score && (
                <div className="ml-2 flex-shrink-0">
                  <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                    {Math.round(source.score * 100)}%
                  </span>
                </div>
              )}
            </div>
            </div>
          ))}
        </div>
        )}
        </div>
      </div>
    </div>
  );
}
