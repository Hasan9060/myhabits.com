'use client';

import { useState, useEffect } from 'react';

interface EnergyLevel {
  level: 'Low' | 'Medium' | 'High';
  emoji: string;
  color: string;
}

interface MorningData {
  date: string;
  energy: EnergyLevel;
  mood: string;
  topPriorities: string[];
  gratitude: string;
  intention: string;
}

const ENERGY_LEVELS: EnergyLevel[] = [
  { level: 'Low', emoji: '😴', color: 'bg-blue-500' },
  { level: 'Medium', emoji: '😊', color: 'bg-yellow-500' },
  { level: 'High', emoji: '⚡', color: 'bg-green-500' },
];

const MOODS = [
  '🙌 Grateful', '💪 Motivated', '😌 Calm',
  '🤔 Thoughtful', '😌 Peaceful', '🔥 Focused'
];

const MORNING_QUOTES = [
  "Every day is a new opportunity to grow.",
  "Your future is created by what you do today.",
  "Small steps lead to big changes.",
  "Be better than you were yesterday.",
  "Focus on progress, not perfection.",
  "Discipline is freedom.",
];

export default function MorningDashboard() {
  const [energy, setEnergy] = useState<EnergyLevel>(ENERGY_LEVELS[1]);
  const [mood, setMood] = useState('');
  const [priorities, setPriorities] = useState(['', '', '']);
  const [gratitude, setGratitude] = useState('');
  const [intention, setIntention] = useState('');
  const [isCompleted, setIsCompleted] = useState(false);
  const [quote] = useState(MORNING_QUOTES[Math.floor(Math.random() * MORNING_QUOTES.length)]);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const saved = localStorage.getItem(`morning-${today}`);
    if (saved) {
      const data: MorningData = JSON.parse(saved);
      setEnergy(data.energy);
      setMood(data.mood);
      setPriorities(data.topPriorities);
      setGratitude(data.gratitude);
      setIntention(data.intention);
      setIsCompleted(true);
    }
  }, []);

  const handleSave = () => {
    const today = new Date().toISOString().split('T')[0];
    const data: MorningData = {
      date: today,
      energy,
      mood,
      topPriorities: priorities,
      gratitude,
      intention,
    };
    localStorage.setItem(`morning-${today}`, JSON.stringify(data));
    setIsCompleted(true);

    // XP Reward
    const currentXP = parseInt(localStorage.getItem('xp') || '0');
    localStorage.setItem('xp', String(currentXP + 20));

    // Celebration
    if (typeof window !== 'undefined' && (window as any).confetti) {
      (window as any).confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#fbbf24', '#f59e0b', '#f97316'],
      });
    }
  };

  const handleReset = () => {
    setEnergy(ENERGY_LEVELS[1]);
    setMood('');
    setPriorities(['', '', '']);
    setGratitude('');
    setIntention('');
    setIsCompleted(false);
  };

  if (isCompleted) {
    return (
      <div className="animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="text-[10px] font-black uppercase tracking-[4px] text-orange-500 mb-1 block">
              Morning Routine ✅
            </span>
            <h2 className="text-2xl font-bold text-white tracking-tight">Great Start!</h2>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500/20 to-yellow-500/10 border border-orange-500/30 rounded-3xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-4xl">{energy.emoji}</span>
            <div>
              <p className="text-sm font-bold text-white">Energy Level: {energy.level}</p>
              <p className="text-xs text-gray-400">Mood: {mood}</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <p className="text-[10px] text-gray-500 mb-1">TOP 3 PRIORITIES</p>
              {priorities.filter(Boolean).map((p, i) => (
                <p key={i} className="text-sm text-white flex items-center gap-2">
                  <span className="text-orange-400">{i + 1}.</span> {p}
                </p>
              ))}
            </div>

            {gratitude && (
              <div>
                <p className="text-[10px] text-gray-500 mb-1">GRATITUDE</p>
                <p className="text-sm text-white">"{gratitude}"</p>
              </div>
            )}

            {intention && (
              <div>
                <p className="text-[10px] text-gray-500 mb-1">TODAY'S INTENTION</p>
                <p className="text-sm text-white">"{intention}"</p>
              </div>
            )}
          </div>
        </div>

        <button
          onClick={handleReset}
          className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm text-gray-400 transition-all"
        >
          Edit Morning Routine
        </button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <span className="text-[10px] font-black uppercase tracking-[4px] text-orange-500 mb-1 block">
            Morning Routine
          </span>
          <h2 className="text-2xl font-bold text-white tracking-tight">Start Your Day</h2>
        </div>
      </div>

      {/* Daily Quote */}
      <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-4 mb-6">
        <p className="text-xs text-gray-500 mb-2">💡 Daily Inspiration</p>
        <p className="text-sm text-white italic">"{quote}"</p>
      </div>

      {/* Energy Level */}
      <div className="mb-6">
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3">
          How's your energy today?
        </p>
        <div className="grid grid-cols-3 gap-3">
          {ENERGY_LEVELS.map((level) => (
            <button
              key={level.level}
              onClick={() => setEnergy(level)}
              className={`p-4 rounded-2xl border-2 transition-all ${
                energy.level === level.level
                  ? `${level.color} border-current`
                  : 'bg-white/[0.03] border-white/10'
              }`}
            >
              <span className="text-3xl">{level.emoji}</span>
              <p className="text-xs font-bold text-white mt-1">{level.level}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Mood */}
      <div className="mb-6">
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3">
          How are you feeling?
        </p>
        <div className="flex flex-wrap gap-2">
          {MOODS.map((m) => (
            <button
              key={m}
              onClick={() => setMood(m)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                mood === m
                  ? 'bg-purple-500/30 text-purple-300 border border-purple-500/50'
                  : 'bg-white/[0.03] text-white/70 hover:bg-white/5'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Top 3 Priorities */}
      <div className="mb-6">
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3">
          🎯 Top 3 Priorities for Today
        </p>
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <span className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold ${
                i === 0 ? 'bg-red-500/30 text-red-400' :
                i === 1 ? 'bg-yellow-500/30 text-yellow-400' :
                'bg-green-500/30 text-green-400'
              }`}>
                {i + 1}
              </span>
              <input
                type="text"
                value={priorities[i]}
                onChange={(e) => {
                  const newPriorities = [...priorities];
                  newPriorities[i] = e.target.value;
                  setPriorities(newPriorities);
                }}
                placeholder={`Priority #${i + 1}`}
                className="flex-1 px-4 py-3 bg-white/[0.03] border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Gratitude */}
      <div className="mb-6">
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3">
          🙏 What are you grateful for?
        </p>
        <textarea
          value={gratitude}
          onChange={(e) => setGratitude(e.target.value)}
          placeholder="I'm grateful for..."
          rows={2}
          className="w-full px-4 py-3 bg-white/[0.03] border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 resize-none"
        />
      </div>

      {/* Today's Intention */}
      <div className="mb-6">
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3">
          🎯 What's your intention for today?
        </p>
        <input
          type="text"
          value={intention}
          onChange={(e) => setIntention(e.target.value)}
          placeholder="Today I will..."
          className="w-full px-4 py-3 bg-white/[0.03] border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50"
        />
      </div>

      {/* Save Button */}
      <button
        onClick={handleSave}
        disabled={!mood || !priorities.some(Boolean)}
        className="w-full py-4 bg-gradient-to-r from-orange-500 to-yellow-500 text-white font-black uppercase tracking-widest rounded-2xl shadow-lg shadow-orange-900/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
      >
        Start Day ✨ (+20 XP)
      </button>
    </div>
  );
}
