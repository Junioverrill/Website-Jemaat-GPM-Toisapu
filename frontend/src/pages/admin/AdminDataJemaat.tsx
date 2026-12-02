import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Loader2, Lock, RotateCcw, Save } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AdminHeader } from '@/components/admin/fields';
import { Skeleton } from '@/components/common';
import { apiGet, apiPut, errorMessage } from '@/lib/api';
import { USIA_FIELDS } from '@/lib/constants';
import { fmtNum } from '@/lib/format';
import type { SektorData, SektorDataIn, SektorDataSave } from '@/lib/types';
import { cn } from '@/lib/utils';

type NumKey = Exclude<keyof SektorDataIn, 'sektor'>;

const BASE_FIELDS: { key: NumKey; label: string }[] = [
  { key: 'kk', label: 'KK' },
  { key: 'laki', label: 'Laki-laki' },
  { key: 'perempuan', label: 'Perempuan' },
  { key: 'baptis', label: 'Baptis' },
  { key: 'sidi', label: 'Sidi' },
];
const ALL_FIELDS: { key: NumKey; label: string; hint?: string }[] = [...BASE_FIELDS, ...USIA_FIELDS.map((u) => ({ key: u.key as NumKey, label: u.label, hint: u.hint }))];

const jiwa = (r: SektorDataIn) => r.laki + r.perempuan;
const usiaTotal = (r: SektorDataIn) => USIA_FIELDS.reduce((s, u) => s + r[u.key as NumKey], 0);

function problems(r: SektorDataIn): string[] {
  const out: string[] = [];
  if (r.baptis > jiwa(r) || r.sidi > jiwa(r)) out.push('Baptis/sidi melebihi jumlah jiwa');
  if (usiaTotal(r) > jiwa(r)) out.push('Total kelompok usia melebihi jumlah jiwa');
  return out;
}

function strip(d: SektorData): SektorDataIn {
  const { diperbarui: _d, ...rest } = d;
  return rest;
}

function NumInput({ value, onChange, testId, invalid }: { value: number; onChange: (n: number) => void; testId: string; invalid?: boolean }) {
  return (
    <Input
      type="number"
      inputMode="numeric"
      min={0}
      value={value === 0 ? '' : value}
      placeholder="0"
      onChange={(e) => onChange(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
      onFocus={(e) => e.target.select()}
      className={cn('h-9 w-full min-w-16 text-right tabular-nums', invalid && 'border-destructive ring-1 ring-destructive/30')}
      data-testid={testId}
    />
  );
}

function DataForm({ initial }: { initial: SektorData[] }) {
  const qc = useQueryClient();
  const [rows, setRows] = useState<SektorDataIn[]>(() => initial.map(strip));
  const dirty = JSON.stringify(rows) !== JSON.stringify(initial.map(strip));
  const totals = useMemo(() => {
    const t = Object.fromEntries(ALL_FIELDS.map((f) => [f.key, 0])) as Record<NumKey, number>;
    rows.forEach((r) => ALL_FIELDS.forEach((f) => (t[f.key] += r[f.key])));
    return t;
  }, [rows]);
  const hasProblem = rows.some((r) => problems(r).length > 0);
  const lastUpdate = initial
    .map((d) => d.diperbarui)
    .filter(Boolean)
    .sort()
    .pop();

  const save = useMutation({
    mutationFn: (body: SektorDataSave) => apiPut<SektorData[]>('/sektor-data', body),
    onSuccess: (data) => {
      toast.success('Data jemaat disimpan');
      qc.setQueryData(['sektor-data'], data);
      qc.invalidateQueries({ queryKey: ['stats'] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const set = (i: number, key: NumKey, v: number) => setRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, [key]: v } : r)));
  const slug = (s: string) => s.toLowerCase();

  return (
    <div className="space-y-5">
      <div
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
        data-testid="data-jemaat-summary"
      >
        {[
          { label: 'Jumlah Anggota', value: totals.laki + totals.perempuan, id: 'jiwa' },
          { label: 'Kepala Keluarga', value: totals.kk, id: 'kk' },
          { label: 'Laki-laki', value: totals.laki, id: 'laki' },
          { label: 'Perempuan', value: totals.perempuan, id: 'perempuan' },
        ].map((c) => (
          <div
            key={c.id}
            className="rounded-2xl border border-border bg-white px-4 py-3"
          >
            <p className="text-xs text-muted-foreground">{c.label}</p>
            <p
              className="font-heading text-2xl font-semibold"
              data-testid={`data-jemaat-total-${c.id}`}
            >
              {fmtNum(c.value)}
            </p>
          </div>
        ))}
      </div>

      <div className="flex items-start gap-3 rounded-2xl bg-[#E8ECE1] px-4 py-3 text-sm text-[#2D472C]">
        <Lock className="mt-0.5 size-4 shrink-0" />
        <p>Hanya jumlah per sektor yang disimpan — tidak ada nama, NIK, atau No. KK. Jumlah jiwa dihitung otomatis dari laki-laki + perempuan.</p>
      </div>

      {/* Desktop: one editable table */}
      <div className="hidden overflow-x-auto rounded-2xl border border-border bg-white lg:block">
        <Table data-testid="data-jemaat-table">
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-28">Sektor</TableHead>
              {BASE_FIELDS.slice(0, 3).map((f) => (
                <TableHead
                  key={f.key}
                  className="text-right"
                >
                  {f.label}
                </TableHead>
              ))}
              <TableHead className="bg-sand/60 text-right">Jiwa</TableHead>
              {BASE_FIELDS.slice(3).map((f) => (
                <TableHead
                  key={f.key}
                  className="text-right"
                >
                  {f.label}
                </TableHead>
              ))}
              {USIA_FIELDS.map((u) => (
                <TableHead
                  key={u.key}
                  className="text-right"
                >
                  {u.label}
                  <span className="block text-[10px] font-normal text-muted-foreground">{u.hint}</span>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r, i) => {
              const bad = problems(r);
              return (
                <TableRow
                  key={r.sektor}
                  data-testid={`data-jemaat-row-${slug(r.sektor)}`}
                >
                  <TableCell className="font-medium">
                    {r.sektor}
                    {bad.length > 0 && (
                      <AlertTriangle
                        className="ml-1.5 inline size-3.5 text-destructive"
                        aria-label={bad.join(', ')}
                      />
                    )}
                  </TableCell>
                  {BASE_FIELDS.slice(0, 3).map((f) => (
                    <TableCell
                      key={f.key}
                      className="p-1.5"
                    >
                      <NumInput
                        value={r[f.key]}
                        onChange={(v) => set(i, f.key, v)}
                        testId={`data-jemaat-${slug(r.sektor)}-${f.key}`}
                      />
                    </TableCell>
                  ))}
                  <TableCell
                    className="bg-sand/40 text-right font-semibold tabular-nums"
                    data-testid={`data-jemaat-${slug(r.sektor)}-jiwa`}
                  >
                    {fmtNum(jiwa(r))}
                  </TableCell>
                  {BASE_FIELDS.slice(3).map((f) => (
                    <TableCell
                      key={f.key}
                      className="p-1.5"
                    >
                      <NumInput
                        value={r[f.key]}
                        invalid={r[f.key] > jiwa(r)}
                        onChange={(v) => set(i, f.key, v)}
                        testId={`data-jemaat-${slug(r.sektor)}-${f.key}`}
                      />
                    </TableCell>
                  ))}
                  {USIA_FIELDS.map((u) => (
                    <TableCell
                      key={u.key}
                      className="p-1.5"
                    >
                      <NumInput
                        value={r[u.key as NumKey]}
                        invalid={usiaTotal(r) > jiwa(r)}
                        onChange={(v) => set(i, u.key as NumKey, v)}
                        testId={`data-jemaat-${slug(r.sektor)}-${u.key}`}
                      />
                    </TableCell>
                  ))}
                </TableRow>
              );
            })}
          </TableBody>
          <TableFooter>
            <TableRow className="font-semibold">
              <TableCell>Total</TableCell>
              {BASE_FIELDS.slice(0, 3).map((f) => (
                <TableCell
                  key={f.key}
                  className="text-right tabular-nums"
                >
                  {fmtNum(totals[f.key])}
                </TableCell>
              ))}
              <TableCell className="text-right tabular-nums">{fmtNum(totals.laki + totals.perempuan)}</TableCell>
              {[...BASE_FIELDS.slice(3), ...USIA_FIELDS.map((u) => ({ key: u.key as NumKey }))].map((f) => (
                <TableCell
                  key={f.key}
                  className="text-right tabular-nums"
                >
                  {fmtNum(totals[f.key])}
                </TableCell>
              ))}
            </TableRow>
          </TableFooter>
        </Table>
      </div>

      {/* Mobile / tablet: one card per sektor */}
      <div className="grid gap-4 md:grid-cols-2 lg:hidden">
        {rows.map((r, i) => {
          const bad = problems(r);
          return (
            <div
              key={r.sektor}
              className="rounded-2xl border border-border bg-white p-4"
              data-testid={`data-jemaat-card-${slug(r.sektor)}`}
            >
              <div className="flex items-center justify-between">
                <p className="font-heading text-lg font-semibold">Sektor {r.sektor}</p>
                <span className="rounded-full bg-sand px-3 py-1 text-xs font-semibold">{fmtNum(jiwa(r))} jiwa</span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {ALL_FIELDS.map((f) => (
                  <label
                    key={f.key}
                    className="space-y-1 text-xs text-muted-foreground"
                  >
                    <span>
                      {f.label}
                      {f.hint && <span className="opacity-70"> ({f.hint})</span>}
                    </span>
                    <NumInput
                      value={r[f.key]}
                      onChange={(v) => set(i, f.key, v)}
                      testId={`data-jemaat-m-${slug(r.sektor)}-${f.key}`}
                    />
                  </label>
                ))}
              </div>
              {bad.length > 0 && <p className="mt-2 text-xs text-destructive">{bad.join(' · ')}</p>}
            </div>
          );
        })}
      </div>

      <div className="sticky bottom-4 z-20 flex flex-col gap-3 rounded-2xl border border-border bg-white/90 p-4 shadow-lg backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <p
          className="text-sm text-muted-foreground"
          data-testid="data-jemaat-status"
        >
          {hasProblem ? (
            <span className="text-destructive">Periksa kembali angka yang ditandai merah.</span>
          ) : dirty ? (
            'Ada perubahan yang belum disimpan.'
          ) : lastUpdate ? (
            `Terakhir diperbarui ${new Date(lastUpdate).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })}`
          ) : (
            'Belum ada data. Isi jumlah per sektor lalu simpan.'
          )}
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            disabled={!dirty || save.isPending}
            onClick={() => setRows(initial.map(strip))}
            data-testid="data-jemaat-reset-button"
          >
            <RotateCcw className="size-4" /> Batalkan
          </Button>
          <Button
            disabled={!dirty || hasProblem || save.isPending}
            onClick={() => save.mutate({ items: rows })}
            data-testid="data-jemaat-save-button"
          >
            {save.isPending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} Simpan Data
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function AdminDataJemaat() {
  const q = useQuery({ queryKey: ['sektor-data'], queryFn: () => apiGet<SektorData[]>('/sektor-data') });
  return (
    <div className="space-y-6">
      <AdminHeader
        title="Data Jemaat per Sektor"
        description="Isi jumlah KK, jiwa, baptis, sidi, dan kelompok usia untuk setiap sektor."
      />
      {q.isLoading && <Skeleton className="h-96" />}
      {q.isError && <p className="text-sm text-destructive">Gagal memuat data.</p>}
      {q.data && (
        <DataForm
          key={q.dataUpdatedAt}
          initial={q.data}
        />
      )}
    </div>
  );
}
