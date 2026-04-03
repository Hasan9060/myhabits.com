'use client';

import { useState, useRef, useEffect } from 'react';

interface SelectorProps {
  options: string[];
  selected: string;
  onSelect: (option: string) => void;
  label?: string;
}

export default function Selector({
  options,
  selected,
  onSelect,
  label,
}: SelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getOptionIcon = (option: string) => {
    switch (option) {
      case 'Learn': return '📚';
      case 'GIAIC': return '💻';
      case 'Gym': return '💪';
      case 'Reading': return '📖';
      case 'University': return '🎓';
      case 'Language': return '🌍';
      case 'LinkedIn': return '💼';
      case 'Shopping': return '🛒';
      case 'Work': return '💼';
      case 'Quran': return '📖';
      case 'Namaz': return '🕌';
      case 'Life': return '🌱';
      case 'Ibadat': return '🤲';
      case 'Strive': return '🏃';
      case 'Daily Working': return '💼';
      default: return '📌';
    }
  };

  return (
    <div className="w-full relative" ref={dropdownRef}>
      {label && (
        <label className="block text-[10px] font-medium uppercase tracking-wide text-white/40 mb-2">
          {label}
        </label>
      )}

      {/* Dropdown Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 bg-[#111115] border border-white/10 rounded-xl text-left flex items-center justify-between hover:border-purple-500/30 transition-all active:scale-[0.99]"
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">{getOptionIcon(selected)}</span>
          <span className="text-sm font-semibold text-white">{selected}</span>
        </div>
        <svg
          className={`w-5 h-5 text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-[#111115] border border-white/10 rounded-xl shadow-2xl overflow-hidden animate-slide-down">
          <div className="py-1 max-h-[280px] overflow-y-auto no-scrollbar">
            {options.map((option) => {
              const isActive = selected === option;

              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    onSelect(option);
                    setIsOpen(false);
                  }}
                  className={`w-full px-3 py-2.5 text-left flex items-center gap-2.5 transition-colors min-h-[44px] ${
                    isActive
                      ? 'bg-purple-500/20 text-purple-300'
                      : 'text-white/70 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="text-base leading-none flex-shrink-0">{getOptionIcon(option)}</span>
                  <span className="text-xs font-semibold leading-tight flex-1">{option}</span>
                  {isActive && (
                    <svg className="w-4 h-4 flex-shrink-0 text-purple-400" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
