import type { Msg, SourceDoc } from '@/types';

export async function sendChat(payload: {
  messages: { role: 'user' | 'assistant'; content: string }[];
  topK?: number;
  sessionId?: string;
  mode?: 'akshay' | 'modus';
}): Promise<{ answer: string; sources: SourceDoc[]; mode?: string }> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
