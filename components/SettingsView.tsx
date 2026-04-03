'use client';

import { useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useNotifications } from '@/hooks/useNotifications';
import { todoStorage, StorageError } from '@/lib/storage';
import type { NotificationSettings } from '@/lib/notifications';

export default function SettingsView() {
    const { theme, setTheme } = useTheme();
    const [clearDataConfirm, setClearDataConfirm] = useState(false);
    const [clearError, setClearError] = useState<string | null>(null);

    // Get notifications from parent or use defaults
    const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
        enabled: true,
        taskReminders: true,
        dailySummary: true,
        quietHours: {
            enabled: false,
            start: '22:00',
            end: '08:00'
        }
    });

    const handleClearData = () => {
        if (clearDataConfirm) {
            try {
                todoStorage.clearAllData();
                localStorage.removeItem('theme');
                localStorage.removeItem('habits-notification-settings');
                window.location.reload();
            } catch (error) {
                console.error('Error clearing data:', error);
                if (error instanceof StorageError) {
                    setClearError(error.message);
                } else {
                    setClearError('Failed to clear data. Please try again.');
                }
                setClearDataConfirm(false);
                setTimeout(() => setClearError(null), 5000);
            }
        } else {
            setClearDataConfirm(true);
            setClearError(null);
            setTimeout(() => setClearDataConfirm(false), 3000);
        }
    };

    const getIcon = (icon: string) => {
        switch (icon) {
            case 'info':
                return (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                );
            case 'palette':
                return (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                    </svg>
                );
            case 'bell':
                return (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                );
            case 'database':
                return (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
                    </svg>
                );
            default:
                return null;
        }
    };

    const settings = [
        {
            title: 'App Version',
            value: 'v1.0.0',
            icon: 'info',
            action: null
        },
        {
            title: 'Theme',
            value: theme === 'dark' ? 'Dark' : 'Light',
            icon: 'palette',
            action: 'theme'
        },
        {
            title: 'Data Storage',
            value: 'Local',
            icon: 'database',
            action: null
        }
    ];

    // Save notification settings
    const updateNotificationSetting = <K extends keyof NotificationSettings>(
        key: K,
        value: NotificationSettings[K]
    ) => {
        const updated = { ...notificationSettings, [key]: value };
        setNotificationSettings(updated);
        try {
            localStorage.setItem('habits-notification-settings', JSON.stringify(updated));
        } catch (error) {
            console.error('Error saving notification settings:', error);
        }
    };

    return (
        <div className="flex flex-col h-full animate-fade-in px-4 py-6 pb-24 overflow-y-auto no-scrollbar">
            {/* Header */}
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-white mb-1">Settings</h2>
                <p className="text-gray-500 text-sm">Customize your experience</p>
            </div>

            {/* Settings List */}
            <div className="space-y-3 mb-8">
                {settings.map((setting, index) => (
                    <div
                        key={index}
                        className="flex items-center justify-between p-4 bg-[#111115] border border-white/5 rounded-2xl"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400">
                                {getIcon(setting.icon)}
                            </div>
                            <span className="text-sm font-medium text-white">{setting.title}</span>
                        </div>
                        {setting.action === 'theme' ? (
                            <select
                                value={theme}
                                onChange={(e) => setTheme(e.target.value as 'dark' | 'light')}
                                className="text-xs font-medium text-gray-500 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-500/50 cursor-pointer"
                            >
                                <option value="dark">Dark</option>
                                <option value="light">Light</option>
                            </select>
                        ) : (
                            <span className="text-xs text-gray-500 font-medium">{setting.value}</span>
                        )}
                    </div>
                ))}
            </div>

            {/* Notifications Section */}
            <div className="bg-[#111115] border border-white/5 rounded-3xl p-5 mb-6">
                <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                    <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                    Notifications
                </h3>

                <div className="space-y-4">
                    {/* Enable Notifications */}
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-white">Enable Notifications</p>
                            <p className="text-xs text-gray-500">Get reminders for your tasks</p>
                        </div>
                        <button
                            onClick={() => {
                                const newValue = !notificationSettings.enabled;
                                if (newValue && 'Notification' in window && Notification.permission === 'default') {
                                    Notification.requestPermission();
                                }
                                updateNotificationSetting('enabled', newValue);
                            }}
                            className={`relative w-12 h-7 rounded-full transition-colors duration-200 ${
                                notificationSettings.enabled ? 'bg-purple-500' : 'bg-gray-700'
                            }`}
                        >
                            <div
                                className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
                                    notificationSettings.enabled ? 'translate-x-5' : 'translate-x-0'
                                }`}
                            />
                        </button>
                    </div>

                    {notificationSettings.enabled && (
                        <>
                            {/* Task Reminders */}
                            <div className="flex items-center justify-between pl-4">
                                <div>
                                    <p className="text-sm font-medium text-white">Task Reminders</p>
                                    <p className="text-xs text-gray-500">Get notified at task time</p>
                                </div>
                                <button
                                    onClick={() => updateNotificationSetting('taskReminders', !notificationSettings.taskReminders)}
                                    className={`relative w-12 h-7 rounded-full transition-colors duration-200 ${
                                        notificationSettings.taskReminders ? 'bg-purple-500' : 'bg-gray-700'
                                    }`}
                                >
                                    <div
                                        className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
                                            notificationSettings.taskReminders ? 'translate-x-5' : 'translate-x-0'
                                        }`}
                                    />
                                </button>
                            </div>

                            {/* Daily Summary */}
                            <div className="flex items-center justify-between pl-4">
                                <div>
                                    <p className="text-sm font-medium text-white">Daily Summary</p>
                                    <p className="text-xs text-gray-500">Evening progress report</p>
                                </div>
                                <button
                                    onClick={() => updateNotificationSetting('dailySummary', !notificationSettings.dailySummary)}
                                    className={`relative w-12 h-7 rounded-full transition-colors duration-200 ${
                                        notificationSettings.dailySummary ? 'bg-purple-500' : 'bg-gray-700'
                                    }`}
                                >
                                    <div
                                        className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
                                            notificationSettings.dailySummary ? 'translate-x-5' : 'translate-x-0'
                                        }`}
                                    />
                                </button>
                            </div>

                            {/* Quiet Hours */}
                            <div className="flex items-center justify-between pl-4">
                                <div>
                                    <p className="text-sm font-medium text-white">Quiet Hours</p>
                                    <p className="text-xs text-gray-500">{notificationSettings.quietHours.start} - {notificationSettings.quietHours.end}</p>
                                </div>
                                <button
                                    onClick={() => updateNotificationSetting('quietHours', {
                                        ...notificationSettings.quietHours,
                                        enabled: !notificationSettings.quietHours.enabled
                                    })}
                                    className={`relative w-12 h-7 rounded-full transition-colors duration-200 ${
                                        notificationSettings.quietHours.enabled ? 'bg-purple-500' : 'bg-gray-700'
                                    }`}
                                >
                                    <div
                                        className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
                                            notificationSettings.quietHours.enabled ? 'translate-x-5' : 'translate-x-0'
                                        }`}
                                    />
                                </button>
                            </div>

                            {/* Test Notification Button */}
                            <button
                                onClick={() => {
                                    if ('Notification' in window && Notification.permission === 'granted') {
                                        new Notification('🔔 Test Notification', {
                                            body: 'Notifications are working!',
                                            icon: '/icons/icon-192x192.png',
                                            badge: '/icons/icon-192x192.png'
                                        });
                                    } else if ('Notification' in window) {
                                        Notification.requestPermission();
                                    }
                                }}
                                className="w-full py-3 bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-purple-500/20 transition-all"
                            >
                                Test Notification
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Danger Zone */}
            <div className="bg-red-500/5 border border-red-500/10 rounded-3xl p-5">
                <h3 className="text-sm font-bold text-red-400 mb-2 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    Danger Zone
                </h3>
                <p className="text-xs text-gray-500 mb-4">Clear all data including tasks, progress, and settings.</p>

                {clearError && (
                    <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                        <p className="text-xs text-red-400 font-medium">{clearError}</p>
                    </div>
                )}

                <button
                    onClick={handleClearData}
                    className={`w-full py-3 rounded-xl font-bold text-sm uppercase tracking-wider transition-all ${
                        clearDataConfirm
                            ? 'bg-red-500 text-white'
                            : 'bg-red-500/10 text-red-500 hover:bg-red-500/20'
                    }`}
                >
                    {clearDataConfirm ? 'Confirm Clear Data' : 'Clear All Data'}
                </button>
            </div>

            {/* Footer */}
            <div className="mt-8 text-center">
                <p className="text-[10px] text-gray-600 font-medium">Made with ❤️ for productivity</p>
                <p className="text-[10px] text-gray-700 font-medium mt-1">© 2024 AI Life Tracker</p>
            </div>
        </div>
    );
}
