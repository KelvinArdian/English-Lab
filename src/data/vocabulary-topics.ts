import { VOCABULARY } from "@/data/vocabulary";

export const TOPIC_CAPACITY = 50;

export const VOCABULARY_TOPICS = [
  { id: "birthday", label: "Birthday" },
  { id: "technology", label: "Technology" },
  { id: "hospital", label: "Hospital" },
  { id: "cafe", label: "Cafe" },
  { id: "traveling", label: "Traveling" },
  { id: "family", label: "Family" },
  { id: "daily-life", label: "Daily life" },
  { id: "job", label: "Job" },
  { id: "feelings-and-emotions", label: "Feelings and emotions" },
  { id: "shopping", label: "Shopping" },
  { id: "school", label: "School" },
  { id: "places-and-directions", label: "Places and directions" },
] as const;

export type VocabularyTopicId = (typeof VOCABULARY_TOPICS)[number]["id"];

// Existing sample words stay available only in topics they reasonably fit.
const WORD_TOPICS: Record<string, readonly VocabularyTopicId[]> = {
  apple: ["cafe", "daily-life"],
  school: ["school", "daily-life"],
  think: ["daily-life"],
  three: ["daily-life"],
  water: ["cafe", "daily-life"],
  comfortable: ["daily-life"],
  vegetable: ["daily-life"],
  world: ["traveling", "places-and-directions"],
};

export function isVocabularyTopicId(value: unknown): value is VocabularyTopicId {
  return typeof value === "string" && VOCABULARY_TOPICS.some((topic) => topic.id === value);
}

export function getVocabularyTopic(id: VocabularyTopicId) {
  return VOCABULARY_TOPICS.find((topic) => topic.id === id);
}

export function wordsForTopic(id: VocabularyTopicId) {
  return VOCABULARY.filter((word) => WORD_TOPICS[word.id]?.includes(id));
}