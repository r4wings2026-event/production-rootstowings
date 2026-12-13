"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Calendar,
  ExternalLink,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Newspaper,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { InstagramIcon } from "@/components/brand/SocialIcons";
import { Logo } from "@/components/brand/Logo";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils/cn";
import { logoutAdmin } from "@/server/actions/admin-auth";
import type { AdminRole } from "@/types/database";
import { useModalFocus } from "@/components/ui/useModalFocus";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/events", label: "Events", icon: Calendar },
  { href: "/admin/gallery", label: "Gallery", icon: ImageIcon },
  { href: "/admin/registrations", label: "Registrations", icon: Users },
  { href: "/admin/content", label: "Website Content", icon: FileText },
  { href: "/admin/categories", label: "Categories", icon: FolderOpen },
  { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { href: "/admin/impact", label: "Impact Stats", icon: BarChart3 },
  { href: "/admin/instagram", label: "Instagram", icon: InstagramIcon },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/newsletter", label: "Newsletter", icon: Newspaper },
];

export function AdminShell({
  userEmail,
  role,
  children,
}: {
  userEmail: string;
  role: AdminRole;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const drawerRef = React.useRef<HTMLElement>(null);
  useModalFocus(drawerOpen, drawerRef, () => setDrawerOpen(false));

  const items = React.useMemo(() => {
    if (role === "owner") {
      return [
        ...NAV_ITEMS,
        { href: "/admin/users", label: "Admin Users", icon: ShieldCheck },
      ];
    }
    return NAV_ITEMS;
  }, [role]);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-forest-deep text-ivory">
      <div className="flex items-center justify-between px-5 py-5 border-b border-ivory/10">
        <Link href="/admin" onClick={() => setDrawerOpen(false)}>
          <Logo variant="horizontal" tone="light" iconSize={34} />
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden rounded-lg p-1.5 text-ivory/80 hover:bg-white/10"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav
        aria-label="Admin sidebar"
        className="flex-1 overflow-y-auto px-3 py-4 space-y-1"
      >
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setDrawerOpen(false)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-white/15 text-ivory"
                  : "text-ivory/75 hover:bg-white/10 hover:text-ivory"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-ivory/10">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-center gap-2 rounded-xl border border-ivory/20 bg-white/5 px-3.5 py-2.5 text-xs font-medium text-ivory hover:bg-white/15 transition-colors"
        >
          <span>View Public Site</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="admin-studio min-h-screen flex bg-ivory text-charcoal">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-charcoal/50"
            onClick={() => setDrawerOpen(false)}
          />
          <aside ref={drawerRef} role="dialog" aria-modal="true" aria-label="Organizer navigation" tabIndex={-1} className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 sm:gap-4 border-b border-sage/35 bg-ivory px-3 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open admin menu"
              aria-expanded={drawerOpen}
              className="lg:hidden rounded-xl p-2 text-forest hover:bg-paper cursor-pointer shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-medium text-muted truncate hidden sm:inline">
              Roots to Wings Content Studio
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="hidden md:inline text-sm text-charcoal truncate max-w-[220px]">
              {userEmail}
            </span>
            <Badge
              tone={
                role === "owner"
                  ? "forest"
                  : role === "editor"
                  ? "sage"
                  : "neutral"
              }
            >
              {role}
            </Badge>
            <form action={logoutAdmin}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full border border-sage/50 px-3 py-1.5 text-xs font-medium text-charcoal hover:bg-paper transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logout</span>
              </button>
            </form>
          </div>
        </header>

        {role === "viewer" ? (
          <div className="bg-honey/25 border-b border-honey/50 px-4 sm:px-8 py-2 text-xs font-medium text-charcoal">
            You are signed in with <strong>Viewer</strong> permissions. Editing
            and publishing controls are disabled.
          </div>
        ) : null}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
