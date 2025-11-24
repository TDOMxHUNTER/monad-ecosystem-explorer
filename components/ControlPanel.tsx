'use client';

interface ControlPanelProps {
    isHandActive: boolean;
    toggleHand: () => void;
    isVoiceActive: boolean;
    toggleVoice: () => void;
}

export default function ControlPanel({ isHandActive, toggleHand, isVoiceActive, toggleVoice }: ControlPanelProps) {
    return (
        <div className="flex flex-col gap-2 md:gap-4">
            <button
                onClick={toggleHand}
                className={`px-3 py-2 md:px-6 md:py-3 min-w-[140px] md:min-w-[200px] text-left font-orbitron text-xs md:text-sm tracking-wide
           bg-black/80 border border-monad-cyan text-monad-cyan rounded
           backdrop-blur-md transition-all duration-300
           hover:bg-monad-cyan/20 hover:shadow-[0_0_20px_rgba(0,255,255,0.4)]
           ${isHandActive ? 'bg-monad-cyan/30 shadow-[0_0_25px_rgba(0,255,255,0.6)] text-white' : ''}`}
            >
                <span className="hidden md:inline">HAND GESTURES: </span>
                <span className="md:hidden">HAND: </span>
                {isHandActive ? 'ON' : 'OFF'}
            </button>

            <button
                onClick={toggleVoice}
                className={`px-3 py-2 md:px-6 md:py-3 min-w-[140px] md:min-w-[200px] text-left font-orbitron text-xs md:text-sm tracking-wide
           bg-black/80 border border-monad-cyan text-monad-cyan rounded
           backdrop-blur-md transition-all duration-300
           hover:bg-monad-cyan/20 hover:shadow-[0_0_20px_rgba(0,255,255,0.4)]
           ${isVoiceActive ? 'bg-monad-cyan/30 shadow-[0_0_25px_rgba(0,255,255,0.6)] text-white' : ''}`}
            >
                <span className="hidden md:inline">VOICE CONTROL: </span>
                <span className="md:hidden">VOICE: </span>
                {isVoiceActive ? 'ON' : 'OFF'}
            </button>
        </div>
    );
}
