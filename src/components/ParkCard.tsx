"use client";

import { useEffect, useState } from "react";
import type { ParkDetail, ParkListItem } from "@/lib/ispark";
import { getDensityInfo } from "@/lib/density";
import { directionsUrl } from "@/lib/directions";
import { ParkTypeIcon } from "@/components/ParkTypeIcon";

interface ParkCardProps {
  park: ParkListItem;
  isSelected: boolean;
  onSelect: () => void;
  distanceKm?: number | null;
}

export function ParkCard({ park, isSelected, onSelect, distanceKm = null }: ParkCardProps) {
  const density = getDensityInfo(park);
  const lat = Number(park.lat);
  const lng = Number(park.lng);

  // undefined: henüz istenmedi, null: istendi ama bulunamadı/hata, obje: yüklendi
  const [detail, setDetail] = useState<ParkDetail | null | undefined>(undefined);
  const detailLoading = isSelected && detail === undefined;

  useEffect(() => {
    if (!isSelected || detail !== undefined) return;

    let cancelled = false;
    fetch(`/api/parks/${park.parkID}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ParkDetail | null) => {
        if (!cancelled) setDetail(data);
      })
      .catch(() => {
        if (!cancelled) setDetail(null);
      });

    return () => {
      cancelled = true;
    };
  }, [isSelected, detail, park.parkID]);

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full rounded-xl border p-3 text-left transition-colors ${
        isSelected
          ? "border-accent bg-accent/5"
          : "border-line bg-paper hover:border-accent/40"
      }`}
    >
      <div className="flex gap-3">
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg"
          style={{ background: `${density.color}1f`, color: density.color }}
        >
          <ParkTypeIcon parkType={park.parkType} className="h-6 w-6" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="truncate text-sm font-semibold text-ink">{park.parkName}</p>
            {!park.isOpen && (
              <span className="shrink-0 rounded-full bg-neutral-200 px-2 py-0.5 text-[10px] font-medium text-neutral-600 dark:bg-neutral-700 dark:text-neutral-300">
                Kapalı
              </span>
            )}
          </div>
          <p className="text-xs text-ink-dim">
            {park.district} · {park.parkType.toLocaleLowerCase("tr-TR")}
            {distanceKm !== null && <> · {distanceKm.toFixed(1)} km</>}
          </p>

          <div className="mt-2 flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${density.ratio !== null ? density.ratio * 100 : 0}%`,
                  background: density.color,
                }}
              />
            </div>
            <span className="shrink-0 text-xs font-medium" style={{ color: density.color }}>
              {density.ratio !== null ? `%${Math.round(density.ratio * 100)}` : "veri yok"}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-ink-dim">
            {park.emptyCapacity} / {park.capacity} boş yer · {park.workHours}
          </p>
        </div>
      </div>

      {isSelected && (
        <div className="mt-3 border-t border-line pt-3 text-xs text-ink-dim">
          <p>
            {detailLoading && "Adres yükleniyor…"}
            {!detailLoading && detail?.address && detail.address}
            {!detailLoading && !detail?.address && "Adres bilgisi bulunamadı."}
          </p>
          <a
            href={directionsUrl(lat, lng)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-accent/90"
          >
            Yol Tarifi Al →
          </a>
        </div>
      )}
    </button>
  );
}
