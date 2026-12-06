import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

export type ServerCreditPackage = {
  id: string;
  name: string;
  credits: number;
  price: number; // dalam Rupiah (IDR)
};

export const SERVER_PACKAGES: Record<string, ServerCreditPackage> = {
  starter: {
    id: "starter",
    name: "Paket Starter (15 Kredit)",
    credits: 15,
    price: 10000,
  },
  popular: {
    id: "popular",
    name: "Paket Populer (50 Kredit)",
    credits: 50,
    price: 25000,
  },
  pro: {
    id: "pro",
    name: "Paket Intensif (200 Kredit)",
    credits: 200,
    price: 59000,
  },
};

export function getMidtransConfig() {
  const serverKey = process.env["MIDTRANS_SERVER_KEY"] ?? "";
  const clientKey =
    process.env["MIDTRANS_CLIENT_KEY"] ??
    process.env["VITE_MIDTRANS_CLIENT_KEY"] ??
    "";
  const isProduction = process.env["MIDTRANS_IS_PRODUCTION"] === "true";

  if (!serverKey) {
    throw new Error("MIDTRANS_SERVER_KEY belum diatur di environment variables.");
  }

  const snapApiUrl = isProduction
    ? "https://app.midtrans.com/snap/v1/transactions"
    : "https://app.sandbox.midtrans.com/snap/v1/transactions";

  return { serverKey, clientKey, isProduction, snapApiUrl };
}

export function getSupabaseAdmin() {
  const url = process.env["SUPABASE_URL"];
  const serviceKey = process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!url || !serviceKey) {
    throw new Error(
      "SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum diatur."
    );
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function getAuthenticatedUser(request: Request) {
  const url = process.env["SUPABASE_URL"];
  const publishableKey = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !publishableKey) {
    throw new Error("Konfigurasi Supabase belum lengkap.");
  }

  const authHeader = request.headers.get("authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  const sb = createClient(url, publishableKey, {
    global: {
      headers: {
        apikey: publishableKey,
        Authorization: `Bearer ${token}`,
      },
    },
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await sb.auth.getUser(token);
  if (error || !data?.user) return null;
  return data.user;
}

export async function createMidtransSnapTransaction(params: {
  orderId: string;
  pkg: ServerCreditPackage;
  userEmail?: string;
  userId: string;
}) {
  const { serverKey, snapApiUrl } = getMidtransConfig();
  const basicAuth = Buffer.from(`${serverKey}:`).toString("base64");

  const payload = {
    transaction_details: {
      order_id: params.orderId,
      gross_amount: params.pkg.price,
    },
    item_details: [
      {
        id: params.pkg.id,
        price: params.pkg.price,
        quantity: 1,
        name: params.pkg.name,
      },
    ],
    customer_details: {
      email: params.userEmail ?? undefined,
      first_name: `User-${params.userId.slice(0, 8)}`,
    },
  };

  const res = await fetch(snapApiUrl, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Basic ${basicAuth}`,
    },
    body: JSON.stringify(payload),
  });

  const data = (await res.json()) as {
    token?: string;
    redirect_url?: string;
    error_messages?: string[];
  };

  if (!res.ok || !data.token) {
    throw new Error(
      data.error_messages?.join(", ") || "Gagal membuat transaksi Midtrans."
    );
  }

  return {
    snapToken: data.token,
    redirectUrl: data.redirect_url ?? "",
  };
}

export function verifyMidtransSignature(params: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  signatureKey: string;
}): boolean {
  const { serverKey } = getMidtransConfig();
  const raw = `${params.orderId}${params.statusCode}${params.grossAmount}${serverKey}`;
  const expected = createHash("sha512").update(raw).digest("hex");
  return expected === params.signatureKey;
}
