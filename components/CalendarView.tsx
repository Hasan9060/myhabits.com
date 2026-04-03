'use client';

import { useState, useMemo } from 'react';
import { Todo } from '@/types/todo';
import CalendarDay from './CalendarDay';
import DayTasksModal from './DayTasksModal';

interface CalendarViewProps {
    todos: Todo[];
    onAddTodo: (date: string) => void;
    onComplete?: (id: string) => void;
    onDelete?: (id: string) => void;
    onEdit?: (todo: Todo) => void;
    onDuplicate?: (todo: Todo) => void;
    onFocus?: (todo: Todo) => void;
}

interface DayTasks {
    total: number;
    completed: number;
    pending: number;
    important: number;
}

export default function CalendarView({ todos, onAddTodo, onComplete, onDelete, onEdit, onDuplicate, onFocus }: CalendarViewProps) {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [animatingDirection, setAnimatingDirection] = useState<'left' | 'right' | null>(null);

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    // Get days in month
    const daysInMonth = useMemo(() => new Date(year, month + 1, 0).getDate(), [year, month]);

    // Get first day of month (0 = Sunday, 6 = Saturday)
    const firstDayOfMonth = useMemo(() => new Date(year, month, 1).getDay(), [year, month]);

    // Get tasks for each date
    const getTasksForDate = (date: Date): DayTasks => {
        const dateStr = date.toISOString().split('T')[0];
        const dayTasks = todos.filter(t => t.date === dateStr);

        return {
            total: dayTasks.length,
            completed: dayTasks.filter(t => t.isCompleted).length,
            pending: dayTasks.filter(t => !t.isCompleted).length,
            important: dayTasks.filter(t => t.isImportant).length
        };
    };

    // Generate calendar days
    const calendarDays = useMemo(() => {
        const days: { date: Date; isCurrentMonth: boolean }[] = [];

        // Previous month days
        const prevMonthDays = new Date(year, month, 0).getDate();
        for (let i = firstDayOfMonth - 1; i >= 0; i--) {
            days.push({
                date: new Date(year, month - 1, prevMonthDays - i),
                isCurrentMonth: false
            });
        }

        // Current month days
        for (let day = 1; day <= daysInMonth; day++) {
            days.push({
                date: new Date(year, month, day),
                isCurrentMonth: true
            });
        }

        // Next month days (to complete 6 rows)
        const remainingDays = 42 - days.length;
        for (let day = 1; day <= remainingDays; day++) {
            days.push({
                date: new Date(year, month + 1, day),
                isCurrentMonth: false
            });
        }

        return days;
    }, [year, month, daysInMonth, firstDayOfMonth]);

    const isToday = (date: Date) => {
        const today = new Date();
        return date.getDate() === today.getDate() &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear();
    };

    const goToPreviousMonth = () => {
        setAnimatingDirection('right');
        setTimeout(() => {
            setCurrentDate(new Date(year, month - 1));
            setAnimatingDirection(null);
        }, 150);
    };

    const goToNextMonth = () => {
        setAnimatingDirection('left');
        setTimeout(() => {
            setCurrentDate(new Date(year, month + 1));
            setAnimatingDirection(null);
        }, 150);
    };

    const goToToday = () => {
        setCurrentDate(new Date());
    };

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];

    const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

    return (
        <>
            <div className="flex flex-col h-full animate-fade-in">
                {/* Header */}
                <div className="px-4 pt-6 pb-4">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <button
                                onClick={goToPreviousMonth}
                                className="w-10 h-10 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-all active:scale-90"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                                </svg>
                            </button>

                            <button
                                onClick={goToToday}
                                className="px-4 py-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 text-[11px] font-bold uppercase tracking-wider hover:bg-purple-500/20 transition-all active:scale-95"
                            >
                                Today
                            </button>

                            <button
                                onClick={goToNextMonth}
                                className="w-10 h-10 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-all active:scale-90"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                                </svg>
                            </button>
                        </div>

                        <h2 className="text-xl font-bold text-white">
                            {monthNames[month]} {year}
                        </h2>
                    </div>

                    {/* Calendar Grid */}
                    <div className="bg-[#111115] border border-white/5 rounded-[32px] p-4">
                        {/* Weekday Headers */}
                        <div className="grid grid-cols-7 gap-1 mb-2">
                            {weekDays.map((day, index) => (
                                <div
                                    key={index}
                                    className="text-center py-2"
                                >
                                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-600">
                                        {day}
                                    </span>
                                </div>
                            ))}
                        </div>

                        {/* Calendar Days */}
                        <div className={`grid grid-cols-7 gap-1 transition-all duration-300 ${
                            animatingDirection === 'left' ? 'opacity-0 -translate-x-4' :
                            animatingDirection === 'right' ? 'opacity-0 translate-x-4' :
                            'opacity-100 translate-x-0'
                        }`}>
                            {calendarDays.map((dayInfo, index) => {
                                const tasks = getTasksForDate(dayInfo.date);
                                return (
                                    <CalendarDay
                                        key={index}
                                        date={dayInfo.date}
                                        isCurrentMonth={dayInfo.isCurrentMonth}
                                        isToday={isToday(dayInfo.date)}
                                        tasks={tasks}
                                        onClick={() => setSelectedDate(dayInfo.date)}
                                    />
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Legend */}
                <div className="px-6 pb-6">
                    <div className="flex items-center justify-center gap-6 py-3 bg-[#111115] border border-white/5 rounded-2xl">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Active</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-green-500"></div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Done</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Important</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Day Tasks Modal */}
            {selectedDate && (
                <DayTasksModal
                    date={selectedDate}
                    todos={todos}
                    onClose={() => setSelectedDate(null)}
                    onAddTodo={() => {
                        setSelectedDate(null);
                        onAddTodo(selectedDate.toISOString().split('T')[0]);
                    }}
                    onComplete={onComplete || (() => {})}
                    onDelete={onDelete || (() => {})}
                    onEdit={onEdit || (() => {})}
                    onDuplicate={onDuplicate || (() => {})}
                    onFocus={onFocus || (() => {})}
                />
            )}
        </>
    );
}
