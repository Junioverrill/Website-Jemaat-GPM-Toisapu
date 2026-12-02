import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, FileText, Home as HomeIcon, Newspaper, Plus, Users, UsersRound } from 'lucide-react';
import { AnimatedNumber, Skeleton } from '@/components/common';
import { buttonVariants } from '@/components/ui/button';
import { fmtDate, fmtJam } from '@/lib/format';
import { useList, useMe, useStats } from '@/lib/hooks';
import type { Berita, Jadwal, Pengurus, Warta } from '@/lib/types';
import { cn } from '@/lib/utils';

export default function AdminDashboard() {
  const me = useMe();
  const stats = useStats();
  const jadwal = useList<Jadwal>('jadwal', { upcoming: true, limit: 300 });
  const warta = useList<Warta>('warta', { limit: 500 });
  const berita = useList<Berita>('berita', { limit: 500 });
  const pengurus = useList<Pengurus>('pengurus');

  const cards = [
    { label: 'Jumlah Anggota', value: stats.data?.total_jiwa ?? 0, icon: Users, to: '/admin/data-jemaat', tone: 'bg-[#FBEAE2] text-terracotta' },
    { label: 'Kepala Keluarga', value: stats.data?.total_kk ?? 0, icon: HomeIcon, to: '/admin/data-jemaat', tone: 'bg-[#E8ECE1] text-sage' },
    { label: 'Jadwal Mendatang', value: jadwal.data?.length ?? 0, icon: CalendarDays, to: '/admin/jadwal', tone: 'bg-[#FEF3D6] text-[#7C5205]' },
    { label: 'Warta Jemaat', value: warta.data?.length ?? 0, icon: FileText, to: '/admin/warta', tone: 'bg-[#FBEAE2] text-terracotta' },
    { label: 'Berita Kegiatan', value: berita.data?.length ?? 0, icon: Newspaper, to: '/admin/berita', tone: 'bg-[#E8ECE1] text-sage' },
    { label: 'Pengurus PHMJ', value: pengurus.data?.length ?? 0, icon: UsersRound, to: '/admin/pengurus', tone: 'bg-[#FEF3D6] text-[#7C5205]' },
  ];

  const quick = [
    { label: 'Jadwal', to: '/admin/jadwal?new=1', testId: 'quick-add-jadwal' },
    { label: 'Warta', to: '/admin/warta?new=1', testId: 'quick-add-warta' },
    { label: 'Berita', to: '/admin/berita?new=1', testId: 'quick-add-berita' },
    { label: 'Data Jemaat', to: '/admin/data-jemaat', testId: 'quick-data-jemaat' },
  ];

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-3xl bg-bark p-7 text-white sm:p-9">
        <div className="grain absolute inset-0" />
        <div className="relative">
          <p className="eyebrow text-ochre">Shalom</p>
          <h1
            className="mt-2 text-3xl font-semibold sm:text-4xl"
            data-testid="admin-page-title"
          >
            Dasbor {me.data?.nama ?? 'Admin'}
          </h1>
          <p className="mt-2 max-w-xl text-[#C2B6A8]">Perbarui jadwal ibadah, warta, berita, dan data jemaat dari satu tempat.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {quick.map((q) => (
              <Link
                key={q.to}
                to={q.to}
                data-testid={q.testId}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-white/10 px-4 text-sm font-medium backdrop-blur transition-colors hover:bg-white/20"
              >
                <Plus className="size-4" /> {q.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div
        className="grid grid-cols-2 gap-4 md:grid-cols-3"
        data-testid="admin-stat-cards"
      >
        {cards.map((c, i) => (
          <Link
            key={c.label}
            to={c.to}
            className="lift group rounded-2xl border border-border bg-white p-5"
            data-testid={`admin-stat-card-${i}`}
          >
            <div className="flex items-start justify-between">
              <span className={cn('flex size-10 items-center justify-center rounded-xl', c.tone)}>
                <c.icon className="size-5" />
              </span>
              <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </div>
            <AnimatedNumber
              value={c.value}
              className="mt-4 block font-heading text-3xl font-semibold"
            />
            <p className="text-sm text-muted-foreground">{c.label}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div
          className="rounded-2xl border border-border bg-white p-5 lg:col-span-3"
          data-testid="admin-upcoming-jadwal"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Jadwal Terdekat</h2>
            <Link
              to="/admin/jadwal"
              className={buttonVariants({ variant: 'ghost', size: 'sm' })}
            >
              Kelola
            </Link>
          </div>
          <div className="mt-4 divide-y divide-border">
            {jadwal.isLoading && <Skeleton className="h-32" />}
            {(jadwal.data ?? []).slice(0, 6).map((j) => (
              <div
                key={j.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{j.judul}</p>
                  <p className="text-xs text-muted-foreground">
                    {j.kategori} · {j.tempat}
                  </p>
                </div>
                <div className="shrink-0 text-right text-sm">
                  <p className="font-medium">{fmtDate(j.tanggal, 'EEE, dd MMM')}</p>
                  <p className="text-xs text-muted-foreground">{fmtJam(j.jam)}</p>
                </div>
              </div>
            ))}
            {!jadwal.isLoading && (jadwal.data ?? []).length === 0 && <p className="py-6 text-sm text-muted-foreground">Belum ada jadwal mendatang.</p>}
          </div>
        </div>
        <div
          className="rounded-2xl border border-border bg-white p-5 lg:col-span-2"
          data-testid="admin-latest-warta"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Warta Terbaru</h2>
            <Link
              to="/admin/warta"
              className={buttonVariants({ variant: 'ghost', size: 'sm' })}
            >
              Kelola
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {(warta.data ?? []).slice(0, 4).map((w) => (
              <div
                key={w.id}
                className="rounded-xl bg-sand/60 p-3"
              >
                <p className="text-sm font-medium">{w.judul}</p>
                <p className="text-xs text-muted-foreground">
                  {fmtDate(w.tanggal)} {w.pdf_url && '· PDF'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
