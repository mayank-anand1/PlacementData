
import Papa from "papaparse";
import type { Placement } from "../placement";

const SHEET_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQWo4-SvFrDTEOIGFi_UbGcTxkkc85G74CcjivtV_G65E0dDDreXFLah4ixdqmZmWyRjmMk5VSZGc8C/pub?output=csv";

function normalizeHeader(header: string): string {
  return header.trim().toLowerCase().replace(/[\s_-]+/g, "");
}

function parseNumber(value: string | undefined): number {
  if (!value) return 0;

  const cleaned = value.replace(/[₹,\s]/g, "");
  const parsed = Number(cleaned);

  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Splits combined domains into individual domains.
 * Example: "Cybersecurity/DevOps/AI" -> ["Cybersecurity", "DevOps", "AI"]
 */
export function splitDomains(domain: string): string[] {
  return [
    ...new Set(
      domain
        .split("/")
        .map((d) => d.trim())
        .filter(Boolean)
    ),
  ];
}

export async function fetchPlacements(): Promise<Placement[]> {
  const response = await fetch(SHEET_URL);

  if (!response.ok) {
    throw new Error("Failed to fetch placement data");
  }

  const csv = await response.text();

  const result = Papa.parse<Record<string, string>>(csv, {
    header: true,
    skipEmptyLines: true,
    transformHeader: normalizeHeader,
  });

  if (result.errors.length > 0) {
    console.warn("CSV parsing warnings:", result.errors);
  }

  return result.data
    .filter((row) => row.company && row.role)
    .map((row) => ({
      Company: row.company.trim(),
      Role: row.role.trim(),
      Domain: splitDomains(row.domain?.trim() || "Other").join("/"),
      CTC: parseNumber(row.ctc),
      Offer_Type: row.offertype?.trim() || "N/A",
      Stipend: row.stipend?.trim() || "N/A",
      Hiring_Done: parseNumber(row.hiringdone),
    }));
}

/**
 * Returns every unique individual domain from placement data.
 */
export function getUniqueDomains(placements: Placement[]): string[] {
  const domains = placements.flatMap((placement) =>
    splitDomains(placement.Domain)
  );

  return [...new Set(domains)].sort((a, b) => a.localeCompare(b));
}

export const REFRESH_INTERVAL = 60_000; // 60 seconds
