import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Masuk atau Daftar — PronounceUp" },
      { name: "description", content: "Buat akun siswa PronounceUp untuk menyimpan progres belajarmu." },
      { property: "og:title", content: "Masuk atau Daftar — PronounceUp" },
      { property: "og:description", content: "Simpan progres dan hasil tes penempatanmu di akun PronounceUp." },
    ],
  }),
  component: AuthPage,
});

const emailS = z.string().trim().email("Email tidak valid.").max(255);
const passS = z.string().min(8, "Kata sandi minimal 8 karakter.").max(72);
const nameS = z.string().trim().min(1, "Nama wajib diisi.").max(60, "Nama maksimal 60 karakter.");

type Mode = "signin" | "signup" | "forgot";

function friendly(msg: string) {
  if (/invalid login/i.test(msg)) return "Email atau kata sandi salah.";
  if (/email not confirmed/i.test(msg)) return "Email belum dikonfirmasi. Cek kotak masuk (atau folder spam) emailmu.";
  if (/already registered|already exists/i.test(msg)) return "Email ini sudah terdaftar. Silakan masuk.";
  if (/pwned|leaked|weak/i.test(msg)) return "Kata sandi ini terlalu umum atau pernah bocor. Gunakan kata sandi lain.";
  if (/rate limit/i.test(msg)) return "Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.";
  return "Terjadi kesalahan. Coba lagi.";
}

function AuthPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    if (user) navigate({ to: "/progress", replace: true });
  }, [user, navigate]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    const em = emailS.safeParse(email);
    if (!em.success) return setError(em.error.issues[0]!.message);
    if (mode !== "forgot") {
      const pw = passS.safeParse(password);
      if (!pw.success) return setError(pw.error.issues[0]!.message);
    }
    if (mode === "signup") {
      const n = nameS.safeParse(name);
      if (!n.success) return setError(n.error.issues[0]!.message);
    }
    setBusy(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email: em.data, password });
        if (error) setError(friendly(error.message));
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: em.data,
          password,
          options: { emailRedirectTo: window.location.origin, data: { display_name: name.trim() } },
        });
        if (error) setError(friendly(error.message));
        else if (!data.session) setInfo("Akun dibuat! Cek emailmu dan klik tautan konfirmasi untuk mulai masuk.");
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(em.data, { redirectTo: `${window.location.origin}/reset-password` });
        if (error) setError(friendly(error.message));
        else setInfo("Jika email terdaftar, tautan untuk mengatur ulang kata sandi sudah dikirim.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    setError("");
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (r.error) setError("Gagal masuk dengan Google. Coba lagi.");
  }

  const title = mode === "signin" ? "Masuk" : mode === "signup" ? "Daftar akun siswa" : "Lupa kata sandi";

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="font-display text-4xl text-foreground">{title}</h1>
      <p className="mt-2 text-muted-foreground">Dengan akun, progres dan hasil tesmu tersimpan dan bisa dibuka dari perangkat mana pun.</p>
      <form className="card mt-6 space-y-4" onSubmit={submit} noValidate>
        {mode === "signup" && (
          <Field label="Nama" id="name" value={name} onChange={setName} autoComplete="name" />
        )}
        <Field label="Email" id="email" type="email" value={email} onChange={setEmail} autoComplete="email" />
        {mode !== "forgot" && (
          <Field label="Kata sandi" id="password" type="password" value={password} onChange={setPassword} autoComplete={mode === "signup" ? "new-password" : "current-password"} />
        )}
        {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
        {info && <p className="text-sm font-semibold text-primary" role="status">{info}</p>}
        <button className="btn-primary w-full" disabled={busy}>
          {busy ? "Memproses..." : mode === "signin" ? "Masuk" : mode === "signup" ? "Daftar" : "Kirim tautan"}
        </button>
        {mode !== "forgot" && (
          <>
            <div className="text-center text-xs text-muted-foreground">atau</div>
            <button type="button" className="btn-outline w-full" onClick={google}>Lanjut dengan Google</button>
          </>
        )}
      </form>
      <div className="mt-4 flex flex-wrap justify-between gap-2 text-sm">
        {mode === "signin" ? (
          <>
            <button className="text-primary underline" onClick={() => setMode("signup")}>Belum punya akun? Daftar</button>
            <button className="text-muted-foreground underline" onClick={() => setMode("forgot")}>Lupa kata sandi?</button>
          </>
        ) : (
          <button className="text-primary underline" onClick={() => setMode("signin")}>Sudah punya akun? Masuk</button>
        )}
      </div>
    </div>
  );
}

function Field(p: { label: string; id: string; value: string; onChange: (v: string) => void; type?: string; autoComplete?: string }) {
  return (
    <div>
      <label htmlFor={p.id} className="block text-sm font-semibold text-foreground">{p.label}</label>
      <input id={p.id} type={p.type ?? "text"} value={p.value} onChange={(e) => p.onChange(e.target.value)} autoComplete={p.autoComplete}
        className="mt-1 w-full rounded-xl border bg-card px-4 py-3 text-foreground" />
    </div>
  );
}
