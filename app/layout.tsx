import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
// oxlint-disable-next-line import/no-unassigned-import -- global styles
import "./globals.css";

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://barcoda.vercel.app"
).replace(/\/$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Barcoda - QR Code & Barcode Generator & Scanner",
    template: "%s | Barcoda",
  },
  description:
    "Create custom QR codes and barcodes in your browser. Scan codes from an image or camera, set expiring links, and export PNG, JPEG, WebP, or SVG.",
  keywords: [
    "QR code generator",
    "barcode generator",
    "QR code scanner",
    "barcode scanner",
    "wifi qr code",
    "vcard qr code",
    "temporary qr code",
    "React",
    "TypeScript",
    "Next.js",
    "Tailwind CSS",
    "shadcn/ui",
    "web app",
    "free QR code",
    "free barcode",
  ],
  authors: [
    {
      name: "Kurt Calacday",
      url: siteUrl,
    },
  ],
  creator: "Kurt Calacday",
  publisher: "Barcoda",
  applicationName: "Barcoda",
  category: "utilities",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: siteUrl,
  },
  icons: {
    icon: "/brand.png",
    apple: "/brand.png",
    shortcut: "/brand.png",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Barcoda",
    title: "Barcoda - QR Code & Barcode Generator & Scanner",
    description:
      "Create custom QR codes and barcodes in your browser. Scan codes from an image or camera, set expiring links, and export PNG, JPEG, WebP, or SVG.",
    images: [
      {
        url: "/OpenGraph.webp",
        width: 1200,
        height: 630,
        alt: "Barcoda - QR Code & Barcode Generator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Barcoda - QR Code & Barcode Generator & Scanner",
    description:
      "Create custom QR codes and barcodes in your browser. Scan codes from an image or camera, set expiring links, and export PNG, JPEG, WebP, or SVG.",
    images: ["/OpenGraph.webp"],
    creator: "@barcoda",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Barcoda",
    description:
      "Create custom QR codes and barcodes in your browser. Scan codes from an image or camera, set expiring links, and export PNG, JPEG, WebP, or SVG.",
    url: siteUrl,
    applicationCategory: "UtilityApplication",
    operatingSystem: "All",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    creator: {
      "@type": "Person",
      name: "Kurt Calacday",
    },
    publisher: {
      "@type": "Organization",
      name: "Barcoda",
      url: siteUrl,
    },
    sameAs: [
      "https://github.com/KurutoDenzeru/Barcoda",
      "https://www.linkedin.com/in/kurtcalacday/",
      "https://www.instagram.com/krtclcdy/",
    ],
    image: `${siteUrl}/OpenGraph.webp`,
  };

  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f6f2" },
    { media: "(prefers-color-scheme: dark)", color: "#171614" },
  ],
};
