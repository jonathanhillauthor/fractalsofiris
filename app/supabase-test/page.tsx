// TEMPORARY: checks that the site can reach Supabase. Delete once real features exist.
import { Suspense } from "react";

async function HealthCheck() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    return <Result ok={false} detail="Supabase environment variables are missing." />;
  }

  let ok = false;
  let detail: string;
  try {
    const res = await fetch(`${url}/auth/v1/health`, {
      headers: { apikey: key },
      cache: "no-store",
    });
    ok = res.ok;
    detail = `HTTP ${res.status}: ${await res.text()}`;
  } catch (error) {
    detail = `Request failed: ${String(error)}`;
  }
  return <Result ok={ok} detail={detail} />;
}

function Result({ ok, detail }: { ok: boolean; detail: string }) {
  return (
    <>
      <p className={`text-xl font-semibold ${ok ? "text-green-600" : "text-red-600"}`}>
        {ok ? "✅ Connected to Supabase" : "❌ Could not connect to Supabase"}
      </p>
      <pre className="mt-4 whitespace-pre-wrap break-all rounded bg-zinc-100 p-4 text-sm text-zinc-800">
        {detail}
      </pre>
    </>
  );
}

export default function SupabaseTestPage() {
  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="mb-6 text-2xl font-bold">Supabase connection test</h1>
      <Suspense fallback={<p>Checking…</p>}>
        <HealthCheck />
      </Suspense>
    </main>
  );
}
