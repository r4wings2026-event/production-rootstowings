"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowRight } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";
import { useModalFocus } from "@/components/ui/useModalFocus";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/events", label: "Our Events" },
  { href: "/impact", label: "Our Impact" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();

  const [scrolled, setScrolled] = React.useState(false);
  const [openForPathname, setOpenForPathname] = React.useState<string | null>(
    null
  );
  const menuOpen = openForPathname === pathname;
  const setMenuOpen = React.useCallback(
    (open: boolean) => setOpenForPathname(open ? pathname : null),
    [pathname]
  );
  const closeButtonRef = React.useRef<HTMLButtonElement>(null);
  const menuSheetRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 28);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useModalFocus(menuOpen, menuSheetRef, () => setMenuOpen(false));

  const overDarkHero = pathname === "/" && !scrolled && !menuOpen;

  return (
    <>
      <header
        data-cinematic={overDarkHero ? "true" : undefined}
        className={cn(
          "site-header sticky top-0 z-40 transition-colors duration-300",
          overDarkHero
            ? "bg-forest-deep/92 text-ivory border-b border-ivory/10 py-4"
            : "bg-ivory text-charcoal py-5"
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            aria-label="Roots to Wings Club home"
            className="rounded-xl"
          >
            <Logo
              variant="horizontal"
              tone={overDarkHero ? "light" : "dark"}
              iconSize={scrolled ? 34 : 38}
            />
          </Link>

          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-7"
          >
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "text-sm font-medium transition-colors relative py-1",
                    overDarkHero
                      ? active
                        ? "text-ivory"
                        : "text-ivory/80 hover:text-ivory"
                      : active
                      ? "text-forest"
                      : "text-charcoal/80 hover:text-forest"
                  )}
                >
                  {link.label}
                  {active ? (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full",
                        overDarkHero ? "bg-terracotta" : "bg-terracotta-deep"
                      )}
                    />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <ButtonLink
              href="/events"
              variant="terracotta"
              size="sm"
              className="hidden sm:inline-flex"
            >
              Join an Event
            </ButtonLink>

            <button
              type="button"
              onClick={(event) => { event.currentTarget.focus(); setMenuOpen(true); }}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              className={cn(
                "lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors cursor-pointer",
                overDarkHero
                  ? "text-ivory hover:bg-white/10"
                  : "text-forest hover:bg-paper"
              )}
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile full-screen ivory sheet */}
      {menuOpen ? (
        <div
          ref={menuSheetRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="c-mobile-nav fixed inset-0 z-50 flex flex-col bg-ivory px-6 py-5 lg:hidden overflow-y-auto"
        >
          <div className="flex items-center justify-between">
            <Link href="/" onClick={() => setMenuOpen(false)}>
              <Logo variant="horizontal" tone="dark" iconSize={38} />
            </Link>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-paper text-forest hover:bg-sage-soft transition-colors cursor-pointer"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <nav
            aria-label="Mobile navigation links"
            className="mt-10 flex flex-col gap-3"
          >
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "font-display text-3xl font-medium py-2.5 border-b border-sage/30 flex items-center justify-between transition-colors",
                    active ? "text-terracotta-deep" : "text-forest-deep"
                  )}
                >
                  <span>{link.label}</span>
                  <ArrowRight className="h-5 w-5 opacity-50" />
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto pt-8">
            <ButtonLink
              href="/events"
              variant="terracotta"
              size="lg"
              className="w-full"
            >
              Join an Event
            </ButtonLink>
          </div>
        </div>
      ) : null}
    </>
  );
}
