"use client";

/* REACT */
import { useEffect, useRef, useState } from "react";

/* COMPONENTS */
import HabitDayChip from "@/components/habit-tracker/habit-day-chip";
import ChipConfetti from "@/components/habit-tracker/chip-confetti";

/* PLUGINS */
import { useSortable } from "@dnd-kit/react/sortable";

/* ICONS */
import { MdEdit, MdDragIndicator, MdCheckCircle, MdRadioButtonUnchecked, MdLocalFireDepartment, MdEmojiEvents, MdInsights, MdFlag } from "react-icons/md";

/* STORE */
import { useBoardStore } from "@/store/board.store";

/* UTILITIES */
import { buildDateString, formatDateLabel } from "@/lib/date-helpers";
import { getContrastColor } from "@/lib/helpers";
import { cn } from "@/lib/utils";

/* TYPES */
import { Habit } from "@/types";
import { HabitStats } from "@/lib/habit-stats";

/* Duration of the today-toggle celebration. Must outlast the longest animation
   it triggers (the confetti-fly burst, 700ms — see globals.css). */
const CELEBRATION_DURATION_MS = 700;

interface Props {
	habit: Habit;
	index: number;
	year: number;
	month_num: number;
	days_count: number;
	today_iso: string | null;
	logged_set: Set<string>;
	achieved: number;
	stats: HabitStats;
	is_disabled: boolean;
	is_reordering: boolean;
	is_locked?: boolean;
	onToggle: (habit_id: string, date: string) => void;
}

/**
 * DOCU: Sortable habit card: drag handle + name + achieved/goal + edit button, an optional description, a big "today" toggle, a streak / best-streak / 30-day-rate stat row, then a wrapping calendar of numbered day chips. While is_disabled (a toggle is in flight) the chips and today-toggle are blocked to prevent click-spamming; is_reordering disables dragging while a reorder persists. <br>
 * Triggered: For each habit in HabitGrid. <br>
 * Last Updated: June 27, 2026
 * @author Jhones
 */
const HabitCard = ({ habit, index, year, month_num, days_count, today_iso, logged_set, achieved, stats, is_disabled, is_reordering, is_locked = false, onToggle }: Props) => {
	const setModal = useBoardStore((state) => state.setModal);
	const setSelectedHabit = useBoardStore((state) => state.setSelectedHabit);

	const [element, setElement] = useState<Element | null>(null);
	const [is_celebrating, setIsCelebrating] = useState(false);
	const handle_ref = useRef<HTMLButtonElement | null>(null);
	const celebration_timeout_ref = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		return () => {
			if (celebration_timeout_ref.current) {
				clearTimeout(celebration_timeout_ref.current);
			}
		};
	}, []);

	const { isDragging } = useSortable({
		id: habit.id,
		index,
		element,
		handle: handle_ref,
		type: "habit-card",
		accept: "habit-card",
		group: "habits",
		disabled: is_reordering || is_locked
	});

	const days = Array.from({ length: days_count }, (_, idx) => idx + 1);
	const goal_met = achieved >= habit.goal;
	const is_ended = !!habit.deadline && !!today_iso && habit.deadline < today_iso;

	const handleEditClick = () => {
		setSelectedHabit(habit);
		setModal("edit_habit", true);
	};

	/**
	 * DOCU: Toggles today's log via the big card button. Always targets the current day regardless of the visible month. When marking done (not un-marking, and not under reduced-motion) it plays a brief pop + confetti celebration on top of the optimistic fill. <br>
	 * Triggered: When the user clicks the "today" toggle. <br>
	 * Last Updated: June 27, 2026
	 * @author Jhones
	 */
	const handleTodayToggle = () => {
		if (!today_iso) return;

		const is_marking_done = !stats.logged_today;
		const prefers_reduced_motion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

		if (is_marking_done && !prefers_reduced_motion) {
			setIsCelebrating(true);
			if (celebration_timeout_ref.current) {
				clearTimeout(celebration_timeout_ref.current);
			}
			celebration_timeout_ref.current = setTimeout(() => {
				setIsCelebrating(false);
				celebration_timeout_ref.current = null;
			}, CELEBRATION_DURATION_MS);
		}

		onToggle(habit.id, today_iso);
	};

	return (
		<div
			ref={setElement}
			className={cn(
				"flex flex-col gap-[12] border border-lines rounded-md p-[12] bg-foreground",
				isDragging && "border-dashed border-2 border-primary !bg-transparent",
				is_reordering && "opacity-50 pointer-events-none"
			)}
		>
			<div className={cn("flex items-center justify-between gap-[8]", isDragging && "opacity-0")}>
				<div className="flex items-center gap-[8] min-w-0">
					{!is_locked && (
						<button
							ref={handle_ref}
							type="button"
							className={cn("text-medium-grey hover:text-primary cursor-grab touch-none shrink-0", is_reordering && "cursor-not-allowed")}
							aria-label={`Reorder habit ${habit.name}`}
						>
							<MdDragIndicator className="size-[16]" />
						</button>
					)}
					<span className="truncate text-body-md font-bold">{habit.name}</span>
				</div>
				<div className="flex items-center gap-[8] shrink-0">
					<span className={cn("text-body-md", goal_met ? "text-success" : "text-medium-grey")}>
						<span className="font-bold">{achieved}</span> / {habit.goal}
					</span>
					{!is_locked && (
						<button
							type="button"
							onClick={handleEditClick}
							className="text-medium-grey hover:text-primary cursor-pointer"
							aria-label={`Edit habit ${habit.name}`}
						>
							<MdEdit className="size-[16]" />
						</button>
					)}
				</div>
			</div>

			{habit.description && <p className={cn("text-body-sm text-medium-grey break-words line-clamp-2", isDragging && "opacity-0")}>{habit.description}</p>}

			{habit.deadline && (
				<p className={cn("flex items-center gap-[6] text-body-sm", is_ended ? "text-primary" : "text-medium-grey", isDragging && "opacity-0")}>
					<MdFlag className="size-[14] shrink-0" />
					{is_ended ? "Ended" : "Ends"} {formatDateLabel(habit.deadline)}
				</p>
			)}

			<div className={cn("flex items-stretch rounded-md border border-lines divide-x divide-lines", isDragging && "opacity-0")}>
				<div className="flex-1 flex flex-col items-center gap-[2] py-[8]">
					<span className="flex items-center gap-[4] text-medium-grey text-body-sm">
						<MdLocalFireDepartment className="size-[14]" /> Streak
					</span>
					<span className="text-body-md font-bold">{stats.current_streak}d</span>
				</div>
				<div className="flex-1 flex flex-col items-center gap-[2] py-[8]">
					<span className="flex items-center gap-[4] text-medium-grey text-body-sm">
						<MdEmojiEvents className="size-[14]" /> Best
					</span>
					<span className="text-body-md font-bold">{stats.best_streak}d</span>
				</div>
				<div className="flex-1 flex flex-col items-center gap-[2] py-[8]">
					<span className="flex items-center gap-[4] text-medium-grey text-body-sm">
						<MdInsights className="size-[14]" /> 30-day
					</span>
					<span className="text-body-md font-bold">{stats.rate_30}%</span>
				</div>
			</div>

			<div className={cn("flex flex-wrap gap-[6] transition-opacity", (is_disabled || is_locked) && "pointer-events-none", is_disabled && "opacity-50", isDragging && "opacity-0")} aria-busy={is_disabled}>
				{days.map((day) => {
					const date = buildDateString(year, month_num, day);
					return (
						<HabitDayChip
							key={date}
							day={day}
							is_logged={logged_set.has(`${habit.id}-${date}`)}
							is_today={date === today_iso}
							theme={habit.theme}
							is_disabled={is_disabled || is_locked}
							onClick={() => onToggle(habit.id, date)}
						/>
					);
				})}
			</div>

			{!is_locked && (
				<button
					type="button"
					onClick={handleTodayToggle}
					disabled={is_disabled || !today_iso}
					className={cn(
						"relative mt-auto flex items-center justify-center gap-[8] w-full rounded-md border border-lines py-[10] text-body-md font-bold cursor-pointer transition-colors disabled:cursor-not-allowed",
						/* Don't dim while celebrating — the in-flight toggle sets disabled, which would otherwise wash out the pop + confetti. */
						!is_celebrating && "disabled:opacity-50",
						!stats.logged_today && "hover:border-primary hover:text-primary",
						is_celebrating && "animate-habit-pop-soft",
						isDragging && "opacity-0"
					)}
					style={stats.logged_today ? { backgroundColor: habit.theme, color: getContrastColor(habit.theme) } : undefined}
					aria-pressed={stats.logged_today}
				>
					{is_celebrating && <ChipConfetti />}
					{stats.logged_today ? <MdCheckCircle className="size-[20]" /> : <MdRadioButtonUnchecked className="size-[20]" />}
					{stats.logged_today ? "Done today" : "Mark today done"}
				</button>
			)}
		</div>
	);
};

export default HabitCard;
