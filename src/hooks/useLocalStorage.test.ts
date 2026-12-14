import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

describe('useLocalStorage', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('returns the initial value when nothing is stored', () => {
    const { result } = renderHook(() => useLocalStorage<string[]>('test:list', []));

    expect(result.current[0]).toEqual([]);
  });

  it('reads an already stored value', () => {
    localStorage.setItem('test:list', JSON.stringify(['сохранённое']));

    const { result } = renderHook(() => useLocalStorage<string[]>('test:list', []));

    expect(result.current[0]).toEqual(['сохранённое']);
  });

  it('writes changes back to storage', () => {
    const { result } = renderHook(() => useLocalStorage<string[]>('test:list', []));

    act(() => {
      result.current[1](['новое']);
    });

    expect(JSON.parse(localStorage.getItem('test:list') ?? 'null')).toEqual(['новое']);
  });

  it('falls back to the initial value when storage holds broken JSON', () => {
    localStorage.setItem('test:list', '{не json');

    const { result } = renderHook(() => useLocalStorage<string[]>('test:list', []));

    expect(result.current[0]).toEqual([]);
  });
});
