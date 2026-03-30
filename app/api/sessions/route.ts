import { NextResponse } from "next/server";
import { createSession } from "@/server/store";
import type { CreateSessionInput } from "@/types/game";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<CreateSessionInput>;
    const grade = Number(body.grade);
    const topic = body.topic ?? "mixed";

    if (![1, 2, 3, 4, 5].includes(grade)) {
      return NextResponse.json({ error: "Please choose a valid grade." }, { status: 400 });
    }

    const session = await createSession({
      grade: grade as CreateSessionInput["grade"],
      topic
    });

    return NextResponse.json(session, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to create session." },
      { status: 400 }
    );
  }
}
