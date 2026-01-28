import { type ClassValue, clsx } from 'clsx';

// Combine class names with clsx
export function cn(...inputs: ClassValue[]) {
    return clsx(inputs);
}

// Format number as currency
export function formatCurrency(
    value: number,
    currency: 'USD' | 'EUR' | 'GBP' | 'INR' = 'USD',
    compact: boolean = false
): string {
    const options: Intl.NumberFormatOptions = {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    };

    if (compact) {
        options.notation = 'compact';
        options.minimumFractionDigits = 0;
        options.maximumFractionDigits = 1;
    }

    return new Intl.NumberFormat('en-US', options).format(value);
}

// Format number as percentage
export function formatPercentage(value: number, decimals: number = 2): string {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(decimals)}%`;
}

// Format large numbers compactly
export function formatNumber(value: number, compact: boolean = false): string {
    if (compact) {
        return new Intl.NumberFormat('en-US', {
            notation: 'compact',
            maximumFractionDigits: 1,
        }).format(value);
    }
    return new Intl.NumberFormat('en-US').format(value);
}

// Format value based on DataFormat type
export function formatValue(
    value: number | string,
    format: string
): string {
    const numValue = typeof value === 'string' ? parseFloat(value) : value;

    if (isNaN(numValue)) return String(value);

    switch (format) {
        case 'CURRENCY_USD':
            return formatCurrency(numValue, 'USD');
        case 'CURRENCY_EUR':
            return formatCurrency(numValue, 'EUR');
        case 'CURRENCY_GBP':
            return formatCurrency(numValue, 'GBP');
        case 'CURRENCY_INR':
            return formatCurrency(numValue, 'INR');
        case 'PERCENTAGE':
            return formatPercentage(numValue);
        case 'NUMBER':
            return formatNumber(numValue);
        case 'NUMBER_COMPACT':
            return formatNumber(numValue, true);
        default:
            return String(value);
    }
}

// Get value from nested object path
export function getNestedValue(obj: unknown, path: string): unknown {
    if (!path) return obj;

    const keys = path.split('.');
    let current: unknown = obj;

    for (const key of keys) {
        if (current === null || current === undefined) return undefined;

        // Handle array index notation like "data[0]"
        const arrayMatch = key.match(/^(\w+)\[(\d+)\]$/);
        if (arrayMatch) {
            const [, arrayKey, index] = arrayMatch;
            current = (current as Record<string, unknown>)[arrayKey];
            if (Array.isArray(current)) {
                current = current[parseInt(index, 10)];
            } else {
                return undefined;
            }
        } else {
            current = (current as Record<string, unknown>)[key];
        }
    }

    return current;
}

// Set value in nested object path
export function setNestedValue(
    obj: Record<string, unknown>,
    path: string,
    value: unknown
): void {
    const keys = path.split('.');
    let current = obj;

    for (let i = 0; i < keys.length - 1; i++) {
        const key = keys[i];
        if (!(key in current)) {
            current[key] = {};
        }
        current = current[key] as Record<string, unknown>;
    }

    current[keys[keys.length - 1]] = value;
}

// Debounce function
export function debounce<T extends (...args: unknown[]) => void>(
    func: T,
    wait: number
): (...args: Parameters<T>) => void {
    let timeout: NodeJS.Timeout | null = null;

    return function executedFunction(...args: Parameters<T>) {
        if (timeout) {
            clearTimeout(timeout);
        }
        timeout = setTimeout(() => {
            func(...args);
        }, wait);
    };
}

// Throttle function
export function throttle<T extends (...args: unknown[]) => void>(
    func: T,
    limit: number
): (...args: Parameters<T>) => void {
    let inThrottle: boolean = false;

    return function executedFunction(...args: Parameters<T>) {
        if (!inThrottle) {
            func(...args);
            inThrottle = true;
            setTimeout(() => {
                inThrottle = false;
            }, limit);
        }
    };
}

// Generate unique ID
export function generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Color utilities for charts
export const chartColors = {
    green: '#00ff88',
    red: '#ff4757',
    blue: '#3b82f6',
    purple: '#8b5cf6',
    orange: '#f59e0b',
    cyan: '#06b6d4',
    pink: '#ec4899',
    gray: '#6b7280',
};

export function getChangeColor(change: number): string {
    return change >= 0 ? chartColors.green : chartColors.red;
}

// Date formatting
export function formatDate(date: Date | string, format: 'short' | 'long' | 'time' = 'short'): string {
    const d = typeof date === 'string' ? new Date(date) : date;

    switch (format) {
        case 'long':
            return d.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            });
        case 'time':
            return d.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
            });
        default:
            return d.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            });
    }
}

// Time ago formatting
export function timeAgo(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diff = now.getTime() - d.getTime();

    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
}

// Local storage helpers
export function getFromLocalStorage<T>(key: string, defaultValue: T): T {
    if (typeof window === 'undefined') return defaultValue;

    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch {
        return defaultValue;
    }
}

export function setToLocalStorage<T>(key: string, value: T): void {
    if (typeof window === 'undefined') return;

    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error('Error saving to localStorage:', error);
    }
}

// API error handling
export function getErrorMessage(error: unknown): string {
    if (error instanceof Error) return error.message;
    if (typeof error === 'string') return error;
    return 'An unknown error occurred';
}

// Sleep utility
export function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}
