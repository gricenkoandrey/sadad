import React, { useState, useEffect, useRef, useCallback } from 'react';
import { LiveManager, LiveConnectionState } from './services/liveManager';
import AudioVisualizer from './components/AudioVisualizer';

// Fallback to env variable if local storage is empty
const ENV_API_KEY = process.env.API_KEY || "";

const App: React.FC = () => {
  // State for the key
  const [apiKey, setApiKey] = useState<string>(() => {
    return localStorage.getItem("cleaver_api_key") || ENV_API_KEY;
  });
  const [showSettings, setShowSettings] = useState(false);
  const [tempKey, setTempKey] = useState(apiKey);

  const [liveState, setLiveState] = useState<LiveConnectionState>({
    isConnected: false,
    isStreaming: false,
    error: null,
  });
  const [volume, setVolume] = useState(0);
  const liveManagerRef = useRef<LiveManager | null>(null);

  // Initialize LiveManager whenever API Key changes
  useEffect(() => {
    if (!apiKey) {
      setLiveState(prev => ({ ...prev, error: "KEY MISSING. FEED ME." }));
      return;
    }
    
    // Create new instance
    liveManagerRef.current = new LiveManager(apiKey);
    liveManagerRef.current.onStateChange = setLiveState;
    liveManagerRef.current.onVolumeLevel = (vol) => setVolume(prev => prev * 0.8 + vol * 0.2);

    // Cleanup: Disconnect old instance
    return () => { 
        liveManagerRef.current?.disconnect(); 
        liveManagerRef.current = null;
    };
  }, [apiKey]);

  const toggleConnection = useCallback(() => {
    if (!liveManagerRef.current) return;
    if (!apiKey) {
        setShowSettings(true);
        return;
    }
    liveState.isConnected ? liveManagerRef.current.disconnect() : liveManagerRef.current.connect();
  }, [liveState.isConnected, apiKey]);

  const handleSaveKey = () => {
      localStorage.setItem("cleaver_api_key", tempKey);
      setApiKey(tempKey);
      setShowSettings(false);
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-between p-6 relative overflow-hidden mesh-gradient font-sans">
      
      {/* Background Ambient Glow */}
      <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] bg-blue-900/20 blur-[150px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-20%] w-[80%] h-[80%] bg-purple-900/20 blur-[150px] rounded-full pointer-events-none"></div>

      {/* Header - Minimalist with Settings Trigger */}
      <header className="z-10 w-full pt-10 flex flex-col items-center opacity-80 relative">
        <h1 className="text-3xl font-bold tracking-[0.25em] text-white/90 uppercase drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
          CLEAVER
        </h1>
        {liveState.error && (
            <span 
                onClick={() => setShowSettings(true)}
                className="text-red-400 text-xs mt-2 bg-red-900/20 px-3 py-1 rounded-full cursor-pointer hover:bg-red-900/40 transition-colors uppercase tracking-widest border border-red-900/50"
            >
                {liveState.error}
            </span>
        )}
        
        {/* Settings Icon */}
        <button 
            onClick={() => {
                setTempKey(apiKey);
                setShowSettings(true);
            }}
            className="absolute right-0 top-10 text-white/30 hover:text-white transition-colors"
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
        </button>
      </header>

      {/* Settings Modal */}
      {showSettings && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl animate-in fade-in duration-200">
            <div className="w-full max-w-md p-8 flex flex-col gap-6">
                <h2 className="text-xl font-bold tracking-widest uppercase text-red-500 text-center">Protocol Settings</h2>
                
                <div className="flex flex-col gap-2">
                    <label className="text-xs uppercase tracking-wider text-white/50">Gemini API Key</label>
                    <input 
                        type="password"
                        value={tempKey}
                        onChange={(e) => setTempKey(e.target.value)}
                        placeholder="AIza..."
                        className="w-full bg-white/5 border border-white/10 p-4 text-white placeholder-white/20 focus:outline-none focus:border-red-500/50 transition-colors font-mono text-sm rounded-none"
                    />
                    <div className="flex justify-between items-center px-1">
                        <p className="text-[10px] text-white/30">
                            Key is stored locally.
                        </p>
                        <a 
                            href="https://aistudio.google.com/app/apikey" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-[10px] uppercase tracking-wider text-red-500 hover:text-red-400 underline decoration-red-900 underline-offset-4 cursor-pointer"
                        >
                            GET KEY HERE
                        </a>
                    </div>
                </div>

                <div className="flex gap-4">
                    <button 
                        onClick={() => setShowSettings(false)}
                        className="flex-1 py-4 border border-white/10 text-white/50 hover:text-white hover:bg-white/5 uppercase tracking-widest text-xs transition-all"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleSaveKey}
                        className="flex-1 py-4 bg-red-600 hover:bg-red-700 text-white font-bold uppercase tracking-widest text-xs shadow-lg shadow-red-900/20 transition-all"
                    >
                        Inject Key
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Main Content - Center Orb */}
      <main className="z-10 flex-1 w-full flex flex-col items-center justify-center">
        <AudioVisualizer volume={volume} isActive={liveState.isConnected} />
        
        {/* Dynamic Text Feedback */}
        <div className="mt-8 h-8 text-center transition-all duration-500">
           {liveState.isConnected ? (
              <p className="text-sm font-light text-red-400/80 animate-pulse tracking-widest uppercase">
                 • Live Connection •
              </p>
           ) : (
              <p className="text-sm font-light text-white/30 tracking-widest uppercase">
                 Tap to Engage
              </p>
           )}
        </div>
      </main>

      {/* Bottom Controls - iOS Style */}
      <footer className="z-10 w-full mb-8 flex flex-col items-center gap-8">
        <button
            onClick={toggleConnection}
            disabled={showSettings}
            className={`
                relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl
                ${liveState.isConnected 
                    ? 'bg-red-600 scale-100 hover:bg-red-700 ring-4 ring-red-900/30' 
                    : 'glass-panel hover:bg-white/10 scale-95 hover:scale-100'
                }
                ${!apiKey ? 'opacity-50 cursor-not-allowed grayscale' : ''}
            `}
        >
            {/* Icon */}
            {liveState.isConnected ? (
                // Stop Icon
                <div className="w-8 h-8 bg-white rounded-md shadow-sm"></div>
            ) : (
                // Mic Icon
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
            )}
            
            {/* Ring animation when connecting */}
            {!liveState.isConnected && !liveState.error && apiKey && (
                 <div className="absolute inset-0 rounded-full border border-white/20 animate-ping opacity-0 hover:opacity-100"></div>
            )}
        </button>

        {/* Creator Credit */}
        <a 
          href="https://t.me/gricenkoandrey" 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-[10px] uppercase tracking-[0.2em] text-white/20 hover:text-white/80 transition-colors duration-300 cursor-pointer"
        >
          Created by Andrey Gritsenko
        </a>
      </footer>
    </div>
  );
};

export default App;