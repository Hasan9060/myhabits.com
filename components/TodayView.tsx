'use client';

import { useState, useEffect } from 'react';
import { Todo } from '@/types/todo';
import { todoStorage } from '@/lib/storage';

interface TodayViewProps {
  todos: Todo[];
}

export default function TodayView({ todos }: TodayViewProps) {
  const [energy, setEnergy] = useState<string>('');
  const [namazStatus, setNamazStatus] = useState<any>(null);
  const [topTasks, setTopTasks] = useState<Todo[]>([]);
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 17) setGreeting('Good Afternoon');
    else if (hour < 21) setGreeting('Good Evening');
    else setGreeting('Good Night');

    // Load morning energy
    const today = new Date().toISOString().split('T')[0];
    const morningData = localStorage.getItem(`morning-${today}`);
    if (morningData) {
      const data = JSON.parse(morningData);
      setEnergy(data.energy.level);
    }

    // Load namaz status
    const namazLogs = todoStorage.getNamazLogs();
    const todayLog = namazLogs.find((l: any) => l.date === today);
    setNamazStatus(todayLog);

    // Get today's high priority tasks
    const todayTodos = todos.filter(t => t.date === today && !t.isCompleted);
    const sorted = todayTodos
      .filter(t => t.priority === 'high' || t.isImportant)
      .slice(0, 3);
    setTopTasks(sorted);
  }, [todos]);

  const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
  const PRAYER_LABELS: Record<string, string> = {
    fajr: 'Fajr',
    dhuhr: 'Dhuhr',
    asr: 'Asr',
    maghrib: 'Maghrib',
    isha: 'Isha',
  };

  const completedPrayers = namazStatus
    ? PRAYERS.filter(p => namazStatus[p]).length
    : 0;

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-black uppercase tracking-[4px] text-green-500 mb-1 block">
              {new Date().toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase()}
            </span>
            <h1 className="text-2xl font-bold text-white">{greeting}! 👋</h1>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-white">
              {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </p>
          </div>
        </div>
      </div>

      {/* Energy & Status Bar */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className={`p-4 rounded-2xl ${
          energy === 'High' ? 'bg-green-500/20 border border-green-500/30' :
          energy === 'Medium' ? 'bg-yellow-500/20 border border-yellow-500/30' :
          energy === 'Low' ? 'bg-blue-500/20 border border-blue-500/30' :
          'bg-white/[0.03] border border-white/5'
        }`}>
          <p className="text-[10px] text-gray-500 mb-1">ENERGY</p>
          <p className="text-lg font-bold text-white">
            {energy || 'Not set'}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-purple-500/20 border border-purple-500/30">
          <p className="text-[10px] text-gray-500 mb-1">TASKS</p>
          <p className="text-lg font-bold text-white">
            {todos.filter(t => t.date === new Date().toISOString().split('T')[0] && !t.isCompleted).length}
            <span className="text-gray-500 text-sm"> pending</span>
          </p>
        </div>
      </div>

      {/* Namaz Status */}
      <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-4 mb-6">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-bold text-white">🕌 Namaz Progress</p>
          <span className="text-xs text-purple-400">{completedPrayers}/5 Done</span>
        </div>
        <div className="grid grid-cols-5 gap-2">
          {PRAYERS.map((prayer) => {
            const isCompleted = namazStatus?.[prayer];
            return (
              <div key={prayer} className="text-center">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-1 ${
                  isCompleted
                    ? 'bg-green-500 border border-green-500'
                    : 'bg-white/5 border border-white/10'
                }`}>
                  {isCompleted ? (
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <span className="text-lg">🕌</span>
                  )}
                </div>
                <p className="text-[8px] text-gray-600">{PRAYER_LABELS[prayer].slice(0, 1)}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Morning Priorities */}
      {(() => {
        const today = new Date().toISOString().split('T')[0];
        const morningData = localStorage.getItem(`morning-${today}`);
        if (morningData) {
          const data = JSON.parse(morningData);
          return (
            <div className="bg-gradient-to-br from-orange-500/10 to-yellow-500/10 border border-orange-500/20 rounded-2xl p-4 mb-6">
              <p className="text-[10px] text-gray-500 mb-2">🎯 TODAY'S TOP 3</p>
              <div className="space-y-2">
                {data.topPriorities.filter(Boolean).map((p: string, i: number) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className={`w-5 h-5 rounded-lg flex items-center justify-center text-[10px] font-bold ${
                      i === 0 ? 'bg-red-500/30 text-red-400' :
                      i === 1 ? 'bg-yellow-500/30 text-yellow-400' :
                      'bg-green-500/30 text-green-400'
                    }`}>
                      {i + 1}
                    </span>
                    <p className="text-sm text-white">{p}</p>
                  </div>
                ))}
              </div>
            </div>
          );
        }
        return null;
      })()}

      {/* Top Tasks */}
      {topTasks.length > 0 && (
        <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-4 mb-6">
          <p className="text-[10px] text-gray-500 mb-3">🔥 HIGH PRIORITY TASKS</p>
          <div className="space-y-2">
            {topTasks.map((task) => (
              <div key={task.id} className="flex items-center gap-3 p-3 bg-black/40 rounded-xl">
                <div className={`w-1 h-8 rounded-full ${
                  task.priority === 'high' ? 'bg-red-500' :
                  task.priority === 'medium' ? 'bg-yellow-500' :
                  'bg-blue-500'
                }`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{task.title}</p>
                  <p className="text-[10px] text-gray-500">{task.time}</p>
                </div>
                {task.isImportant && (
                  <span className="text-orange-400">⭐</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-3 text-center">
          <p className="text-2xl mb-1">📚</p>
          <p className="text-[10px] text-gray-500">LEARNING</p>
          <p className="text-sm font-bold text-white">
            {todos.filter(t => t.assignmentType === 'Learn' && !t.isCompleted).length}
          </p>
        </div>
        <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-3 text-center">
          <p className="text-2xl mb-1">💪</p>
          <p className="text-[10px] text-gray-500">HEALTH</p>
          <p className="text-sm font-bold text-white">
            {todos.filter(t => t.assignmentType === 'Gym' && !t.isCompleted).length}
          </p>
        </div>
        <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-3 text-center">
          <p className="text-2xl mb-1">🎯</p>
          <p className="text-[10px] text-gray-500">GOALS</p>
          <p className="text-sm font-bold text-white">
            {todos.filter(t => t.category === 'Strive' && !t.isCompleted).length}
          </p>
        </div>
      </div>

      {/* Evening Reminder */}
      {(() => {
        const hour = new Date().getHours();
        const today = new Date().toISOString().split('T')[0];
        const eveningDone = localStorage.getItem(`evening-${today}`);

        if (hour >= 20 && !eveningDone) {
          return (
            <div className="mt-6 bg-purple-500/10 border border-purple-500/30 rounded-2xl p-4">
              <p className="text-sm text-purple-300">
                🌙 Don't forget to complete your evening journal before bed!
              </p>
            </div>
          );
        }
        return null;
      })()}
    </div>
  );
}
