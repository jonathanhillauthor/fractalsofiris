"use server";

import { unsubscribeByToken } from "@/lib/unsubscribe";

export type UnsubscribeState = { done?: boolean; error?: string };

export async function unsubscribe(_prev: UnsubscribeState, formData: FormData): Promise<UnsubscribeState> {
  const ok = await unsubscribeByToken(String(formData.get("token") ?? ""));
  return ok
    ? { done: true }
    : { error: "This link doesn't work any more. You can turn emails off on your account page instead." };
}
