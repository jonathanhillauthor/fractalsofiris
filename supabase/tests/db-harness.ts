// Test harness: a real PostgreSQL (PGlite, compiled to WebAssembly) with small
// stand-ins for the parts of Supabase our migrations rely on, so the
// migrations and their row-level security can be tested without Docker.
//
// The stand-ins mimic Supabase: the `anon` and `authenticated` roles, an
// `auth.users` table, `auth.uid()` (reads the signed-in user's id), and the bits
// of the `storage` schema that work order 1 uses.
import { PGlite } from "@electric-sql/pglite";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const MIGRATIONS_DIR = join(process.cwd(), "supabase", "migrations");

const SUPABASE_STANDINS = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  grant usage on schema public to anon, authenticated, service_role;

  create schema auth;
  grant usage on schema auth to anon, authenticated;
  create table auth.users (
    id uuid primary key default gen_random_uuid(),
    email text,
    email_confirmed_at timestamptz,
    raw_user_meta_data jsonb not null default '{}',
    created_at timestamptz not null default now()
  );
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
  $$;
  grant execute on function auth.uid() to anon, authenticated;

  create schema storage;
  grant usage on schema storage to anon, authenticated;
  create table storage.buckets (
    id text primary key, name text, public boolean,
    file_size_limit bigint, allowed_mime_types text[]
  );
  create table storage.objects (
    id uuid primary key default gen_random_uuid(),
    bucket_id text, name text, owner uuid
  );
  alter table storage.objects enable row level security;
  create function storage.foldername(name text) returns text[] language sql immutable as $$
    select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1]
  $$;
`;

export function migrationFiles() {
  return readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith(".sql"))
    .sort();
}

export function readMigration(file: string) {
  return readFileSync(join(MIGRATIONS_DIR, file), "utf8");
}

export async function freshDatabase({ upTo }: { upTo?: string } = {}) {
  const db = new PGlite();
  await db.exec(SUPABASE_STANDINS);
  for (const file of migrationFiles()) {
    if (upTo && file > upTo) break;
    await db.exec(readMigration(file));
  }
  return db;
}

export type Who = { id: string } | null;

// Runs `sql` as a visitor (null) or as a signed-in user, the way Supabase's
// API would: as the anon/authenticated role, with RLS applied.
export async function as<T = Record<string, unknown>>(
  db: PGlite,
  who: Who,
  sql: string,
  params: unknown[] = [],
) {
  await db.exec(
    `select set_config('request.jwt.claim.sub', '${who?.id ?? ""}', false); set role ${who ? "authenticated" : "anon"};`,
  );
  try {
    return (await db.query<T>(sql, params)).rows;
  } finally {
    await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false);");
  }
}

// Creates an auth user (the sign-up trigger makes their profile). Runs as the
// database owner, like Supabase Auth does.
export async function createUser(db: PGlite, email: string, { admin = false, confirmed = true } = {}) {
  const { rows } = await db.query<{ id: string }>(
    "insert into auth.users (email, email_confirmed_at) values ($1, $2) returning id",
    [email, confirmed ? new Date().toISOString() : null],
  );
  const id = rows[0].id;
  if (admin) await db.query("update public.profiles set role = 'author' where id = $1", [id]);
  return { id };
}

// Expects the promise to fail (e.g. blocked by row-level security).
export async function fails(promise: Promise<unknown>) {
  try {
    await promise;
  } catch (e) {
    return (e as Error).message;
  }
  throw new Error("Expected the query to fail, but it succeeded");
}
