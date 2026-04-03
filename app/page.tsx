"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import dynamic from "next/dynamic";
import {
  Todo,
  TodoFormData,
  Category,
  AssignmentType,
  IbadatType,
} from "@/types/todo";
import { todoStorage } from "@/lib/storage";
import TodoItem from "@/components/TodoItem";
import AddTodoModal from "@/components/AddTodoModal";
import EmptyState from "@/components/EmptyState";
import Toast, { ToastType } from "@/components/Toast";
import Selector from "@/components/Selector";
import QuoteBanner from "@/components/QuoteBanner";
import SearchModal from "@/components/SearchModal";
import PWAInstallPrompt from "@/components/PWAInstallPrompt";
import confetti from "canvas-confetti";
import { useNotifications } from "@/hooks/useNotifications";
import {
  createRecurringTask,
  shouldCreateNextInstance,
} from "@/lib/recurrence";

// Dynamic imports for heavy components to speed up initial load
const NamazTracker = dynamic(() => import("@/components/NamazTracker"), {
  ssr: false,
});
const WorkoutRoutine = dynamic(() => import("@/components/WorkoutRoutine"), {
  ssr: false,
});
const ReadingTracker = dynamic(() => import("@/components/ReadingTracker"), {
  ssr: false,
});
const ChallengesTracker = dynamic(
  () => import("@/components/ChallengesTracker"),
  { ssr: false },
);
const QuranTracker = dynamic(() => import("@/components/QuranTracker"), {
  ssr: false,
});
const ShoppingTracker = dynamic(() => import("@/components/ShoppingTracker"), {
  ssr: false,
});
const SubjectsTracker = dynamic(() => import("@/components/SubjectsTracker"), {
  ssr: false,
});
const LanguageTracker = dynamic(() => import("@/components/LanguageTracker"), {
  ssr: false,
});
const LinkedInTracker = dynamic(() => import("@/components/LinkedInTracker"), {
  ssr: false,
});
const MorningDashboard = dynamic(() => import("@/components/MorningDashboard"), {
  ssr: false,
});
const EveningJournal = dynamic(() => import("@/components/EveningJournal"), {
  ssr: false,
});
const TodayView = dynamic(() => import("@/components/TodayView"), {
  ssr: false,
});
const RewardsStore = dynamic(() => import("@/components/RewardsStore"), {
  ssr: false,
});
const WeeklyPlanner = dynamic(() => import("@/components/WeeklyPlanner"), {
  ssr: false,
});
const Milestones = dynamic(() => import("@/components/Milestones"), {
  ssr: false,
});
const TimeBlocking = dynamic(() => import("@/components/TimeBlocking"), {
  ssr: false,
});
const QuickActions = dynamic(() => import("@/components/QuickActions"), {
  ssr: false,
});

const CalendarView = dynamic(() => import("@/components/CalendarView"), {
  ssr: false,
});
const AnalyticsDashboard = dynamic(
  () => import("@/components/AnalyticsDashboard"),
  { ssr: false },
);
const SettingsView = dynamic(() => import("@/components/SettingsView"), {
  ssr: false,
});

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<Category>("ALL");
  const [selectedAssignmentType, setSelectedAssignmentType] = useState<
    AssignmentType | "ALL"
  >("Learn");
  const [selectedIbadatType, setSelectedIbadatType] = useState<
    IbadatType | "ALL"
  >("Namaz");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
    onUndo?: () => void;
    duration?: number;
  } | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Focus Mode State
  const [focusedTodo, setFocusedTodo] = useState<Todo | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [showCompleted, setShowCompleted] = useState(false);
  const [xp, setXp] = useState(0);
  const [preselectedDate, setPreselectedDate] = useState<string | undefined>(
    undefined,
  );
  const [showCalendar, setShowCalendar] = useState(false);

  // Bottom Tab State
  type BottomTab = "tasks" | "analytics" | "settings" | "rewards" | "milestones" | "planner";
  const [bottomTab, setBottomTab] = useState<BottomTab>("tasks");

  // Special View State
  type SpecialView = "today" | "morning" | "evening" | "timeblock" | null;
  const [specialView, setSpecialView] = useState<SpecialView>(null);

  const level = Math.floor(xp / 500) + 1;
  const progressToNextLevel = (xp % 500) / 5; // percentage

  // Ref to hold recently deleted task for Undo
  const lastDeletedTodo = useRef<Todo | null>(null);

  // Notifications hook
  const notifications = useNotifications(todos);

  useEffect(() => {
    try {
      const loadedTodos = todoStorage.getTodos();
      setTodos(loadedTodos);
      setXp(todoStorage.getXP());
    } catch (error) {
      console.error("Error loading initial data:", error);
      // Show error toast but app still works with defaults
      showToast(
        "Error loading data. Some features may not work properly.",
        "error",
        undefined,
        5000,
      );
    }

    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 30000); // Update every 30s instead of 1s to save CPU

    return () => clearInterval(timer);
  }, []);

  const showToast = (
    message: string,
    type: ToastType,
    onUndo?: () => void,
    duration?: number,
  ) => {
    setToast({ message, type, onUndo, duration });
  };

  const handleCloseToast = () => setToast(null);

  const handleAddTodo = (formData: TodoFormData) => {
    try {
      const newTodo: Todo = {
        id: Date.now().toString(),
        ...formData,
        isCompleted: false,
        createdAt: Date.now(),
      };
      // Use preselected date if provided (from calendar)
      if (preselectedDate) {
        newTodo.date = preselectedDate;
        setPreselectedDate(undefined);
      }
      todoStorage.addTodo(newTodo);
      setTodos(todoStorage.getTodos());
      showToast("Task added successfully", "success");
    } catch (error) {
      console.error("Error adding todo:", error);
      const errorMessage =
        error instanceof Error && error.message.includes("Storage is full")
          ? "Storage is full! Please clear some data."
          : "Failed to add task. Please try again.";
      showToast(errorMessage, "error");
    }
  };

  const handleUpdateTodo = (id: string, formData: TodoFormData) => {
    try {
      const existing = todos.find((t) => t.id === id);
      if (!existing) {
        showToast("Task not found", "error");
        return;
      }

      const updatedTodo: Todo = {
        ...formData,
        id,
        isCompleted: existing.isCompleted,
        createdAt: existing.createdAt,
      };
      todoStorage.updateTodo(updatedTodo);
      setTodos(todoStorage.getTodos());
      showToast("Task updated", "success");
      setEditingTodo(null);

      // Update focused todo if it's the one being edited
      if (focusedTodo?.id === id) {
        setFocusedTodo(updatedTodo);
      }
    } catch (error) {
      console.error("Error updating todo:", error);
      const errorMessage =
        error instanceof Error && error.message.includes("Storage is full")
          ? "Storage is full! Please clear some data."
          : "Failed to update task. Please try again.";
      showToast(errorMessage, "error");
    }
  };

  const handleEdit = (todo: Todo) => {
    setEditingTodo(todo);
    setIsModalOpen(true);
  };

  const handleDuplicate = (todo: Todo) => {
    try {
      const duplicate: Todo = {
        ...todo,
        id: Date.now().toString() + "-copy",
        title: `${todo.title} (Copy)`,
        createdAt: Date.now(),
      };
      todoStorage.addTodo(duplicate);
      setTodos(todoStorage.getTodos());
      showToast("Task duplicated", "success");
    } catch (error) {
      console.error("Error duplicating todo:", error);
      const errorMessage =
        error instanceof Error && error.message.includes("Storage is full")
          ? "Storage is full! Please clear some data."
          : "Failed to duplicate task. Please try again.";
      showToast(errorMessage, "error");
    }
  };

  const handleComplete = useCallback(
    (id: string) => {
      try {
        todoStorage.toggleComplete(id);
        let updated = todoStorage.getTodos();
        const todo = updated.find((t: Todo) => t.id === id);

        if (todo) {
          if (todo.isCompleted) {
            const newXp = xp + 50;
            setXp(newXp);
            todoStorage.saveXP(newXp);
            showToast("Task completed! +50 XP ✨", "success");

            // Handle recurring task - create next occurrence
            if (shouldCreateNextInstance(todo)) {
              const nextTask = createRecurringTask(todo);
              if (nextTask) {
                todoStorage.addTodo(nextTask);
                updated = todoStorage.getTodos();
                setTodos(updated);

                // Show notification about next occurrence
                const nextDate = new Date(nextTask.date + "T" + nextTask.time);
                const today = new Date();
                const daysUntil = Math.ceil(
                  (nextDate.getTime() - today.getTime()) /
                    (1000 * 60 * 60 * 24),
                );

                let repeatText = "";
                if (nextTask.recurrence?.type === "daily")
                  repeatText = "tomorrow";
                else if (nextTask.recurrence?.type === "weekly")
                  repeatText = "next week";
                else if (nextTask.recurrence?.type === "monthly")
                  repeatText = "next month";
                else repeatText = "on " + nextDate.toLocaleDateString();

                setTimeout(() => {
                  showToast(
                    "Next occurrence created for " + repeatText,
                    "success",
                  );
                }, 1500);
              }
            }

            // Check for confetti: If no more active tasks in current filtered view
            const currentActive = updated.filter((t) => {
              if (selectedCategory === "ALL") return !t.isCompleted;
              if (selectedCategory === "Life")
                return (
                  t.category === "Life" &&
                  t.assignmentType === selectedAssignmentType &&
                  !t.isCompleted
                );
              if (selectedCategory === "Ibadat")
                return (
                  t.category === "Ibadat" &&
                  t.ibadatType === selectedIbadatType &&
                  !t.isCompleted
                );
              return false;
            });

            if (currentActive.length === 0) {
              confetti({
                particleCount: 150,
                spread: 70,
                origin: { y: 0.6 },
                colors: ["#9333ea", "#c084fc", "#ffffff", "#fbbf24"],
              });
            }
          } else {
            showToast("Task marked as pending", "success");
          }
        }

        setTodos(updated);

        if (focusedTodo?.id === id && todo) {
          setFocusedTodo(todo);
        }
      } catch (error) {
        console.error("Error completing todo:", error);
        const errorMessage =
          error instanceof Error && error.message.includes("Storage is full")
            ? "Storage is full! Please clear some data."
            : "Failed to update task. Please try again.";
        showToast(errorMessage, "error");
      }
    },
    [
      focusedTodo,
      xp,
      selectedCategory,
      selectedAssignmentType,
      selectedIbadatType,
    ],
  );

  const handleDelete = useCallback(
    (id: string) => {
      try {
        const todoToDelete = todos.find((t) => t.id === id);
        if (!todoToDelete) {
          showToast("Task not found", "error");
          return;
        }

        lastDeletedTodo.current = todoToDelete;
        todoStorage.deleteTodo(id);
        setTodos(todoStorage.getTodos());
        showToast("Task deleted", "info", handleUndoDelete, 5000);

        if (focusedTodo?.id === id) {
          setFocusedTodo(null);
        }
      } catch (error) {
        console.error("Error deleting todo:", error);
        const errorMessage =
          error instanceof Error && error.message.includes("Storage is full")
            ? "Storage is full! Please clear some data."
            : "Failed to delete task. Please try again.";
        showToast(errorMessage, "error");
      }
    },
    [todos, focusedTodo],
  );

  const handleUndoDelete = () => {
    if (lastDeletedTodo.current) {
      todoStorage.addTodo(lastDeletedTodo.current);
      setTodos(todoStorage.getTodos());
      lastDeletedTodo.current = null;
      setToast(null);
      showToast("Task restored", "success");
    }
  };

  const handleToggleFocus = (todo: Todo) => {
    setFocusedTodo(todo);
  };

  const filteredTodos = useMemo(() => {
    let filtered = todos;
    if (selectedCategory !== "ALL") {
      filtered = filtered.filter((todo) => todo.category === selectedCategory);
      if (selectedCategory === "Life" && selectedAssignmentType !== "ALL") {
        filtered = filtered.filter(
          (todo) => todo.assignmentType === selectedAssignmentType,
        );
      }
      if (selectedCategory === "Ibadat" && selectedIbadatType !== "ALL") {
        filtered = filtered.filter(
          (todo) => todo.ibadatType === selectedIbadatType,
        );
      }
    }
    return [...filtered].sort((a, b) => {
      if (a.isImportant && !b.isImportant) return -1;
      if (!a.isImportant && b.isImportant) return 1;

      const priorityOrder = { high: 3, medium: 2, low: 1 };
      const priorityDiff =
        priorityOrder[b.priority] - priorityOrder[a.priority];
      if (priorityDiff !== 0) return priorityDiff;

      return (
        new Date(`${a.date}T${a.time}`).getTime() -
        new Date(`${b.date}T${b.time}`).getTime()
      );
    });
  }, [todos, selectedCategory, selectedAssignmentType, selectedIbadatType]);
  const { activeTodos, completedTodos } = useMemo(() => {
    const active = filteredTodos.filter((t) => !t.isCompleted);
    const completed = filteredTodos.filter((t) => t.isCompleted);
    return { activeTodos: active, completedTodos: completed };
  }, [filteredTodos]);

  const getSmartStatus = () => {
    const total = activeTodos.length;
    if (total === 0 && selectedCategory === "ALL") return "Ready for the day";
    if (selectedCategory === "Strive") return "Stay Disciplined";
    if (selectedCategory === "Ibadat") return "Inner Peace";

    const completed = filteredTodos.filter((t) => t.isCompleted).length;
    const active = total - completed;
    const completionRate = (completed / total) * 100;
    const hour = currentTime.getHours();

    if (active === 0) return "All caught up";
    if (completionRate >= 80) return "Good pace today";
    if (completionRate >= 50 && hour < 14) return "Ahead of schedule";
    if (active === 1) return "1 task left";
    return `${active} tasks left`;
  };

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return { text: "Good Morning", emoji: "☀️" };
    if (hour < 17) return { text: "Good Afternoon", emoji: "🌤️" };
    if (hour < 21) return { text: "Good Evening", emoji: "🌆" };
    return { text: "Good Night", emoji: "🌙" };
  };

  const greeting = getGreeting();

  const categories: Category[] = ["ALL", "Life", "Ibadat", "Strive"] as const;

  return (
    <div className="flex flex-col h-full bg-[#09090b] relative overflow-hidden">
      {/* Background/Main Content with conditional blur */}
      <div
        className={`flex flex-col h-full transition-all duration-700 ${focusedTodo ? "blur-xl scale-[0.98] pointer-events-none grayscale opacity-40" : ""}`}
      >
        {/* Top Bar */}
        <div className="px-4 pt-6 pb-4 flex items-center justify-between">
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-gray-300">
                {currentTime.toLocaleTimeString("en-US", {
                  hour: "numeric",
                  minute: "2-digit",
                  hour12: true,
                  timeZone: undefined,
                })}
              </span>
            </div>
          </div>
          <button
            onClick={() => setShowCalendar(!showCalendar)}
            className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/5 px-4 py-2 rounded-2xl transition-all active:scale-95"
          >
            <span className="text-sm font-medium text-white">
              {currentTime.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
            </span>
            <span className="w-1 h-1 rounded-full bg-gray-700"></span>
            <span className="text-[10px] font-bold text-purple-500 uppercase tracking-[2px]">
              {currentTime.toLocaleDateString("en-US", { weekday: "short" })}
            </span>
          </button>
        </div>

        {/* Quick Access Bar */}
        <div className="px-4 pb-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              onClick={() => {
                setSpecialView("today");
                setSelectedCategory("ALL");
              }}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-all whitespace-nowrap ${
                specialView === "today"
                  ? "bg-green-500/20 border-green-500 text-green-400"
                  : "bg-white/[0.03] border-white/10 text-gray-500 hover:bg-white/5"
              }`}
            >
              <span className="text-base">📅</span>
              <span className="text-[10px] font-bold uppercase">Today</span>
            </button>
            <button
              onClick={() => setSpecialView("morning")}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-all whitespace-nowrap ${
                specialView === "morning"
                  ? "bg-orange-500/20 border-orange-500 text-orange-400"
                  : "bg-white/[0.03] border-white/10 text-gray-500 hover:bg-white/5"
              }`}
            >
              <span className="text-base">🌅</span>
              <span className="text-[10px] font-bold uppercase">Morning</span>
            </button>
            <button
              onClick={() => setSpecialView("evening")}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-all whitespace-nowrap ${
                specialView === "evening"
                  ? "bg-purple-500/20 border-purple-500 text-purple-400"
                  : "bg-white/[0.03] border-white/10 text-gray-500 hover:bg-white/5"
              }`}
            >
              <span className="text-base">🌙</span>
              <span className="text-[10px] font-bold uppercase">Evening</span>
            </button>
            <button
              onClick={() => setSpecialView("timeblock")}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-all whitespace-nowrap ${
                specialView === "timeblock"
                  ? "bg-blue-500/20 border-blue-500 text-blue-400"
                  : "bg-white/[0.03] border-white/10 text-gray-500 hover:bg-white/5"
              }`}
            >
              <span className="text-base">⏰</span>
              <span className="text-[10px] font-bold uppercase">Schedule</span>
            </button>
          </div>
        </div>

        {/* Main Header */}
        <div className="flex flex-col px-6 pb-8">
          <h1 className="text-2xl text-white tracking-tight leading-none mb-4 flex items-center gap-2">
            AI Life Tracker{" "}
            <span className="text-gray-400 text-lg font-medium">
              ({greeting.text} {greeting.emoji})
            </span>
          </h1>
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-500/10 border border-green-500/20 rounded-full w-fit">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-[10px] text-green-400 uppercase tracking-[2px] font-black">
                  {getSmartStatus()}
                </span>
              </div>
              {/* XP Progress Bar */}
              <div className="flex items-center gap-3 mt-1 px-1">
                <div className="w-24 h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 transition-all duration-1000"
                    style={{ width: `${progressToNextLevel}%` }}
                  />
                </div>
                <span className="text-[9px] font-black text-yellow-500 uppercase tracking-widest">
                  Lvl {level} • {xp} XP
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Rewards Icon */}
              <button
                className="w-10 h-10 rounded-2xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-500 shadow-lg shadow-yellow-500/5 active:scale-90 transition-all"
                title="Rewards & Badges"
              >
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2l2.4 4.8 5.3.8-3.8 3.7.9 5.3-4.8-2.5-4.8 2.5.9-5.3-3.8-3.7 5.3-.8L12 2z" />
                </svg>
              </button>

              <button
                onClick={() => setIsSearchOpen(true)}
                className="w-10 h-10 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-gray-500 hover:text-white hover:bg-white/10 transition-all active:scale-90"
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
                    strokeWidth={2.5}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs - only show in tasks view */}
        {bottomTab === "tasks" && (
          <>
            <div className="px-4 pb-8 overflow-x-auto no-scrollbar">
              <div className="flex p-1.5 bg-[#111115] border border-white/5 rounded-[24px] shadow-2xl min-w-[380px]">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => {
                      setSelectedCategory(category);
                      if (category === "Life")
                        setSelectedAssignmentType("Learn");
                      if (category === "Ibadat") setSelectedIbadatType("Namaz");
                    }}
                    className={`flex-1 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-[1px] transition-all duration-300 ${
                      selectedCategory === category
                        ? "bg-[#1a1a20] text-purple-400 shadow-[0_10px_30px_-5px_rgba(0,0,0,0.5)] border border-white/5"
                        : "text-gray-500 hover:text-gray-400"
                    }`}
                  >
                    {category === "Daily Working" ? "Daily" : category}
                  </button>
                ))}
              </div>
            </div>

            {/* Sub-Filters */}
            <div className="px-6 pb-8">
              {selectedCategory === "Life" && (
                <div className="animate-fade-in">
                  <Selector
                    label="Filter by Type"
                    selected={selectedAssignmentType}
                    options={[
                      "Learn",
                      "GIAIC",
                      "Gym",
                      "Reading",
                      "University",
                      "Language",
                      "LinkedIn",
                      "Shopping",
                      "Work",
                    ]}
                    onSelect={(val) => setSelectedAssignmentType(val as any)}
                  />
                </div>
              )}

              {selectedCategory === "Ibadat" && (
                <div className="animate-fade-in">
                  <Selector
                    label="Ibadat Type"
                    selected={selectedIbadatType}
                    options={["Quran", "Namaz"]}
                    onSelect={(val) => setSelectedIbadatType(val as any)}
                  />
                </div>
              )}
            </div>
          </>
        )}

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto px-0 pb-24 no-scrollbar">
          {specialView === "today" ? (
            <TodayView todos={todos} />
          ) : specialView === "morning" ? (
            <MorningDashboard />
          ) : specialView === "evening" ? (
            <EveningJournal />
          ) : specialView === "timeblock" ? (
            <TimeBlocking todos={todos} />
          ) : bottomTab === "analytics" ? (
            <AnalyticsDashboard todos={todos} xp={xp} />
          ) : bottomTab === "settings" ? (
            <SettingsView />
          ) : bottomTab === "rewards" ? (
            <RewardsStore />
          ) : bottomTab === "milestones" ? (
            <Milestones />
          ) : bottomTab === "planner" ? (
            <WeeklyPlanner />
          ) : (
            <>
              {selectedCategory === "ALL" && <QuoteBanner />}
              {selectedCategory === "Ibadat" &&
              selectedIbadatType === "Namaz" ? (
                <NamazTracker />
              ) : selectedCategory === "Ibadat" &&
                selectedIbadatType === "Quran" ? (
                <QuranTracker />
              ) : selectedCategory === "Life" &&
                selectedAssignmentType === "Gym" ? (
                <WorkoutRoutine />
              ) : selectedCategory === "Life" &&
                selectedAssignmentType === "Reading" ? (
                <ReadingTracker />
              ) : selectedCategory === "Life" &&
                selectedAssignmentType === "Shopping" ? (
                <ShoppingTracker />
              ) : selectedCategory === "Life" &&
                selectedAssignmentType === "University" ? (
                <SubjectsTracker />
              ) : selectedCategory === "Life" &&
                selectedAssignmentType === "Language" ? (
                <LanguageTracker />
              ) : selectedCategory === "Life" &&
                selectedAssignmentType === "LinkedIn" ? (
                <LinkedInTracker />
              ) : selectedCategory === "Strive" ? (
                <ChallengesTracker />
              ) : (
                <div className="space-y-4 pt-2">
                  {activeTodos.length === 0 && (
                    <div className="flex flex-1 items-center justify-center py-20">
                      <EmptyState category={selectedCategory} />
                    </div>
                  )}
                  <div className="space-y-4">
                    {activeTodos.map((todo) => (
                      <TodoItem
                        key={todo.id}
                        todo={todo}
                        onComplete={handleComplete}
                        onDelete={handleDelete}
                        onEdit={handleEdit}
                        onDuplicate={handleDuplicate}
                        onFocus={handleToggleFocus}
                      />
                    ))}
                  </div>

                  {/* Completed Section (Folder) */}
                  {completedTodos.length > 0 && (
                    <div className="pt-8">
                      <button
                        onClick={() => setShowCompleted(!showCompleted)}
                        className="flex justify-between items-center w-full px-5 py-4 bg-[#111115] border border-white/5 rounded-[24px] hover:bg-white/[0.02] active:scale-[0.98] transition-all group"
                      >
                        <div className="flex items-center gap-4">
                          <div
                            className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${showCompleted ? "bg-purple-500/20 text-purple-400" : "bg-gray-500/10 text-gray-500"}`}
                          >
                            <svg
                              className="w-6 h-6"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2.5}
                                d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
                              />
                            </svg>
                          </div>
                          <div className="text-left">
                            <h4 className="text-[12px] font-black uppercase tracking-[2px] text-gray-300">
                              Completed Archive
                            </h4>
                            <p className="text-[10px] text-gray-600 font-bold">
                              {completedTodos.length} items saved
                            </p>
                          </div>
                        </div>
                        <div
                          className={`w-8 h-8 rounded-full border border-white/5 flex items-center justify-center text-gray-700 transition-transform duration-500 ${showCompleted ? "rotate-180" : ""}`}
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={3}
                              d="M19 9l-7 7-7-7"
                            />
                          </svg>
                        </div>
                      </button>

                      {showCompleted && (
                        <div className="mt-4 space-y-4 animate-in slide-in-from-top-4 duration-500">
                          {completedTodos.map((todo) => (
                            <TodoItem
                              key={todo.id}
                              todo={todo}
                              onComplete={handleComplete}
                              onDelete={handleDelete}
                              onEdit={handleEdit}
                              onDuplicate={handleDuplicate}
                              onFocus={handleToggleFocus}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Focus Mode Overlay */}
      {focusedTodo && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/40 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-[400px] flex flex-col items-center">
            {/* Header / Exit */}
            <div className="w-full flex justify-between items-center mb-12">
              <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase tracking-[4px] text-orange-500 mb-1">
                  Focus Mode
                </span>
                <h2 className="text-white text-lg font-bold">
                  Deep Work Session
                </h2>
              </div>
              <button
                onClick={() => setFocusedTodo(null)}
                className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white active:scale-90 transition-all"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Focused Item Card */}
            <div className="w-full bg-[#111115] border border-orange-500/30 rounded-[32px] p-8 shadow-[0_30px_100px_-15px_rgba(249,115,22,0.2)] animate-scale-in">
              <div className="flex items-center gap-3 mb-6">
                <div
                  className={`w-2 h-2 rounded-full ${focusedTodo.priority === "high" ? "bg-red-500" : focusedTodo.priority === "medium" ? "bg-orange-500" : "bg-blue-500"}`}
                />
                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500">
                  {focusedTodo.priority} Priority
                </span>
              </div>

              <h3
                className={`text-3xl font-bold text-white leading-tight mb-4 ${focusedTodo.isCompleted ? "line-through text-gray-500" : ""}`}
              >
                {focusedTodo.title}
              </h3>

              {focusedTodo.description && (
                <p className="text-gray-400 text-lg mb-8 leading-relaxed">
                  {focusedTodo.description}
                </p>
              )}

              <div className="flex items-center gap-6 mb-10 text-gray-500">
                <div className="flex items-center gap-2">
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
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span className="font-medium">
                    {focusedTodo.time}
                    {focusedTodo.endTime ? ` — ${focusedTodo.endTime}` : ""}
                  </span>
                </div>
              </div>

              <button
                onClick={() => handleComplete(focusedTodo.id)}
                className={`w-full py-5 rounded-2xl font-black uppercase tracking-[3px] text-sm transition-all shadow-xl active:scale-95 ${
                  focusedTodo.isCompleted
                    ? "bg-gray-800 text-gray-500"
                    : "bg-gradient-to-br from-orange-500 to-red-600 text-white shadow-orange-900/40"
                }`}
              >
                {focusedTodo.isCompleted ? "Completed" : "Finish Task"}
              </button>
            </div>

            {/* Motivation Text */}
            <p className="mt-12 text-gray-500 text-center font-medium animate-pulse">
              Stay focused. No distractions.
            </p>
          </div>
        </div>
      )}

      {/* Floating Action Button - hidden in focus/workout/reading/challenges/analytics/settings modes */}
      {!focusedTodo &&
        bottomTab === "tasks" &&
        selectedAssignmentType !== "Gym" &&
        selectedAssignmentType !== "Reading" &&
        selectedAssignmentType !== "University" &&
        selectedAssignmentType !== "Language" &&
        selectedAssignmentType !== "LinkedIn" &&
        selectedCategory !== "Strive" && (
          <div className="fixed bottom-[85px] left-1/2 -translate-x-1/2 w-full max-w-[420px] px-8 flex justify-end pointer-events-none z-[100]">
            <button
              onClick={() => {
                setEditingTodo(null);
                setIsModalOpen(true);
              }}
              className="w-16 h-16 bg-white rounded-[22px] shadow-[0_15px_40px_-5px_rgba(124,58,237,0.4)] flex items-center justify-center pointer-events-auto border border-white/20 active:scale-90 transition-all group"
            >
              <svg
                className="w-8 h-8 text-black group-active:rotate-90 transition-transform duration-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d="M12 4v16m8-8H4"
                />
              </svg>
            </button>
          </div>
        )}

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 z-[90] bg-[#09090b]/80 backdrop-blur-xl border-t border-white/5">
        <div className="max-w-[420px] mx-auto px-2 py-2">
          {/* Main Nav */}
          <div className="flex items-center justify-around bg-[#111115] border border-white/5 rounded-2xl p-1.5 mb-2">
            {/* Today Tab */}
            <button
              onClick={() => {
                setBottomTab("tasks");
                setSpecialView("today");
                setSelectedCategory("ALL");
              }}
              className="flex-1 flex items-center justify-center gap-1 py-2.5 rounded-xl transition-all duration-200"
            >
              <span className="text-xl">📅</span>
            </button>

            {/* Tasks Tab */}
            <button
              onClick={() => {
                setBottomTab("tasks");
                setSpecialView(null);
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl transition-all duration-200 ${
                bottomTab === "tasks" && !specialView
                  ? "bg-[#1a1a20] text-purple-400"
                  : "text-gray-500 hover:text-gray-400"
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
              <span className="text-[10px] font-bold uppercase tracking-wider hidden">Tasks</span>
            </button>

            {/* Rewards Tab */}
            <button
              onClick={() => {
                setBottomTab("rewards");
                setSpecialView(null);
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl transition-all duration-200 ${
                bottomTab === "rewards"
                  ? "bg-[#1a1a20] text-yellow-400"
                  : "text-gray-500 hover:text-gray-400"
              }`}
            >
              <span className="text-xl">🪙</span>
            </button>

            {/* Milestones Tab */}
            <button
              onClick={() => {
                setBottomTab("milestones");
                setSpecialView(null);
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl transition-all duration-200 ${
                bottomTab === "milestones"
                  ? "bg-[#1a1a20] text-orange-400"
                  : "text-gray-500 hover:text-gray-400"
              }`}
            >
              <span className="text-xl">🏆</span>
            </button>

            {/* Planner Tab */}
            <button
              onClick={() => {
                setBottomTab("planner");
                setSpecialView(null);
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl transition-all duration-200 ${
                bottomTab === "planner"
                  ? "bg-[#1a1a20] text-blue-400"
                  : "text-gray-500 hover:text-gray-400"
              }`}
            >
              <span className="text-xl">📅</span>
            </button>

            {/* Settings Tab */}
            <button
              onClick={() => {
                setBottomTab("settings");
                setSpecialView(null);
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl transition-all duration-200 ${
                bottomTab === "settings"
                  ? "bg-[#1a1a20] text-purple-400"
                  : "text-gray-500 hover:text-gray-400"
              }`}
            >
              <span className="text-xl">⚙️</span>
            </button>
          </div>

          {/* Quick Actions */}
          {bottomTab === "tasks" && !specialView && selectedCategory !== "Strive" && (
            <QuickActions onQuickAdd={() => setIsModalOpen(true)} />
          )}
        </div>
      </div>

      {/* Calendar Overlay */}
      {showCalendar && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-[420px] bg-[#09090b] rounded-[32px] overflow-hidden shadow-2xl animate-scale-in">
            <div className="flex items-center justify-between p-4 border-b border-white/5">
              <h2 className="text-lg font-bold text-white">Calendar</h2>
              <button
                onClick={() => setShowCalendar(false)}
                className="w-10 h-10 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-all active:scale-90"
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
                    strokeWidth={2.5}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <div className="max-h-[70vh] overflow-y-auto no-scrollbar">
              <CalendarView
                todos={todos}
                onAddTodo={(date) => {
                  setPreselectedDate(date);
                  setEditingTodo(null);
                  setIsModalOpen(true);
                  setShowCalendar(false);
                }}
                onComplete={handleComplete}
                onDelete={handleDelete}
                onEdit={handleEdit}
                onDuplicate={handleDuplicate}
                onFocus={handleToggleFocus}
              />
            </div>
          </div>
        </div>
      )}

      {/* Overlays */}
      <AddTodoModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTodo(null);
        }}
        onAdd={handleAddTodo}
        onUpdate={handleUpdateTodo}
        editingTodo={editingTodo}
      />
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={handleCloseToast}
          onUndo={toast.onUndo}
          duration={toast.duration}
        />
      )}

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        todos={todos}
        onTodoClick={handleToggleFocus}
      />
      <PWAInstallPrompt />
    </div>
  );
}
