import { Eye, Trash2 } from "lucide-react";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ActionForm } from "@/components/admin/action-form";
import { AdminHeader } from "@/components/admin/admin-header";
import { ActionButton, ConfirmButton } from "@/components/admin/confirm-button";
import { StoryEditor } from "@/components/admin/story-editor";
import { LoadingCards } from "@/components/site/loading";
import { Notice } from "@/components/site/page";
import { SetupNeeded } from "@/components/site/setup-needed";
import { TextLink } from "@/components/site/text-link";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox, Select, TextField } from "@/components/ui/text-field";
import { pageCountLabel } from "@/lib/config";
import { getStoryForEdit } from "@/lib/data/admin";
import { loadOrNull } from "@/lib/data/errors";
import { getLibrary, getPrereadIds } from "@/lib/data/library";
import { deleteStoryAndReturn, publishStory, saveStory, unpublishStory } from "../actions";
import { StoryDetailsFields } from "../story-details-fields";
import { StorylineOptions } from "../storyline-options";

export const metadata = { title: "Edit story" };

async function Editor({ params, searchParams }: PageProps<"/admin/stories/[id]">) {
  const { id } = await params;
  const query = await searchParams;
  const library = await loadOrNull(getLibrary);
  if (!library) return <SetupNeeded />;
  const found = await getStoryForEdit(id);
  if (!found) notFound();
  const { story, content } = found;
  const prereads = await getPrereadIds(story.id);
  const published = story.status === "published";

  return (
    <>
      <AdminHeader
        title={story.title}
        description={
          <>
            {published ? "Published" : "Draft"} · {pageCountLabel(story.word_count)} ·{" "}
            {published ? <TextLink href={`/stories/${story.slug}`}>/stories/{story.slug}</TextLink> : `/stories/${story.slug}`}
          </>
        }
        actions={
          <LinkButton href={`/admin/stories/${story.id}/preview`} variant="outlined" icon={<Eye size={18} />}>
            Preview
          </LinkButton>
        }
      />
      {query.created === "1" && (
        <Notice tone="success" role="status" className="mb-4">
          Draft created. Check the text below, then save and publish when you&apos;re ready.
        </Notice>
      )}
      {typeof query.warn === "string" && (
        <Notice tone="info" className="mb-4">
          {query.warn}
        </Notice>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <ActionForm action={saveStory} submitLabel="Save" pendingLabel="Saving…">
          <input type="hidden" name="id" value={story.id} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField name="title" label="Title" defaultValue={story.title} maxLength={200} required />
            <Select name="storyline_id" label="Storyline" defaultValue={story.storyline_id}>
              <StorylineOptions library={library} />
            </Select>
          </div>
          <TextField name="summary" label="Brief summary" defaultValue={story.summary} multiline rows={3} maxLength={600} />
          <TextField
            name="slug"
            label="Web address"
            defaultValue={story.slug}
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            supportingText="Lowercase letters, numbers and dashes. Changing it breaks old links."
            required
          />
          <StoryDetailsFields library={library} story={story} prereads={prereads} />
          <StoryEditor name="content" initialHtml={content} />
        </ActionForm>

        <aside className="flex flex-col gap-4" aria-label="Publishing">
          <Card variant="filled" className="flex flex-col gap-4 p-5">
            <h2 className="type-title-large">{published ? "Published" : "Publish"}</h2>
            <p className="type-body-medium text-on-surface-variant">
              {published
                ? "Readers can see this story. You can change who can read it."
                : "Save your changes first. Publishing makes the story visible in the library."}
            </p>
            <ActionForm action={publishStory} submitLabel={published ? "Update access" : "Publish"} pendingLabel="Publishing…">
              <input type="hidden" name="id" value={story.id} />
              <Select name="access_level" label="Who can read it" defaultValue={story.access_level}>
                {library.levels.map((level) => (
                  <option key={level.key} value={level.key}>
                    {level.name}
                  </option>
                ))}
              </Select>
              {!published && (
                <Checkbox
                  name="notify"
                  label="Notify subscribers"
                  supportingText="A popup on the site, and an email to everyone who hasn't turned emails off."
                  defaultChecked
                />
              )}
            </ActionForm>
            {published && (
              <ActionButton action={unpublishStory} fields={{ id: story.id }} variant="outlined">
                Unpublish (back to draft)
              </ActionButton>
            )}
          </Card>
          <Card className="p-5">
            <ConfirmButton
              action={deleteStoryAndReturn}
              fields={{ id: story.id }}
              label="Delete story"
              icon={<Trash2 size={18} />}
              title={`Delete “${story.title}”?`}
            >
              <p>The story and its text will be permanently deleted. This can&apos;t be undone.</p>
            </ConfirmButton>
          </Card>
        </aside>
      </div>
    </>
  );
}

export default function EditStoryPage(props: PageProps<"/admin/stories/[id]">) {
  return (
    <Suspense fallback={<LoadingCards count={2} />}>
      <Editor {...props} />
    </Suspense>
  );
}
