import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { SKILL_LABELS, type Cefr } from "@/data/assessment";
import { EXERCISES, type LearningExercise } from "@/data/learning-exercises";
import { assessmentOverview, exerciseLevel } from "@/lib/learning-path";
import { useProgress } from "@/lib/progress-store";
import { GOAL_LABELS, GOAL_KEYS } from "@/lib/student-schemas";
import { LearningRecommendations } from "@/components/LearningRecommendations";
import { SpeakButton } from "@/components/SpeakButton";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/learning")({
  head: () => ({
    meta: [
      { title: "Jalur Belajar Personal — EnglishLab" },
      {
        name: "description",
        content: "Latihan sesuai hasil penempatan tersimpan dan tujuan belajarmu.",
      },
      { property: "og:title", content: "Jalur Belajar Personal — EnglishLab" },
      {
        property: "og:description",
        content:
          "Pelajaran yang dijelaskan dan latihan per keterampilan sesuai hasil terbaru.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LearningPage,
});

function Exercise({ exercise }: { exercise: LearningExercise }) {
  const [answer, setAnswer] = useState<number | null>(null);
  return (
    <>
      <p className="mt-4 font-semibold" lang="en">
        {exercise.prompt}
      </p>
      {exercise.audioText && (
        <div className="mt-3">
          <SpeakButton text={exercise.audioText} label="Dengar latihan" />
        </div>
      )}
      <div className="mt-3 flex flex-col gap-2">
        {exercise.options.map((option, i) => (
          <Button
            key={option}
            variant={answer === i ? "secondary" : "outline"}
            className="h-auto min-h-10 justify-start whitespace-normal text-left"
            aria-pressed={answer === i}
            onClick={() => setAnswer(i)}
          >
            {option}
          </Button>
        ))}
      </div>
      {answer !== null && (
        <p className="mt-3 text-sm text-muted-foreground" role="status">
          {answer === exercise.answer ? "Benar. " : "Belum tepat. "}
          {exercise.explanation}
        </p>
      )}
    </>
  );
}

function LearningPage() {
  const { data, mode, error, reviewed } = useProgress();
  const { latest } = assessmentOverview(data?.attempts ?? []);
  const goals = data?.goals.map((g) => g.goalKey) ?? [];
  if (mode === "loading")
    return (
      <p className="mx-auto max-w-6xl px-4 py-10" role="status">
        Memuat jalur belajar...
      </p>
    );
  if (error)
    return (
      <p role="alert" className="mx-auto max-w-6xl px-4 py-10 text-destructive">
        {error}
      </p>
    );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">Jalur Belajar Personal</h1>
          <p className="mt-2 text-muted-foreground">
            {latest
              ? `Berdasarkan tes ${new Date(latest.completedAt).toLocaleDateString("id-ID")} · ${latest.version}`
              : "Belum ada hasil tes tersimpan untuk menentukan level latihan."}
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link to={mode === "guest" ? "/auth" : "/profile"}>
            Ubah tujuan belajar
          </Link>
        </Button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {GOAL_KEYS.filter((key) => goals.includes(key)).map((key) => (
          <span className="chip" key={key}>
            {GOAL_LABELS[key]}
          </span>
        ))}
      </div>
      {!goals.length && (
        <p className="mt-3 text-sm text-muted-foreground">
          Belum ada tujuan dipilih.
        </p>
      )}
      {latest?.source === "device_import" && (
        <p className="mt-3 text-sm text-muted-foreground">
          Hasil dipindahkan dari perangkat dan tidak diverifikasi ulang.
        </p>
      )}

      <LearningRecommendations showLink={false} />

      <section className="mt-8 border-t pt-6">
        <h2 className="font-display text-2xl">Latihan per keterampilan</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Jawaban latihan tidak mengubah skor penempatan. Materi latihan contoh; bukan tes resmi.
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {(["vocabulary", "grammar", "listening"] as const).map((skill) => {
            const level: Cefr | null = exerciseLevel(latest, skill);
            return (
              <article className="rounded-lg border bg-card p-5" key={skill}>
                <h3 className="font-semibold">{SKILL_LABELS[skill]}</h3>
                {level ? (
                  <>
                    <span className="chip mt-2">{level}</span>
                    <Exercise
                      key={`${latest?.id}-${skill}-${level}`}
                      exercise={EXERCISES[skill][level]}
                    />
                    {skill === "vocabulary" && (
                      <p className="mt-4 text-sm text-muted-foreground">
                        {reviewed.size} kata ditandai dipelajari ·{" "}
                        <Link to="/vocabulary" className="text-primary underline">
                          Koleksi kosakata dasar
                        </Link>
                      </p>
                    )}
                  </>
                ) : (
                  <p className="mt-3 text-muted-foreground">
                    Belum ada jawaban tes untuk keterampilan ini.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
