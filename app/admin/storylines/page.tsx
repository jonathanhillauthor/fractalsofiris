import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { Suspense } from "react";
import { ActionForm } from "@/components/admin/action-form";
import { AdminHeader } from "@/components/admin/admin-header";
import { ActionButton, ConfirmButton } from "@/components/admin/confirm-button";
import { LoadingCards } from "@/components/site/loading";
import { SetupNeeded } from "@/components/site/setup-needed";
import { Card } from "@/components/ui/card";
import { Select, TextField } from "@/components/ui/text-field";
import { WorldSymbol } from "@/components/world/WorldSymbol";
import { loadOrNull } from "@/lib/data/errors";
import { getLibrary } from "@/lib/data/library";
import { createStoryline, deleteStoryline, moveStoryline, updateStoryline } from "./actions";

export const metadata = { title: "Storylines" };

async function Storylines() {
  const library = await loadOrNull(getLibrary);
  if (!library) return <SetupNeeded />;
  const { worlds, storylines } = library;

  return (
    <div className="flex flex-col gap-8">
      <Card variant="filled" className="p-5">
        <h2 className="mb-4 type-title-large">Add a storyline</h2>
        <ActionForm action={createStoryline} submitLabel="Add storyline" pendingLabel="Adding…">
          <div className="grid gap-4 sm:grid-cols-2">
            <Select id="new-world" name="world_id" label="World" defaultValue={worlds[0]?.id}>
              {worlds.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </Select>
            <TextField id="new-title" name="title" label="Title" maxLength={100} required />
          </div>
          <TextField id="new-description" name="description" label="Description (optional)" multiline rows={2} maxLength={1000} />
        </ActionForm>
      </Card>

      {worlds
        .filter((w) => storylines.some((l) => l.world_id === w.id))
        .map((world) => {
          const lines = storylines.filter((l) => l.world_id === world.id);
          return (
            <section key={world.id} aria-labelledby={`world-${world.id}`}>
              <h2 id={`world-${world.id}`} className="mb-3 flex items-center gap-2 type-title-large">
                <WorldSymbol symbol={world.symbol} height={40} name={world.name} decorative color={world.color} /> {world.name}
              </h2>
              <ul className="flex flex-col gap-3">
                {lines.map((line, i) => {
                  const stories = library.storiesIn(line.id).length;
                  return (
                    <li key={line.id}>
                      <Card className="p-5">
                        <ActionForm
                          action={updateStoryline}
                          submitLabel="Save"
                          variant="tonal"
                          footer={
                            <div className="ml-auto flex flex-wrap items-center gap-1">
                              <ActionButton action={moveStoryline} fields={{ id: line.id, direction: "up" }} label="Move up" icon={<ArrowUp size={18} />} disabled={i === 0} />
                              <ActionButton action={moveStoryline} fields={{ id: line.id, direction: "down" }} label="Move down" icon={<ArrowDown size={18} />} disabled={i === lines.length - 1} />
                              <ConfirmButton
                                action={deleteStoryline}
                                fields={{ id: line.id }}
                                label="Remove"
                                icon={<Trash2 size={18} />}
                                title={`Remove “${line.title}”?`}
                                confirmLabel={stories ? `Remove it and ${stories} ${stories === 1 ? "story" : "stories"}` : "Remove"}
                              >
                                {stories > 0 ? (
                                  <p>
                                    <strong className="text-error">
                                      This will also delete {stories} {stories === 1 ? "story" : "stories"}
                                    </strong>{" "}
                                    in this storyline, including their text. This can&apos;t be undone.
                                  </p>
                                ) : (
                                  <p>This storyline has no stories. It will be removed.</p>
                                )}
                              </ConfirmButton>
                            </div>
                          }
                        >
                          <input type="hidden" name="id" value={line.id} />
                          <div className="grid gap-4 sm:grid-cols-2">
                            <TextField id={`title-${line.id}`} name="title" label="Title" defaultValue={line.title} maxLength={100} required />
                            <TextField
                              id={`slug-${line.id}`}
                              name="slug"
                              label="Web address"
                              defaultValue={line.slug}
                              pattern="[a-z0-9]+(-[a-z0-9]+)*"
                              supportingText={`${stories} ${stories === 1 ? "story" : "stories"} · ${line.publishedCount} published`}
                              required
                            />
                          </div>
                          <TextField
                            id={`description-${line.id}`}
                            name="description"
                            label="Description (optional)"
                            defaultValue={line.description ?? ""}
                            multiline
                            rows={2}
                            maxLength={1000}
                          />
                        </ActionForm>
                      </Card>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
    </div>
  );
}

export default function AdminStorylinesPage() {
  return (
    <>
      <AdminHeader title="Storylines" description="Each world holds storylines; each storyline holds stories in reading order." />
      <Suspense fallback={<LoadingCards />}>
        <Storylines />
      </Suspense>
    </>
  );
}
