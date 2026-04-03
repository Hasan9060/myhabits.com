'use client';

import { useState, useEffect } from 'react';
import { QuranProgress } from '@/types/todo';
import { todoStorage } from '@/lib/storage';

export default function QuranTracker() {
    const [entries, setEntries] = useState<QuranProgress[]>([]);
    const [isAdding, setIsAdding] = useState(false);
    const [newEntry, setNewEntry] = useState({ surahName: '', startPage: '', endPage: '' });

    useEffect(() => {
        setEntries(todoStorage.getQuranProgress());
    }, []);

    const handleAddEntry = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newEntry.surahName.trim()) return;

        const entry: QuranProgress = {
            id: Date.now().toString(),
            surahName: newEntry.surahName,
            startPage: parseInt(newEntry.startPage) || 0,
            endPage: parseInt(newEntry.endPage) || 0,
            currentPage: parseInt(newEntry.startPage) || 0,
            updatedAt: new Date().toISOString()
        };

        todoStorage.addQuranProgress(entry);
        setEntries(todoStorage.getQuranProgress());
        setNewEntry({ surahName: '', startPage: '', endPage: '' });
        setIsAdding(false);
    };

    const handleUpdatePage = (id: string, newPage: number) => {
        const entry = entries.find(e => e.id === id);
        if (entry) {
            const updated = { ...entry, currentPage: newPage, updatedAt: new Date().toISOString() };
            todoStorage.updateQuranProgress(updated);
            setEntries(todoStorage.getQuranProgress());
        }
    };

    const handleDeleteEntry = (id: string) => {
        todoStorage.deleteQuranProgress(id);
        setEntries(todoStorage.getQuranProgress());
    };

    return (
        <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <span className="text-[10px] font-black uppercase tracking-[4px] text-emerald-500 mb-1 block">Spiritual Journey</span>
                    <h2 className="text-2xl font-bold text-white tracking-tight">Quran Reading</h2>
                </div>
                <button
                    onClick={() => setIsAdding(true)}
                    className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-lg active:scale-95 transition-all outline-none"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
                </button>
            </div>

            {isAdding && (
                <form onSubmit={handleAddEntry} className="mb-8 p-6 bg-[#111115] border border-emerald-500/30 rounded-3xl animate-slide-down">
                    <div className="mb-4">
                        <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 ml-1">Surah / Juz Name</label>
                        <input
                            type="text"
                            value={newEntry.surahName}
                            onChange={(e) => setNewEntry({ ...newEntry, surahName: e.target.value })}
                            placeholder="e.g., Surah Al-Baqarah"
                            className="w-full px-5 py-4 bg-black border border-white/5 rounded-2xl text-[15px] text-white focus:outline-none focus:border-emerald-500 transition-all font-medium"
                            autoFocus
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <div>
                            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 ml-1">Start Page</label>
                            <input
                                type="number"
                                value={newEntry.startPage}
                                onChange={(e) => setNewEntry({ ...newEntry, startPage: e.target.value })}
                                className="w-full px-5 py-4 bg-black border border-white/5 rounded-2xl text-[15px] text-white focus:outline-none focus:border-emerald-500 transition-all font-medium"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 ml-1">End Page</label>
                            <input
                                type="number"
                                value={newEntry.endPage}
                                onChange={(e) => setNewEntry({ ...newEntry, endPage: e.target.value })}
                                className="w-full px-5 py-4 bg-black border border-white/5 rounded-2xl text-[15px] text-white focus:outline-none focus:border-emerald-500 transition-all font-medium"
                            />
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={() => setIsAdding(false)}
                            className="flex-1 py-4 bg-gray-900 text-gray-400 text-sm font-bold uppercase tracking-widest rounded-2xl"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="flex-1 py-4 bg-emerald-600 text-white text-sm font-bold uppercase tracking-widest rounded-2xl shadow-lg shadow-emerald-900/20"
                        >
                            Start Reading
                        </button>
                    </div>
                </form>
            )}

            {entries.length === 0 ? (
                <div className="text-center py-16 px-8 bg-[#111115] border border-white/5 rounded-3xl">
                    <div className="w-16 h-16 bg-emerald-500/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-500/10">
                        <svg className="w-8 h-8 text-emerald-500/50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                    </div>
                    <p className="text-gray-500 text-sm font-semibold max-w-[200px] mx-auto">Click the + button to start tracking your Quran reading progress.</p>
                </div>
            ) : (
                entries.map((item) => {
                    const totalInSession = item.endPage - item.startPage + 1;
                    const completedInSession = item.currentPage - item.startPage + 1;
                    const progress = Math.min(100, Math.max(0, (completedInSession / totalInSession) * 100));

                    return (
                        <div key={item.id} className="bg-[#111115] border border-white/5 rounded-[32px] p-6 mb-4 group relative">
                            <div className="flex items-start justify-between mb-6">
                                <div>
                                    <h3 className="text-xl font-bold text-white mb-2">{item.surahName}</h3>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-black text-emerald-500 uppercase tracking-[2px] bg-emerald-500/10 px-2 py-1 rounded-md">
                                            Page {item.currentPage} of {item.endPage}
                                        </span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDeleteEntry(item.id)}
                                    className="opacity-0 group-hover:opacity-100 w-10 h-10 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center transition-all"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                </button>
                            </div>

                            <div className="flex items-center gap-4 mb-8">
                                <div className="flex-1 h-3 bg-black rounded-full overflow-hidden border border-white/5">
                                    <div
                                        className="h-full bg-gradient-to-r from-emerald-600 to-green-600 transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                                <span className="text-xs font-black text-white">{Math.round(progress)}%</span>
                            </div>

                            <div className="flex items-center justify-between pt-6 border-t border-white/5">
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Current Progress</span>
                                    <span className="text-xs font-bold text-gray-400">Page {item.currentPage}</span>
                                </div>

                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => handleUpdatePage(item.id, Math.max(item.startPage, item.currentPage - 1))}
                                        className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white active:scale-95 transition-all text-xl font-bold"
                                    >
                                        -
                                    </button>
                                    <button
                                        onClick={() => handleUpdatePage(item.id, Math.min(item.endPage, item.currentPage + 1))}
                                        className="w-12 h-12 rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-900/20 flex items-center justify-center active:scale-95 transition-all text-xl font-bold"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                }))}
        </div>
    );
}
