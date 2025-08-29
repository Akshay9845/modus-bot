export type Role = 'user' | 'assistant';

export type SourceDoc = {
  id: string;
  title: string;
  url?: string;
  snippet: string;
  score?: number;
  meta?: { page?: number; section?: string };
};

export type Msg = {
  id: string;
  role: Role;
  content: string;
  sources?: SourceDoc[];
  createdAt?: number;
  feedback?: 'like' | 'dislike';
};

// Speech Recognition types
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}
