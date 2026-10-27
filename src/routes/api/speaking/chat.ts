import { createFileRoute } from "@tanstack/react-router";
import { handleSpeakingChat } from "@/lib/speaking-api.server";
export const Route = createFileRoute("/api/speaking/chat")({ server: { handlers: { POST: ({ request }) => handleSpeakingChat(request) } } });