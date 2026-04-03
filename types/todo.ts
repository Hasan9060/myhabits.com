export type Priority = 'low' | 'medium' | 'high';

export type Category = 'ALL' | 'Life' | 'Ibadat' | 'Strive' | 'Daily Working';

export type AssignmentType = 'GIAIC' | 'Learn' | 'Gym' | 'Reading' | 'University' | 'Language' | 'LinkedIn' | 'Shopping' | 'Work';

export type IbadatType = 'Quran' | 'Namaz';

export type RecurrenceType = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';

export interface RecurrenceRule {
    type: RecurrenceType;
    interval?: number; // For custom: every X days/weeks/months
    daysOfWeek?: number[]; // For weekly: [0, 2, 4] = Mon, Wed, Fri
    endDate?: string; // Optional end date for recurrence
    occurrences?: number; // Max number of occurrences
}

export interface Todo {
    id: string;
    title: string;
    description?: string;
    date: string;
    time: string;
    endTime?: string;
    priority: Priority;
    isImportant: boolean;
    isCompleted: boolean;
    category: Category;
    assignmentType?: AssignmentType;
    ibadatType?: IbadatType;
    recurrence?: RecurrenceRule; // NEW: Recurrence info
    parentId?: string; // NEW: For recurring instances, points to original task
    createdAt: number;
}

export interface TodoFormData {
    title: string;
    description: string;
    date: string;
    time: string;
    endTime?: string;
    priority: Priority;
    isImportant: boolean;
    category: Category;
    assignmentType?: AssignmentType;
    ibadatType?: IbadatType;
    recurrence?: RecurrenceRule; // NEW: Recurrence info
}

export interface NamazLog {
    date: string; // YYYY-MM-DD
    fajr: boolean;
    dhuhr: boolean;
    asr: boolean;
    maghrib: boolean;
    isha: boolean;
}

export interface Book {
    id: string;
    name: string;
    startDate: string;
    currentPage: number;
    totalPages?: number;
    lastRead?: string;
}

export interface Challenge {
    id: string;
    title: string;
    startDate: string;
    days: number;
    completedDays: string[]; // Array of dates in YYYY-MM-DD
}

export interface QuranProgress {
    id: string;
    surahName: string;
    startPage: number;
    endPage: number;
    currentPage: number;
    updatedAt: string;
}

export interface ShoppingItem {
    id: string;
    name: string;
    isBought: boolean;
    price?: number;
    quantity?: string;
    unit?: string;
    shopName?: string;
    date: string;
}

export interface DailyHabit {
    id: string;
    title: string;
    completedDates: string[]; // Array of dates in YYYY-MM-DD
    createdAt: number;
}

export interface QazaPrayer {
    id: string;
    prayer: keyof Omit<NamazLog, 'date'>; // fajr, dhuhr, asr, maghrib, isha
    date: string; // When it was missed (YYYY-MM-DD)
    isCompleted: boolean; // Whether the Qaza has been offered
    createdAt: number;
}

export interface PrayerTimesSettings {
    fajr: string; // HH:mm format (e.g., "05:00")
    dhuhr: string; // HH:mm format (e.g., "13:00")
    asr: string; // HH:mm format (e.g., "16:00")
    maghrib: string; // HH:mm format (e.g., "18:00")
    isha: string; // HH:mm format (e.g., "20:00")
}
