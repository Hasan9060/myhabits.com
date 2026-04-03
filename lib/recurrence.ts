import { Todo, RecurrenceType, RecurrenceRule } from '@/types/todo';

/**
 * Calculate the next occurrence date for a recurring task
 */
export const getNextOccurrence = (todo: Todo): Date | null => {
    if (!todo.recurrence || todo.recurrence.type === 'none') {
        return null;
    }

    const currentDate = new Date(todo.date + 'T' + todo.time);
    const nextDate = new Date(currentDate);

    switch (todo.recurrence.type) {
        case 'daily':
            nextDate.setDate(nextDate.getDate() + 1);
            break;

        case 'weekly':
            nextDate.setDate(nextDate.getDate() + 7);
            break;

        case 'monthly':
            nextDate.setMonth(nextDate.getMonth() + 1);
            break;

        case 'yearly':
            nextDate.setFullYear(nextDate.getFullYear() + 1);
            break;

        case 'custom':
            if (todo.recurrence.interval) {
                if (todo.recurrence.interval === 1) {
                    // Daily custom
                    nextDate.setDate(nextDate.getDate() + 1);
                } else {
                    nextDate.setDate(nextDate.getDate() + todo.recurrence.interval);
                }
            }
            break;

        default:
            return null;
    }

    // Check if end date is reached
    if (todo.recurrence.endDate) {
        const endDate = new Date(todo.recurrence.endDate);
        if (nextDate > endDate) {
            return null;
        }
    }

    // Check if max occurrences reached
    if (todo.recurrence.occurrences) {
        // This would need to be tracked separately
        // For now, just return the next date
    }

    return nextDate;
};

/**
 * Format date to YYYY-MM-DD
 */
export const formatDateToYYYYMMDD = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
};

/**
 * Format time to HH:mm
 */
export const formatTimeToHHMM = (date: Date): string => {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return hours + ':' + minutes;
};

/**
 * Create next occurrence of a recurring task
 */
export const createRecurringTask = (originalTodo: Todo): Todo | null => {
    const nextDate = getNextOccurrence(originalTodo);
    if (!nextDate) return null;

    return {
        ...originalTodo,
        id: Date.now().toString(),
        date: formatDateToYYYYMMDD(nextDate),
        isCompleted: false,
        parentId: originalTodo.parentId || originalTodo.id, // Link to original task
        createdAt: Date.now()
    };
};

/**
 * Get all recurring tasks from a list
 */
export const getRecurringTasks = (todos: Todo[]): Todo[] => {
    return todos.filter(todo =>
        todo.recurrence &&
        todo.recurrence.type !== 'none' &&
        !todo.parentId // Only get original tasks, not instances
    );
};

/**
 * Get instances of a recurring task
 */
export const getTaskInstances = (todos: Todo[], parentId: string): Todo[] => {
    return todos.filter(todo => todo.parentId === parentId);
};

/**
 * Calculate days until next occurrence
 */
export const getDaysUntilNext = (todo: Todo): number | null => {
    if (!todo.recurrence || todo.recurrence.type === 'none') {
        return null;
    }

    const nextDate = getNextOccurrence(todo);
    if (!nextDate) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    nextDate.setHours(0, 0, 0, 0);

    const diffTime = nextDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

/**
 * Get human readable recurrence text
 */
export const getRecurrenceText = (todo: Todo): string => {
    if (!todo.recurrence || todo.recurrence.type === 'none') {
        return '';
    }

    const type = todo.recurrence.type;
    const daysUntil = getDaysUntilNext(todo);

    let text = '';
    switch (type) {
        case 'daily':
            text = daysUntil === null || daysUntil === 0 ? 'Repeats daily' : `Repeats daily (next in ${daysUntil} day${daysUntil > 1 ? 's' : ''})`;
            break;
        case 'weekly':
            text = daysUntil === null || daysUntil === 0 ? 'Repeats weekly' : `Repeats weekly (next in ${daysUntil} day${daysUntil > 1 ? 's' : ''})`;
            break;
        case 'monthly':
            text = daysUntil === null || daysUntil === 0 ? 'Repeats monthly' : `Repeats monthly (next in ${daysUntil} day${daysUntil > 1 ? 's' : ''})`;
            break;
        case 'yearly':
            text = daysUntil === null || daysUntil === 0 ? 'Repeats yearly' : `Repeats yearly (next in ${daysUntil} day${daysUntil > 1 ? 's' : ''})`;
            break;
        default:
            text = 'Repeats';
    }

    if (todo.recurrence.endDate) {
        text += ' until ' + new Date(todo.recurrence.endDate).toLocaleDateString();
    }

    return text;
};

/**
 * Check if a recurring task should create its next instance
 * (to be called after completing a recurring task)
 */
export const shouldCreateNextInstance = (todo: Todo): boolean => {
    if (!todo.recurrence || todo.recurrence.type === 'none') {
        return false;
    }

    // Don't create if parent task
    if (todo.parentId) {
        return false;
    }

    // Check if end date is reached
    if (todo.recurrence.endDate) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const endDate = new Date(todo.recurrence.endDate);
        if (today >= endDate) {
            return false;
        }
    }

    return true;
};
