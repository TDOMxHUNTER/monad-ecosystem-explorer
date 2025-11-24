'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

interface ResultsPanelProps {
    data: {
        name: string;
        logo: string;
        description: string;
        type: string;
        tags: string[];
        socials: {
            x: string;
            web: string;
        };
    } | null;
    onClose: () => void;
}

export default function ResultsPanel({ data, onClose }: ResultsPanelProps) {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        if (data) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setIsVisible(true);
        } else {

            setIsVisible(false);
        }
    }, [data]);

    if (!data && !isVisible) return null;

    return (
        <div className={`fixed inset-0 z-[100] flex items-center justify-center pointer-events-none ${isVisible ? 'opacity-100' : 'opacity-0'} transition-opacity duration-500`}>
            <div
                className={`relative w-[90%] md:w-96 max-w-md bg-black/80 border border-monad-cyan/50 backdrop-blur-xl p-6 rounded-lg transition-all duration-500 ease-out pointer-events-auto 
                ${isVisible ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'}
                md:absolute md:top-1/2 md:right-8 md:left-auto md:transform md:-translate-y-1/2 md:translate-x-0`}
                style={{ boxShadow: '0 0 20px rgba(0, 255, 255, 0.2)' }}
            >
                {/* Tech Corners */}
                <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-monad-cyan"></div>
                <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-monad-cyan"></div>
                <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-monad-cyan"></div>
                <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-monad-cyan"></div>

                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-monad-cyan hover:text-white transition-colors"
                >
                    ✕
                </button>

                <div className="flex flex-col items-center text-center mt-4">
                    <div className="relative w-24 h-24 mb-6 group">
                        <div className="absolute inset-0 rounded-full border-2 border-monad-cyan border-dashed animate-spin-slow"></div>
                        {data?.logo && (
                            <Image
                                src={data.logo}
                                alt={data.name}
                                width={96}
                                height={96}
                                className="rounded-full p-1"
                                unoptimized
                            />
                        )}
                    </div>

                    <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-monad-cyan to-monad-purple mb-2">
                        {data?.name}
                    </h2>

                    <div className="flex gap-2 mb-4 flex-wrap justify-center">
                        {data?.tags.map((tag, i) => (
                            <span key={i} className="text-xs px-2 py-1 bg-monad-cyan/10 border border-monad-cyan/30 rounded text-monad-cyan">
                                {tag}
                            </span>
                        ))}
                    </div>

                    <p className="text-sm text-gray-300 mb-6 leading-relaxed border-t border-b border-white/10 py-4">
                        {data?.description}
                    </p>

                    <div className="flex gap-4 w-full">
                        {data?.socials.web && (
                            <a
                                href={data.socials.web}
                                target="_blank"
                                rel="noreferrer"
                                className="flex-1 py-3 bg-monad-cyan/10 border border-monad-cyan/50 rounded hover:bg-monad-cyan/20 transition-all text-sm font-bold tracking-wider text-monad-cyan hover:shadow-[0_0_15px_rgba(0,255,255,0.3)]"
                            >
                                WEBSITE
                            </a>
                        )}
                        {data?.socials.x && (
                            <a
                                href={data.socials.x}
                                target="_blank"
                                rel="noreferrer"
                                className="flex-1 py-3 bg-monad-purple/10 border border-monad-purple/50 rounded hover:bg-monad-purple/20 transition-all text-sm font-bold tracking-wider text-monad-purple hover:shadow-[0_0_15px_rgba(131,29,255,0.3)]"
                            >
                                TWITTER
                            </a>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
