import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Creative Brief Builder — Acquire",
  description: "Internal tool for writing better creative briefs.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
