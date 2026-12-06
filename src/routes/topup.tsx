import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Coins,
  CheckCircle2,
  Mic,
  BookOpen,
  ClipboardCheck,
  History,
  Sparkles,
} from "lucide-react";
import {
  CREDIT_COSTS,
  CREDIT_PACKAGES,
  INITIAL_FREE_CREDITS,
  readTopUpHistory,
  useCredits,
  type CreditPackage,
  type TopUpRecord,
} from "@/lib/credits";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/topup")({
  head: () => ({
    meta: [
      { title: "Top Up Kredit — EnglishLab" },
      {
        name: "description",
        content:
          "Isi ulang kredit untuk mengakses latihan pengucapan, jalur belajar, dan tes penempatan.",
      },
      { property: "og:title", content: "Top Up Kredit — EnglishLab" },
      {
        property: "og:description",
        content: "Pilih paket kredit latihan bahasa Inggris di EnglishLab.",
      },
    ],
  }),
  component: TopUpPage,
});

function TopUpPage() {
  const { credits, ready, addCredits } = useCredits();
  const [selectedPkgId, setSelectedPkgId] = useState<string>("popular");
  const [history, setHistory] = useState<TopUpRecord[]>([]);

  useEffect(() => {
    setHistory(readTopUpHistory());
  }, [credits]);

  const selectedPkg =
    CREDIT_PACKAGES.find((p) => p.id === selectedPkgId) ?? CREDIT_PACKAGES[1]!;

  function handleBuy(pkg: CreditPackage) {
    const next = addCredits(pkg.credits, pkg);
    setHistory(readTopUpHistory());
    toast.success(
      `${pkg.name} berhasil diaktifkan! +${pkg.credits} kredit ditambahkan (Total: ${next} kredit).`
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <span className="chip">Akses Berbayar & Kredit</span>
          <h1 className="mt-3 font-display text-4xl text-foreground">
            Top Up Kredit Latihan
          </h1>
          <p className="mt-2 text-muted-foreground">
            Setiap pengguna baru mendapat {INITIAL_FREE_CREDITS} kredit gratis. Gunakan kredit untuk merekam pengucapan, membuka latihan keterampilan, dan mengikuti tes penempatan.
          </p>
        </div>

        <div className="card flex min-w-[220px] items-center gap-3.5 border-primary/30 bg-primary/5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <Coins className="h-6 w-6" aria-hidden />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Saldo Kredit Kamu
            </p>
            <p className="font-display text-3xl text-foreground">
              {ready ? credits : "..."}
            </p>
          </div>
        </div>
      </div>

      <section className="mt-8 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border bg-card p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Mic className="h-4 w-4 text-primary" aria-hidden />
            Latihan Pengucapan
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Biaya: <strong className="text-foreground">{CREDIT_COSTS.practice} Kredit</strong> per sesi rekaman
          </p>
        </div>

        <div className="rounded-2xl border bg-card p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <BookOpen className="h-4 w-4 text-primary" aria-hidden />
            Latihan Jalur Belajar
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Biaya: <strong className="text-foreground">{CREDIT_COSTS.learning} Kredit</strong> per latihan keterampilan
          </p>
        </div>

        <div className="rounded-2xl border bg-card p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <ClipboardCheck className="h-4 w-4 text-primary" aria-hidden />
            Tes Penempatan / Akhir
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Biaya: <strong className="text-foreground">{CREDIT_COSTS.assessment} Kredit</strong> per sesi tes
          </p>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl text-foreground">
          Pilih Paket Kredit
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {CREDIT_PACKAGES.map((pkg) => {
            const active = selectedPkgId === pkg.id;
            return (
              <div
                key={pkg.id}
                onClick={() => setSelectedPkgId(pkg.id)}
                className={`card relative flex cursor-pointer flex-col transition-all ${
                  active
                    ? "border-primary ring-2 ring-primary/20"
                    : "hover:border-primary/50"
                }`}
              >
                {pkg.popular && (
                  <span className="mb-2 inline-flex w-fit items-center gap-1 rounded-full bg-primary px-3 py-0.5 text-xs font-bold text-primary-foreground">
                    <Sparkles className="h-3 w-3" aria-hidden /> Terlaris
                  </span>
                )}
                <h3 className="font-display text-xl text-foreground">
                  {pkg.name}
                </h3>
                <p className="mt-2 font-display text-3xl text-primary">
                  {pkg.credits} Kredit
                </p>
                <p className="mt-1 text-lg font-bold text-foreground">
                  {pkg.priceLabel}
                </p>
                <p className="text-xs text-muted-foreground">
                  {pkg.perCreditLabel}
                </p>
                <p className="mt-3 text-sm text-muted-foreground">
                  {pkg.description}
                </p>
                <Button
                  type="button"
                  className="mt-6 w-full"
                  variant={active ? "default" : "outline"}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPkgId(pkg.id);
                    handleBuy(pkg);
                  }}
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden />
                  Beli {pkg.credits} Kredit
                </Button>
              </div>
            );
          })}
        </div>

        <div className="mt-6 rounded-2xl border bg-muted/60 p-4 text-sm text-muted-foreground">
          <p>
            <strong className="text-foreground">Paket dipilih:</strong>{" "}
            {selectedPkg.name} ({selectedPkg.credits} Kredit —{" "}
            {selectedPkg.priceLabel}). Tombol di atas langsung menambahkan kredit secara instan (mode simulasi). Untuk pembayaran nyata, kamu bisa menghubungkannya ke QRIS, Midtrans, atau konfirmasi WhatsApp admin.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/practice" className="btn-outline text-xs">
              Ke Latihan Pengucapan
            </Link>
            <Link to="/learning" className="btn-outline text-xs">
              Ke Jalur Belajar
            </Link>
            <Link to="/assessment" className="btn-outline text-xs">
              Ke Tes Penempatan
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-10 border-t pt-6">
        <h2 className="flex items-center gap-2 font-display text-xl text-foreground">
          <History className="h-5 w-5 text-primary" aria-hidden />
          Riwayat Top Up
        </h2>
        {history.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            Belum ada riwayat pembelian paket kredit di perangkat ini.
          </p>
        ) : (
          <ul className="mt-3 divide-y rounded-2xl border bg-card px-4">
            {history.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
              >
                <div>
                  <span className="font-semibold text-foreground">
                    {item.packageName}
                  </span>{" "}
                  <span className="text-primary font-medium">
                    (+{item.credits} Kredit)
                  </span>
                </div>
                <div className="text-xs text-muted-foreground">
                  {item.priceLabel} ·{" "}
                  {new Date(item.at).toLocaleString("id-ID", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}