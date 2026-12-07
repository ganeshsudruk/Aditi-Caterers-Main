import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const PublicSettingsContext = createContext(null);

export function resolveMediaUrl(url) {
  const trimmed = String(url || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/uploads/')) {
    const apiBase = (api.defaults?.baseURL || '').replace(/\/api(\/v1)?\/?$/, '');
    return `${apiBase}${trimmed}`;
  }
  return trimmed;
}

export function pickLocalized(bilingualObj, lang = 'en', fallback = '') {
  if (!bilingualObj) return fallback;
  if (typeof bilingualObj === 'string') return bilingualObj || fallback;
  return (lang === 'mr' ? bilingualObj.mr || bilingualObj.en : bilingualObj.en || bilingualObj.mr) || fallback;
}

export function PublicSettingsProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await api.get('/website-settings/public');
      if (res?.data?.data) {
        setSettings(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch public website settings:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
    const handleUpdate = () => refreshSettings();
    window.addEventListener('website-settings-updated', handleUpdate);
    return () => window.removeEventListener('website-settings-updated', handleUpdate);
  }, [refreshSettings]);

  // Sync favicon when branding.faviconUrl is configured
  useEffect(() => {
    const rawFavicon = settings?.branding?.faviconUrl;
    if (!rawFavicon) return;
    const resolved = resolveMediaUrl(rawFavicon);
    let link = document.querySelector("link[rel~='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = resolved;
  }, [settings?.branding?.faviconUrl]);

  return (
    <PublicSettingsContext.Provider
      value={{
        settings,
        loading,
        refreshSettings,
        resolveMediaUrl,
        pickLocalized,
      }}
    >
      {children}
    </PublicSettingsContext.Provider>
  );
}

export function usePublicSettings() {
  return useContext(PublicSettingsContext) || {
    settings: null,
    loading: false,
    refreshSettings: async () => {},
    resolveMediaUrl,
    pickLocalized,
  };
}
