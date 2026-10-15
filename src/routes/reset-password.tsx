import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Atur Ulang Kata Sandi — PronounceUp" },
      { name: "description", content: "Buat kata sandi baru untuk akun PronounceUp." },
      { property: "og:title", content: "Atur Ulang Kata Sandi — PronounceUp" },
      { property: "og:description", content: "Buat kata sandi baru untuk akun PronounceUp." },
    ],
  }),
  component: ResetPage,
});

function ResetPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (window.location.hash.includes("type=recovery")) setReady(true);
    const { data } = supabase.auth.onAuthStateChange((e) => { if (e === "PASSWORD_RECOVERY") setReady(true); });
    return () => data.subscription.unsubscribe();
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (pw.length < 8 || pw.length > 72) return setError("Kata sandi 8–72 karakter.");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return setError("Gagal mengubah kata sandi. Minta tautan baru lalu coba lagi.");
    navigate({ to: "/progress" });
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="font-display text-4xl text-foreground">Kata sandi baru</h1>
      {!ready ? (
        <p className="mt-4 text-muted-foreground">Buka halaman ini lewat tautan di email pengaturan ulang kata sandi.</p>
      ) : (
        <form className="card mt-6 space-y-4" onSubmit={submit}>
          <label htmlFor="pw" className="block text-sm font-semibold text-foreground">Kata sandi baru</label>
          <input id="pw" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} className="w-full rounded-xl border bg-card px-4 py-3 text-foreground" />
          {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
          <button className="btn-primary w-full" disabled={busy}>{busy ? "Menyimpan..." : "Simpan kata sandi"}</button>
        </form>
      )}
    </div>
  );
}
