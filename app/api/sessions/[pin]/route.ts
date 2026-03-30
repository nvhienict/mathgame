import { NextResponse } from "next/server";
import { getSessionSnapshot } from "@/server/store";

export const runtime = "nodejs";

export async function GET(_: Request, context: { params: Promise<{ pin: string }> }) {
  try {
    const { pin } = await context.params;
    const session = await getSessionSnapshot(pin);
    return NextResponse.json(session);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to load session." },
      { status: 404 }
    );
  }
}
