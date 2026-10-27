import { createFileRoute } from "@tanstack/react-router";
import { handleSpeakingTranscription } from "@/lib/speaking-api.server";
export const Route = createFileRoute("/api/speaking/transcribe")({ server: { handlers: { POST: ({ request }) => handleSpeakingTranscription(request) } } });