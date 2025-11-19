/**
 * Simplified CacheUtil for tutorial purposes
 * Mimics the functionality of ecom/core without external dependencies
 */
export class CacheUtil {
  /**
   * Build a cache key with app prefix
   */
  static buildKey(...segments: string[]): string {
    const appName = process.env.APP_NAME || 'stock-alerts-api';
    const cleanSegments = segments.map(s => this.cleanCacheKey(s));
    return `${appName}_${cleanSegments.join('_')}`;
  }

  /**
   * Clean cache key to be Redis-friendly
   */
  private static cleanCacheKey(key: string): string {
    return key.toLowerCase().replace(/[^a-zA-Z0-9_-]/g, '_');
  }

  /**
   * Get app-specific cache key (matches monorepo pattern)
   */
  static getAppCacheKey(subject: string): string {
    return this.buildKey(subject);
  }

  /**
   * Get shared cache key (matches monorepo pattern)
   */
  static getSharedCacheKey(subject: string): string {
    return `sharedCache_${this.cleanCacheKey(subject)}`;
  }

  // Tutorial-only: Simple in-memory cache for demonstration
  private static cache = new Map<string, { value: any; ttl: number }>();

  /**
   * Simple set method for tutorial (in production, use Redis)
   */
  static async set(key: string, value: any, ttlMs: number): Promise<void> {
    const expiresAt = Date.now() + ttlMs;
    this.cache.set(key, { value, ttl: expiresAt });
  }

  /**
   * Simple get method for tutorial (in production, use Redis)
   */
  static async get<T>(key: string): Promise<T | undefined> {
    const cached = this.cache.get(key);
    
    if (!cached) {
      return undefined;
    }

    if (Date.now() > cached.ttl) {
      this.cache.delete(key);
      return undefined;
    }

    return cached.value as T;
  }

  /**
   * Simple delete method for tutorial
   */
  static async delete(key: string): Promise<void> {
    this.cache.delete(key);
  }
}