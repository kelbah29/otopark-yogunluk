import { NextResponse } from "next/server";
import { getParkList } from "@/lib/ispark";

export const runtime = "nodejs";

export async function GET() {
  try {
    const parks = await getParkList();
    return NextResponse.json(parks);
  } catch (error) {
    console.error("Otopark listesi alınamadı:", error);
    return NextResponse.json(
      { error: "Otopark listesi alınamadı." },
      { status: 502 },
    );
  }
}
