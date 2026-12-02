import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Droplets, Home as HomeIcon, Lock, User, UserRound, Users, BookOpenCheck } from 'lucide-react';
import PageHero from '@/components/public/PageHero';
import { AnimatedNumber, FilterPills, Reveal, Skeleton } from '@/components/common';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { fmtNum } from '@/lib/format';
import { useStats } from '@/lib/hooks';

const tooltipStyle = {
  borderRadius: 12,
  border: '1px solid #E8E2D9',
  background: '#FFFFFF',
  boxShadow: '0 10px 24px rgba(36,31,26,0.08)',
  fontSize: 13,
};

type Metric = 'jiwa' | 'kk' | 'gender';

export default function Statistik() {
  const stats = useStats();
  const s = stats.isError ? undefined : stats.data;
  const [metric, setMetric] = useState<Metric>('jiwa');

  const cards = [
    { label: 'Jumlah Anggota', value: s?.total_jiwa ?? 0, icon: Users, tone: 'bg-[#FBEAE2] text-terracotta' },
    { label: 'Kepala Keluarga', value: s?.total_kk ?? 0, icon: HomeIcon, tone: 'bg-[#E8ECE1] text-sage' },
    { label: 'Laki-laki', value: s?.laki ?? 0, icon: User, tone: 'bg-[#FEF3D6] text-[#7C5205]' },
    { label: 'Perempuan', value: s?.perempuan ?? 0, icon: UserRound, tone: 'bg-[#FBEAE2] text-terracotta' },
    { label: 'Sudah Baptis', value: s?.baptis ?? 0, icon: Droplets, tone: 'bg-[#E8ECE1] text-sage' },
    { label: 'Sudah Sidi', value: s?.sidi ?? 0, icon: BookOpenCheck, tone: 'bg-[#FEF3D6] text-[#7C5205]' },
  ];

  const gender = [
    { name: 'Laki-laki', value: s?.laki ?? 0, color: '#964F2D' },
    { name: 'Perempuan', value: s?.perempuan ?? 0, color: '#3B5A45' },
  ];

  return (
    <div>
      <PageHero
        eyebrow="Data Jemaat"
        title="Statistik Warga Jemaat"
        description="Ringkasan jumlah warga, kepala keluarga, dan sebaran per sektor pelayanan Jemaat GPM Toisapu."
      >
        <p
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-medium text-muted-foreground shadow-sm"
          data-testid="stat-updated-note"
        >
          <Lock className="size-3.5 text-sage" /> Data berupa jumlah per sektor dari sekretariat jemaat, tanpa data pribadi.
          {s?.diperbarui && ` Diperbarui ${new Date(s.diperbarui).toLocaleDateString('id-ID', { dateStyle: 'long' })}.`}
        </p>
      </PageHero>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6"
          data-testid="stat-cards"
        >
          {cards.map((c, i) => (
            <Reveal
              key={c.label}
              delay={i * 0.05}
            >
              <div className="lift rounded-2xl border border-border bg-white p-5">
                <span className={`flex size-10 items-center justify-center rounded-xl ${c.tone}`}>
                  <c.icon className="size-5" />
                </span>
                {stats.isLoading ? (
                  <Skeleton className="mt-4 h-9 w-20" />
                ) : (
                  <AnimatedNumber
                    value={c.value}
                    className="mt-4 block font-heading text-3xl font-semibold"
                    testId={`stat-card-value-${i}`}
                  />
                )}
                <p className="mt-1 text-sm text-muted-foreground">{c.label}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <Reveal className="lg:col-span-8">
            <div
              className="rounded-3xl border border-border bg-white p-5 sm:p-7"
              data-testid="chart-sektor"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-semibold">Sebaran per Sektor</h2>
                  <p className="text-sm text-muted-foreground">Pilih data untuk ditampilkan</p>
                </div>
                <FilterPills
                  layoutId="metric-pill"
                  testPrefix="chart-metric"
                  value={metric}
                  onChange={(v) => setMetric(v as Metric)}
                  options={[
                    { value: 'jiwa', label: 'Jiwa' },
                    { value: 'kk', label: 'KK' },
                    { value: 'gender', label: 'L / P' },
                  ]}
                />
              </div>
              <div className="mt-6 h-[320px]">
                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >
                  <BarChart
                    data={s?.sektor ?? []}
                    margin={{ left: -16, right: 8 }}
                  >
                    <CartesianGrid
                      vertical={false}
                      stroke="#EFE8DD"
                    />
                    <XAxis
                      dataKey="sektor"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: '#6E6258', fontSize: 12 }}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: '#6E6258', fontSize: 12 }}
                    />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      cursor={{ fill: '#F5EFE6' }}
                    />
                    {metric === 'jiwa' && (
                      <Bar
                        dataKey="jiwa"
                        name="Jiwa"
                        fill="#964F2D"
                        radius={[8, 8, 0, 0]}
                      />
                    )}
                    {metric === 'kk' && (
                      <Bar
                        dataKey="kk"
                        name="Kepala Keluarga"
                        fill="#3B5A45"
                        radius={[8, 8, 0, 0]}
                      />
                    )}
                    {metric === 'gender' && (
                      <Bar
                        dataKey="laki"
                        name="Laki-laki"
                        fill="#964F2D"
                        radius={[8, 8, 0, 0]}
                      />
                    )}
                    {metric === 'gender' && (
                      <Bar
                        dataKey="perempuan"
                        name="Perempuan"
                        fill="#3B5A45"
                        radius={[8, 8, 0, 0]}
                      />
                    )}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </Reveal>

          <Reveal
            delay={0.08}
            className="lg:col-span-4"
          >
            <div
              className="h-full rounded-3xl border border-border bg-white p-5 sm:p-7"
              data-testid="chart-gender"
            >
              <h2 className="text-2xl font-semibold">Jenis Kelamin</h2>
              <div className="relative mt-2 h-[240px]">
                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >
                  <PieChart>
                    <Pie
                      data={gender}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={62}
                      outerRadius={96}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {gender.map((g) => (
                        <Cell
                          key={g.name}
                          fill={g.color}
                        />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-heading text-3xl font-semibold">{fmtNum(s?.total_jiwa ?? 0)}</span>
                  <span className="text-xs text-muted-foreground">jiwa</span>
                </div>
              </div>
              <div className="mt-2 space-y-2">
                {gender.map((g) => (
                  <div
                    key={g.name}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="size-3 rounded-full"
                        style={{ background: g.color }}
                      />
                      {g.name}
                    </span>
                    <span className="font-semibold">
                      {fmtNum(g.value)} <span className="font-normal text-muted-foreground">({s?.total_jiwa ? Math.round((g.value / s.total_jiwa) * 100) : 0}%)</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-5">
            <div
              className="h-full rounded-3xl border border-border bg-white p-5 sm:p-7"
              data-testid="chart-usia"
            >
              <h2 className="text-2xl font-semibold">Kelompok Usia</h2>
              <div className="mt-4 h-[280px]">
                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >
                  <BarChart
                    data={s?.usia ?? []}
                    layout="vertical"
                    margin={{ left: 10, right: 16 }}
                  >
                    <CartesianGrid
                      horizontal={false}
                      stroke="#EFE8DD"
                    />
                    <XAxis
                      type="number"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: '#6E6258', fontSize: 12 }}
                    />
                    <YAxis
                      type="category"
                      dataKey="kelompok"
                      width={110}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: '#4A3F36', fontSize: 12 }}
                    />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      cursor={{ fill: '#F5EFE6' }}
                    />
                    <Bar
                      dataKey="jumlah"
                      name="Jiwa"
                      radius={[0, 8, 8, 0]}
                    >
                      {(s?.usia ?? []).map((_, i) => (
                        <Cell
                          key={i}
                          fill={['#DDA15E', '#C27845', '#964F2D', '#3B5A45', '#6E6258'][i % 5]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </Reveal>

          <Reveal
            delay={0.08}
            className="lg:col-span-7"
          >
            <div
              className="h-full rounded-3xl border border-border bg-white p-5 sm:p-7"
              data-testid="table-sektor"
            >
              <h2 className="text-2xl font-semibold">Rekap per Sektor</h2>
              <Table className="mt-4">
                <TableHeader>
                  <TableRow>
                    <TableHead>Sektor</TableHead>
                    <TableHead className="text-right">KK</TableHead>
                    <TableHead className="text-right">L</TableHead>
                    <TableHead className="text-right">P</TableHead>
                    <TableHead className="text-right">Jiwa</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(s?.sektor ?? []).map((r) => (
                    <TableRow key={r.sektor}>
                      <TableCell className="font-medium">{r.sektor}</TableCell>
                      <TableCell className="text-right">{fmtNum(r.kk)}</TableCell>
                      <TableCell className="text-right">{fmtNum(r.laki)}</TableCell>
                      <TableCell className="text-right">{fmtNum(r.perempuan)}</TableCell>
                      <TableCell className="text-right font-semibold">{fmtNum(r.jiwa)}</TableCell>
                    </TableRow>
                  ))}
                  {s && (
                    <TableRow className="bg-sand/60 font-semibold">
                      <TableCell>Total</TableCell>
                      <TableCell className="text-right">{fmtNum(s.total_kk)}</TableCell>
                      <TableCell className="text-right">{fmtNum(s.laki)}</TableCell>
                      <TableCell className="text-right">{fmtNum(s.perempuan)}</TableCell>
                      <TableCell className="text-right">{fmtNum(s.total_jiwa)}</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
