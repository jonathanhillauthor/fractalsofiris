"use server";

import { refresh } from "next/cache";
import { dbMessage, requireAdmin, text, type ActionState } from "@/lib/admin";
import { SLUG_PATTERN } from "@/lib/slug";
import { isWorldSymbol } from "@/lib/worlds/symbols";

export async function updateWorld(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const id = text(formData, "id");
  const name = text(formData, "name");
  const slug = text(formData, "slug").toLowerCase();
  const color = text(formData, "color");
  const symbol = text(formData, "symbol");
  const description = text(formData, "description");

  if (!name || name.length > 60) return { error: "The name must be 1 to 60 characters." };
  if (!SLUG_PATTERN.test(slug)) return { error: "The web address may only use lowercase letters, numbers and dashes." };
  if (!/^#[0-9a-f]{6}$/i.test(color)) return { error: "The colour must be a hex value like #7E57C2." };
  if (!isWorldSymbol(symbol)) return { error: "Please choose a symbol from the list." };
  if (description.length > 500) return { error: "The description must be 500 characters or fewer." };

  const { error } = await supabase
    .from("worlds")
    .update({ name, slug, color: color.toUpperCase(), symbol, description: description || null })
    .eq("id", id);
  if (error) return { error: dbMessage(error) };
  refresh();
  return { message: `Saved ${name}.` };
}
