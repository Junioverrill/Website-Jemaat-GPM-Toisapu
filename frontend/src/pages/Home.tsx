import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, BookOpen, CalendarClock, Church, FileText, MapPin, Users } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { AnimatedNumber, Countdown, EmptyState, Reveal, Skeleton } from '@/components/common';
import { BeritaCard, JadwalCard } from '@/components/public/cards';
import { IMAGES, SEKTOR_DEFAULT } from '@/lib/constants';
import { fmtDate, fmtJam, jadwalDate, notFinished } from '@/lib/format';
import { useList, useProfile, useStats } from '@/lib/hooks';
import type { Berita, Jadwal, Pengurus, Warta } from '@/lib/types';
import { cn } from '@/lib/utils';

export default function Home() {
  const profile = useProfile();
  const stats = useStats();
  const jadwal = useList<Jadwal>('jadwal', { upcoming: true, limit: 12 });
  const warta = useList<Warta>('warta', { limit: 3 });
  const berita = useList<Berita>('berita', { limit: 3 });
  const pengurus = useList<Pengurus>('pengurus');

  const p = profile.isError ? undefined : profile.data;
  const s = stats.isError ? undefined : stats.data;
  const jadwalList = jadwal.isError ? [] : (jadwal.data ?? []).filter(notFinished);
  const next = jadwalList[0];
  const latestWarta = warta.isError ? undefined : warta.data?.[0];
  const beritaList = berita.isError ? [] : (berita.data ?? []);

  const statItems = [
    { label: 'Jumlah Anggota', value: s?.total_jiwa ?? 0, icon: Users },
    { label: 'Kepala Keluarga', value: s?.total_kk ?? 0, icon: Church },
    { label: 'Sektor Pelayanan', value: Math.max(SEKTOR_DEFAULT.length, s?.sektor.length ?? 0), icon: MapPin },
    { label: 'Pengurus Majelis', value: pengurus.isError ? 0 : (pengurus.data?.length ?? 0), icon: BookOpen },
  ];

  return (
    <div>
      {/* HERO */}
      <section
        className="relative -mt-[68px] overflow-hidden pt-[68px]"
        data-testid="home-hero"
      >
        <img
          src={IMAGES.dalamGereja}
          alt="Ibadah di dalam gedung gereja Jemaat GPM Toisapu"
          className="absolute inset-0 size-full object-cover animate-ken-burns"
        />
        <div className="absolute inset-0 bg-[linear-gradient(100deg,rgba(20,16,13,0.9)_0%,rgba(35,27,22,0.72)_55%,rgba(35,27,22,0.35)_100%)]" />
        <div className="grain absolute inset-0" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 pb-28 pt-16 sm:px-6 md:pt-24 lg:grid-cols-12 lg:px-8 lg:pb-36">
          <div className="lg:col-span-7">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="eyebrow text-ochre"
            >
              Gereja Protestan Maluku · {p?.klasis || 'Jemaat Toisapu'}
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08, duration: 0.6 }}
              className="mt-4 text-[2.6rem] font-semibold leading-[1.05] text-white sm:text-6xl"
              data-testid="home-hero-title"
            >
              Selamat Datang di <span className="italic text-ochre">{p?.nama || 'Jemaat GPM Toisapu'}</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16, duration: 0.6 }}
              className="mt-5 max-w-xl text-lg leading-relaxed text-[#E2D9CE]"
            >
              {p?.tagline || 'Bertumbuh dalam iman, bersekutu dalam kasih, melayani dalam pengharapan.'}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.24, duration: 0.6 }}
              className="mt-8 flex flex-wrap gap-3"
            >
              <Link
                to="/jadwal"
                data-testid="hero-jadwal-button"
                className={cn(buttonVariants({ size: 'lg' }), 'h-12 rounded-full px-6')}
              >
                Jadwal Ibadah <ArrowRight className="size-4" />
              </Link>
              <Link
                to="/profil"
                data-testid="hero-profil-button"
                className="inline-flex h-12 items-center rounded-full border border-white/30 bg-white/10 px-6 text-sm font-medium text-white backdrop-blur transition-colors hover:bg-white/20"
              >
                Kenali Jemaat Kami
              </Link>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.7 }}
            className="lg:col-span-5 lg:pt-6"
          >
            <div
              className="animate-float-slow rounded-3xl border border-white/15 bg-white/10 p-6 text-white shadow-2xl backdrop-blur-xl"
              data-testid="next-ibadah-card"
            >
              <div className="flex items-center justify-between">
                <p className="eyebrow text-[#E2D9CE]">Ibadah Terdekat</p>
                <span className="flex items-center gap-2 text-xs text-[#E2D9CE]">
                  <span className="size-2 rounded-full bg-[#8FBF9F] animate-pulse-ring" /> Live
                </span>
              </div>
              {next ? (
                <>
                  <p
                    className="mt-3 font-heading text-2xl font-semibold"
                    data-testid="next-ibadah-title"
                  >
                    {next.judul}
                  </p>
                  <p className="mt-1 text-sm text-[#E2D9CE]">
                    {fmtDate(next.tanggal)} · {fmtJam(next.jam)}
                  </p>
                  {next.tempat && <p className="mt-1 text-sm text-[#E2D9CE]">{next.tempat}</p>}
                  <div className="mt-5">
                    <Countdown
                      target={jadwalDate(next)}
                      dark
                      testId="next-ibadah-countdown"
                    />
                  </div>
                </>
              ) : jadwal.isLoading ? (
                <div className="mt-4 space-y-3">
                  <div className="h-6 w-3/4 rounded bg-white/15" />
                  <div className="h-14 rounded-xl bg-white/10" />
                </div>
              ) : (
                <p className="mt-4 text-sm text-[#E2D9CE]">Jadwal ibadah akan segera diumumkan.</p>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* STATS STRIP */}
      <section className="relative z-10 mx-auto -mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-border bg-border shadow-[0_20px_50px_rgba(36,31,26,0.08)] md:grid-cols-4"
          data-testid="home-stats"
        >
          {statItems.map((it, i) => (
            <Reveal
              key={it.label}
              delay={i * 0.06}
              className="bg-white p-5 sm:p-7"
            >
              <it.icon className="size-5 text-terracotta" />
              <AnimatedNumber
                value={it.value}
                className="mt-3 block font-heading text-3xl font-semibold sm:text-4xl"
                testId={`home-stat-${i}`}
              />
              <p className="mt-1 text-sm text-muted-foreground">{it.label}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* JADWAL + WARTA BENTO */}
      <section className="mx-auto mt-20 grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <Reveal className="lg:col-span-7">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-terracotta">Pekan Ini</p>
              <h2 className="mt-2 text-3xl font-semibold">Jadwal Ibadah</h2>
            </div>
            <Link
              to="/jadwal"
              className="text-sm font-semibold text-terracotta hover:underline"
              data-testid="home-all-jadwal-link"
            >
              Semua jadwal →
            </Link>
          </div>
          <div
            className="mt-6 space-y-3"
            data-testid="home-jadwal-list"
          >
            {jadwal.isLoading ? (
              [0, 1, 2].map((i) => (
                <Skeleton
                  key={i}
                  className="h-24"
                />
              ))
            ) : jadwalList.length === 0 ? (
              <EmptyState title="Belum ada jadwal mendatang" />
            ) : (
              jadwalList.slice(0, 4).map((j, i) => (
                <JadwalCard
                  key={j.id}
                  j={j}
                  highlight={i === 0}
                />
              ))
            )}
          </div>
        </Reveal>

        <Reveal
          delay={0.1}
          className="lg:col-span-5"
        >
          <div
            className="flex h-full flex-col overflow-hidden rounded-3xl bg-sage text-white"
            data-testid="home-warta-card"
          >
            <div className="relative h-44 overflow-hidden">
              <img
                src={IMAGES.persekutuan}
                alt=""
                className="size-full object-cover opacity-70"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-sage to-transparent" />
              <span className="absolute left-6 top-6 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
                <FileText className="size-3.5" /> Warta Jemaat Terkini
              </span>
            </div>
            <div className="flex flex-1 flex-col p-6 pt-2">
              {latestWarta ? (
                <>
                  <p className="text-sm text-white/75">{fmtDate(latestWarta.tanggal)}</p>
                  <p className="mt-2 font-heading text-2xl font-semibold leading-snug">{latestWarta.judul}</p>
                  <p className="mt-3 line-clamp-3 text-sm text-white/80">{latestWarta.ringkasan}</p>
                  <div className="mt-auto flex flex-wrap gap-3 pt-6">
                    <Link
                      to={`/warta/${latestWarta.id}`}
                      data-testid="home-read-warta-button"
                      className="inline-flex h-11 items-center rounded-full bg-white px-5 text-sm font-semibold text-sage transition-transform hover:-translate-y-0.5"
                    >
                      Baca Warta
                    </Link>
                    {latestWarta.pdf_url && (
                      <a
                        href={latestWarta.pdf_url}
                        target="_blank"
                        rel="noreferrer"
                        data-testid="home-warta-pdf-link"
                        className="inline-flex h-11 items-center gap-2 rounded-full border border-white/40 px-5 text-sm font-semibold transition-colors hover:bg-white/10"
                      >
                        <FileText className="size-4" /> PDF
                      </a>
                    )}
                  </div>
                </>
              ) : (
                <p className="mt-4 text-sm text-white/80">{warta.isLoading ? 'Memuat warta…' : 'Warta jemaat belum tersedia.'}</p>
              )}
            </div>
          </div>
        </Reveal>
      </section>

      {/* AYAT TEMA */}
      {p?.ayat_tema && (
        <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-sand px-6 py-12 sm:px-14">
              <span className="pointer-events-none absolute -left-2 -top-10 font-heading text-[180px] leading-none text-terracotta/10">“</span>
              <p className="eyebrow text-terracotta">Ayat Tema Jemaat</p>
              <p
                className="relative mt-4 max-w-4xl font-heading text-2xl italic leading-relaxed text-foreground sm:text-3xl"
                data-testid="home-ayat-tema"
              >
                {p.ayat_tema}
              </p>
            </div>
          </Reveal>
        </section>
      )}

      {/* BERITA */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-terracotta">Kabar Jemaat</p>
            <h2 className="mt-2 text-3xl font-semibold">Berita Kegiatan Terbaru</h2>
          </div>
          <Link
            to="/berita"
            className="text-sm font-semibold text-terracotta hover:underline"
            data-testid="home-all-berita-link"
          >
            Semua berita →
          </Link>
        </div>
        <div
          className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
          data-testid="home-berita-list"
        >
          {berita.isLoading ? (
            [0, 1, 2].map((i) => (
              <Skeleton
                key={i}
                className="h-80"
              />
            ))
          ) : beritaList.length === 0 ? (
            <div className="md:col-span-3">
              <EmptyState title="Belum ada berita" />
            </div>
          ) : (
            beritaList.map((b, i) => (
              <Reveal
                key={b.id}
                delay={i * 0.08}
              >
                <BeritaCard b={b} />
              </Reveal>
            ))
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="grid items-center gap-8 overflow-hidden rounded-3xl border border-border bg-white p-8 sm:p-12 md:grid-cols-2">
            <div>
              <CalendarClock className="size-8 text-terracotta" />
              <h2 className="mt-4 text-3xl font-semibold">Mari Bersekutu Bersama Kami</h2>
              <p className="mt-3 text-muted-foreground">Ibadah Minggu, ibadah sektor, dan pelayanan wadah terbuka bagi seluruh warga jemaat dan tamu yang rindu beribadah.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/majelis"
                  className={cn(buttonVariants({ variant: 'outline' }), 'h-11 rounded-full px-5')}
                  data-testid="cta-majelis-link"
                >
                  Struktur Majelis
                </Link>
                <Link
                  to="/statistik"
                  className={cn(buttonVariants(), 'h-11 rounded-full px-5')}
                  data-testid="cta-statistik-link"
                >
                  Data Jemaat
                </Link>
              </div>
            </div>
            <img
              src={p?.foto_url || IMAGES.gedungToisapu}
              alt="Gedung gereja Jemaat GPM Toisapu"
              className="h-64 w-full rounded-2xl object-cover md:h-80"
              loading="lazy"
            />
          </div>
        </Reveal>
      </section>
    </div>
  );
}
