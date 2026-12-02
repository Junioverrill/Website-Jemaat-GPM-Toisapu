import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { motion } from "motion/react";
import { ArrowLeft, Church, Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiPost, errorMessage } from "@/lib/api";
import { IMAGES } from "@/lib/constants";
import { beginSession } from "@/lib/session";
import type { AdminOut } from "@/lib/types";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  const login = useMutation({
    mutationFn: () => apiPost<AdminOut>("/auth/login", { email, password }),
    onSuccess: () => {
      beginSession();
      toast.success("Selamat datang, Admin");
      navigate("/admin", { replace: true });
    },
    onError: (e) => setError(errorMessage(e, "Gagal masuk")),
  });

  return (
    <div className="grid min-h-screen bg-paper lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <img src={IMAGES.dalamGereja} alt="" className="absolute inset-0 size-full object-cover animate-ken-burns" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#14100D]/90 via-[#231B16]/75 to-[#3B5A45]/60" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-xl bg-terracotta"><Church className="size-5" /></span>
            <span className="font-heading text-xl font-semibold">Jemaat GPM Toisapu</span>
          </Link>
          <div>
            <p className="font-heading text-3xl italic leading-relaxed">
              “Layanilah seorang akan yang lain, sesuai dengan karunia yang telah diperoleh tiap-tiap orang.”
            </p>
            <p className="mt-3 text-[#E2D9CE]">— 1 Petrus 4:10</p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center px-5 py-12">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-terracotta" data-testid="login-back-link">
            <ArrowLeft className="size-4" /> Kembali ke website
          </Link>
          <h1 className="mt-8 text-4xl font-semibold">Masuk Admin</h1>
          <p className="mt-2 text-muted-foreground">Kelola seluruh konten website Jemaat GPM Toisapu.</p>
          <form
            className="mt-8 space-y-5 rounded-3xl border border-border bg-white p-6 shadow-[0_20px_50px_rgba(36,31,26,0.06)] sm:p-8"
            onSubmit={(e) => {
              e.preventDefault();
              setError("");
              login.mutate();
            }}
            data-testid="login-form"
          >
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="username" required value={email}
                onChange={(e) => setEmail(e.target.value)} className="h-11" placeholder="admin@gpmtoisapu.org" data-testid="login-email-input" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Kata Sandi</Label>
              <div className="relative">
                <Input id="password" type={show ? "text" : "password"} autoComplete="current-password" required value={password}
                  onChange={(e) => setPassword(e.target.value)} className="h-11 pr-11" data-testid="login-password-input" />
                <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  data-testid="login-toggle-password" aria-label="Tampilkan kata sandi">
                  {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>
            {error && (
              <p className="rounded-xl bg-[#FDECEC] px-3 py-2 text-sm text-destructive" data-testid="login-error">{error}</p>
            )}
            <Button type="submit" disabled={login.isPending} className="h-11 w-full rounded-xl" data-testid="login-submit-button">
              {login.isPending ? <Loader2 className="size-4 animate-spin" /> : <LogIn className="size-4" />} Masuk
            </Button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
