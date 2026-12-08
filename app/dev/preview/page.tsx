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
import { StoryEditor } from "@/components/admin/story-editor";
import { PollCard } from "@/components/polls/poll-card";
import { NotificationCenter } from "@/components/notifications/notification-center";
import { buildPollViews } from "@/lib/polls";

const SAMPLE_POLL = buildPollViews(
  [{ id: "p1", question: "Which world should the next story visit?", status: "open", opened_at: "2026-12-01T10:00:00Z", closed_at: null, created_at: "", updated_at: "" }],
  [
    { id: "a", poll_id: "p1", label: "World 1", position: 0 },
    { id: "b", poll_id: "p1", label: "World 5", position: 1 },
    { id: "c", poll_id: "p1", label: "Somewhere new", position: 2 },
  ],
  [{ poll_id: "p1", option_id: "a", votes: 4 }, { poll_id: "p1", option_id: "b", votes: 7 }, { poll_id: "p1", option_id: "c", votes: 1 }],
  [],
)[0];

// DEVELOPMENT ONLY: shows the site's components with made-up data, so the
// look can be checked without a database. Returns 404 on the live site.
const WORLDS = [
  ["World 1", "#7E57C2", "star"],
  ["World 2", "#2E9E6B", "leaf"],
  ["World 3", "#C0504D", "flame"],
  ["World 4", "#2B7BB9", "waves"],
  ["World 5", "#D4A017", "sun"],
  ["World 6", "#5C6BC0", "moon"],
  ["World 7", "#8D6E63", "mountain"],
  ["World 8", "#00897B", "gem"],
  ["World 9", "#AD1457", "feather"],
  ["World 10", "#6D8B2F", "sprout"],
  ["World 11", "#E07A2F", "key"],
  ["World 12", "#546E7A", "eye"],
].map(([name, color, symbol], i) => ({
  id: String(i),
  slug: `world-${i + 1}`,
  name,
  color,
  symbol,
  hasPublished: i === 0 || i === 4,
  clickable: i === 0 || i === 4,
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
          { id: "e1", excerpt: "She put her palm flat against it. It was warm, and somewhere on the other side, something breathed.", story: { slug: "the-first-door", title: "The First Door", world: w1 } },
          { id: "e2", excerpt: "Nobody lights the lantern on the hill. Somebody does anyway.", story: { slug: "lantern", title: "What the Lantern Saw", world: w5 } },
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
      <WorldBar worlds={WORLDS} currentSlug="world-1" />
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
            world: w1,
            storyline: { slug: "storyline-1", title: "Storyline 1" },
          }}
          html={SAMPLE_TEXT}
          signedIn
          previous={{ slug: "a", title: "Prologue" }}
          next={{ slug: "b", title: "The Second Door" }}
        />
      </div>
    </Page>
  );
}
