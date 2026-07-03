export const BREAKPOINTS = {
	mobile: 768
};

export const STALE_TIME = 5 * 60 * 1000; // 5 minutes in milliseconds

/* Shared character limits for titles/names and descriptions. Used by both the
   Zod schemas (validation) and the Input/Textarea maxLength + counter UI. */
export const MAX_TITLE_LENGTH = 50;
export const MAX_DESCRIPTION_LENGTH = 150;

/* Doubled limits for task titles/descriptions and habit names/descriptions. */
export const MAX_TASK_HABIT_TITLE_LENGTH = 50;
export const MAX_TASK_HABIT_DESCRIPTION_LENGTH = 300;

export const DEFAULT_COLUMN_THEME = "#635FC7";

export const PRESET_COLUMN_COLORS = [
	"#635FC7",
	"#49C4E5",
	"#67E2AE",
	"#E5A449",
	"#E54949",
];