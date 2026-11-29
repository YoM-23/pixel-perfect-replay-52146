import { useEffect, useState } from 'react';

export const DEFAULT_API_URL = 'https://doctrine-carey-yrs-flying.trycloudflare.com';
export const API_SETTINGS_KEY = 'offertrust.api-settings';

export function normalizeApiUrl(value: string): string {
  const url = new URL(value.trim());
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error('Invalid API URL');
  }
  return url.toString().replace(/\/+$/, '');
}

export function useApiSettings() {
  const [apiUrl, setApiUrl] = useState(DEFAULT_API_URL);
  const [apiEnabled, setApiEnabled] = useState(true);
  const [ready, setReady] = useState(false);
  const [storageFailed, setStorageFailed] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(API_SETTINGS_KEY);
      if (raw) {
        const saved: unknown = JSON.parse(raw);
        if (saved && typeof saved === 'object' && 'apiUrl' in saved && typeof saved.apiUrl === 'string' && 'apiEnabled' in saved && typeof saved.apiEnabled === 'boolean') {
          setApiUrl(normalizeApiUrl(saved.apiUrl));
          setApiEnabled(saved.apiEnabled);
        }
      }
    } catch {
      // Invalid or unavailable storage must not prevent analysis with defaults.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(API_SETTINGS_KEY, JSON.stringify({ apiUrl, apiEnabled }));
      setStorageFailed(false);
    } catch {
      setStorageFailed(true);
    }
  }, [ready, apiUrl, apiEnabled]);

  return { apiUrl, setApiUrl, apiEnabled, setApiEnabled, ready, storageFailed };
}