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
  QrCode,
  Loader2,
  Copy,
  Check,
} from "lucide-react";
import {
  CREDIT_COSTS,
  CREDIT_PACKAGES,
  INITIAL_FREE_CREDITS,
  useCredits,
  type CreditPackage,
} from "@/lib/credits";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/topup")({
  head: () => ({
    meta: [
      { title: "Top Up Kredit — EnglishLab" },
      {
        name: "description",
        content:
          "Isi ulang kredit dengan QRIS untuk mengakses latihan pengucapan, jalur belajar, dan tes penempatan.",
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

type DbOrder = {
  id: string;
  order_id: string;
  package_name: string;
  credits: number;
  gross_amount: number;
  status: "pending" | "paid" | "failed" | "expired";
  created_at: string;
};

const PACKAGE_BASE_PRICES: Record<string, number> = {
  starter: 10000,
  popular: 25000,
  pro: 59000,
};

function TopUpPage() {
  const { user } = useAuth();
  const { credits: localCredits, ready } = useCredits();
  const [dbBalance, setDbBalance] = useState<number | null>(null);
  const [dbOrders, setDbOrders] = useState<DbOrder[]>([]);
  const [selectedPkgId, setSelectedPkgId] = useState<string>("popular");

  // State untuk modal QRIS statis
  const [qrisPackage, setQrisPackage] = useState<CreditPackage | null>(null);
  const [uniqueCode, setUniqueCode] = useState<number>(0);
  const [orderIdDraft, setOrderIdDraft] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [copiedAmount, setCopiedAmount] = useState(false);
  const [imgError, setImgError] = useState(false);

  async function refreshDbCredits() {
    if (!user) return;
    const sb = supabase as any;
    const [{ data: bal }, { data: orders }] = await Promise.all([
      sb.rpc("ensure_user_credits", { p_user_id: user.id }),
      sb
        .from("topup_orders")
        .select(
          "id, order_id, package_name, credits, gross_amount, status, created_at"
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(15),
    ]);
    if (typeof bal === "number") setDbBalance(bal);
    if (Array.isArray(orders)) setDbOrders(orders);
  }

  useEffect(() => {
    if (user) {
      void refreshDbCredits();
    } else {
      setDbBalance(null);
      setDbOrders([]);
    }
  }, [user]);

  const activeBalance = user && dbBalance !== null ? dbBalance : localCredits;
  const selectedPkg =
    CREDIT_PACKAGES.find((p) => p.id === selectedPkgId) ?? CREDIT_PACKAGES[1]!;

  function openQrisPayment(pkg: CreditPackage) {
    if (!user) {
      toast.error("Silakan masuk ke akun terlebih dahulu sebelum top up.");
      return;
    }
    // Buat kode unik 3 digit (101 - 999) agar mudah dicek di mutasi QRIS
    const code = Math.floor(101 + Math.random() * 898);
    setUniqueCode(code);
    setOrderIdDraft(`QRIS-${Date.now()}-${user.id.slice(0, 6)}`);
    setQrisPackage(pkg);
    setImgError(false);
    setCopiedAmount(false);
  }

  async function handleConfirmPaid() {
    if (!user || !qrisPackage) return;
    const basePrice = PACKAGE_BASE_PRICES[qrisPackage.id] ?? 10000;
    const totalAmount = basePrice + uniqueCode;

    setSubmitting(true);
    try {
      const sb = supabase as any;
      const { error } = await sb.from("topup_orders").insert({
        order_id: orderIdDraft,
        user_id: user.id,
        package_id: qrisPackage.id,
        package_name: qrisPackage.name,
        credits: qrisPackage.credits,
        gross_amount: totalAmount,
        status: "pending",
      });

      if (error) {
        throw new Error(error.message || "Gagal mengirim konfirmasi.");
      }

      toast.success(
        "Konfirmasi terkirim! Admin akan memverifikasi transfermu dan kredit akan otomatis masuk."
      );
      setQrisPackage(null);
      await refreshDbCredits();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menyimpan konfirmasi."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const totalTransfer = qrisPackage
    ? (PACKAGE_BASE_PRICES[qrisPackage.id] ?? 10000) + uniqueCode
    : 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <span className="chip">Pembayaran QRIS</span>
          <h1 className="mt-3 font-display text-4xl text-foreground">
            Top Up Kredit Latihan
          </h1>
          <p className="mt-2 text-muted-foreground">
            Setiap pengguna baru mendapat {INITIAL_FREE_CREDITS} kredit gratis. Pilih paket, scan QRIS, lalu klik konfirmasi agar admin segera mengaktifkan kreditmu.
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
              {ready ? activeBalance : "..."}
            </p>
          </div>
        </div>
      </div>

      {!user && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-accent px-4 py-3 text-sm text-accent-foreground">
          <span>
            Masuk ke akunmu terlebih dahulu agar saldo kredit dan riwayat pembayaran QRIS tersimpan di akun.
          </span>
          <Link to="/auth" className="btn-primary text-xs">
            Masuk / Daftar
          </Link>
        </div>
      )}

      <section className="mt-8 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border bg-card p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Mic className="h-4 w-4 text-primary" aria-hidden />
            Latihan Pengucapan
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Biaya:{" "}
            <strong className="text-foreground">
              {CREDIT_COSTS.practice} Kredit
            </strong>{" "}
            per sesi rekaman
          </p>
        </div>

        <div className="rounded-2xl border bg-card p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <BookOpen className="h-4 w-4 text-primary" aria-hidden />
            Latihan Jalur Belajar
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Biaya:{" "}
            <strong className="text-foreground">
              {CREDIT_COSTS.learning} Kredit
            </strong>{" "}
            per latihan keterampilan
          </p>
        </div>

        <div className="rounded-2xl border bg-card p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <ClipboardCheck className="h-4 w-4 text-primary" aria-hidden />
            Tes Penempatan / Akhir
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Biaya:{" "}
            <strong className="text-foreground">
              {CREDIT_COSTS.assessment} Kredit
            </strong>{" "}
            per sesi tes
          </p>
        </div>
      </section>

      {qrisPackage && (
        <section className="card mt-8 border-2 border-primary">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="chip">Menunggu Pembayaran QRIS</span>
              <h2 className="mt-2 font-display text-2xl text-foreground">
                {qrisPackage.name} ({qrisPackage.credits} Kredit)
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Order ID: <span className="font-mono">{orderIdDraft}</span>
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setQrisPackage(null)}
            >
              Ganti Paket
            </Button>
          </div>

          <div className="mt-6 grid items-center gap-6 md:grid-cols-[260px_1fr]">
            <div className="flex flex-col items-center justify-center rounded-2xl border bg-white p-4">
              {!imgError ? (
                <img
                  src="/qris.png"
                  alt="Kode QRIS Pembayaran EnglishLab"
                  className="h-56 w-56 object-contain"
                  onError={() => setImgError(true)}
                />
              ) : (
                <div className="flex h-56 w-56 flex-col items-center justify-center text-center text-xs text-slate-500">
                  <QrCode className="mb-2 h-10 w-10 text-slate-400" />
                  Gambar QRIS belum ditemukan. Pastikan file{" "}
                  <code>public/qris.png</code> sudah diunggah ke GitHub.
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border bg-muted/60 p-4">
                <p className="text-xs text-muted-foreground">
                  Total yang harus ditransfer (termasuk kode unik):
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <p className="font-display text-3xl text-primary">
                    Rp {totalTransfer.toLocaleString("id-ID")}
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard.writeText(String(totalTransfer));
                      setCopiedAmount(true);
                      setTimeout(() => setCopiedAmount(false), 2000);
                    }}
                  >
                    {copiedAmount ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedAmount ? "Tersalin" : "Salin Nominal"}
                  </Button>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Transfer tepat sampai 3 digit terakhir agar admin bisa langsung mengenali pembayaranmu.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button
                  type="button"
                  onClick={() => void handleConfirmPaid()}
                  disabled={submitting}
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  {submitting
                    ? "Mengirim konfirmasi..."
                    : "Saya Sudah Bayar (Kirim Konfirmasi)"}
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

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
                    openQrisPayment(pkg);
                  }}
                >
                  <QrCode className="h-4 w-4" aria-hidden />
                  Bayar via QRIS
                </Button>
              </div>
            );
          })}
        </div>

        <div className="mt-6 rounded-2xl border bg-muted/60 p-4 text-sm text-muted-foreground">
          <p>
            <strong className="text-foreground">Paket dipilih:</strong>{" "}
            {selectedPkg.name} ({selectedPkg.credits} Kredit —{" "}
            {selectedPkg.priceLabel}). Setelah melakukan transfer via QRIS dan menekan konfirmasi, status pesanan akan diverifikasi oleh admin.
          </p>
        </div>
      </section>

      <section className="mt-10 border-t pt-6">
        <h2 className="flex items-center gap-2 font-display text-xl text-foreground">
          <History className="h-5 w-5 text-primary" aria-hidden />
          Riwayat Top Up
        </h2>
        {!user ? (
          <p className="mt-3 text-sm text-muted-foreground">
            Masuk ke akunmu untuk melihat riwayat transaksi QRIS.
          </p>
        ) : dbOrders.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            Belum ada riwayat pembelian paket kredit.
          </p>
        ) : (
          <ul className="mt-3 divide-y rounded-2xl border bg-card px-4">
            {dbOrders.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
              >
                <div>
                  <span className="font-semibold text-foreground">
                    {item.package_name}
                  </span>{" "}
                  <span
                    className={`ml-1.5 rounded-full px-2 py-0.5 text-xs font-semibold uppercase ${
                      item.status === "paid"
                        ? "bg-emerald-100 text-emerald-800"
                        : item.status === "pending"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {item.status === "paid"
                      ? "Disetujui"
                      : item.status === "pending"
                      ? "Menunggu Admin"
                      : "Ditolak"}
                  </span>
                </div>
                <div className="text-xs text-muted-foreground">
                  Rp {item.gross_amount.toLocaleString("id-ID")} ·{" "}
                  {new Date(item.created_at).toLocaleString("id-ID", {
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
