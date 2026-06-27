"use server";

/* UTILITIES */
import prisma from "@/lib/prisma";
import { authActionClient } from "@/lib/safe-action";

/* SCHEMA */
import { toggle_habit_log_schema } from "@/schema/board-schema";

/* TYPES */
import type { HabitLog } from "@/types";

/**
 * DOCU: Fetches the board's full habit-log history. Date strings are returned as `YYYY-MM-DD`. The client filters to the visible month for the calendar and uses the whole set for streak/rate stats. <br>
 * Triggered: When the habit-tracker board renders. <br>
 * Last Updated: June 27, 2026
 * @author Jhones
 */
export async function getHabitLogsForBoard(board_id: string): Promise<HabitLog[]> {
	const logs = await prisma.habitLog.findMany({
		where: {
			habit: { boardId: board_id }
		},
		select: { habitId: true, date: true, status: true, note: true }
	});

	return logs.map((log) => ({
		habitId: log.habitId,
		date: log.date.toISOString().slice(0, 10),
		status: log.status,
		note: log.note
	}));
}

/**
 * DOCU: Sets a habit's log for a given date to the requested state: DONE / SKIPPED upsert a log row, NONE clears it. The client sends the target state (it knows the chip's current state), so this stays stateless. <br>
 * Triggered: When the user cycles a day chip or the today-toggle in the habit grid. <br>
 * Last Updated: June 27, 2026
 * @author Jhones
 */
export const toggleHabitLogAction = authActionClient
	.schema(toggle_habit_log_schema)
	.action(async ({ parsedInput }) => {
		const { habit_id, date, status } = parsedInput;
		const date_obj = new Date(`${date}T00:00:00.000Z`);

		if (status === "NONE") {
			await prisma.habitLog.deleteMany({
				where: { habitId: habit_id, date: date_obj }
			});
			return { habitId: habit_id, date, status: null };
		}

		/* Only a skip carries a note; a DONE day clears any prior reason. */
		const note = status === "SKIPPED" ? parsedInput.note ?? null : null;

		await prisma.habitLog.upsert({
			where: { habitId_date: { habitId: habit_id, date: date_obj } },
			create: { habitId: habit_id, date: date_obj, status, note },
			update: { status, note }
		});
		return { habitId: habit_id, date, status, note };
	});
