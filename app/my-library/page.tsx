import { BookmarkPlus, ChevronDown, LibraryBig, Star } from "lucide-react";
import { Suspense } from "react";
import { EmptyState } from "@/components/library/empty-state";
import { StoryCard } from "@/components/library/story-card";
import { SavedList, SavedStoreProvider } from "@/components/reading/my-library-client";
import { LoadingCards } from "@/components/site/loading";
import { Page } from "@/components/site/page";
import { SetupNeeded } from "@/components/site/setup-needed";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { loadOrNull } from "@/lib/data/errors";
import { getLibrary, getViewer, type StoryCardData } from "@/lib/data/library";
import { sortMyLibrary } from "@/lib/reading/my-library-lists";
import { getMyProgress } from "@/lib/reading/progress";
import { cardStatus, type StoryProgressRow } from "@/lib/reading/status";

export const metadata = { title: "My Library" };

// My Library: open to everyone. Signed-in readers see Continue reading,
// Saved stories and (collapsed) Finished. Visitors see a sign-in card, worked
// out on the server so there's no flash, and no reading data is queried for them.

function SignInPrompt() {
  return (
    <Card variant="filled" className="flex flex-col items-start gap-4 p-6 sm:p-8">
      <BookmarkPlus size={32} aria-hidden="true" className="text-secondary" />
      <h2 className="type-headline-small">Sign in to save and bookmark stories</h2>
      <p className="max-w-prose type-body-large text-on-surface-variant">
        With a free account, My Library keeps the stories you star, takes you back to where you left off, and
        keeps track of the stories you&apos;ve finished.
      </p>
      <div className="flex flex-wrap gap-3">
        <LinkButton href="/login">Sign in</LinkButton>
        <LinkButton href="/signup" variant="outlined">
          Create a free account
        </LinkButton>
      </div>
    </Card>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <h2 id={id} className="type-headline-small">
        {title}
      </h2>
      {children}
    </section>
  );
}

const browseButton = (
  <LinkButton href="/library" variant="tonal" icon={<LibraryBig size={18} />}>
    Browse the Story Library
  </LinkButton>
);

async function MyLibraryContent() {
  const viewer = await getViewer();
  if (!viewer.signedIn) return <SignInPrompt />;

  const [library, rows] = await Promise.all([loadOrNull(getLibrary), loadOrNull(getMyProgress)]);
  if (!library) return <SetupNeeded />;
  if (!rows) return <SetupNeeded file="supabase/bookmarks-library-map-all.sql" />;

  const cards = new Map<string, StoryCardData>();
  for (const story of library.stories) {
    const card = library.toCard(story);
    if (card) cards.set(story.id, card);
  }
  // Only published stories this reader can open (locked or unpublished ones stay hidden).
  const lists = sortMyLibrary(rows, (id) => {
    const card = cards.get(id);
    return !!card && card.canRead && card.status === "published";
  });

  const renderCard = (row: StoryProgressRow, showProgress = false) => {
    const story = cards.get(row.story_id)!;
    return (
      <StoryCard
        {...story}
        storylineTitle={story.storyline.title}
        reading={cardStatus(row)}
        showProgress={showProgress}
      />
    );
  };

  return (
    <SavedStoreProvider initial={Object.fromEntries(rows.map((r) => [r.story_id, !!r.saved_at]))}>
      <div className="flex flex-col gap-12">
        <Section id="continue-heading" title="Continue reading">
          {lists.continueReading.length === 0 ? (
            <EmptyState
              headingLevel="h3"
              icon={<BookmarkPlus size={32} />}
              title="Stories you start will appear here"
              action={browseButton}
            >
              Open any story and My Library will remember where you got to.
            </EmptyState>
          ) : (
            <ol className="grid gap-6 md:grid-cols-2">
              {lists.continueReading.map((row) => (
                <li key={row.story_id}>{renderCard(row, true)}</li>
              ))}
            </ol>
          )}
        </Section>

        <Section id="saved-heading" title="Saved stories">
          <SavedList
            items={lists.saved.map((row) => ({ id: row.story_id, card: renderCard(row) }))}
            empty={
              <EmptyState
                headingLevel="h3"
                icon={<Star size={32} />}
                title="Tap the star on any story to save it here"
                action={browseButton}
              >
                Saved stories stay here until you un-star them.
              </EmptyState>
            }
          />
        </Section>

        {lists.finished.length > 0 && (
          <details className="group flex flex-col gap-4">
            <summary className="state-layer flex w-fit cursor-pointer list-none items-center gap-2 rounded-full py-2 pr-4 pl-2 [&::-webkit-details-marker]:hidden">
              <ChevronDown size={24} aria-hidden="true" className="transition-transform group-open:rotate-180" />
              <h2 className="type-headline-small">Finished ({lists.finished.length})</h2>
            </summary>
            <ol className="mt-4 grid gap-6 md:grid-cols-2">
              {lists.finished.map((row) => (
                <li key={row.story_id}>{renderCard(row)}</li>
              ))}
            </ol>
          </details>
        )}
      </div>
    </SavedStoreProvider>
  );
}

export default function MyLibraryPage() {
  return (
    <Page title="My Library" description="Your saved stories, and the ones you're part-way through." width="lg">
      <Suspense fallback={<LoadingCards />}>
        <MyLibraryContent />
      </Suspense>
    </Page>
  );
}
