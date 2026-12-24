// TypeScript description of the database, in the shape `supabase gen types`
// produces. Hand-written (the generator needs Docker or a hosted push), so keep
// it in step with supabase/migrations when the schema changes. Once the
// migrations are on the hosted project, it can be regenerated with:
//   npx supabase gen types --lang typescript --remote > lib/database.types.ts

type Rel<FK extends string, Col extends string, Ref extends string, RefCol extends string = "id"> = {
  foreignKeyName: FK;
  columns: [Col];
  isOneToOne: false;
  referencedRelation: Ref;
  referencedColumns: [RefCol];
};

// Row = what a select returns. Required = columns you must give on insert.
// Optional = columns with defaults. Update = any subset.
type Table<Row, Required extends keyof Row, Relationships extends unknown[] = []> = {
  Row: Row;
  Insert: Pick<Row, Required> & Partial<Omit<Row, Required>>;
  Update: Partial<Row>;
  Relationships: Relationships;
};

export type StoryStatus = "draft" | "published";
export type PollStatus = "draft" | "open" | "closed";
export type NotificationKind = "story" | "poll" | "announcement";
export type FeedbackStatus = "new" | "read" | "archived";
export type EmailStatus = "sent" | "partial" | "failed" | "skipped";

export type Database = {
  __InternalSupabase: { PostgrestVersion: "13" };
  public: {
    Tables: {
      profiles: Table<
        {
          id: string;
          display_name: string | null;
          avatar_path: string | null;
          bio: string | null;
          newsletter_opt_in: boolean;
          role: "fan" | "author";
          email_notifications: boolean;
          unsubscribe_token: string;
          created_at: string;
          updated_at: string;
        },
        "id"
      >;
      access_levels: Table<
        { key: string; name: string; description: string | null; rank: number; created_at: string },
        "key" | "name" | "rank"
      >;
      worlds: Table<
        {
          id: string;
          position: number;
          slug: string;
          name: string;
          color: string;
          symbol: string;
          description: string | null;
          created_at: string;
          updated_at: string;
        },
        "position" | "slug" | "name" | "color" | "symbol"
      >;
      storylines: Table<
        {
          id: string;
          world_id: string;
          position: number;
          slug: string;
          title: string;
          description: string | null;
          created_at: string;
          updated_at: string;
        },
        "world_id" | "slug" | "title",
        [Rel<"storylines_world_id_fkey", "world_id", "worlds">]
      >;
      stories: Table<
        {
          id: string;
          storyline_id: string;
          position: number;
          slug: string;
          title: string;
          summary: string;
          word_count: number;
          status: StoryStatus;
          access_level: string;
          published_at: string | null;
          year: number | null;
          created_at: string;
          updated_at: string;
        },
        "storyline_id" | "slug" | "title",
        [
          Rel<"stories_storyline_id_fkey", "storyline_id", "storylines">,
          Rel<"stories_access_level_fkey", "access_level", "access_levels", "key">,
        ]
      >;
      story_prereads: Table<
        { story_id: string; preread_id: string; position: number },
        "story_id" | "preread_id",
        [
          Rel<"story_prereads_story_id_fkey", "story_id", "stories">,
          Rel<"story_prereads_preread_id_fkey", "preread_id", "stories">,
        ]
      >;
      story_bodies: Table<
        { story_id: string; content: string; updated_at: string },
        "story_id",
        [Rel<"story_bodies_story_id_fkey", "story_id", "stories">]
      >;
      home_excerpts: Table<
        {
          id: string;
          story_id: string;
          excerpt: string;
          position: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        },
        "story_id" | "excerpt",
        [Rel<"home_excerpts_story_id_fkey", "story_id", "stories">]
      >;
      feedback: Table<
        {
          id: string;
          user_id: string | null;
          email: string | null;
          topic: string;
          message: string;
          status: FeedbackStatus;
          created_at: string;
        },
        "message"
      >;
      polls: Table<
        {
          id: string;
          question: string;
          status: PollStatus;
          opened_at: string | null;
          closed_at: string | null;
          created_at: string;
          updated_at: string;
        },
        "question"
      >;
      poll_options: Table<
        { id: string; poll_id: string; label: string; position: number },
        "poll_id" | "label",
        [Rel<"poll_options_poll_id_fkey", "poll_id", "polls">]
      >;
      poll_votes: Table<
        { poll_id: string; option_id: string; user_id: string; created_at: string },
        "poll_id" | "option_id" | "user_id",
        [Rel<"poll_votes_poll_id_fkey", "poll_id", "polls">]
      >;
      notifications: Table<
        {
          id: string;
          kind: NotificationKind;
          title: string;
          body: string;
          link: string | null;
          email_requested: boolean;
          created_at: string;
        },
        "kind" | "title"
      >;
      notification_reads: Table<
        { notification_id: string; user_id: string; read_at: string },
        "notification_id" | "user_id",
        [Rel<"notification_reads_notification_id_fkey", "notification_id", "notifications">]
      >;
      email_log: Table<
        {
          id: string;
          notification_id: string | null;
          subject: string;
          status: EmailStatus;
          recipients: number;
          sent: number;
          error: string | null;
          created_at: string;
        },
        "status",
        [Rel<"email_log_notification_id_fkey", "notification_id", "notifications">]
      >;
      story_progress: Table<
        {
          user_id: string;
          story_id: string;
          manual_block_index: number | null;
          manual_char_offset: number | null;
          manual_snippet: string | null;
          manual_progress: number | null;
          manual_set_at: string | null;
          auto_block_index: number | null;
          auto_char_offset: number | null;
          auto_snippet: string | null;
          auto_progress: number | null;
          auto_updated_at: string | null;
          saved_at: string | null;
          finished_at: string | null;
          last_opened_at: string;
          prompt_pending: boolean;
        },
        "user_id" | "story_id",
        [Rel<"story_progress_story_id_fkey", "story_id", "stories">]
      >;
    };
    Views: { [_ in never]: never };
    Functions: {
      is_author: { Args: never; Returns: boolean };
      is_admin: { Args: never; Returns: boolean };
      user_access_rank: { Args: never; Returns: number };
      can_read_story: { Args: { target_story_id: string }; Returns: boolean };
      get_public_profiles: {
        Args: { user_ids: string[] };
        Returns: { id: string; display_name: string | null; avatar_path: string | null }[];
      };
      get_poll_results: {
        Args: { poll_ids: string[] };
        Returns: { poll_id: string; option_id: string; votes: number }[];
      };
      get_email_recipients: { Args: never; Returns: { email: string; unsubscribe_token: string }[] };
      unsubscribe_email: { Args: { token: string }; Returns: boolean };
      admin_stats: {
        Args: never;
        Returns: {
          accounts: number;
          published_stories: number;
          draft_stories: number;
          unread_feedback: number;
          open_polls: number;
        }[];
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

type PublicTables = Database["public"]["Tables"];
export type Tables<T extends keyof PublicTables> = PublicTables[T]["Row"];
export type TablesInsert<T extends keyof PublicTables> = PublicTables[T]["Insert"];
export type TablesUpdate<T extends keyof PublicTables> = PublicTables[T]["Update"];
