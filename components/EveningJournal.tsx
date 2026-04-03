'use client';

import { useState, useEffect } from 'react';

interface DayRating {
  rating: 'Amazing' | 'Good' | 'Okay' | 'Tough';
  emoji: string;
  color: string;
}

interface EveningData {
  date: string;
  rating: DayRating;
  achievements: string[];
  improvements: string[];
  tomorrow: string[];
  gratitude: string;
  learnings: string;
  sleepTime: string;
}

const DAY_RATINGS: DayRating[] = [
  { rating: 'Amazing', emoji: '🌟', color: 'bg-green-500' },
  { rating: 'Good', emoji: '😊', color: 'bg-blue-500' },
  { rating: 'Okay', emoji: '😐', color: 'bg-yellow-500' },
  { rating: 'Tough', emoji: '💪', color: 'bg-red-500' },
];

const EVENING_QUOTES = [
  "Every day is a step forward. Be proud of yourself.",
  "Tomorrow is a fresh start. Leave today behind.",
  "Progress, not perfection. You're doing great.",
  "Rest well, wake up stronger.",
  "Your consistency will pay off. Keep going.",
];

export default function EveningJournal() {
  const [rating, setRating] = useState<DayRating | null>(null);
  const [achievements, setAchievements] = useState(['', '', '']);
  const [improvements, setImprovements] = useState(['', '']);
  const [tomorrow, setTomorrow] = useState(['', '', '']);
  const [gratitude, setGratitude] = useState('');
  const [learnings, setLearnings] = useState('');
  const [sleepTime, setSleepTime] = useState('23:00');
  const [isCompleted, setIsCompleted] = useState(false);
  const [quote] = useState(EVENING_QUOTES[Math.floor(Math.random() * EVENING_QUOTES.length)]);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const saved = localStorage.getItem(`evening-${today}`);
    if (saved) {
      const data: EveningData = JSON.parse(saved);
      setRating(data.rating);
      setAchievements(data.achievements);
      setImprovements(data.improvements);
      setTomorrow(data.tomorrow);
      setGratitude(data.gratitude);
      setLearnings(data.learnings);
      setSleepTime(data.sleepTime);
      setIsCompleted(true);
    }
  }, []);

  const handleSave = () => {
    if (!rating) return;

    const today = new Date().toISOString().split('T')[0];
    const data: EveningData = {
      date: today,
      rating,
      achievements,
      improvements,
      tomorrow,
      gratitude,
      learnings,
      sleepTime,
    };
    localStorage.setItem(`evening-${today}`, JSON.stringify(data));
    setIsCompleted(true);

    // XP Reward
    const currentXP = parseInt(localStorage.getItem('xp') || '0');
    localStorage.setItem('xp', String(currentXP + 30));

    // Celebration
    if (typeof window !== 'undefined' && (window as any).confetti) {
      (window as any).confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.7 },
        colors: ['#8b5cf6', '#a78bfa', '#c4b5fd'],
      });
    }
  };

  const handleReset = () => {
    setRating(null);
    setAchievements(['', '', '']);
    setImprovements(['', '']);
    setTomorrow(['', '', '']);
    setGratitude('');
    setLearnings('');
    setSleepTime('23:00');
    setIsCompleted(false);
  };

  if (isCompleted && rating) {
    return (
      <div className="animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="text-[10px] font-black uppercase tracking-[4px] text-purple-500 mb-1 block">
              Evening Journal ✅
            </span>
            <h2 className="text-2xl font-bold text-white tracking-tight">Good Night! 🌙</h2>
          </div>
        </div>

        <div className={`bg-gradient-to-br from-purple-500/20 to-blue-500/10 border border-purple-500/30 rounded-3xl p-6 mb-6`}>
          <div className="flex items-center gap-3 mb-4">
            <span className="text-4xl">{rating.emoji}</span>
            <div>
              <p className="text-sm font-bold text-white">Today was {rating.rating}</p>
              <p className="text-xs text-gray-400">Bedtime: {sleepTime}</p>
            </div>
          </div>

          <div className="space-y-3">
            {achievements.filter(Boolean).length > 0 && (
              <div>
                <p className="text-[10px] text-gray-500 mb-1">🏆 WINS</p>
                {achievements.filter(Boolean).map((a, i) => (
                  <p key={i} className="text-sm text-white">• {a}</p>
                ))}
              </div>
            )}

            {gratitude && (
              <div>
                <p className="text-[10px] text-gray-500 mb-1">🙏 GRATEFUL FOR</p>
                <p className="text-sm text-white">"{gratitude}"</p>
              </div>
            )}

            {tomorrow.filter(Boolean).length > 0 && (
              <div>
                <p className="text-[10px] text-gray-500 mb-1">📅 TOMORROW'S FOCUS</p>
                {tomorrow.filter(Boolean).map((t, i) => (
                  <p key={i} className="text-sm text-white">• {t}</p>
                ))}
              </div>
            )}
          </div>
        </div>

        <button
          onClick={handleReset}
          className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm text-gray-400 transition-all"
        >
          Edit Journal
        </button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <span className="text-[10px] font-black uppercase tracking-[4px] text-purple-500 mb-1 block">
            Evening Journal
          </span>
          <h2 className="text-2xl font-bold text-white tracking-tight">End Your Day Right</h2>
        </div>
      </div>

      {/* Daily Quote */}
      <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-4 mb-6">
        <p className="text-xs text-gray-500 mb-2">💭 Evening Reflection</p>
        <p className="text-sm text-white italic">"{quote}"</p>
      </div>

      {/* Day Rating */}
      <div className="mb-6">
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3">
          How was your day?
        </p>
        <div className="grid grid-cols-4 gap-2">
          {DAY_RATINGS.map((r) => (
            <button
              key={r.rating}
              onClick={() => setRating(r)}
              className={`p-3 rounded-xl border-2 transition-all flex flex-col items-center ${
                rating?.rating === r.rating
                  ? `${r.color} border-current`
                  : 'bg-white/[0.03] border-white/10'
              }`}
            >
              <span className="text-2xl">{r.emoji}</span>
              <p className="text-[10px] font-bold text-white mt-1">{r.rating}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Achievements */}
      <div className="mb-6">
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3">
          🏆 What did you accomplish today?
        </p>
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <input
              key={i}
              type="text"
              value={achievements[i]}
              onChange={(e) => {
                const newAchievements = [...achievements];
                newAchievements[i] = e.target.value;
                setAchievements(newAchievements);
              }}
              placeholder={`Win #${i + 1}`}
              className="w-full px-4 py-3 bg-white/[0.03] border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-green-500/50"
            />
          ))}
        </div>
      </div>

      {/* Improvements */}
      <div className="mb-6">
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3">
          📈 What could be better?
        </p>
        <div className="space-y-2">
          {[0, 1].map((i) => (
            <input
              key={i}
              type="text"
              value={improvements[i]}
              onChange={(e) => {
                const newImprovements = [...improvements];
                newImprovements[i] = e.target.value;
                setImprovements(newImprovements);
              }}
              placeholder={`Area to improve #${i + 1}`}
              className="w-full px-4 py-3 bg-white/[0.03] border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500/50"
            />
          ))}
        </div>
      </div>

      {/* Tomorrow's Focus */}
      <div className="mb-6">
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3">
          📅 What's the focus for tomorrow?
        </p>
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <input
              key={i}
              type="text"
              value={tomorrow[i]}
              onChange={(e) => {
                const newTomorrow = [...tomorrow];
                newTomorrow[i] = e.target.value;
                setTomorrow(newTomorrow);
              }}
              placeholder={`Priority #${i + 1}`}
              className="w-full px-4 py-3 bg-white/[0.03] border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50"
            />
          ))}
        </div>
      </div>

      {/* Gratitude */}
      <div className="mb-6">
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3">
          🙏 One thing you're grateful for today
        </p>
        <textarea
          value={gratitude}
          onChange={(e) => setGratitude(e.target.value)}
          placeholder="I'm grateful for..."
          rows={2}
          className="w-full px-4 py-3 bg-white/[0.03] border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 resize-none"
        />
      </div>

      {/* Key Learning */}
      <div className="mb-6">
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3">
          💡 What did you learn today?
        </p>
        <textarea
          value={learnings}
          onChange={(e) => setLearnings(e.target.value)}
          placeholder="Today I learned..."
          rows={2}
          className="w-full px-4 py-3 bg-white/[0.03] border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 resize-none"
        />
      </div>

      {/* Sleep Time */}
      <div className="mb-6">
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3">
          😴 Target bedtime
        </p>
        <input
          type="time"
          value={sleepTime}
          onChange={(e) => setSleepTime(e.target.value)}
          className="w-full px-4 py-3 bg-white/[0.03] border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-purple-500/50"
        />
      </div>

      {/* Save Button */}
      <button
        onClick={handleSave}
        disabled={!rating}
        className="w-full py-4 bg-gradient-to-r from-purple-500 to-blue-500 text-white font-black uppercase tracking-widest rounded-2xl shadow-lg shadow-purple-900/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
      >
        Save Journal & Rest 🌙 (+30 XP)
      </button>
    </div>
  );
}
