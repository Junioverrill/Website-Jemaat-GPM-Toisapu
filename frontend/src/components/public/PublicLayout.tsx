import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { motion, useScroll, useSpring } from "motion/react";
import { ArrowUp, Church, Clock, Mail, MapPin, Menu, Phone, ShieldCheck } from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { buttonVariants } from "@/components/ui/button";
import { NAV_LINKS } from "@/lib/constants";
import { useProfile } from "@/lib/hooks";
import { cn } from "@/lib/utils";

function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-3" data-testid="brand-home-link">
      <span className="flex size-10 items-center justify-center rounded-xl bg-terracotta text-white shadow-[0_6px_16px_rgba(150,79,45,0.35)]">
        <Church className="size-5" />
      </span>
      <span className="leading-tight">
        <span className={cn("block font-heading text-base font-semibold sm:text-lg", light ? "text-white" : "text-foreground")}>
          Jemaat GPM Toisapu
        </span>
        <span className={cn("block text-[11px] tracking-wide", light ? "text-white/60" : "text-muted-foreground")}>
          Gereja Protestan Maluku
        </span>
      </span>
    </Link>
  );
}

export default function PublicLayout() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const profile = useProfile();
  const p = profile.isError ? undefined : profile.data;

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (to: string) => (to === "/" ? pathname === "/" : pathname.startsWith(to));

  return (
    <div className="min-h-screen bg-paper">
      <motion.div style={{ scaleX: progress }} className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-terracotta" />
      <header className="sticky top-0 z-50 border-b border-[#E8E2D9]/80 bg-[#FAF7F2]/85 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Brand />
          <nav className="hidden items-center gap-1 lg:flex" data-testid="desktop-nav">
            {NAV_LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                data-testid={l.testId}
                className={cn(
                  "relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-200",
                  isActive(l.to) ? "text-terracotta" : "text-[#4A3F36] hover:text-foreground",
                )}
              >
                {isActive(l.to) && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-[#FBEAE2]"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative">{l.label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link
              to="/admin"
              data-testid="nav-admin-link"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "hidden rounded-full sm:inline-flex")}
            >
              <ShieldCheck className="size-4" /> Admin
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              data-testid="mobile-menu-button"
              className="flex size-11 items-center justify-center rounded-xl border border-border bg-white lg:hidden"
              aria-label="Buka menu"
            >
              <Menu className="size-5" />
            </button>
          </div>
        </div>
      </header>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-[300px] bg-paper p-0" data-testid="mobile-nav-sheet">
          <SheetTitle className="sr-only">Menu navigasi</SheetTitle>
          <div className="border-b border-border p-5">
            <Brand />
          </div>
          <nav className="flex flex-col gap-1 p-4">
            {NAV_LINKS.map((l, i) => (
              <motion.div
                key={l.to}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.04 * i }}
              >
                <NavLink
                  to={l.to}
                  data-testid={`mobile-${l.testId}`}
                  className={cn(
                    "flex min-h-11 items-center rounded-xl px-4 text-base font-medium",
                    isActive(l.to) ? "bg-[#FBEAE2] text-terracotta" : "text-foreground hover:bg-sand",
                  )}
                >
                  {l.label}
                </NavLink>
              </motion.div>
            ))}
            <Link
              to="/admin"
              data-testid="mobile-nav-admin-link"
              className={cn(buttonVariants({ variant: "default" }), "mt-4 h-11 rounded-xl")}
            >
              <ShieldCheck className="size-4" /> Masuk Admin
            </Link>
          </nav>
        </SheetContent>
      </Sheet>

      <motion.main
        key={pathname}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <Outlet />
      </motion.main>

      <footer className="relative mt-24 overflow-hidden bg-ink text-[#FDFBF7]" data-testid="site-footer">
        <div className="grain pointer-events-none absolute inset-0" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-12 lg:px-8">
          <div className="md:col-span-5">
            <Brand light />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#C2B6A8]">
              {p?.tagline || "Bertumbuh dalam iman, bersekutu dalam kasih, melayani dalam pengharapan."}
            </p>
            {p?.ayat_tema && <p className="mt-5 max-w-sm font-heading text-sm italic text-[#E9C46A]">{p.ayat_tema}</p>}
          </div>
          <div className="md:col-span-3">
            <p className="eyebrow text-[#C2B6A8]">Jelajahi</p>
            <ul className="mt-4 grid grid-cols-2 gap-2 text-sm md:grid-cols-1">
              {NAV_LINKS.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-[#FDFBF7]/85 transition-colors hover:text-[#E9C46A]">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-3 text-sm md:col-span-4" data-testid="footer-contact">
            <p className="eyebrow text-[#C2B6A8]">Sekretariat Jemaat</p>
            <p className="flex gap-3 text-[#FDFBF7]/85"><MapPin className="mt-0.5 size-4 shrink-0 text-clay" />{p?.alamat || "Negeri Toisapu, Kota Ambon, Maluku"}</p>
            {p?.telepon && <p className="flex gap-3 text-[#FDFBF7]/85"><Phone className="mt-0.5 size-4 shrink-0 text-clay" />{p.telepon}</p>}
            {p?.email && <p className="flex gap-3 text-[#FDFBF7]/85"><Mail className="mt-0.5 size-4 shrink-0 text-clay" />{p.email}</p>}
            {p?.jam_kantor && <p className="flex gap-3 text-[#FDFBF7]/85"><Clock className="mt-0.5 size-4 shrink-0 text-clay" />{p.jam_kantor}</p>}
          </div>
        </div>
        <div className="relative border-t border-[#3A3128] py-5 text-center text-xs text-[#C2B6A8]">
          © {new Date().getFullYear()} Jemaat GPM Toisapu · Soli Deo Gloria
        </div>
      </footer>

      <motion.button
        type="button"
        data-testid="back-to-top-button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        initial={false}
        animate={{ opacity: showTop ? 1 : 0, y: showTop ? 0 : 16, pointerEvents: showTop ? "auto" : "none" }}
        className="fixed bottom-24 right-5 z-40 flex size-11 items-center justify-center rounded-full bg-terracotta text-white shadow-lg"
        aria-label="Kembali ke atas"
      >
        <ArrowUp className="size-5" />
      </motion.button>
    </div>
  );
}
