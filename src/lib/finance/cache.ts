import { CacheEntry } from '@/types';

// In-memory cache for API responses
const cache = new Map<string, CacheEntry<unknown>>();

// Default cache TTL in milliseconds (30 seconds)
const DEFAULT_TTL = 30 * 1000;

// Generate cache key from request parameters
export function getCacheKey(
    provider: string,
    endpoint: string,
    params?: Record<string, string>
): string {
    const paramString = params
        ? Object.entries(params)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([k, v]) => `${k}=${v}`)
            .join('&')
        : '';
    return `${provider}:${endpoint}:${paramString}`;
}

// Get cached data if valid
export function getFromCache<T>(key: string): T | null {
    const entry = cache.get(key) as CacheEntry<T> | undefined;

    if (!entry) return null;

    // Check if expired
    if (Date.now() > entry.expiry) {
        cache.delete(key);
        return null;
    }

    return entry.data;
}

// Set cache entry
export function setCache<T>(
    key: string,
    data: T,
    provider: string,
    endpoint: string,
    ttlMs: number = DEFAULT_TTL
): void {
    cache.set(key, {
        data,
        expiry: Date.now() + ttlMs,
        provider,
        endpoint,
    });
}

// Clear cache for a specific provider
export function clearProviderCache(provider: string): void {
    for (const [key, entry] of cache.entries()) {
        if (entry.provider === provider) {
            cache.delete(key);
        }
    }
}

// Clear all cache
export function clearAllCache(): void {
    cache.clear();
}

// Get cache stats
export function getCacheStats(): {
    size: number;
    providers: Record<string, number>;
} {
    const providers: Record<string, number> = {};

    for (const entry of cache.values()) {
        providers[entry.provider] = (providers[entry.provider] || 0) + 1;
    }

    return {
        size: cache.size,
        providers,
    };
}

// Cleanup expired entries
export function cleanupCache(): void {
    const now = Date.now();
    for (const [key, entry] of cache.entries()) {
        if (now > entry.expiry) {
            cache.delete(key);
        }
    }
}

// Run cleanup every minute
if (typeof window !== 'undefined') {
    setInterval(cleanupCache, 60 * 1000);
}
