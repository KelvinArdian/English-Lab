import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { ClipboardCheck, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProgress, STUDENT_KEY } from "@/lib/progress-store";
import { updatePostTestRule } from "@/lib/student.functions";
import { DEFAULT_POST_RULE, postTestEligibility } from "@/lib/post-test";
import { LESSONS } from "@/data/vocabulary";

export function PostTestPanel() {
  const { data, mode } = useProgress();
  const [rule, setRule] = useState(DEFAULT_POST_RULE);
  const [now, setNow] = useState<Date | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const save = useServerFn(updatePostTestRule);
  const qc = useQueryClient();
  useEffect(() => { setRule(data?.postTestRule ?? DEFAULT_POST_RULE); setNow(new Date()); }, [data]);
  const baseline = data?.attempts.find((a) => a.isBaseline) ?? null;
  const eligibility = now ? postTestEligibility(baseline, data?.postTestRule ?? DEFAULT_POST_RULE, data?.lessonHistory ?? [], now) : null;
  async function submit() {
    setBusy(true); setMessage("");
    try { await save({ data: rule }); await qc.invalidateQueries({ queryKey: STUDENT_KEY }); setMessage("Jadwal tes akhir tersimpan."); }
    catch (e) { setMessage(e instanceof Error ? e.message : "Gagal menyimpan jadwal."); }
    finally { setBusy(false); }
  }
  return <section className="mt-8 border-t pt-6">
    <h2 className="font-display text-2xl">Tes akhir & hasil belajar</h2>
    <p className="mt-2 text-sm text-muted-foreground">25 soal baru dengan jumlah soal dan level A1–C1 yang sama dengan tes awal. Kesetaraan masih berdasarkan rancangan, belum dikalibrasi secara statistik.</p>
    {mode !== "account" ? <Button asChild className="mt-4"><Link to="/auth">Masuk untuk tes akhir</Link></Button> : <>
      <form className="mt-4 flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
        <fieldset className="flex flex-wrap gap-4"><legend className="mb-2 text-sm font-semibold">Syarat tes akhir</legend>{(["days", "lessons"] as const).map((option) => <label className="flex items-center gap-2 text-sm" key={option}><input type="radio" name="post-rule" checked={rule.mode === option} onChange={() => setRule({ ...rule, mode: option })} />{option === "days" ? "Periode belajar" : "Pelajaran selesai"}</label>)}</fieldset>
        <label className="flex flex-col gap-1 text-sm">{rule.mode === "days" ? "Hari setelah tes awal" : "Pelajaran setelah tes awal"}<input className="h-9 w-28 rounded-md border bg-background px-3 text-foreground" type="number" min={1} max={rule.mode === "days" ? 365 : LESSONS.length} required value={rule.mode === "days" ? rule.days : rule.lessons} onChange={(e) => setRule({ ...rule, [rule.mode]: Number(e.target.value) })} /></label>
        <Button type="submit" variant="outline" disabled={busy}><Save />{busy ? "Menyimpan..." : "Simpan jadwal"}</Button>
      </form>
      {message && <p role="status" className="mt-3 text-sm">{message}</p>}
      <p className="mt-3 text-sm text-muted-foreground">{eligibility?.reason ?? "Memuat jadwal..."}</p>
      {eligibility?.ready && <Button asChild className="mt-4"><Link to="/assessment/take" search={{ post: true }}><ClipboardCheck />Mulai tes akhir</Link></Button>}
      {!baseline && <Button asChild className="mt-4" variant="secondary"><Link to="/assessment/take">Mulai tes penempatan</Link></Button>}
    </>}
    <p className="mt-4 text-xs text-muted-foreground">Hasil awal tidak diubah. Setiap tes akhir disimpan terpisah. Perubahan skor dapat dipengaruhi latihan di luar aplikasi, kondisi tes, dan variasi soal; bukan bukti bahwa seluruh perubahan disebabkan aplikasi.</p>
  </section>;
}