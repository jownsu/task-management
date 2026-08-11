import { z } from "zod";

/* CONSTANTS */
import { MAX_TITLE_LENGTH } from "@/constants";

export const add_column_schema = z.object({
	board_id: z.string(),
	name: z.string().min(1, "Name is required").max(MAX_TITLE_LENGTH, `Must be ${MAX_TITLE_LENGTH} characters or less`),
	theme: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Invalid hex color").default("#635FC7")
});

export const delete_column_schema = z.object({
	board_id: z.string(),
	column_id: z.string()
});

export const toggle_column_visibility_schema = z.object({
	board_id: z.string(),
	column_ids: z.array(z.string()).min(1, "Select at least one column"),
	is_hidden: z.boolean()
});

export type AddColumnSchema = z.infer<typeof add_column_schema>;
export type DeleteColumnSchemaType = z.infer<typeof delete_column_schema>;
export type ToggleColumnVisibilitySchema = z.infer<typeof toggle_column_visibility_schema>;

