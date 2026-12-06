// Security test for profiles and avatars: acts like a fan trying to misuse the
// API directly (bypassing the website), and checks that row-level security,
// column permissions and storage rules stop them.
//
// Run from the project folder (the password prompt hides what you type):
//   node --env-file=.env.local scripts/security-test-profiles.mjs <test-account-email> <other-user-id>
//
// <other-user-id> is the profile id of a different account (e.g. the author) that
// the test account must NOT be able to read or change. Use a throwaway test account.
import { createClient } from "@supabase/supabase-js";

const [email, otherId] = process.argv.slice(2);
if (!email || !otherId) {
  console.error("Usage: node --env-file=.env.local scripts/security-test-profiles.mjs <test-email> <other-user-id>");
  process.exit(1);
}
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) {
  console.error("Missing Supabase env vars. Run with --env-file=.env.local from the project folder.");
  process.exit(1);
}

// Read a password from the terminal without showing it.
function askHidden(prompt) {
  return new Promise((resolve) => {
    process.stdout.write(prompt);
    const stdin = process.stdin;
    stdin.setRawMode?.(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    let value = "";
    const onData = (ch) => {
      if (ch === "\r" || ch === "\n" || ch === "\u0004") {
        stdin.setRawMode?.(false);
        stdin.pause();
        stdin.off("data", onData);
        process.stdout.write("\n");
        resolve(value);
      } else if (ch === "\u0003") {
        process.exit(130);
      } else if (ch === "\u0008" || ch === "\u007f") {
        value = value.slice(0, -1);
      } else {
        value += ch;
      }
    };
    stdin.on("data", onData);
  });
}

let failures = 0;
function check(name, passed, detail = "") {
  if (!passed) failures++;
  console.log(`${passed ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
}

const opts = { auth: { persistSession: false, autoRefreshToken: false } };

// --- Signed-out visitor -------------------------------------------------------
const anon = createClient(url, key, opts);
{
  const { data, error } = await anon.from("profiles").select("*");
  check("Visitor cannot read the profiles table", !!error || data.length === 0, error?.message ?? `${data.length} rows`);
}
{
  const { data } = await anon.rpc("is_author");
  check("Visitor is not the author", data === false, `is_author = ${data}`);
}

// --- Signed in as the test fan -------------------------------------------------
const password = await askHidden(`Password for ${email}: `);
const fan = createClient(url, key, opts);
const { data: signIn, error: signInError } = await fan.auth.signInWithPassword({ email, password });
if (signInError) {
  console.error(`Could not sign in: ${signInError.message}`);
  process.exit(1);
}
const myId = signIn.user.id;
if (myId === otherId) {
  console.error("The other-user id is the test account's own id. Use a different account's id.");
  process.exit(1);
}
console.log(`Signed in as test account ${myId}\n`);

// Reading
{
  const { data, error } = await fan.from("profiles").select("*");
  check(
    "Fan sees only their own profile row",
    !error && data.length === 1 && data[0].id === myId,
    error?.message ?? `${data.length} row(s)`,
  );
}
{
  const { data, error } = await fan.from("profiles").select("bio, newsletter_opt_in, role").eq("id", otherId);
  check("Fan cannot read another user's private fields", !error && data.length === 0, error?.message ?? `${data.length} row(s)`);
}
{
  const { data, error } = await fan.rpc("get_public_profiles", { user_ids: [otherId] });
  const cols = data?.[0] ? Object.keys(data[0]).sort().join(",") : "";
  check(
    "Public card shows only id, display name and avatar",
    !error && data.length === 1 && cols === "avatar_path,display_name,id",
    error?.message ?? `columns: ${cols || "none"}`,
  );
}
{
  const { data } = await fan.rpc("is_author");
  check("Test fan is not the author", data === false, `is_author = ${data}`);
}

// Changing someone else's profile
{
  const { data, error } = await fan
    .from("profiles")
    .update({ display_name: "hacked" })
    .eq("id", otherId)
    .select();
  check("Fan cannot edit another user's profile", !!error || data.length === 0, error?.message ?? `${data.length} row(s) changed`);
}

// Changing their own role / protected columns
for (const [column, value] of [
  ["role", "author"],
  ["created_at", "2000-01-01T00:00:00Z"],
  ["id", otherId],
]) {
  const { data, error } = await fan.from("profiles").update({ [column]: value }).eq("id", myId).select();
  check(`Fan cannot change their own ${column}`, !!error, error?.message ?? `changed ${data?.length} row(s)!`);
}

// Creating or deleting profiles
{
  const { error } = await fan.from("profiles").insert({ id: otherId, display_name: "fake" });
  check("Fan cannot create profiles", !!error, error?.message ?? "insert succeeded!");
}
{
  const { data, error } = await fan.from("profiles").delete().eq("id", myId).select();
  check("Fan cannot delete their profile", !!error || data.length === 0, error?.message ?? `${data.length} row(s) deleted`);
}

// Avatar pointing at someone else's file
{
  const { error } = await fan.from("profiles").update({ avatar_path: `${otherId}/avatar.png` }).eq("id", myId);
  check("Fan cannot point their avatar at another user's folder", !!error, error?.message ?? "update succeeded!");
}

// Sanity: allowed edits still work (then restore)
{
  const { data: before } = await fan.from("profiles").select("bio").eq("id", myId).single();
  const { error } = await fan.from("profiles").update({ bio: "security test" }).eq("id", myId);
  check("Fan CAN edit their own bio (sanity check)", !error, error?.message ?? "");
  await fan.from("profiles").update({ bio: before?.bio ?? null }).eq("id", myId);
}
{
  const { error } = await fan.from("profiles").update({ bio: "x".repeat(281) }).eq("id", myId);
  check("Bio longer than 280 characters is rejected", !!error, error?.message ?? "update succeeded!");
}

// --- Storage -------------------------------------------------------------------
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);
const bucket = fan.storage.from("avatars");
{
  const { error } = await bucket.upload(`${otherId}/intruder.png`, png, { contentType: "image/png" });
  check("Fan cannot upload into another user's avatar folder", !!error, error?.message ?? "upload succeeded!");
  if (!error) await bucket.remove([`${otherId}/intruder.png`]);
}
{
  const { error } = await bucket.upload(`${myId}/note.txt`, Buffer.from("hello"), { contentType: "text/plain" });
  check("Non-image files are rejected", !!error, error?.message ?? "upload succeeded!");
  if (!error) await bucket.remove([`${myId}/note.txt`]);
}
{
  const big = Buffer.alloc(2 * 1024 * 1024 + 1024);
  png.copy(big);
  const { error } = await bucket.upload(`${myId}/big.png`, big, { contentType: "image/png" });
  check("Images over 2 MB are rejected", !!error, error?.message ?? "upload succeeded!");
  if (!error) await bucket.remove([`${myId}/big.png`]);
}
{
  const path = `${myId}/security-test.png`;
  const { error } = await bucket.upload(path, png, { contentType: "image/png", upsert: true });
  check("Fan CAN upload into their own folder (sanity check)", !error, error?.message ?? "");
  if (!error) {
    const { error: rmError } = await bucket.remove([path]);
    check("Fan CAN delete their own file (sanity check)", !rmError, rmError?.message ?? "");
  }
}

await fan.auth.signOut();
console.log(`\n${failures === 0 ? "All checks passed." : `${failures} check(s) FAILED.`}`);
process.exit(failures === 0 ? 0 : 1);
