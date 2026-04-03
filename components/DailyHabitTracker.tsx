'use client';

import { useState, useEffect } from 'react';
import { DailyHabit } from '@/types/todo';
import { todoStorage } from '@/lib/storage';

export default function DailyHabitTracker() {
    const [habits, setHabits] = useState<DailyHabit[]>([]);
    const [newHabitTitle, setNewHabitTitle] = useState('');
    const today = new Date().toISOString().split('T')[0];

    useEffect(() => {
        setHabits(todoStorage.getDailyHabits());
    }, []);

    const handleToggle = (id: string) => {
        todoStorage.toggleDailyHabit(id, today);
        setHabits(todoStorage.getDailyHabits());
    };

    const handleAddHabit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newHabitTitle.trim()) return;
        todoStorage.addDailyHabit(newHabitTitle.trim());
        setHabits(todoStorage.getDailyHabits());
        setNewHabitTitle('');
    };

    const handleDelete = (id: string) => {
        todoStorage.deleteDailyHabit(id);
        setHabits(todoStorage.getDailyHabits());
    };

    const completedTodayCount = habits.filter(h => h.completedDates.includes(today)).length;
    const progress = habits.length > 0 ? (completedTodayCount / habits.length) * 100 : 0;

    return (
        <div className="w-full space-y-6 animate-scale-in">
            {/* Header Card */}
            <div className="bg-white/[0.03] backdrop-blur-md rounded-[32px] border border-white/5 p-6 shadow-2xl">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h3 className="text-xl font-serif italic text-white leading-none">Daily Discipline</h3>
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-[2px] mt-2">Personal Habits</p>
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest bg-purple-500/10 px-3 py-1 rounded-full mb-1">
                            {completedTodayCount}/{habits.length} Done
                        </span>
                        <div className="w-20 h-1 bg-white/5 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-purple-500 transition-all duration-700"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* Add Habit Form */}
                <form onSubmit={handleAddHabit} className="flex gap-2 mb-8">
                    <input
                        type="text"
                        value={newHabitTitle}
                        onChange={(e) => setNewHabitTitle(e.target.value)}
                        placeholder="Add a daily repetition..."
                        className="flex-1 bg-white/[0.03] border border-white/5 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-purple-500/50 transition-all"
                    />
                    <button
                        type="submit"
                        disabled={!newHabitTitle.trim()}
                        className="w-12 h-12 bg-purple-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-purple-500/20 active:scale-90 transition-all disabled:opacity-50 disabled:active:scale-100"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                        </svg>
                    </button>
                </form>

                {/* List of Habits */}
                <div className="grid grid-cols-1 gap-3">
                    {habits.length === 0 ? (
                        <div className="py-12 text-center text-gray-600">
                            <div className="w-12 h-12 rounded-full border-2 border-dashed border-gray-800 flex items-center justify-center mx-auto mb-4">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                            </div>
                            <p className="text-xs font-bold uppercase tracking-widest">No habits added yet</p>
                        </div>
                    ) : (
                        habits.map((habit) => {
                            const isCompleted = habit.completedDates.includes(today);
                            return (
                                <div
                                    key={habit.id}
                                    className={`group flex items-center justify-between p-4 rounded-2xl border transition-all duration-300 ${isCompleted
                                        ? 'bg-green-500/10 border-green-500/20'
                                        : 'bg-white/[0.02] border-white/5 hover:border-white/10'
                                        }`}
                                >
                                    <div className="flex items-center gap-4">
                                        <button
                                            onClick={() => handleToggle(habit.id)}
                                            className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-all ${isCompleted
                                                ? 'bg-green-500 border-green-500 text-white'
                                                : 'border-white/10 hover:border-purple-500 text-transparent'
                                                }`}
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7" />
                                            </svg>
                                        </button>
                                        <span className={`text-sm font-bold tracking-wide transition-all ${isCompleted ? 'text-green-400 line-through opacity-50' : 'text-gray-200'
                                            }`}>
                                            {habit.title}
                                        </span>
                                    </div>
                                    <button
                                        onClick={() => handleDelete(habit.id)}
                                        className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-700 hover:text-red-500 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            {/* Motivational Footer */}
            <div className="p-6 rounded-[32px] bg-gradient-to-br from-purple-500/10 via-transparent to-transparent border border-white/5">
                <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-purple-500/20 flex items-center justify-center text-purple-400">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                    </div>
                    <div>
                        <h4 className="text-xs font-black uppercase tracking-[2px] text-gray-300 mb-1">Consistency is Key</h4>
                        <p className="text-[10px] text-gray-500 font-medium leading-relaxed">
                            These habits reset every day. Focus on maintaining your streak and building automatic discipline.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
