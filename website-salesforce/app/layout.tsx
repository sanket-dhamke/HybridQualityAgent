import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "GaussIQ | Execution Intelligence for Enterprise Support",
    template: "%s · GaussIQ",
  },
  description: "Execution intelligence for enterprise support teams.",
  icons: {
    icon: [
      { url: "/favicon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/favicon.png", sizes: "180x180" }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={dmSans.className}>
        <a className="skip" href="#main">Skip to content</a>
        <div className="promo">
          <div className="shell promo-inner">
            <span className="pill">NEW</span>
            <span>GaussIQ Release 1.0 — Now generally available. Execution intelligence for enterprise support teams is now available.</span>
            <a href="/launch">Learn more</a>
          </div>
        </div>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
