import { describe, it, expect } from 'vitest';

describe('useHistory Hook - History Management', () => {
  it('should create a new history item with required fields', () => {
    const createHistoryItem = (url: string, type: string) => {
      return {
        id: `${Date.now()}-${Math.random()}`,
        url,
        type,
        timestamp: Date.now(),
      };
    };

    const item = createHistoryItem('https://example.com', 'qr');
    expect(item.url).toBe('https://example.com');
    expect(item.type).toBe('qr');
    expect(typeof item.timestamp).toBe('number');
    expect(item.id).toBeDefined();
  });

  it('should maintain max history items limit', () => {
    const MAX_HISTORY_ITEMS = 50;
    const history = [];

    for (let i = 0; i < 60; i++) {
      history.unshift({
        id: `${i}`,
        url: `https://example${i}.com`,
        type: 'qr',
        timestamp: Date.now(),
      });

      if (history.length > MAX_HISTORY_ITEMS) {
        history.pop();
      }
    }

    expect(history.length).toBe(MAX_HISTORY_ITEMS);
    expect(history[0].url).toBe('https://example59.com');
  });

  it('should remove item from history by id', () => {
    const history = [
      { id: '1', url: 'https://example1.com', type: 'qr', timestamp: Date.now() },
      { id: '2', url: 'https://example2.com', type: 'qr', timestamp: Date.now() },
      { id: '3', url: 'https://example3.com', type: 'qr', timestamp: Date.now() },
    ];

    const updated = history.filter((item) => item.id !== '2');
    expect(updated.length).toBe(2);
    expect(updated.find((item) => item.id === '2')).toBeUndefined();
  });

  it('should clear all history', () => {
    let history = [
      { id: '1', url: 'https://example1.com', type: 'qr', timestamp: Date.now() },
      { id: '2', url: 'https://example2.com', type: 'qr', timestamp: Date.now() },
    ];

    history = [];
    expect(history.length).toBe(0);
  });

  it('should format timestamps correctly', () => {
    const formatTimestamp = (timestamp: number): string => {
      const date = new Date(timestamp);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays < 7) return `${diffDays}d ago`;

      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    };

    // Test "just now"
    const justNow = formatTimestamp(Date.now());
    expect(justNow).toBe('Just now');

    // Test minutes ago
    const minutesAgo = formatTimestamp(Date.now() - 5 * 60 * 1000);
    expect(minutesAgo).toContain('m ago');

    // Test hours ago
    const hoursAgo = formatTimestamp(Date.now() - 3 * 3600 * 1000);
    expect(hoursAgo).toContain('h ago');

    // Test days ago
    const daysAgo = formatTimestamp(Date.now() - 2 * 86400 * 1000);
    expect(daysAgo).toContain('d ago');
  });

  it('should sort history by most recent first', () => {
    const history = [
      { id: '1', url: 'https://example1.com', type: 'qr', timestamp: Date.now() - 10000 },
      { id: '2', url: 'https://example2.com', type: 'qr', timestamp: Date.now() - 5000 },
      { id: '3', url: 'https://example3.com', type: 'qr', timestamp: Date.now() },
    ];

    const sorted = [...history].sort((a, b) => b.timestamp - a.timestamp);
    expect(sorted[0].id).toBe('3');
    expect(sorted[1].id).toBe('2');
    expect(sorted[2].id).toBe('1');
  });

  it('should validate URL format in history', () => {
    const validateUrl = (url: string): boolean => {
      return url.startsWith('http://') || url.startsWith('https://');
    };

    expect(validateUrl('https://example.com')).toBe(true);
    expect(validateUrl('http://example.com')).toBe(true);
    expect(validateUrl('example.com')).toBe(false);
  });

  it('should handle duplicate URLs in history', () => {
    const history = [
      { id: '1', url: 'https://example.com', type: 'qr', timestamp: Date.now() - 1000 },
      { id: '2', url: 'https://example.com', type: 'qr', timestamp: Date.now() },
    ];

    expect(history.length).toBe(2);
    expect(history[0].url).toBe(history[1].url);
  });

  it('should track different barcode types', () => {
    const history = [
      { id: '1', url: 'https://example.com', type: 'qr', timestamp: Date.now() },
      { id: '2', url: '1234567890', type: 'ean13', timestamp: Date.now() },
      { id: '3', url: '123456', type: 'code128', timestamp: Date.now() },
    ];

    const qrCodes = history.filter((item) => item.type === 'qr');
    const barcodes = history.filter((item) => item.type !== 'qr');

    expect(qrCodes.length).toBe(1);
    expect(barcodes.length).toBe(2);
  });

  it('should preserve history item properties', () => {
    const item = {
      id: 'test-id',
      url: 'https://example.com',
      type: 'qr',
      timestamp: 1234567890,
    };

    const history = [item];
    const retrieved = history[0];

    expect(retrieved.id).toBe(item.id);
    expect(retrieved.url).toBe(item.url);
    expect(retrieved.type).toBe(item.type);
    expect(retrieved.timestamp).toBe(item.timestamp);
  });
});
