'use client';

import { useState, useEffect } from 'react';

interface Milestone {
  id: string;
  title: string;
  description: string;
  icon: string;
  condition: () => boolean;
  achieved: boolean;
  achievedDate?: string;
  xpReward: number;
}

export default function Milestones() {
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [showCelebration, setShowCelebration] = useState(false);
  const [newMilestone, setNewMilestone] = useState<Milestone | null>(null);

  useEffect(() => {
    // Check all milestones
    const allMilestones = getMilestones();
    const saved = localStorage.getItem('milestones');
    const achievedIds: string[] = saved ? JSON.parse(saved) : [];

    const updatedMilestones = allMilestones.map(m => ({
      ...m,
      achieved: achievedIds.includes(m.id),
      achievedDate: achievedIds.includes(m.id) ? localStorage.getItem(`milestone-${m.id}-date`) || undefined : undefined,
    }));

    // Check for newly achieved
    const newlyAchieved = updatedMilestones.filter(m => m.condition() && !m.achieved);
    if (newlyAchieved.length > 0 && saved) {
      // Trigger celebration for first new milestone
      setNewMilestone(newlyAchieved[0]);
      setShowCelebration(true);
    }

    setMilestones(updatedMilestones);
  }, []);

  const getMilestones = (): Milestone[] => [
    {
      id: 'first-task',
      title: 'First Steps',
      description: 'Complete your first task',
      icon: '🎯',
      condition: () => {
        const todos = JSON.parse(localStorage.getItem('habits-todos') || '[]');
        return todos.some((t: any) => t.isCompleted);
      },
      achieved: false,
      xpReward: 50,
    },
    {
      id: '10-tasks',
      title: 'Getting Started',
      description: 'Complete 10 tasks',
      icon: '📝',
      condition: () => {
        const todos = JSON.parse(localStorage.getItem('habits-todos') || '[]');
        return todos.filter((t: any) => t.isCompleted).length >= 10;
      },
      achieved: false,
      xpReward: 100,
    },
    {
      id: '50-tasks',
      title: 'Consistent Builder',
      description: 'Complete 50 tasks',
      icon: '🔥',
      condition: () => {
        const todos = JSON.parse(localStorage.getItem('habits-todos') || '[]');
        return todos.filter((t: any) => t.isCompleted).length >= 50;
      },
      achieved: false,
      xpReward: 200,
    },
    {
      id: '100-tasks',
      title: 'Century Club',
      description: 'Complete 100 tasks',
      icon: '💯',
      condition: () => {
        const todos = JSON.parse(localStorage.getItem('habits-todos') || '[]');
        return todos.filter((t: any) => t.isCompleted).length >= 100;
      },
      achieved: false,
      xpReward: 500,
    },
    {
      id: 'level-5',
      title: 'Rising Star',
      description: 'Reach Level 5',
      icon: '⭐',
      condition: () => {
        const xp = parseInt(localStorage.getItem('xp') || '0');
        return xp >= 2500;
      },
      achieved: false,
      xpReward: 100,
    },
    {
      id: 'level-10',
      title: 'Champion',
      description: 'Reach Level 10',
      icon: '🏆',
      condition: () => {
        const xp = parseInt(localStorage.getItem('xp') || '0');
        return xp >= 5000;
      },
      achieved: false,
      xpReward: 300,
    },
    {
      id: '7-day-streak',
      title: 'Week Warrior',
      description: '7 day task streak',
      icon: '🔥',
      condition: () => {
        // Simplified check
        const todos = JSON.parse(localStorage.getItem('habits-todos') || '[]');
        const completedDates = new Set(todos.filter((t: any) => t.isCompleted).map((t: any) => t.date));
        return completedDates.size >= 7;
      },
      achieved: false,
      xpReward: 200,
    },
    {
      id: '30-day-streak',
      title: 'Monthly Master',
      description: '30 day task streak',
      icon: '🌟',
      condition: () => {
        const todos = JSON.parse(localStorage.getItem('habits-todos') || '[]');
        const completedDates = new Set(todos.filter((t: any) => t.isCompleted).map((t: any) => t.date));
        return completedDates.size >= 30;
      },
      achieved: false,
      xpReward: 500,
    },
    {
      id: 'first-1000-xp',
      title: 'XP Hunter',
      description: 'Earn 1000 XP',
      icon: '💰',
      condition: () => {
        const xp = parseInt(localStorage.getItem('xp') || '0');
        return xp >= 1000;
      },
      achieved: false,
      xpReward: 100,
    },
    {
      id: 'namaz-streak-7',
      title: 'Faithful Week',
      description: 'Complete all namaz for 7 days',
      icon: '🕌',
      condition: () => {
        const namazLogs = JSON.parse(localStorage.getItem('namaz-logs') || '[]');
        const completeDays = namazLogs.filter((l: any) => {
          const prayers = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
          return prayers.every(p => l[p]);
        });
        return completeDays.length >= 7;
      },
      achieved: false,
      xpReward: 300,
    },
    {
      id: 'morning-routine-7',
      title: 'Morning Champion',
      description: 'Complete morning routine 7 days',
      icon: '🌅',
      condition: () => {
        let count = 0;
        for (let i = 0; i < 7; i++) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const key = d.toISOString().split('T')[0];
          if (localStorage.getItem(`morning-${key}`)) count++;
        }
        return count >= 7;
      },
      achieved: false,
      xpReward: 200,
    },
    {
      id: 'evening-journal-7',
      title: 'Reflective Soul',
      description: 'Complete evening journal 7 days',
      icon: '🌙',
      condition: () => {
        let count = 0;
        for (let i = 0; i < 7; i++) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const key = d.toISOString().split('T')[0];
          if (localStorage.getItem(`evening-${key}`)) count++;
        }
        return count >= 7;
      },
      achieved: false,
      xpReward: 200,
    },
  ];

  const handleClaimReward = (milestone: Milestone) => {
    if (milestone.achieved) return;

    // Mark as achieved
    const saved = localStorage.getItem('milestones') || '[]';
    const achievedIds = JSON.parse(saved);
    achievedIds.push(milestone.id);
    localStorage.setItem('milestones', JSON.stringify(achievedIds));
    localStorage.setItem(`milestone-${milestone.id}-date`, new Date().toISOString());

    // Award XP
    const currentXP = parseInt(localStorage.getItem('xp') || '0');
    localStorage.setItem('xp', String(currentXP + milestone.xpReward));

    // Update state
    setMilestones(milestones.map(m =>
      m.id === milestone.id
        ? { ...m, achieved: true, achievedDate: new Date().toISOString() }
        : m
    ));

    // Celebration
    if (typeof window !== 'undefined' && (window as any).confetti) {
      (window as any).confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#fbbf24', '#f59e0b', '#f97316', '#ef4444'],
      });
    }
  };

  const achievedCount = milestones.filter(m => m.achieved).length;
  const totalCount = milestones.length;

  return (
    <div className="animate-fade-in">
      {/* Celebration Modal */}
      {showCelebration && newMilestone && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-[400px] bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-2 border-yellow-500 rounded-3xl p-8 text-center animate-scale-in">
            <div className="text-6xl mb-4">{newMilestone.icon}</div>
            <h2 className="text-2xl font-black text-white mb-2">Achievement Unlocked!</h2>
            <p className="text-xl font-bold text-yellow-400 mb-4">{newMilestone.title}</p>
            <p className="text-sm text-gray-400 mb-6">{newMilestone.description}</p>
            <div className="bg-yellow-500/20 rounded-xl p-4 mb-6">
              <p className="text-lg font-bold text-yellow-400">+{newMilestone.xpReward} XP</p>
            </div>
            <button
              onClick={() => setShowCelebration(false)}
              className="w-full py-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-black uppercase tracking-widest rounded-xl"
            >
              Awesome! 🎉
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <span className="text-[10px] font-black uppercase tracking-[4px] text-yellow-500 mb-1 block">
            Achievements
          </span>
          <h2 className="text-2xl font-bold text-white tracking-tight">Milestones 🏆</h2>
        </div>
        <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-2xl px-4 py-2">
          <p className="text-[10px] text-gray-500">UNLOCKED</p>
          <p className="text-xl font-black text-yellow-400">{achievedCount}/{totalCount}</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex items-center gap-3">
          <div className="flex-1 h-3 bg-black rounded-full overflow-hidden border border-white/5">
            <div
              className="h-full bg-gradient-to-r from-yellow-500 to-orange-500 transition-all"
              style={{ width: `${(achievedCount / totalCount) * 100}%` }}
            />
          </div>
          <span className="text-xs font-bold text-yellow-400">{Math.round((achievedCount / totalCount) * 100)}%</span>
        </div>
      </div>

      {/* Milestones Grid */}
      <div className="grid grid-cols-1 gap-3">
        {milestones.map((milestone) => (
          <div
            key={milestone.id}
            className={`p-4 rounded-2xl border-2 transition-all ${
              milestone.achieved
                ? 'bg-gradient-to-r from-yellow-500/20 to-orange-500/10 border-yellow-500'
                : milestone.condition()
                  ? 'bg-green-500/10 border-green-500 animate-pulse'
                  : 'bg-white/[0.03] border-white/10'
            }`}
          >
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl ${
                milestone.achieved
                  ? 'bg-yellow-500'
                  : milestone.condition()
                    ? 'bg-green-500'
                    : 'bg-white/5'
              }`}>
                {milestone.achieved ? '🏆' : milestone.icon}
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-white">{milestone.title}</p>
                <p className="text-[10px] text-gray-500">{milestone.description}</p>
                {milestone.achieved && milestone.achievedDate && (
                  <p className="text-[8px] text-yellow-400 mt-1">
                    Achieived {new Date(milestone.achievedDate).toLocaleDateString()}
                  </p>
                )}
              </div>
              <div className="text-right">
                {milestone.achieved ? (
                  <span className="text-[10px] text-yellow-400 font-bold">✓ Done</span>
                ) : milestone.condition() ? (
                  <button
                    onClick={() => handleClaimReward(milestone)}
                    className="px-4 py-2 bg-green-500 text-white text-[10px] font-bold uppercase tracking-wider rounded-xl shadow-lg hover:bg-green-600 transition-all"
                  >
                    Claim +{milestone.xpReward} XP
                  </button>
                ) : (
                  <span className="text-[10px] text-gray-600 font-bold">Locked</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
