import { NextResponse } from "next/server";
import { getExpirySecret, verifyExpiryToken } from "@/lib/qr-expiry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const page = (title: string, message: string): string => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <title>${title} | Barcoda</title>
    <style>
      :root { color-scheme: light dark; }
      body {
        display: grid;
        min-height: 100vh;
        margin: 0;
        place-items: center;
        background: #f7f6f3;
        color: #1c1b19;
        font-family: system-ui, sans-serif;
      }
      main {
        max-width: 32rem;
        padding: 2rem;
        text-align: center;
      }
      h1 { font-size: 1.5rem; margin: 0 0 0.75rem; }
      p { color: #5c5852; line-height: 1.5; margin: 0 0 1.5rem; }
      a { color: #4f46e5; font-weight: 600; }
      @media (prefers-color-scheme: dark) {
        body { background: #161514; color: #f5f4f1; }
        p { color: #b8b4ad; }
        a { color: #a5b4fc; }
      }
    </style>
  </head>
  <body>
    <main>
      <h1>${title}</h1>
      <p>${message}</p>
      <a href="/">Create a new QR code</a>
    </main>
  </body>
</html>`;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ token: string }> }
): Promise<NextResponse> {
  const { token } = await params;

  let secret: string;
  try {
    secret = getExpirySecret();
  } catch {
    return new NextResponse(
      page(
        "Temporary link unavailable",
        "This deployment is missing the expiry secret."
      ),
      { status: 500, headers: { "content-type": "text/html; charset=utf-8" } }
    );
  }

  const result = verifyExpiryToken(token, secret);

  if (!result.ok) {
    const expired = result.reason === "expired";
    return new NextResponse(
      page(
        expired ? "This QR code has expired" : "This QR code is not valid",
        expired
          ? "The link reached its expiry time. Ask the sender for a new QR code."
          : "The link is incomplete or has been changed."
      ),
      {
        status: expired ? 410 : 404,
        headers: {
          "cache-control": "no-store",
          "content-type": "text/html; charset=utf-8",
        },
      }
    );
  }

  return NextResponse.redirect(result.target, {
    status: 307,
    headers: { "cache-control": "no-store" },
  });
}
