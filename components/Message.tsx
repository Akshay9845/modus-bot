'use client';

import type { Msg } from '@/types';
import { useState } from 'react';
import Sources from './Sources';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MessageProps {
  message: Msg;
}

export default function Message({ message }: MessageProps) {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);

  const ts = message.createdAt ? new Date(message.createdAt) : undefined;
  const timeLabel = ts ? ts.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {}
  };

  return (
    <div className="w-full">
      {/* Message Content */}
                   <div className={`relative rounded-2xl px-4 py-3 ${
               isUser
                 ? 'glass-card bg-white/10 text-white ml-auto'
                 : 'glass-card bg-white/8 text-white'
             }`}>
        {isUser ? (
          <div className="whitespace-pre-wrap">{message.content}</div>
        ) : (
          <div className="text-white max-w-none markdown-content">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
          </div>
        )}
      </div>
      
      {/* Sources */}
      {!isUser && message.sources && message.sources.length > 0 && (
        <div className="mt-3">
          <Sources sources={message.sources} />
        </div>
      )}
      
      {/* Actions - only for assistant messages */}
      {!isUser && (
        <div className="mt-2 flex items-center gap-3 text-gray-400">
          <button
            onClick={handleCopy}
            title="Copy"
            className="hover:text-gray-200 transition-colors flex items-center gap-1 text-xs"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="9" y="9" width="13" height="13" rx="2"/>
              <rect x="2" y="2" width="13" height="13" rx="2"/>
            </svg>
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          {timeLabel && <span className="ml-auto text-xs">{timeLabel}</span>}
        </div>
      )}
    </div>
  );
}
