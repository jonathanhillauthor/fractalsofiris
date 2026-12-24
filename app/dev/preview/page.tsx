import { notFound } from "next/navigation";
import { StorylineCard } from "@/components/library/storyline-card";
import { StoryCard } from "@/components/library/story-card";
import { WorldBar } from "@/components/library/world-bar";
import { StoryReader } from "@/components/reader/story-reader";
import { Page } from "@/components/site/page";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox, Select, TextField } from "@/components/ui/text-field";
import { Badge } from "@/components/ui/badge";
import { FeaturedExcerpts } from "@/components/home/featured-excerpts";
import { PrereadPicker } from "@/components/admin/preread-picker";
import { StoryEditor } from "@/components/admin/story-editor";
import { PollCard } from "@/components/polls/poll-card";
import { NotificationCenter } from "@/components/notifications/notification-center";
import { WorldSymbol } from "@/components/world/WorldSymbol";
import { SymbolPicker } from "@/app/admin/worlds/symbol-picker";
import { buildPollViews } from "@/lib/polls";
import { DEFAULT_WORLDS } from "@/lib/worlds/defaults";

const SAMPLE_POLL = buildPollViews(
  [{ id: "p1", question: "Which world should the next story visit?", status: "open", opened_at: "2026-12-01T10:00:00Z", closed_at: null, created_at: "", updated_at: "" }],
  [
    { id: "a", poll_id: "p1", label: "Iris", position: 0 },
    { id: "b", poll_id: "p1", label: "Zeiilesh", position: 1 },
    { id: "c", poll_id: "p1", label: "Somewhere new", position: 2 },
  ],
  [{ poll_id: "p1", option_id: "a", votes: 4 }, { poll_id: "p1", option_id: "b", votes: 7 }, { poll_id: "p1", option_id: "c", votes: 1 }],
  [],
)[0];

// DEVELOPMENT ONLY: shows the site's components with made-up data, so the
// look can be checked without a database. Returns 404 on the live site.
const WORLDS = DEFAULT_WORLDS.map(({ name, slug, color, symbol }, i) => ({
  id: String(i),
  slug,
  name,
  color,
  symbol,
  hasPublished: i === 0 || i === 4 || i === 7,
  draftCount: i === 1 ? 2 : 0,
}));

const SAMPLE_TEXT = `<h2>One</h2><p>The door had been painted shut for as long as anyone in the house could remember, which was not, Mara reflected, very long at all. <em>Seven years</em>, perhaps. Long enough for the paint to crack.</p><p>She put her palm flat against it. It was <strong>warm</strong>.</p><hr><p>In the morning the door was open, and the hallway beyond it went on further than the house did.</p>`;

export default function PreviewPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  const w1 = WORLDS[0];
  const w5 = WORLDS[4];
  return (
    <Page title="Component preview (development only)" width="lg">
      <FeaturedExcerpts
        excerpts={[
          { id: "e1", excerpt: "She put her palm flat against it. It was warm, and somewhere on the other side, something breathed.", story: { slug: "the-first-door", title: "The First Door" } },
          { id: "e2", excerpt: "Nobody lights the lantern on the hill. Somebody does anyway.", story: { slug: "lantern", title: "What the Lantern Saw" } },
        ]}
      />
      <div className="mt-6 flex items-center gap-2" data-testid="bell-sample">
        Bell sample:
        <NotificationCenter
          unreadCount={0}
          items={[
            { id: "n1", kind: "story", title: "New story: The First Door", body: "A painted-shut door, a warm hallway, and a house that is larger on the inside.", link: "/stories/the-first-door", createdAt: "2026-12-07T15:00:00Z", unread: false },
            { id: "n2", kind: "poll", title: "New poll: Which world should the next story visit?", body: "Have your say: vote in the new poll.", link: "/polls", createdAt: "2026-12-06T09:30:00Z", unread: false },
            { id: "n3", kind: "announcement", title: "The library is open", body: "", link: null, createdAt: "2026-12-01T12:00:00Z", unread: false },
          ]}
        />
      </div>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        <PollCard poll={SAMPLE_POLL} signedIn={false} />
        <PollCard poll={SAMPLE_POLL} signedIn />
        <PollCard poll={{ ...SAMPLE_POLL, myVote: "b", status: "closed" }} signedIn />
      </div>
      <div className="mt-10" />
      <WorldBar worlds={WORLDS} currentSlug="iris" />
      <div className="grid gap-6 md:grid-cols-2">
        <StoryCard
          slug="the-first-door"
          title="The First Door"
          summary="A painted-shut door, a warm hallway, and a house that is larger on the inside."
          word_count={2900}
          status="published"
          canRead
          world={w1}
        />
        <StoryCard
          slug="locked"
          title="What the Lantern Saw"
          summary="Nobody lights the lantern on the hill. Somebody does anyway."
          word_count={5200}
          status="published"
          canRead={false}
          lockedMessage="Sign in with a free account to read this story."
          showSignIn
          world={w5}
        />
        <StoryCard slug="draft" title="Untitled draft" summary="" word_count={0} status="draft" canRead world={WORLDS[11]} />
        {/* Signed-in reader's icons (the star can't save here: nobody is signed in). */}
        <StoryCard
          id="00000000-0000-4000-8000-000000000001"
          slug="saved-bookmarked"
          title="The Glass Sea"
          summary="Saved, bookmarked and part-way through."
          word_count={3400}
          status="published"
          canRead
          world={w5}
          year={12.5}
          storylineTitle="Storyline 1"
          reading={{ saved: true, bookmarked: true, finished: false, progress: 0.42 }}
          showProgress
        />
        <StoryCard
          id="00000000-0000-4000-8000-000000000002"
          slug="finished"
          title="The Lighthouse Keeper"
          summary="Finished, not saved."
          word_count={1800}
          status="published"
          canRead
          world={WORLDS[3]}
          reading={{ saved: false, bookmarked: false, finished: true, progress: null }}
        />
        <StorylineCard href="#" title="Storyline 1" description="Where it all begins." storyCount={3} world={w1} />
      </div>
      {/* Every world's frame, to check colours and icons in both themes. */}
      <h2 className="mt-10 mb-2 type-title-large">All twelve frames</h2>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-testid="all-frames">
        {WORLDS.map((w) => (
          <li key={w.slug}>
            <StorylineCard href="#" title={`${w.name} storyline`} description={w.color} storyCount={1} world={w} />
          </li>
        ))}
      </ul>
      {/* The admin symbol picker (on /admin/worlds), with sample data. */}
      <h2 className="mt-10 mb-2 type-title-large">Admin symbol picker</h2>
      <Card className="max-w-2xl p-5" data-testid="symbol-picker">
        <SymbolPicker id="preview-symbol" defaultValue="planet-zahnod" worldName="Zahnod" color="#7CC4FF" />
      </Card>
      {/* Choosing pre-reads (on the admin story forms), with sample data. */}
      <h2 className="mt-10 mb-2 type-title-large">Admin pre-read picker</h2>
      <Card className="max-w-2xl p-5" data-testid="preread-picker">
        <PrereadPicker
          storylines={[
            { id: "l1", label: "Storyline 1 (Iris)" },
            { id: "l2", label: "The Long Tide (Zeiilesh)" },
          ]}
          stories={[
            { id: "s1", title: "Prologue", storylineId: "l1", draft: false },
            { id: "s2", title: "The Second Door", storylineId: "l1", draft: true },
            { id: "s3", title: "The Glass Sea", storylineId: "l2", draft: false },
          ]}
          initial={["s1"]}
        />
      </Card>
      {/* The symbol at different heights: bold files up to 64 px, detailed above. */}
      <h2 className="mt-10 mb-2 type-title-large">Symbol sizes</h2>
      <div className="flex flex-wrap items-end gap-4" data-testid="symbol-sizes">
        {[24, 32, 44, 48, 64, 72, 96, 160].map((h) => (
          <figure key={h} className="flex flex-col items-center gap-1">
            <WorldSymbol symbol="planet-chingiide" height={h} name="Chingiide" />
            <figcaption className="type-label-small text-on-surface-variant">{h}px</figcaption>
          </figure>
        ))}
        <figure className="flex flex-col items-center gap-1">
          <WorldSymbol symbol="star" height={48} name="Old star" color="#7E57C2" />
          <figcaption className="type-label-small text-on-surface-variant">old icon</figcaption>
        </figure>
      </div>
      <Card className="mt-10 flex flex-col gap-4 p-6">
        <div className="flex flex-wrap gap-2">
          <Button>Filled</Button>
          <Button variant="tonal">Tonal</Button>
          <Button variant="outlined">Outlined</Button>
          <Button variant="text">Text</Button>
          <Button variant="elevated">Elevated</Button>
          <Button variant="danger">Delete</Button>
          <Button disabled>Disabled</Button>
          <span className="relative inline-flex items-center">
            Bell <Badge count={3} label="3 unread" className="ml-1" />
          </span>
        </div>
        <TextField name="demo" label="Text field" supportingText="Supporting text" />
        <TextField name="demo-error" label="With an error" error="This field is required" />
        <Select name="demo-select" label="Select">
          <option>Everyone</option>
          <option>Free account</option>
        </Select>
        <Checkbox name="demo-check" label="Notify subscribers" defaultChecked />
      </Card>
      <div className="mt-10">
        <StoryEditor name="content" initialHtml={SAMPLE_TEXT} />
      </div>
      <div className="mt-10">
        <StoryReader
          story={{
            title: "The First Door",
            summary: "A painted-shut door, a warm hallway, and a house that is larger on the inside.",
            word_count: 2900,
            status: "published",
            year: 12,
            world: w1,
            storyline: { slug: "storyline-1", title: "Storyline 1" },
          }}
          prereads={[
            { id: "p1", slug: "p1", title: "Prologue", read: true },
            { id: "p2", slug: "p2", title: "What the Lantern Saw", read: false },
          ]}
          html={SAMPLE_TEXT}
          signedIn
          previous={{ slug: "a", title: "Prologue" }}
          next={{ slug: "b", title: "The Second Door" }}
        />
      </div>
    </Page>
  );
}
