"use server";

import { refresh } from "next/cache";
import { dbMessage, requireAdmin, text, type ActionState } from "@/lib/admin";
import { notifySubscribers } from "@/lib/notify";
import { cleanPollOptions, MAX_POLL_OPTIONS, MIN_POLL_OPTIONS } from "@/lib/polls";

type Admin = Awaited<ReturnType<typeof requireAdmin>>["supabase"];

async function notifyAboutPoll(supabase: Admin, question: string, id: string) {
  const result = await notifySubscribers(supabase, {
    kind: "poll",
    title: `New poll: ${question}`,
    body: "Have your say: vote in the new poll.",
    link: `/polls#poll-${id}`,
    email: true,
  });
  return ` ${result.message}`;
}

export async function createPoll(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const question = text(formData, "question");
  const options = cleanPollOptions(formData.getAll("option").map(String));
  const openNow = text(formData, "status") === "open";
  const notify = formData.get("notify") === "on";

  if (!question || question.length > 300) return { error: "The question must be 1 to 300 characters." };
  if (options.length < MIN_POLL_OPTIONS || options.length > MAX_POLL_OPTIONS)
    return { error: `Please give ${MIN_POLL_OPTIONS} to ${MAX_POLL_OPTIONS} different answers.` };
  if (options.some((o) => o.length > 150)) return { error: "Each answer can be up to 150 characters." };

  const now = new Date().toISOString();
  const { data: poll, error } = await supabase
    .from("polls")
    .insert({ question, status: openNow ? "open" : "draft", opened_at: openNow ? now : null })
    .select("id")
    .single();
  if (error) return { error: dbMessage(error) };

  const { error: optionsError } = await supabase
    .from("poll_options")
    .insert(options.map((label, position) => ({ poll_id: poll.id, label, position })));
  if (optionsError) {
    // Don't leave a poll without answers behind.
    await supabase.from("polls").delete().eq("id", poll.id);
    return { error: dbMessage(optionsError) };
  }

  const note = openNow && notify ? await notifyAboutPoll(supabase, question, poll.id) : "";
  refresh();
  return { message: (openNow ? "Poll opened." : "Draft saved.") + note };
}

export async function openPoll(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const id = text(formData, "id");
  const notify = formData.get("notify") === "on";
  const { data: poll, error } = await supabase
    .from("polls")
    .update({ status: "open", opened_at: new Date().toISOString(), closed_at: null })
    .eq("id", id)
    .eq("status", "draft")
    .select("question")
    .maybeSingle();
  if (error) return { error: dbMessage(error) };
  if (!poll) return { error: "Only draft polls can be opened." };
  const note = notify ? await notifyAboutPoll(supabase, poll.question, id) : "";
  refresh();
  return { message: "Poll opened." + note };
}

export async function closePoll(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase
    .from("polls")
    .update({ status: "closed", closed_at: new Date().toISOString() })
    .eq("id", text(formData, "id"));
  if (error) return { error: dbMessage(error) };
  refresh();
  return { message: "Poll closed. The results stay visible." };
}

export async function reopenPoll(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("polls").update({ status: "open", closed_at: null }).eq("id", text(formData, "id"));
  if (error) return { error: dbMessage(error) };
  refresh();
  return { message: "Poll reopened." };
}

export async function deletePoll(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("polls").delete().eq("id", text(formData, "id"));
  if (error) return { error: dbMessage(error) };
  refresh();
  return { message: "Poll deleted." };
}
