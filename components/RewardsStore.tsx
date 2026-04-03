'use client';

import { useState, useEffect } from 'react';

interface Reward {
  id: string;
  title: string;
  description: string;
  cost: number;
  icon: string;
  color: string;
  category: 'quick' | 'treat' | 'big';
}

const REWARDS: Reward[] = [
  // Quick Rewards
  {
    id: 'skip-task',
    title: 'Skip 1 Small Task',
    description: 'Skip one non-essential task guilt-free',
    cost: 500,
    icon: '⏭️',
    color: 'bg-blue-500',
    category: 'quick'
  },
  {
    id: '5min-break',
    title: '5 Minute Bonus',
    description: 'Take a 5-minute break anytime',
    cost: 300,
    icon: '☕',
    color: 'bg-green-500',
    category: 'quick'
  },
  {
    id: 'late-start',
    title: 'Start 30min Late',
    description: 'Begin your day 30 minutes later',
    cost: 400,
    icon: '⏰',
    color: 'bg-yellow-500',
    category: 'quick'
  },

  // Treats
  {
    id: 'favorite-meal',
    title: 'Favorite Meal',
    description: 'Enjoy your favorite food guilt-free',
    cost: 1000,
    icon: '🍕',
    color: 'bg-orange-500',
    category: 'treat'
  },
  {
    id: 'gaming-hour',
    title: '1 Hour Gaming',
    description: 'Play games for 1 hour without guilt',
    cost: 800,
    icon: '🎮',
    color: 'bg-purple-500',
    category: 'treat'
  },
  {
    id: 'movie-night',
    title: 'Movie Night',
    description: 'Watch a movie or series guilt-free',
    cost: 1200,
    icon: '🎬',
    color: 'bg-red-500',
    category: 'treat'
  },
  {
    id: 'social-media',
    title: 'Social Media Hour',
    description: '1 hour of scrolling without limits',
    cost: 600,
    icon: '📱',
    color: 'bg-pink-500',
    category: 'treat'
  },

  // Big Rewards
  {
    id: 'day-off',
    title: 'Day Off Routine',
    description: 'Skip all non-essential tasks for a day',
    cost: 3000,
    icon: '🏖️',
    color: 'bg-cyan-500',
    category: 'big'
  },
  {
    id: 'cheat-day',
    title: 'Full Cheat Day',
    description: 'Eat whatever you want all day',
    cost: 2500,
    icon: '🍰',
    color: 'bg-amber-500',
    category: 'big'
  },
  {
    id: 'buy-anything',
    title: 'Buy Something',
    description: 'Purchase something you\'ve been wanting',
    cost: 5000,
    icon: '🛍️',
    color: 'bg-rose-500',
    category: 'big'
  },
];

export default function RewardsStore() {
  const [xp, setXp] = useState(0);
  const [redeemedRewards, setRedeemedRewards] = useState<string[]>([]);
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    const savedXP = localStorage.getItem('xp');
    if (savedXP) setXp(parseInt(savedXP));

    const savedRedeemed = localStorage.getItem('redeemed-rewards');
    if (savedRedeemed) setRedeemedRewards(JSON.parse(savedRedeemed));
  }, []);

  const handleRedeem = (reward: Reward) => {
    setSelectedReward(reward);
    setShowConfirm(true);
  };

  const confirmRedeem = () => {
    if (!selectedReward || xp < selectedReward.cost) return;

    const newXP = xp - selectedReward.cost;
    localStorage.setItem('xp', String(newXP));
    setXp(newXP);

    const newRedeemed = [...redeemedRewards, selectedReward.id];
    localStorage.setItem('redeemed-rewards', JSON.stringify(newRedeemed));
    setRedeemedRewards(newRedeemed);

    // Record in history
    const history = JSON.parse(localStorage.getItem('rewards-history') || '[]');
    history.unshift({
      id: Date.now().toString(),
      reward: selectedReward,
      date: new Date().toISOString(),
    });
    localStorage.setItem('rewards-history', JSON.stringify(history.slice(0, 50)));

    setShowConfirm(false);
    setSelectedReward(null);

    // Celebration
    if (typeof window !== 'undefined' && (window as any).confetti) {
      (window as any).confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.7 },
        colors: ['#fbbf24', '#f59e0b', '#f97316'],
      });
    }
  };

  const quickRewards = REWARDS.filter(r => r.category === 'quick');
  const treatRewards = REWARDS.filter(r => r.category === 'treat');
  const bigRewards = REWARDS.filter(r => r.category === 'big');

  return (
    <div className="animate-fade-in">
      {/* Header with XP */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <span className="text-[10px] font-black uppercase tracking-[4px] text-yellow-500 mb-1 block">
            Rewards Store
          </span>
          <h2 className="text-2xl font-bold text-white tracking-tight">Spend Your XP 🪙</h2>
        </div>
        <div className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 rounded-2xl px-4 py-2">
          <p className="text-[10px] text-gray-500">YOUR XP</p>
          <p className="text-2xl font-black text-yellow-400">{xp}</p>
        </div>
      </div>

      {/* Quick Rewards */}
      <div className="mb-8">
        <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <span className="text-lg">⚡</span> Quick Rewards
        </h3>
        <div className="grid grid-cols-1 gap-3">
          {quickRewards.map((reward) => {
            const canAfford = xp >= reward.cost;
            const isRedeemed = redeemedRewards.includes(reward.id);

            return (
              <div
                key={reward.id}
                className={`p-4 rounded-2xl border transition-all ${
                  isRedeemed
                    ? 'bg-green-500/10 border-green-500/30'
                    : canAfford
                      ? 'bg-white/[0.03] border-white/5 hover:border-yellow-500/30 cursor-pointer'
                      : 'bg-white/[0.02] border-white/5 opacity-50'
                }`}
                onClick={() => canAfford && !isRedeemed && handleRedeem(reward)}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl ${reward.color} flex items-center justify-center text-2xl`}>
                    {reward.icon}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-white">{reward.title}</p>
                    <p className="text-[10px] text-gray-500">{reward.description}</p>
                  </div>
                  <div className="text-right">
                    {isRedeemed ? (
                      <span className="text-[10px] text-green-400 font-bold">✓ Redeemed</span>
                    ) : (
                      <span className={`text-sm font-bold ${canAfford ? 'text-yellow-400' : 'text-gray-600'}`}>
                        {reward.cost} XP
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Treats */}
      <div className="mb-8">
        <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <span className="text-lg">🎁</span> Treats
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {treatRewards.map((reward) => {
            const canAfford = xp >= reward.cost;
            const isRedeemed = redeemedRewards.includes(reward.id);

            return (
              <div
                key={reward.id}
                className={`p-4 rounded-2xl border transition-all ${
                  isRedeemed
                    ? 'bg-green-500/10 border-green-500/30'
                    : canAfford
                      ? 'bg-white/[0.03] border-white/5 hover:border-yellow-500/30 cursor-pointer'
                      : 'bg-white/[0.02] border-white/5 opacity-50'
                }`}
                onClick={() => canAfford && !isRedeemed && handleRedeem(reward)}
              >
                <div className="text-center">
                  <div className={`w-12 h-12 rounded-xl ${reward.color} flex items-center justify-center text-2xl mx-auto mb-2`}>
                    {reward.icon}
                  </div>
                  <p className="text-xs font-bold text-white mb-1">{reward.title}</p>
                  <p className="text-[10px] text-gray-600 mb-2">{reward.description}</p>
                  {isRedeemed ? (
                    <span className="text-[10px] text-green-400 font-bold">✓ Redeemed</span>
                  ) : (
                    <span className={`text-sm font-bold ${canAfford ? 'text-yellow-400' : 'text-gray-600'}`}>
                      {reward.cost} XP
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Big Rewards */}
      <div>
        <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <span className="text-lg">🏆</span> Big Rewards
        </h3>
        <div className="grid grid-cols-1 gap-3">
          {bigRewards.map((reward) => {
            const canAfford = xp >= reward.cost;
            const isRedeemed = redeemedRewards.includes(reward.id);

            return (
              <div
                key={reward.id}
                className={`p-4 rounded-2xl border-2 transition-all ${
                  isRedeemed
                    ? 'bg-green-500/10 border-green-500'
                    : canAfford
                      ? 'bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-500/30 hover:border-yellow-500/50 cursor-pointer'
                      : 'bg-white/[0.02] border-white/5 opacity-50'
                }`}
                onClick={() => canAfford && !isRedeemed && handleRedeem(reward)}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-16 h-16 rounded-2xl ${reward.color} flex items-center justify-center text-3xl`}>
                    {reward.icon}
                  </div>
                  <div className="flex-1">
                    <p className="text-base font-bold text-white">{reward.title}</p>
                    <p className="text-xs text-gray-400 mb-1">{reward.description}</p>
                  </div>
                  <div className="text-right">
                    {isRedeemed ? (
                      <span className="text-xs text-green-400 font-bold">✓ Redeemed</span>
                    ) : (
                      <>
                        <p className={`text-xl font-black ${canAfford ? 'text-yellow-400' : 'text-gray-600'}`}>
                          {reward.cost}
                        </p>
                        <p className="text-[10px] text-gray-600">XP</p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Redeem Confirmation Modal */}
      {showConfirm && selectedReward && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-[400px] bg-[#09090b] rounded-3xl overflow-hidden shadow-2xl animate-scale-in">
            <div className={`p-6 ${selectedReward.color} bg-opacity-20`}>
              <div className={`w-16 h-16 rounded-2xl ${selectedReward.color} flex items-center justify-center text-3xl mx-auto mb-4`}>
                {selectedReward.icon}
              </div>
              <h3 className="text-xl font-bold text-white text-center">{selectedReward.title}</h3>
              <p className="text-sm text-gray-400 text-center mt-1">{selectedReward.description}</p>
            </div>
            <div className="p-6">
              <div className="flex items-center justify-center gap-3 mb-6">
                <p className="text-gray-500">Cost:</p>
                <p className="text-2xl font-black text-yellow-400">{selectedReward.cost} XP</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowConfirm(false)}
                  className="flex-1 py-3 bg-white/5 text-gray-400 text-[10px] font-black uppercase tracking-widest rounded-xl"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmRedeem}
                  className="flex-1 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg"
                >
                  Redeem Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
