/* UTILITIES */
import { shiftDate } from "@/lib/date-helpers";

/* Window for the completion-rate stat, in days. */
const RATE_WINDOW_DAYS = 30;

export interface HabitStats {
	logged_today: boolean;
	current_streak: number;
	best_streak: number;
	rate_30: number;
}

/**
 * DOCU: Derives a habit's display stats from its set of logged `YYYY-MM-DD` dates. Current streak counts consecutive logged days ending today — or yesterday when today isn't done yet, so an unfinished day doesn't break the run. Best streak is the longest consecutive run ever logged. rate_30 is the percentage of the last 30 days (including today) that were logged. <br>
 * Triggered: Per habit in HabitGrid whenever logs change (incl. optimistic toggles). <br>
 * Last Updated: June 27, 2026
 * @author Jhones
 */
export function buildHabitStats(logged_dates: Set<string>, today_iso: string): HabitStats {
	const logged_today = logged_dates.has(today_iso);

	/* Current streak: walk backwards from today (grace one day if today isn't done yet). */
	let current_streak = 0;
	let cursor = logged_today ? today_iso : shiftDate(today_iso, -1);
	while (logged_dates.has(cursor)) {
		current_streak++;
		cursor = shiftDate(cursor, -1);
	}

	/* Best streak: sort all logged dates and measure the longest consecutive run. */
	const sorted = Array.from(logged_dates).sort();
	let best_streak = 0;
	let run = 0;
	let prev: string | null = null;
	for (const date of sorted) {
		run = prev !== null && shiftDate(prev, 1) === date ? run + 1 : 1;
		if (run > best_streak) best_streak = run;
		prev = date;
	}

	/* 30-day rate: share of the last RATE_WINDOW_DAYS days that are logged. */
	let hits = 0;
	for (let offset = 0; offset < RATE_WINDOW_DAYS; offset++) {
		if (logged_dates.has(shiftDate(today_iso, -offset))) hits++;
	}
	const rate_30 = Math.round((hits / RATE_WINDOW_DAYS) * 100);

	return { logged_today, current_streak, best_streak, rate_30 };
}
