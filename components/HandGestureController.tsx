'use client';

import { useEffect } from 'react';

interface HandGestureControllerProps {
    isActive: boolean;
    onRotate: (deltaX: number, deltaY: number) => void;
    onPinch: (x: number, y: number) => void;
    onStatusChange: (status: string) => void;
}

export default function HandGestureController({ isActive, onStatusChange }: HandGestureControllerProps) {
    useEffect(() => {
        if (isActive) {
            onStatusChange("COMING SOON");
        } else {
            onStatusChange("HAND TRACKING OFF");
        }
    }, [isActive, onStatusChange]);

    const handleClose = () => {
        const handButton = document.querySelector('[data-hand-toggle]') as HTMLButtonElement;
        if (handButton) handButton.click();
    };

    return (
        <>
            {isActive && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
                    onClick={handleClose}
                >
                    <div
                        className="relative bg-gradient-to-br from-monad-purple/20 to-black border-2 border-monad-purple rounded-lg p-8 max-w-md text-center shadow-[0_0_30px_rgba(131,29,255,0.5)]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="text-6xl mb-4">🤚</div>
                        <h2 className="text-3xl font-bold text-monad-purple mb-4">Hand Gestures</h2>
                        <p className="text-xl text-monad-cyan mb-6">COMING SOON</p>
                        <p className="text-gray-400 text-sm">
                            Advanced hand gesture controls are currently in development.
                            Stay tuned for the next update!
                        </p>
                    </div>
                </div>
            )}
        </>
    );
}
