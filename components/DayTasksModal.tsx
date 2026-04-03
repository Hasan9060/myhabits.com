'use client';

import { useMemo } from 'react';
import { Todo } from '@/types/todo';
import TodoItem from './TodoItem';

interface DayTasksModalProps {
    date: Date;
    todos: Todo[];
    onClose: () => void;
    onAddTodo: () => void;
    onComplete?: (id: string) => void;
    onDelete?: (id: string) => void;
    onEdit?: (todo: Todo) => void;
    onDuplicate?: (todo: Todo) => void;
    onFocus?: (todo: Todo) => void;
}

// These will be passed from parent in real implementation
interface DayTasksModalWithHandlersProps extends DayTasksModalProps {
    onComplete: (id: string) => void;
    onDelete: (id: string) => void;
    onEdit: (todo: Todo) => void;
    onDuplicate: (todo: Todo) => void;
    onFocus: (todo: Todo) => void;
}

export default function DayTasksModal({
    date,
    todos,
    onClose,
    onAddTodo,
    onComplete,
    onDelete,
    onEdit,
    onDuplicate,
    onFocus
}: DayTasksModalWithHandlersProps) {
    const dateStr = date.toISOString().split('T')[0];

    const dayTodos = useMemo(() => {
        return todos.filter(t => t.date === dateStr);
    }, [todos, dateStr]);

    const completedTodos = useMemo(() => dayTodos.filter(t => t.isCompleted), [dayTodos]);
    const activeTodos = useMemo(() => dayTodos.filter(t => !t.isCompleted), [dayTodos]);

    const completionRate = dayTodos.length > 0
        ? Math.round((completedTodos.length / dayTodos.length) * 100)
        : 0;

    const formatDate = () => {
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric'
        });
    };

    const isToday = () => {
        const today = new Date();
        return date.getDate() === today.getDate() &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear();
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-end justify-center animate-fade-in">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            ></div>

            {/* Modal Content */}
            <div className="relative w-full max-w-lg bg-[#09090b] rounded-t-[32px] border-t border-white/10 animate-slide-up max-h-[85vh] flex flex-col">
                {/* Handle */}
                <div className="flex justify-center pt-3 pb-1">
                    <div className="w-12 h-1.5 bg-gray-800 rounded-full"></div>
                </div>

                {/* Header */}
                <div className="px-6 pt-4 pb-6 border-b border-white/5">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-[10px] font-black uppercase tracking-[3px] text-purple-500">
                                    {isToday() ? 'Today' : 'Selected Date'}
                                </span>
                                {isToday() && (
                                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                                )}
                            </div>
                            <h2 className="text-2xl font-bold text-white">
                                {formatDate()}
                            </h2>
                        </div>
                        <button
                            onClick={onClose}
                            className="w-10 h-10 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-all active:scale-90"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-xl">
                            <div className={`w-2 h-2 rounded-full ${dayTodos.length > 0 ? 'bg-purple-500' : 'bg-gray-600'}`}></div>
                            <span className="text-[11px] font-bold text-gray-400">
                                {dayTodos.length} {dayTodos.length === 1 ? 'Task' : 'Tasks'}
                            </span>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-xl">
                            <div className={`w-2 h-2 rounded-full ${activeTodos.length > 0 ? 'bg-orange-500' : 'bg-gray-600'}`}></div>
                            <span className="text-[11px] font-bold text-gray-400">
                                {activeTodos.length} Active
                            </span>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-xl">
                            <div className={`w-2 h-2 rounded-full ${completedTodos.length > 0 ? 'bg-green-500' : 'bg-gray-600'}`}></div>
                            <span className="text-[11px] font-bold text-gray-400">
                                {completedTodos.length} Done
                            </span>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    {dayTodos.length > 0 && (
                        <div className="mt-4">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">
                                    Daily Progress
                                </span>
                                <span className="text-[10px] font-bold text-gray-400">
                                    {completionRate}%
                                </span>
                            </div>
                            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 transition-all duration-500"
                                    style={{ width: `${completionRate}%` }}
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Tasks List */}
                <div className="flex-1 overflow-y-auto px-6 py-4 no-scrollbar">
                    {dayTodos.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12">
                            <div className="w-16 h-16 rounded-3xl bg-white/5 border border-white/5 flex items-center justify-center mb-4">
                                <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <p className="text-gray-500 font-medium mb-4">No tasks for this day</p>
                            <button
                                onClick={() => {
                                    onClose();
                                    onAddTodo();
                                }}
                                className="px-6 py-3 bg-purple-500 rounded-2xl text-white font-bold uppercase tracking-wider text-sm active:scale-95 transition-all"
                            >
                                Add Task
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {/* Active Tasks */}
                            {activeTodos.length > 0 && (
                                <div>
                                    <h4 className="text-[10px] font-black uppercase tracking-[3px] text-gray-500 mb-3">
                                        Active Tasks
                                    </h4>
                                    <div className="space-y-3">
                                        {activeTodos.map((todo) => (
                                            <TodoItem
                                                key={todo.id}
                                                todo={todo}
                                                onComplete={onComplete}
                                                onDelete={onDelete}
                                                onEdit={onEdit}
                                                onDuplicate={onDuplicate}
                                                onFocus={onFocus}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Completed Tasks */}
                            {completedTodos.length > 0 && (
                                <div className="pt-4">
                                    <h4 className="text-[10px] font-black uppercase tracking-[3px] text-gray-600 mb-3">
                                        Completed
                                    </h4>
                                    <div className="space-y-3">
                                        {completedTodos.map((todo) => (
                                            <TodoItem
                                                key={todo.id}
                                                todo={todo}
                                                onComplete={onComplete}
                                                onDelete={onDelete}
                                                onEdit={onEdit}
                                                onDuplicate={onDuplicate}
                                                onFocus={onFocus}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Add Task Button */}
                <div className="px-6 py-4 border-t border-white/5">
                    <button
                        onClick={() => {
                            onClose();
                            onAddTodo();
                        }}
                        className="w-full py-4 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-2xl text-white font-bold uppercase tracking-widest text-sm shadow-lg shadow-purple-500/20 active:scale-[0.98] transition-all"
                    >
                        Add Task for This Day
                    </button>
                </div>
            </div>
        </div>
    );
}
