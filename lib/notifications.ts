'use client';

import { Todo } from '@/types/todo';

// Notification permission status
export type NotificationPermission = 'default' | 'granted' | 'denied';

// Notification settings
export interface NotificationSettings {
    enabled: boolean;
    taskReminders: boolean;
    dailySummary: boolean;
    quietHours: {
        enabled: boolean;
        start: string; // HH:mm format
        end: string;   // HH:mm format
    };
}

const NOTIFICATION_SETTINGS_KEY = 'habits-notification-settings';

// Default settings
const defaultSettings: NotificationSettings = {
    enabled: true,
    taskReminders: true,
    dailySummary: true,
    quietHours: {
        enabled: false,
        start: '22:00',
        end: '08:00'
    }
};

// Get notification settings
export const getNotificationSettings = (): NotificationSettings => {
    try {
        const stored = localStorage.getItem(NOTIFICATION_SETTINGS_KEY);
        return stored ? { ...defaultSettings, ...JSON.parse(stored) } : defaultSettings;
    } catch {
        return defaultSettings;
    }
};

// Save notification settings
export const saveNotificationSettings = (settings: NotificationSettings): void => {
    try {
        localStorage.setItem(NOTIFICATION_SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
        console.error('Error saving notification settings:', error);
    }
};

// Check if notifications are supported
export const areNotificationsSupported = (): boolean => {
    return typeof window !== 'undefined' && 'Notification' in window;
};

// Get current permission status
export const getNotificationPermission = (): NotificationPermission => {
    if (!areNotificationsSupported()) return 'denied';
    return Notification.permission;
};

// Request notification permission
export const requestNotificationPermission = async (): Promise<NotificationPermission> => {
    if (!areNotificationsSupported()) {
        throw new Error('Notifications are not supported in this browser');
    }

    const permission = await Notification.requestPermission();
    return permission;
};

// Check if currently in quiet hours
export const isQuietHours = (): boolean => {
    const settings = getNotificationSettings();
    if (!settings.quietHours.enabled) return false;

    const now = new Date();
    const currentTime = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');

    return currentTime >= settings.quietHours.start || currentTime <= settings.quietHours.end;
};

// Show notification (if allowed and not in quiet hours)
export const showNotification = (
    title: string,
    options?: NotificationOptions & { onClick?: () => void }
): boolean => {
    const settings = getNotificationSettings();
    const permission = getNotificationPermission();

    // Check if notifications are enabled and permission granted
    if (!settings.enabled || permission !== 'granted') {
        return false;
    }

    // Check quiet hours (except for important notifications)
    if (isQuietHours() && !options?.tag?.includes('important')) {
        return false;
    }

    try {
        const notification = new Notification(title, {
            icon: '/icons/icon-192x192.png',
            badge: '/icons/icon-192x192.png',
            // @ts-ignore
            vibrate: [200, 100, 200],
            ...options
        });

        // Handle click
        if (options?.onClick) {
            notification.onclick = () => {
                window.focus();
                options.onClick?.();
                notification.close();
            };
        }

        // Auto-close after 5 seconds
        setTimeout(() => notification.close(), 5000);

        return true;
    } catch (error) {
        console.error('Error showing notification:', error);
        return false;
    }
};

// Show task reminder notification
export const showTaskReminder = (todo: Todo): boolean => {
    if (!getNotificationSettings().taskReminders) {
        return false;
    }

    let priorityEmoji = '🔵';
    if (todo.priority === 'high') {
        priorityEmoji = '🔴';
    } else if (todo.priority === 'medium') {
        priorityEmoji = '🟡';
    }

    let categoryEmoji = '📋';
    if (todo.category === 'Ibadat') {
        categoryEmoji = '🕌';
    } else if (todo.category === 'Life') {
        categoryEmoji = '💼';
    }

    return showNotification(
        priorityEmoji + ' Task Reminder',
        {
            body: categoryEmoji + ' ' + todo.title + '\n⏰ ' + todo.time,
            tag: 'task-' + todo.id,
            requireInteraction: todo.priority === 'high',
            onClick: () => {
                console.log('Opening task:', todo.id);
            }
        }
    );
};

// Show daily summary notification
export const showDailySummary = (completedCount: number, totalCount: number): boolean => {
    if (!getNotificationSettings().dailySummary) {
        return false;
    }

    const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
    let emoji = '💪';
    let message = '';

    if (percentage === 100) {
        emoji = '🎉';
        message = 'Perfect! All tasks completed today!';
    } else if (percentage >= 70) {
        emoji = '👏';
        message = 'Great progress! ' + completedCount + '/' + totalCount + ' tasks done.';
    } else if (percentage >= 40) {
        emoji = '💪';
        message = completedCount + '/' + totalCount + ' tasks completed. Keep going!';
    } else {
        emoji = '⚡';
        message = completedCount + '/' + totalCount + ' tasks done. Let\'s focus!';
    }

    return showNotification(
        emoji + ' Daily Summary',
        {
            body: message,
            tag: 'daily-summary',
            onClick: () => {
                console.log('Opening analytics');
            }
        }
    );
};

// Schedule task reminders (checks every minute)
let reminderInterval: NodeJS.Timeout | null = null;

export const startReminderService = (todos: Todo[]): void => {
    // Stop existing service
    if (reminderInterval) {
        clearInterval(reminderInterval);
    }

    // Check every minute
    reminderInterval = setInterval(() => {
        const settings = getNotificationSettings();
        if (!settings.enabled || !settings.taskReminders) {
            return;
        }

        const now = new Date();
        const currentTime = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
        const currentDate = now.toISOString().split('T')[0];

        // Find tasks that need reminders
        todos.forEach(todo => {
            if (todo.isCompleted) return;

            let shouldRemind = false;
            
            // Check if it's the exact matching day and time
            if (todo.date === currentDate && todo.time === currentTime) {
                shouldRemind = true;
            } 
            // If the task wasn't checked off and is stuck in the past, but has a recurrence, 
            // remind the user based on the recurrence rules at the specified time!
            else if (todo.time === currentTime && todo.date < currentDate && todo.recurrence && todo.recurrence.type !== 'none') {
                if (todo.recurrence.type === 'daily') {
                    shouldRemind = true;
                } else if (todo.recurrence.type === 'weekly') {
                    const taskDate = new Date(todo.date);
                    const today = new Date(currentDate);
                    if (taskDate.getDay() === today.getDay()) {
                        shouldRemind = true;
                    }
                } else if (todo.recurrence.type === 'monthly') {
                    const taskDate = new Date(todo.date);
                    const today = new Date(currentDate);
                    if (taskDate.getDate() === today.getDate()) {
                        shouldRemind = true;
                    }
                } else if (todo.recurrence.type === 'yearly') {
                    const taskDate = new Date(todo.date);
                    const today = new Date(currentDate);
                    if (taskDate.getMonth() === today.getMonth() && taskDate.getDate() === today.getDate()) {
                        shouldRemind = true;
                    }
                }
            }

            if (shouldRemind) {
                showTaskReminder(todo);
            }

            // Check for overdue tasks
            const taskDateTime = new Date(todo.date + 'T' + todo.time);
            const diffMinutes = Math.floor((now.getTime() - taskDateTime.getTime()) / (1000 * 60));

            // Remind about overdue tasks (every hour)
            if (diffMinutes > 0 && diffMinutes % 60 === 0) {
                showNotification(
                    '⏰ Overdue Task',
                    {
                        body: todo.title + ' was due ' + Math.floor(diffMinutes / 60) + 'h ago',
                        tag: 'overdue-' + todo.id,
                        requireInteraction: todo.priority === 'high'
                    }
                );
            }
        });
    }, 60000); // Check every minute
};

export const stopReminderService = (): void => {
    if (reminderInterval) {
        clearInterval(reminderInterval);
        reminderInterval = null;
    }
};

// Schedule daily summary (every evening)
let summaryTimeout: NodeJS.Timeout | null = null;

export const scheduleDailySummary = (getTodos: () => Todo[]): void => {
    // Clear existing
    if (summaryTimeout) {
        clearTimeout(summaryTimeout);
    }

    const scheduleNextSummary = () => {
        const settings = getNotificationSettings();
        if (!settings.enabled || !settings.dailySummary) {
            return;
        }

        const now = new Date();
        const targetTime = new Date();

        // Set to 9 PM
        targetTime.setHours(21, 0, 0, 0);

        // If it's already past 9 PM, schedule for tomorrow
        if (now >= targetTime) {
            targetTime.setDate(targetTime.getDate() + 1);
        }

        const delay = targetTime.getTime() - now.getTime();

        summaryTimeout = setTimeout(() => {
            const todos = getTodos();
            const today = new Date().toISOString().split('T')[0];
            const todayTodos = todos.filter(t => t.date === today);
            const completed = todayTodos.filter(t => t.isCompleted).length;

            showDailySummary(completed, todayTodos.length);

            // Schedule next day
            scheduleNextSummary();
        }, delay);
    };

    scheduleNextSummary();
};

export const cancelDailySummary = (): void => {
    if (summaryTimeout) {
        clearTimeout(summaryTimeout);
        summaryTimeout = null;
    }
};

// Test notification
export const testNotification = (): boolean => {
    return showNotification(
        '🔔 Notification Test',
        {
            body: 'Notifications are working! You\'ll receive reminders for your tasks.',
            tag: 'test',
            onClick: () => {
                console.log('Test notification clicked');
            }
        }
    );
};

// Namaz Prayer Types
export type PrayerName = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface PrayerTimes {
    fajr: string;
    dhuhr: string;
    asr: string;
    maghrib: string;
    isha: string;
}

const PRAYER_LABELS: Record<PrayerName, string> = {
    fajr: 'Fajr',
    dhuhr: 'Dhuhr',
    asr: 'Asr',
    maghrib: 'Maghrib',
    isha: 'Isha'
};

const PRAYER_EMOJIS: Record<PrayerName, string> = {
    fajr: '🌅',
    dhuhr: '☀️',
    asr: '🌤️',
    maghrib: '🌅',
    isha: '🌙'
};

// Play custom sound for namaz notification (Adhan-style tone)
const playNamazSound = (): void => {
    try {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const now = audioContext.currentTime;

        // Create oscillator for the tone
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        // Set frequency (lower tone for mosque bell feel)
        oscillator.frequency.setValueAtTime(220, now); // A3 note
        oscillator.type = 'sine';

        // Create a bell-like envelope
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.5, now + 0.1);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 2);

        oscillator.start(now);
        oscillator.stop(now + 2);

        // Play second tone (higher)
        setTimeout(() => {
            const osc2 = audioContext.createOscillator();
            const gain2 = audioContext.createGain();
            osc2.connect(gain2);
            gain2.connect(audioContext.destination);
            osc2.frequency.setValueAtTime(277, now); // C#4 note
            osc2.type = 'sine';
            gain2.gain.setValueAtTime(0, now);
            gain2.gain.linearRampToValueAtTime(0.4, now + 0.1);
            gain2.gain.exponentialRampToValueAtTime(0.01, now + 2);
            osc2.start(now);
            osc2.stop(now + 2);
        }, 300);
    } catch (error) {
        console.log('Sound not available:', error);
    }
};

// Show namaz reminder notification (10 minutes before)
export const showNamazReminder = (prayer: PrayerName, prayerTime: string): boolean => {
    const settings = getNotificationSettings();
    if (!settings.enabled) return false;

    const prayerLabel = PRAYER_LABELS[prayer];
    const emoji = PRAYER_EMOJIS[prayer];

    // Play custom sound
    playNamazSound();

    return showNotification(
        `${emoji} ${prayerLabel} Prayer`,
        {
            body: `10 minutes remaining until ${prayerLabel} prayer at ${formatPrayerTime(prayerTime)}\nPrepare for Wudu 🕌`,
            tag: `namaz-${prayer}`,
            requireInteraction: true,
            // Custom vibration pattern for namaz
            // @ts-ignore
            vibrate: [300, 200, 300, 200, 300],
            onClick: () => {
                console.log('Namaz reminder clicked:', prayer);
            }
        }
    );
};

// Format prayer time for display
const formatPrayerTime = (timeStr: string): string => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
};

// Namaz reminder service
let namazInterval: NodeJS.Timeout | null = null;
const notifiedPrayers = new Set<string>(); // Track notified prayers for each day

export const startNamazReminderService = (prayerTimes: PrayerTimes): void => {
    // Stop existing service
    if (namazInterval) {
        clearInterval(namazInterval);
    }

    // Clear notified prayers at midnight
    const clearNotifiedAtMidnight = () => {
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(0, 0, 0, 0);
        const delay = tomorrow.getTime() - now.getTime();

        setTimeout(() => {
            notifiedPrayers.clear();
            clearNotifiedAtMidnight();
        }, delay);
    };
    clearNotifiedAtMidnight();

    // Check every 30 seconds
    namazInterval = setInterval(() => {
        const settings = getNotificationSettings();
        if (!settings.enabled) return;

        const now = new Date();
        const currentMinutes = now.getHours() * 60 + now.getMinutes();
        const today = now.toISOString().split('T')[0];

        // Check each prayer
        (Object.keys(prayerTimes) as PrayerName[]).forEach(prayer => {
            const [hours, minutes] = prayerTimes[prayer].split(':').map(Number);
            const prayerMinutes = hours * 60 + minutes;
            const notificationKey = `${today}-${prayer}`;

            // Check if it's 10 minutes before prayer time
            const minutesUntilPrayer = prayerMinutes - currentMinutes;

            // If exactly 10 minutes before (within the last 30 seconds check)
            if (minutesUntilPrayer === 10 && !notifiedPrayers.has(notificationKey)) {
                showNamazReminder(prayer, prayerTimes[prayer]);
                notifiedPrayers.add(notificationKey);
            }
        });
    }, 30000); // Check every 30 seconds
};

export const stopNamazReminderService = (): void => {
    if (namazInterval) {
        clearInterval(namazInterval);
        namazInterval = null;
    }
    notifiedPrayers.clear();
};
