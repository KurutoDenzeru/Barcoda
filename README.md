![Barcoda](/public/OpenGraph.webp)

# 📊 Barcoda - Barcode + QR Generator & Code Scanner

📊 Modern barcode + QR code generator with built-in code scanner, powered by JsBarcode, html5-qrcode, and qr-code-styling. Built with Next.js, Tailwind, and shadcn/ui: customizable.

## ☁️ Deploy your own

[![Deploy with Vercel](_deploy_vercel.svg)](https://vercel.com/new/clone?repository-url=https://github.com/KurutoDenzeru/Barcoda)  [![Deploy with Netlify](_deploy_netlify.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/KurutoDenzeru/Barcoda)

## ✨ Features

- **Real-time Preview**: Instant visual feedback while editing.
- **Multi-format Support**: CODE128, EAN13, UPC, CODE39, and more.
- **Flexible Customization**: Size, margin, colors, text, font, and alignment.
- **Export Options**: PNG, JPEG, WebP, SVG (including raw SVG export).
- **QR Styling**: Dots, corners, rounded shapes, logos, and error correction.
- **Content Presets**: URL, text, Wi-Fi, contact card, email, SMS, and phone.
- **Expiring QR Links**: Set a temporary redirect from 1 hour to 1 year.
- **Saved Settings**: QR and barcode settings survive tab changes and reloads.
- **Print Sizes**: Export presets up to 2048 px with a contrast warning.
- **Scan & Upload**: Camera capture and image upload are supported via `html5-qrcode`.
- **Responsive & Accessible UI**: Built with Tailwind CSS and shadcn/ui; supports dark/light mode.
- **Free & Open Source**: MIT licensed; contributions welcome.

## 🧱 Tech Stack

- [Next.js](https://nextjs.org/): React framework for building performant web applications.
- [Tailwind CSS](https://tailwindcss.com/): Utility-first CSS framework for rapid UI development.
- [Shadcn UI](https://ui.shadcn.com/): Re-usable components built with Base UI and Tailwind CSS.
- [JsBarcode](https://github.com/lindell/JsBarcode): JavaScript barcode generator.
- [html5-qrcode](https://github.com/mebjas/html5-qrcode): Lightweight camera + image scanner for QR codes and barcodes (used for Code Scanner).
- [qr-code-styling](https://github.com/kozakdenys/qr-code-styling): Highly customizable QR generator with styling, logos, and multiple export formats.
- [Vitest](https://vitest.dev/): Unit tests for payloads, expiry tokens, and QR round trips.
- [Oxlint](https://oxc.rs/): Fast linting for TypeScript, React, and Next.js.

## ⚡ Getting Started

Clone the repo, install deps, and boot the dev server:

```bash
git clone https://github.com/KurutoDenzeru/Barcoda.git
cd Barcoda
bun install
cp .env.example .env.local
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## 📦 Build for Production

```bash
bun run build
bun start
```

Set `QR_EXPIRY_SECRET` before you deploy. Expiring QR links fail closed when the secret is missing in production.

## 🧪 Checks

```bash
bun run lint
bun run test
bun run build
```

## 🗂️ Configuration

The editor is componentized under `components`. Key areas to customize are:

```text
app/                        # Next.js App Router pages & layouts
  page.tsx                  # Main page that mounts QRBarcodeGenerator
  layout.tsx                # Global layout, fonts, metadata (Open Graph, structured data)
  qr-barcode-generator/     # QR & Barcode features (generator, scanner, types)
    index.tsx               # App shell, hero, workspace mount
    barcode-generator.tsx   # JsBarcode-based barcode generator
    qr-generator.tsx        # QR generator using qr-code-styling (styling, logos, export)
    qr-content-fields.tsx   # Content forms for URL, Wi-Fi, vCard, email, SMS, phone
    code-scanner.tsx        # Scanner using html5-qrcode (camera & image scan)
    types.ts                # Types, defaults, and settings
  api/qr/link/route.ts      # Creates signed expiring links
  q/[token]/route.ts        # Redirects valid links and returns 410 when expired
components/                 # Shared app shell and workspace primitives
  app-header.tsx            # Sticky brand, mode switcher, and theme control
  mode-switcher.tsx         # Desktop and mobile workspace modes
  workspace.tsx             # Two-column workspace with sticky preview
  color-field.tsx           # Shared color picker and hex input
lib/                        # Utilities and testable helpers
  barcode.ts                # Barcode validation and checksums
  qr-content.ts             # QR payload builders and expiry options
  qr-expiry.ts              # Signed expiry tokens
  qr-contrast.ts            # QR contrast checks
  utils.ts                  # DOM helpers
```

Editor settings and the active workspace mode are stored in this browser's
`localStorage`. Use the Reset button to clear the editor state.

### Environment variables

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public origin for metadata and expiring links. |
| `QR_EXPIRY_SECRET` | HMAC secret for expiring links. Required in production. |

Without `NEXT_PUBLIC_SITE_URL`, the app falls back to `https://barcoda.vercel.app`.

### Expiring QR links

A static QR code cannot expire by itself. When you choose a link lifetime, Barcoda creates a signed redirect link on your deployment. The QR encodes that link. The redirect route checks the signature and expiry, then sends the visitor to the target. Expired links return HTTP 410.

- No database is required. The target and expiry live inside the signed token.
- Set a long random `QR_EXPIRY_SECRET` in production.
- The target URL appears in the token. Do not use this for secrets.
- Expiry applies only to URL content. Wi-Fi, vCard, email, SMS, phone, and text codes are permanent.

## 🤝🏻 Contributing

Contributions are always welcome, whether you’re fixing bugs, improving docs, or shipping new features that make the project better for everyone.

Check out [Contributing.md](Contributing.md) to learn how to get started and follow the recommended workflow.

<!-- Please adhere to this project's `Code of Conduct`. -->

## ⚖️ License

This project is released under the MIT License, giving you the freedom to use, modify, and distribute the code with minimal restrictions.

For the full legal text, see the [MIT](LICENSE) file.