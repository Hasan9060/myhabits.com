'use client';

import { useState, useEffect } from 'react';

interface Language {
    id: string;
    name: string;
    flag: string;
    level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Native';
    dailyGoal: number;
    streak: number;
    todayMinutes: number;
    totalMinutes: number;
    lastPractice: string;
}

const LANGUAGES_KEY = 'languages-data';

const LANGUAGE_OPTIONS = [
    { name: 'Arabic', flag: '🇸🇦' },
    { name: 'Chinese', flag: '🇨🇳' },
    { name: 'English', flag: '🇬🇧' },
    { name: 'French', flag: '🇫🇷' },
    { name: 'German', flag: '🇩🇪' },
    { name: 'Japanese', flag: '🇯🇵' },
    { name: 'Korean', flag: '🇰🇷' },
    { name: 'Spanish', flag: '🇪🇸' },
    { name: 'Turkish', flag: '🇹🇷' },
    { name: 'Urdu', flag: '🇵🇰' },
];

export default function LanguageTracker() {
    const [languages, setLanguages] = useState<Language[]>([]);
    const [isAdding, setIsAdding] = useState(false);
    const [selectedLang, setSelectedLang] = useState('');
    const [dailyGoal, setDailyGoal] = useState(15);

    useEffect(() => {
        const saved = localStorage.getItem(LANGUAGES_KEY);
        if (saved) {
            setLanguages(JSON.parse(saved));
        }
    }, []);

    const saveLanguages = (updated: Language[]) => {
        setLanguages(updated);
        localStorage.setItem(LANGUAGES_KEY, JSON.stringify(updated));
    };

    const handleAddLanguage = () => {
        if (!selectedLang) return;

        const langOption = LANGUAGE_OPTIONS.find(l => l.name === selectedLang);
        const language: Language = {
            id: Date.now().toString(),
            name: langOption!.name,
            flag: langOption!.flag,
            level: 'Beginner',
            dailyGoal: dailyGoal,
            streak: 0,
            todayMinutes: 0,
            totalMinutes: 0,
            lastPractice: ''
        };

        saveLanguages([...languages, language]);
        setSelectedLang('');
        setDailyGoal(15);
        setIsAdding(false);
    };

    const handleDeleteLanguage = (id: string) => {
        saveLanguages(languages.filter(l => l.id !== id));
    };

    const addPracticeTime = (id: string, minutes: number) => {
        const today = new Date().toISOString().split('T')[0];
        const updated = languages.map(lang => {
            if (lang.id === id) {
                const newTotal = lang.totalMinutes + minutes;
                let newStreak = lang.streak;

                // Check if practiced today
                if (lang.lastPractice !== today) {
                    const yesterday = new Date();
                    yesterday.setDate(yesterday.getDate() - 1);
                    const yesterdayKey = yesterday.toISOString().split('T')[0];

                    // If last practice was yesterday, increment streak
                    if (lang.lastPractice === yesterdayKey) {
                        newStreak++;
                    } else if (lang.lastPractice !== today) {
                        // Reset streak if missed days
                        newStreak = 1;
                    }
                }

                // Update level based on total hours
                const totalHours = newTotal / 60;
                let newLevel = lang.level;
                if (totalHours < 20) newLevel = 'Beginner';
                else if (totalHours < 100) newLevel = 'Intermediate';
                else if (totalHours < 500) newLevel = 'Advanced';
                else newLevel = 'Native';

                return {
                    ...lang,
                    todayMinutes: lang.lastPractice === today ? lang.todayMinutes + minutes : minutes,
                    totalMinutes: newTotal,
                    streak: newStreak,
                    lastPractice: today,
                    level: newLevel
                };
            }
            return lang;
        });
        saveLanguages(updated);
    };

    const getLevelColor = (level: string) => {
        switch (level) {
            case 'Beginner': return 'text-green-400 bg-green-500/20';
            case 'Intermediate': return 'text-yellow-400 bg-yellow-500/20';
            case 'Advanced': return 'text-orange-400 bg-orange-500/20';
            case 'Native': return 'text-purple-400 bg-purple-500/20';
            default: return 'text-gray-400 bg-gray-500/20';
        }
    };

    const getWeeklyProgress = (lang: Language) => {
        const progress = [];
        for (let i = 6; i >= 0; i--) {
            progress.push({
                day: ['S', 'M', 'T', 'W', 'T', 'F', 'S'][new Date(Date.now() - i * 86400000).getDay()],
                practiced: Math.random() > 0.3 // Simulated data
            });
        }
        return progress;
    };

    return (
        <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <span className="text-[10px] font-black uppercase tracking-[4px] text-green-500 mb-1 block">Growth</span>
                    <h2 className="text-2xl font-bold text-white tracking-tight">Languages</h2>
                </div>
                <button
                    onClick={() => setIsAdding(true)}
                    className="w-12 h-12 bg-green-600 rounded-2xl flex items-center justify-center text-white shadow-lg active:scale-95 transition-all"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                    </svg>
                </button>
            </div>

            {isAdding && (
                <div className="mb-6 p-5 bg-white/[0.03] backdrop-blur-xl border border-green-500/30 rounded-3xl animate-slide-down">
                    <div className="mb-4">
                        <label className="block text-[9px] font-black uppercase tracking-widest text-gray-500 mb-2">Select Language</label>
                        <div className="grid grid-cols-5 gap-2">
                            {LANGUAGE_OPTIONS.map(lang => (
                                <button
                                    key={lang.name}
                                    onClick={() => setSelectedLang(lang.name)}
                                    className={`p-3 rounded-xl text-center transition-all ${selectedLang === lang.name ? 'bg-green-500/30 border-2 border-green-500' : 'bg-white/5 hover:bg-white/10 border border-white/10'}`}
                                >
                                    <span className="text-2xl">{lang.flag}</span>
                                    <p className="text-[9px] text-gray-400 mt-1">{lang.name}</p>
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="mb-4">
                        <label className="block text-[9px] font-black uppercase tracking-widest text-gray-500 mb-2">Daily Goal (minutes)</label>
                        <input
                            type="number"
                            value={dailyGoal}
                            onChange={(e) => setDailyGoal(parseInt(e.target.value) || 15)}
                            className="w-full px-4 py-3 bg-black/40 border border-white/5 rounded-xl text-sm text-white focus:outline-none focus:border-green-500"
                        />
                    </div>
                    <div className="flex gap-3">
                        <button onClick={() => setIsAdding(false)} className="flex-1 py-3 bg-white/5 text-gray-400 text-[10px] font-black uppercase tracking-widest rounded-xl">
                            Cancel
                        </button>
                        <button onClick={handleAddLanguage} className="flex-1 py-3 bg-green-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg">
                            Add Language
                        </button>
                    </div>
                </div>
            )}

            {languages.length === 0 ? (
                <div className="text-center py-16 px-8 bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-3xl">
                    <div className="w-16 h-16 bg-green-500/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-500/10">
                        <span className="text-4xl">🌍</span>
                    </div>
                    <p className="text-gray-500 text-sm font-semibold">Start your language journey today!</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {languages.map((lang) => {
                        const today = new Date().toISOString().split('T')[0];
                        const isToday = lang.lastPractice === today;
                        const progress = (lang.todayMinutes / lang.dailyGoal) * 100;
                        const weeklyData = getWeeklyProgress(lang);

                        return (
                            <div key={lang.id} className="bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-4 group">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        <span className="text-3xl">{lang.flag}</span>
                                        <div>
                                            <h3 className="text-lg font-bold text-white">{lang.name}</h3>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className={`text-[9px] px-2 py-0.5 rounded-md font-medium ${getLevelColor(lang.level)}`}>
                                                    {lang.level}
                                                </span>
                                                <span className="text-[9px] text-orange-400">🔥 {lang.streak} days</span>
                                                <span className="text-[9px] text-gray-500">{Math.floor(lang.totalMinutes / 60)}h total</span>
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleDeleteLanguage(lang.id)}
                                        className="opacity-0 group-hover:opacity-100 w-8 h-8 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center transition-opacity"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>

                                {/* Today's Progress */}
                                <div className="mb-3 p-3 bg-black/40 rounded-xl">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-[10px] text-gray-500">Today's Progress</span>
                                        <span className="text-[10px] font-bold text-white">{lang.todayMinutes}/{lang.dailyGoal} min</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="flex-1 h-2 bg-black rounded-full overflow-hidden">
                                            <div
                                                className={`h-full transition-all ${progress >= 100 ? 'bg-green-500' : 'bg-green-500/50'}`}
                                                style={{ width: `${Math.min(progress, 100)}%` }}
                                            />
                                        </div>
                                        <span className="text-xs font-bold text-green-400">{Math.round(progress)}%</span>
                                    </div>
                                </div>

                                {/* Quick Add Buttons */}
                                <div className="grid grid-cols-4 gap-2 mb-3">
                                    {[15, 30, 45, 60].map(mins => (
                                        <button
                                            key={mins}
                                            onClick={() => addPracticeTime(lang.id, mins)}
                                            className="py-2 bg-green-500/10 hover:bg-green-500/20 border border-green-500/30 rounded-lg text-[10px] font-bold text-green-400 transition-all active:scale-95"
                                        >
                                            +{mins}m
                                        </button>
                                    ))}
                                </div>

                                {/* Weekly Progress */}
                                <div className="p-3 bg-white/[0.02] rounded-xl">
                                    <div className="flex justify-between gap-1">
                                        {weeklyData.map((day, idx) => (
                                            <div key={idx} className="flex flex-col items-center gap-1 flex-1">
                                                <div className={`w-2 h-2 rounded-full ${day.practiced ? 'bg-green-500' : 'bg-white/10'}`} />
                                                <span className="text-[8px] text-gray-600">{day.day}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
