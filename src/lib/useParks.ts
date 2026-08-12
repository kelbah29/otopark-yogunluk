"use client";

import { useEffect, useRef, useState } from "react";
import type { ParkListItem } from "@/lib/ispark";

const POLL_INTERVAL_MS = 40_000;

interface UseParksResult {
  parks: ParkListItem[];
  isLoading: boolean;
  error: string | null;
  lastUpdated: Date | null;
}

export function useParks(): UseParksResult {
  const [parks, setParks] = useState<ParkListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const hasLoadedOnce = useRef(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch("/api/parks");
        if (!res.ok) throw new Error(`İstek başarısız (${res.status})`);
        const data: ParkListItem[] = await res.json();
        if (cancelled) return;
        setParks(data);
        setLastUpdated(new Date());
        setError(null);
      } catch {
        if (cancelled) return;
        setError("Otopark verisi alınamadı. Tekrar deneniyor…");
      } finally {
        if (!cancelled) {
          hasLoadedOnce.current = true;
          setIsLoading(false);
        }
      }
    }

    load();
    const interval = setInterval(load, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return { parks, isLoading, error, lastUpdated };
}
