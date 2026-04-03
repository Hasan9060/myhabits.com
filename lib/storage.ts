import { Todo, NamazLog, Book, Challenge, QuranProgress, ShoppingItem, DailyHabit, QazaPrayer, PrayerTimesSettings } from '@/types/todo';

// Storage keys
const STORAGE_KEY = 'habits-todo-app';
const NAMAZ_STORAGE_KEY = 'habits-namaz-logs';
const BOOKS_STORAGE_KEY = 'habits-books';
const CHALLENGES_STORAGE_KEY = 'habits-challenges';
const QURAN_STORAGE_KEY = 'habits-quran';
const SHOPPING_STORAGE_KEY = 'habits-shopping';
const XP_STORAGE_KEY = 'habits-xp';
const WORKOUT_STORAGE_KEY = 'habits-workout-plan';
const HABITS_STORAGE_KEY = 'habits-daily-habits';
const QAZA_STORAGE_KEY = 'habits-qaza-prayers';
const PRAYER_TIMES_STORAGE_KEY = 'habits-prayer-times';

// Custom error class for storage errors
class StorageError extends Error {
    constructor(message: string, public readonly cause?: unknown) {
        super(message);
        this.name = 'StorageError';
    }
}

// Safe localStorage wrapper with error handling
const safeStorage = {
    getItem: (key: string): string | null => {
        try {
            if (typeof window === 'undefined') return null;
            return localStorage.getItem(key);
        } catch (error) {
            console.error(`Error reading from localStorage (${key}):`, error);
            throw new StorageError(`Failed to read data from storage. Please check your browser settings.`, error);
        }
    },

    setItem: (key: string, value: string): void => {
        try {
            if (typeof window === 'undefined') return;
            localStorage.setItem(key, value);
        } catch (error) {
            console.error(`Error writing to localStorage (${key}):`, error);
            if (error instanceof DOMException && error.name === 'QuotaExceededError') {
                throw new StorageError('Storage is full. Please clear some data or free up space.', error);
            }
            throw new StorageError(`Failed to save data. Please check your browser settings.`, error);
        }
    },

    removeItem: (key: string): void => {
        try {
            if (typeof window === 'undefined') return;
            localStorage.removeItem(key);
        } catch (error) {
            console.error(`Error removing from localStorage (${key}):`, error);
            throw new StorageError(`Failed to remove data. Please check your browser settings.`, error);
        }
    }
};

// Safe JSON parser with error handling
const safeParse = <T,>(data: string | null, fallback: T): T => {
    if (data === null) return fallback;
    try {
        return JSON.parse(data) as T;
    } catch (error) {
        console.error('Error parsing JSON:', error);
        throw new StorageError('Data corruption detected. Please clear the app data.', error);
    }
};

export const todoStorage = {
    // Workout Specific Storage
    getWorkoutPlan: (): any => {
        try {
            const stored = safeStorage.getItem(WORKOUT_STORAGE_KEY);
            return safeParse(stored, null);
        } catch (error) {
            console.error('Error getting workout plan:', error);
            return null;
        }
    },

    saveWorkoutPlan: (plan: any): void => {
        try {
            safeStorage.setItem(WORKOUT_STORAGE_KEY, JSON.stringify(plan));
        } catch (error) {
            console.error('Error saving workout plan:', error);
            throw error;
        }
    },

    getXP: (): number => {
        try {
            const stored = safeStorage.getItem(XP_STORAGE_KEY);
            return safeParse(stored, 0);
        } catch (error) {
            console.error('Error getting XP:', error);
            return 0;
        }
    },

    saveXP: (xp: number): void => {
        try {
            safeStorage.setItem(XP_STORAGE_KEY, xp.toString());
        } catch (error) {
            console.error('Error saving XP:', error);
            throw error;
        }
    },

    getTodos: (): Todo[] => {
        try {
            const stored = safeStorage.getItem(STORAGE_KEY);
            return safeParse(stored, []);
        } catch (error) {
            console.error('Error getting todos:', error);
            return [];
        }
    },

    saveTodos: (todos: Todo[]): void => {
        try {
            if (!Array.isArray(todos)) {
                throw new StorageError('Invalid todos data: must be an array');
            }
            // Validate todos
            todos.forEach(todo => {
                if (!todo.id || !todo.title || !todo.date) {
                    throw new StorageError('Invalid todo data: missing required fields');
                }
            });
            safeStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
        } catch (error) {
            console.error('Error saving todos:', error);
            throw error;
        }
    },

    addTodo: (todo: Todo): void => {
        try {
            const todos = todoStorage.getTodos();
            todoStorage.saveTodos([todo, ...todos]);
        } catch (error) {
            console.error('Error adding todo:', error);
            throw error;
        }
    },

    updateTodo: (todo: Todo): void => {
        try {
            const todos = todoStorage.getTodos();
            const index = todos.findIndex(t => t.id === todo.id);
            if (index === -1) {
                throw new StorageError('Todo not found');
            }
            todoStorage.saveTodos(todos.map(t => t.id === todo.id ? todo : t));
        } catch (error) {
            console.error('Error updating todo:', error);
            throw error;
        }
    },

    deleteTodo: (id: string): void => {
        try {
            const todos = todoStorage.getTodos();
            todoStorage.saveTodos(todos.filter(t => t.id !== id));
        } catch (error) {
            console.error('Error deleting todo:', error);
            throw error;
        }
    },

    toggleComplete: (id: string): void => {
        try {
            const todos = todoStorage.getTodos();
            todoStorage.saveTodos(todos.map(t =>
                t.id === id ? { ...t, isCompleted: !t.isCompleted } : t
            ));
        } catch (error) {
            console.error('Error toggling todo complete:', error);
            throw error;
        }
    },

    // Namaz Specific Storage
    getNamazLogs: (): NamazLog[] => {
        try {
            const stored = safeStorage.getItem(NAMAZ_STORAGE_KEY);
            return safeParse(stored, []);
        } catch (error) {
            console.error('Error getting namaz logs:', error);
            return [];
        }
    },

    saveNamazLogs: (logs: NamazLog[]): void => {
        try {
            safeStorage.setItem(NAMAZ_STORAGE_KEY, JSON.stringify(logs));
        } catch (error) {
            console.error('Error saving namaz logs:', error);
            throw error;
        }
    },

    updateNamazLog: (date: string, prayer: keyof Omit<NamazLog, 'date'>, value: boolean): void => {
        try {
            const logs = todoStorage.getNamazLogs();
            const existingIndex = logs.findIndex(l => l.date === date);

            if (existingIndex > -1) {
                logs[existingIndex][prayer] = value;
            } else {
                const newLog: NamazLog = {
                    date,
                    fajr: false,
                    dhuhr: false,
                    asr: false,
                    maghrib: false,
                    isha: false
                };
                newLog[prayer] = value;
                logs.push(newLog);
            }
            todoStorage.saveNamazLogs(logs);
        } catch (error) {
            console.error('Error updating namaz log:', error);
            throw error;
        }
    },

    // Books Specific Storage
    getBooks: (): Book[] => {
        try {
            const stored = safeStorage.getItem(BOOKS_STORAGE_KEY);
            return safeParse(stored, []);
        } catch (error) {
            console.error('Error getting books:', error);
            return [];
        }
    },

    saveBooks: (books: Book[]): void => {
        try {
            safeStorage.setItem(BOOKS_STORAGE_KEY, JSON.stringify(books));
        } catch (error) {
            console.error('Error saving books:', error);
            throw error;
        }
    },

    addBook: (book: Book): void => {
        try {
            const books = todoStorage.getBooks();
            todoStorage.saveBooks([book, ...books]);
        } catch (error) {
            console.error('Error adding book:', error);
            throw error;
        }
    },

    updateBook: (book: Book): void => {
        try {
            const books = todoStorage.getBooks();
            todoStorage.saveBooks(books.map(b => b.id === book.id ? book : b));
        } catch (error) {
            console.error('Error updating book:', error);
            throw error;
        }
    },

    deleteBook: (id: string): void => {
        try {
            const books = todoStorage.getBooks();
            todoStorage.saveBooks(books.filter(b => b.id !== id));
        } catch (error) {
            console.error('Error deleting book:', error);
            throw error;
        }
    },

    // Challenges Specific Storage
    getChallenges: (): Challenge[] => {
        try {
            const stored = safeStorage.getItem(CHALLENGES_STORAGE_KEY);
            return safeParse(stored, []);
        } catch (error) {
            console.error('Error getting challenges:', error);
            return [];
        }
    },

    saveChallenges: (challenges: Challenge[]): void => {
        try {
            safeStorage.setItem(CHALLENGES_STORAGE_KEY, JSON.stringify(challenges));
        } catch (error) {
            console.error('Error saving challenges:', error);
            throw error;
        }
    },

    addChallenge: (challenge: Challenge): void => {
        try {
            const challenges = todoStorage.getChallenges();
            todoStorage.saveChallenges([challenge, ...challenges]);
        } catch (error) {
            console.error('Error adding challenge:', error);
            throw error;
        }
    },

    updateChallenge: (challenge: Challenge): void => {
        try {
            const challenges = todoStorage.getChallenges();
            todoStorage.saveChallenges(challenges.map(c => c.id === challenge.id ? challenge : c));
        } catch (error) {
            console.error('Error updating challenge:', error);
            throw error;
        }
    },

    deleteChallenge: (id: string): void => {
        try {
            const challenges = todoStorage.getChallenges();
            todoStorage.saveChallenges(challenges.filter(c => c.id !== id));
        } catch (error) {
            console.error('Error deleting challenge:', error);
            throw error;
        }
    },

    // Quran Specific Storage
    getQuranProgress: (): QuranProgress[] => {
        try {
            const stored = safeStorage.getItem(QURAN_STORAGE_KEY);
            return safeParse(stored, []);
        } catch (error) {
            console.error('Error getting quran progress:', error);
            return [];
        }
    },

    saveQuranProgress: (progress: QuranProgress[]): void => {
        try {
            safeStorage.setItem(QURAN_STORAGE_KEY, JSON.stringify(progress));
        } catch (error) {
            console.error('Error saving quran progress:', error);
            throw error;
        }
    },

    addQuranProgress: (entry: QuranProgress): void => {
        try {
            const progress = todoStorage.getQuranProgress();
            todoStorage.saveQuranProgress([entry, ...progress]);
        } catch (error) {
            console.error('Error adding quran progress:', error);
            throw error;
        }
    },

    updateQuranProgress: (entry: QuranProgress): void => {
        try {
            const progress = todoStorage.getQuranProgress();
            todoStorage.saveQuranProgress(progress.map(p => p.id === entry.id ? entry : p));
        } catch (error) {
            console.error('Error updating quran progress:', error);
            throw error;
        }
    },

    deleteQuranProgress: (id: string): void => {
        try {
            const progress = todoStorage.getQuranProgress();
            todoStorage.saveQuranProgress(progress.filter(p => p.id !== id));
        } catch (error) {
            console.error('Error deleting quran progress:', error);
            throw error;
        }
    },

    // Shopping Specific Storage
    getShoppingItems: (): ShoppingItem[] => {
        try {
            const stored = safeStorage.getItem(SHOPPING_STORAGE_KEY);
            return safeParse(stored, []);
        } catch (error) {
            console.error('Error getting shopping items:', error);
            return [];
        }
    },

    saveShoppingItems: (items: ShoppingItem[]): void => {
        try {
            safeStorage.setItem(SHOPPING_STORAGE_KEY, JSON.stringify(items));
        } catch (error) {
            console.error('Error saving shopping items:', error);
            throw error;
        }
    },

    addShoppingItem: (item: ShoppingItem): void => {
        try {
            const items = todoStorage.getShoppingItems();
            todoStorage.saveShoppingItems([item, ...items]);
        } catch (error) {
            console.error('Error adding shopping item:', error);
            throw error;
        }
    },

    updateShoppingItem: (item: ShoppingItem): void => {
        try {
            const items = todoStorage.getShoppingItems();
            todoStorage.saveShoppingItems(items.map(i => i.id === item.id ? item : i));
        } catch (error) {
            console.error('Error updating shopping item:', error);
            throw error;
        }
    },

    deleteShoppingItem: (id: string): void => {
        try {
            const items = todoStorage.getShoppingItems();
            todoStorage.saveShoppingItems(items.filter(i => i.id !== id));
        } catch (error) {
            console.error('Error deleting shopping item:', error);
            throw error;
        }
    },

    // Daily Habits Specific Storage
    getDailyHabits: (): DailyHabit[] => {
        try {
            const stored = safeStorage.getItem(HABITS_STORAGE_KEY);
            if (!stored) {
                // Default habits
                const defaults: DailyHabit[] = [
                    { id: '1', title: 'Tooth Brush', completedDates: [], createdAt: Date.now() },
                    { id: '2', title: 'Face Wash', completedDates: [], createdAt: Date.now() }
                ];
                todoStorage.saveDailyHabits(defaults);
                return defaults;
            }
            return safeParse(stored, []);
        } catch (error) {
            console.error('Error getting daily habits:', error);
            return [];
        }
    },

    saveDailyHabits: (habits: DailyHabit[]): void => {
        try {
            safeStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(habits));
        } catch (error) {
            console.error('Error saving daily habits:', error);
            throw error;
        }
    },

    addDailyHabit: (title: string): void => {
        try {
            const habits = todoStorage.getDailyHabits();
            const newHabit: DailyHabit = {
                id: Date.now().toString(),
                title,
                completedDates: [],
                createdAt: Date.now()
            };
            todoStorage.saveDailyHabits([...habits, newHabit]);
        } catch (error) {
            console.error('Error adding daily habit:', error);
            throw error;
        }
    },

    toggleDailyHabit: (id: string, date: string): void => {
        try {
            const habits = todoStorage.getDailyHabits();
            const updated = habits.map(h => {
                if (h.id === id) {
                    const dates = [...h.completedDates];
                    const index = dates.indexOf(date);
                    if (index > -1) {
                        dates.splice(index, 1);
                    } else {
                        dates.push(date);
                    }
                    return { ...h, completedDates: dates };
                }
                return h;
            });
            todoStorage.saveDailyHabits(updated);
        } catch (error) {
            console.error('Error toggling daily habit:', error);
            throw error;
        }
    },

    deleteDailyHabit: (id: string): void => {
        try {
            const habits = todoStorage.getDailyHabits();
            todoStorage.saveDailyHabits(habits.filter(h => h.id !== id));
        } catch (error) {
            console.error('Error deleting daily habit:', error);
            throw error;
        }
    },

    // Qaza Prayers Specific Storage
    getQazaPrayers: (): QazaPrayer[] => {
        try {
            const stored = safeStorage.getItem(QAZA_STORAGE_KEY);
            return safeParse(stored, []);
        } catch (error) {
            console.error('Error getting qaza prayers:', error);
            return [];
        }
    },

    saveQazaPrayers: (prayers: QazaPrayer[]): void => {
        try {
            safeStorage.setItem(QAZA_STORAGE_KEY, JSON.stringify(prayers));
        } catch (error) {
            console.error('Error saving qaza prayers:', error);
            throw error;
        }
    },

    addQazaPrayer: (prayer: keyof Omit<NamazLog, 'date'>, date?: string): void => {
        try {
            const prayers = todoStorage.getQazaPrayers();
            const newQaza: QazaPrayer = {
                id: Date.now().toString(),
                prayer,
                date: date || new Date().toISOString().split('T')[0],
                isCompleted: false,
                createdAt: Date.now()
            };
            todoStorage.saveQazaPrayers([...prayers, newQaza]);
        } catch (error) {
            console.error('Error adding qaza prayer:', error);
            throw error;
        }
    },

    toggleQazaPrayer: (id: string): void => {
        try {
            const prayers = todoStorage.getQazaPrayers();
            todoStorage.saveQazaPrayers(prayers.map(p =>
                p.id === id ? { ...p, isCompleted: !p.isCompleted } : p
            ));
        } catch (error) {
            console.error('Error toggling qaza prayer:', error);
            throw error;
        }
    },

    deleteQazaPrayer: (id: string): void => {
        try {
            const prayers = todoStorage.getQazaPrayers();
            todoStorage.saveQazaPrayers(prayers.filter(p => p.id !== id));
        } catch (error) {
            console.error('Error deleting qaza prayer:', error);
            throw error;
        }
    },

    getPendingQazaCount: (): number => {
        try {
            const prayers = todoStorage.getQazaPrayers();
            return prayers.filter(p => !p.isCompleted).length;
        } catch (error) {
            console.error('Error getting pending qaza count:', error);
            return 0;
        }
    },

    getQazaCountByPrayer: (): Record<string, number> => {
        try {
            const prayers = todoStorage.getQazaPrayers();
            const count: Record<string, number> = { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 };
            prayers.filter(p => !p.isCompleted).forEach(p => {
                count[p.prayer]++;
            });
            return count;
        } catch (error) {
            console.error('Error getting qaza count by prayer:', error);
            return { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 };
        }
    },

    // Utility: Clear all data
    clearAllData: (): void => {
        try {
            safeStorage.removeItem(STORAGE_KEY);
            safeStorage.removeItem(NAMAZ_STORAGE_KEY);
            safeStorage.removeItem(BOOKS_STORAGE_KEY);
            safeStorage.removeItem(CHALLENGES_STORAGE_KEY);
            safeStorage.removeItem(QURAN_STORAGE_KEY);
            safeStorage.removeItem(SHOPPING_STORAGE_KEY);
            safeStorage.removeItem(XP_STORAGE_KEY);
            safeStorage.removeItem(WORKOUT_STORAGE_KEY);
            safeStorage.removeItem(HABITS_STORAGE_KEY);
            safeStorage.removeItem(QAZA_STORAGE_KEY);
        } catch (error) {
            console.error('Error clearing all data:', error);
            throw error;
        }
    },

    // Utility: Export all data
    exportAllData: (): string => {
        try {
            const data = {
                todos: todoStorage.getTodos(),
                namazLogs: todoStorage.getNamazLogs(),
                books: todoStorage.getBooks(),
                challenges: todoStorage.getChallenges(),
                quranProgress: todoStorage.getQuranProgress(),
                shoppingItems: todoStorage.getShoppingItems(),
                dailyHabits: todoStorage.getDailyHabits(),
                xp: todoStorage.getXP(),
                workoutPlan: todoStorage.getWorkoutPlan()
            };
            return JSON.stringify(data, null, 2);
        } catch (error) {
            console.error('Error exporting data:', error);
            throw new StorageError('Failed to export data', error);
        }
    },

    // Utility: Get Qaza prayers grouped by prayer type for display
    getQazaPrayersGrouped: () => {
        try {
            const prayers = todoStorage.getQazaPrayers();
            const grouped: Record<string, QazaPrayer[]> = { fajr: [], dhuhr: [], asr: [], maghrib: [], isha: [] };
            prayers.forEach(p => {
                if (!p.isCompleted) {
                    grouped[p.prayer].push(p);
                }
            });
            return grouped;
        } catch (error) {
            console.error('Error getting grouped qaza prayers:', error);
            return { fajr: [], dhuhr: [], asr: [], maghrib: [], isha: [] };
        }
    },

    // Prayer Times Settings
    getPrayerTimes: (): PrayerTimesSettings => {
        try {
            const stored = safeStorage.getItem(PRAYER_TIMES_STORAGE_KEY);
            const defaultTimes: PrayerTimesSettings = {
                fajr: '05:00',
                dhuhr: '13:00',
                asr: '16:00',
                maghrib: '18:00',
                isha: '20:00'
            };
            return safeParse(stored, defaultTimes);
        } catch (error) {
            console.error('Error getting prayer times:', error);
            return {
                fajr: '05:00',
                dhuhr: '13:00',
                asr: '16:00',
                maghrib: '18:00',
                isha: '20:00'
            };
        }
    },

    savePrayerTimes: (times: PrayerTimesSettings): void => {
        try {
            safeStorage.setItem(PRAYER_TIMES_STORAGE_KEY, JSON.stringify(times));
        } catch (error) {
            console.error('Error saving prayer times:', error);
            throw error;
        }
    },

    updatePrayerTime: (prayer: keyof PrayerTimesSettings, time: string): void => {
        try {
            const times = todoStorage.getPrayerTimes();
            times[prayer] = time;
            todoStorage.savePrayerTimes(times);
        } catch (error) {
            console.error('Error updating prayer time:', error);
            throw error;
        }
    }
};

export { StorageError };
