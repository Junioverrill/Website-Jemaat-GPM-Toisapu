import { format, isValid, parseISO } from "date-fns";
import { id as localeId } from "date-fns/locale";

export function fmtDate(iso: string, pattern = "EEEE, dd MMMM yyyy"): string {
  const d = parseISO(iso);
  return isValid(d) ? format(d, pattern, { locale: localeId }) : iso;
}

export const fmtNum = (n: number) => n.toLocaleString("id-ID");

export const fmtJam = (jam: string) => `${jam.replace(":", ".")} WIT`;

// Jadwal times are local Maluku time (WIT, UTC+9).
export const jadwalDate = (j: { tanggal: string; jam: string }) => new Date(`${j.tanggal}T${j.jam}:00+09:00`);

// An ibadah counts as "next" until ~2 hours after it starts.
export const notFinished = (j: { tanggal: string; jam: string }) => jadwalDate(j).getTime() + 2 * 3600_000 > Date.now();

const TITLES = /^(pdt|pnt|dkn|dr|drs|ir|bpk|ibu|sdr|sdri)\.?$/i;
export function initials(name: string): string {
  const words = name
    .split(",")[0]
    .split(/\s+/)
    .filter((w) => w && !TITLES.test(w));
  return words
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}
