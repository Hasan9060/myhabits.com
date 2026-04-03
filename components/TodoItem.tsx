'use client';

import { Todo } from '@/types/todo';
import { useState } from 'react';

interface TodoItemProps {
    todo: Todo;
    onComplete: (id: string) => void;
    onDelete: (id: string) => void;
    onEdit: (todo: Todo) => void;
    onDuplicate: (todo: Todo) => void;
    onFocus?: (todo: Todo) => void;
}

export default function TodoItem({ todo, onComplete, onDelete, onEdit, onDuplicate, onFocus }: TodoItemProps) {
    const [swipeX, setSwipeX] = useState(0);
    const [startX, setStartX] = useState(0);
    const [isSwiping, setIsSwiping] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const MENU_WIDTH = -230;
    const DELETE_THRESHOLD = -290;

    const handleTouchStart = (e: React.TouchEvent) => {
        setStartX(e.touches[0].clientX - swipeX);
        setIsSwiping(true);
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (!isSwiping) return;
        const currentX = e.touches[0].clientX;
        const diff = currentX - startX;

        // Right swipe limit
        if (diff > 100) {
            setSwipeX(100);
        }
        // Left swipe (allow deep swipe for full delete)
        else if (diff < -300) {
            setSwipeX(-300);
        } else {
            setSwipeX(diff);
        }
    };

    const handleTouchEnd = () => {
        setIsSwiping(false);

        // Complete logic (Right swipe)
        if (swipeX > 80) {
            onComplete(todo.id);
            setSwipeX(0);
        }
        // Full Delete logic (Deep left swipe)
        else if (swipeX < DELETE_THRESHOLD) {
            onDelete(todo.id);
            setSwipeX(0);
        }
        // Toggle Menu (Short left swipe)
        else if (swipeX < -40) {
            setSwipeX(MENU_WIDTH);
            setIsMenuOpen(true);
        }
        // Snap back
        else {
            setSwipeX(0);
            setIsMenuOpen(false);
        }
    };

    return (
        <div className="relative overflow-hidden rounded-2xl group bg-[#09090b]">
            {/* Background Actions */}
            <div className="absolute inset-0 flex items-center justify-between">
                {/* Complete Action (Right Side under card when swiped right) */}
                <div className="h-full px-6 flex items-center bg-green-500/20 text-green-500 font-bold text-[10px] uppercase tracking-widest">
                    Complete
                </div>

                {/* Options/Delete Action (Left Side under card when swiped left) */}
                <div className="h-full flex flex-1 justify-end">
                    {/* Options Menu */}
                    <div className="flex h-full items-center gap-1.5 px-3">
                        <button
                            onClick={() => { onFocus?.(todo); setSwipeX(0); }}
                            className="w-11 h-11 rounded-full bg-orange-500/10 text-orange-400 flex items-center justify-center border border-orange-500/20 active:scale-95 transition-all"
                            title="Focus Mode"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                        </button>
                        <button
                            onClick={() => { onEdit(todo); setSwipeX(0); }}
                            className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center border border-blue-500/20 active:scale-90 transition-all"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                        </button>
                        <button
                            onClick={() => { onDuplicate(todo); setSwipeX(0); }}
                            className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center border border-purple-500/20 active:scale-90 transition-all"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" /></svg>
                        </button>
                        <button
                            onClick={() => { onDelete(todo.id); setSwipeX(0); }}
                            className="w-11 h-11 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center border border-red-500/20 active:scale-90 transition-all"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                    </div>

                    {/* Full Swipe Text Overlay */}
                    <div className={`absolute inset-0 bg-red-500 flex items-center justify-end px-10 transition-opacity ${swipeX < DELETE_THRESHOLD ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                        <span className="text-white font-black text-xs uppercase tracking-[4px]">Delete Task</span>
                    </div>
                </div>
            </div>

            {/* Main Content Card */}
            <div
                className={`relative bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-4.5 transition-transform ${isSwiping ? 'transition-none' : 'transition-transform duration-300'
                    } ${todo.isCompleted ? 'opacity-40' : ''}`}
                style={{ transform: `translateX(${swipeX}px)` }}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                onClick={() => setSwipeX(0)} // Close menu on click
            >
                <div className="flex items-start gap-4">
                    <button
                        onClick={(e) => { e.stopPropagation(); onComplete(todo.id); }}
                        className="flex-shrink-0 w-6 h-6 mt-0.5 rounded-lg border-2 flex items-center justify-center transition-all duration-300 touch-feedback"
                        style={{
                            background: todo.isCompleted ? 'linear-gradient(135deg, #22c55e, #16a34a)' : 'transparent',
                            borderColor: todo.isCompleted ? '#22c55e' : '#3f3f46'
                        }}
                    >
                        {todo.isCompleted && (
                            <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7" />
                            </svg>
                        )}
                    </button>

                    <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3 mb-1.5">
                            <h3 className={`text-[17px] font-bold text-gray-100 leading-tight transition-all ${todo.isCompleted ? 'line-through text-gray-500' : ''}`}>
                                {todo.title}
                            </h3>
                            {todo.isImportant && (
                                <div className="px-1.5 py-0.5 rounded-md bg-orange-500/10 flex-shrink-0">
                                    <svg className="w-3.5 h-3.5 text-orange-500 fill-current" viewBox="0 0 24 24">
                                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                                    </svg>
                                </div>
                            )}
                        </div>

                        {todo.description && (
                            <p className={`text-sm text-gray-500 mb-3 line-clamp-2 leading-snug ${todo.isCompleted ? 'text-gray-600' : ''}`}>
                                {todo.description}
                            </p>
                        )}

                        <div className="flex flex-wrap items-center gap-y-2 gap-x-4">
                            <div className="flex items-center gap-1.5">
                                <div className={`w-1.5 h-1.5 rounded-full ${todo.priority === 'high' ? 'bg-red-500' :
                                    todo.priority === 'medium' ? 'bg-orange-500' : 'bg-blue-500'
                                    }`} />
                                <span className="text-[11px] font-black uppercase tracking-wider text-gray-500">
                                    {todo.priority}
                                </span>
                            </div>

                            {/* Date with Day */}
                            <div className="flex items-center gap-1.5 text-gray-400">
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                <span className="text-[11px] font-bold">
                                    {new Date(todo.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                                </span>
                            </div>

                            {/* 12-Hour Time */}
                            <div className="flex items-center gap-1.5 text-gray-400">
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <span className="text-[11px] font-bold">
                                    {(() => {
                                        const formatTime = (t: string) => {
                                            const [h, m] = t.split(':');
                                            const hours = parseInt(h);
                                            const suffix = hours >= 12 ? 'PM' : 'AM';
                                            const h12 = hours % 12 || 12;
                                            return `${h12}:${m} ${suffix}`;
                                        };
                                        return `${formatTime(todo.time)}${todo.endTime ? ` — ${formatTime(todo.endTime)}` : ''}`;
                                    })()}
                                </span>
                            </div>

                            {/* Recurrence Indicator */}
                            {todo.recurrence && todo.recurrence.type !== 'none' && (
                                <div className="flex items-center gap-1.5 text-purple-400" title={todo.recurrence.type + ' recurrence'}>
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 2m0 0H6m0 0a8.001 8.001 0 0011.818-2M4 4v12a2 2 0 002 2h12a2 2 0 002-2V4m0 0a2 2 0 10-4m0 0v12a2 2 0 002 2h12a2 2 0 002-2V4" />
                                    </svg>
                                    <span className="text-[10px] font-bold uppercase">
                                        {todo.recurrence.type === 'daily' ? 'Daily' :
                                         todo.recurrence.type === 'weekly' ? 'Weekly' :
                                         todo.recurrence.type === 'monthly' ? 'Monthly' :
                                         todo.recurrence.type === 'yearly' ? 'Yearly' : 'Repeats'}
                                    </span>
                                </div>
                            )}
                            {todo.category === 'Life' && todo.assignmentType && (
                                <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-400 border border-purple-500/10">
                                    {todo.assignmentType}
                                </span>
                            )}

                            {todo.category === 'Ibadat' && todo.ibadatType && (
                                <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-400 border border-blue-500/10">
                                    {todo.ibadatType}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
