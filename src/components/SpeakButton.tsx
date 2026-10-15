import { useState } from "react";
import { Volume2 } from "lucide-react";
import { speak } from "@/lib/speech";

export function SpeakButton({ text, label = "Dengarkan" }: { text: string; label?: string }) {
  const [state, setState] = useState<"idle" | "playing" | "unsupported">("idle");
  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        className="btn-soft"
        aria-label={`${label}: ${text}`}
        onClick={() => {
          const ok = speak(text, () => setState("idle"));
          setState(ok ? "playing" : "unsupported");
        }}
      >
        <Volume2 className="h-4 w-4" aria-hidden />
        {state === "playing" ? "Memutar..." : label}
      </button>
      {state === "unsupported" && (
        <span className="text-xs text-destructive">Browser ini tidak mendukung suara otomatis.</span>
      )}
    </span>
  );
}
