import type { Metadata } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import "./globals.css";

const plex = IBM_Plex_Sans({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Meridian labeled cases",
  description:
    "Keyword chat that creates, seeds, and resets labeled Meridian demo tickets. Dummy tenant. Not affiliated with GaussIQ. No paid model per ticket.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={plex.className}>{children}</body>
    </html>
  );
}
