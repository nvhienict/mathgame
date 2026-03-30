import { NextResponse } from "next/server";
import { submitAnswer } from "@/server/store";

export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ pin: string }> }) {
  try {
    const { pin } = await context.params;
    const body = (await request.json()) as { playerId?: string; answerIndex?: number };
    const session = await submitAnswer(pin, body.playerId ?? "", Number(body.answerIndex));
    return NextResponse.json(session);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to submit answer." },
      { status: 400 }
    );
  }
}
