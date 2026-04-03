'use client';

import { useMemo } from 'react';

interface CalendarDayProps {
    date: Date;
    isCurrentMonth: boolean;
    isToday: boolean;
    tasks: {
        total: number;
        completed: number;
        pending: number;
        important: number;
    };
    onClick: () => void;
}

export default function CalendarDay({ date, isCurrentMonth, isToday, tasks, onClick }: CalendarDayProps) {
    const dayNumber = date.getDate();

    const hasTasks = tasks.total > 0;
    const allCompleted = hasTasks && tasks.completed === tasks.total;
    const hasImportant = tasks.important > 0;

    // Generate task indicator dots (max 3)
    const taskDots = useMemo(() => {
        const dots: Array<{ color: string; key: string }> = [];
        const maxDots = 3;

        // Add pending task dots (purple)
        for (let i = 0; i < Math.min(tasks.pending, maxDots); i++) {
            dots.push({ color: 'bg-purple-500', key: `pending-${i}` });
        }

        // Add completed dot if any (green) - replaces one pending
        if (tasks.completed > 0 && dots.length < maxDots) {
            dots.push({ color: 'bg-green-500', key: 'completed' });
        }

        // Add important dot (orange) - replaces one
        if (hasImportant && dots.length < maxDots) {
            dots.push({ color: 'bg-orange-500', key: 'important' });
        }

        return dots.slice(0, maxDots);
    }, [tasks, hasImportant]);

    return (
        <button
            onClick={onClick}
            className={`
                relative aspect-square rounded-2xl flex flex-col items-center justify-center
                transition-all duration-300 active:scale-90 cursor-pointer
                ${isCurrentMonth
                    ? isToday
                        ? 'bg-gradient-to-br from-purple-600 to-indigo-600 shadow-lg shadow-purple-500/20'
                        : hasTasks
                            ? 'bg-white/5 hover:bg-white/10 border border-white/5'
                            : 'bg-transparent hover:bg-white/[0.02]'
                    : 'text-gray-700 hover:bg-white/[0.01]'
                }
            `}
        >
            {/* Day Number */}
            <span
                className={`
                    text-sm font-semibold transition-colors
                    ${isCurrentMonth
                        ? isToday
                            ? 'text-white'
                            : 'text-gray-300'
                        : 'text-gray-700'
                    }
                `}
            >
                {dayNumber}
            </span>

            {/* Today Indicator Ring */}
            {isToday && !isCurrentMonth && (
                <span className="absolute inset-1 rounded-2xl border-2 border-purple-500/30"></span>
            )}

            {/* Task Dots */}
            {hasTasks && isCurrentMonth && (
                <div className="flex items-center gap-0.5 mt-1">
                    {taskDots.map((dot, index) => (
                        <div
                            key={dot.key}
                            className={`w-1 h-1 rounded-full ${dot.color} ${
                                isToday ? 'bg-white/80' : ''
                            }`}
                            style={{
                                animationDelay: `${index * 50}ms`
                            }}
                        />
                    ))}
                </div>
            )}

            {/* Task Count Badge (if more than 3 tasks) */}
            {hasTasks && tasks.total > 3 && isCurrentMonth && (
                <div className={`
                    absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center
                    text-[9px] font-bold
                    ${isToday
                        ? 'bg-white text-purple-600'
                        : 'bg-purple-500 text-white'
                    }
                `}>
                    {tasks.total}
                </div>
            )}

            {/* Completion Ring for fully completed days */}
            {allCompleted && !isToday && isCurrentMonth && (
                <div className="absolute inset-0 rounded-2xl border-2 border-green-500/30 pointer-events-none"></div>
            )}
        </button>
    );
}
