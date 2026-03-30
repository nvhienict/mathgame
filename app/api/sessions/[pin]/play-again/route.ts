import { NextResponse } from "next/server";
import { playAgain } from "@/server/store";

export const runtime = "nodejs";

export async function POST(_: Request, context: { params: Promise<{ pin: string }> }) {
  try {
    const { pin } = await context.params;
    const session = await playAgain(pin);
    return NextResponse.json(session);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to reset game." },
      { status: 400 }
    );
  }
}
