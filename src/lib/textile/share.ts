/**
 * ============================================================================
 *  Share Calculation via URL
 * ============================================================================
 *  Lets a user share a single saved calculation by encoding it into the URL
 *  query string. The recipient opens the link → the app decodes the payload
 *  and shows a "Shared Calculation" dialog with the full details, plus a
 *  button to import it into their own history.
 *
 *  Encoding: JSON → UTF-8 → base64url (URL-safe, no padding)
 *  URL format: ?shared=<base64url-payload>
 * ============================================================================
 */

import type { HistoryEntry } from "./formulas";

/* ------------------------------------------------------------------ */
/* base64url helpers (URL-safe, no padding)                            */
/* ------------------------------------------------------------------ */

function bytesToBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  const b64 = typeof btoa === "function"
    ? btoa(bin)
    : Buffer.from(bin, "binary").toString("base64");
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(b64url: string): Uint8Array {
  const b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
  const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
  const bin = typeof atob === "function"
    ? atob(padded)
    : Buffer.from(padded, "base64").toString("binary");
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

function strToBytes(s: string): Uint8Array {
  if (typeof TextEncoder !== "undefined") {
    return new TextEncoder().encode(s);
  }
  // Node fallback
  return new Uint8Array(Buffer.from(s, "utf-8"));
}

function bytesToStr(bytes: Uint8Array): string {
  if (typeof TextDecoder !== "undefined") {
    return new TextDecoder("utf-8").decode(bytes);
  }
  return Buffer.from(bytes).toString("utf-8");
}

/* ------------------------------------------------------------------ */
/* encode / decode                                                     */
/* ------------------------------------------------------------------ */

export interface ShareableEntry {
  /** Slimmed-down HistoryEntry — id & createdAt are stripped, they're
   *  regenerated when the recipient imports. */
  calculator: HistoryEntry["calculator"];
  title: string;
  summary: string;
  detail: Record<string, string>;
  inputs: Record<string, string>;
  metrics: Record<string, number>;
  /** Sender info (optional, for attribution) */
  sender?: string;
  sharedAt: number;
}

export function encodeShare(entry: Omit<HistoryEntry, "id" | "createdAt">): string {
  const payload: ShareableEntry = {
    calculator: entry.calculator,
    title: entry.title,
    summary: entry.summary,
    detail: entry.detail,
    inputs: entry.inputs,
    metrics: entry.metrics,
    sharedAt: Date.now(),
  };
  const json = JSON.stringify(payload);
  return bytesToBase64Url(strToBytes(json));
}

export function decodeShare(encoded: string): ShareableEntry | null {
  try {
    const json = bytesToStr(base64UrlToBytes(encoded));
    const payload = JSON.parse(json) as ShareableEntry;
    if (
      !payload ||
      typeof payload.calculator !== "string" ||
      typeof payload.title !== "string" ||
      typeof payload.summary !== "string"
    ) {
      return null;
    }
    // Defensive defaults for optional sub-objects
    payload.detail = payload.detail ?? {};
    payload.inputs = payload.inputs ?? {};
    payload.metrics = payload.metrics ?? {};
    return payload;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* URL builder                                                         */
/* ------------------------------------------------------------------ */

export function buildShareUrl(
  entry: Omit<HistoryEntry, "id" | "createdAt">,
  baseUrl?: string
): string {
  const encoded = encodeShare(entry);
  const origin =
    baseUrl ??
    (typeof window !== "undefined" ? window.location.origin + window.location.pathname : "");
  const sep = origin.includes("?") ? "&" : "?";
  return `${origin}${sep}shared=${encoded}`;
}

/* ------------------------------------------------------------------ */
/* Clipboard helper                                                    */
/* ------------------------------------------------------------------ */

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to legacy path */
  }
  // Legacy fallback for older browsers / insecure contexts
  try {
    if (typeof document !== "undefined") {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    }
  } catch {
    return false;
  }
  return false;
}

/* ------------------------------------------------------------------ */
/* URL state helpers — read ?shared= param on initial load             */
/* ------------------------------------------------------------------ */

export function readSharedParam(): ShareableEntry | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const raw = params.get("shared");
  if (!raw) return null;
  return decodeShare(raw);
}

/**
 * Strip the ?shared= param from the current URL (call after the user has
 * dismissed the shared-calculation dialog so a refresh doesn't re-trigger).
 */
export function clearSharedParam(): void {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  url.searchParams.delete("shared");
  window.history.replaceState({}, "", url.toString());
}
