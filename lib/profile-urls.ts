// Public web address of an avatar picture (the avatars bucket is public).
// Kept separate from lib/profile.ts so browser code can use it too.
export function avatarUrl(path: string) {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${path}`;
}
