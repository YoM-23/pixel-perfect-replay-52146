import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { API_SETTINGS_KEY, normalizeApiUrl, useApiSettings } from '@/hooks/use-api-settings';

describe('API settings', () => {
  beforeEach(() => { localStorage.clear(); vi.restoreAllMocks(); });

  it('defaults to the live Spring Boot URL', () => {
    const { result } = renderHook(useApiSettings);
    expect(result.current.apiUrl).toBe('https://doctrine-carey-yrs-flying.trycloudflare.com');
  });

  it('enables external analysis by default', () => {
    const { result } = renderHook(useApiSettings);
    expect(result.current.apiEnabled).toBe(true);
  });

  it('persists a changed URL through remounts', () => {
    const first = renderHook(useApiSettings);
    act(() => first.result.current.setApiUrl(normalizeApiUrl('https://backend.example.com/')));
    expect(JSON.parse(localStorage.getItem(API_SETTINGS_KEY) ?? '{}').apiUrl).toBe('https://backend.example.com');
    first.unmount();
    const second = renderHook(useApiSettings);
    expect(second.result.current.apiUrl).toBe('https://backend.example.com');
  });

  it('preserves a disabled external API across remounts without overwriting it on hydration', () => {
    const first = renderHook(useApiSettings);
    act(() => first.result.current.setApiEnabled(false));
    first.unmount();
    const second = renderHook(useApiSettings);
    expect(second.result.current.apiEnabled).toBe(false);
    expect(JSON.parse(localStorage.getItem(API_SETTINGS_KEY) ?? '{}').apiEnabled).toBe(false);
  });

  it('recovers from malformed saved configuration', () => {
    localStorage.setItem(API_SETTINGS_KEY, '{broken');
    const { result } = renderHook(useApiSettings);
    expect(result.current.apiUrl).toBe('https://doctrine-carey-yrs-flying.trycloudflare.com');
    expect(result.current.apiEnabled).toBe(true);
  });

  it('continues in session when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Blocked'); });
    const { result } = renderHook(useApiSettings);
    act(() => result.current.setApiEnabled(false));
    expect(result.current.apiEnabled).toBe(false);
    expect(result.current.storageFailed).toBe(true);
  });
});