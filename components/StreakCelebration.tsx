'use client';

import { useEffect, useState } from 'react';

interface StreakCelebrationProps {
  streak: number;
  milestone: number;
  message: string;
}

export default function useStreakCelebration() {
  const [showCelebration, setShowCelebration] = useState(false);
  const [streakData, setStreakData] = useState<{ streak: number; milestone: string } | null>(null);

  const celebrateStreak = (streak: number) => {
    let milestone = '';
    let intensity = 0;

    if (streak === 7) {
      milestone = '🔥 WEEK WARRIOR!';
      intensity = 1;
    } else if (streak === 14) {
      milestone = '⚔️ TWO WEEK MASTER!';
      intensity = 2;
    } else if (streak === 30) {
      milestone = '🌟 MONTHLY LEGEND!';
      intensity = 3;
    } else if (streak === 50) {
      milestone = '💎 GOLDEN STREAK!';
      intensity = 4;
    } else if (streak === 100) {
      milestone = '👑 CENTURY CLUB!';
      intensity = 5;
    } else if (streak % 10 === 0) {
      milestone = `🔥 ${streak} DAY STREAK!`;
      intensity = 2;
    } else {
      return; // No celebration for regular streaks
    }

    setStreakData({ streak, milestone });
    setShowCelebration(true);

    // Trigger confetti with increasing intensity
    if (typeof window !== 'undefined' && (window as any).confetti) {
      const particleCount = 50 + (intensity * 30);
      const spread = 60 + (intensity * 20);

      // Multiple bursts
      (window as any).confetti({
        particleCount,
        spread,
        origin: { y: 0.6 },
        colors: ['#fbbf24', '#f59e0b', '#f97316', '#ef4444', '#fbbf24'],
      });

      setTimeout(() => {
        if (typeof window !== 'undefined' && (window as any).confetti) {
          (window as any).confetti({
            particleCount: particleCount / 2,
            spread: spread / 2,
            origin: { y: 0.7 },
            colors: ['#8b5cf6', '#a78bfa', '#c4b5fd'],
          });
        }
      }, 300);
    }

    // Vibrate if supported
    if ('vibrate' in navigator) {
      navigator.vibrate([100, 50, 100, 50, 200]);
    }

    // Auto hide after 4 seconds
    setTimeout(() => setShowCelebration(false), 4000);
  };

  return {
    showCelebration,
    streakData,
    celebrateStreak,
    setShowCelebration
  };
}

export function StreakCelebrationOverlay({ show, data, onClose }: { show: boolean; data: { streak: number; milestone: string } | null; onClose: () => void }) {
  if (!show || !data) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-[400px] bg-gradient-to-br from-orange-500/20 via-red-500/20 to-yellow-500/20 border-2 border-orange-500 rounded-3xl p-8 text-center animate-scale-in">
        {/* Animated Fire Icons */}
        <div className="flex justify-center gap-2 mb-4">
          {[...Array(3)].map((_, i) => (
            <span
              key={i}
              className="text-5xl animate-bounce"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              🔥
            </span>
          ))}
        </div>

        <h2 className="text-3xl font-black text-white mb-2">
          {data.milestone}
        </h2>

        <p className="text-6xl font-black text-orange-400 mb-4">
          {data.streak}
        </p>

        <p className="text-sm text-gray-400 mb-6">
          DAYS IN A ROW!
        </p>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-white/10 rounded-xl p-3">
            <p className="text-[10px] text-gray-500">THIS WEEK</p>
            <p className="text-lg font-bold text-white">{Math.min(data.streak, 7)}</p>
          </div>
          <div className="bg-white/10 rounded-xl p-3">
            <p className="text-[10px] text-gray-500">THIS MONTH</p>
            <p className="text-lg font-bold text-white">{Math.min(data.streak, 30)}</p>
          </div>
          <div className="bg-white/10 rounded-xl p-3">
            <p className="text-[10px] text-gray-500">TOTAL</p>
            <p className="text-lg font-bold text-white">{data.streak}</p>
          </div>
        </div>

        <p className="text-xs text-gray-500 mb-6">
          {data.streak >= 100
            ? "You're unstoppable! Keep it up legend! 🏆"
            : data.streak >= 50
              ? "Incredible dedication! You're on fire! 💪"
              : data.streak >= 30
                ? "A full month! Your consistency is inspiring! ⭐"
                : data.streak >= 14
                  ? "Two weeks strong! You're building momentum! 🚀"
                  : data.streak >= 7
                    ? "One week done! Keep the streak alive! 🔥"
                    : "Amazing start! Every day counts! 💪"}
        </p>

        <button
          onClick={onClose}
          className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white font-black uppercase tracking-widest rounded-2xl shadow-lg shadow-orange-900/30 hover:scale-105 transition-all"
        >
          Let's Go! 🚀
        </button>
      </div>
    </div>
  );
}
