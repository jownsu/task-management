import { z } from "zod";

/* SCHEMA */
import { MAX_BOARD_TAGS } from "@/schema/tag-schema";

/* CONSTANTS */
import { MAX_TITLE_LENGTH, MAX_DESCRIPTION_LENGTH, MAX_TASK_HABIT_TITLE_LENGTH, MAX_TASK_HABIT_DESCRIPTION_LENGTH } from "@/constants";

export const MAX_COLUMNS = 10;
export const MAX_HABITS = 10;
/* Upper bound for a habit's max-consecutive-skips setting; beyond ~a week a "streak" stops being meaningful. */
export const MAX_HABIT_REST_DAYS = 6;

export const BOARD_TYPES = ["TASK_MANAGEMENT", "HABIT_TRACKER"] as const;
export const board_type_schema = z.enum(BOARD_TYPES);

/* Optional date-only deadline; "" (empty input) and undefined both mean "no deadline / infinite". */
const deadline_field = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date").or(z.literal("")).optional();

export const habit_schema = z.object({
	name: z.string().min(1, "Can't be empty").max(MAX_TASK_HABIT_TITLE_LENGTH, `Must be ${MAX_TASK_HABIT_TITLE_LENGTH} characters or less`),
	description: z.string().max(MAX_TASK_HABIT_DESCRIPTION_LENGTH, `Must be ${MAX_TASK_HABIT_DESCRIPTION_LENGTH} characters or less`).optional(),
	deadline: deadline_field,
	theme: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Invalid hex color").default("#635FC7"),
	goal: z.coerce.number().int().min(0, "Goal must be 0 or more").default(0),
	max_consecutive_skips: z.coerce.number().int().min(0, "Must be 0 or more").max(MAX_HABIT_REST_DAYS, `Must be ${MAX_HABIT_REST_DAYS} or less`).default(0)
});

export const add_board_schema = z.object({
	name: z.string().min(1, "Name is required").max(MAX_TITLE_LENGTH, `Must be ${MAX_TITLE_LENGTH} characters or less`),
	type: board_type_schema.default("TASK_MANAGEMENT"),
	columns: z.array(z.object({
		name: z.string().min(1, "Can't be empty").max(MAX_TITLE_LENGTH, `Must be ${MAX_TITLE_LENGTH} characters or less`),
		theme: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Invalid hex color").default("#635FC7"),
	})).max(MAX_COLUMNS, `You can only have up to ${MAX_COLUMNS} columns`).optional(),
	habits: z.array(habit_schema).max(MAX_HABITS, `You can only have up to ${MAX_HABITS} habits`).optional()
});

export const edit_board_schema = z.object({
	id: z.string(),
	name: z.string().min(1, "Name is required").max(MAX_TITLE_LENGTH, `Must be ${MAX_TITLE_LENGTH} characters or less`),
	columns: z.array(z.object({
		id: z.string().optional(),
		name: z.string().min(1, "Can't be empty").max(MAX_TITLE_LENGTH, `Must be ${MAX_TITLE_LENGTH} characters or less`),
		theme: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Invalid hex color").default("#635FC7"),
		is_new: z.boolean().default(false).optional()
	})).max(MAX_COLUMNS, `You can only have up to ${MAX_COLUMNS} columns`),
	tags: z.array(z.object({
		id: z.string().optional(),
		name: z.string().min(1, "Can't be empty").max(MAX_TITLE_LENGTH, `Must be ${MAX_TITLE_LENGTH} characters or less`),
		color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Invalid hex color").default("#635FC7"),
		is_new: z.boolean().default(false).optional()
	})).max(MAX_BOARD_TAGS, `You can only have up to ${MAX_BOARD_TAGS} tags`).optional()
});

export const edit_habit_board_schema = z.object({
	id: z.string(),
	name: z.string().min(1, "Name is required").max(MAX_TITLE_LENGTH, `Must be ${MAX_TITLE_LENGTH} characters or less`),
	habits: z.array(z.object({
		id: z.string().optional(),
		name: z.string().min(1, "Can't be empty").max(MAX_TASK_HABIT_TITLE_LENGTH, `Must be ${MAX_TASK_HABIT_TITLE_LENGTH} characters or less`),
		theme: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Invalid hex color").default("#635FC7"),
		goal: z.coerce.number().int().min(0, "Goal must be 0 or more").default(0),
		is_new: z.boolean().default(false).optional()
	})).max(MAX_HABITS, `You can only have up to ${MAX_HABITS} habits`)
});

export const delete_board_schema = z.object({
	id: z.string()
});

export const reorder_board_schema = z.object({
	updated_board_order: z.array(z.string())
});

export const reorder_habit_schema = z.object({
	board_id: z.string().uuid(),
	updated_habit_order: z.array(z.string().uuid())
});

export const add_habit_schema = z.object({
	board_id: z.string().uuid(),
	name: z.string().min(1, "Name is required").max(MAX_TASK_HABIT_TITLE_LENGTH, `Must be ${MAX_TASK_HABIT_TITLE_LENGTH} characters or less`),
	description: z.string().max(MAX_TASK_HABIT_DESCRIPTION_LENGTH, `Must be ${MAX_TASK_HABIT_DESCRIPTION_LENGTH} characters or less`).optional(),
	deadline: deadline_field,
	theme: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Invalid hex color").default("#635FC7"),
	goal: z.coerce.number().int().min(0, "Goal must be 0 or more").default(20),
	max_consecutive_skips: z.coerce.number().int().min(0, "Must be 0 or more").max(MAX_HABIT_REST_DAYS, `Must be ${MAX_HABIT_REST_DAYS} or less`).default(0)
});

export const edit_habit_schema = z.object({
	id: z.string().uuid(),
	board_id: z.string().uuid(),
	name: z.string().min(1, "Name is required").max(MAX_TASK_HABIT_TITLE_LENGTH, `Must be ${MAX_TASK_HABIT_TITLE_LENGTH} characters or less`),
	description: z.string().max(MAX_TASK_HABIT_DESCRIPTION_LENGTH, `Must be ${MAX_TASK_HABIT_DESCRIPTION_LENGTH} characters or less`).optional(),
	deadline: deadline_field,
	theme: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Invalid hex color").default("#635FC7"),
	goal: z.coerce.number().int().min(0, "Goal must be 0 or more").default(20),
	max_consecutive_skips: z.coerce.number().int().min(0, "Must be 0 or more").max(MAX_HABIT_REST_DAYS, `Must be ${MAX_HABIT_REST_DAYS} or less`).default(0)
});

export const delete_habit_schema = z.object({
	id: z.string().uuid(),
	board_id: z.string().uuid()
});

export const toggle_habit_log_schema = z.object({
	habit_id: z.string().uuid(),
	date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date"),
	/* Target state for the day: DONE / SKIPPED set a log row, NONE clears it. */
	status: z.enum(["DONE", "SKIPPED", "NONE"]),
	/* Reason captured when skipping a day; ignored for DONE / NONE. */
	note: z.string().max(MAX_DESCRIPTION_LENGTH, `Must be ${MAX_DESCRIPTION_LENGTH} characters or less`).optional()
});

export type BoardType = z.infer<typeof board_type_schema>;
export type HabitSchema = z.infer<typeof habit_schema>;
export type AddBoardSchema = z.infer<typeof add_board_schema>;
export type EditBoardSchema = z.infer<typeof edit_board_schema>;
export type EditHabitBoardSchema = z.infer<typeof edit_habit_board_schema>;
export type DeleteBoardSchema = z.infer<typeof delete_board_schema>;
export type ReorderBoardSchema = z.infer<typeof reorder_board_schema>;
export type ReorderHabitSchema = z.infer<typeof reorder_habit_schema>;
export type AddHabitSchema = z.infer<typeof add_habit_schema>;
export type EditHabitSchema = z.infer<typeof edit_habit_schema>;
export type DeleteHabitSchema = z.infer<typeof delete_habit_schema>;
export type ToggleHabitLogSchema = z.infer<typeof toggle_habit_log_schema>;
