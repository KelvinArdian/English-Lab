import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { useProgress, STUDENT_KEY } from "@/lib/progress-store";
import { clearDeviceResults, loadResults } from "@/lib/assessment-storage";
import { importDeviceAttempts } from "@/lib/student.functions";
import type { AssessmentResult } from "@/lib/assessment-scoring";

/** Offers to move device-only test results and this visit's guest progress into the signed-in account. */
export function AccountBanners() {
  const { user } = useAuth();
  const { mode, guestHasData, saveGuestToAccount, discardGuest } = useProgress();
  const qc = useQueryClient();
  const importFn = useServerFn(importDeviceAttempts);
  const [device, setDevice] = useState<AssessmentResult[]>([]);
  const [busy, setBusy] = useState<"" | "import" | "guest">("");

  useEffect(() => {
    if (user) setDevice(loadResults());
  }, [user]);

  if (!user || mode !== "account") return null;

  async function doImport() {
    setBusy("import");
    try {
      const r = await importFn({
        data: {
          attempts: device.map((a) => ({
            version: a.version, completedAt: a.completedAt, questionsAnswered: a.questionsAnswered,
            skills: a.skills, unassessed: a.unassessed,
          })),
        },
      });
      clearDeviceResults();
      setDevice([]);
      await qc.invalidateQueries({ queryKey: STUDENT_KEY });
      toast.success(`${r.imported} hasil tes dipindahkan ke akunmu.`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal memindahkan hasil. Data di perangkat tetap aman.");
    } finally {
      setBusy("");
    }
  }

  async function doGuest() {
    setBusy("guest");
    try {
      await saveGuestToAccount();
      toast.success("Progres sesi ini disimpan ke akunmu.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal menyimpan.");
    } finally {
      setBusy("");
    }
  }

  return (
    <>
      {device.length > 0 && (
        <div className="border-b bg-accent px-4 py-3 text-sm text-accent-foreground" role="region" aria-label="Pindahkan hasil tes">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
            <span>Ada {device.length} hasil tes yang tersimpan di perangkat ini. Pindahkan ke akunmu agar tidak hilang?</span>
            <button className="btn-primary" onClick={doImport} disabled={!!busy}>{busy === "import" ? "Memindahkan..." : `Pindahkan ${device.length} hasil tes ke akun`}</button>
          </div>
        </div>
      )}
      {guestHasData && (
        <div className="border-b bg-secondary px-4 py-3 text-sm text-secondary-foreground" role="region" aria-label="Simpan progres sesi">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
            <span>Kamu sempat belajar sebelum masuk. Simpan progres sesi itu ke akunmu?</span>
            <div className="flex gap-2">
              <button className="btn-primary" onClick={doGuest} disabled={!!busy}>{busy === "guest" ? "Menyimpan..." : "Simpan ke akun"}</button>
              <button className="btn-soft" onClick={discardGuest} disabled={!!busy}>Abaikan</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
