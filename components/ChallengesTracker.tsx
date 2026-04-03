'use client';

import { useState, useEffect } from 'react';
import { Challenge } from '@/types/todo';
import { todoStorage } from '@/lib/storage';

export default function ChallengesTracker() {
    const [challenges, setChallenges] = useState<Challenge[]>([]);
    const [isAdding, setIsAdding] = useState(false);
    const [newChallenge, setNewChallenge] = useState({ title: '', days: '30' });

    useEffect(() => {
        setChallenges(todoStorage.getChallenges());
    }, []);

    const handleAddChallenge = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newChallenge.title.trim()) return;

        const challenge: Challenge = {
            id: Date.now().toString(),
            title: newChallenge.title,
            startDate: new Date().toISOString().split('T')[0],
            days: parseInt(newChallenge.days) || 30,
            completedDays: []
        };

        todoStorage.addChallenge(challenge);
        setChallenges(todoStorage.getChallenges());
        setNewChallenge({ title: '', days: '30' });
        setIsAdding(false);
    };

    const toggleDayCompletion = (id: string, date: string) => {
        const challenge = challenges.find(c => c.id === id);
        if (!challenge) return;

        let updatedCompletedDays;
        if (challenge.completedDays.includes(date)) {
            updatedCompletedDays = challenge.completedDays.filter(d => d !== date);
        } else {
            updatedCompletedDays = [...challenge.completedDays, date];
        }

        const updatedChallenge = { ...challenge, completedDays: updatedCompletedDays };
        todoStorage.updateChallenge(updatedChallenge);
        setChallenges(todoStorage.getChallenges());
    };

    const handleDeleteChallenge = (id: string) => {
        todoStorage.deleteChallenge(id);
        setChallenges(todoStorage.getChallenges());
    };

    // Calculate actual streak (consecutive days)
    const calculateStreak = (challenge: Challenge) => {
        let streak = 0;
        const today = new Date();

        for (let i = 0; i < 365; i++) {
            const d = new Date(today);
            d.setDate(d.getDate() - i);
            const dateKey = d.toISOString().split('T')[0];

            // Check if this day is before challenge start date
            if (dateKey < challenge.startDate) break;

            if (challenge.completedDays.includes(dateKey)) {
                streak++;
            } else if (i === 0) {
                // Today not completed yet - don't break streak
            } else {
                break;
            }
        }
        return streak;
    };

    // Get last 7 days progress for chart
    const getWeeklyProgress = (challenge: Challenge) => {
        const weekData = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateKey = d.toISOString().split('T')[0];
            weekData.push({
                day: d.toLocaleDateString('en-US', { weekday: 'short' }),
                completed: challenge.completedDays.includes(dateKey) ? 1 : 0
            });
        }
        return weekData;
    };

    const today = new Date().toISOString().split('T')[0];

    return (
        <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <span className="text-[10px] font-black uppercase tracking-[4px] text-orange-500 mb-1 block">Commitment</span>
                    <h2 className="text-2xl font-bold text-white tracking-tight">Challenges</h2>
                </div>
                <button
                    onClick={() => setIsAdding(true)}
                    className="w-12 h-12 bg-orange-600 rounded-2xl flex items-center justify-center text-white shadow-lg active:scale-95 transition-all outline-none"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
                </button>
            </div>

            {isAdding && (
                <form onSubmit={handleAddChallenge} className="mb-8 p-6 bg-white/[0.03] backdrop-blur-xl border border-orange-500/30 rounded-3xl animate-slide-down">
                    <div className="mb-4">
                        <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 ml-1">Challenge Title</label>
                        <input
                            type="text"
                            value={newChallenge.title}
                            onChange={(e) => setNewChallenge({ ...newChallenge, title: e.target.value })}
                            placeholder="e.g., No Movie, No Drinking..."
                            className="w-full px-5 py-4 bg-black/40 border border-white/5 rounded-2xl text-[15px] text-white focus:outline-none focus:border-orange-500 transition-all font-medium"
                            autoFocus
                        />
                    </div>
                    <div className="mb-6">
                        <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 ml-1">Target Days</label>
                        <input
                            type="number"
                            value={newChallenge.days}
                            onChange={(e) => setNewChallenge({ ...newChallenge, days: e.target.value })}
                            className="w-full px-5 py-4 bg-black/40 border border-white/5 rounded-2xl text-[15px] text-white focus:outline-none focus:border-orange-500 transition-all font-medium"
                        />
                    </div>
                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={() => setIsAdding(false)}
                            className="flex-1 py-4 bg-white/5 text-gray-400 text-[10px] font-black uppercase tracking-widest rounded-2xl"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="flex-1 py-4 bg-orange-600 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl shadow-lg shadow-orange-900/40"
                        >
                            Start Now
                        </button>
                    </div>
                </form>
            )}

            {challenges.length === 0 ? (
                <div className="text-center py-16 px-8 bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-3xl">
                    <div className="w-16 h-16 bg-orange-500/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-orange-500/10">
                        <svg className="w-8 h-8 text-orange-500/50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    </div>
                    <p className="text-gray-500 text-sm font-semibold max-w-[200px] mx-auto">No active challenges. Push your limits today!</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {challenges.map((challenge) => {
                        const isTodayCompleted = challenge.completedDays.includes(today);
                        const progress = (challenge.completedDays.length / challenge.days) * 100;
                        const streak = calculateStreak(challenge);
                        const weeklyProgress = getWeeklyProgress(challenge);

                        return (
                            <div key={challenge.id} className="bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-[32px] p-6 group">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex-1">
                                        <h3 className="text-lg font-bold text-white mb-2">{challenge.title}</h3>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="text-[9px] font-bold text-orange-500 uppercase tracking-widest bg-orange-500/10 px-2 py-1 rounded-md">
                                                {challenge.completedDays.length} / {challenge.days} Days
                                            </span>
                                            <span className="text-[9px] font-bold text-orange-400 uppercase tracking-widest bg-gradient-to-r from-orange-500/20 to-yellow-500/20 px-2 py-1 rounded-md border border-orange-500/30">
                                                {streak} Day Streak 🔥
                                            </span>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleDeleteChallenge(challenge.id)}
                                        className="opacity-0 group-hover:opacity-100 w-8 h-8 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center transition-opacity"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                    </button>
                                </div>

                                <div className="flex items-center gap-3 mb-4">
                                    <div className="flex-1 h-2 bg-black rounded-full overflow-hidden border border-white/5">
                                        <div
                                            className="h-full bg-gradient-to-r from-orange-600 to-red-600 transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(234,88,12,0.3)]"
                                            style={{ width: `${progress}%` }}
                                        />
                                    </div>
                                    <span className="text-[10px] font-black text-white">{Math.round(progress)}%</span>
                                </div>

                                {/* Weekly Chart */}
                                <div className="mb-4 p-3 bg-white/[0.02] rounded-xl border border-white/5">
                                    <div className="flex items-end justify-between gap-1 h-14">
                                        {weeklyProgress.map((day, idx) => {
                                            const isToday = idx === 6;
                                            return (
                                                <div key={day.day} className="flex flex-col items-center gap-0.5 flex-1">
                                                    <div className="relative w-full flex flex-col justify-end h-10">
                                                        <div
                                                            className={`w-full rounded-t-md transition-all duration-300 ${
                                                                day.completed
                                                                    ? 'bg-gradient-to-t from-orange-600 to-yellow-500'
                                                                    : 'bg-white/5'
                                                            } ${isToday ? 'ring-1 ring-orange-500/50' : ''}`}
                                                            style={{ height: day.completed ? '100%' : '20%' }}
                                                        />
                                                    </div>
                                                    <span className={`text-[7px] font-medium ${isToday ? 'text-orange-400' : 'text-gray-600'}`}>
                                                        {day.day}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                                    <span className="text-[9px] font-bold text-gray-500">
                                        {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                    </span>

                                    <button
                                        onClick={() => toggleDayCompletion(challenge.id, today)}
                                        className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all active:scale-95 ${isTodayCompleted
                                            ? 'bg-green-500/10 text-green-500 border border-green-500/20'
                                            : 'bg-orange-600 text-white shadow-lg shadow-orange-900/30'
                                            }`}
                                    >
                                        {isTodayCompleted ? 'Done ✅' : 'Check In'}
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            <div className="mt-12 text-center pb-8">
                <p className="text-[11px] text-gray-600 font-bold uppercase tracking-widest">
                    Discipline is the bridge between goals and accomplishment.
                </p>
            </div>
        </div>
    );
}
