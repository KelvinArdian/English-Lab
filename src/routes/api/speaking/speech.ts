import { createFileRoute } from "@tanstack/react-router";
import { handleSpeakingSpeech } from "@/lib/speaking-api.server";
export const Route = createFileRoute("/api/speaking/speech")({ server: { handlers: { POST: ({ request }) => handleSpeakingSpeech(request) } } });