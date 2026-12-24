import { Suspense } from "react";
import { AdminHeader } from "@/components/admin/admin-header";
import { LoadingCards } from "@/components/site/loading";
import { SetupNeeded } from "@/components/site/setup-needed";
import { TextLink } from "@/components/site/text-link";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/text-field";
import { loadOrNull } from "@/lib/data/errors";
import { getLibrary } from "@/lib/data/library";
import { StoryDetailsFields } from "../story-details-fields";
import { StorylineOptions } from "../storyline-options";
import { NewStoryForm } from "./new-story-form";

export const metadata = { title: "New story" };

async function Form() {
  const library = await loadOrNull(getLibrary);
  if (!library) return <SetupNeeded />;
  if (library.storylines.length === 0) {
    return (
      <p className="type-body-large">
        First <TextLink href="/admin/storylines">add a storyline</TextLink> for the story to belong to.
      </p>
    );
  }
  return (
    <NewStoryForm
      details={<StoryDetailsFields library={library} />}
      storylineSelect={
        <Select name="storyline_id" label="Storyline">
          <StorylineOptions library={library} />
        </Select>
      }
    />
  );
}

export default function NewStoryPage() {
  return (
    <>
      <AdminHeader title="New story" description="It starts as a draft that only you can see." />
      <Card className="max-w-3xl p-6">
        <Suspense fallback={<LoadingCards count={1} />}>
          <Form />
        </Suspense>
      </Card>
    </>
  );
}
