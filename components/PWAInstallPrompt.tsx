'use client';

import { useState, useEffect } from 'react';

export default function PWAInstallPrompt() {
    const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
    const [isVisible, setIsVisible] = useState(false);
    const [isIOS, setIsIOS] = useState(false);
    const [isStandalone, setIsStandalone] = useState(false);

    useEffect(() => {
        // Check if already in standalone mode (installed)
        const standalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;
        setIsStandalone(standalone);

        // Detect if it's iOS
        const isIosDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
        setIsIOS(isIosDevice);

        const handler = (e: any) => {
            e.preventDefault();
            setDeferredPrompt(e);
            if (!standalone) setIsVisible(true);
        };

        window.addEventListener('beforeinstallprompt', handler);

        // For iOS detection
        if (isIosDevice && !standalone) {
            const hasSeenPrompt = localStorage.getItem('pwa_prompt_dismissed_ios');
            if (!hasSeenPrompt) {
                setTimeout(() => setIsVisible(true), 2000);
            }
        }

        // Auto-hide when installed
        const installHandler = () => {
            setIsVisible(false);
            setDeferredPrompt(null);
            setIsStandalone(true);
        };
        window.addEventListener('appinstalled', installHandler);

        return () => {
            window.removeEventListener('beforeinstallprompt', handler);
            window.removeEventListener('appinstalled', installHandler);
        };
    }, []);

    const handleInstallClick = async () => {
        if (isIOS) {
            // iOS instructions are handled in the UI now
            return;
        }

        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
            setDeferredPrompt(null);
            setIsVisible(false);
        }
    };

    if (!isVisible || isStandalone) return null;

    return (
        <div className="fixed inset-0 z-[1000] bg-[#050505] flex flex-col animate-in fade-in duration-500 overflow-y-auto no-scrollbar">
            {/* App Store Header Style */}
            <div className="p-8 pt-12 flex items-start gap-6">
                <div className="w-24 h-24 rounded-[22px] bg-gradient-to-br from-purple-600 to-indigo-700 p-[1px] shadow-2xl shrink-0">
                    <div className="w-full h-full rounded-[21px] bg-[#09090b] flex items-center justify-center overflow-hidden">
                        <img src="/icons/icon-512x512.png" alt="Logo" className="w-full h-full object-cover" />
                    </div>
                </div>
                <div className="flex-1 pt-1">
                    <h2 className="text-2xl font-black text-white leading-tight">Meri Zindagi</h2>
                    <p className="text-purple-400 text-sm font-bold uppercase tracking-widest mt-1">Life Tracker & Habits</p>
                    <div className="flex items-center gap-2 mt-4">
                        <button
                            onClick={handleInstallClick}
                            className="px-8 py-2.5 bg-purple-600 text-white text-xs font-black uppercase tracking-[2px] rounded-full shadow-lg shadow-purple-900/40 active:scale-95 transition-all"
                        >
                            {isIOS ? 'Get' : 'Install'}
                        </button>
                        <button
                            onClick={() => setIsVisible(false)}
                            className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-500 hover:text-white"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </div>
                </div>
            </div>

            {/* Stats Row */}
            <div className="px-8 flex justify-between border-y border-white/5 py-6">
                <div className="text-center flex-1">
                    <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-1">Ratings</p>
                    <p className="text-lg font-black text-white">4.9 ★</p>
                </div>
                <div className="w-[1px] bg-white/5" />
                <div className="text-center flex-1">
                    <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-1">Age</p>
                    <p className="text-lg font-black text-white">4+</p>
                </div>
                <div className="w-[1px] bg-white/5" />
                <div className="text-center flex-1">
                    <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-1">Size</p>
                    <p className="text-lg font-black text-white">Light</p>
                </div>
            </div>

            {/* Screenshots Slider Mock */}
            <div className="mt-8 px-8 flex gap-4 overflow-x-auto no-scrollbar pb-4">
                <div className="min-w-[200px] h-[360px] rounded-[32px] bg-[#111115] border border-white/10 overflow-hidden shadow-xl shrink-0">
                    <img src="/app_screenshot_1.png" alt="Screenshot 1" className="w-full h-full object-cover" />
                </div>
                <div className="min-w-[200px] h-[360px] rounded-[32px] bg-[#111115] border border-white/10 overflow-hidden shadow-xl shrink-0">
                    <img src="/app_screenshot_2.png" alt="Screenshot 2" className="w-full h-full object-cover" />
                </div>
            </div>

            {/* Description */}
            <div className="px-8 mt-6">
                <h3 className="text-white font-black text-xs uppercase tracking-[3px] mb-3">About App</h3>
                <p className="text-gray-500 text-sm leading-relaxed font-medium">
                    Transform your life with Meri Zindagi. Track your daily work, ibadat, health, and shopping list in one beautiful location. Designed for Islamic productivity and modern habit building.
                </p>
            </div>

            {/* iOS Specific Help */}
            {isIOS && (
                <div className="mx-8 mt-10 p-6 bg-purple-600/10 border border-purple-500/20 rounded-[32px] animate-pulse">
                    <p className="text-purple-400 text-xs font-black uppercase tracking-widest text-center mb-4">Install Instructions for iOS</p>
                    <div className="flex flex-col gap-4">
                        <div className="flex items-center gap-4 text-white text-xs font-bold">
                            <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center shrink-0">1</div>
                            <p>Tap the 'Share' icon (square with arrow) at the bottom 📤</p>
                        </div>
                        <div className="flex items-center gap-4 text-white text-xs font-bold">
                            <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center shrink-0">2</div>
                            <p>Select 'Add to Home Screen' from the menu ➕</p>
                        </div>
                    </div>
                </div>
            )}

            <div className="mt-auto p-12 text-center">
                <p className="text-[10px] font-black text-gray-800 uppercase tracking-[4px]">Verified Secure by Google</p>
            </div>
        </div>
    );
}
