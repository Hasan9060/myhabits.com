"use client";

import { useState, useEffect } from "react";
import {
  Todo,
  TodoFormData,
  Priority,
  Category,
  AssignmentType,
  IbadatType,
  RecurrenceType,
} from "@/types/todo";
import Selector from "./Selector";

const RECURRENCE_OPTIONS: {
  type: RecurrenceType;
  label: string;
  icon: string;
}[] = [
  { type: "none", label: "None", icon: "🚫" },
  { type: "daily", label: "Daily", icon: "📅" },
  { type: "weekly", label: "Weekly", icon: "🔄" },
  { type: "monthly", label: "Monthly", icon: "📆" },
  { type: "yearly", label: "Yearly", icon: "🗓️" },
];

const PRIORITY_OPTIONS: Priority[] = ["low", "medium", "high"];

interface AddTodoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (data: TodoFormData) => void;
  onUpdate?: (id: string, data: TodoFormData) => void;
  editingTodo?: Todo | null;
}

export default function AddTodoModal({
  isOpen,
  onClose,
  onAdd,
  onUpdate,
  editingTodo,
}: AddTodoModalProps) {
  const [formData, setFormData] = useState<TodoFormData>({
    title: "",
    description: "",
    date: "",
    time: "",
    endTime: "",
    priority: "medium",
    isImportant: false,
    category: "Life",
    assignmentType: "Learn",
    ibadatType: undefined,
    recurrence: { type: "none" },
  });

  useEffect(() => {
    if (editingTodo) {
      setFormData({
        title: editingTodo.title,
        description: editingTodo.description || "",
        date: editingTodo.date,
        time: editingTodo.time,
        endTime: editingTodo.endTime || "",
        priority: editingTodo.priority,
        isImportant: editingTodo.isImportant,
        category: editingTodo.category,
        assignmentType: editingTodo.assignmentType,
        ibadatType: editingTodo.ibadatType,
        recurrence: editingTodo.recurrence || { type: "none" },
      });
    } else if (isOpen) {
      const now = new Date();
      const dateStr = now.toISOString().split("T")[0];
      const timeStr = now.toTimeString().slice(0, 5);

      const end = new Date(now.getTime() + 60 * 60 * 1000);
      const endTimeStr = end.toTimeString().slice(0, 5);

      setFormData({
        title: "",
        description: "",
        date: dateStr,
        time: timeStr,
        endTime: endTimeStr,
        priority: "medium",
        isImportant: false,
        category: 'Life',
        assignmentType: 'Learn',
        ibadatType: undefined,
        recurrence: { type: "none" },
      });
    }
  }, [isOpen, editingTodo]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    if (editingTodo && onUpdate) {
      onUpdate(editingTodo.id, formData);
    } else {
      onAdd(formData);
    }

    onClose();
  };

  const handleCategorySelect = (val: string) => {
    const category = val as Category;
    setFormData({
      ...formData,
      category,
      assignmentType: category === 'Life' ? 'Learn' : undefined,
      ibadatType: category === 'Ibadat' ? 'Namaz' : undefined
    });
  };

  const handleAssignmentSelect = (val: string) => {
    setFormData({ ...formData, assignmentType: val as AssignmentType });
  };

  const handleIbadatSelect = (val: string) => {
    setFormData({ ...formData, ibadatType: val as IbadatType });
  };

  const handleVoiceInput = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const windowAny = window as any;
    const SpeechRecognition = windowAny.SpeechRecognition || windowAny.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      const micBtn = document.getElementById('voice-mic-btn');
      if (micBtn) micBtn.classList.add('animate-pulse', 'text-red-500', 'bg-red-500/10');
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      const speechResult = event.results[0][0].transcript;
      setFormData(prev => ({ ...prev, title: speechResult }));
    };

    recognition.onend = () => {
      const micBtn = document.getElementById('voice-mic-btn');
      if (micBtn) micBtn.classList.remove('animate-pulse', 'text-red-500', 'bg-red-500/10');
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      const micBtn = document.getElementById('voice-mic-btn');
      if (micBtn) micBtn.classList.remove('animate-pulse', 'text-red-500', 'bg-red-500/10');
    };

    recognition.start();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center px-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      ></div>
      <div
        className="relative w-full max-w-lg rounded-t-3xl shadow-2xl animate-slide-up border-t border-white/5 overflow-hidden"
        style={{ backgroundColor: "#09090b" }}
      >
        <div className="flex justify-center pt-4 pb-2">
          <div className="w-12 h-1.5 bg-gray-800 rounded-full"></div>
        </div>
        <div className="px-8 py-5 border-b border-white/5">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white tracking-tight">
              {editingTodo ? "Edit Task" : "New Task"}
            </h2>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center border border-white/5"
            >
              <svg
                className="w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M6 18L18 6M6 6l12 12"
                ></path>
              </svg>
            </button>
          </div>
        </div>
        <form
          onSubmit={handleSubmit}
          className="px-8 pt-6 pb-12 max-h-[75vh] overflow-y-auto no-scrollbar"
        >
          <div className="mb-6">
            <label className="block text-[11px] font-bold uppercase tracking-widest text-gray-500 mb-2.5 ml-1">
              Title <span className="text-red-500">*</span>
            </label>
            <div className="relative group">
              <input
                type="text"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="What needs to be done?"
                className="w-full pl-6 pr-14 py-4.5 border border-white/5 rounded-2xl text-[15px] text-gray-100 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500/50 transition-all font-medium"
                style={{ backgroundColor: "#111115" }}
                required
              />
              <button
                type="button"
                onClick={handleVoiceInput}
                id="voice-mic-btn"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-11 h-11 rounded-xl bg-white/5 text-gray-500 flex items-center justify-center border border-white/5 active:scale-90 transition-all z-10"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-20a3 3 0 00-3 3v8a3 3 0 006 0V5a3 3 0 00-3-3z"
                  ></path>
                </svg>
              </button>
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-[11px] font-bold uppercase tracking-widest text-gray-500 mb-2.5 ml-1">
              Date
            </label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) =>
                setFormData({ ...formData, date: e.target.value })
              }
              className="w-full px-5 py-4 border border-white/5 rounded-2xl text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500/50 transition-all font-medium"
              style={{ backgroundColor: "#111115", colorScheme: "dark" }}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-widest text-gray-500 mb-2.5 ml-1">
                Start Time
              </label>
              <input
                type="time"
                value={formData.time}
                onChange={(e) =>
                  setFormData({ ...formData, time: e.target.value })
                }
                className="w-full px-5 py-4 border border-white/5 rounded-2xl text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500/50 transition-all font-medium"
                style={{ backgroundColor: "#111115", colorScheme: "dark" }}
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-widest text-gray-500 mb-2.5 ml-1">
                End Time
              </label>
              <input
                type="time"
                value={formData.endTime}
                onChange={(e) =>
                  setFormData({ ...formData, endTime: e.target.value })
                }
                className="w-full px-5 py-4 border border-white/5 rounded-2xl text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500/50 transition-all font-medium"
                style={{ backgroundColor: "#111115", colorScheme: "dark" }}
              />
            </div>
          </div>

          <div className="mb-8">
            <Selector
              label="Category"
              selected={formData.category}
              options={['Life', 'Ibadat', 'Strive']}
              onSelect={handleCategorySelect}
            />
          </div>

          {formData.category === "Life" && (
            <div className="mb-8 animate-fade-in">
              <Selector
                label="Assignment Type"
                selected={formData.assignmentType || "Learn"}
                options={[
                  "Learn",
                  "GIAIC",
                  "Gym",
                  "Reading",
                  "University",
                  "Shopping",
                  "Work",
                ]}
                onSelect={handleAssignmentSelect}
              />
            </div>
          )}

          {formData.category === "Ibadat" && (
            <div className="mb-8 animate-fade-in">
              <Selector
                label="Ibadat Type"
                selected={formData.ibadatType || "Namaz"}
                options={["Quran", "Namaz"]}
                onSelect={handleIbadatSelect}
              />
            </div>
          )}

          <div className="mb-8">
            <label className="block text-[11px] font-bold uppercase tracking-widest text-gray-500 mb-3 ml-1">
              Repeat
            </label>
            <div className="grid grid-cols-3 gap-2">
              {RECURRENCE_OPTIONS.map((r) => (
                <button
                  key={r.type}
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      recurrence: { ...formData.recurrence, type: r.type },
                    })
                  }
                  className={`py-3 rounded-xl font-bold text-[11px] uppercase tracking-wider transition-all ${
                    formData.recurrence?.type === r.type
                      ? "bg-purple-600 text-white shadow-lg shadow-purple-500/30"
                      : "border border-white/5 text-gray-600 hover:text-gray-400"
                  }`}
                  style={
                    formData.recurrence?.type !== r.type
                      ? { backgroundColor: "#111115" }
                      : {}
                  }
                >
                  {r.icon} {r.label}
                </button>
              ))}
            </div>

            {formData.recurrence && formData.recurrence.type !== "none" && (
              <div className="mt-3 p-4 bg-purple-500/10 border border-purple-500/20 rounded-2xl">
                <div className="flex items-center gap-2 mb-1">
                  <svg
                    className="w-4 h-4 text-purple-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    ></path>
                  </svg>
                  <span className="text-xs font-semibold text-purple-400">
                    This task will repeat {formData.recurrence.type}
                  </span>
                </div>
                <p className="text-[10px] text-gray-500">
                  Next occurrence will be created automatically after completion
                </p>
              </div>
            )}
          </div>

          <div className="mb-10">
            <label className="block text-[11px] font-bold uppercase tracking-widest text-gray-500 mb-4 ml-1">
              Priority
            </label>
            <div className="grid grid-cols-3 gap-3">
              {PRIORITY_OPTIONS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setFormData({ ...formData, priority: p })}
                  className={`py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-[2px] transition-all ${
                    formData.priority === p
                      ? p === "low"
                        ? "bg-blue-600 text-white shadow-lg"
                        : p === "medium"
                          ? "bg-orange-600 text-white shadow-lg"
                          : "bg-red-600 text-white shadow-lg"
                      : "border border-white/5 text-gray-600"
                  }`}
                  style={
                    formData.priority !== p
                      ? { backgroundColor: "#111115" }
                      : {}
                  }
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-10 flex items-center justify-between px-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-orange-500/10 flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-orange-500"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path>
                </svg>
              </div>
              <div>
                <p className="text-sm font-bold text-white leading-none mb-1">
                  Pin Task
                </p>
                <p className="text-[11px] text-gray-600 font-medium whitespace-nowrap">
                  Stay at absolute top
                </p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isImportant}
                onChange={(e) =>
                  setFormData({ ...formData, isImportant: e.target.checked })
                }
                className="sr-only peer"
              />
              <div className="w-14 h-7 bg-gray-900 rounded-full peer peer-checked:bg-purple-600 after:absolute after:top-1 after:left-1 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-7"></div>
            </label>
          </div>

          <button
            type="submit"
            className="w-full py-5 bg-gradient-to-br from-purple-600 to-indigo-600 text-white text-sm font-bold uppercase tracking-[3px] shadow-lg border border-white/20"
            style={{ borderRadius: "24px", transform: "active:scale(0.98)" }}
          >
            {editingTodo ? "Save Changes" : "Create Task"}
          </button>
        </form>
      </div>
    </div>
  );
}
