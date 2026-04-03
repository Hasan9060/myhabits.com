'use client';

import { useState, useEffect } from 'react';

interface WeeklyGoal {
  id: string;
  title: string;
  category: 'health' | 'career' | 'personal' | 'spiritual';
  completed: boolean;
}

interface WeeklyPlan {
  week: string;
  goals: WeeklyGoal[];
  wins: string[];
  improvements: string[];
  notes: string;
}

const CATEGORIES = {
  health: { label: 'Health', emoji: '💪', color: 'bg-green-500' },
  career: { label: 'Career', emoji: '💼', color: 'bg-blue-500' },
  personal: { label: 'Personal', emoji: '🎯', color: 'bg-purple-500' },
  spiritual: { label: 'Spiritual', emoji: '🕌', color: 'bg-orange-500' },
};

export default function WeeklyPlanner() {
  const [currentWeek, setCurrentWeek] = useState('');
  const [goals, setGoals] = useState<WeeklyGoal[]>([]);
  const [wins, setWins] = useState(['', '', '']);
  const [improvements, setImprovements] = useState(['', '']);
  const [notes, setNotes] = useState('');
  const [isSunday, setIsSunday] = useState(false);
  const [planCompleted, setPlanCompleted] = useState(false);

  useEffect(() => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    setIsSunday(dayOfWeek === 0);

    // Get current week identifier
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - dayOfWeek);
    const weekKey = weekStart.toISOString().split('T')[0];
    setCurrentWeek(weekKey);

    // Load existing plan
    const saved = localStorage.getItem(`weekly-${weekKey}`);
    if (saved) {
      const plan: WeeklyPlan = JSON.parse(saved);
      setGoals(plan.goals);
      setWins(plan.wins);
      setImprovements(plan.improvements);
      setNotes(plan.notes);
      setPlanCompleted(true);
    } else {
      // Initialize default goals
      setGoals([
        { id: '1', title: '', category: 'health', completed: false },
        { id: '2', title: '', category: 'career', completed: false },
        { id: '3', title: '', category: 'personal', completed: false },
        { id: '4', title: '', category: 'spiritual', completed: false },
      ]);
    }
  }, []);

  const savePlan = () => {
    const plan: WeeklyPlan = {
      week: currentWeek,
      goals,
      wins: wins.filter(Boolean),
      improvements: improvements.filter(Boolean),
      notes,
    };
    localStorage.setItem(`weekly-${currentWeek}`, JSON.stringify(plan));
    setPlanCompleted(true);

    // XP reward
    const currentXP = parseInt(localStorage.getItem('xp') || '0');
    localStorage.setItem('xp', String(currentXP + 50));

    if (typeof window !== 'undefined' && (window as any).confetti) {
      (window as any).confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.7 },
      });
    }
  };

  const toggleGoal = (id: string) => {
    setGoals(goals.map(g => g.id === id ? { ...g, completed: !g.completed } : g));
  };

  const updateGoalTitle = (id: string, title: string) => {
    setGoals(goals.map(g => g.id === id ? { ...g, title } : g));
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <span className="text-[10px] font-black uppercase tracking-[4px] text-blue-500 mb-1 block">
            Weekly Planning
          </span>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            {isSunday ? 'Sunday Review 📅' : 'Weekly Plan 🎯'}
          </h2>
        </div>
      </div>

      {!isSunday && !planCompleted && (
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-2xl p-4 mb-6">
          <p className="text-sm text-blue-300">
            📅 Come back on Sunday to review your week!
          </p>
        </div>
      )}

      {/* Week Progress */}
      <div className="grid grid-cols-7 gap-2 mb-6">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => {
          const isToday = new Date().getDay() === i;
          const isPast = i < new Date().getDay();
          return (
            <div
              key={day}
              className={`text-center p-2 rounded-xl transition-all ${
                isToday
                  ? 'bg-purple-500/30 border border-purple-500'
                  : isPast
                    ? 'bg-white/[0.02]'
                    : 'bg-white/[0.05]'
              }`}
            >
              <p className="text-[10px] text-gray-500">{day}</p>
            </div>
          );
        })}
      </div>

      {/* Weekly Goals */}
      <div className="mb-6">
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3">
          🎯 This Week's Focus
        </p>
        <div className="space-y-2">
          {goals.map((goal) => {
            const cat = CATEGORIES[goal.category];
            return (
              <div key={goal.id} className="flex items-center gap-3 p-3 bg-white/[0.03] rounded-xl">
                <button
                  onClick={() => toggleGoal(goal.id)}
                  className={`w-6 h-6 rounded-lg border-2 transition-all ${
                    goal.completed
                      ? 'bg-green-500 border-green-500'
                      : 'border-white/20'
                  }`}
                >
                  {goal.completed && (
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>
                <div className={`w-8 h-8 rounded-lg ${cat.color} flex items-center justify-center text-sm`}>
                  {cat.emoji}
                </div>
                <input
                  type="text"
                  value={goal.title}
                  onChange={(e) => updateGoalTitle(goal.id, e.target.value)}
                  placeholder={`${cat.label} goal`}
                  className="flex-1 bg-transparent text-sm text-white placeholder-gray-600 focus:outline-none"
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Sunday Review Section */}
      {isSunday && (
        <>
          <div className="mb-6">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3">
              🏆 This Week's Wins
            </p>
            <div className="space-y-2">
              {[0, 1, 2].map((i) => (
                <input
                  key={i}
                  type="text"
                  value={wins[i]}
                  onChange={(e) => {
                    const newWins = [...wins];
                    newWins[i] = e.target.value;
                    setWins(newWins);
                  }}
                  placeholder={`Win #${i + 1}`}
                  className="w-full px-4 py-3 bg-green-500/10 border border-green-500/20 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-green-500/50"
                />
              ))}
            </div>
          </div>

          <div className="mb-6">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3">
              📈 Areas to Improve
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
                  placeholder={`Improvement #${i + 1}`}
                  className="w-full px-4 py-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500/50"
                />
              ))}
            </div>
          </div>
        </>
      )}

      {/* Notes */}
      <div className="mb-6">
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3">
          📝 Weekly Notes
        </p>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Any thoughts for the week..."
          rows={3}
          className="w-full px-4 py-3 bg-white/[0.03] border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 resize-none"
        />
      </div>

      {/* Save Button */}
      <button
        onClick={savePlan}
        className="w-full py-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-black uppercase tracking-widest rounded-2xl shadow-lg shadow-blue-900/30 transition-all active:scale-95"
      >
        {isSunday ? 'Save Weekly Review (+50 XP)' : 'Save Weekly Plan (+50 XP)'}
      </button>

      {planCompleted && (
        <p className="text-center text-[10px] text-green-400 mt-3">
          ✨ Weekly plan saved! Come back next Sunday.
        </p>
      )}
    </div>
  );
}
