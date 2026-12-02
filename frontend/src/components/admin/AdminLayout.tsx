import { useState } from "react";
import { Link, Navigate, NavLink, Outlet, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import {
  CalendarDays,
  Church,
  ExternalLink,
  FileText,
  KeyRound,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Newspaper,
  Users,
  UsersRound,
  Landmark,
} from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { ApiError } from "@/lib/api";
import { fmtDate } from "@/lib/format";
import { useMe } from "@/lib/hooks";
import { endSession } from "@/lib/session";
import { cn } from "@/lib/utils";

const LINKS = [
  { to: "/admin", label: "Dasbor", icon: LayoutDashboard, end: true, testId: "admin-nav-dashboard" },
  { to: "/admin/profil", label: "Profil Jemaat", icon: Landmark, testId: "admin-nav-profil" },
  { to: "/admin/data-jemaat", label: "Data Jemaat", icon: Users, testId: "admin-nav-data-jemaat" },
  { to: "/admin/pengurus", label: "Pengurus Majelis", icon: UsersRound, testId: "admin-nav-pengurus" },
  { to: "/admin/jadwal", label: "Jadwal Ibadah", icon: CalendarDays, testId: "admin-nav-jadwal" },
  { to: "/admin/warta", label: "Warta Jemaat", icon: FileText, testId: "admin-nav-warta" },
  { to: "/admin/berita", label: "Berita Kegiatan", icon: Newspaper, testId: "admin-nav-berita" },
  { to: "/admin/akun", label: "Pengaturan Akun", icon: KeyRound, testId: "admin-nav-akun" },
];

function SidebarBody({ email, prefix }: { email: string; prefix: string }) {
  return (
    <div className="flex h-full flex-col bg-bark text-[#FDFBF7]">
      <Link to="/admin" className="flex items-center gap-3 px-6 py-6">
        <span className="flex size-10 items-center justify-center rounded-xl bg-terracotta">
          <Church className="size-5" />
        </span>
        <span className="leading-tight">
          <span className="block font-heading text-lg font-semibold">Jemaat GPM Toisapu</span>
          <span className="block text-[11px] text-[#B5A799]">Panel Admin</span>
        </span>
      </Link>
      <nav className="flex-1 space-y-1 px-3">
        {LINKS.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            data-testid={`${prefix}${l.testId}`}
            className={({ isActive }) =>
              cn(
                "relative flex min-h-11 items-center gap-3 rounded-xl px-4 text-sm font-medium transition-colors duration-200",
                isActive ? "bg-[#3D322A] text-white" : "text-[#B5A799] hover:bg-white/5 hover:text-white",
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span layoutId={`${prefix}admin-active`} className="absolute inset-y-2 left-0 w-1 rounded-full bg-clay" />
                )}
                <l.icon className="size-4" />
                {l.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="space-y-1 border-t border-[#3A3128] p-3">
        <Link
          to="/"
          target="_blank"
          data-testid={`${prefix}admin-view-site-link`}
          className="flex min-h-11 items-center gap-3 rounded-xl px-4 text-sm text-[#B5A799] transition-colors hover:bg-white/5 hover:text-white"
        >
          <ExternalLink className="size-4" /> Lihat Website
        </Link>
        <button
          type="button"
          onClick={() => endSession("/login")}
          data-testid={`${prefix}admin-logout-button`}
          className="flex min-h-11 w-full items-center gap-3 rounded-xl px-4 text-sm text-[#B5A799] transition-colors hover:bg-white/5 hover:text-white"
        >
          <LogOut className="size-4" /> Keluar
        </button>
        <p className="truncate px-4 pt-2 text-xs text-[#8C7E70]">{email}</p>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const me = useMe();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  if (me.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F5F0]">
        <Loader2 className="size-6 animate-spin text-terracotta" />
      </div>
    );
  }
  if (me.isError || !me.data) {
    const unauth = me.error instanceof ApiError && me.error.status === 401;
    if (unauth || !me.data) return <Navigate to="/login" replace />;
  }
  const email = me.data?.email ?? "";
  const current = LINKS.find((l) => (l.end ? pathname === l.to : pathname.startsWith(l.to)));

  return (
    <div className="min-h-screen bg-[#F8F5F0]">
      <aside className="fixed inset-y-0 left-0 hidden w-[260px] lg:block" data-testid="admin-sidebar">
        <SidebarBody email={email} prefix="" />
      </aside>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-[270px] border-0 p-0" showCloseButton={false}>
          <SheetTitle className="sr-only">Menu admin</SheetTitle>
          <div onClick={() => setOpen(false)} className="h-full">
            <SidebarBody email={email} prefix="mobile-" />
          </div>
        </SheetContent>
      </Sheet>
      <div className="lg:pl-[260px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-[#F8F5F0]/85 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="flex size-10 items-center justify-center rounded-xl border border-border bg-white lg:hidden"
              data-testid="admin-mobile-menu-button"
              aria-label="Buka menu"
            >
              <Menu className="size-5" />
            </button>
            <span className="text-sm font-medium text-muted-foreground">{current?.label ?? "Admin"}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted-foreground sm:inline" data-testid="admin-today">
              {fmtDate(new Date().toISOString().slice(0, 10))}
            </span>
            <span className="flex size-9 items-center justify-center rounded-full bg-terracotta text-sm font-semibold text-white" data-testid="admin-avatar">
              {email.slice(0, 1).toUpperCase()}
            </span>
          </div>
        </header>
        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mx-auto max-w-6xl px-4 py-8 sm:px-8"
        >
          <Outlet />
        </motion.main>
      </div>
    </div>
  );
}
