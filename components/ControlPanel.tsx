'use client';

interface ControlPanelProps {
    isHandActive: boolean;
    toggleHand: () => void;
    isVoiceActive: boolean;
    toggleVoice: () => void;
}

export default function ControlPanel({ isHandActive, toggleHand, isVoiceActive, toggleVoice }: ControlPanelProps) {
    return (
        <div className="flex flex-col gap-4">
            <button
                onClick={toggleHand}
                className={`px-6 py-3 min-w-[200px] text-left font-orbitron text-sm tracking-wide
           bg-black/80 border border-monad-cyan text-monad-cyan rounded
           backdrop-blur-md transition-all duration-300
           hover:bg-monad-cyan/20 hover:shadow-[0_0_20px_rgba(0,255,255,0.4)]
           ${isHandActive ? 'bg-monad-cyan/30 shadow-[0_0_25px_rgba(0,255,255,0.6)] text-white' : ''}`}
            >
                HAND GESTURES: {isHandActive ? 'ON' : 'OFF'}
            </button>

            <button
                onClick={toggleVoice}
                className={`px-6 py-3 min-w-[200px] text-left font-orbitron text-sm tracking-wide
           bg-black/80 border border-monad-cyan text-monad-cyan rounded
           backdrop-blur-md transition-all duration-300
           hover:bg-monad-cyan/20 hover:shadow-[0_0_20px_rgba(0,255,255,0.4)]
           ${isVoiceActive ? 'bg-monad-cyan/30 shadow-[0_0_25px_rgba(0,255,255,0.6)] text-white' : ''}`}
            >
                VOICE CONTROL: {isVoiceActive ? 'ON' : 'OFF'}
            </button>
        </div>
    );
}
