import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  CheckCircle2,
  XCircle,
  RefreshCw,
  ShieldCheck,
  Clock,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin-topup")({
  head: () => ({
    meta: [
      { title: "Admin Persetujuan Top Up — EnglishLab" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminTopUpPage,
});

type AdminOrder = {
  id: string;
  order_id: string;
  user_id: string;
  package_id: string;
  package_name: string;
  credits: number;
  gross_amount: number;
  status: "pending" | "paid" | "failed" | "expired";
  midtrans_transaction_id: string | null;
  created_at: string;
  paid_at: string | null;
};

function AdminTopUpPage() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);

  async function loadOrders() {
    setLoading(true);
    setError("");
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) {
        setError("Silakan masuk ke akun admin terlebih dahulu.");
        setLoading(false);
        return;
      }

      const res = await fetch("/api/topup/admin", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = (await res.json()) as {
        orders?: AdminOrder[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Gagal memuat pesanan.");
      }
      setOrders(data.orders ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!authLoading) {
      if (user) {
        void loadOrders();
      } else {
        setLoading(false);
      }
    }
  }, [authLoading, user]);

  async function handleAction(orderId: string, action: "approve" | "reject") {
    setBusyOrderId(orderId);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) {
        toast.error("Sesi login habis. Muat ulang halaman.");
        return;
      }

      const res = await fetch("/api/topup/admin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ orderId, action }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        newBalance?: number;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Gagal memproses pesanan.");
      }

      toast.success(
        action === "approve"
          ? `Order ${orderId} disetujui! Kredit user bertambah (Saldo baru: ${data.newBalance ?? "-"}).`
          : `Order ${orderId} ditolak.`
      );
      await loadOrders();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setBusyOrderId(null);
    }
  }

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-muted-foreground">
        Memuat halaman admin...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center">
        <div className="card">
          <ShieldCheck className="mx-auto h-10 w-10 text-primary" aria-hidden />
          <h1 className="mt-3 font-display text-2xl">Halaman Admin Top Up</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Masuk menggunakan email admin untuk menyetujui pembayaran QRIS pengguna.
          </p>
          <Link to="/auth" className="btn-primary mt-5 inline-flex">
            Masuk ke Akun
          </Link>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center">
        <div className="card">
          <h1 className="font-display text-2xl text-destructive">
            Akses Dibatasi
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
          <p className="mt-3 text-xs text-muted-foreground">
            Login saat ini: <strong>{user.email}</strong>
          </p>
        </div>
      </div>
    );
  }

  const pendingOrders = orders.filter((o) => o.status === "pending");
  const finishedOrders = orders.filter((o) => o.status !== "pending");

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="chip">Panel Admin</span>
          <h1 className="mt-2 font-display text-3xl text-foreground">
            Persetujuan Top Up QRIS
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Cocokkan nominal transfer yang masuk ke QRIS kamu, lalu klik Setujui untuk langsung menambah kredit ke akun user.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => void loadOrders()}
          disabled={loading}
        >
          <RefreshCw className="h-4 w-4" aria-hidden />
          Muat Ulang
        </Button>
      </div>

      <section className="mt-8">
        <h2 className="flex items-center gap-2 font-display text-xl text-foreground">
          <Clock className="h-5 w-5 text-amber-600" aria-hidden />
          Menunggu Persetujuan ({pendingOrders.length})
        </h2>

        {pendingOrders.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
            Tidak ada konfirmasi top up yang sedang menunggu persetujuan.
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {pendingOrders.map((o) => {
              const isBusy = busyOrderId === o.order_id;
              return (
                <article
                  key={o.id}
                  className="card flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-primary">
                        {o.order_id}
                      </span>
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                        Menunggu Verifikasi
                      </span>
                    </div>
                    <p className="mt-1.5 font-semibold text-foreground">
                      {o.package_name} (+{o.credits} Kredit)
                    </p>
                    <p className="text-sm font-bold text-primary">
                      Nominal Transfer: Rp{" "}
                      {o.gross_amount.toLocaleString("id-ID")}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      User ID: {o.user_id} ·{" "}
                      {new Date(o.created_at).toLocaleString("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      disabled={busyOrderId !== null}
                      onClick={() => void handleAction(o.order_id, "approve")}
                    >
                      {isBusy ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4" />
                      )}
                      Setujui & Tambah Kredit
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={busyOrderId !== null}
                      onClick={() => void handleAction(o.order_id, "reject")}
                    >
                      <XCircle className="h-4 w-4 text-destructive" />
                      Tolak
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="mt-10 border-t pt-6">
        <h2 className="font-display text-xl text-foreground">
          Riwayat Selesai ({finishedOrders.length})
        </h2>
        {finishedOrders.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            Belum ada riwayat transaksi selesai.
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-2xl border bg-card">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="p-3">Order ID</th>
                  <th className="p-3">Paket</th>
                  <th className="p-3">Nominal</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Waktu</th>
                </tr>
              </thead>
              <tbody>
                {finishedOrders.map((o) => (
                  <tr key={o.id} className="border-b last:border-0">
                    <td className="p-3 font-mono text-xs">{o.order_id}</td>
                    <td className="p-3">
                      {o.package_name} (+{o.credits})
                    </td>
                    <td className="p-3">
                      Rp {o.gross_amount.toLocaleString("id-ID")}
                    </td>
                    <td className="p-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                          o.status === "paid"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {o.status}
                      </span>
                    </td>
                    <td className="p-3 text-xs text-muted-foreground">
                      {new Date(o.created_at).toLocaleString("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
