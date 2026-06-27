"use client";

/* REACT */
import { useEffect, useRef, useState } from "react";

/* COMPONENTS */
import ChipConfetti from "@/components/habit-tracker/chip-confetti";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

/* UTILITIES */
import { cn } from "@/lib/utils";
import { getContrastColor } from "@/lib/helpers";

/* TYPES */
import { HabitLogStatus } from "@/types";

/* Duration of the day-chip celebration. Must outlast the longest animation
   below (the confetti-fly burst, 700ms — see globals.css). */
const CELEBRATION_DURATION_MS = 700;

/* Hold this long to trigger a skip instead of a done-toggle. */
const LONG_PRESS_MS = 500;

type ChipStatus = HabitLogStatus | "NONE";

interface Props {
	day: number;
	status: ChipStatus;
	is_today: boolean;
	is_future: boolean;
	theme: string;
	is_disabled: boolean;
	note?: string | null;
	onChange: (next: ChipStatus) => void;
	onLongPress?: () => void;
}

/**
 * DOCU: Single numbered day chip used in the habit card. Clicking toggles done ⇆ empty (filled with the habit's theme color when done). A SKIPPED day is shown dashed/struck-through and read-only via the chip — skips are set only through the card's Skip button; hovering shows the skip reason. Today's empty chip is outlined. Disabled while its card has an in-flight toggle. Plays a scale-pop + confetti burst only when a day becomes done (not under reduced-motion). <br>
 * Triggered: For every day of the month inside HabitCard. <br>
 * Last Updated: June 27, 2026
 * @author Jhones
 */
const HabitDayChip = ({ day, status, is_today, is_future, theme, is_disabled, note, onChange, onLongPress }: Props) => {
	const is_done = status === "DONE";
	const is_skipped = status === "SKIPPED";
	const [is_celebrating, setIsCelebrating] = useState(false);
	const celebration_timeout_ref = useRef<ReturnType<typeof setTimeout> | null>(null);
	const long_press_ref = useRef<ReturnType<typeof setTimeout> | null>(null);
	const long_pressed_ref = useRef(false);

	useEffect(() => {
		return () => {
			if (celebration_timeout_ref.current) {
				clearTimeout(celebration_timeout_ref.current);
			}
			if (long_press_ref.current) {
				clearTimeout(long_press_ref.current);
			}
		};
	}, []);

	/**
	 * DOCU: Starts the long-press timer; if held past the threshold it fires onLongPress (skip this day) and flags the gesture so the trailing click is ignored. Disabled/future chips never start a press. <br>
	 * Triggered: On pointer-down on the chip. <br>
	 * Last Updated: June 27, 2026
	 * @author Jhones
	 */
	const startPress = () => {
		if (is_disabled || is_future || !onLongPress) return;
		long_pressed_ref.current = false;
		long_press_ref.current = setTimeout(() => {
			long_pressed_ref.current = true;
			onLongPress();
		}, LONG_PRESS_MS);
	};

	/**
	 * DOCU: Cancels a pending long-press (finger lifted / moved away / press too short). <br>
	 * Triggered: On pointer-up / leave / cancel on the chip. <br>
	 * Last Updated: June 27, 2026
	 * @author Jhones
	 */
	const cancelPress = () => {
		if (long_press_ref.current) {
			clearTimeout(long_press_ref.current);
			long_press_ref.current = null;
		}
	};

	/**
	 * DOCU: Toggles the day and, when marking it done, plays a brief celebration. The toggle itself fires immediately (the fill is optimistic) — the animation only plays on top. <br>
	 * Triggered: When the user clicks the day chip. <br>
	 * Last Updated: June 13, 2026
	 * @author Jhones
	 */
	const handleClick = () => {
		/* A long-press already handled this interaction (skip) — don't also toggle done. */
		if (long_pressed_ref.current) {
			long_pressed_ref.current = false;
			return;
		}

		const next: ChipStatus = is_done ? "NONE" : "DONE";
		const is_marking_done = next === "DONE";
		const prefers_reduced_motion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

		/* Celebrate only when completing a day (not skip/clear) and motion is allowed. */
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

		onChange(next);
	};

	const chip = (
		<button
			type="button"
			onClick={handleClick}
			onPointerDown={startPress}
			onPointerUp={cancelPress}
			onPointerLeave={cancelPress}
			onPointerCancel={cancelPress}
			onContextMenu={(event) => event.preventDefault()}
			disabled={is_disabled || is_future}
			className={cn(
				"relative size-[34] flex items-center justify-center rounded-md border border-lines text-body-sm cursor-pointer transition-colors select-none disabled:cursor-not-allowed",
				is_today && status === "NONE" && "border-primary text-primary font-bold",
				is_skipped && "border-dashed border-medium-grey text-medium-grey line-through",
				status === "NONE" && !is_future && "hover:bg-primary/10",
				is_future && "text-medium-grey/40 disabled:opacity-100",
				is_celebrating && "animate-habit-pop z-10"
			)}
			style={{
				backgroundColor: is_done ? theme : undefined,
				color: is_done ? getContrastColor(theme) : undefined
			}}
			aria-label={`Day ${day}: ${is_done ? "done" : is_skipped ? "skipped" : "not marked"}`}
			aria-pressed={is_done}
		>
			{is_celebrating && <ChipConfetti />}
			{day}
		</button>
	);

	/* Skipped days surface their reason in a tooltip on hover. */
	if (is_skipped && note) {
		return (
			<TooltipProvider delayDuration={150}>
				<Tooltip>
					<TooltipTrigger asChild>{chip}</TooltipTrigger>
					<TooltipContent>{note}</TooltipContent>
				</Tooltip>
			</TooltipProvider>
		);
	}

	return chip;
};

export default HabitDayChip;
