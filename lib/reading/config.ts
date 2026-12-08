// Settings for bookmarks and reading positions. Change them here.

/**
 * "A good distance" past a manual bookmark: the reader is asked whether to
 * move their bookmark only when they're at least this many blocks
 * (paragraphs, headings, scene breaks) AND at least this many words past it.
 */
export const GOOD_DISTANCE_BLOCKS = 5;
export const GOOD_DISTANCE_WORDS = 300;

/** How many characters of a block's text are kept to find it again after an edit. */
export const SNIPPET_LENGTH = 60;

/** Save the automatic position at most this often while scrolling (milliseconds). */
export const AUTO_SAVE_INTERVAL_MS = 10_000;

/** How long the "Resumed from your bookmark" banner stays (milliseconds). */
export const RESUME_BANNER_MS = 8_000;
