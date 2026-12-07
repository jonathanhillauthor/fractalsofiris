import type { PostgrestError } from "@supabase/supabase-js";

// Thrown when the database doesn't have the whole-site tables yet, i.e. the
// SQL in supabase/whole-site-v1-all.sql hasn't been run. app/error.tsx shows
// a friendly explanation instead of a crash.
export class DatabaseNotReadyError extends Error {
  constructor() {
    super("DATABASE_NOT_READY: the site's database tables haven't been created yet.");
    this.name = "DatabaseNotReadyError";
  }
}

const MISSING_CODES = new Set(["42P01", "PGRST205", "42703", "PGRST202"]);

export function isMissingSchema(error: PostgrestError | null) {
  return !!error && MISSING_CODES.has(error.code);
}

// Throws a readable error for a failed query; returns nothing if it succeeded.
export function check(error: PostgrestError | null, what: string): asserts error is null {
  if (!error) return;
  if (isMissingSchema(error)) throw new DatabaseNotReadyError();
  throw new Error(`Couldn't load ${what}: ${error.message}`);
}

/**
 * Runs a data loader; if the database isn't set up yet, returns null instead
 * of throwing, so the page can show <SetupNeeded /> (components/site/setup-needed.tsx).
 */
export async function loadOrNull<T>(load: () => Promise<T>): Promise<T | null> {
  try {
    return await load();
  } catch (e) {
    if (e instanceof DatabaseNotReadyError) return null;
    throw e;
  }
}
