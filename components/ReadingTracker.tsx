'use client';

import { useState, useEffect } from 'react';
import { Book } from '@/types/todo';
import { todoStorage } from '@/lib/storage';

export default function ReadingTracker() {
    const [books, setBooks] = useState<Book[]>([]);
    const [isAdding, setIsAdding] = useState(false);
    const [newBook, setNewBook] = useState({ name: '', totalPages: '' });

    useEffect(() => {
        setBooks(todoStorage.getBooks());
    }, []);

    const handleAddBook = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newBook.name.trim()) return;

        const book: Book = {
            id: Date.now().toString(),
            name: newBook.name,
            startDate: new Date().toISOString().split('T')[0],
            currentPage: 0,
            totalPages: newBook.totalPages ? parseInt(newBook.totalPages) : undefined
        };

        todoStorage.addBook(book);
        setBooks(todoStorage.getBooks());
        setNewBook({ name: '', totalPages: '' });
        setIsAdding(false);
    };

    const handleUpdatePage = (id: string, newPage: number) => {
        const book = books.find(b => b.id === id);
        if (book) {
            const updated = { ...book, currentPage: Math.max(0, newPage), lastRead: new Date().toLocaleDateString() };
            todoStorage.updateBook(updated);
            setBooks(todoStorage.getBooks());
        }
    };

    const handleDeleteBook = (id: string) => {
        todoStorage.deleteBook(id);
        setBooks(todoStorage.getBooks());
    };

    return (
        <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <span className="text-[10px] font-black uppercase tracking-[4px] text-purple-500 mb-1 block">Library</span>
                    <h2 className="text-2xl font-bold text-white tracking-tight">Active Reading</h2>
                </div>
                <button
                    onClick={() => setIsAdding(true)}
                    className="w-12 h-12 bg-purple-600 rounded-2xl flex items-center justify-center text-white shadow-lg active:scale-95 transition-all"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
                </button>
            </div>

            {isAdding && (
                <form onSubmit={handleAddBook} className="mb-8 p-6 bg-white/[0.03] backdrop-blur-xl border border-purple-500/30 rounded-3xl animate-slide-down">
                    <div className="mb-4">
                        <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 ml-1">Book Name</label>
                        <input
                            type="text"
                            value={newBook.name}
                            onChange={(e) => setNewBook({ ...newBook, name: e.target.value })}
                            placeholder="Name of the book..."
                            className="w-full px-5 py-4 bg-black/40 border border-white/5 rounded-2xl text-[15px] text-white focus:outline-none focus:border-purple-500 transition-all font-medium"
                            autoFocus
                        />
                    </div>
                    <div className="mb-6">
                        <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 ml-1">Total Pages (Optional)</label>
                        <input
                            type="number"
                            value={newBook.totalPages}
                            onChange={(e) => setNewBook({ ...newBook, totalPages: e.target.value })}
                            placeholder="Total number of pages..."
                            className="w-full px-5 py-4 bg-black/40 border border-white/5 rounded-2xl text-[15px] text-white focus:outline-none focus:border-purple-500 transition-all font-medium"
                        />
                    </div>
                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={() => setIsAdding(false)}
                            className="flex-1 py-4 bg-white/5 text-gray-400 text-[10px] font-black uppercase tracking-widest rounded-2xl"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="flex-1 py-4 bg-purple-600 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl shadow-lg shadow-purple-900/40"
                        >
                            Add Book
                        </button>
                    </div>
                </form>
            )}

            {books.length === 0 ? (
                <div className="text-center py-16 px-8 bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-3xl">
                    <p className="text-gray-500 text-sm font-medium">No books tracked yet. Start your reading journey today!</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {books.map((book) => (
                        <div key={book.id} className="relative bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-[32px] p-7 group">
                            <div className="flex items-start justify-between mb-4">
                                <div>
                                    <h3 className="text-lg font-bold text-white mb-1">{book.name}</h3>
                                    <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">Started: {new Date(book.startDate).toLocaleDateString()}</p>
                                </div>
                                <button
                                    onClick={() => handleDeleteBook(book.id)}
                                    className="opacity-0 group-hover:opacity-100 w-8 h-8 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center transition-opacity"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                </button>
                            </div>

                            <div className="flex items-center justify-between gap-4">
                                <div className="flex-1">
                                    <div className="flex justify-between text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-2">
                                        <span>Current Page</span>
                                        <span>{book.currentPage} {book.totalPages ? `/ ${book.totalPages}` : ''}</span>
                                    </div>
                                    <div className="h-2 w-full bg-black rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-purple-600 transition-all duration-500"
                                            style={{ width: `${book.totalPages ? (book.currentPage / book.totalPages) * 100 : 30}%` }}
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => handleUpdatePage(book.id, book.currentPage - 1)}
                                        className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white active:scale-90 transition-all"
                                    >
                                        -
                                    </button>
                                    <button
                                        onClick={() => handleUpdatePage(book.id, book.currentPage + 1)}
                                        className="w-10 h-10 rounded-xl bg-purple-600/20 text-purple-400 border border-purple-500/20 flex items-center justify-center font-bold active:scale-90 transition-all"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>

                            {book.lastRead && (
                                <div className="mt-4 pt-4 border-t border-white/5">
                                    <span className="text-[10px] text-gray-600 font-medium">Last session: {book.lastRead}</span>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
