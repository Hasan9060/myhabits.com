'use client';

import { useEffect, useState } from 'react';

export type ToastType = 'success' | 'error' | 'info';

interface ToastProps {
    message: string;
    type: ToastType;
    onClose: () => void;
    onUndo?: () => void;
    duration?: number;
}

export default function Toast({ message, type, onClose, onUndo, duration = 4000 }: ToastProps) {
    const [isClosing, setIsClosing] = useState(false);

    useEffect(() => {
        // We use an empty dependency array for the timer to ensure it only starts once
        // relative to the component mounting, even if parent functions change
        const timer = setTimeout(() => {
            setIsClosing(true);
            setTimeout(onClose, 400);
        }, duration);

        return () => clearTimeout(timer);
    }, []); // Only on mount

    const styles = {
        success: {
            bg: 'bg-[#0a0a0b]/90 border-green-500/20 shadow-green-500/10',
            icon: 'text-green-500',
            progress: 'bg-green-500',
            svg: (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            )
        },
        error: {
            bg: 'bg-[#0a0a0b]/90 border-red-500/20 shadow-red-500/10',
            icon: 'text-red-500',
            progress: 'bg-red-500',
            svg: (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            )
        },
        info: {
            bg: 'bg-[#0a0a0b]/90 border-indigo-500/20 shadow-indigo-500/10',
            icon: 'text-indigo-400',
            progress: 'bg-indigo-500',
            svg: (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            )
        }
    };

    const currentStyle = styles[type];

    const handleManualClose = () => {
        setIsClosing(true);
        setTimeout(onClose, 400);
    };

    return (
        <div className={`fixed bottom-10 left-1/2 -translate-x-1/2 z-[100] w-[calc(100%-48px)] max-w-[420px] transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${isClosing ? 'translate-y-20 opacity-0' : 'translate-y-0 opacity-100 animate-in fade-in slide-in-from-bottom-10'}`}>
            <div className={`relative overflow-hidden ${currentStyle.bg} border backdrop-blur-2xl px-5 py-4.5 rounded-[32px] flex items-center justify-between gap-4 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.5)]`}>
                <div className="flex items-center gap-4 flex-1">
                    <div className={`w-10 h-10 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-center ${currentStyle.icon} shrink-0`}>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            {currentStyle.svg}
                        </svg>
                    </div>
                    <div className="flex flex-col gap-0.5">
                        <span className="text-[9px] font-black uppercase tracking-[2px] text-gray-500 leading-none mb-1">
                            {type === 'info' ? 'System' : type}
                        </span>
                        <p className="text-white text-[13.5px] font-bold leading-tight tracking-tight">
                            {message}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {onUndo && (
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onUndo();
                                handleManualClose();
                            }}
                            className="relative group overflow-hidden px-4 py-2 bg-indigo-600 rounded-xl text-[10px] font-black uppercase tracking-[1px] text-white transition-all active:scale-95 shadow-lg shadow-indigo-500/20"
                        >
                            <span className="relative z-10">Undo</span>
                        </button>
                    )}

                    <button
                        onClick={handleManualClose}
                        className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 transition-colors active:scale-90"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Progress Bar */}
                <div className="absolute bottom-0 left-0 h-[3px] w-full bg-white/[0.02]">
                    <div
                        className={`h-full ${currentStyle.progress} transition-all linear`}
                        style={{
                            width: '100%',
                            animation: `toast-progress ${duration}ms linear forwards`
                        }}
                    />
                </div>
            </div>

            {/* Custom Animation Styles */}
            <style jsx>{`
                @keyframes toast-progress {
                    from { width: 100%; }
                    to { width: 0%; }
                }
            `}</style>
        </div>
    );
}
