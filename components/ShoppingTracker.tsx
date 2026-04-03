'use client';

import { useState, useEffect } from 'react';
import { ShoppingItem } from '@/types/todo';
import { todoStorage } from '@/lib/storage';

export default function ShoppingTracker() {
    const [items, setItems] = useState<ShoppingItem[]>([]);
    const [isAdding, setIsAdding] = useState(false);
    const [formData, setFormData] = useState({ name: '', quantity: '', unit: 'Kilo', shopName: '' });
    const [recordingPriceForItem, setRecordingPriceForItem] = useState<string | null>(null);
    const [priceInput, setPriceInput] = useState('');

    useEffect(() => {
        setItems(todoStorage.getShoppingItems());
    }, []);

    const handleAddItem = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name.trim()) return;

        const newItem: ShoppingItem = {
            id: Date.now().toString(),
            name: formData.name.trim(),
            quantity: formData.quantity,
            unit: formData.unit,
            shopName: formData.shopName,
            isBought: false,
            date: new Date().toISOString()
        };

        todoStorage.addShoppingItem(newItem);
        setItems(todoStorage.getShoppingItems());
        setFormData({ name: '', quantity: '', unit: 'Kilo', shopName: '' });
        setIsAdding(false);
    };

    const handleToggleBought = (item: ShoppingItem) => {
        if (!item.isBought) {
            setRecordingPriceForItem(item.id);
            setPriceInput('');
        } else {
            const updated = { ...item, isBought: false, price: undefined };
            todoStorage.updateShoppingItem(updated);
            setItems(todoStorage.getShoppingItems());
        }
    };

    const handleSavePrice = () => {
        if (!recordingPriceForItem) return;
        const item = items.find(i => i.id === recordingPriceForItem);
        if (item) {
            const updated = { ...item, isBought: true, price: parseFloat(priceInput) || 0 };
            todoStorage.updateShoppingItem(updated);
            setItems(todoStorage.getShoppingItems());
        }
        setRecordingPriceForItem(null);
        setPriceInput('');
    };

    const handleDeleteItem = (id: string) => {
        todoStorage.deleteShoppingItem(id);
        setItems(todoStorage.getShoppingItems());
    };

    const totalSpent = items.reduce((acc, curr) => acc + (curr.price || 0), 0);
    const pendingItems = items.filter(i => !i.isBought);
    const completedItems = items.filter(i => i.isBought);

    return (
        <div className="animate-fade-in pb-20">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <span className="text-[10px] font-black uppercase tracking-[4px] text-blue-500 mb-1 block">Purchasing List</span>
                    <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                        Shopping Buddy
                        <span className="text-gray-500 text-sm font-medium">({pendingItems.length} remains)</span>
                    </h2>
                </div>
                <button
                    onClick={() => setIsAdding(true)}
                    className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-black shadow-lg active:scale-95 transition-all outline-none"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
                </button>
            </div>

            {/* Total Spent Summary */}
            <div className="mb-8 p-6 bg-blue-600/10 backdrop-blur-md border border-blue-500/20 rounded-[32px] flex items-center justify-between">
                <div>
                    <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Total Expense</p>
                    <p className="text-2xl font-black text-white">Rs. {totalSpent.toLocaleString()}</p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center">
                    <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                </div>
            </div>

            {isAdding && (
                <form onSubmit={handleAddItem} className="mb-8 p-6 bg-white/[0.03] backdrop-blur-xl border border-blue-500/30 rounded-[32px] animate-slide-down">
                    <div className="mb-4">
                        <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 ml-1">Item Name</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            placeholder="e.g., Milk, Sugar, Fruit"
                            className="w-full px-5 py-4 bg-black/40 border border-white/5 rounded-2xl text-[15px] text-white focus:outline-none focus:border-blue-500 transition-all font-medium"
                            autoFocus
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 ml-1">Quantity</label>
                            <div className="flex bg-black/40 rounded-2xl overflow-hidden border border-white/5">
                                <input
                                    type="text"
                                    value={formData.quantity}
                                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                                    placeholder="Qty"
                                    className="w-1/2 px-4 py-4 bg-transparent text-sm text-white focus:outline-none"
                                />
                                <select
                                    value={formData.unit}
                                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                                    className="w-1/2 bg-white/5 text-[10px] font-black uppercase tracking-widest text-blue-400 outline-none px-2"
                                >
                                    <option value="Kilo">Kilo</option>
                                    <option value="Pao">Pao</option>
                                    <option value="Gram">Gram</option>
                                    <option value="Liter">Liter</option>
                                    <option value="Dozen">Dozen</option>
                                    <option value="Piece">Piece</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 ml-1">Shop Name</label>
                            <input
                                type="text"
                                value={formData.shopName}
                                onChange={(e) => setFormData({ ...formData, shopName: e.target.value })}
                                placeholder="Store name"
                                className="w-full px-5 py-4 bg-black/40 border border-white/5 rounded-2xl text-sm text-white focus:outline-none focus:border-blue-500 transition-all font-medium"
                            />
                        </div>
                    </div>


                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={() => setIsAdding(false)}
                            className="flex-1 py-4 bg-gray-900 text-gray-400 text-xs font-bold uppercase tracking-widest rounded-2xl"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="flex-1 py-4 bg-blue-600 text-white text-xs font-bold uppercase tracking-widest rounded-2xl shadow-lg shadow-blue-900/20"
                        >
                            Add to List
                        </button>
                    </div>
                </form>
            )}

            {/* Items List */}
            <div className="space-y-4">
                {items.length === 0 && !isAdding && (
                    <div className="text-center py-16 bg-[#111115] border border-white/5 rounded-[32px]">
                        <p className="text-gray-600 text-sm font-bold uppercase tracking-widest">List is empty</p>
                    </div>
                )}

                {/* Pending Section */}
                {pendingItems.length > 0 && (
                    <div className="space-y-3">
                        <h3 className="text-[10px] font-black text-gray-600 uppercase tracking-[3px] ml-4">To Buy</h3>
                        {pendingItems.map(item => (
                            <div key={item.id} className="bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-[32px] p-4 flex items-center justify-between group">
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={() => handleToggleBought(item)}
                                        className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-500 hover:text-white transition-all"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                                    </button>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-white font-bold tracking-tight">{item.name}</span>
                                            {item.quantity && (
                                                <span className="text-[9px] font-black uppercase text-blue-500 bg-blue-500/10 px-1.5 py-0.5 rounded">
                                                    {item.quantity} {item.unit}
                                                </span>
                                            )}
                                        </div>
                                        {item.shopName && (
                                            <p className="text-[10px] text-gray-600 font-bold uppercase tracking-[1px] mt-0.5">
                                                Store: {item.shopName}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDeleteItem(item.id)}
                                    className="p-3 text-gray-800"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                {/* Completed Section */}
                {completedItems.length > 0 && (
                    <div className="space-y-3 pt-4">
                        <h3 className="text-[10px] font-black text-gray-700 uppercase tracking-[3px] ml-4">Acquired</h3>
                        {completedItems.map(item => (
                            <div key={item.id} className="bg-[#0a0a0c] border border-white/5 rounded-3xl p-4 flex items-center justify-between opacity-60 group">
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={() => handleToggleBought(item)}
                                        className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/20"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                                    </button>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <p className="text-gray-400 font-bold line-through tracking-tight">{item.name}</p>
                                            {item.quantity && (
                                                <span className="text-[8px] font-black text-gray-600 line-through">
                                                    {item.quantity} {item.unit}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2 mt-0.5">
                                            <p className="text-blue-500 text-[10px] font-black uppercase tracking-widest">Rs. {item.price?.toLocaleString()}</p>
                                            {item.shopName && (
                                                <span className="text-[8px] text-gray-800 font-bold uppercase">@{item.shopName}</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDeleteItem(item.id)}
                                    className="p-3 text-gray-800"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Price Input Lightbox */}
            {recordingPriceForItem && (
                <div className="fixed inset-0 z-[250] flex items-center justify-center px-6 backdrop-blur-md bg-black/60 animate-in fade-in">
                    <div className="w-full max-w-[340px] bg-[#111115] border border-blue-500/30 rounded-[40px] p-8 shadow-2xl animate-in zoom-in-95">
                        <div className="text-center mb-6">
                            <span className="text-[10px] font-black text-blue-500 uppercase tracking-[4px] mb-2 block">Item Purchased</span>
                            <h3 className="text-xl font-bold text-white tracking-tight">How much did it cost?</h3>
                        </div>
                        <input
                            type="number"
                            value={priceInput}
                            onChange={(e) => setPriceInput(e.target.value)}
                            placeholder="Enter Price in Rs."
                            className="w-full px-6 py-5 bg-black border border-white/10 rounded-3xl text-center text-2xl font-black text-white focus:outline-none focus:border-blue-500 transition-all mb-6 placeholder-gray-800"
                            autoFocus
                        />
                        <div className="flex gap-3">
                            <button
                                onClick={() => setRecordingPriceForItem(null)}
                                className="flex-1 py-4 bg-gray-900 text-gray-500 text-[10px] font-black uppercase tracking-widest rounded-2xl"
                            >
                                Skip
                            </button>
                            <button
                                onClick={handleSavePrice}
                                className="flex-1 py-4 bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl shadow-lg shadow-blue-500/20"
                            >
                                Save Price
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
