"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import type { ParkListItem } from "@/lib/ispark";
import { getDensityInfo } from "@/lib/density";

const ISTANBUL_CENTER: [number, number] = [41.02, 28.97];

function densityIcon(color: string, isSelected: boolean): L.DivIcon {
  const size = isSelected ? 22 : 16;
  return L.divIcon({
    className: "",
    html: `<div style="
      width: ${size}px;
      height: ${size}px;
      border-radius: 9999px;
      background: ${color};
      border: ${isSelected ? 3 : 2}px solid rgba(255,255,255,0.95);
      box-shadow: 0 1px 4px rgba(0,0,0,0.5);
    "></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

interface FlyToSelectedProps {
  position: [number, number] | null;
}

function FlyToSelected({ position }: FlyToSelectedProps) {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.flyTo(position, Math.max(map.getZoom(), 15), { duration: 0.6 });
    }
  }, [position, map]);
  return null;
}

function FlyToUserOnce({ position }: { position: [number, number] | null }) {
  const map = useMap();
  const hasFlown = useRef(false);
  useEffect(() => {
    if (position && !hasFlown.current) {
      hasFlown.current = true;
      map.flyTo(position, 14, { duration: 0.8 });
    }
  }, [position, map]);
  return null;
}

const userLocationIcon = L.divIcon({
  className: "",
  html: `<div style="
    width: 16px;
    height: 16px;
    border-radius: 9999px;
    background: #2f6fe0;
    border: 3px solid rgba(255,255,255,0.95);
    box-shadow: 0 0 0 4px rgba(47,111,224,0.25);
  "></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

interface ParkMapProps {
  parks: ParkListItem[];
  selectedParkId?: number | null;
  onSelectPark?: (id: number) => void;
  userLocation?: { lat: number; lng: number } | null;
  showTraffic?: boolean;
}

export function ParkMap({
  parks,
  selectedParkId = null,
  onSelectPark,
  userLocation = null,
  showTraffic = false,
}: ParkMapProps) {
  const markerRefs = useRef(new Map<number, L.Marker>());

  const selectedPark = selectedParkId
    ? parks.find((p) => p.parkID === selectedParkId)
    : null;
  const selectedPosition: [number, number] | null = selectedPark
    ? [Number(selectedPark.lat), Number(selectedPark.lng)]
    : null;

  useEffect(() => {
    if (!selectedParkId) return;
    const marker = markerRefs.current.get(selectedParkId);
    marker?.openPopup();
  }, [selectedParkId]);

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
      {showTraffic && (
        <TileLayer
          url="/api/traffic/tile/{z}/{x}/{y}.png"
          opacity={0.75}
          zIndex={210}
          attribution='Trafik verisi &copy; <a href="https://www.tomtom.com">TomTom</a>'
        />
      )}
      <FlyToSelected position={selectedPosition} />
      <FlyToUserOnce position={userLocation ? [userLocation.lat, userLocation.lng] : null} />
      {userLocation && (
        <Marker position={[userLocation.lat, userLocation.lng]} icon={userLocationIcon}>
          <Popup>Konumunuz</Popup>
        </Marker>
      )}
      {parks.map((park) => {
        const lat = Number(park.lat);
        const lng = Number(park.lng);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

        const density = getDensityInfo(park);
        const isSelected = park.parkID === selectedParkId;

        return (
          <Marker
            key={park.parkID}
            position={[lat, lng]}
            icon={densityIcon(density.color, isSelected)}
            zIndexOffset={isSelected ? 1000 : 0}
            ref={(marker) => {
              if (marker) markerRefs.current.set(park.parkID, marker);
              else markerRefs.current.delete(park.parkID);
            }}
            eventHandlers={{
              click: () => onSelectPark?.(park.parkID),
            }}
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
