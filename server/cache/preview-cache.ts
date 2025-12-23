/**
 * Simple in-memory cache for architect responses
 * In production, use Redis or similar
 */

interface CachedResponse {
  sessionId: string;
  architectResponse: any;
  timestamp: number;
}

class PreviewCache {
  private cache: Map<string, CachedResponse> = new Map();
  private readonly TTL = 3600000; // 1 hour

  set(sessionId: string, architectResponse: any): void {
    this.cache.set(sessionId, {
      sessionId,
      architectResponse,
      timestamp: Date.now(),
    });
  }

  get(sessionId: string): any | null {
    const cached = this.cache.get(sessionId);
    if (!cached) return null;

    // Check TTL
    if (Date.now() - cached.timestamp > this.TTL) {
      this.cache.delete(sessionId);
      return null;
    }

    return cached.architectResponse;
  }

  clear(sessionId?: string): void {
    if (sessionId) {
      this.cache.delete(sessionId);
    } else {
      this.cache.clear();
    }
  }
}

export const previewCache = new PreviewCache();

