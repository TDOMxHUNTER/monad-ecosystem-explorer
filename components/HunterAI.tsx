'use client';

import { } from 'react';

interface HunterAIProps {
    text: string;
}

export default function HunterAI({ text }: HunterAIProps) {
    return (
        <div
            className="w-[350px] z-30
                  bg-black/90 border border-cyan-400 border-l-4 rounded-r-xl
                  p-8 text-white font-orbitron
                  shadow-[0_0_30px_rgba(0,255,255,0.2)]
                  backdrop-blur-lg"
        >
            {/* Header */}
            <div className="flex items-center gap-4 mb-4 pb-3 border-b border-cyan-400/30">
                <div className="w-10 h-10 rounded-full bg-cyan-400 avatar-pulse" />
                <div className="text-xl text-cyan-400 tracking-wider">HUNTER AI</div>
            </div>

            {/* Content */}
            <div className="text-base leading-relaxed text-gray-300 min-h-[60px]">
                {text}
            </div>
        </div>
    );
}

