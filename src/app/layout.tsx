import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  ),
  title: {
    default: "Due - Never miss an expiry",
    template: "%s | Due",
  },
  description:
    "Due helps you remember important expiry dates before they become problems.",
  applicationName: "Due",
  manifest: "/brand/site.webmanifest",
  icons: {
    icon: [
      { url: "/brand/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/favicon-64.png", sizes: "64x64", type: "image/png" },
      { url: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [
      {
        url: "/brand/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
    shortcut: [{ url: "/brand/favicon-32.png" }],
  },
  openGraph: {
    title: "Due - Never miss an expiry",
    description:
      "Due helps you remember important expiry dates before they become problems.",
    siteName: "Due",
    type: "website",
    url: "/",
    images: [
      {
        url: "/brand/due-logo.png",
        width: 1254,
        height: 1254,
        alt: "Due logo",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Due - Never miss an expiry",
    description:
      "Due helps you remember important expiry dates before they become problems.",
    images: ["/brand/due-logo.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
