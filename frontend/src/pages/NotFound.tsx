import { Link } from "react-router-dom";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-6 text-center">
      <p className="font-heading text-8xl font-semibold text-terracotta/30">404</p>
      <h1 className="mt-4 text-3xl font-semibold">Halaman Tidak Ditemukan</h1>
      <p className="mt-2 text-muted-foreground">Halaman yang Anda cari tidak tersedia atau telah dipindahkan.</p>
      <Link to="/" className={cn(buttonVariants(), "mt-6 h-11 rounded-full px-6")} data-testid="notfound-home-link">
        Kembali ke Beranda
      </Link>
    </div>
  );
}
