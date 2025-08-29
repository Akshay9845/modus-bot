'use client';

import { useState, KeyboardEvent, useCallback } from 'react';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  disabled?: boolean;
  currentMode?: 'akshay' | 'modus' | null;
}

export default function ChatInput({ onSendMessage, disabled = false, currentMode }: ChatInputProps) {
  const [message, setMessage] = useState('');
  const [isListening, setIsListening] = useState(false);

  const handleSend = () => {
    const trimmedMessage = message.trim();
    if (trimmedMessage && !disabled) {
      onSendMessage(trimmedMessage);
      setMessage('');
    }
  };

  const handleVoiceInput = useCallback(() => {
    if (isListening || disabled) return;

    // Check if speech recognition is available
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Speech recognition is not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setMessage(transcript);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  }, [isListening, disabled]);

  const handleKeyPress = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="relative glass-card rounded-3xl focus-within:border-white/30 focus-within:shadow-[0_0_20px_rgba(255,255,255,0.1)] transition-all duration-300 group">
      

      
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={handleKeyPress}
        placeholder={
          currentMode === 'akshay' 
            ? "Ask about Akshay or tap the mic to speak..."
            : currentMode === 'modus'
            ? "Ask about Modus AI or tap the mic to speak..."
            : "Select a mode to start chatting..."
        }
        disabled={disabled}
        className="relative z-10 w-full px-6 py-4 pr-32 bg-transparent border-none outline-none resize-none text-white placeholder-white/60 max-h-32"
        rows={1}
        style={{
          minHeight: '56px',
        }}
      />
      
      {/* Microphone Button */}
      <button
        onClick={handleVoiceInput}
        disabled={disabled || isListening}
        className={`absolute right-16 bottom-3 p-2.5 rounded-full transition-all duration-300 glass-card z-20 ${
          isListening
            ? 'bg-red-600/80 text-white hover:bg-red-700/80 hover:shadow-xl'
            : 'bg-white/10 text-white hover:bg-white/20 hover:shadow-xl'
        }`}
        title={isListening ? "Listening... Click to stop" : "Tap to speak"}
      >
        {isListening ? (
          <div className="w-4 h-4 bg-white rounded-full"></div>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
            <path d="M12 3v6"/>
            <path d="M8 9v6"/>
            <path d="M16 9v6"/>
            <path d="M12 18v3"/>
            <path d="M8 21h8"/>
          </svg>
        )}
      </button>

      {/* Send Button */}
      <button
        onClick={handleSend}
        disabled={disabled || !message.trim()}
        className={`absolute right-3 bottom-3 p-2.5 rounded-full transition-all duration-300 z-20 ${
          message.trim() && !disabled
            ? 'glass-card bg-white/10 text-white shadow-xl hover:bg-white/20 cursor-pointer'
            : 'glass-card bg-white/5 text-white/50 cursor-not-allowed'
        }`}
        title={message.trim() ? "Send message" : "Type a message to send"}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m22 2-7 20-4-9-9-4Z"/>
          <path d="M22 2 11 13"/>
        </svg>
      </button>
    </div>
  );
}
