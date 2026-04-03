'use client';

import { useState, useEffect } from 'react';
import { Todo } from '@/types/todo';

interface TimeBlock {
  id: string;
  time: string;
  duration: number;
  title: string;
  category: string;
  completed: boolean;
}

export default function TimeBlocking({ todos }: { todos: Todo[] }) {
  const [blocks, setBlocks] = useState<TimeBlock[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    const today = currentDate.toISOString().split('T')[0];
    const saved = localStorage.getItem(`timeblocks-${today}`);
    if (saved) {
      setBlocks(JSON.parse(saved));
    } else {
      // Initialize with default time blocks
      setBlocks([
        { id: '1', time: '06:00', duration: 1, title: 'Fajr Prayer', category: 'ibadat', completed: false },
        { id: '2', time: '07:00', duration: 2, title: 'Morning Routine', category: 'personal', completed: false },
        { id: '3', time: '09:00', duration: 3, title: 'University/Study', category: 'career', completed: false },
        { id: '4', time: '12:00', duration: 1, title: 'Dhuhr & Lunch', category: 'ibadat', completed: false },
        { id: '5', time: '13:00', duration: 3, title: 'Study Session', category: 'career', completed: false },
        { id: '6', time: '16:00', duration: 1, title: 'Asr Prayer', category: 'ibadat', completed: false },
        { id: '7', time: '17:00', duration: 2, title: 'Gym/Exercise', category: 'health', completed: false },
        { id: '8', time: '19:00', duration: 1, title: 'Maghrib Prayer', category: 'ibadat', completed: false },
        { id: '9', time: '20:00', duration: 2, title: 'Study/Work', category: 'career', completed: false },
        { id: '10', time: '22:00', duration: 1, title: 'Isha Prayer', category: 'ibadat', completed: false },
      ]);
    }
  }, [currentDate]);

  const saveBlocks = (newBlocks: TimeBlock[]) => {
    const today = currentDate.toISOString().split('T')[0];
    localStorage.setItem(`timeblocks-${today}`, JSON.stringify(newBlocks));
    setBlocks(newBlocks);
  };

  const toggleBlock = (id: string) => {
    saveBlocks(blocks.map(b => b.id === id ? { ...b, completed: !b.completed } : b));
  };

  const updateBlock = (id: string, field: keyof TimeBlock, value: any) => {
    saveBlocks(blocks.map(b => b.id === id ? { ...b, field: value } : b));
  };

  const getCurrentBlock = () => {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();

    for (const block of blocks) {
      const [hours, minutes] = block.time.split(':').map(Number);
      const blockTime = hours * 60 + minutes;
      if (currentTime >= blockTime && currentTime < blockTime + block.duration * 60) {
        return block;
      }
    }
    return null;
  };

  const currentBlock = getCurrentBlock();
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'ibadat': return 'bg-green-500';
      case 'career': return 'bg-blue-500';
      case 'health': return 'bg-orange-500';
      case 'personal': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <span className="text-[10px] font-black uppercase tracking-[4px] text-blue-500 mb-1 block">
            Time Blocking
          </span>
          <h2 className="text-2xl font-bold text-white tracking-tight">Daily Schedule</h2>
        </div>
      </div>

      {/* Current Time Indicator */}
      {currentBlock && (
        <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30 rounded-2xl p-4 mb-6">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-xl ${getCategoryColor(currentBlock.category)} flex items-center justify-center text-2xl animate-pulse`}>
              🔴
            </div>
            <div>
              <p className="text-[10px] text-gray-500">NOW</p>
              <p className="text-lg font-bold text-white">{currentBlock.title}</p>
              <p className="text-xs text-gray-400">
                {currentBlock.time} - {currentBlock.duration} hour
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Timeline */}
      <div className="space-y-2">
        {blocks.map((block, index) => {
          const [hours, minutes] = block.time.split(':').map(Number);
          const blockStart = hours * 60 + minutes;
          const blockEnd = blockStart + block.duration * 60;
          const isCurrent = currentMinutes >= blockStart && currentMinutes < blockEnd;
          const isPast = blockEnd <= currentMinutes;

          return (
            <div
              key={block.id}
              className={`p-4 rounded-xl border-2 transition-all ${
                block.completed
                  ? 'bg-green-500/10 border-green-500'
                  : isCurrent
                    ? 'bg-blue-500/20 border-blue-500'
                    : isPast
                      ? 'bg-white/[0.02] border-white/5'
                      : 'bg-white/[0.03] border-white/10'
              }`}
            >
              <div className="flex items-center gap-4">
                {/* Time */}
                <div className="w-20">
                  <p className="text-sm font-bold text-white">{block.time}</p>
                  <p className="text-[10px] text-gray-600">{block.duration}h</p>
                </div>

                {/* Progress Line */}
                <div className="w-1 h-12 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className={`w-full transition-all ${
                      block.completed
                        ? 'bg-green-500'
                        : isCurrent
                          ? 'bg-blue-500'
                          : isPast
                            ? 'bg-gray-600'
                            : 'bg-gray-700'
                    }`}
                    style={{ height: isPast ? '100%' : isCurrent ? `${((currentMinutes - blockStart) / (block.duration * 60)) * 100}%` : '0%' }}
                  />
                </div>

                {/* Content */}
                <div className="flex-1">
                  <input
                    type="text"
                    value={block.title}
                    onChange={(e) => updateBlock(block.id, 'title', e.target.value)}
                    className={`w-full bg-transparent text-sm font-semibold ${
                      block.completed
                        ? 'text-green-400 line-through'
                        : isCurrent
                          ? 'text-white'
                          : 'text-white/70'
                    } focus:outline-none`}
                  />
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-[8px] px-2 py-0.5 rounded ${getCategoryColor(block.category)}`}>
                      {block.category}
                    </span>
                  </div>
                </div>

                {/* Toggle */}
                <button
                  onClick={() => toggleBlock(block.id)}
                  className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center transition-all ${
                    block.completed
                      ? 'bg-green-500 border-green-500'
                      : 'border-white/20 hover:border-white/40'
                  }`}
                >
                  {block.completed && (
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="mt-6 grid grid-cols-3 gap-3">
        <div className="bg-white/[0.03] border border-white/5 rounded-xl p-3 text-center">
          <p className="text-2xl font-bold text-green-400">{blocks.filter(b => b.completed).length}</p>
          <p className="text-[10px] text-gray-500">Completed</p>
        </div>
        <div className="bg-white/[0.03] border border-white/5 rounded-xl p-3 text-center">
          <p className="text-2xl font-bold text-blue-400">{blocks.filter(b => !b.completed && !isPastBlock(b, currentMinutes)).length}</p>
          <p className="text-[10px] text-gray-500">Remaining</p>
        </div>
        <div className="bg-white/[0.03] border border-white/5 rounded-xl p-3 text-center">
          <p className="text-2xl font-bold text-white">{blocks.length}</p>
          <p className="text-[10px] text-gray-500">Total Blocks</p>
        </div>
      </div>
    </div>
  );
}

function isPastBlock(block: TimeBlock, currentMinutes: number) {
  const [hours, minutes] = block.time.split(':').map(Number);
  const blockEnd = hours * 60 + minutes + block.duration * 60;
  return blockEnd <= currentMinutes;
}
