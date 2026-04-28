import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BEARTH — Whitelist Sign-up",
  description: "Submit your wallet address to join the BEARTH whitelist.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-secondary min-h-screen">{children}</body>
    </html>
  );
}
