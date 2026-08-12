"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import type { ParkListItem } from "@/lib/ispark";
import { getDensityInfo } from "@/lib/density";

const ISTANBUL_CENTER: [number, number] = [41.02, 28.97];

function densityIcon(color: string): L.DivIcon {
  return L.divIcon({
    className: "",
    html: `<div style="
      width: 16px;
      height: 16px;
      border-radius: 9999px;
      background: ${color};
      border: 2px solid rgba(255,255,255,0.9);
      box-shadow: 0 1px 3px rgba(0,0,0,0.45);
    "></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    popupAnchor: [0, -8],
  });
}

interface ParkMapProps {
  parks: ParkListItem[];
}

export function ParkMap({ parks }: ParkMapProps) {
  return (
    <MapContainer
      center={ISTANBUL_CENTER}
      zoom={11}
      className="h-full w-full"
      scrollWheelZoom
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> katkıcıları'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {parks.map((park) => {
        const lat = Number(park.lat);
        const lng = Number(park.lng);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

        const density = getDensityInfo(park);

        return (
          <Marker
            key={park.parkID}
            position={[lat, lng]}
            icon={densityIcon(density.color)}
          >
            <Popup>
              <div className="min-w-[180px] text-sm">
                <p className="font-semibold">{park.parkName}</p>
                <p className="text-neutral-500">{park.district}</p>
                <p className="mt-1" style={{ color: density.color }}>
                  {density.label}
                </p>
                {density.ratio !== null && (
                  <p className="text-neutral-600">
                    {park.emptyCapacity} / {park.capacity} boş yer
                  </p>
                )}
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
