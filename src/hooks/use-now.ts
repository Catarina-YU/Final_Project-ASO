"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

function getSnapshot(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}`;
}

/**
 * Data (`YYYY-MM-DD`) e hora atuais do navegador. No servidor retorna vazio,
 * evitando divergência de hidratação e uso de `Date` durante o prerender.
 */
export function useNow(): { today: string; hour: number | null } {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => "");
  if (!snapshot) return { today: "", hour: null };
  const [today, hour] = snapshot.split("T");
  return { today, hour: Number(hour) };
}
