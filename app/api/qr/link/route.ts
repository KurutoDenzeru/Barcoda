import { NextResponse } from "next/server";
import {
  MAX_EXPIRY_URL_LENGTH,
  QR_EXPIRY_OPTIONS,
  type QRExpiry,
} from "@/lib/qr-content";
import {
  createExpiryToken,
  getExpirySecret,
  isHttpUrl,
  resolveExpiry,
} from "@/lib/qr-expiry";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }

  const { url, expiry } = body as { url?: unknown; expiry?: unknown };

  if (
    typeof url !== "string" ||
    url.length === 0 ||
    url.length > MAX_EXPIRY_URL_LENGTH ||
    !isHttpUrl(url)
  ) {
    return NextResponse.json(
      { error: "Enter a valid http(s) URL up to 700 characters" },
      { status: 400 }
    );
  }

  if (
    typeof expiry !== "string" ||
    expiry === "never" ||
    !QR_EXPIRY_OPTIONS.some((option) => option.value === expiry)
  ) {
    return NextResponse.json(
      { error: "Choose a valid expiry" },
      { status: 400 }
    );
  }

  const expiresAt = resolveExpiry(expiry as QRExpiry);
  if (!expiresAt) {
    return NextResponse.json(
      { error: "Choose a valid expiry" },
      { status: 400 }
    );
  }

  let secret: string;
  try {
    secret = getExpirySecret();
  } catch {
    return NextResponse.json(
      { error: "Expiry links are not configured" },
      { status: 500 }
    );
  }

  const token = createExpiryToken(url, expiresAt, secret);
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
    new URL(request.url).origin;

  return NextResponse.json(
    { url: `${origin}/q/${token}`, expiresAt },
    { headers: { "cache-control": "no-store" } }
  );
}
