import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/common';
import { AdminHeader, UploadField } from '@/components/admin/fields';
import { apiPut, errorMessage } from '@/lib/api';
import { useProfile } from '@/lib/hooks';
import type { Profile } from '@/lib/types';

type TextKey = Exclude<keyof Profile, 'misi' | 'foto_url'>;

const TEXT_FIELDS: { key: TextKey; label: string; area?: boolean; rows?: number }[] = [
  { key: 'nama', label: 'Nama Jemaat' },
  { key: 'klasis', label: 'Klasis' },
  { key: 'tagline', label: 'Slogan / Tagline', area: true, rows: 2 },
  { key: 'ayat_tema', label: 'Ayat Tema', area: true, rows: 2 },
  // { key: "visi", label: "Visi", area: true, rows: 3 },
  { key: 'sejarah', label: 'Sejarah Jemaat (pisahkan paragraf dengan baris kosong)', area: true, rows: 10 },
  { key: 'alamat', label: 'Alamat' },
  { key: 'telepon', label: 'Telepon' },
  { key: 'email', label: 'Email' },
  { key: 'jam_kantor', label: 'Jam Kantor Sekretariat' },
];

function ProfilForm({ initial }: { initial: Profile }) {
  const qc = useQueryClient();
  const [form, setForm] = useState<Profile>(initial);

  const save = useMutation({
    mutationFn: (body: Profile) => apiPut<Profile>('/profile', body),
    onSuccess: () => {
      toast.success('Profil jemaat disimpan');
      qc.invalidateQueries({ queryKey: ['profile'] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  return (
    <form
      className="grid gap-6 lg:grid-cols-3"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate(form);
      }}
      data-testid="profil-form"
    >
      <div className="grid gap-4 rounded-2xl border border-border bg-white p-6 sm:grid-cols-2 lg:col-span-2">
        {TEXT_FIELDS.map((f) => (
          <div
            key={f.key}
            className={f.area ? 'space-y-1.5 sm:col-span-2' : 'space-y-1.5'}
          >
            <Label htmlFor={`profil-${f.key}`}>{f.label}</Label>
            {f.area ? (
              <Textarea
                id={`profil-${f.key}`}
                rows={f.rows}
                value={form[f.key]}
                data-testid={`profil-field-${f.key}`}
                onChange={(e) => setForm((p) => ({ ...p, [f.key]: e.target.value }))}
              />
            ) : (
              <Input
                id={`profil-${f.key}`}
                value={form[f.key]}
                data-testid={`profil-field-${f.key}`}
                onChange={(e) => setForm((p) => ({ ...p, [f.key]: e.target.value }))}
              />
            )}
          </div>
        ))}
      </div>
      <div className="space-y-4">
        <div className="rounded-2xl border border-border bg-white p-6">
          <Label>Foto Gedung / Sampul Profil</Label>
          <div className="mt-3">
            <UploadField
              kind="image"
              value={form.foto_url}
              testId="profil-field-foto"
              onChange={(url) => setForm((p) => ({ ...p, foto_url: url }))}
            />
          </div>
        </div>
        <Button
          type="submit"
          disabled={save.isPending}
          className="h-12 w-full rounded-xl"
          data-testid="profil-save-button"
        >
          {save.isPending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} Simpan Profil
        </Button>
      </div>
    </form>
  );
}

export default function AdminProfil() {
  const profile = useProfile();
  return (
    <div className="space-y-6">
      <AdminHeader
        title="Profil Jemaat"
        description="Informasi yang tampil di halaman Profil, Beranda, dan footer website."
      />
      {profile.isLoading && <Skeleton className="h-96" />}
      {profile.data && <ProfilForm initial={profile.data} />}
    </div>
  );
}
