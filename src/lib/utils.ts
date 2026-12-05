import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind CSS classes safely without conflicts. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** Format price in PLN with non-breaking space grouping. */
export function formatPLN(amount: number): string {
  return `${Math.round(amount).toLocaleString("pl-PL")} PLN`;
}

/** Format relative time in Polish (e.g. "12 min temu"). */
export function formatRelativeMinutes(minutesAgo: number): string {
  if (minutesAgo < 1) return "przed chwilą";
  if (minutesAgo < 60) return `${Math.round(minutesAgo)} min temu`;
  const hours = Math.floor(minutesAgo / 60);
  const mins = Math.round(minutesAgo % 60);
  return mins > 0 ? `${hours}h ${mins}m temu` : `${hours}h temu`;
}
