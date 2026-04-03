'use client';

import { useState, useEffect } from 'react';
import { Todo } from '@/types/todo';

interface Suggestion {
  id: string;
  type: 'pattern' | 'streak' | 'productivity' | 'health' | 'motivation' | 'spiritual';
  icon: string;
  title: string;
  message: string;
  actionable: boolean;
}

export default function SmartSuggestions({ todos }: { todos: Todo[] }) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  useEffect(() => {
    generateSuggestions();
  }, [todos]);

  const generateSuggestions = () => {
    const today = new Date().toISOString().split('T')[0];
    const newSuggestions: Suggestion[] = [];

    // Check patterns
    const recentTodos = todos.filter(t => {
      const todoDate = new Date(t.date);
      const daysDiff = Math.floor((Date.now() - todoDate.getTime()) / (1000 * 60 * 60 * 24));
      return daysDiff >= 0 && daysDiff <= 7;
    });

    // Pattern: Missed tasks on specific days
    const missedByDay = [0, 1, 2, 3, 4, 5, 6].map(day => {
      return recentTodos.filter(t => {
        const todoDate = new Date(t.date);
        return todoDate.getDay() === day && !t.isCompleted;
      }).length;
    });

    const worstDay = missedByDay.indexOf(Math.max(...missedByDay));
    if (missedByDay[worstDay] > 2) {
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      newSuggestions.push({
        id: 'pattern-missed-day',
        type: 'pattern',
        icon: '📊',
        title: 'Struggling on ' + dayNames[worstDay],
        message: `You've missed ${missedByDay[worstDay]} tasks on ${dayNames[worstDay]}s lately. Consider lighter load or reminders.`,
        actionable: true
      });
    }

    // Pattern: Gym consistency
    const gymTasks = todos.filter(t => t.assignmentType === 'Gym');
    const completedGym = gymTasks.filter(t => t.isCompleted).length;
    const totalGym = gymTasks.length;

    if (totalGym > 0 && completedGym / totalGym < 0.5) {
      newSuggestions.push({
        id: 'pattern-gym-low',
        type: 'health',
        icon: '💪',
        title: 'Gym Consistency Alert',
        message: `Only ${Math.round((completedGym / totalGym) * 100)}% workout completion. Let's get back on track!`,
        actionable: true
      });
    } else if (totalGym > 5 && completedGym / totalGym >= 0.9) {
      newSuggestions.push({
        id: 'pattern-gym-great',
        type: 'motivation',
        icon: '🔥',
        title: 'Gym Streak on Fire!',
        message: `${Math.round((completedGym / totalGym) * 100)}% workout completion! You're crushing it!`,
        actionable: false
      });
    }

    // Pattern: Task overload
    const todayTasks = todos.filter(t => t.date === today && !t.isCompleted);
    if (todayTasks.length > 8) {
      newSuggestions.push({
        id: 'pattern-overload',
        type: 'productivity',
        icon: '⚠️',
        title: 'Too Much Today?',
        message: `You have ${todayTasks.length} tasks today. Consider focusing on top 3 priorities.`,
        actionable: true
      });
    }

    // Pattern: High priority neglected
    const highPriorityPending = todayTasks.filter(t => t.priority === 'high');
    if (highPriorityPending.length >= 3) {
      newSuggestions.push({
        id: 'pattern-high-priority',
        type: 'productivity',
        icon: '🔴',
        title: 'Priority Alert',
        message: `${highPriorityPending.length} high-priority tasks pending. Tackle these first!`,
        actionable: true
      });
    }

    // Check namaz consistency
    const namazLogs = JSON.parse(localStorage.getItem('namaz-logs') || '[]');
    const recentLogs = namazLogs.slice(-7);
    let avgPrayers = 0;
    recentLogs.forEach((log: any) => {
      avgPrayers += ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].filter((p: string) => log[p]).length;
    });
    avgPrayers = avgPrayers / (recentLogs.length || 1);

    if (avgPrayers < 3) {
      newSuggestions.push({
        id: 'pattern-namaz-low',
        type: 'spiritual',
        icon: '🕌',
        title: 'Namaz Consistency',
        message: `Averaging ${Math.round(avgPrayers * 10) / 10}/5 prayers daily. Small improvement makes big difference!`,
        actionable: true
      });
    } else if (avgPrayers >= 4.5) {
      newSuggestions.push({
        id: 'pattern-namaz-great',
        type: 'motivation',
        icon: '⭐',
        title: 'Consistent Worship',
        message: `Mashallah! ${Math.round(avgPrayers * 10) / 10}/5 prayers daily. Your consistency is beautiful!`,
        actionable: false
      });
    }

    // Learning consistency
    const learnTasks = todos.filter(t => t.assignmentType === 'Learn' && !t.isCompleted);
    if (learnTasks.length >= 5) {
      newSuggestions.push({
        id: 'pattern-learning-backlog',
        type: 'productivity',
        icon: '📚',
        title: 'Learning Backlog',
        message: `${learnTasks.length} learning topics pending. Time to level up your skills!`,
        actionable: true
      });
    }

    // Check if it's evening and evening journal not done
    const hour = new Date().getHours();
    if (hour >= 21 && !localStorage.getItem(`evening-${today}`)) {
      newSuggestions.push({
        id: 'evening-reminder',
        type: 'health',
        icon: '🌙',
        title: 'Evening Journal',
        message: 'Don\'t forget to complete your evening journal before sleeping!',
        actionable: true
      });
    }

    setSuggestions(newSuggestions.slice(0, 5));
  };

  const dismiss = (id: string) => {
    setDismissed(new Set([...dismissed, id]));
    setSuggestions(suggestions.filter(s => s.id !== id));
  };

  const getSuggestionColor = (type: string) => {
    switch (type) {
      case 'pattern': return 'bg-blue-500/20 border-blue-500';
      case 'streak': return 'bg-orange-500/20 border-orange-500';
      case 'productivity': return 'bg-yellow-500/20 border-yellow-500';
      case 'health': return 'bg-green-500/20 border-green-500';
      case 'motivation': return 'bg-purple-500/20 border-purple-500';
      case 'spiritual': return 'bg-teal-500/20 border-teal-500';
      default: return 'bg-white/5 border-white/10';
    }
  };

  const visibleSuggestions = suggestions.filter(s => !dismissed.has(s.id));

  if (visibleSuggestions.length === 0) {
    return null;
  }

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <span className="text-lg">🤖</span> Smart Suggestions
        </h3>
        <span className="text-[10px] text-gray-500">Based on your patterns</span>
      </div>

      <div className="space-y-2">
        {visibleSuggestions.map((suggestion) => (
          <div
            key={suggestion.id}
            className={`p-4 rounded-xl border-2 ${getSuggestionColor(suggestion.type)}`}
          >
            <div className="flex items-start gap-3">
              <div className="text-2xl">{suggestion.icon}</div>
              <div className="flex-1">
                <p className="text-sm font-bold text-white mb-1">{suggestion.title}</p>
                <p className="text-xs text-gray-300">{suggestion.message}</p>
              </div>
              <button
                onClick={() => dismiss(suggestion.id)}
                className="text-gray-500 hover:text-white transition-colors p-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            {suggestion.actionable && (
              <button className="mt-3 w-full py-2 bg-white/10 hover:bg-white/20 rounded-lg text-[10px] font-bold text-white transition-all">
                Take Action
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
