'use client';

import { useState, useEffect } from 'react';
import { NamazLog, PrayerTimesSettings } from '@/types/todo';
import { todoStorage } from '@/lib/storage';
import { startNamazReminderService, stopNamazReminderService, requestNotificationPermission } from '@/lib/notifications';

const PRAYERS: (keyof Omit<NamazLog, 'date'>)[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

const PRAYER_LABELS: Record<string, string> = {
    fajr: 'Fajr',
    dhuhr: 'Dhuhr',
    asr: 'Asr',
    maghrib: 'Maghrib',
    isha: 'Isha'
};

export default function NamazTracker() {
    const [logs, setLogs] = useState<NamazLog[]>([]);
    const [prayerTimes, setPrayerTimes] = useState<PrayerTimesSettings>({
        fajr: '05:00',
        dhuhr: '13:00',
        asr: '16:00',
        maghrib: '18:00',
        isha: '20:00'
    });
    const [showTimeSettings, setShowTimeSettings] = useState(false);
    const [showPreviousDays, setShowPreviousDays] = useState(false);
    const [namazNotificationsEnabled, setNamazNotificationsEnabled] = useState(false);
    const [editingPrayer, setEditingPrayer] = useState<keyof PrayerTimesSettings | null>(null);
    const [tempTime, setTempTime] = useState('');
    const [currentDate] = useState(new Date());

    useEffect(() => {
        setLogs(todoStorage.getNamazLogs());
        setPrayerTimes(todoStorage.getPrayerTimes());

        // Load namaz notification setting
        const saved = localStorage.getItem('namaz-notifications');
        if (saved === 'true') {
            setNamazNotificationsEnabled(true);
            startNamazReminderService(todoStorage.getPrayerTimes());
        }

        return () => {
            stopNamazReminderService();
        };
    }, []);

    // Update namaz service when prayer times change
    useEffect(() => {
        if (namazNotificationsEnabled) {
            stopNamazReminderService();
            startNamazReminderService(prayerTimes);
        }
    }, [prayerTimes, namazNotificationsEnabled]);

    const toggleNamazNotifications = async () => {
        if (!namazNotificationsEnabled) {
            const permission = await requestNotificationPermission();
            if (permission === 'granted') {
                setNamazNotificationsEnabled(true);
                localStorage.setItem('namaz-notifications', 'true');
                startNamazReminderService(prayerTimes);
            }
        } else {
            setNamazNotificationsEnabled(false);
            localStorage.setItem('namaz-notifications', 'false');
            stopNamazReminderService();
        }
    };

    const getDayLabel = (date: Date) => {
        return date.toLocaleDateString('en-US', { weekday: 'short' });
    };

    const getDayKey = (date: Date) => {
        return date.toISOString().split('T')[0];
    };

    const getToday = () => {
        return [new Date()];
    };

    const getLast7Days = () => {
        const days = [];
        for (let i = 0; i < 7; i++) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            days.unshift(d);
        }
        return days;
    };

    const handleToggle = (dateKey: string, prayer: keyof Omit<NamazLog, 'date'>) => {
        const log = logs.find(l => l.date === dateKey);
        const currentValue = log ? log[prayer] : false;
        const newValue = !currentValue;

        todoStorage.updateNamazLog(dateKey, prayer, newValue);
        setLogs(todoStorage.getNamazLogs());
    };

    const isPastDate = (date: Date) => {
        const now = new Date();
        const d = new Date(date);
        d.setHours(0, 0, 0, 0);
        const today = new Date(now);
        today.setHours(0, 0, 0, 0);
        return d < today;
    };

    const hasTimePassed = (date: Date, prayer: keyof Omit<NamazLog, 'date'>) => {
        const now = new Date();
        if (isPastDate(date)) return true;
        if (date.toDateString() !== now.toDateString()) return false;

        // Parse prayer time (HH:mm format)
        const [hours, minutes] = prayerTimes[prayer].split(':').map(Number);
        const prayerTime = new Date(now);
        prayerTime.setHours(hours, minutes, 0, 0);

        return now >= prayerTime;
    };

    // Helper to format time for display
    const formatTime = (timeStr: string) => {
        const [hours, minutes] = timeStr.split(':').map(Number);
        const period = hours >= 12 ? 'PM' : 'AM';
        const displayHours = hours % 12 || 12;
        return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
    };

    // Settings handlers
    const handleOpenTimeSettings = (prayer: keyof Omit<NamazLog, 'date'>) => {
        setEditingPrayer(prayer);
        setTempTime(prayerTimes[prayer]);
    };

    const handleSaveTime = () => {
        if (editingPrayer && tempTime) {
            // Validate time format (HH:mm)
            const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
            if (!timeRegex.test(tempTime)) {
                alert('Please enter time in HH:mm format (e.g., 05:00 or 16:30)');
                return;
            }

            todoStorage.updatePrayerTime(editingPrayer, tempTime);
            setPrayerTimes(todoStorage.getPrayerTimes());
            setEditingPrayer(null);
            setTempTime('');
        }
    };

    const handleCancelEdit = () => {
        setEditingPrayer(null);
        setTempTime('');
    };

    // Streak Calculation (Flexible - 4/5 counts)
    const calculateStreak = () => {
        let streak = 0;
        const today = new Date();
        for (let i = 0; i < 365; i++) {
            const d = new Date(today);
            d.setDate(d.getDate() - i);
            const key = getDayKey(d);
            const log = logs.find(l => l.date === key);

            if (!log) {
                const isToday = i === 0;
                if (!isToday) break;
                continue;
            }

            const completedCount = PRAYERS.filter(p => log[p]).length;
            if (completedCount >= 4) {
                streak++;
            } else if (i === 0) {
                // Today - don't break streak
            } else {
                break;
            }
        }
        return streak;
    };

    const getWeeklyProgress = () => {
        const weekData = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const key = getDayKey(d);
            const log = logs.find(l => l.date === key);
            const completedCount = log ? PRAYERS.filter(p => log[p]).length : 0;
            weekData.push({
                day: d.toLocaleDateString('en-US', { weekday: 'short' }),
                completed: completedCount,
                total: 5
            });
        }
        return weekData;
    };

    const days = showPreviousDays ? getLast7Days() : getToday();

    return (
        <div className="w-full bg-white/[0.03] backdrop-blur-md rounded-[32px] border border-white/5 p-6 animate-scale-in">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-xl font-serif italic text-white">Namaz Tracker</h3>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                    <button
                        onClick={toggleNamazNotifications}
                        className={`text-[9px] hover:bg-white/10 px-2 py-1 rounded-lg transition-colors flex items-center gap-1 ${namazNotificationsEnabled ? 'bg-green-500/20 text-green-400' : 'bg-white/5 text-gray-400'}`}
                    >
                        {namazNotificationsEnabled ? '🔔' : '🔕'} Alerts
                    </button>
                    <button
                        onClick={() => setShowTimeSettings(!showTimeSettings)}
                        className="text-[9px] bg-white/5 hover:bg-white/10 text-gray-400 px-2 py-1 rounded-lg transition-colors"
                    >
                        {showTimeSettings ? 'Hide' : 'Edit'} Times
                    </button>
                    <button
                        onClick={() => setShowPreviousDays(!showPreviousDays)}
                        className={`text-[9px] hover:bg-white/10 px-2 py-1 rounded-lg transition-colors ${showPreviousDays ? 'bg-purple-500/20 text-purple-400' : 'bg-white/5 text-gray-400'}`}
                    >
                        {showPreviousDays ? 'Today' : 'Previous'}
                    </button>
                    <span className="text-[10px] font-bold text-purple-400 uppercase tracking-widest bg-purple-500/10 px-3 py-1 rounded-full">
                        {showPreviousDays ? 'Last 7 Days' : 'Today'}
                    </span>
                </div>
            </div>

            {/* Prayer Times Settings */}
            {showTimeSettings && (
                <div className="mb-6 p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                    <p className="text-[10px] text-gray-500 mb-3">Set prayer times (24-hour format, e.g., 05:00 or 16:30)</p>
                    <div className="grid grid-cols-5 gap-2">
                        {PRAYERS.map(p => (
                            <div key={p} className="relative">
                                <label className="block text-[9px] text-gray-400 mb-1 capitalize">{p}</label>
                                {editingPrayer === p ? (
                                    <div className="flex gap-1">
                                        <input
                                            type="time"
                                            value={tempTime}
                                            onChange={(e) => setTempTime(e.target.value)}
                                            className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-[10px] text-white focus:outline-none focus:border-purple-500/50"
                                        />
                                        <button
                                            onClick={handleSaveTime}
                                            className="bg-green-500/20 hover:bg-green-500/30 text-green-400 px-1 rounded"
                                        >
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                            </svg>
                                        </button>
                                        <button
                                            onClick={handleCancelEdit}
                                            className="bg-red-500/20 hover:bg-red-500/30 text-red-400 px-1 rounded"
                                        >
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => handleOpenTimeSettings(p)}
                                        className="w-full bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-2 py-1 text-[10px] text-white transition-colors"
                                    >
                                        {prayerTimes[p]}
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="-mx-2 px-2">
                {/* Header */}
                <div className="grid grid-cols-[60px_1fr] gap-2 mb-3">
                    <div className="text-[9px] font-black uppercase text-gray-600 tracking-widest pl-1">Day</div>
                    <div className="text-[9px] font-black uppercase text-gray-600 text-center tracking-widest">Prayers</div>
                </div>

                {/* Rows */}
                <div className="space-y-2">
                    {days.map(day => {
                        const key = getDayKey(day);
                        const log = logs.find(l => l.date === key);
                        const isToday = day.toDateString() === new Date().toDateString();

                        return (
                            <div key={key} className={`grid grid-cols-[60px_1fr] gap-2 items-start p-2 rounded-xl transition-all ${isToday ? 'bg-purple-500/10 border border-purple-500/20' : 'border border-transparent'}`}>
                                <div className="flex flex-col pl-1 border-l-2 border-purple-500/20">
                                    <span className={`text-[10px] font-black uppercase tracking-wider ${isToday ? 'text-purple-400' : 'text-gray-400'}`}>{getDayLabel(day)}</span>
                                    <span className="text-[8px] text-gray-600 font-bold">{day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                                </div>

                                <div className="flex flex-col items-center w-full">
                                    <div className="grid grid-cols-5 gap-1 justify-items-center w-full max-w-xs">
                                        {PRAYERS.map(p => {
                                            const isCompleted = log ? log[p] : false;
                                            const passed = hasTimePassed(day, p);
                                            const pastDate = isPastDate(day);
                                            const isUpcoming = !passed && !pastDate && isToday;

                                            return (
                                                <div key={p} className="flex flex-col items-center gap-0.5">
                                                    <button
                                                        disabled={pastDate}
                                                        onClick={() => handleToggle(key, p)}
                                                        className={`group relative flex w-full aspect-square items-center justify-center rounded-lg border transition-all duration-300 ${isCompleted
                                                            ? 'bg-green-500 border-green-500 shadow-[0_0_8px_rgba(34,197,94,0.3)]'
                                                            : isUpcoming
                                                                ? 'bg-green-500/20 border-green-500/50 shadow-[0_0_12px_rgba(34,197,94,0.2)]'
                                                                : passed
                                                                    ? 'bg-white/5 border-white/10'
                                                                    : 'bg-transparent border-white/5 opacity-30'
                                                            } ${pastDate ? 'cursor-not-allowed' : 'active:scale-90'}`}
                                                    >
                                                        {isCompleted ? (
                                                            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={5} d="M5 13l4 4L19 7" />
                                                            </svg>
                                                        ) : isUpcoming ? (
                                                            <div className="flex flex-col items-center">
                                                                <span className="text-[7px] font-bold text-green-400 leading-tight">{formatTime(prayerTimes[p])}</span>
                                                            </div>
                                                        ) : (
                                                            passed && !pastDate && (
                                                                <span className="text-[5px] font-bold text-orange-400 animate-pulse leading-none">{PRAYER_LABELS[p]}</span>
                                                            )
                                                        )}
                                                    </button>
                                                    {!isUpcoming && !isCompleted && (
                                                        <span className="text-[7px] text-gray-600 font-medium leading-tight">{formatTime(prayerTimes[p])}</span>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                    {/* Prayer Count Display */}
                                    <div className="mt-2 text-[9px] font-bold text-gray-500 bg-white/5 px-2 py-0.5 rounded-full">
                                        {PRAYERS.filter(p => log?.[p]).length}/5 Done
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Streak & Chart Section */}
            <div className="mt-6 pt-6 border-t border-white/5">
                {/* Streak Counter */}
                <div className="flex items-center justify-between mb-4">
                    <h4 className="text-sm font-serif italic text-white">Your Progress</h4>
                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1 bg-gradient-to-r from-orange-500/20 to-yellow-500/20 px-3 py-1 rounded-full border border-orange-500/30">
                            <svg className="w-4 h-4 text-orange-400" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                            </svg>
                            <span className="text-sm font-bold text-orange-400">{calculateStreak()} Days</span>
                        </div>
                    </div>
                </div>

                {/* Weekly Chart */}
                <div className="bg-white/[0.02] rounded-2xl border border-white/5 p-4">
                    <div className="flex items-end justify-between gap-1 h-24">
                        {getWeeklyProgress().map((day, idx) => {
                            const percentage = (day.completed / day.total) * 100;
                            const isToday = idx === 6;
                            return (
                                <div key={day.day} className="flex flex-col items-center gap-1 flex-1">
                                    <div className="relative w-full flex flex-col justify-end h-16">
                                        <div
                                            className={`w-full rounded-t-lg transition-all duration-500 ${
                                                percentage === 100
                                                    ? 'bg-gradient-to-t from-green-600 to-green-400'
                                                    : percentage >= 3
                                                        ? 'bg-gradient-to-t from-yellow-600 to-yellow-400'
                                                        : 'bg-gradient-to-t from-red-600 to-red-400'
                                            } ${isToday ? 'ring-2 ring-purple-500/50' : ''}`}
                                            style={{ height: `${Math.max(percentage, 5)}%` }}
                                        />
                                        {day.completed > 0 && (
                                            <span className={`absolute bottom-1 left-1/2 -translate-x-1/2 text-[8px] font-bold ${
                                                percentage === 100 ? 'text-green-300' : 'text-white/80'
                                            }`}>{day.completed}</span>
                                        )}
                                    </div>
                                    <span className={`text-[8px] font-medium ${isToday ? 'text-purple-400' : 'text-gray-500'}`}>
                                        {day.day}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                    <div className="mt-3 flex items-center justify-center gap-4 text-[8px] text-gray-500">
                        <div className="flex items-center gap-1">
                            <div className="w-2 h-2 rounded-full bg-green-400"></div>
                            <span>Complete (5/5)</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <div className="w-2 h-2 rounded-full bg-yellow-400"></div>
                            <span>Partial (3-4)</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <div className="w-2 h-2 rounded-full bg-red-400"></div>
                            <span>Low (0-2)</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
