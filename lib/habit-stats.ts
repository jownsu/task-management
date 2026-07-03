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
 * DOCU: Derives a habit's display stats from its DONE and SKIPPED `YYYY-MM-DD` date sets. A SKIPPED day is neutral: it bridges a run (doesn't break it) but doesn't count toward it, and it's excluded from the rate denominator. `max_consecutive_skips` caps how many SKIPPED days in a row still bridge — exceeding it breaks the streak (0 = unlimited). Current streak counts consecutive DONE days ending today — with a grace day when today is still unmarked. Best streak is the most DONE days in any consecutive run of marked days. Both streaks honor the skip cap. rate_30 is DONE days over the eligible (non-skipped) days in the last 30. <br>
 * Triggered: Per habit in HabitGrid whenever logs change (incl. optimistic toggles). <br>
 * Last Updated: July 03, 2026
 * @author Jhones
 */
export function buildHabitStats(done_dates: Set<string>, skipped_dates: Set<string>, today_iso: string, max_consecutive_skips = 0): HabitStats {
	const logged_today = done_dates.has(today_iso);
	const isMarked = (date: string) => done_dates.has(date) || skipped_dates.has(date);
	/* Whether one more consecutive skip breaks the run (0 = unlimited, so never). */
	const skip_breaks = (consecutive_skips: number) => max_consecutive_skips > 0 && consecutive_skips > max_consecutive_skips;

	/* Current streak: walk backwards over marked days, counting DONE and bridging SKIPPED. Grace one day if today isn't marked yet so an unfinished day doesn't break the run. Too many skips in a row breaks it. */
	let current_streak = 0;
	let current_skips = 0;
	let cursor = isMarked(today_iso) ? today_iso : shiftDate(today_iso, -1);
	while (isMarked(cursor)) {
		if (done_dates.has(cursor)) {
			current_streak++;
			current_skips = 0;
		} else {
			current_skips++;
			if (skip_breaks(current_skips)) break;
		}
		cursor = shiftDate(cursor, -1);
	}

	/* Best streak: over the union of marked days, count DONE within each maximal run of consecutive calendar days (skips bridge but don't count, and too many skips in a row breaks the run). */
	const union = Array.from(new Set([...done_dates, ...skipped_dates])).sort();
	let best_streak = 0;
	let run = 0;
	let best_skips = 0;
	let prev: string | null = null;
	for (const date of union) {
		const is_consecutive = prev !== null && shiftDate(prev, 1) === date;
		if (!is_consecutive) {
			run = 0;
			best_skips = 0;
		}
		if (done_dates.has(date)) {
			run++;
			best_skips = 0;
		} else {
			best_skips++;
			if (skip_breaks(best_skips)) {
				run = 0;
				best_skips = 0;
			}
		}
		if (run > best_streak) best_streak = run;
		prev = date;
	}

	/* 30-day rate: DONE days over the eligible window (last 30 days minus skipped ones). */
	let done_hits = 0;
	let skipped_hits = 0;
	for (let offset = 0; offset < RATE_WINDOW_DAYS; offset++) {
		const date = shiftDate(today_iso, -offset);
		if (done_dates.has(date)) done_hits++;
		else if (skipped_dates.has(date)) skipped_hits++;
	}
	const eligible = RATE_WINDOW_DAYS - skipped_hits;
	const rate_30 = eligible > 0 ? Math.round((done_hits / eligible) * 100) : 0;

	return { logged_today, current_streak, best_streak, rate_30 };
}
