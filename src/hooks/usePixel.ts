import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface PixelConfig {
  id: string;
  pixelId: string;
  name: string;
  settings: {
    trackPageViews: boolean;
    trackClicks: boolean;
    allowedDomains: string[];
    sessionTimeout: number;
  };
  isActive: boolean;
  installedAt: string | null;
  lastSeenAt: string | null;
  installSnippet: string;
}

interface PixelStatus {
  pixelId: string;
  isInstalled: boolean;
  installedAt: string | null;
  lastSeenAt: string | null;
  isActive: boolean;
}

const API_URL = 'http://localhost:3000';

export function usePixel() {
  const { session } = useAuth();
  const [pixel, setPixel] = useState<PixelConfig | null>(null);
  const [status, setStatus] = useState<PixelStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPixel = useCallback(async () => {
    if (!session?.access_token) return;

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/pixels`, {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to fetch pixel');

      const data = await response.json();
      setPixel(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [session]);

  const fetchStatus = useCallback(async () => {
    if (!session?.access_token) return;

    try {
      const response = await fetch(`${API_URL}/pixels/status`, {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to fetch status');

      const data = await response.json();
      setStatus(data);
    } catch (err) {
      console.error('Status fetch error:', err);
    }
  }, [session]);

  const updatePixel = useCallback(
    async (updates: Partial<PixelConfig>) => {
      if (!session?.access_token) return;

      try {
        const response = await fetch(`${API_URL}/pixels`, {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(updates),
        });

        if (!response.ok) throw new Error('Failed to update pixel');

        const data = await response.json();
        setPixel((prev) => (prev ? { ...prev, ...data } : data));
        return data;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        throw err;
      }
    },
    [session]
  );

  useEffect(() => {
    fetchPixel();
    fetchStatus();
  }, [fetchPixel, fetchStatus]);

  return {
    pixel,
    status,
    loading,
    error,
    refetch: fetchPixel,
    updatePixel,
  };
}
