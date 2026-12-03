import { createHash, timingSafeEqual } from "node:crypto";

import { NextResponse } from "next/server";

const ANSWER_DIGESTS: Record<1 | 2 | 3, string> = {
  1: "d9fb92e3bbe65be1f1aad4a82eef4567f7a1ebe2cd110c8049b9698be7a70c88",
  2: "24c5ed19e819adc14e62720d0fffb998e4bf687134af9068ffbaab6d31406576",
  3: "32a7aa80990d229b9b2192a62747303cedbac9c2eeed545680e742d6271f91bc",
};

const MAX_ANSWER_LENGTH = 256;

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 20;
const MAX_TRACKED_CLIENTS = 500;

type RateLimitResult =
  | { allowed: true; remaining: number }
  | { allowed: false; retryAfterSeconds: number };

const requestTimestamps = new Map<string, number[]>();

function extractClientKey(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstHop = forwardedFor.split(",")[0]?.trim();
    if (firstHop) return firstHop;
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "local-client";
}

function pruneStaleEntries(now: number): void {
  if (requestTimestamps.size <= MAX_TRACKED_CLIENTS) return;

  for (const [key, timestamps] of requestTimestamps) {
    const latest = timestamps[timestamps.length - 1];
    if (latest === undefined || now - latest >= WINDOW_MS) {
      requestTimestamps.delete(key);
    }
  }
}

function consumeRateLimit(clientKey: string): RateLimitResult {
  const now = Date.now();
  pruneStaleEntries(now);

  const windowStart = now - WINDOW_MS;
  const recent = (requestTimestamps.get(clientKey) ?? []).filter(
    (timestamp) => timestamp > windowStart,
  );

  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldestInWindow = recent[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldestInWindow + WINDOW_MS - now) / 1000),
    );

    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  requestTimestamps.set(clientKey, recent);

  return {
    allowed: true,
    remaining: MAX_REQUESTS_PER_WINDOW - recent.length,
  };
}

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
  const rateLimit = consumeRateLimit(extractClientKey(request));

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: "Too many verification attempts. Please wait before retrying.",
        retryAfterSeconds: rateLimit.retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
          "Cache-Control": "no-store",
        },
      },
    );
  }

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
    {
      headers: {
        "Cache-Control": "no-store",
        "X-RateLimit-Remaining": String(rateLimit.remaining),
      },
    },
  );
}
