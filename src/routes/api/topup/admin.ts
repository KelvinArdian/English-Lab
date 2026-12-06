import { createFileRoute } from "@tanstack/react-router";
import {
  getAuthenticatedUser,
  getSupabaseAdmin,
} from "@/lib/midtrans.server";

function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const raw = process.env["ADMIN_EMAIL"] ?? "";
  const allowed = raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (allowed.length === 0) return false;
  return allowed.includes(email.toLowerCase());
}

export const Route = createFileRoute("/api/topup/admin")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const user = await getAuthenticatedUser(request);
          if (!user) {
            return Response.json(
              { error: "Silakan masuk ke akun admin terlebih dahulu." },
              { status: 401 }
            );
          }
          if (!isAdminEmail(user.email)) {
            return Response.json(
              { error: "Akses ditolak. Akun ini bukan admin." },
              { status: 403 }
            );
          }

          const admin = getSupabaseAdmin();
          const { data: orders, error } = await admin
            .from("topup_orders")
            .select(
              "id, order_id, user_id, package_id, package_name, credits, gross_amount, status, midtrans_transaction_id, created_at, paid_at"
            )
            .order("created_at", { ascending: false })
            .limit(100);

          if (error) {
            console.error("[topup/admin GET] error:", error);
            return Response.json(
              { error: "Gagal mengambil daftar pesanan." },
              { status: 500 }
            );
          }

          return Response.json({ orders: orders ?? [] });
        } catch (err) {
          console.error("[topup/admin GET] err:", err);
          return Response.json(
            {
              error:
                err instanceof Error ? err.message : "Terjadi kesalahan server.",
            },
            { status: 500 }
          );
        }
      },

      POST: async ({ request }) => {
        try {
          const user = await getAuthenticatedUser(request);
          if (!user) {
            return Response.json(
              { error: "Silakan masuk ke akun admin terlebih dahulu." },
              { status: 401 }
            );
          }
          if (!isAdminEmail(user.email)) {
            return Response.json(
              { error: "Akses ditolak. Akun ini bukan admin." },
              { status: 403 }
            );
          }

          const body = (await request.json()) as {
            orderId?: string;
            action?: "approve" | "reject";
          };

          if (!body.orderId || !body.action) {
            return Response.json(
              { error: "orderId dan action wajib diisi." },
              { status: 400 }
            );
          }

          const admin = getSupabaseAdmin();

          if (body.action === "approve") {
            const { data: newBalance, error } = await admin.rpc(
              "credit_topup_order_paid",
              {
                p_order_id: body.orderId,
                p_transaction_id: `MANUAL-ADMIN-${Date.now()}`,
              }
            );

            if (error) {
              console.error("[topup/admin approve] error:", error);
              return Response.json(
                { error: "Gagal menyetujui pesanan." },
                { status: 500 }
              );
            }

            return Response.json({ ok: true, newBalance });
          }

          if (body.action === "reject") {
            const { error } = await admin
              .from("topup_orders")
              .update({ status: "failed" })
              .eq("order_id", body.orderId)
              .eq("status", "pending");

            if (error) {
              console.error("[topup/admin reject] error:", error);
              return Response.json(
                { error: "Gagal menolak pesanan." },
                { status: 500 }
              );
            }

            return Response.json({ ok: true });
          }

          return Response.json({ error: "Aksi tidak dikenal." }, { status: 400 });
        } catch (err) {
          console.error("[topup/admin POST] err:", err);
          return Response.json(
            {
              error:
                err instanceof Error ? err.message : "Terjadi kesalahan server.",
            },
            { status: 500 }
          );
        }
      },
    },
  },
});
