import { NextResponse } from "next/server";
import { joinSession } from "@/server/store";

export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ pin: string }> }) {
  try {
    const { pin } = await context.params;
    const body = (await request.json()) as { nickname?: string };
    const result = await joinSession(pin, body.nickname ?? "");
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to join session." },
      { status: 400 }
    );
  }
}
