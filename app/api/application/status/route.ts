import { NextResponse } from "next/server";
import { isApplicationFormOpen } from "@/src/lib/firebase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(
      { isOpen: await isApplicationFormOpen() },
      { headers: { "Cache-Control": "no-store, max-age=0" } },
    );
  } catch (error) {
    console.error("Studio OS application status:", error);
    return NextResponse.json({ error: "Aanvraagstatus tijdelijk niet beschikbaar." }, { status: 503 });
  }
}
