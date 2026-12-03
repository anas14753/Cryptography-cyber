import { createHash, timingSafeEqual } from "node:crypto";

import { NextResponse } from "next/server";

const ANSWER_DIGESTS: Record<1 | 2 | 3, string> = {
  1: "d9fb92e3bbe65be1f1aad4a82eef4567f7a1ebe2cd110c8049b9698be7a70c88",
  2: "24c5ed19e819adc14e62720d0fffb998e4bf687134af9068ffbaab6d31406576",
  3: "32a7aa80990d229b9b2192a62747303cedbac9c2eeed545680e742d6271f91bc",
};

const MAX_ANSWER_LENGTH = 256;

function resolvePuzzleId(value: unknown): 1 | 2 | 3 | null {
  if (value === 1 || value === 2 || value === 3) return value;
  if (value === "1") return 1;
  if (value === "2") return 2;
  if (value === "3") return 3;
  return null;
}

function errorResponse(error: string) {
  return NextResponse.json({ error }, { status: 400 });
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return errorResponse("Invalid JSON body");
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return errorResponse("Request body must be a JSON object");
  }

  const record = body as Record<string, unknown>;
  const puzzleId = resolvePuzzleId(record.puzzleId);

  if (puzzleId === null) {
    return errorResponse("puzzleId must be one of 1, 2, or 3");
  }

  const answer = record.answer;

  if (typeof answer !== "string") {
    return errorResponse("answer must be a string");
  }

  const normalized = answer.trim().toLowerCase();

  if (normalized.length === 0) {
    return errorResponse("answer must not be empty");
  }

  if (answer.length > MAX_ANSWER_LENGTH) {
    return errorResponse(
      `answer must be ${MAX_ANSWER_LENGTH} characters or fewer`,
    );
  }

  const actualHex = createHash("sha256")
    .update(normalized, "utf8")
    .digest("hex");
  const expectedHex = ANSWER_DIGESTS[puzzleId];

  const actual = Buffer.from(actualHex, "hex");
  const expected = Buffer.from(expectedHex, "hex");

  const correct =
    actual.length === expected.length && timingSafeEqual(actual, expected);

  return NextResponse.json(
    { correct },
    { headers: { "Cache-Control": "no-store" } },
  );
}
