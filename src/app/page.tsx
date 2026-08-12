"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { useParks } from "@/lib/useParks";
import { getDensityInfo } from "@/lib/density";
import { DensityLegend } from "@/components/DensityLegend";
import { ParkCard } from "@/components/ParkCard";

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
  const [selectedParkId, setSelectedParkId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [district, setDistrict] = useState("Tümü");
  const [hideNoData, setHideNoData] = useState(false);

  const districts = useMemo(() => {
    const set = new Set(parks.map((p) => p.district).filter(Boolean));
    return ["Tümü", ...Array.from(set).sort((a, b) => a.localeCompare(b, "tr-TR"))];
  }, [parks]);

  const filteredParks = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("tr-TR");
    return parks.filter((park) => {
      if (district !== "Tümü" && park.district !== district) return false;
      if (query && !park.parkName.toLocaleLowerCase("tr-TR").includes(query)) return false;
      if (hideNoData && getDensityInfo(park).tier === "veri-yok") return false;
      return true;
    });
  }, [parks, search, district, hideNoData]);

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
          {isLoading ? "Yükleniyor…" : `${filteredParks.length} / ${parks.length} otopark`}
        </span>
      </header>

      {error && (
        <div className="bg-red-50 px-4 py-2 text-sm text-red-700">{error}</div>
      )}

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <aside className="flex min-h-0 w-full flex-col border-b border-line bg-paper md:h-auto md:w-96 md:border-b-0 md:border-r">
          <div className="flex flex-col gap-2 border-b border-line p-3">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Otopark ara…"
              className="rounded-lg border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-accent"
            />
            <div className="flex items-center gap-2">
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="flex-1 rounded-lg border border-line bg-paper px-2 py-1.5 text-sm outline-none focus:border-accent"
              >
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <label className="flex items-center gap-1.5 text-xs text-ink-dim">
                <input
                  type="checkbox"
                  checked={hideNoData}
                  onChange={(e) => setHideNoData(e.target.checked)}
                />
                Veri yoku gizle
              </label>
            </div>
          </div>

          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
            {filteredParks.length === 0 && !isLoading && (
              <p className="p-4 text-center text-sm text-ink-dim">
                Kriterlere uyan otopark bulunamadı.
              </p>
            )}
            {filteredParks.map((park) => (
              <ParkCard
                key={park.parkID}
                park={park}
                isSelected={park.parkID === selectedParkId}
                onSelect={() =>
                  setSelectedParkId((current) => (current === park.parkID ? null : park.parkID))
                }
              />
            ))}
          </div>
        </aside>

        <main className="relative min-h-[320px] flex-1">
          <ParkMap
            parks={filteredParks}
            selectedParkId={selectedParkId}
            onSelectPark={setSelectedParkId}
          />
          <div className="pointer-events-none absolute bottom-4 left-4 z-[1000]">
            <div className="pointer-events-auto">
              <DensityLegend />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
