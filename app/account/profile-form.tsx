"use client";

import { useActionState, useState } from "react";
import { FormMessage } from "@/components/auth-form";
import { Button } from "@/components/ui/button";
import { Checkbox, TextField } from "@/components/ui/text-field";
import type { Profile } from "@/lib/profile";
import { updateProfile } from "./actions";

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, formAction, pending] = useActionState(updateProfile, {});
  const [bio, setBio] = useState(profile.bio ?? "");

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <TextField
        name="display_name"
        label="Account name (only visible to you and the author)"
        defaultValue={profile.display_name ?? ""}
        maxLength={50}
        autoComplete="nickname"
      />

      <TextField
        multiline
        name="bio"
        label="Short bio (private for now)"
        value={bio}
        onChange={(e) => setBio(e.target.value)}
        maxLength={280}
        rows={3}
        supportingText={`${bio.length}/280`}
      />

      <Checkbox name="newsletter_opt_in" label="Send me the newsletter" defaultChecked={profile.newsletter_opt_in} />

      <Button type="submit" disabled={pending} className="self-start">
        {pending ? "Saving…" : "Save profile"}
      </Button>
      <FormMessage state={state} />
    </form>
  );
}
