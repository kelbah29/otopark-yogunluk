import { NextResponse } from "next/server";

export const runtime = "nodejs";

// TomTom Traffic Flow Tiles: anahtar sadece sunucu tarafında tutulur,
// tarayıcıya asla gönderilmez. https://developer.tomtom.com/traffic-api/documentation/traffic-flow/flow-tiles
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ z: string; x: string; y: string }> },
) {
  const apiKey = process.env.TOMTOM_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "TOMTOM_API_KEY tanımlı değil." }, { status: 500 });
  }

  const { z, x, y } = await params;
  const yWithoutExt = y.replace(/\.png$/, "");

  const url = `https://api.tomtom.com/traffic/map/4/tile/flow/relative/${z}/${x}/${yWithoutExt}.png?key=${apiKey}`;

  const res = await fetch(url, { next: { revalidate: 120 } });
  if (!res.ok) {
    return NextResponse.json({ error: "Trafik tile alınamadı." }, { status: 502 });
  }

  const buffer = await res.arrayBuffer();
  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=120",
    },
  });
}
