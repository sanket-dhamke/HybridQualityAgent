"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import {
  BookOpen,
  Compass,
  Inbox,
  Menu,
  Radio,
  RotateCcw,
  Users,
  Waypoints,
} from "lucide-react"
import { Mark } from "@/components/mark"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { useDesk } from "@/lib/store"
import { cn } from "@/lib/utils"

const links = [
  { href: "/", label: "Desk", hint: "Start here. Today’s queue.", icon: Compass },
  { href: "/guide", label: "How it works", hint: "Four steps. Then the desk.", icon: BookOpen },
  { href: "/cases", label: "Cases", hint: "Open work and closed work.", icon: Inbox },
  { href: "/skills", label: "Skills", hint: "Who can do the work.", icon: Users },
  { href: "/insights", label: "Insights", hint: "What the team should change.", icon: Waypoints },
  { href: "/signals", label: "Signals", hint: "Where each fact came from.", icon: Radio },
]

function active(pathname: string, href: string) {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(`${href}/`)
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  const desk = useDesk()
  return (
    <div className="flex h-full flex-col">
      <Link href="/" onClick={onNavigate} className="flex items-center gap-2.5 px-3 py-1">
        <Mark className="size-8 text-[#1c1914]" />
        <span>
          <span className="block text-lg leading-none font-semibold tracking-tight text-white">
            Meridian
          </span>
          <span className="mt-1 block text-[10px] font-medium tracking-[0.14em] text-slate-400 uppercase">
            Execution desk
          </span>
        </span>
      </Link>
      <nav className="mt-6 flex flex-col gap-1" aria-label="Primary">
        {links.map((link) => {
          const Icon = link.icon
          const current = active(pathname, link.href)
          return (
            <Link
              key={link.href}
              href={link.href}
              prefetch
              onClick={onNavigate}
              aria-current={current ? "page" : undefined}
              className={cn(
                "flex items-start gap-2.5 rounded-lg px-3 py-2 text-sm transition",
                current
                  ? "bg-white/10 text-white shadow-[inset_2px_0_0_#60a5fa]"
                  : "text-slate-300 hover:bg-white/6 hover:text-white",
              )}
            >
              <Icon className="mt-0.5 size-4 shrink-0" />
              <span>
                <span className="block leading-5">{link.label}</span>
                <span
                  className={cn(
                    "block text-[11px] leading-4",
                    current ? "text-slate-200" : "text-slate-400",
                  )}
                >
                  {link.hint}
                </span>
              </span>
            </Link>
          )
        })}
      </nav>
      <div className="mt-auto space-y-3 px-3 pt-6">
        <p className="text-xs leading-5 text-slate-400">
          Helios Cloud · Platform desk
          {desk.learned.length > 0
            ? ` · ${desk.learned.length} outcome${desk.learned.length === 1 ? "" : "s"} learned this session`
            : ""}
        </p>
        <p className="text-[10px] leading-4 text-slate-500">
          Personal lab, not affiliated with GaussIQ.
        </p>
        <Button
          variant="outline"
          size="sm"
          className="w-full border-white/15 bg-transparent text-slate-100 hover:bg-white/8 hover:text-white"
          onClick={() => {
            desk.reset()
            onNavigate?.()
          }}
        >
          <RotateCcw />
          Reset demo
        </Button>
      </div>
    </div>
  )
}

export function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen flex-col bg-[#0f172a] px-3 py-4 lg:flex">
        <NavList />
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-foreground/10 bg-background/90 px-4 py-3 backdrop-blur lg:hidden">
          <Button
            variant="outline"
            size="icon"
            aria-label="Open navigation"
            onClick={() => setOpen(true)}
          >
            <Menu />
          </Button>
          <Link href="/" className="flex items-center gap-2">
            <Mark className="size-7 text-[#1c1914]" />
            <span className="text-lg font-semibold tracking-tight">Meridian</span>
          </Link>
        </header>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent
            side="left"
            className="w-[280px] border-white/10 bg-[#0f172a] text-slate-100 sm:max-w-none"
          >
            <SheetHeader className="sr-only">
              <SheetTitle>Navigation</SheetTitle>
            </SheetHeader>
            <div className="h-full px-3 py-4">
              <NavList onNavigate={() => setOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
          {children}
        </main>
      </div>
    </div>
  )
}
