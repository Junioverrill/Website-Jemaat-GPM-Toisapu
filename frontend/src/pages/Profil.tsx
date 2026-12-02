import { motion } from 'motion/react';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { Reveal, Skeleton } from '@/components/common';
import { IMAGES } from '@/lib/constants';
import { paragraphs } from '@/lib/format';
import { useProfile } from '@/lib/hooks';

export default function Profil() {
  const profile = useProfile();
  const p = profile.isError ? undefined : profile.data;
  const mapQuery = encodeURIComponent(p?.alamat || 'Toisapu, Ambon, Maluku');
  const foto = p?.foto_url || IMAGES.gedungToisapu;

  return (
    <div>
      {/* Hero: photo shown whole at its natural ratio (no crop, never upscaled past its native width) */}
      <section
        className="relative overflow-hidden bg-[radial-gradient(ellipse_at_top_left,#F2EBE0_0%,#FAF7F2_65%)]"
        data-testid="page-hero"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-14 pt-12 sm:px-6 md:pt-16 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="eyebrow text-terracotta"
            >
              Profil Jemaat
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06 }}
              className="mt-3 text-4xl font-semibold leading-[1.1] sm:text-5xl"
              data-testid="page-title"
            >
              {p?.nama || 'Jemaat GPM Toisapu'}
            </motion.h1>
            {p?.tagline && (
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12 }}
                className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground"
              >
                {p.tagline}
              </motion.p>
            )}
            {p?.klasis && <p className="mt-4 text-sm font-medium text-sage">{p.klasis}</p>}
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 lg:justify-self-end"
          >
            <figure className="relative w-full max-w-[714px] rounded-[28px] border border-border bg-white p-2 shadow-[0_24px_60px_rgba(36,31,26,0.12)]">
              <img
                src={foto}
                alt="Gedung gereja Jemaat GPM Toisapu"
                className="block h-auto w-full rounded-[22px]"
                data-testid="profil-foto-gereja"
              />
              <span className="absolute -bottom-3 left-6 rounded-full bg-terracotta px-4 py-1.5 text-xs font-semibold text-white shadow-md">Gedung Gereja Jemaat GPM Toisapu</span>
            </figure>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto mt-6 grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-7">
          <Reveal>
            <p className="eyebrow text-terracotta">Sejarah Singkat</p>
            <h2 className="mt-2 text-3xl font-semibold">Perjalanan Iman Jemaat</h2>
          </Reveal>
          <div
            className="prose-warm mt-6 text-[17px]"
            data-testid="profil-sejarah"
          >
            {profile.isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-5" />
                <Skeleton className="h-5 w-5/6" />
                <Skeleton className="h-5 w-4/6" />
              </div>
            ) : (
              paragraphs(p?.sejarah || 'Sejarah jemaat akan segera ditambahkan.').map((para, i) => (
                <Reveal
                  key={i}
                  delay={i * 0.05}
                >
                  <p className={i === 0 ? 'first-letter:float-left first-letter:mr-2 first-letter:font-heading first-letter:text-6xl first-letter:leading-[0.9] first-letter:text-terracotta' : ''}>{para}</p>
                </Reveal>
              ))
            )}
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="space-y-5 lg:sticky lg:top-24">
            {/* <Reveal>
              <div className="relative overflow-hidden rounded-3xl bg-sage p-8 text-white" data-testid="profil-visi">
                <span className="pointer-events-none absolute -right-4 -top-12 font-heading text-[160px] leading-none text-white/10">“</span>
                <p className="eyebrow text-[#CFE1D3]">Visi</p>
                <p className="mt-3 font-heading text-2xl italic leading-relaxed">{p?.visi || "—"}</p>
              </div>
            </Reveal> */}
            <Reveal delay={0.08}>
              <div
                className="rounded-3xl border border-border bg-white p-6"
                data-testid="profil-kontak"
              >
                <p className="eyebrow text-terracotta">Sekretariat</p>
                <div className="mt-4 space-y-3 text-sm">
                  <p className="flex gap-3">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-terracotta" />
                    {p?.alamat || '—'}
                  </p>
                  {p?.telepon && (
                    <p className="flex gap-3">
                      <Phone className="mt-0.5 size-4 shrink-0 text-terracotta" />
                      {p.telepon}
                    </p>
                  )}
                  {p?.email && (
                    <p className="flex gap-3">
                      <Mail className="mt-0.5 size-4 shrink-0 text-terracotta" />
                      {p.email}
                    </p>
                  )}
                  {p?.jam_kantor && (
                    <p className="flex gap-3">
                      <Clock className="mt-0.5 size-4 shrink-0 text-terracotta" />
                      {p.jam_kantor}
                    </p>
                  )}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <p className="eyebrow text-terracotta">Lokasi</p>
          <h2 className="mt-2 text-3xl font-semibold">Temukan Kami</h2>
          <div className="mt-6 overflow-hidden rounded-3xl border border-border bg-white">
            <iframe
              title="Peta lokasi jemaat"
              data-testid="profil-map"
              src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
              className="h-[360px] w-full"
              loading="lazy"
            />
          </div>
        </Reveal>
      </section>
    </div>
  );
}
