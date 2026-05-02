"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const NAV_LINKS = [
  { href: "/dashboard",   label: "Dashboard"   },
  { href: "/assignments", label: "Assignments"  },
  { href: "/exams",       label: "Exams"        },
  { href: "/calendar",    label: "Calendar"     },
  { href: "/settings",    label: "Settings"     },
];

export default function Navbar() {
  const pathname  = usePathname();
  const router    = useRouter();
  const [open,     setOpen]     = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <nav
      className={`border-b border-wire transition-all duration-200 ${
        scrolled ? "bg-white/90 backdrop-blur-[12px]" : "bg-surface"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">

        {/* Logo */}
        <Link href="/dashboard" className="font-display text-lg font-semibold text-ink">
          Cairn<span className="text-gold">.</span>
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`text-sm transition-colors ${
                pathname.startsWith(href)
                  ? "font-medium text-gold"
                  : "text-dim hover:text-ink"
              }`}
            >
              {label}
            </Link>
          ))}
        </div>

        {/* Desktop sign-out */}
        <div className="hidden items-center md:flex">
          <button
            onClick={handleSignOut}
            className="rounded-lg border border-wire px-3 py-1.5 text-sm text-dim transition-colors hover:bg-lift hover:text-ink"
          >
            Sign out
          </button>
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setOpen((o) => !o)}
          className="rounded-md p-2 text-dim hover:bg-lift md:hidden"
          aria-label="Toggle menu"
        >
          {open ? (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-wire bg-surface px-4 pb-4 md:hidden">
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={`block py-2.5 text-sm ${
                pathname.startsWith(href)
                  ? "font-medium text-gold"
                  : "text-dim"
              }`}
            >
              {label}
            </Link>
          ))}
          <button
            onClick={handleSignOut}
            className="mt-2 block w-full text-left py-2.5 text-sm text-dim"
          >
            Sign out
          </button>
        </div>
      )}
    </nav>
  );
}
