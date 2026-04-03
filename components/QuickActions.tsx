'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface QuickAction {
  id: string;
  label: string;
  icon: string;
  color: string;
  action: () => void;
}

export default function QuickActions({ onQuickAdd }: { onQuickAdd?: () => void }) {
  const router = useRouter();

  const actions: QuickAction[] = [
    {
      id: 'task',
      label: 'Quick Task',
      icon: '📝',
      color: 'bg-purple-500',
      action: () => onQuickAdd?.(),
    },
    {
      id: 'namaz',
      label: 'Namaz',
      icon: '🕌',
      color: 'bg-green-500',
      action: () => router.push('/?tab=ibadat&sub=namaz'),
    },
    {
      id: 'quran',
      label: 'Quran',
      icon: '📖',
      color: 'bg-blue-500',
      action: () => router.push('/?tab=ibadat&sub=quran'),
    },
    {
      id: 'gym',
      label: 'Workout',
      icon: '💪',
      color: 'bg-orange-500',
      action: () => router.push('/?tab=life&sub=gym'),
    },
    {
      id: 'morning',
      label: 'Morning',
      icon: '🌅',
      color: 'bg-yellow-500',
      action: () => router.push('/?view=morning'),
    },
    {
      id: 'journal',
      label: 'Journal',
      icon: '📔',
      color: 'bg-indigo-500',
      action: () => router.push('/?view=journal'),
    },
  ];

  return (
    <div className="fixed bottom-[85px] left-0 right-0 z-[95] px-4">
      <div className="max-w-[420px] mx-auto">
        <div className="bg-[#111115]/95 backdrop-blur-xl border border-white/5 rounded-2xl p-2 shadow-2xl">
          <div className="grid grid-cols-6 gap-1">
            {actions.map((action) => (
              <button
                key={action.id}
                onClick={action.action}
                className="flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-white/5 transition-all active:scale-95"
              >
                <div className={`w-10 h-10 rounded-xl ${action.color} flex items-center justify-center text-lg`}>
                  {action.icon}
                </div>
                <span className="text-[8px] font-bold text-gray-500">{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
