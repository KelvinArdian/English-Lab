import { useEffect, useState } from "react";

export const INITIAL_FREE_CREDITS = 5;
export const CREDITS_STORAGE_KEY = "englishlab_practice_credits";
export const TOPUP_HISTORY_KEY = "englishlab_topup_history";
const CREDITS_EVENT = "englishlab:credits-changed";

export const CREDIT_COSTS = {
  practice: 1,
  learning: 1,
  assessment: 2,
} as const;

export type CreditPackage = {
  id: string;
  name: string;
  credits: number;
  priceLabel: string;
  perCreditLabel: string;
  popular?: boolean;
  description: string;
};

export const CREDIT_PACKAGES: CreditPackage[] = [
  {
    id: "starter",
    name: "Paket Starter",
    credits: 15,
    priceLabel: "Rp 10.000",
    perCreditLabel: "Rp 667 / kredit",
    description: "Cocok untuk latihan pengucapan dan kuis mingguan.",
  },
  {
    id: "popular",
    name: "Paket Populer",
    credits: 50,
    priceLabel: "Rp 25.000",
    perCreditLabel: "Rp 500 / kredit",
    popular: true,
    description: "Paling hemat untuk latihan rutin, jalur belajar, dan tes.",
  },
  {
    id: "pro",
    name: "Paket Intensif",
    credits: 200,
    priceLabel: "Rp 59.000",
    perCreditLabel: "Rp 295 / kredit",
    description: "Untuk persiapan ujian penuh dan latihan semua topik.",
  },
];

export type TopUpRecord = {
  id: string;
  packageName: string;
  credits: number;
  priceLabel: string;
  at: string;
};

function readCreditsFromStorage(): number {
  if (typeof window === "undefined") return INITIAL_FREE_CREDITS;
  const raw = window.localStorage.getItem(CREDITS_STORAGE_KEY);
  if (raw !== null && !Number.isNaN(Number(raw))) {
    return Math.max(0, Math.floor(Number(raw)));
  }
  window.localStorage.setItem(CREDITS_STORAGE_KEY, String(INITIAL_FREE_CREDITS));
  return INITIAL_FREE_CREDITS;
}

function writeCreditsToStorage(value: number) {
  const safeValue = Math.max(0, Math.floor(value));
  if (typeof window !== "undefined") {
    window.localStorage.setItem(CREDITS_STORAGE_KEY, String(safeValue));
    window.dispatchEvent(new Event(CREDITS_EVENT));
  }
}

export function readTopUpHistory(): TopUpRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(TOPUP_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useCredits() {
  const [credits, setCredits] = useState<number>(INITIAL_FREE_CREDITS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => {
      setCredits(readCreditsFromStorage());
      setReady(true);
    };
    sync();

    window.addEventListener(CREDITS_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CREDITS_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  function spendCredits(amount: number): boolean {
    const current = readCreditsFromStorage();
    if (current < amount) return false;
    const next = current - amount;
    writeCreditsToStorage(next);
    setCredits(next);
    return true;
  }

  function addCredits(amount: number, pkg?: CreditPackage): number {
    const current = readCreditsFromStorage();
    const next = current + Math.max(0, Math.floor(amount));
    writeCreditsToStorage(next);
    setCredits(next);

    if (pkg && typeof window !== "undefined") {
      const history = readTopUpHistory();
      const entry: TopUpRecord = {
        id: `${Date.now()}`,
        packageName: pkg.name,
        credits: pkg.credits,
        priceLabel: pkg.priceLabel,
        at: new Date().toISOString(),
      };
      window.localStorage.setItem(
        TOPUP_HISTORY_KEY,
        JSON.stringify([entry, ...history].slice(0, 20))
      );
    }

    return next;
  }

  return { credits, ready, spendCredits, addCredits };
}