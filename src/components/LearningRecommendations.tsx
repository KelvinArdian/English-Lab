import { Link } from "@tanstack/react-router";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProgress } from "@/lib/progress-store";
import { learningPath } from "@/lib/learning-path";

export function LearningRecommendations({ showLink = true }: { showLink?: boolean }) {
  const { data, mode, completedLessons, completeLesson } = useProgress();
  if (mode === "loading") return <p role="status" className="text-muted-foreground">Memuat jalur belajar...</p>;
  const recommendations = learningPath(data?.attempts ?? [], data?.goals.map((g) => g.goalKey) ?? [], completedLessons);
  return <section className="mt-8 border-t pt-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-2xl">Langkah berikutnya</h2>{showLink && <Button variant="outline" asChild><Link to="/learning">Jalur belajar <ArrowRight /></Link></Button>}</div>
    {!data?.attempts.length ? <p className="mt-3 text-muted-foreground">Belum ada hasil tes tersimpan. <Link to={mode === "guest" ? "/auth" : "/assessment"} className="text-primary underline">{mode === "guest" ? "Masuk untuk jalur personal" : "Mulai tes penempatan"}</Link></p> : recommendations.length === 0 ? <p className="mt-3 text-muted-foreground">Belum ada pelajaran dasar yang cocok. Latihan per keterampilan tersedia di jalur belajar; pelajaran lanjutan belum tersedia.</p> : <div className="mt-4 grid gap-4 md:grid-cols-3">{recommendations.map(({ lesson, reason, completed }) => <article key={lesson.id} className="rounded-lg border bg-card p-4">
      <span className="chip">{lesson.level}</span><h3 className="mt-3 font-semibold">{lesson.title}</h3><p className="mt-2 text-sm text-muted-foreground">{reason}</p>
      <div className="mt-4 flex flex-wrap gap-2"><Button variant="secondary" asChild><Link to="/practice" search={{ word: lesson.wordIds[0] }}>Latih</Link></Button><Button variant="outline" disabled={completed} onClick={() => completeLesson(lesson.id)}><CheckCircle2 />{completed ? "Selesai" : "Tandai selesai"}</Button></div>
    </article>)}</div>}
  </section>;
}