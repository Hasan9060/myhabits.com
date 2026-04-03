'use client';

import { useEffect, useState, useCallback } from 'react';
import { Todo } from '@/types/todo';
import {
    areNotificationsSupported,
    getNotificationPermission,
    requestNotificationPermission,
    getNotificationSettings,
    saveNotificationSettings,
    startReminderService,
    stopReminderService,
    scheduleDailySummary,
    cancelDailySummary,
    testNotification,
    showNotification,
    type NotificationSettings
} from '@/lib/notifications';

export function useNotifications(todos: Todo[]) {
    const [permission, setPermission] = useState<NotificationPermission>('default');
    const [settings, setSettings] = useState<NotificationSettings>(getNotificationSettings());
    const [supported, setSupported] = useState(false);

    // Initialize on mount
    useEffect(() => {
        setSupported(areNotificationsSupported());
        setPermission(getNotificationPermission());
        setSettings(getNotificationSettings());

        // Register service worker
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js')
                .then((registration) => {
                    console.log('[Notifications] Service Worker registered:', registration);

                    // Listen for service worker updates
                    registration.addEventListener('updatefound', () => {
                        const newWorker = registration.installing;
                        if (newWorker) {
                            newWorker.addEventListener('statechange', () => {
                                if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                                    // New service worker available
                                    console.log('[Notifications] New service worker available');
                                }
                            });
                        }
                    });
                })
                .catch((error) => {
                    console.error('[Notifications] Service Worker registration failed:', error);
                });
        }

        // Start reminder service
        if (getNotificationSettings().enabled) {
            startReminderService(todos);
        }

        // Schedule daily summary
        if (getNotificationSettings().dailySummary) {
            scheduleDailySummary(() => {
                // Get fresh todos from storage
                // This is a callback that will be called when needed
                return [];
            });
        }

        // Cleanup
        return () => {
            stopReminderService();
            cancelDailySummary();
        };
    }, []);

    // Restart services when todos change
    useEffect(() => {
        if (settings.enabled) {
            startReminderService(todos);
        }
    }, [todos, settings.enabled]);

    // Request permission
    const requestPermission = useCallback(async (): Promise<NotificationPermission> => {
        const result = await requestNotificationPermission();
        setPermission(result);

        if (result === 'granted') {
            // Show welcome notification
            showNotification('🔔 Notifications Enabled!', {
                body: 'You\'ll receive reminders for your tasks.',
                tag: 'welcome'
            });
        }

        return result;
    }, []);

    // Update settings
    const updateSettings = useCallback((newSettings: Partial<NotificationSettings>) => {
        const updated = { ...settings, ...newSettings };
        setSettings(updated);
        saveNotificationSettings(updated);

        // Restart services if needed
        if (updated.enabled && !settings.enabled) {
            startReminderService(todos);
        } else if (!updated.enabled && settings.enabled) {
            stopReminderService();
        }

        if (updated.dailySummary && !settings.dailySummary) {
            scheduleDailySummary(() => []);
        } else if (!updated.dailySummary && settings.dailySummary) {
            cancelDailySummary();
        }
    }, [settings, todos]);

    // Test notification
    const handleTestNotification = useCallback((): boolean => {
        return testNotification();
    }, []);

    return {
        supported,
        permission,
        settings,
        requestPermission,
        updateSettings,
        testNotification: handleTestNotification,
        isDenied: permission === 'denied',
        isGranted: permission === 'granted',
        canRequest: permission === 'default'
    };
}
