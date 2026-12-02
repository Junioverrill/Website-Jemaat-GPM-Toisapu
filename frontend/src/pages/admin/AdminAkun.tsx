import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Check, Eye, EyeOff, KeyRound, Loader2, Mail, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AdminHeader } from "@/components/admin/fields";
import { apiPost, errorMessage } from "@/lib/api";
import { useMe } from "@/lib/hooks";
import type { ChangePasswordIn } from "@/lib/types";
import { cn } from "@/lib/utils";

const RULES = [
  { label: "Minimal 8 karakter", test: (p: string) => p.length >= 8 },
  { label: "Huruf besar & kecil", test: (p: string) => /[a-z]/.test(p) && /[A-Z]/.test(p) },
  { label: "Mengandung angka", test: (p: string) => /\d/.test(p) },
  { label: "Mengandung simbol", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];
const LEVELS = [
  { label: "Sangat lemah", color: "#B91C1C" },
  { label: "Lemah", color: "#C27845" },
  { label: "Cukup", color: "#DDA15E" },
  { label: "Kuat", color: "#6B9A7A" },
  { label: "Sangat kuat", color: "#3B5A45" },
];

function PasswordInput({ id, value, onChange, testId, autoComplete }: { id: string; value: string; onChange: (v: string) => void; testId: string; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input id={id} type={show ? "text" : "password"} value={value} autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)} className="h-11 pr-11" data-testid={testId} />
      <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
        data-testid={`${testId}-toggle`} aria-label="Tampilkan kata sandi">
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

export default function AdminAkun() {
  const me = useMe();
  const [lama, setLama] = useState("");
  const [baru, setBaru] = useState("");
  const [konfirmasi, setKonfirmasi] = useState("");
  const [error, setError] = useState("");

  const score = RULES.filter((r) => r.test(baru)).length;
  const level = LEVELS[baru ? score : 0];
  const mismatch = konfirmasi.length > 0 && konfirmasi !== baru;

  const change = useMutation({
    mutationFn: (body: ChangePasswordIn) => apiPost<void>("/auth/change-password", body),
    onSuccess: () => {
      toast.success("Kata sandi berhasil diganti");
      setLama("");
      setBaru("");
      setKonfirmasi("");
    },
    onError: (e) => setError(errorMessage(e, "Gagal mengganti kata sandi")),
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (baru.length < 8) return setError("Kata sandi baru minimal 8 karakter");
    if (baru !== konfirmasi) return setError("Konfirmasi kata sandi tidak sama");
    change.mutate({ password_lama: lama, password_baru: baru });
  };

  return (
    <div className="space-y-6">
      <AdminHeader title="Pengaturan Akun" description="Kelola keamanan akun admin website jemaat." />
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-2xl border border-border bg-white p-6" data-testid="akun-info">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-terracotta text-lg font-semibold text-white">
              {(me.data?.email ?? "A").slice(0, 1).toUpperCase()}
            </span>
            <p className="mt-4 font-heading text-xl font-semibold">{me.data?.nama ?? "Admin"}</p>
            <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground"><Mail className="size-4" />{me.data?.email}</p>
          </div>
          <div className="rounded-2xl bg-[#E8ECE1] p-5 text-sm text-[#2D472C]">
            <p className="flex items-center gap-2 font-semibold"><ShieldCheck className="size-4" /> Tips Keamanan</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Gunakan kata sandi yang tidak dipakai di akun lain.</li>
              <li>Jangan bagikan kata sandi melalui pesan WhatsApp grup.</li>
              <li>Selalu klik <b>Keluar</b> setelah memakai komputer umum.</li>
            </ul>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-5 rounded-2xl border border-border bg-white p-6 lg:col-span-3" data-testid="akun-password-form">
          <h2 className="flex items-center gap-2 text-xl font-semibold"><KeyRound className="size-5 text-terracotta" /> Ganti Kata Sandi</h2>
          <div className="space-y-1.5">
            <Label htmlFor="pw-lama">Kata Sandi Lama</Label>
            <PasswordInput id="pw-lama" value={lama} onChange={setLama} testId="akun-password-lama" autoComplete="current-password" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pw-baru">Kata Sandi Baru</Label>
            <PasswordInput id="pw-baru" value={baru} onChange={setBaru} testId="akun-password-baru" autoComplete="new-password" />
            <div className="pt-1">
              <div className="flex gap-1.5">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-sand">
                    <motion.div className="h-full rounded-full" initial={false}
                      animate={{ width: baru && i < score ? "100%" : "0%", backgroundColor: level.color }} transition={{ duration: 0.3 }} />
                  </div>
                ))}
              </div>
              {baru && <p className="mt-1.5 text-xs font-medium" style={{ color: level.color }} data-testid="akun-password-strength">{level.label}</p>}
            </div>
            <ul className="grid grid-cols-2 gap-1.5 pt-1 text-xs">
              {RULES.map((r) => {
                const ok = r.test(baru);
                return (
                  <li key={r.label} className={cn("flex items-center gap-1.5 transition-colors", ok ? "text-sage" : "text-muted-foreground")}>
                    <Check className={cn("size-3.5 transition-opacity", ok ? "opacity-100" : "opacity-30")} /> {r.label}
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pw-konfirmasi">Ulangi Kata Sandi Baru</Label>
            <PasswordInput id="pw-konfirmasi" value={konfirmasi} onChange={setKonfirmasi} testId="akun-password-konfirmasi" autoComplete="new-password" />
            {mismatch && <p className="text-xs text-destructive" data-testid="akun-password-mismatch">Konfirmasi belum sama</p>}
          </div>
          {error && <p className="rounded-xl bg-[#FDECEC] px-3 py-2 text-sm text-destructive" data-testid="akun-password-error">{error}</p>}
          <Button type="submit" disabled={change.isPending || !lama || !baru || !konfirmasi} className="h-11 w-full rounded-xl sm:w-auto sm:px-6"
            data-testid="akun-password-submit">
            {change.isPending ? <Loader2 className="size-4 animate-spin" /> : <KeyRound className="size-4" />} Simpan Kata Sandi Baru
          </Button>
        </form>
      </div>
    </div>
  );
}
