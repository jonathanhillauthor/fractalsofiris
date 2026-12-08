"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Avatar } from "@/components/ui/avatar";
import { buttonClasses } from "@/components/ui/button";
import { avatarUrl } from "@/lib/profile-urls";

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB, same as the bucket's limit
const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

// Uploads straight from the browser to the "avatars" bucket, into the user's
// own folder. Storage security rules reject anything outside that folder.
export function AvatarUpload({ userId, currentPath }: { userId: string; currentPath: string | null }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) return setError("Please choose a JPEG, PNG, WebP or GIF image.");
    if (file.size > MAX_BYTES) return setError("That image is over 2 MB. Please choose a smaller one.");

    setError(null);
    setUploading(true);
    const supabase = createClient();
    // A new file name each time, so browsers don't keep showing the old picture.
    const path = `${userId}/avatar-${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(path, file, { contentType: file.type });
    if (uploadError) {
      setUploading(false);
      return setError(uploadError.message);
    }

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ avatar_path: path })
      .eq("id", userId);
    if (updateError) {
      await supabase.storage.from("avatars").remove([path]);
      setUploading(false);
      return setError(updateError.message);
    }

    if (currentPath) await supabase.storage.from("avatars").remove([currentPath]);
    setUploading(false);
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      {currentPath ? (
        <Avatar src={avatarUrl(currentPath)} size={80} alt="Your avatar" />
      ) : (
        <div className="flex size-20 items-center justify-center rounded-full bg-surface-container-highest type-label-medium text-on-surface-variant">
          No picture
        </div>
      )}
      <div className="flex flex-col gap-2">
        <label
          className={buttonClasses("outlined", uploading ? "pointer-events-none opacity-60" : "") +
            " has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-secondary"}
        >
          {uploading ? "Uploading…" : currentPath ? "Change picture" : "Upload a picture"}
          <input
            type="file"
            accept={Object.keys(ALLOWED_TYPES).join(",")}
            onChange={onChange}
            disabled={uploading}
            className="sr-only"
          />
        </label>
        <span className="type-body-small text-on-surface-variant">JPEG, PNG, WebP or GIF, up to 2 MB</span>
        {error && (
          <p role="alert" className="type-body-small text-error">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
