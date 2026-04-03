'use client';

import { useState, useEffect } from 'react';
import { todoStorage } from '@/lib/storage';

interface Subject {
    id: string;
    name: string;
    code: string;
    instructor: string;
    credits: number;
    attendance: number;
    midterm: number;
    assignment: number;
    final: number;
    grade?: string;
}

const SUBJECTS_KEY = 'subjects-data';

export default function SubjectsTracker() {
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [isAdding, setIsAdding] = useState(false);
    const [newSubject, setNewSubject] = useState({
        name: '',
        code: '',
        instructor: '',
        credits: 3
    });

    useEffect(() => {
        const saved = localStorage.getItem(SUBJECTS_KEY);
        if (saved) {
            setSubjects(JSON.parse(saved));
        }
    }, []);

    const saveSubjects = (updated: Subject[]) => {
        setSubjects(updated);
        localStorage.setItem(SUBJECTS_KEY, JSON.stringify(updated));
    };

    const handleAddSubject = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newSubject.name.trim()) return;

        const subject: Subject = {
            id: Date.now().toString(),
            name: newSubject.name,
            code: newSubject.code,
            instructor: newSubject.instructor,
            credits: newSubject.credits,
            attendance: 0,
            midterm: 0,
            assignment: 0,
            final: 0
        };

        saveSubjects([...subjects, subject]);
        setNewSubject({ name: '', code: '', instructor: '', credits: 3 });
        setIsAdding(false);
    };

    const handleDeleteSubject = (id: string) => {
        saveSubjects(subjects.filter(s => s.id !== id));
    };

    const updateMarks = (id: string, field: keyof Subject, value: number) => {
        const updated = subjects.map(s => {
            if (s.id === id) {
                const updatedSubject = { ...s, [field]: value };
                // Calculate grade
                const total = (updatedSubject.attendance * 0.1) +
                             (updatedSubject.midterm * 0.3) +
                             (updatedSubject.assignment * 0.2) +
                             (updatedSubject.final * 0.4);
                updatedSubject.grade = calculateGrade(total);
                return updatedSubject;
            }
            return s;
        });
        saveSubjects(updated);
    };

    const calculateGrade = (total: number): string => {
        if (total >= 90) return 'A+';
        if (total >= 85) return 'A';
        if (total >= 80) return 'B+';
        if (total >= 75) return 'B';
        if (total >= 70) return 'C+';
        if (total >= 65) return 'C';
        if (total >= 60) return 'D';
        return 'F';
    };

    const getTotal = (subject: Subject): number => {
        return (subject.attendance * 0.1) +
               (subject.midterm * 0.3) +
               (subject.assignment * 0.2) +
               (subject.final * 0.4);
    };

    return (
        <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <span className="text-[10px] font-black uppercase tracking-[4px] text-blue-500 mb-1 block">Academic</span>
                    <h2 className="text-2xl font-bold text-white tracking-tight">Subjects</h2>
                </div>
                <button
                    onClick={() => setIsAdding(true)}
                    className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg active:scale-95 transition-all"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                    </svg>
                </button>
            </div>

            {isAdding && (
                <form onSubmit={handleAddSubject} className="mb-6 p-5 bg-white/[0.03] backdrop-blur-xl border border-blue-500/30 rounded-3xl animate-slide-down">
                    <div className="grid grid-cols-2 gap-3 mb-4">
                        <div>
                            <label className="block text-[9px] font-black uppercase tracking-widest text-gray-500 mb-1">Subject Name</label>
                            <input
                                type="text"
                                value={newSubject.name}
                                onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                                placeholder="e.g., Data Structures"
                                className="w-full px-4 py-3 bg-black/40 border border-white/5 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500"
                                autoFocus
                            />
                        </div>
                        <div>
                            <label className="block text-[9px] font-black uppercase tracking-widest text-gray-500 mb-1">Code</label>
                            <input
                                type="text"
                                value={newSubject.code}
                                onChange={(e) => setNewSubject({ ...newSubject, code: e.target.value })}
                                placeholder="e.g., CS-201"
                                className="w-full px-4 py-3 bg-black/40 border border-white/5 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-[9px] font-black uppercase tracking-widest text-gray-500 mb-1">Instructor</label>
                            <input
                                type="text"
                                value={newSubject.instructor}
                                onChange={(e) => setNewSubject({ ...newSubject, instructor: e.target.value })}
                                placeholder="Prof. Name"
                                className="w-full px-4 py-3 bg-black/40 border border-white/5 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-[9px] font-black uppercase tracking-widest text-gray-500 mb-1">Credits</label>
                            <input
                                type="number"
                                value={newSubject.credits}
                                onChange={(e) => setNewSubject({ ...newSubject, credits: parseInt(e.target.value) || 3 })}
                                className="w-full px-4 py-3 bg-black/40 border border-white/5 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500"
                            />
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <button type="button" onClick={() => setIsAdding(false)} className="flex-1 py-3 bg-white/5 text-gray-400 text-[10px] font-black uppercase tracking-widest rounded-xl">
                            Cancel
                        </button>
                        <button type="submit" className="flex-1 py-3 bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg">
                            Add Subject
                        </button>
                    </div>
                </form>
            )}

            {subjects.length === 0 ? (
                <div className="text-center py-16 px-8 bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-3xl">
                    <div className="w-16 h-16 bg-blue-500/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-blue-500/10">
                        <svg className="w-8 h-8 text-blue-500/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                    </div>
                    <p className="text-gray-500 text-sm font-semibold">No subjects yet. Add your courses!</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {subjects.map((subject) => {
                        const total = getTotal(subject);
                        return (
                            <div key={subject.id} className="bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-4 group">
                                <div className="flex items-start justify-between mb-3">
                                    <div>
                                        <h3 className="text-lg font-bold text-white">{subject.name}</h3>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-[9px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-md font-medium">{subject.code}</span>
                                            <span className="text-[9px] text-gray-500">{subject.instructor}</span>
                                            <span className="text-[9px] text-gray-600">{subject.credits} Cr</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className={`text-lg font-black ${subject.grade ? 'text-green-400' : 'text-gray-600'}`}>
                                            {subject.grade || '-'}
                                        </span>
                                        <button
                                            onClick={() => handleDeleteSubject(subject.id)}
                                            className="opacity-0 group-hover:opacity-100 w-8 h-8 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center transition-opacity"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>

                                {/* Marks Input */}
                                <div className="grid grid-cols-4 gap-2 mb-3">
                                    <div>
                                        <label className="block text-[8px] text-gray-600 mb-1">Attendance (10%)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            max="100"
                                            value={subject.attendance}
                                            onChange={(e) => updateMarks(subject.id, 'attendance', parseInt(e.target.value) || 0)}
                                            className="w-full px-2 py-2 bg-black/40 border border-white/5 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500 text-center"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[8px] text-gray-600 mb-1">Midterm (30%)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            max="100"
                                            value={subject.midterm}
                                            onChange={(e) => updateMarks(subject.id, 'midterm', parseInt(e.target.value) || 0)}
                                            className="w-full px-2 py-2 bg-black/40 border border-white/5 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500 text-center"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[8px] text-gray-600 mb-1">Assignment (20%)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            max="100"
                                            value={subject.assignment}
                                            onChange={(e) => updateMarks(subject.id, 'assignment', parseInt(e.target.value) || 0)}
                                            className="w-full px-2 py-2 bg-black/40 border border-white/5 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500 text-center"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[8px] text-gray-600 mb-1">Final (40%)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            max="100"
                                            value={subject.final}
                                            onChange={(e) => updateMarks(subject.id, 'final', parseInt(e.target.value) || 0)}
                                            className="w-full px-2 py-2 bg-black/40 border border-white/5 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500 text-center"
                                        />
                                    </div>
                                </div>

                                {/* Progress Bar */}
                                <div className="flex items-center gap-3">
                                    <div className="flex-1 h-2 bg-black rounded-full overflow-hidden border border-white/5">
                                        <div
                                            className={`h-full transition-all ${total >= 80 ? 'bg-green-500' : total >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
                                            style={{ width: `${Math.min(total, 100)}%` }}
                                        />
                                    </div>
                                    <span className="text-xs font-bold text-white">{total.toFixed(1)}%</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
