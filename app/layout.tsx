import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ReChoice — AI Shopping Decision Study",
  description: "Research prototype studying how AI-presented set size affects shopping decisions.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
