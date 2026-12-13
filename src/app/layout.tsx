import type { Metadata, Viewport } from "next";
import { Bungee, Nunito } from "next/font/google";
import "./globals.css";

const display = Bungee({ weight: "400", subsets: ["latin"], variable: "--font-display" });
const body = Nunito({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Sillyon",
  description: "A daily game of inventing things that don't exist — but should.",
};

export const viewport: Viewport = { themeColor: "#d7263d" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${body.variable}`}>{children}</body>
    </html>
  );
}
