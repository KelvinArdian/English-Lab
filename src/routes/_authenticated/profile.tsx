import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { CEFR_LEVELS } from "@/data/assessment";
import { useAuth } from "@/hooks/use-auth";
import { useProgress, STUDENT_KEY } from "@/lib/progress-store";
import { updateProfile } from "@/lib/student.functions";
import { GOAL_KEYS, GOAL_LABELS, profileSchema } from "@/lib/student-schemas";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Profil Siswa — PronounceUp" },
      { name: "description", content: "Atur nama, level, dan tujuan belajarmu." },
      { property: "og:title", content: "Profil Siswa — PronounceUp" },
      { property: "og:description", content: "Atur nama, level, dan tujuan belajarmu." },
    ],
  }),
  component: ProfilePage,
});

type Goal = (typeof GOAL_KEYS)[number];

function ProfilePage() {
  const { user } = useAuth();
  const { data, mode, error } = useProgress();
  const qc = useQueryClient();
  const save = useServerFn(updateProfile);
  const [name, setName] = useState("");
  const [level, setLevel] = useState<string>("");
  const [goals, setGoals] = useState<Goal[]>([]);
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!data) return;
    setName(data.profile.displayName);
    setLevel(data.profile.levelSelf ?? "");
    setGoals(data.goals.map((g) => g.goalKey as Goal));
    setNote(data.goals.find((g) => g.note)?.note ?? "");
  }, [data]);

  const m = useMutation({
    mutationFn: save,
    onSuccess: () => { qc.invalidateQueries({ queryKey: STUDENT_KEY }); toast.success("Profil disimpan."); },
    onError: (e) => setFormError(e instanceof Error ? e.message : "Gagal menyimpan."),
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    setFormError("");
    const parsed = profileSchema.safeParse({ displayName: name, levelSelf: level || null, goals, note });
    if (!parsed.success) return setFormError(parsed.error.issues[0]!.message);
    m.mutate({ data: parsed.data });
  }

  if (mode === "loading") return <div className="mx-auto max-w-2xl px-4 py-10 text-muted-foreground">Memuat profil...</div>;
  if (error) return <div className="mx-auto max-w-2xl px-4 py-10 text-destructive">{error}</div>;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-display text-4xl text-foreground">Profil Siswa</h1>
      <p className="mt-1 text-sm text-muted-foreground">{user?.email}</p>
      <form className="card mt-6 space-y-5" onSubmit={submit}>
        <div>
          <label htmlFor="name" className="block text-sm font-semibold text-foreground">Nama tampilan</label>
          <input id="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className="mt-1 w-full rounded-xl border bg-card px-4 py-3 text-foreground" />
        </div>
        <div>
          <label htmlFor="level" className="block text-sm font-semibold text-foreground">Perkiraan level menurutmu (opsional)</label>
          <select id="level" value={level} onChange={(e) => setLevel(e.target.value)} className="mt-1 w-full rounded-xl border bg-card px-4 py-3 text-foreground sm:w-48">
            <option value="">Belum tahu</option>
            {CEFR_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
        <fieldset>
          <legend className="text-sm font-semibold text-foreground">Tujuan belajar</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {GOAL_KEYS.map((g) => (
              <label key={g} className="flex items-center gap-2 rounded-xl border p-3 text-foreground">
                <input type="checkbox" className="accent-primary" checked={goals.includes(g)}
                  onChange={(e) => setGoals(e.target.checked ? [...goals, g] : goals.filter((x) => x !== g))} />
                {GOAL_LABELS[g]}
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor="note" className="block text-sm font-semibold text-foreground">Catatan tujuan (opsional)</label>
          <textarea id="note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} rows={3} className="mt-1 w-full rounded-xl border bg-card px-4 py-3 text-foreground" />
          <p className="text-xs text-muted-foreground">{note.length}/300</p>
        </div>
        {formError && <p className="text-sm text-destructive" role="alert">{formError}</p>}
        <button className="btn-primary" disabled={m.isPending}>{m.isPending ? "Menyimpan..." : "Simpan profil"}</button>
      </form>
    </div>
  );
}
