const ISPARK_BASE_URL = "https://api.ibb.gov.tr/ispark";

export interface ParkListItem {
  parkID: number;
  parkName: string;
  lat: string;
  lng: string;
  capacity: number;
  emptyCapacity: number;
  workHours: string;
  parkType: string;
  freeTime: number;
  district: string;
  isOpen: number;
}

export interface ParkDetail extends ParkListItem {
  locationName: string;
  updateDate: string;
  monthlyFee: number;
  tariff: string;
  address: string;
  areaPolygon: string;
}

async function fetchIspark<T>(path: string, revalidateSeconds: number): Promise<T> {
  const res = await fetch(`${ISPARK_BASE_URL}${path}`, {
    headers: { Accept: "application/json" },
    next: { revalidate: revalidateSeconds },
  });

  if (!res.ok) {
    throw new Error(`İSPARK API isteği başarısız: ${path} (${res.status})`);
  }

  return res.json() as Promise<T>;
}

export function getParkList(): Promise<ParkListItem[]> {
  return fetchIspark<ParkListItem[]>("/Park", 30);
}

export async function getParkDetail(id: string): Promise<ParkDetail | null> {
  const result = await fetchIspark<ParkDetail[]>(`/ParkDetay?id=${encodeURIComponent(id)}`, 30);
  return result[0] ?? null;
}
