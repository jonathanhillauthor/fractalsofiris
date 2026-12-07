import { ArrowDown, ArrowUp, Eye, EyeOff, Trash2 } from "lucide-react";
import { Suspense } from "react";
import { ActionForm } from "@/components/admin/action-form";
import { AdminHeader } from "@/components/admin/admin-header";
import { ActionButton, ConfirmButton } from "@/components/admin/confirm-button";
import { EmptyState } from "@/components/library/empty-state";
import { LoadingCards } from "@/components/site/loading";
import { SetupNeeded } from "@/components/site/setup-needed";
import { Card } from "@/components/ui/card";
import { Select, TextField } from "@/components/ui/text-field";
import { cn } from "@/lib/cn";
import { loadOrNull } from "@/lib/data/errors";
import { getExcerpts } from "@/lib/data/home";
import { getLibrary } from "@/lib/data/library";
import { addExcerpt, deleteExcerpt, moveExcerpt, toggleExcerpt, updateExcerpt } from "./actions";

export const metadata = { title: "Home excerpts" };

async function Excerpts() {
  const [library, excerpts] = await Promise.all([loadOrNull(getLibrary), loadOrNull(getExcerpts)]);
  if (!library || !excerpts) return <SetupNeeded />;
  const published = library.stories.filter((s) => s.status === "published");
  const titleOf = (id: string) => library.stories.find((s) => s.id === id)?.title ?? "(deleted story)";

  return (
    <div className="flex flex-col gap-8">
      <Card variant="filled" className="p-5">
        <h2 className="mb-4 type-title-large">Add an excerpt</h2>
        {published.length === 0 ? (
          <p className="type-body-medium text-on-surface-variant">Publish a story first; excerpts link to a published story.</p>
        ) : (
          <ActionForm action={addExcerpt} submitLabel="Add excerpt" pendingLabel="Adding…">
            <Select id="new-story" name="story_id" label="Story">
              {published.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </Select>
            <TextField id="new-excerpt" name="excerpt" label="Excerpt (paste a passage)" multiline rows={5} maxLength={3000} required />
          </ActionForm>
        )}
      </Card>

      {excerpts.length === 0 ? (
        <EmptyState title="No excerpts yet">When there are none, the home page simply leaves this section out.</EmptyState>
      ) : (
        <ol className="flex flex-col gap-3">
          {excerpts.map((e, i) => (
            <li key={e.id}>
              <Card className={cn("p-5", !e.is_active && "opacity-70")}>
                <p className="mb-3 type-title-medium">
                  {titleOf(e.story_id)}{" "}
                  <span className="type-label-medium text-on-surface-variant">{e.is_active ? "· Shown" : "· Hidden"}</span>
                </p>
                <ActionForm
                  action={updateExcerpt}
                  submitLabel="Save"
                  variant="tonal"
                  footer={
                    <div className="ml-auto flex flex-wrap items-center gap-1">
                      <ActionButton action={moveExcerpt} fields={{ id: e.id, direction: "up" }} label="Move up" icon={<ArrowUp size={18} />} disabled={i === 0} />
                      <ActionButton action={moveExcerpt} fields={{ id: e.id, direction: "down" }} label="Move down" icon={<ArrowDown size={18} />} disabled={i === excerpts.length - 1} />
                      <ActionButton
                        action={toggleExcerpt}
                        fields={{ id: e.id, active: String(!e.is_active) }}
                        icon={e.is_active ? <EyeOff size={18} /> : <Eye size={18} />}
                      >
                        {e.is_active ? "Hide" : "Show"}
                      </ActionButton>
                      <ConfirmButton action={deleteExcerpt} fields={{ id: e.id }} label="Delete" icon={<Trash2 size={18} />} title="Delete this excerpt?">
                        <p>It will be removed from the home page. The story itself isn&apos;t affected.</p>
                      </ConfirmButton>
                    </div>
                  }
                >
                  <input type="hidden" name="id" value={e.id} />
                  <TextField id={`excerpt-${e.id}`} name="excerpt" label="Excerpt" defaultValue={e.excerpt} multiline rows={4} maxLength={3000} required />
                </ActionForm>
              </Card>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default function AdminExcerptsPage() {
  return (
    <>
      <AdminHeader title="Home excerpts" description="Passages featured on the home page, in this order. Only shown ones appear." />
      <Suspense fallback={<LoadingCards />}>
        <Excerpts />
      </Suspense>
    </>
  );
}
