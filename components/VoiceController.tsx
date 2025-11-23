'use client';

import { useEffect, useState, useRef } from 'react';

interface VoiceControllerProps {
    isActive: boolean;
    onCommand: (command: string, params?: string) => void;
    onStatusChange: (status: string) => void;
}

// Define types for SpeechRecognition
interface SpeechRecognitionEvent {
    results: {
        [key: number]: {
            [key: number]: {
                transcript: string;
            };
        };
        length: number;
    };
}

interface SpeechRecognitionErrorEvent {
    error: string;
}

interface SpeechRecognition extends EventTarget {
    continuous: boolean;
    lang: string;
    interimResults: boolean;
    onresult: (event: SpeechRecognitionEvent) => void;
    onerror: (event: SpeechRecognitionErrorEvent) => void;
    onend: () => void;
    start: () => void;
    stop: () => void;
}

// Add window type extension
declare global {
    interface Window {
        SpeechRecognition: {
            new(): SpeechRecognition;
        };
        webkitSpeechRecognition: {
            new(): SpeechRecognition;
        };
        speak: (text: string) => void;
    }
}

export default function VoiceController({ isActive, onCommand, onStatusChange }: VoiceControllerProps) {
    const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);

    // Use ref to access latest props in callbacks
    const propsRef = useRef({ isActive, onCommand, onStatusChange });
    useEffect(() => {
        propsRef.current = { isActive, onCommand, onStatusChange };
    }, [isActive, onCommand, onStatusChange]);

    const speak = (text: string) => {
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(text);
            const voices = window.speechSynthesis.getVoices();
            const sciFiVoice = voices.find(v => v.name.includes('Google US English') || v.name.includes('Samantha'));
            if (sciFiVoice) utterance.voice = sciFiVoice;
            utterance.rate = 1.0;
            utterance.pitch = 1.0;
            window.speechSynthesis.speak(utterance);
        }
    };

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const SpeechRecognitionConstructor = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (SpeechRecognitionConstructor) {
                const recog = new SpeechRecognitionConstructor();
                recog.continuous = true;
                recog.lang = 'en-US';
                recog.interimResults = false;

                recog.onresult = (event: SpeechRecognitionEvent) => {
                    const transcript = event.results[event.results.length - 1][0].transcript.trim().toLowerCase();
                    console.log("Voice command:", transcript);

                    const { onCommand, onStatusChange: statusChange } = propsRef.current;
                    statusChange(`HEARD: "${transcript}"`);

                    // Process Command
                    if (transcript.includes('expand') || transcript.includes('open')) {
                        onCommand('expand');
                        speak("Expanding system.");
                    } else if (transcript.includes('shrink') || transcript.includes('close') || transcript.includes('reset')) {
                        onCommand('reset');
                        speak("Closing system.");
                    } else if (transcript.includes('locate') || transcript.includes('find') || transcript.includes('search')) {
                        const term = transcript.replace('locate', '').replace('find', '').replace('search', '').replace('for', '').trim();
                        if (term.length > 1) {
                            onCommand('search', term);
                        }
                    }
                };

                recog.onerror = (event: SpeechRecognitionErrorEvent) => {
                    console.error("Speech recognition error", event.error);
                    if (event.error === 'not-allowed') {
                        propsRef.current.onStatusChange("MIC ACCESS DENIED");
                    }
                };

                recog.onend = () => {
                    // Auto-restart if it was supposed to be active
                    if (propsRef.current.isActive) {
                        try {
                            recog.start();
                        } catch {
                            // ignore
                        }
                    }
                };

                setRecognition(recog);
            } else {
                onStatusChange("VOICE NOT SUPPORTED");
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Init once

    // Track previous state to prevent spamming
    const prevActiveRef = useRef(false);
    const prevRecognitionRef = useRef<SpeechRecognition | null>(null);

    // Handle Active State
    useEffect(() => {
        if (!recognition) return;

        const hasActiveChanged = isActive !== prevActiveRef.current;
        const hasRecognitionChanged = recognition !== prevRecognitionRef.current;

        if (hasActiveChanged || hasRecognitionChanged) {
            if (isActive) {
                try {
                    // Check if already started to avoid error
                    recognition.start();
                    if (hasActiveChanged) {
                        onStatusChange("LISTENING...");
                        speak("Voice systems online.");
                    }
                } catch {
                    // Already started or other error
                }
            } else {
                recognition.stop();
                if (hasActiveChanged) {
                    onStatusChange("VOICE OFF");
                    speak("Voice systems offline.");
                }
            }
        }

        prevActiveRef.current = isActive;
        prevRecognitionRef.current = recognition;
    }, [isActive, recognition, onStatusChange]);

    useEffect(() => {
        window.speak = speak;
    }, []);

    return null;
}
