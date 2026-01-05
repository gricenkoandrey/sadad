import React from 'react';

interface AudioVisualizerProps {
  volume: number; // 0 to 1
  isActive: boolean;
}

const AudioVisualizer: React.FC<AudioVisualizerProps> = ({ volume, isActive }) => {
  // Smooth volume scaling for Siri elegance
  const level = Math.max(0, volume); 
  const scale = 1 + level * 1.5; // Expands gracefully with voice
  
  if (!isActive) {
    return (
      <div className="h-64 w-full flex items-center justify-center">
        {/* Idle Icon - Simple Mic or Circle */}
        <div className="w-20 h-20 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-md transition-all duration-500 hover:bg-white/20">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
        </div>
      </div>
    );
  }

  return (
    <div className="h-80 w-full flex items-center justify-center relative">
      
      {/* Siri Orb Container */}
      <div 
        className="relative w-48 h-48 transition-transform duration-100 ease-out"
        style={{ transform: `scale(${scale})` }}
      >
        {/* The Glow Filter Wrapper */}
        <div className="absolute inset-0 blur-3xl mix-blend-screen opacity-90">
             {/* Blob 1: Cyan/Blue */}
             <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-to-br from-siri-cyan to-siri-blue rounded-full opacity-80 animate-[spin_4s_linear_infinite]"></div>
             
             {/* Blob 2: Purple/Pink */}
             <div className="absolute bottom-0 right-0 w-32 h-32 bg-gradient-to-tr from-siri-purple to-siri-pink rounded-full opacity-80 animate-[spin_5s_linear_infinite_reverse]"></div>
             
             {/* Blob 3: Center Highlight */}
             <div className="absolute inset-0 m-auto w-24 h-24 bg-white rounded-full opacity-40 mix-blend-overlay animate-pulse"></div>
        </div>
        
        {/* Core sharpness layer for definition */}
        <div className="absolute inset-4 bg-gradient-to-br from-blue-400/30 to-purple-500/30 rounded-full blur-md animate-orb-breath"></div>
      </div>
    </div>
  );
};

export default AudioVisualizer;