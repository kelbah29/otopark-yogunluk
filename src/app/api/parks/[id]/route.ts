import { NextResponse } from "next/server";
import { getParkDetail } from "@/lib/ispark";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  try {
    const detail = await getParkDetail(id);
    if (!detail) {
      return NextResponse.json({ error: "Otopark bulunamadı." }, { status: 404 });
    }
    return NextResponse.json(detail);
  } catch (error) {
    console.error(`Otopark detayı alınamadı (id=${id}):`, error);
    return NextResponse.json(
      { error: "Otopark detayı alınamadı." },
      { status: 502 },
    );
  }
}
