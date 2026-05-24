import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Adjustable Autonomy Scooter Research Agent",
  description: "Research-study prototype for adjustable autonomy in agentic commerce."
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
