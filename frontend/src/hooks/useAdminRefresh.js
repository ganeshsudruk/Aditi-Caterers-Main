import { useEffect } from 'react';

export function useAdminRefresh(callback) {
  useEffect(() => {
    const handler = () => {
      if (typeof callback === 'function') callback();
    };
    window.addEventListener('admin-refresh', handler);
    return () => window.removeEventListener('admin-refresh', handler);
  }, [callback]);
}
