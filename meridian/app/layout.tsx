import type { Metadata } from "next"
import { Geist, Geist_Mono, Newsreader } from "next/font/google"
import { Shell } from "@/components/shell"
import { TooltipProvider } from "@/components/ui/tooltip"
import { DeskProvider } from "@/lib/store"
import "./globals.css"

const sans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
})

const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
})

const serif = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
})

export const metadata: Metadata = {
  title: {
    default: "Meridian",
    template: "%s · Meridian",
  },
  description:
    "Execution intelligence for enterprise support. Meridian recommends the resolution path, the owner, and the evidence before work starts.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${sans.variable} ${mono.variable} ${serif.variable} antialiased`}
      >
        <TooltipProvider>
          <DeskProvider>
            <Shell>{children}</Shell>
          </DeskProvider>
        </TooltipProvider>
      </body>
    </html>
  )
}
