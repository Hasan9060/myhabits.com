'use client';

import { useMemo } from 'react';
import { Todo } from '@/types/todo';

interface AnalyticsDashboardProps {
    todos: Todo[];
    xp: number;
}

interface WeeklyData {
    day: string;
    completed: number;
    total: number;
}

interface CategoryStats {
    name: string;
    completed: number;
    total: number;
    percentage: number;
    color: string;
}

// Donut Chart Component
function DonutChart({ data, size = 160 }: { data: CategoryStats[], size?: number }) {
    const circumference = 2 * Math.PI * 45; // r=45
    const total = data.reduce((sum, d) => sum + d.completed, 0);

    let currentOffset = 0;

    return (
        <div className="flex flex-col items-center">
            <div className="relative" style={{ width: size, height: size }}>
                <svg width={size} height={size} className="transform -rotate-90">
                    {/* Background Circle */}
                    <circle
                        cx="50%"
                        cy="50%"
                        r={45}
                        fill="none"
                        stroke="rgba(255,255,255,0.05)"
                        strokeWidth="12"
                    />
                    {/* Data Arcs */}
                    {data.map((item) => {
                        if (item.completed === 0) return null;
                        const percentage = total > 0 ? (item.completed / total) * 100 : 0;
                        const dashArray = (percentage / 100) * circumference;
                        const offset = currentOffset;

                        currentOffset -= dashArray;

                        return (
                            <circle
                                key={item.name}
                                cx="50%"
                                cy="50%"
                                r={45}
                                fill="none"
                                stroke={item.color}
                                strokeWidth="12"
                                strokeDasharray={`${dashArray} ${circumference}`}
                                strokeDashoffset={offset}
                                strokeLinecap="round"
                                className="transition-all duration-1000"
                            />
                        );
                    })}
                </svg>
                {/* Center Text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-black text-white">{total}</span>
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Done</span>
                </div>
            </div>
        </div>
    );
}

// Bar Chart Component - Vertical Bars
function BarChart({ data }: { data: WeeklyData[] }) {
    const maxValue = Math.max(...data.map(d => d.completed), 1);

    return (
        <div className="flex items-end justify-between gap-2 h-40 px-2">
            {data.map((item, index) => {
                const height = maxValue > 0 ? (item.completed / maxValue) * 100 : 0;
                const isToday = index === data.length - 1;

                return (
                    <div key={index} className="flex-1 flex flex-col items-center">
                        {/* Value on top */}
                        <span className="text-[10px] font-bold text-white mb-2">{item.completed}</span>

                        {/* Bar Container */}
                        <div className="w-full h-28 bg-[#0a0a0c] rounded-lg overflow-hidden relative">
                            {/* Bar - grows from bottom */}
                            <div
                                className={`absolute bottom-0 left-0 right-0 transition-all duration-700 rounded-t-lg ${isToday
                                    ? 'bg-gradient-to-t from-purple-500 to-violet-500'
                                    : 'bg-gradient-to-t from-purple-500/50 to-purple-500/25'
                                }`}
                                style={{ height: `${height}%`, minHeight: height === 0 ? '0' : '4px' }}
                            />
                        </div>

                        {/* Day label */}
                        <span className={`text-[10px] font-bold mt-2 ${isToday ? 'text-purple-400' : 'text-gray-600'}`}>
                            {item.day}
                        </span>
                    </div>
                );
            })}
        </div>
    );
}

export default function AnalyticsDashboard({ todos, xp }: AnalyticsDashboardProps) {
    // Calculate weekly data
    const weeklyData = useMemo((): WeeklyData[] => {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const today = new Date();
        const data: WeeklyData[] = [];

        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];

            const dayTodos = todos.filter(t => t.date === dateStr);
            const completed = dayTodos.filter(t => t.isCompleted).length;

            data.push({
                day: days[date.getDay()],
                completed,
                total: dayTodos.length
            });
        }

        return data;
    }, [todos]);

    // Calculate category statistics with colors
    const categoryStats = useMemo((): CategoryStats[] => {
        const categories = [
            { key: 'Life', label: 'Life', color: '#8b5cf6' },      // Purple
            { key: 'Ibadat', label: 'Ibadat', color: '#10b981' },  // Green
            { key: 'Daily Working', label: 'Daily', color: '#f59e0b' }, // Orange
            { key: 'Strive', label: 'Strive', color: '#ef4444' }  // Red
        ];

        return categories.map(cat => {
            const catTodos = todos.filter(t => t.category === cat.key);
            const completed = catTodos.filter(t => t.isCompleted).length;
            const percentage = catTodos.length > 0 ? Math.round((completed / catTodos.length) * 100) : 0;

            return {
                name: cat.label,
                completed,
                total: catTodos.length,
                percentage,
                color: cat.color
            };
        }).filter(stat => stat.completed > 0);
    }, [todos]);

    // Calculate overall stats
    const overallStats = useMemo(() => {
        const total = todos.length;
        const completed = todos.filter(t => t.isCompleted).length;
        const pending = total - completed;
        const important = todos.filter(t => t.isImportant && !t.isCompleted).length;
        const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

        return { total, completed, pending, important, completionRate };
    }, [todos]);

    // Get today's stats
    const todayStats = useMemo(() => {
        const today = new Date().toISOString().split('T')[0];
        const todayTodos = todos.filter(t => t.date === today);
        return {
            total: todayTodos.length,
            completed: todayTodos.filter(t => t.isCompleted).length
        };
    }, [todos]);

    // Priority breakdown
    const priorityStats = useMemo(() => {
        const high = todos.filter(t => t.priority === 'high' && !t.isCompleted).length;
        const medium = todos.filter(t => t.priority === 'medium' && !t.isCompleted).length;
        const low = todos.filter(t => t.priority === 'low' && !t.isCompleted).length;

        return { high, medium, low };
    }, [todos]);

    return (
        <div className="flex flex-col h-full animate-fade-in px-4 py-6 pb-24 overflow-y-auto no-scrollbar">
            {/* Header */}
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-white mb-1">Analytics</h2>
                <p className="text-gray-500 text-sm">Your progress insights</p>
            </div>

            {/* Quick Stats Row */}
            <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="bg-gradient-to-br from-purple-500/10 to-violet-500/10 border border-purple-500/20 rounded-2xl p-3 text-center">
                    <p className="text-xl font-black text-purple-400">{overallStats.completed}</p>
                    <p className="text-[9px] font-bold text-gray-500 uppercase tracking-wider">Completed</p>
                </div>
                <div className="bg-gradient-to-br from-orange-500/10 to-red-500/10 border border-orange-500/20 rounded-2xl p-3 text-center">
                    <p className="text-xl font-black text-orange-400">{overallStats.pending}</p>
                    <p className="text-[9px] font-bold text-gray-500 uppercase tracking-wider">Pending</p>
                </div>
                <div className="bg-gradient-to-br from-yellow-500/10 to-amber-500/10 border border-yellow-500/20 rounded-2xl p-3 text-center">
                    <p className="text-xl font-black text-yellow-400">{xp}</p>
                    <p className="text-[9px] font-bold text-gray-500 uppercase tracking-wider">Total XP</p>
                </div>
            </div>

            {/* Circle Chart Section */}
            <div className="bg-[#111115] border border-white/5 rounded-3xl p-5 mb-6">
                <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                    <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
                    </svg>
                    Completion by Category
                </h3>
                <DonutChart data={categoryStats} size={140} />
                {/* Legend */}
                <div className="flex flex-wrap justify-center gap-4 mt-4">
                    {categoryStats.map((cat) => (
                        <div key={cat.name} className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                            <span className="text-[11px] text-gray-400 font-medium">{cat.name}</span>
                            <span className="text-[11px] text-gray-600 font-bold">{cat.completed}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Weekly Bar Chart */}
            <div className="bg-[#111115] border border-white/5 rounded-3xl p-5 mb-6">
                <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                    <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    Weekly Progress
                </h3>
                <BarChart data={weeklyData} />
            </div>

            {/* Priority Breakdown */}
            <div className="bg-[#111115] border border-white/5 rounded-3xl p-5 mb-6">
                <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                    <svg className="w-4 h-4 text-purple-400" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                    </svg>
                    Priority Breakdown
                </h3>
                <div className="space-y-3">
                    {/* High Priority */}
                    <div>
                        <div className="flex justify-between mb-1.5">
                            <span className="text-xs text-gray-400 font-medium">High Priority</span>
                            <span className="text-xs text-red-400 font-bold">{priorityStats.high} pending</span>
                        </div>
                        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-red-500 to-orange-500 rounded-full transition-all duration-500"
                                style={{ width: `${todos.length > 0 ? (priorityStats.high / Math.max(todos.length, 1)) * 100 : 0}%` }}
                            />
                        </div>
                    </div>
                    {/* Medium Priority */}
                    <div>
                        <div className="flex justify-between mb-1.5">
                            <span className="text-xs text-gray-400 font-medium">Medium Priority</span>
                            <span className="text-xs text-orange-400 font-bold">{priorityStats.medium} pending</span>
                        </div>
                        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full transition-all duration-500"
                                style={{ width: `${todos.length > 0 ? (priorityStats.medium / Math.max(todos.length, 1)) * 100 : 0}%` }}
                            />
                        </div>
                    </div>
                    {/* Low Priority */}
                    <div>
                        <div className="flex justify-between mb-1.5">
                            <span className="text-xs text-gray-400 font-medium">Low Priority</span>
                            <span className="text-xs text-blue-400 font-bold">{priorityStats.low} pending</span>
                        </div>
                        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full transition-all duration-500"
                                style={{ width: `${todos.length > 0 ? (priorityStats.low / Math.max(todos.length, 1)) * 100 : 0}%` }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Today's Progress Circle */}
            <div className="bg-gradient-to-br from-purple-500/5 to-blue-500/5 border border-purple-500/10 rounded-3xl p-5">
                <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                    <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707" />
                    </svg>
                    Today's Progress
                </h3>
                <div className="flex items-center gap-6">
                    <div className="relative w-24 h-24">
                        <svg className="w-full h-full transform -rotate-90">
                            <circle
                                cx="48"
                                cy="48"
                                r="40"
                                fill="none"
                                stroke="rgba(255,255,255,0.05)"
                                strokeWidth="10"
                            />
                            <circle
                                cx="48"
                                cy="48"
                                r="40"
                                fill="none"
                                stroke="url(#gradient)"
                                strokeWidth="10"
                                strokeDasharray={`${(todayStats.total > 0 ? (todayStats.completed / todayStats.total) * 100 : 0) * 2.51} 251`}
                                strokeLinecap="round"
                                className="transition-all duration-1000"
                            />
                            <defs>
                                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                    <stop offset="0%" stopColor="#8b5cf6" />
                                    <stop offset="100%" stopColor="#6366f1" />
                                </linearGradient>
                            </defs>
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-2xl font-black text-white">{todayStats.total > 0 ? Math.round((todayStats.completed / todayStats.total) * 100) : 0}%</span>
                        </div>
                    </div>
                    <div className="flex-1">
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">Completed</p>
                                <p className="text-lg font-bold text-green-400">{todayStats.completed}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">Remaining</p>
                                <p className="text-lg font-bold text-orange-400">{todayStats.total - todayStats.completed}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">Total</p>
                                <p className="text-lg font-bold text-white">{todayStats.total}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">Streak</p>
                                <p className="text-lg font-bold text-purple-400">🔥 3</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
