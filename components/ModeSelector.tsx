'use client';

interface ModeSelectorProps {
  onModeSelect: (mode: 'akshay' | 'modus') => void;
}

export default function ModeSelector({ onModeSelect }: ModeSelectorProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[60vh] text-center">
      <div className="mb-8">
        <h2 className="text-3xl font-medium text-white mb-3">Choose Your AI Assistant</h2>
        <p className="text-white/70 text-lg">Select who you'd like to chat with today</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl">
        {/* Akshay Mode */}
        <button
          onClick={() => onModeSelect('akshay')}
          className="group relative p-8 text-center rounded-2xl glass-card hover:bg-white/15 hover:shadow-2xl hover:shadow-white/10 transition-all duration-300 overflow-hidden"
        >
          <div className="mb-4">
            <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto shadow-2xl shadow-blue-500/30">
              <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L2 7v10c0 5.55 3.84 9.74 9 9.74s9-4.19 9-9.74V7L12 2z"/>
              </svg>
            </div>
          </div>
          
          <h3 className="text-2xl font-semibold text-white mb-3">Akshay Kumar S</h3>
          <p className="text-white/70 mb-4">AI/ML Engineering Student</p>
          <div className="text-sm text-white/60 space-y-1">
            <p>• Personal Resume & Experience</p>
            <p>• AI/ML Projects & Skills</p>
            <p>• Internship Stories</p>
            <p>• Educational Background</p>
          </div>
        </button>

        {/* Modus Mode */}
        <button
          onClick={() => onModeSelect('modus')}
          className="group relative p-8 text-center rounded-2xl glass-card hover:bg-white/15 hover:shadow-2xl hover:shadow-white/10 transition-all duration-300 overflow-hidden"
        >
          <div className="mb-4">
            <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-teal-600 rounded-3xl flex items-center justify-center mx-auto shadow-2xl shadow-green-500/30">
              <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
            </div>
          </div>
          
          <h3 className="text-2xl font-semibold text-white mb-3">Modus AI</h3>
          <p className="text-white/70 mb-4">AI Company & Solutions</p>
          <div className="text-sm text-white/60 space-y-1">
            <p>• Company Overview & Services</p>
            <p>• AI Technology Stack</p>
            <p>• Industry Solutions</p>
            <p>• Innovation & Research</p>
          </div>
        </button>
      </div>
    </div>
  );
}
