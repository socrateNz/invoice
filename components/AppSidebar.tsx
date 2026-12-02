"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard, FilePlus2, Settings, ShieldCheck, LogOut, Menu, X, FileStack,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AppSidebarProps {
  organizationName?: string | null;
  userName?: string | null;
  userEmail?: string | null;
  isSuperAdmin: boolean;
}

const NAV = [
  { href: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/editor", label: "Nouveau document", icon: FilePlus2 },
  { href: "/settings/organization", label: "Organisation", icon: Settings },
];

function initials(name?: string | null) {
  if (!name) return "?";
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("");
}

function Brand({ organizationName }: { organizationName?: string | null }) {
  return (
    <Link href="/dashboard" className="flex items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
        <FileStack className="size-5" aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-bold text-white">Tacynt Invoice</span>
        <span className="block truncate text-xs text-sidebar-foreground/80">{organizationName || "Mon organisation"}</span>
      </span>
    </Link>
  );
}

function NavLinks({ isSuperAdmin, onNavigate }: { isSuperAdmin: boolean; onNavigate?: () => void }) {
  const pathname = usePathname() ?? "";
  const items = isSuperAdmin ? [...NAV, { href: "/admin", label: "Administration", icon: ShieldCheck }] : NAV;

  return (
    <nav aria-label="Navigation principale" className="flex flex-col gap-1">
      {items.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
              active
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-white"
            )}
          >
            <Icon className={cn("size-[18px] shrink-0", active && "text-sidebar-primary")} aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function UserCard({ userName, userEmail }: { userName?: string | null; userEmail?: string | null }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-sidebar-border p-2.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sidebar-accent text-xs font-semibold text-white">
        {initials(userName)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-white">{userName || "Utilisateur"}</span>
        {userEmail && <span className="block truncate text-xs text-sidebar-foreground/80">{userEmail}</span>}
      </span>
      <button
        type="button"
        onClick={() => signOut({ callbackUrl: "/login" })}
        className="grid size-9 shrink-0 place-items-center rounded-lg text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-white focus-visible:ring-2 focus-visible:ring-sidebar-ring outline-none"
        aria-label="Se déconnecter"
        title="Se déconnecter"
      >
        <LogOut className="size-4" aria-hidden />
      </button>
    </div>
  );
}

export function AppSidebar({ organizationName, userName, userEmail, isSuperAdmin }: AppSidebarProps) {
  const [open, setOpen] = useState(false);

  // Nav links close the drawer themselves (onNavigate); Escape closes it too.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const content = (
    <div className="flex h-full flex-col gap-6 p-4">
      <Brand organizationName={organizationName} />
      <div className="flex-1 overflow-y-auto">
        <NavLinks isSuperAdmin={isSuperAdmin} onNavigate={() => setOpen(false)} />
      </div>
      <UserCard userName={userName} userEmail={userEmail} />
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-sidebar-border bg-sidebar lg:block">
        {content}
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-sidebar-border bg-sidebar px-4 lg:hidden">
        <Brand organizationName={organizationName} />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="grid size-10 place-items-center rounded-lg text-white outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          aria-label="Ouvrir le menu"
          aria-expanded={open}
        >
          <Menu className="size-5" aria-hidden />
        </button>
      </header>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-black/50 animate-in fade-in-0" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-sidebar shadow-xl animate-in slide-in-from-left duration-200">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-3 top-3 grid size-9 place-items-center rounded-lg text-sidebar-foreground outline-none hover:bg-sidebar-accent hover:text-white focus-visible:ring-2 focus-visible:ring-sidebar-ring"
              aria-label="Fermer le menu"
            >
              <X className="size-5" aria-hidden />
            </button>
            {content}
          </div>
        </div>
      )}
    </>
  );
}
