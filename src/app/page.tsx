"use client";

import dynamic from "next/dynamic";
import { useParks } from "@/lib/useParks";
import { DensityLegend } from "@/components/DensityLegend";

// Leaflet import anında `window`'a dokunduğu için sunucu tarafında render edilemez.
const ParkMap = dynamic(() => import("@/components/ParkMap").then((m) => m.ParkMap), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center text-ink-dim">
      Harita yükleniyor…
    </div>
  ),
});

export default function Home() {
  const { parks, isLoading, error, lastUpdated } = useParks();

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex items-center justify-between gap-4 border-b border-line bg-paper px-4 py-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">
            İstanbul Otopark Yoğunluk Haritası
          </h1>
          <p className="text-xs text-ink-dim">
            İBB İSPARK açık verisiyle canlı doluluk oranları
            {lastUpdated && (
              <> · son güncelleme {lastUpdated.toLocaleTimeString("tr-TR")}</>
            )}
          </p>
        </div>
        <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
          {isLoading ? "Yükleniyor…" : `${parks.length} otopark`}
        </span>
      </header>

      {error && (
        <div className="bg-red-50 px-4 py-2 text-sm text-red-700">{error}</div>
      )}

      <main className="relative flex-1">
        <ParkMap parks={parks} />
        <div className="pointer-events-none absolute bottom-4 left-4 z-[1000]">
          <div className="pointer-events-auto">
            <DensityLegend />
          </div>
        </div>
      </main>
    </div>
  );
}
