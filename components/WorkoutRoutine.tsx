'use client';

import { useState, useEffect } from 'react';
import { todoStorage } from '@/lib/storage';

const DEFAULT_PLAN: Record<number, { title: string; exercises: string[] }> = {
    1: { // Monday
        title: "Chest & Biceps",
        exercises: ["Flat Bench Press", "Incline Dumbbell Press", "Chest Flys", "Barbell Curls", "Hammer Curls"]
    },
    2: { // Tuesday
        title: "Back & Triceps",
        exercises: ["Lat Pulldowns", "Bent Over Rows", "Deadlifts", "Tricep Pushdowns", "Overhead Extensions"]
    },
    3: { // Wednesday
        title: "Lower Back & Legs",
        exercises: ["Squats", "Leg Press", "Leg Curls", "Back Extensions", "Calf Raises"]
    },
    4: { // Thursday
        title: "Chest & Abs",
        exercises: ["Pushups", "Cable Crossovers", "Dips", "Plank", "Leg Raises", "Crunches"]
    },
    5: { // Friday
        title: "Shoulder Day",
        exercises: ["Overhead Press", "Lateral Raises", "Front Raises", "Shrugs", "Face Pulls"]
    },
    6: { // Saturday
        title: "Biceps & Triceps",
        exercises: ["Preacher Curls", "Concentration Curls", "Skull Crushers", "Dips", "Cable Curls"]
    },
    0: { // Sunday
        title: "Rest & Recovery",
        exercises: ["Light Stretching", "Long Walk", "Foam Rolling", "Hydration Focus"]
    }
};

const MuscleIcon = ({ exercise }: { exercise: string }) => {
    const name = exercise.toLowerCase();

    // Chest
    if (name.includes('bench') || name.includes('chest') || name.includes('pushups') || name.includes('flys') || name.includes('crossover') || name.includes('press')) {
        return (
            <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 border border-red-500/20">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M21,9H15V22H13V16H11V22H9V9H3V7H21V9Z" /><path d="M12,2A2,2 0 0,1 14,4A2,2 0 0,1 12,6A2,2 0 0,1 10,4A2,2 0 0,1 12,2Z" /></svg>
            </div>
        );
    }
    // Back
    if (name.includes('lat') || name.includes('row') || name.includes('deadlift') || name.includes('pull') || name.includes('back')) {
        return (
            <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 border border-blue-500/20">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12,2A2,2 0 0,1 14,4A2,2 0 0,1 12,6A2,2 0 0,1 10,4A2,2 0 0,1 12,2M15,9H19V7H5V9H9V22H11V16H13V22H15V9Z" /></svg>
            </div>
        );
    }
    // Arms (Biceps/Triceps)
    if (name.includes('curl') || name.includes('tricep') || name.includes('extension') || name.includes('skull') || name.includes('bicep') || name.includes('hammer')) {
        return (
            <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center text-green-500 border border-green-500/20">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M11,9H13V22H11V9M5,9V7H11V2H13V7H19V9H13V16H18V18H13V22H11V18H6V16H11V9H5Z" /></svg>
            </div>
        );
    }
    // Legs
    if (name.includes('squat') || name.includes('leg') || name.includes('calf') || name.includes('lunges')) {
        return (
            <div className="w-8 h-8 rounded-full bg-yellow-500/10 flex items-center justify-center text-yellow-500 border border-yellow-500/20">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12,2A2,2 0 0,1 14,4A2,2 0 0,1 12,6A2,2 0 0,1 10,4A2,2 0 0,1 12,2M15,16V22H13V18H11V22H9V16H15M15,9H19V7H5V9H9V14H15V9Z" /></svg>
            </div>
        );
    }
    // Shoulders
    if (name.includes('shoulder') || name.includes('overhead') || name.includes('lateral') || name.includes('front') || name.includes('shrug') || name.includes('face pull')) {
        return (
            <div className="w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-500 border border-purple-500/20">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12,2A2,2 0 0,1 14,4A2,2 0 0,1 12,6A2,2 0 0,1 10,4A2,2 0 0,1 12,2M15,9H19V7H5V9H9V12H15V9M11,14H13V22H11V14Z" /></svg>
            </div>
        );
    }
    // Abs
    if (name.includes('plank') || name.includes('abs') || name.includes('crunch') || name.includes('leg raises')) {
        return (
            <div className="w-8 h-8 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-500 border border-orange-500/20">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12,2A2,2 0 0,1 14,4A2,2 0 0,1 12,6A2,2 0 0,1 10,4A2,2 0 0,1 12,2M21,9H15V14H13V22H11V14H9V9H3V7H21V9Z" /></svg>
            </div>
        );
    }

    // Default / Rest
    return (
        <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-gray-500 border border-white/10">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12.75,2.75C12,2.75 11.2,3.1 10.75,3.7C10.3,3.1 9.5,2.75 8.75,2.75C7.1,2.75 5.75,4.1 5.75,5.75C5.75,10 12.75,14 12.75,14S19.75,10 19.75,5.75C19.75,4.1 18.4,2.75 16.75,2.75C16,2.75 15.2,3.1 14.75,3.7C14.3,3.1 13.5,2.75 12.75,2.75Z" /></svg>
        </div>
    );
};

export default function WorkoutRoutine() {
    const [plan, setPlan] = useState<Record<number, { title: string; exercises: string[] }>>(DEFAULT_PLAN);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingDay, setEditingDay] = useState<number | null>(null);
    const [editFormData, setEditFormData] = useState({ title: '', exercises: '' });
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        const stored = todoStorage.getWorkoutPlan();
        if (stored) {
            setPlan(stored);
        }
    }, []);

    const day = isMounted ? new Date().getDay() : 1;
    const todayPlan = plan[day] || DEFAULT_PLAN[day];

    const openEditModal = (dayIndex: number) => {
        const dayPlan = plan[dayIndex];
        setEditingDay(dayIndex);
        setEditFormData({
            title: dayPlan.title,
            exercises: dayPlan.exercises.join('\n')
        });
        setIsEditModalOpen(true);
    };

    const handleSave = () => {
        if (editingDay === null) return;

        const newPlan = {
            ...plan,
            [editingDay]: {
                title: editFormData.title,
                exercises: editFormData.exercises.split('\n').filter(e => e.trim() !== '')
            }
        };

        setPlan(newPlan);
        todoStorage.saveWorkoutPlan(newPlan);
        setIsEditModalOpen(false);
        setEditingDay(null);
    };

    if (!isMounted) return null;

    return (
        <div className="animate-fade-in relative pb-10">
            {/* Today's Target Card */}
            <div className="relative overflow-hidden bg-white/[0.05] backdrop-blur-xl border border-orange-500/30 rounded-[32px] p-8 mb-8 shadow-2xl group">
                <button
                    onClick={() => openEditModal(day)}
                    className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-orange-500 opacity-0 group-hover:opacity-100 transition-opacity active:scale-90"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                </button>

                <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-orange-500/20 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute bottom-0 left-0 -ml-8 -mb-8 w-32 h-32 bg-red-500/10 rounded-full blur-3xl"></div>

                <div className="relative z-10 flex flex-col items-center text-center">
                    <span className="text-[10px] font-black uppercase tracking-[5px] text-orange-500 mb-2">Today's Focus</span>
                    <h2 className="text-3xl font-black text-white tracking-tight mb-4 uppercase">{todayPlan.title}</h2>
                    <div className="h-1 w-12 bg-orange-500 rounded-full mb-6 shadow-[0_0_10px_rgba(249,115,22,0.5)]"></div>
                    <p className="text-gray-400 text-sm max-w-[240px] leading-relaxed font-medium">
                        Consistency is the key to atomic growth. Crush your session.
                    </p>
                </div>
            </div>

            {/* Exercises List */}
            <div className="space-y-4">
                {todayPlan.exercises.map((exercise, index) => (
                    <div
                        key={index}
                        className="group flex items-center justify-between bg-white/5 backdrop-blur-md border border-white/5 p-5 rounded-[24px] active:scale-[0.98] transition-all hover:bg-white/10 hover:border-orange-500/20 shadow-lg"
                    >
                        <div className="flex items-center gap-4">
                            <MuscleIcon exercise={exercise} />
                            <span className="text-[15px] font-bold text-gray-200">{exercise}</span>
                        </div>

                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">3 Sets</span>
                            <div className="w-5 h-5 rounded-md border border-gray-800 flex items-center justify-center group-hover:border-orange-500/50 transition-colors">
                                <div className="w-1.5 h-1.5 rounded-full bg-gray-800 group-hover:bg-orange-500 transition-colors"></div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Weekly Schedule Preview */}
            <div className="mt-10 pt-8 border-t border-white/5">
                <div className="flex items-center justify-between mb-6 px-2">
                    <span className="text-[9px] font-black uppercase tracking-[3px] text-gray-600">Weekly Strategy</span>
                    <button
                        onClick={() => openEditModal(day)}
                        className="text-[9px] font-black uppercase tracking-[2px] text-orange-500 bg-orange-500/10 px-3 py-1.5 rounded-full border border-orange-500/20 active:scale-95"
                    >
                        Customize Plan
                    </button>
                </div>
                <div className="grid grid-cols-7 gap-1.5 px-2">
                    {[1, 2, 3, 4, 5, 6, 0].map((d) => (
                        <button
                            key={d}
                            onClick={() => openEditModal(d)}
                            className="flex flex-col items-center gap-2 group/day"
                        >
                            <span className={`text-[8px] font-bold uppercase transition-colors ${day === d ? 'text-orange-500' : 'text-gray-700 group-hover/day:text-gray-400'}`}>
                                {['S', 'M', 'T', 'W', 'T', 'F', 'S'][d]}
                            </span>
                            <div className={`w-full h-1 rounded-full transition-all ${day === d ? 'bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.5)]' : 'bg-gray-900 group-hover/day:bg-gray-800'}`} />
                        </button>
                    ))}
                </div>
            </div>

            {/* Edit Modal */}
            {isEditModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 backdrop-blur-xl bg-black/60 animate-in fade-in duration-300">
                    <div className="w-full max-w-[380px] bg-[#111115]/90 border border-white/10 rounded-[40px] p-8 shadow-2xl animate-in zoom-in-95 duration-300">
                        <div className="text-center mb-8">
                            <span className="text-[10px] font-black text-orange-500 uppercase tracking-[4px] mb-2 block">
                                {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][editingDay!]}
                            </span>
                            <h3 className="text-2xl font-black text-white tracking-tight">Modify Daily Plan</h3>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 ml-1">Plan Title</label>
                                <input
                                    type="text"
                                    value={editFormData.title}
                                    onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                                    placeholder="e.g., Chest & Biceps"
                                    className="w-full px-5 py-4 bg-black/40 border border-white/10 rounded-2xl text-[15px] font-bold text-white focus:outline-none focus:border-orange-500 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 ml-1">Exercises (One per line)</label>
                                <textarea
                                    value={editFormData.exercises}
                                    onChange={(e) => setEditFormData({ ...editFormData, exercises: e.target.value })}
                                    placeholder="Exercise 1&#10;Exercise 2..."
                                    rows={5}
                                    className="w-full px-5 py-4 bg-black/40 border border-white/10 rounded-2xl text-[14px] font-medium text-gray-200 focus:outline-none focus:border-orange-500 transition-all resize-none no-scrollbar"
                                />
                            </div>
                        </div>

                        <div className="flex gap-3 mt-8">
                            <button
                                onClick={() => setIsEditModalOpen(false)}
                                className="flex-1 py-4 bg-white/5 text-gray-400 text-[10px] font-black uppercase tracking-widest rounded-2xl active:scale-95 transition-all"
                            >
                                Back
                            </button>
                            <button
                                onClick={handleSave}
                                className="flex-1 py-4 bg-orange-600 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl shadow-lg shadow-orange-900/40 active:scale-95 transition-all"
                            >
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
