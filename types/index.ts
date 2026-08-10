import type {
    Board as PrismaBoard,
    Column as PrismaColumn,
    Habit as PrismaHabit,
    Task as PrismaTask,
    Subtask as PrismaSubtask,
    User as PrismaUser,
    Tag as PrismaTag
} from "@/lib/generated/prisma/client";

export interface CallbackResponse<T = unknown> {
	onSuccess?: (data?: T) => void;
	onError?: (error_msg?: string) => void;
}

export type Board = Pick<PrismaBoard, "id" | "name" | "columnOrder" | "habitOrder" | "type"> & {
	columns?: Column[];
	hidden_columns?: HiddenColumn[];
	habits?: Habit[];
	tags?: Tag[];
};

export type Column = Pick<PrismaColumn, "id" | "name" | "theme" | "taskOrder"> & {
	tasks?: Task[];
};

/* Hidden columns are returned without their tasks — just enough to list and restore them. */
export type HiddenColumn = Pick<PrismaColumn, "id" | "name" | "theme">;

export type Habit = Pick<PrismaHabit, "id" | "name" | "description" | "theme" | "goal" | "maxConsecutiveSkips"> & { deadline: string | null };

export type HabitLogStatus = "DONE" | "SKIPPED";

export type HabitLog = {
	habitId: string;
	date: string;
	status: HabitLogStatus;
	note: string | null;
};

export type Subtask = Pick<PrismaSubtask, "id" | "title" | "isCompleted">;

export type Tag = Pick<PrismaTag, "id" | "name" | "color">;

export type Task = Pick<PrismaTask, "id" | "title" | "isCompleted" | "subtaskOrder"> & {
	description: string;
	subtasks: Subtask[];
	tags: Tag[];
};

export type UserProfile = Pick<PrismaUser, "id" | "name" | "email" | "image" | "createdAt"> & {
	has_password: boolean;
	provider: string | null;
	stats: {
		total_boards: number;
		total_columns: number;
		total_tasks: number;
		total_subtasks: number;
		completed_subtasks: number;
		completion_rate: number;
	};
	habit_stats: {
		total_habits: number;
		current_streak: number;
		longest_streak: number;
		total_completions: number;
		weekly_activity: Array<{ date: string; count: number }>;
	};
};