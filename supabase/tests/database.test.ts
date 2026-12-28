// Tests the real migrations (and the combined SQL file) in PostgreSQL, checking
// that row-level security lets each kind of person do exactly what they should.
// Run with `npm test`. See db-harness.ts for how Supabase is stood in for.
import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { BUNDLES, combinedSql } from "../../scripts/build-combined-sql.mjs";
import { readFileSync } from "node:fs";
import { DEFAULT_WORLDS } from "../../lib/worlds/defaults";
import { as, createUser, fails, freshDatabase, migrationFiles, readMigration } from "./db-harness";

const FAN_ACCOUNTS = "20261205174453_fan_profiles.sql";

type World = { position: number; name: string; slug: string; color: string; symbol: string };

// The twelve worlds as work order 5 names them, in order (lib/worlds/defaults.ts).
const REAL_WORLDS: World[] = DEFAULT_WORLDS;

// The colours work order 5 gave them, before 20261209200000 swapped the blue
// and purple pairs (Iris and Shgoyar became the purple worlds).
const WORK_ORDER_5_COLOURS: Record<string, string> = {
  iris: "#1E4FD8",
  voepoeph: "#7B2FBF",
  zahnod: "#C9A0FF",
  shgoyar: "#7CC4FF",
};
const WORK_ORDER_5_WORLDS: World[] = REAL_WORLDS.map((w) => ({ ...w, color: WORK_ORDER_5_COLOURS[w.slug] ?? w.color }));

describe("migrations", () => {
  it("apply in order on an empty database", async () => {
    const db = await freshDatabase();
    const { rows } = await db.query<{ n: number }>("select count(*)::int as n from public.worlds");
    expect(rows[0].n).toBe(12);
  });

  it("can be run a second time without errors (idempotent)", async () => {
    const db = await freshDatabase();
    for (const f of migrationFiles().filter((f) => f > FAN_ACCOUNTS)) await db.exec(readMigration(f));
    const { rows } = await db.query<{ n: number }>("select count(*)::int as n from public.storylines");
    expect(rows[0].n).toBe(1);
    const worlds = await db.query<{ n: number }>("select count(*)::int as n from public.worlds");
    expect(worlds.rows[0].n).toBe(12);
  });

  it("the combined file is up to date with the migrations", () => {
    // Ignore Windows/Unix line-ending differences from Git checkouts.
    const lf = (s: string) => s.replace(/\r\n/g, "\n");
    expect(lf(readFileSync("supabase/whole-site-v1-all.sql", "utf8"))).toBe(lf(combinedSql()));
  });

  it("the combined file applies (twice) on a work-order-1 database with existing users", async () => {
    const db = await freshDatabase({ upTo: FAN_ACCOUNTS });
    const author = await createUser(db, "author@example.com", { admin: true });
    await db.exec(combinedSql());
    await db.exec(combinedSql());
    const { rows } = await db.query<{ role: string; email_notifications: boolean; token: string | null }>(
      "select role, email_notifications, unsubscribe_token::text as token from public.profiles where id = $1",
      [author.id],
    );
    expect(rows[0]).toMatchObject({ role: "author", email_notifications: true });
    expect(rows[0].token).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("seeds the 12 real worlds, Storyline 1 in Iris, and the two access levels", async () => {
    const db = await freshDatabase();
    const worlds = await db.query<World>("select position, name, slug, color, symbol from public.worlds order by position");
    expect(worlds.rows).toEqual(REAL_WORLDS);
    const storyline = await db.query<{ title: string; world: string }>(
      "select s.title, w.name as world from public.storylines s join public.worlds w on w.id = s.world_id",
    );
    expect(storyline.rows).toEqual([{ title: "Storyline 1", world: "Iris" }]);
    const levels = await db.query<{ key: string; rank: number }>("select key, rank from public.access_levels order by rank");
    expect(levels.rows).toEqual([
      { key: "everyone", rank: 0 },
      { key: "free", rank: 10 },
    ]);
  });
});

describe("row-level security", () => {
  let db: PGlite;
  let admin: { id: string };
  let fan: { id: string };
  let otherFan: { id: string };
  let storylineId: string;

  async function addStory(slug: string, status: "draft" | "published", access: "everyone" | "free") {
    const { rows } = await db.query<{ id: string }>(
      `insert into public.stories (storyline_id, slug, title, status, access_level, published_at)
       values ($1, $2, $2, $3, $4, case when $3 = 'published' then now() end) returning id`,
      [storylineId, slug, status, access],
    );
    await db.query("insert into public.story_bodies (story_id, content) values ($1, $2)", [rows[0].id, `<p>${slug} text</p>`]);
    return rows[0].id;
  }

  beforeAll(async () => {
    db = await freshDatabase();
    admin = await createUser(db, "author@example.com", { admin: true });
    fan = await createUser(db, "fan@example.com");
    otherFan = await createUser(db, "other@example.com");
    storylineId = (await db.query<{ id: string }>("select id from public.storylines")).rows[0].id;
  });

  describe("library and story text", () => {
    it("hides a storyline from readers until it has a published story", async () => {
      expect(await as(db, null, "select id from public.storylines")).toHaveLength(0);
      expect(await as(db, fan, "select id from public.storylines")).toHaveLength(0);
      expect(await as(db, admin, "select id from public.storylines")).toHaveLength(1);
    });

    it("shows published stories to everyone, drafts only to the admin", async () => {
      await addStory("open-story", "published", "everyone");
      await addStory("members-story", "published", "free");
      await addStory("draft-story", "draft", "everyone");

      const slugs = async (who: { id: string } | null) =>
        (await as<{ slug: string }>(db, who, "select slug from public.stories order by slug")).map((r) => r.slug);
      expect(await slugs(null)).toEqual(["members-story", "open-story"]);
      expect(await slugs(fan)).toEqual(["members-story", "open-story"]);
      expect(await slugs(admin)).toEqual(["draft-story", "members-story", "open-story"]);
      expect(await as(db, null, "select id from public.storylines")).toHaveLength(1);
    });

    it("only returns story text to people allowed to read it", async () => {
      const bodies = async (who: { id: string } | null) =>
        (
          await as<{ slug: string }>(
            db,
            who,
            "select s.slug from public.story_bodies b join public.stories s on s.id = b.story_id order by s.slug",
          )
        ).map((r) => r.slug);
      // Visitors: only "Everyone" stories. (They can't even join to drafts.)
      expect(await bodies(null)).toEqual(["open-story"]);
      // Signed in: "Everyone" and "Free account" stories, never drafts.
      expect(await bodies(fan)).toEqual(["members-story", "open-story"]);
      expect(await bodies(admin)).toEqual(["draft-story", "members-story", "open-story"]);

      // Asking directly by id for locked text returns nothing.
      const members = await db.query<{ id: string }>("select id from public.stories where slug = 'members-story'");
      expect(await as(db, null, "select content from public.story_bodies where story_id = $1", [members.rows[0].id])).toEqual([]);
    });

    it("answers can_read_story() the same way", async () => {
      const id = (await db.query<{ id: string }>("select id from public.stories where slug = 'members-story'")).rows[0].id;
      const ask = async (who: { id: string } | null) =>
        (await as<{ ok: boolean }>(db, who, "select public.can_read_story($1) as ok", [id]))[0].ok;
      expect(await ask(null)).toBe(false);
      expect(await ask(fan)).toBe(true);
    });

    it("lets only the admin change worlds, storylines, stories and text", async () => {
      await fails(as(db, fan, "insert into public.stories (storyline_id, slug, title) values ($1, 'x', 'x')", [storylineId]));
      await fails(as(db, null, "insert into public.stories (storyline_id, slug, title) values ($1, 'y', 'y')", [storylineId]));
      expect(await as(db, fan, "update public.worlds set name = 'Hacked' returning id")).toEqual([]);
      expect(await as(db, fan, "update public.story_bodies set content = 'x' returning story_id")).toEqual([]);
      expect(await as(db, fan, "delete from public.stories returning id")).toEqual([]);

      const renamed = await as(db, admin, "update public.worlds set name = 'Renamed' where slug = 'voepoeph' returning id");
      expect(renamed).toHaveLength(1);
      const created = await as(
        db,
        admin,
        "insert into public.storylines (world_id, slug, title) select id, 'second', 'Second' from public.worlds where slug = 'iris' returning id",
      );
      expect(created).toHaveLength(1);
    });
  });

  describe("profiles", () => {
    it("lets people turn their own emails off, but never change their role", async () => {
      expect(await as(db, fan, "update public.profiles set email_notifications = false where id = $1 returning id", [fan.id])).toHaveLength(1);
      await fails(as(db, fan, "update public.profiles set role = 'author' where id = $1", [fan.id]));
      await fails(as(db, fan, "update public.profiles set unsubscribe_token = gen_random_uuid() where id = $1", [fan.id]));
      expect(await as(db, fan, "update public.profiles set email_notifications = false where id = $1 returning id", [otherFan.id])).toEqual([]);
      await db.query("update public.profiles set email_notifications = true where id = $1", [fan.id]);
    });

    it("unsubscribe links work without signing in, only with the right token", async () => {
      const token = (await db.query<{ t: string }>("select unsubscribe_token::text as t from public.profiles where id = $1", [otherFan.id])).rows[0].t;
      expect((await as<{ ok: boolean }>(db, null, "select public.unsubscribe_email(gen_random_uuid()) as ok"))[0].ok).toBe(false);
      expect((await as<{ ok: boolean }>(db, null, "select public.unsubscribe_email($1) as ok", [token]))[0].ok).toBe(true);
      const { rows } = await db.query<{ on: boolean }>("select email_notifications as on from public.profiles where id = $1", [otherFan.id]);
      expect(rows[0].on).toBe(false);
    });
  });

  describe("feedback", () => {
    it("anyone can send feedback, nobody but the admin can read it", async () => {
      await as(db, null, "insert into public.feedback (email, message) values ('v@example.com', 'More maps please')");
      await as(db, fan, "insert into public.feedback (user_id, message) values ($1, 'Audiobooks!')", [fan.id]);
      await fails(as(db, null, "insert into public.feedback (user_id, message) values ($1, 'pretend')", [fan.id]));
      await fails(as(db, fan, "insert into public.feedback (user_id, message) values ($1, 'pretend')", [otherFan.id]));
      await fails(as(db, null, "select id from public.feedback"));
      expect(await as(db, fan, "select id from public.feedback")).toEqual([]);
      expect(await as(db, admin, "select id from public.feedback")).toHaveLength(2);
      expect(await as(db, admin, "update public.feedback set status = 'read' returning id")).toHaveLength(2);
    });
  });

  describe("polls", () => {
    let pollId: string;
    let optionA: string;
    let optionB: string;

    beforeAll(async () => {
      const poll = await as<{ id: string }>(db, admin, "insert into public.polls (question, status) values ('Which world next?', 'open') returning id");
      pollId = poll[0].id;
      const options = await as<{ id: string }>(
        db,
        admin,
        "insert into public.poll_options (poll_id, label, position) values ($1, 'A', 0), ($1, 'B', 1) returning id",
        [pollId],
      );
      [optionA, optionB] = options.map((o) => o.id);
    });

    it("visitors can see polls but not vote", async () => {
      expect(await as(db, null, "select id from public.polls")).toHaveLength(1);
      expect(await as(db, null, "select id from public.poll_options")).toHaveLength(2);
      await fails(as(db, null, "insert into public.poll_votes (poll_id, option_id, user_id) values ($1, $2, $3)", [pollId, optionA, fan.id]));
    });

    it("signed-in users vote once, for themselves, on open polls only", async () => {
      await as(db, fan, "insert into public.poll_votes (poll_id, option_id, user_id) values ($1, $2, $3)", [pollId, optionA, fan.id]);
      await fails(as(db, fan, "insert into public.poll_votes (poll_id, option_id, user_id) values ($1, $2, $3)", [pollId, optionB, fan.id]));
      await fails(as(db, fan, "insert into public.poll_votes (poll_id, option_id, user_id) values ($1, $2, $3)", [pollId, optionB, otherFan.id]));
      expect(await as(db, fan, "select option_id from public.poll_votes")).toHaveLength(1);
      expect(await as(db, otherFan, "select option_id from public.poll_votes")).toHaveLength(0);
    });

    it("rejects an option from a different poll", async () => {
      const other = await as<{ id: string }>(db, admin, "insert into public.polls (question, status) values ('Other', 'open') returning id");
      await fails(as(db, otherFan, "insert into public.poll_votes (poll_id, option_id, user_id) values ($1, $2, $3)", [other[0].id, optionA, otherFan.id]));
      await as(db, admin, "delete from public.polls where id = $1", [other[0].id]);
    });

    it("gives results to everyone without revealing voters", async () => {
      const results = await as<{ option_id: string; votes: string | number }>(db, null, "select option_id, votes from public.get_poll_results($1)", [[pollId]]);
      const byOption = Object.fromEntries(results.map((r) => [r.option_id, Number(r.votes)]));
      expect(byOption).toEqual({ [optionA]: 1, [optionB]: 0 });
    });

    it("closed polls stay visible but take no new votes; drafts are hidden", async () => {
      await as(db, admin, "update public.polls set status = 'closed' where id = $1", [pollId]);
      await fails(as(db, otherFan, "insert into public.poll_votes (poll_id, option_id, user_id) values ($1, $2, $3)", [pollId, optionB, otherFan.id]));
      await as(db, admin, "insert into public.polls (question) values ('Secret draft')");
      expect(await as(db, null, "select question from public.polls")).toEqual([{ question: "Which world next?" }]);
    });
  });

  describe("notifications and email", () => {
    it("only the admin sends; only signed-in users read; seen marks are private", async () => {
      await fails(as(db, fan, "insert into public.notifications (kind, title) values ('announcement', 'Fake')"));
      const n = await as<{ id: string }>(db, admin, "insert into public.notifications (kind, title, link) values ('announcement', 'Hello', '/polls') returning id");
      await fails(as(db, null, "select id from public.notifications"));
      expect(await as(db, fan, "select id from public.notifications")).toHaveLength(1);

      await as(db, fan, "insert into public.notification_reads (notification_id, user_id) values ($1, $2)", [n[0].id, fan.id]);
      // Marking it seen again (what the website does) is quietly ignored.
      await as(db, fan, "insert into public.notification_reads (notification_id, user_id) values ($1, $2) on conflict (notification_id, user_id) do nothing", [n[0].id, fan.id]);
      expect(await as(db, fan, "select * from public.notification_reads")).toHaveLength(1);
      await fails(as(db, fan, "insert into public.notification_reads (notification_id, user_id) values ($1, $2)", [n[0].id, otherFan.id]));
      expect(await as(db, otherFan, "select * from public.notification_reads")).toEqual([]);
    });

    it("rejects links that leave the site", async () => {
      await fails(as(db, admin, "insert into public.notifications (kind, title, link) values ('announcement', 'x', '//evil.example')"));
      await fails(as(db, admin, "insert into public.notifications (kind, title, link) values ('announcement', 'x', 'https://evil.example')"));
    });

    it("lists email recipients only for the admin, only confirmed and opted in", async () => {
      await createUser(db, "unconfirmed@example.com", { confirmed: false });
      await fails(as(db, fan, "select * from public.get_email_recipients()"));
      await fails(as(db, null, "select * from public.get_email_recipients()"));
      const emails = (await as<{ email: string }>(db, admin, "select email from public.get_email_recipients()")).map((r) => r.email);
      // other@example.com unsubscribed earlier; unconfirmed@ hasn't confirmed.
      expect(emails.sort()).toEqual(["author@example.com", "fan@example.com"]);
    });

    it("keeps the email log private to the admin", async () => {
      await as(db, admin, "insert into public.email_log (status, recipients, sent) values ('skipped', 2, 0)");
      expect(await as(db, fan, "select id from public.email_log")).toEqual([]);
      expect(await as(db, admin, "select id from public.email_log")).toHaveLength(1);
    });
  });

  describe("admin dashboard", () => {
    it("counts things for the admin only", async () => {
      await fails(as(db, fan, "select * from public.admin_stats()"));
      const [stats] = await as<Record<string, number>>(db, admin, "select * from public.admin_stats()");
      expect(Number(stats.accounts)).toBe(4);
      expect(Number(stats.published_stories)).toBe(2);
      expect(Number(stats.draft_stories)).toBe(1);
      expect(Number(stats.unread_feedback)).toBe(0);
      expect(Number(stats.open_polls)).toBe(0);
    });
  });
});

describe("reading progress (work order 4)", () => {
  let db: PGlite;
  let admin: { id: string };
  let fan: { id: string };
  let otherFan: { id: string };
  let openStory: string;
  let freeStory: string;
  let draftStory: string;

  async function addStory(slug: string, status: "draft" | "published", access: "everyone" | "free") {
    const storylineId = (await db.query<{ id: string }>("select id from public.storylines")).rows[0].id;
    const { rows } = await db.query<{ id: string }>(
      `insert into public.stories (storyline_id, slug, title, status, access_level, published_at)
       values ($1, $2, $2, $3, $4, case when $3 = 'published' then now() end) returning id`,
      [storylineId, slug, status, access],
    );
    return rows[0].id;
  }

  // The same upsert the website sends (supabase-js upsert = insert ... on conflict do update).
  const upsert = (who: { id: string }, storyId: string, set: string) =>
    as(
      db,
      who,
      `insert into public.story_progress as p (user_id, story_id) values ($1, $2)
       on conflict (user_id, story_id) do update set ${set}`,
      [who.id, storyId],
    );

  beforeAll(async () => {
    db = await freshDatabase();
    admin = await createUser(db, "author@example.com", { admin: true });
    fan = await createUser(db, "fan@example.com");
    otherFan = await createUser(db, "other@example.com");
    openStory = await addStory("open", "published", "everyone");
    freeStory = await addStory("free", "published", "free");
    draftStory = await addStory("draft", "draft", "everyone");
  });

  it("visitors can't read or write any progress", async () => {
    await fails(as(db, null, "select * from public.story_progress"));
    await fails(
      as(db, null, "insert into public.story_progress (user_id, story_id) values ($1, $2)", [fan.id, openStory]),
    );
  });

  it("readers add rows for themselves, for stories they can read", async () => {
    await as(
      db,
      fan,
      `insert into public.story_progress (user_id, story_id, manual_block_index, manual_progress, manual_snippet, saved_at)
       values ($1, $2, 4, 0.25, 'It began', now())`,
      [fan.id, openStory],
    );
    await as(db, fan, "insert into public.story_progress (user_id, story_id) values ($1, $2)", [fan.id, freeStory]);
    // Not for someone else, and not for a draft.
    await fails(as(db, fan, "insert into public.story_progress (user_id, story_id) values ($1, $2)", [otherFan.id, openStory]));
    await fails(as(db, fan, "insert into public.story_progress (user_id, story_id) values ($1, $2)", [fan.id, draftStory]));
  });

  it("keeps each reader's progress private, even from the admin", async () => {
    expect(await as(db, fan, "select story_id from public.story_progress")).toHaveLength(2);
    expect(await as(db, otherFan, "select story_id from public.story_progress")).toEqual([]);
    expect(await as(db, admin, "select story_id from public.story_progress")).toEqual([]);
    // Updates and deletes of someone else's rows change nothing.
    await as(db, otherFan, "update public.story_progress set saved_at = null");
    await as(db, admin, "delete from public.story_progress");
    const [row] = await as<{ saved: boolean }>(
      db,
      fan,
      "select saved_at is not null as saved from public.story_progress where story_id = $1",
      [openStory],
    );
    expect(row.saved).toBe(true);
  });

  it("upserting the automatic position keeps the bookmark and star", async () => {
    await upsert(fan, openStory, "auto_block_index = 12, auto_progress = 0.6, auto_snippet = 'Later on', prompt_pending = true");
    const [row] = await as<Record<string, unknown>>(
      db,
      fan,
      "select manual_block_index, auto_block_index, prompt_pending, saved_at is not null as saved from public.story_progress where story_id = $1",
      [openStory],
    );
    expect(row).toEqual({ manual_block_index: 4, auto_block_index: 12, prompt_pending: true, saved: true });
  });

  it("rejects bad positions", async () => {
    await fails(upsert(fan, openStory, "auto_progress = 1.5"));
    // Half a position (block without progress) isn't allowed.
    await fails(upsert(fan, openStory, "manual_progress = null"));
    await fails(upsert(fan, openStory, "manual_block_index = -1"));
  });

  it("an un-readable story can't get a new row through an upsert either", async () => {
    await fails(upsert(fan, draftStory, "saved_at = now()"));
  });

  it("rows go when the story is deleted", async () => {
    await db.query("delete from public.stories where id = $1", [freeStory]);
    expect(await as(db, fan, "select story_id from public.story_progress")).toHaveLength(1);
  });

  it("the combined file applies (twice) on a whole-site database, and is up to date", async () => {
    const lf = (s: string) => s.replace(/\r\n/g, "\n");
    expect(lf(readFileSync(BUNDLES.bookmarks.file, "utf8"))).toBe(lf(combinedSql(BUNDLES.bookmarks)));

    const site = await freshDatabase({ upTo: FAN_ACCOUNTS });
    await site.exec(combinedSql(BUNDLES.wholeSite));
    await site.exec(combinedSql(BUNDLES.bookmarks));
    await site.exec(combinedSql(BUNDLES.bookmarks));
    const { rows } = await site.query<{ n: number }>("select count(*)::int as n from public.story_progress");
    expect(rows[0].n).toBe(0);
  });

  it("the combined file stops with a clear message if whole-site-v1 wasn't run first", async () => {
    const old = await freshDatabase({ upTo: FAN_ACCOUNTS });
    expect(await fails(old.exec(combinedSql(BUNDLES.bookmarks)))).toMatch(/whole-site-v1-all\.sql first/);
  });
});

describe("world names and icons (work order 5)", () => {
  // A database as it was before this work order: placeholder worlds "World 1"
  // to "World 12", with a storyline and story in World 1. To check matching by
  // order, positions are 10, 20, ... 120, World 3 was renamed on /admin and
  // World 5's address was changed to "iris" (Iris's new address).
  async function oldSite() {
    const db = await freshDatabase({ upTo: FAN_ACCOUNTS });
    await db.exec(combinedSql(BUNDLES.wholeSite));
    await db.exec(`
      update public.worlds set slug = 'old-' || position;
      update public.worlds set slug = 'world-' || position, name = 'World ' || position,
        color = '#7E57C2', symbol = 'star', position = position * 10, description = 'Kept ' || position;
      update public.worlds set name = 'Renamed', slug = 'renamed' where position = 30;
      update public.worlds set slug = 'iris' where position = 50;
      insert into public.stories (storyline_id, slug, title, status, published_at)
        select id, 'first-story', 'First story', 'published', now() from public.storylines;
    `);
    return db;
  }

  const worlds = async (db: PGlite) =>
    (await db.query<World & { description: string; updated_at: string }>(
      "select position, name, slug, color, symbol, description, updated_at::text from public.worlds order by position",
    )).rows;

  it("the paste-in file is up to date with the migration", () => {
    const lf = (s: string) => s.replace(/\r\n/g, "\n");
    expect(lf(readFileSync(BUNDLES.worldNames.file, "utf8"))).toBe(lf(combinedSql(BUNDLES.worldNames)));
  });

  it("renames the worlds by order, keeps everything else, and can run twice", async () => {
    const db = await oldSite();
    await db.exec(combinedSql(BUNDLES.worldNames));
    const first = await worlds(db);
    expect(first.map(({ name, slug, color, symbol }) => ({ name, slug, color, symbol }))).toEqual(
      WORK_ORDER_5_WORLDS.map(({ name, slug, color, symbol }) => ({ name, slug, color, symbol })),
    );
    // Positions and descriptions are untouched.
    expect(first.map((w) => w.position)).toEqual(REAL_WORLDS.map((w) => w.position * 10));
    expect(first.map((w) => w.description)).toEqual(REAL_WORLDS.map((w) => `Kept ${w.position}`));
    // The storyline and story from World 1 are now in Iris.
    const story = await db.query<{ world: string; title: string }>(
      `select w.name as world, s.title from public.stories s
       join public.storylines l on l.id = s.storyline_id join public.worlds w on w.id = l.world_id`,
    );
    expect(story.rows).toEqual([{ world: "Iris", title: "First story" }]);

    // A second run changes nothing (not even updated_at).
    await db.exec(combinedSql(BUNDLES.worldNames));
    expect(await worlds(db)).toEqual(first);
  });

  it("running whole-site-v1-all.sql again afterwards adds no worlds or storylines", async () => {
    const db = await oldSite();
    await db.exec(combinedSql(BUNDLES.worldNames));
    await db.exec(combinedSql(BUNDLES.wholeSite));
    const counts = await db.query<{ worlds: number; lines: number }>(
      "select (select count(*)::int from public.worlds) as worlds, (select count(*)::int from public.storylines) as lines",
    );
    expect(counts.rows[0]).toEqual({ worlds: 12, lines: 1 });
  });

  it("stops with a clear message if whole-site-v1 wasn't run first", async () => {
    const old = await freshDatabase({ upTo: FAN_ACCOUNTS });
    expect(await fails(old.exec(combinedSql(BUNDLES.worldNames)))).toMatch(/whole-site-v1-all\.sql first/);
  });
});

describe("Iris and Shgoyar become the purple worlds", () => {
  const colours = async (db: PGlite) =>
    (await db.query<{ slug: string; color: string; description: string; updated_at: string }>(
      "select slug, color, description, updated_at::text from public.worlds order by position",
    )).rows;

  it("the paste-in file is up to date with the migration", () => {
    const lf = (s: string) => s.replace(/\r\n/g, "\n");
    expect(lf(readFileSync(BUNDLES.worldColours.file, "utf8"))).toBe(lf(combinedSql(BUNDLES.worldColours)));
  });

  it("swaps the blue and purple colours, keeps everything else, and can run twice", async () => {
    const db = await freshDatabase({ upTo: FAN_ACCOUNTS });
    await db.exec(combinedSql(BUNDLES.wholeSite));
    await db.exec(combinedSql(BUNDLES.worldNames));
    await db.exec("update public.worlds set description = 'Kept ' || position");
    const before = await colours(db);
    expect(before.map((w) => w.color)).toEqual(WORK_ORDER_5_WORLDS.map((w) => w.color));

    await db.exec(combinedSql(BUNDLES.worldColours));
    const after = await colours(db);
    expect(after.map((w) => w.color)).toEqual(REAL_WORLDS.map((w) => w.color));
    expect(after.map((w) => w.description)).toEqual(before.map((w) => w.description));
    // The other eight worlds weren't touched at all.
    const swapped = ["iris", "voepoeph", "zahnod", "shgoyar"];
    expect(after.filter((w) => !swapped.includes(w.slug))).toEqual(before.filter((w) => !swapped.includes(w.slug)));

    // A second run changes nothing (not even updated_at).
    await db.exec(combinedSql(BUNDLES.worldColours));
    expect(await colours(db)).toEqual(after);
  });

  it("stops with a clear message if the world names weren't set first", async () => {
    const db = await freshDatabase({ upTo: FAN_ACCOUNTS });
    expect(await fails(db.exec(combinedSql(BUNDLES.worldColours)))).toMatch(/world-names-and-icons\.sql first/);
  });
});

describe("story years, suggested pre-reads and private account names", () => {
  let db: PGlite;
  let admin: { id: string };
  let fan: { id: string };
  let other: { id: string };
  const ids: Record<string, string> = {};

  beforeAll(async () => {
    db = await freshDatabase();
    admin = await createUser(db, "author@example.com", { admin: true });
    fan = await createUser(db, "fan@example.com");
    other = await createUser(db, "other@example.com");
    await db.query("update public.profiles set display_name = 'Fan' where id = $1", [fan.id]);
    for (const [slug, status] of [["one", "published"], ["two", "published"], ["draft", "draft"]]) {
      const { rows } = await db.query<{ id: string }>(
        `insert into public.stories (storyline_id, slug, title, status)
         select id, $1, $1, $2 from public.storylines limit 1 returning id`,
        [slug, status],
      );
      ids[slug] = rows[0].id;
    }
    for (const preread of ["one", "draft"]) {
      await as(db, admin, "insert into public.story_prereads (story_id, preread_id) values ($1, $2)", [ids.two, ids[preread]]);
    }
  });

  it("the paste-in file is up to date, and runs twice on the live site's database", async () => {
    const lf = (s: string) => s.replace(/\r\n/g, "\n");
    expect(lf(readFileSync(BUNDLES.storyDetails.file, "utf8"))).toBe(lf(combinedSql(BUNDLES.storyDetails)));
    const live = await freshDatabase({ upTo: "20261210" });
    await live.exec(combinedSql(BUNDLES.storyDetails));
    await live.exec(combinedSql(BUNDLES.storyDetails));
  });

  it("stores a year with decimals, set by the admin only", async () => {
    await as(db, admin, "update public.stories set year = 12.5 where id = $1", [ids.one]);
    await as(db, fan, "update public.stories set year = 99 where id = $1", [ids.one]);
    const rows = await as<{ year: string }>(db, null, "select year::float8::text as year from public.stories where id = $1", [ids.one]);
    expect(rows).toEqual([{ year: "12.5" }]);
  });

  it("shows readers pre-reads that are published, and the admin all of them", async () => {
    const seen = async (who: { id: string } | null) =>
      (await as<{ preread_id: string }>(db, who, "select preread_id from public.story_prereads")).map((r) => r.preread_id).sort();
    expect(await seen(null)).toEqual([ids.one]);
    expect(await seen(fan)).toEqual([ids.one]);
    expect(await seen(admin)).toEqual([ids.one, ids.draft].sort());
  });

  it("only lets the admin change pre-reads, and never a story before itself", async () => {
    const insert = "insert into public.story_prereads (story_id, preread_id) values ($1, $2)";
    expect(await fails(as(db, fan, insert, [ids.one, ids.two]))).toMatch(/row-level security/);
    expect(await fails(as(db, null, insert, [ids.one, ids.two]))).toMatch(/permission denied/);
    expect(await fails(as(db, admin, insert, [ids.one, ids.one]))).toMatch(/check constraint/);
    expect(await as(db, fan, "delete from public.story_prereads returning story_id")).toEqual([]);
  });

  it("gives an account's name only to its owner and the admin", async () => {
    const ask = (who: { id: string } | null) =>
      as<{ display_name: string }>(db, who, "select display_name from public.get_public_profiles($1)", [[fan.id]]);
    expect(await ask(fan)).toEqual([{ display_name: "Fan" }]);
    expect(await ask(admin)).toEqual([{ display_name: "Fan" }]);
    expect(await ask(other)).toEqual([]);
    expect(await fails(ask(null))).toMatch(/permission denied/);
  });
});

describe("story places (the sky viewer's dots)", () => {
  const ADD = "insert into public.story_places (world, name, lat, lon) values ($1, $2, $3, $4) returning id, user_id";
  let db: PGlite;
  let author: { id: string };
  let secondAuthor: { id: string };
  let fan: { id: string };

  beforeAll(async () => {
    db = await freshDatabase();
    author = await createUser(db, "author@example.com", { admin: true });
    secondAuthor = await createUser(db, "second@example.com", { admin: true });
    fan = await createUser(db, "fan@example.com");
  });

  it("the author can add, read, change and delete places", async () => {
    const [added] = await as<{ id: string; user_id: string }>(db, author, ADD, [3, "Harbour", 12.345, 359.9]);
    expect(added.user_id).toBe(author.id);
    await as(db, author, "update public.story_places set name = $1, lat = -5 where id = $2", ["Old harbour", added.id]);
    expect(await as(db, author, "select world, name, lat, lon from public.story_places")).toEqual([
      { world: 3, name: "Old harbour", lat: -5, lon: 359.9 },
    ]);
    await as(db, author, "delete from public.story_places where id = $1", [added.id]);
    expect(await as(db, author, "select id from public.story_places")).toEqual([]);
  });

  it("nobody else can see, change or add them", async () => {
    const [place] = await as<{ id: string }>(db, author, ADD, [3, "Secret", 0, 0]);
    expect(await fails(as(db, null, "select * from public.story_places"))).toMatch(/permission denied/);
    expect(await fails(as(db, null, ADD, [3, "x", 0, 0]))).toMatch(/permission denied/);
    expect(await fails(as(db, fan, ADD, [3, "x", 0, 0]))).toMatch(/row-level security/);
    for (const other of [fan, secondAuthor]) {
      expect(await as(db, other, "select * from public.story_places")).toEqual([]);
      await as(db, other, "update public.story_places set name = 'taken' where id = $1", [place.id]);
      await as(db, other, "delete from public.story_places where id = $1", [place.id]);
    }
    expect(await as(db, author, "select name from public.story_places")).toEqual([{ name: "Secret" }]);
  });

  it("the owner can't be chosen, and impossible places are refused", async () => {
    expect(
      await fails(as(db, author, "insert into public.story_places (user_id, world, name, lat, lon) values ($1, 3, 'x', 0, 0)", [fan.id])),
    ).toMatch(/permission denied/);
    for (const bad of [[13, "x", 0, 0], [0, "x", 0, 0], [3, "  ", 0, 0], [3, "x", 91, 0], [3, "x", 0, 360], [3, "x".repeat(81), 0, 0]]) {
      expect(await fails(as(db, author, ADD, bad))).toMatch(/check constraint/);
    }
  });

  it("the paste-in file is up to date, runs twice, and needs the whole-site file", async () => {
    const lf = (s: string) => s.replace(/\r\n/g, "\n");
    expect(lf(readFileSync(BUNDLES.storyPlaces.file, "utf8"))).toBe(lf(combinedSql(BUNDLES.storyPlaces)));
    const live = await freshDatabase({ upTo: "20261224999999" });
    await live.exec(combinedSql(BUNDLES.storyPlaces));
    await live.exec(combinedSql(BUNDLES.storyPlaces));
    const old = await freshDatabase({ upTo: FAN_ACCOUNTS });
    expect(await fails(old.exec(combinedSql(BUNDLES.storyPlaces)))).toMatch(/whole-site-v1-all\.sql first/);
  });
});
