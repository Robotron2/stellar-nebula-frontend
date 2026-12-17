import { describe, expect, it, vi, afterEach } from 'vitest'
import { SimpleCache } from '@/utils/cache'

afterEach(() => {
  vi.useRealTimers()
})

describe('SimpleCache', () => {
  it('stores and retrieves values', () => {
    const cache = new SimpleCache<string>()
    cache.set('a', 'alpha')
    expect(cache.get('a')).toBe('alpha')
  })

  it('returns null for missing keys and counts a miss', () => {
    const cache = new SimpleCache<string>()
    expect(cache.get('missing')).toBeNull()
    expect(cache.stats()).toEqual({ hits: 0, misses: 1, keys: 0 })
  })

  it('expires entries after TTL', () => {
    vi.useFakeTimers()
    const cache = new SimpleCache<string>({ ttlMs: 1000 })
    cache.set('k', 'v')
    vi.advanceTimersByTime(1001)
    expect(cache.get('k')).toBeNull()
    expect(cache.stats().misses).toBe(1)
  })

  it('honors per-entry TTL over default', () => {
    vi.useFakeTimers()
    const cache = new SimpleCache<string>({ ttlMs: 10_000 })
    cache.set('short', 'v', 500)
    vi.advanceTimersByTime(600)
    expect(cache.get('short')).toBeNull()
  })

  it('evicts the oldest entry when maxEntries is reached', () => {
    const cache = new SimpleCache<string>({ maxEntries: 2 })
    cache.set('a', '1')
    cache.set('b', '2')
    cache.set('c', '3')
    expect(cache.get('a')).toBeNull()
    expect(cache.get('b')).toBe('2')
    expect(cache.get('c')).toBe('3')
  })

  it('delete removes a single key', () => {
    const cache = new SimpleCache<string>()
    cache.set('a', '1')
    cache.set('b', '2')
    cache.delete('a')
    expect(cache.get('a')).toBeNull()
    expect(cache.get('b')).toBe('2')
  })

  it('keys returns insertion order', () => {
    const cache = new SimpleCache<string>()
    cache.set('a', '1')
    cache.set('b', '2')
    expect(cache.keys()).toEqual(['a', 'b'])
  })

  it('clear resets entries and stats', () => {
    const cache = new SimpleCache<string>()
    cache.set('a', '1')
    cache.get('a')
    cache.get('missing')
    cache.clear()
    expect(cache.keys()).toEqual([])
    expect(cache.stats()).toEqual({ hits: 0, misses: 0, keys: 0 })
  })

  it('pruneExpired drops stale entries', () => {
    vi.useFakeTimers()
    const cache = new SimpleCache<string>({ ttlMs: 100 })
    cache.set('stale', 'v')
    cache.set('fresh', 'v', 60_000)
    vi.advanceTimersByTime(200)
    cache.pruneExpired()
    expect(cache.keys()).toEqual(['fresh'])
    expect(cache.stats().keys).toBe(1)
  })

  it('tracks hits in stats', () => {
    const cache = new SimpleCache<number>()
    cache.set('n', 42)
    cache.get('n')
    cache.get('n')
    expect(cache.stats().hits).toBe(2)
    expect(cache.stats().misses).toBe(0)
  })
})
