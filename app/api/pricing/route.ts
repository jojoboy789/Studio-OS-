import { NextResponse } from "next/server";
import { getPublicSubscriptionCatalog } from "@/src/lib/firebase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const catalog = await getPublicSubscriptionCatalog();
    return NextResponse.json(catalog, {
      headers: { "Cache-Control": "no-store, max-age=0, must-revalidate" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Onbekende Firestore-fout";
    const diagnosticId = `pricing-${Date.now().toString(36)}`;
    console.error("[Studio OS pricing API]", diagnosticId, error);
    return NextResponse.json(
      {
        error: "De abonnementen en prijzen zijn momenteel niet beschikbaar.",
        diagnosticId,
        details: process.env.NODE_ENV === "development" ? message : undefined,
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
