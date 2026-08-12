import { DENSITY_COLORS, DENSITY_LABELS, type DensityTier } from "@/lib/density";

const ORDER: DensityTier[] = ["musait", "dolmakta", "yogun", "dolu", "veri-yok"];

export function DensityLegend() {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1.5 rounded-lg bg-panel/95 px-3 py-2 text-xs text-ink-dim shadow-sm ring-1 ring-line backdrop-blur">
      {ORDER.map((tier) => (
        <div key={tier} className="flex items-center gap-1.5">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ background: DENSITY_COLORS[tier] }}
          />
          {DENSITY_LABELS[tier]}
        </div>
      ))}
    </div>
  );
}
