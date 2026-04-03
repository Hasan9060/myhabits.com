'use client';

import { useState, useEffect, useRef } from 'react';
import { Todo } from '@/types/todo';

interface SearchModalProps {
    isOpen: boolean;
    onClose: () => void;
    todos: Todo[];
    onTodoClick: (todo: Todo) => void;
}

export default function SearchModal({ isOpen, onClose, todos, onTodoClick }: SearchModalProps) {
    const [query, setQuery] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 100);
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
            setQuery('');
        }
    }, [isOpen]);

    const results = query.trim() === ''
        ? []
        : todos.filter(t =>
            t.title.toLowerCase().includes(query.toLowerCase()) ||
            t.description?.toLowerCase().includes(query.toLowerCase())
        ).slice(0, 5);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[200] flex items-start justify-center pt-20 px-6 backdrop-blur-md bg-black/60 animate-in fade-in duration-300">
            {/* Backdrop click to close */}
            <div className="absolute inset-0" onClick={onClose} />

            <div className="relative w-full max-w-[400px] bg-[#111115] border border-white/10 rounded-[32px] overflow-hidden shadow-[0_30px_60px_-12px_rgba(0,0,0,0.8)] animate-in slide-in-from-top-4 duration-500">
                <div className="p-4 flex items-center gap-4 border-b border-white/5 bg-white/[0.02]">
                    <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search your life..."
                        className="flex-1 bg-transparent border-none text-white text-[16px] placeholder-gray-600 focus:outline-none py-2"
                    />
                    <button onClick={onClose} className="p-2 text-gray-500 hover:text-white transition-colors">
                        <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-bold bg-white/5 border border-white/10 rounded-md">ESC</kbd>
                    </button>
                </div>

                <div className="max-h-[350px] overflow-y-auto no-scrollbar py-2">
                    {query.trim() === '' ? (
                        <div className="px-6 py-12 text-center">
                            <p className="text-gray-600 text-xs font-bold uppercase tracking-widest">Type to find tasks</p>
                        </div>
                    ) : results.length === 0 ? (
                        <div className="px-6 py-12 text-center">
                            <p className="text-gray-500 text-sm font-medium">No matches found for "{query}"</p>
                        </div>
                    ) : (
                        results.map(todo => (
                            <button
                                key={todo.id}
                                onClick={() => {
                                    onTodoClick(todo);
                                    onClose();
                                }}
                                className="w-full px-6 py-4 flex items-center gap-4 hover:bg-white/[0.03] transition-colors border-b border-white/5 last:border-none group text-left"
                            >
                                <div className={`w-2 h-2 rounded-full shrink-0 ${todo.priority === 'high' ? 'bg-red-500' :
                                        todo.priority === 'medium' ? 'bg-orange-500' : 'bg-blue-500'
                                    }`} />
                                <div className="flex-1 min-w-0">
                                    <h4 className="text-white text-[15px] font-bold truncate group-hover:text-purple-400 transition-colors uppercase tracking-[0.5px]">
                                        {todo.title}
                                    </h4>
                                    <p className="text-[11px] text-gray-500 font-medium tracking-tight">
                                        {todo.category} • {todo.time}
                                    </p>
                                </div>
                                <svg className="w-4 h-4 text-gray-700 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            </button>
                        ))
                    )}
                </div>

                <div className="px-6 py-4 bg-white/[0.01] border-t border-white/5 flex items-center justify-between">
                    <span className="text-[9px] font-black uppercase tracking-widest text-gray-600">Quick Search</span>
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1">
                            <kbd className="px-1.5 py-0.5 text-[9px] font-black bg-white/5 border border-white/10 rounded-md text-gray-500">↑↓</kbd>
                            <span className="text-[9px] font-bold text-gray-700">Navigate</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <kbd className="px-1.5 py-0.5 text-[9px] font-black bg-white/5 border border-white/10 rounded-md text-gray-500">↵</kbd>
                            <span className="text-[9px] font-bold text-gray-700">Open</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
