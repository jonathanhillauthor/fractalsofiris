"use client";

import { useActionState, useState } from "react";
import { FormMessage } from "@/components/auth-form";
import type { Profile } from "@/lib/profile";
import { updateProfile } from "./actions";

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, formAction, pending] = useActionState(updateProfile, {});
  const [bio, setBio] = useState(profile.bio ?? "");

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm font-medium">
        Display name (shown publicly)
        <input
          name="display_name"
          defaultValue={profile.display_name ?? ""}
          maxLength={50}
          autoComplete="nickname"
          className="rounded border border-zinc-300 px-3 py-2 font-normal"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium">
        Short bio (private for now)
        <textarea
          name="bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          maxLength={280}
          rows={3}
          className="rounded border border-zinc-300 px-3 py-2 font-normal"
        />
        <span className="text-xs font-normal text-zinc-500">{bio.length}/280</span>
      </label>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="newsletter_opt_in"
          defaultChecked={profile.newsletter_opt_in}
        />
        Send me the newsletter
      </label>

      <button
        type="submit"
        disabled={pending}
        className="self-start rounded bg-zinc-900 px-4 py-2 text-white disabled:opacity-50"
      >
        {pending ? "Saving…" : "Save profile"}
      </button>
      <FormMessage state={state} />
    </form>
  );
}
