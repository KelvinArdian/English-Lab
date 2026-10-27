import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/integrations/supabase/types";
import type { UIMessage } from "ai";
import type { SpeakingConversation } from "@/lib/speaking-context";

export type StudentClient = SupabaseClient<Database>;
export class SpeakingError extends Error { constructor(public status: number, message: string) { super(message); } }
export async function speakingAuth(request: Request) {
  const token = request.headers.get("Authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token) throw new SpeakingError(401, "Masuk untuk berlatih percakapan AI.");
  const url = process.env["SUPABASE_URL"], key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new SpeakingError(503, "Penyimpanan akun belum dikonfigurasi.");
  const sb = createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { headers: { Authorization: `Bearer ${token}` }, fetch: (input, init) => { const headers = new Headers(init?.headers); headers.set("apikey", key); return fetch(input, { ...init, headers }); } } });
  const { data, error } = await sb.auth.getUser(token);
  if (error || !data.user) throw new SpeakingError(401, "Sesi berakhir. Masuk kembali.");
  return { sb, userId: data.user.id };
}
export function asConversation(row: Database["public"]["Tables"]["speaking_conversations"]["Row"]): SpeakingConversation {
  return { id: row.id, topic: row.topic, context: row.level_context as unknown as SpeakingConversation["context"], messages: row.messages as unknown as UIMessage[], endedAt: row.ended_at, createdAt: row.created_at };
}
export async function loadConversation(sb: StudentClient, userId: string, id: string) {
  const { data, error } = await sb.from("speaking_conversations").select("*").eq("user_id", userId).eq("id", id).maybeSingle();
  if (error) throw new SpeakingError(500, "Gagal memuat percakapan.");
  if (!data) throw new SpeakingError(404, "Percakapan tidak ditemukan.");
  return asConversation(data);
}
export async function saveMessages(sb: StudentClient, userId: string, id: string, previous: UIMessage[], messages: UIMessage[]) {
  const { data, error } = await sb.from("speaking_conversations").update({ messages: messages as unknown as Json }).eq("id", id).eq("user_id", userId).is("ended_at", null).eq("messages", JSON.stringify(previous)).select("id");
  if (error || !data?.length) throw new SpeakingError(409, "Percakapan berubah atau gagal disimpan. Muat ulang sebelum mencoba lagi.");
}
export async function claimSpeaking(sb: StudentClient, userId: string, service: string) {
  const key = process.env["LOVABLE_API_KEY"];
  if (!key) throw new SpeakingError(503, "Lovable AI belum dikonfigurasi. Aktifkan layanan AI untuk percakapan dan suara.");
  const { data: blocks, error: blockError } = await sb.from("speaking_service_blocks").select("status,reason").eq("user_id", userId).eq("service", service);
  if (blockError) throw new SpeakingError(503, "Tidak dapat memeriksa akses AI.");
  if (blocks?.[0]) throw new SpeakingError(blocks[0].status, blocks[0].reason);
  const { data, error } = await sb.rpc("claim_speaking_request");
  if (error) throw new SpeakingError(503, "Tidak dapat memeriksa batas pemakaian.");
  if (!data) throw new SpeakingError(429, "Batas 60 permintaan AI/suara per hari tercapai. Coba besok (UTC).");
  return key;
}
export async function gatewayFailure(response: Response, sb: StudentClient, service: string) {
  const body = await response.clone().json().catch(() => null);
  const message = String(body?.message ?? body?.error?.message ?? "Layanan AI tidak dapat menyelesaikan permintaan ini.").slice(0, 500);
  if (response.status === 402 || response.status === 403) {
    const { error } = await sb.rpc("block_speaking_service", { p_service: service, p_status: response.status, p_reason: message });
    if (error) console.error("Could not persist speaking service block", error.code);
  }
  return new SpeakingError(response.status, message);
}
export async function boundedBody(request: Request, max: number) {
  if (Number(request.headers.get("content-length")) > max) throw new SpeakingError(413, "Rekaman atau pesan terlalu besar.");
  const reader = request.body?.getReader();
  if (!reader) throw new SpeakingError(400, "Permintaan kosong.");
  const chunks: Uint8Array[] = []; let size = 0;
  while (true) { const next = await reader.read(); if (next.done) break; size += next.value.length; if (size > max) { await reader.cancel(); throw new SpeakingError(413, "Rekaman atau pesan terlalu besar."); } chunks.push(next.value); }
  const bytes = new Uint8Array(size); let offset = 0; for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  return new Request(request.url, { method: "POST", headers: request.headers, body: bytes, signal: request.signal });
}
export function speakingErrorResponse(error: unknown) {
  if (error instanceof SpeakingError) return Response.json({ message: error.message }, { status: error.status, headers: { "Cache-Control": "no-store" } });
  if (error instanceof Error && error.name === "AbortError") return new Response(null, { status: 499 });
  console.error("Speaking request failed", error instanceof Error ? error.name : "Unknown");
  return Response.json({ message: "Permintaan gagal. Teks tetap tersedia; coba lagi setelah memeriksa koneksi." }, { status: 500 });
}