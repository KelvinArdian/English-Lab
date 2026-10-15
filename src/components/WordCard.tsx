import { Check } from "lucide-react";
import type { Word } from "@/data/vocabulary";
import { SpeakButton } from "./SpeakButton";
import { useProgress } from "@/lib/progress-store";

export function WordCard({ word, large = false }: { word: Word; large?: boolean }) {
  const { reviewed, toggleReviewed } = useProgress();
  const done = reviewed.has(word.id);
  return (
    <article className="card flex flex-col gap-4">
      <div>
        <h3 className={`font-display text-foreground ${large ? "text-5xl" : "text-3xl"}`} lang="en">{word.word}</h3>
        <p className="mt-1 font-mono text-primary">{word.ipa}</p>
        <p className="mt-2 text-muted-foreground">Arti: <span className="font-semibold text-foreground">{word.meaning}</span></p>
      </div>
      <div className="rounded-xl bg-muted p-4">
        <p className="font-medium text-foreground" lang="en">"{word.example}"</p>
        <p className="mt-1 text-sm text-muted-foreground">{word.exampleId}</p>
      </div>
      {word.tip && <p className="text-sm text-muted-foreground">💡 {word.tip}</p>}
      <div className="mt-auto flex flex-wrap gap-2">
        <SpeakButton text={word.word} label="Kata" />
        <SpeakButton text={word.example} label="Kalimat" />
        <button
          type="button"
          onClick={() => toggleReviewed(word.id)}
          className={done ? "btn-done" : "btn-outline"}
          aria-pressed={done}
        >
          <Check className="h-4 w-4" aria-hidden />
          {done ? "Sudah dipelajari" : "Tandai dipelajari"}
        </button>
      </div>
    </article>
  );
}
