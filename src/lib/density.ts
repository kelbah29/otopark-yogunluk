import type { ParkListItem } from "@/lib/ispark";

export type DensityTier = "musait" | "dolmakta" | "yogun" | "dolu" | "veri-yok";

export interface DensityInfo {
  tier: DensityTier;
  label: string;
  ratio: number | null;
  color: string;
}

export const DENSITY_COLORS: Record<DensityTier, string> = {
  musait: "#2f9e5c",
  dolmakta: "#e0b429",
  yogun: "#e0812c",
  dolu: "#d64545",
  "veri-yok": "#8b8f99",
};

export const DENSITY_LABELS: Record<DensityTier, string> = {
  musait: "Müsait (%0–49)",
  dolmakta: "Dolmakta (%50–74)",
  yogun: "Yoğun (%75–89)",
  dolu: "Dolu (%90–100)",
  "veri-yok": "Veri yok",
};

export function getDensityInfo(park: Pick<ParkListItem, "capacity" | "emptyCapacity" | "isOpen">): DensityInfo {
  if (!park.isOpen || !park.capacity || park.capacity <= 0) {
    return { tier: "veri-yok", label: DENSITY_LABELS["veri-yok"], ratio: null, color: DENSITY_COLORS["veri-yok"] };
  }

  const ratio = Math.min(1, Math.max(0, 1 - park.emptyCapacity / park.capacity));
  const percent = ratio * 100;

  let tier: DensityTier;
  if (percent >= 90) tier = "dolu";
  else if (percent >= 75) tier = "yogun";
  else if (percent >= 50) tier = "dolmakta";
  else tier = "musait";

  return { tier, label: DENSITY_LABELS[tier], ratio, color: DENSITY_COLORS[tier] };
}
