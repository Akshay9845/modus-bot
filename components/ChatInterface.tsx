'use client';

import { useState, useEffect, useRef } from 'react';
import { sendChat } from '@/lib/api';
import type { Msg } from '@/types';
import Message from './Message';
import ChatInput from './ChatInput';
import ModeSelector from './ModeSelector';

interface ChatInterfaceProps {
  initialMessages?: Msg[];
  onMessagesChange?: (messages: Msg[]) => void;
}

export default function ChatInterface({ initialMessages = [], onMessagesChange }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Msg[]>(initialMessages);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedMode, setSelectedMode] = useState<'akshay' | 'modus' | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Note: We intentionally do not resync `messages` when `initialMessages` changes
  // to avoid infinite update loops with the parent. The parent already forces a
  // remount via the `key` prop when session changes, which re-initializes state.

  // Notify parent when messages change
  useEffect(() => {
    if (onMessagesChange) onMessagesChange(messages);
  }, [messages]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleModeSelect = (mode: 'akshay' | 'modus') => {
    setSelectedMode(mode);
    setMessages([]); // Clear messages when switching modes
  };

  const handleSendMessage = async (content: string) => {
    if (!selectedMode) return;
    
    const userMessage: Msg = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      createdAt: Date.now(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const response = await sendChat({
        messages: [...messages, userMessage].map(msg => ({
          role: msg.role,
          content: msg.content,
        })),
        sessionId: `session-${Date.now()}`,
        mode: selectedMode,
      });

      const assistantMessage: Msg = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: response.answer,
        sources: response.sources,
        createdAt: Date.now(),
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Failed to send message:', error);
      const errorMessage: Msg = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        createdAt: Date.now(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4">
                       {!selectedMode ? (
                         <ModeSelector onModeSelect={handleModeSelect} />
                       ) : messages.length === 0 ? (
                         <div className="flex flex-col items-center justify-center h-full min-h-[60vh] text-center">
                                                <div className="mb-8">
                       <div className="flex items-center justify-between mb-4">
                         <h2 className="text-3xl font-medium text-white">
                           {selectedMode === 'akshay' ? "Hi! I'm Akshay Kumar S" : "Welcome to Modus AI"}
                         </h2>
                         <button
                           onClick={() => setSelectedMode(null)}
                           className="px-4 py-2 rounded-xl glass-card hover:bg-white/20 text-white/80 hover:text-white transition-all duration-300 text-sm"
                           title="Switch AI Assistant"
                         >
                           Switch Mode
                         </button>
                       </div>
                       <p className="text-white/70 text-lg">
                         {selectedMode === 'akshay' 
                           ? "Ask me about my experience, skills, projects, or anything else!"
                           : "Ask us about our AI services, technology, or company information!"
                         }
                       </p>
                     </div>
                           
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl">
                             {selectedMode === 'akshay' ? (
                               <>
                                 <button
                                   key="ai-experience"
                                   onClick={() => handleSendMessage('Tell me about your AI experience')}
                                   className="group relative p-5 text-left rounded-2xl glass-card hover:bg-white/15 hover:shadow-2xl hover:shadow-white/10 transition-all duration-300 overflow-hidden"
                                   disabled={isLoading}
                                 >
                                   <div className="relative z-10 text-sm text-white/90 group-hover:text-white font-medium">Tell me about your AI experience</div>
                                 </button>
                                 <button
                                   key="key-skills"
                                   onClick={() => handleSendMessage('What are your key skills?')}
                                   className="group relative p-5 text-left rounded-2xl glass-card hover:bg-white/15 hover:shadow-2xl hover:shadow-white/10 transition-all duration-300 overflow-hidden"
                                   disabled={isLoading}
                                 >
                                   <div className="relative z-10 text-sm text-white/90 group-hover:text-white font-medium">What are your key skills?</div>
                                 </button>
                                 <button
                                   key="notable-projects"
                                   onClick={() => handleSendMessage('What notable projects have you built?')}
                                   className="group relative p-5 text-left rounded-2xl glass-card hover:bg-white/15 hover:shadow-2xl hover:shadow-white/10 transition-all duration-300 overflow-hidden"
                                   disabled={isLoading}
                                 >
                                   <div className="relative z-10 text-sm text-white/90 group-hover:text-white font-medium">What notable projects have you built?</div>
                                 </button>
                                 <button
                                   key="educational-background"
                                   onClick={() => handleSendMessage('What is your educational background?')}
                                   className="group relative p-5 text-left rounded-2xl glass-card hover:bg-white/15 hover:shadow-2xl hover:shadow-white/10 transition-all duration-300 overflow-hidden"
                                   disabled={isLoading}
                                 >
                                   <div className="relative z-10 text-sm text-white/90 group-hover:text-white font-medium">What is your educational background?</div>
                                 </button>
                               </>
                             ) : (
                               <>
                                 <button
                                   key="company"
                                   onClick={() => handleSendMessage('Tell me about your company')}
                                   className="group relative p-5 text-left rounded-2xl glass-card hover:bg-white/15 hover:shadow-2xl hover:shadow-white/10 transition-all duration-300 overflow-hidden"
                                   disabled={isLoading}
                                 >
                                   <div className="relative z-10 text-sm text-white/90 group-hover:text-white font-medium">Tell me about your company</div>
                                 </button>
                                 <button
                                   key="services"
                                   onClick={() => handleSendMessage('What services do you offer?')}
                                   className="group relative p-5 text-left rounded-2xl glass-card hover:bg-white/15 hover:shadow-2xl hover:shadow-white/10 transition-all duration-300 overflow-hidden"
                                   disabled={isLoading}
                                 >
                                   <div className="relative z-10 text-sm text-white/90 group-hover:text-white font-medium">What services do you offer?</div>
                                 </button>
                                 <button
                                   key="industries"
                                   onClick={() => handleSendMessage('What industries do you work with?')}
                                   className="group relative p-5 text-left rounded-2xl glass-card hover:bg-white/15 hover:shadow-2xl hover:shadow-white/10 transition-all duration-300 overflow-hidden"
                                   disabled={isLoading}
                                 >
                                   <div className="relative z-10 text-sm text-white/90 group-hover:text-white font-medium">What industries do you work with?</div>
                                 </button>
                                 <button
                                   key="technology-stack"
                                   onClick={() => handleSendMessage('What is your technology stack?')}
                                   className="group relative p-5 text-left rounded-2xl glass-card hover:bg-white/15 hover:shadow-2xl hover:shadow-white/10 transition-all duration-300 overflow-hidden"
                                   disabled={isLoading}
                                 >
                                   <div className="relative z-10 text-sm text-white/90 group-hover:text-white font-medium">What is your technology stack?</div>
                                 </button>
                               </>
                             )}
                           </div>
                         </div>
          ) : (
            <div className="py-8 space-y-8">
              {messages.map((message, index) => (
                <div key={message.id} className="message-enter">
                  <div className={`flex gap-4 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] ${message.role === 'user' ? 'order-2' : 'order-1'}`}>
                      <Message message={message} />
                    </div>
                  </div>
                </div>
              ))}
                                   {isLoading && (
                       <div className="flex gap-4 justify-start">
                         <div className="max-w-[80%]">
                           <div className="flex items-center space-x-2 text-white/60 glass-card rounded-2xl px-4 py-3">
                             <div className="flex space-x-1">
                               <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                               <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                               <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                             </div>
                           </div>
                         </div>
                       </div>
                     )}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

             {/* Input Area */}
       <div className="p-4 chat-input-area">
         <div className="max-w-3xl mx-auto">
           <ChatInput onSendMessage={handleSendMessage} disabled={isLoading} currentMode={selectedMode} />
         </div>
       </div>
    </div>
  );
}
