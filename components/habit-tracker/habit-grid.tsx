"use client";

/* REACT */
import { useEffect, useRef, useState } from "react";

/* COMPONENTS */
import HabitCard from "@/components/habit-tracker/habit-card";
import CreateHabitItem from "@/components/habit-tracker/create-habit-item";
import EndedHabitsSection from "@/components/habit-tracker/ended-habits-section";

/* PLUGINS */
import { DragDropProvider, DragOverlay } from "@dnd-kit/react";
import { move } from "@dnd-kit/helpers";

/* MUTATIONS */
import { useReorderHabit } from "@/hooks/mutations/habit.mutation";

/* UTILITIES */
import { buildHabitStats } from "@/lib/habit-stats";

/* TYPES */
import { Habit, HabitLog, HabitLogStatus } from "@/types";

interface Props {
	board_id: string;
	habits: Habit[];
	logs: HabitLog[];
	year: number;
	month_num: number;
	days_count: number;
	today_iso: string | null;
	toggling_habit_ids: Set<string>;
	onToggle: (habit_id: string, date: string, status: HabitLogStatus | "NONE") => void;
}

/**
 * DOCU: Habit-tracker view. Renders one sortable calendar HabitCard per habit in a responsive grid (1 column on mobile, auto-filling multiple columns on wider screens). Cards can be drag-reordered via their handle; the new order is optimistically applied and persisted to the board's habitOrder. <br>
 * Triggered: From the habit-tracker board orchestrator when habits and logs are available. <br>
 * Last Updated: May 30, 2026
 * @author Jhones
 */
const HabitGrid = ({ board_id, habits, logs, year, month_num, days_count, today_iso, toggling_habit_ids, onToggle }: Props) => {
	const { reorderHabit, isPending: is_reordering } = useReorderHabit(board_id);

	const [ordered_habits, setOrderedHabits] = useState<Habit[]>(habits);
	const snapshot_ref = useRef<Habit[]>([]);

	useEffect(() => {
		setOrderedHabits(habits);
	}, [habits]);

	/* logs holds the board's full history; the calendar only needs the visible month, the stats need everything. DONE and SKIPPED are tracked separately — skips are neutral for stats and rendered differently. */
	const month_prefix = `${year}-${String(month_num).padStart(2, "0")}-`;
	const done_set = new Set<string>();
	const skipped_set = new Set<string>();
	const note_by_key = new Map<string, string>();
	const done_by_habit = new Map<string, Set<string>>();
	const skipped_by_habit = new Map<string, Set<string>>();
	const achieved_by_habit = new Map<string, number>();

	const addDate = (map: Map<string, Set<string>>, habit_id: string, date: string) => {
		let dates = map.get(habit_id);
		if (!dates) {
			dates = new Set<string>();
			map.set(habit_id, dates);
		}
		dates.add(date);
	};

	for (const log of logs) {
		const key = `${log.habitId}-${log.date}`;

		if (log.status === "SKIPPED") {
			skipped_set.add(key);
			addDate(skipped_by_habit, log.habitId, log.date);
			if (log.note) note_by_key.set(key, log.note);
			continue;
		}

		done_set.add(key);
		addDate(done_by_habit, log.habitId, log.date);

		if (log.date.startsWith(month_prefix)) {
			achieved_by_habit.set(log.habitId, (achieved_by_habit.get(log.habitId) ?? 0) + 1);
		}
	}

	/* A habit is "ended" once its deadline is strictly before today; ended habits drop out of the sortable grid into a collapsed section. Deadline-less habits run forever. */
	const isEnded = (habit: Habit) => !!habit.deadline && !!today_iso && habit.deadline < today_iso;
	const active_habits = ordered_habits.filter((habit) => !isEnded(habit));
	const ended_habits = ordered_habits.filter((habit) => isEnded(habit));

	/**
	 * DOCU: Snapshots the current habit order before dragging starts for rollback on cancel. <br>
	 * Triggered: When a habit card starts being dragged. <br>
	 * Last Updated: May 30, 2026
	 * @author Jhones
	 */
	const handleDragStart: React.ComponentProps<typeof DragDropProvider>["onDragStart"] = () => {
		snapshot_ref.current = ordered_habits;
	};

	/**
	 * DOCU: Optimistically reorders the habit cards as one is dragged over another. <br>
	 * Triggered: When a dragged habit card hovers over another card. <br>
	 * Last Updated: May 30, 2026
	 * @author Jhones
	 */
	const handleDragOver: React.ComponentProps<typeof DragDropProvider>["onDragOver"] = (event) => {
		setOrderedHabits((prev) => {
			const active = prev.filter((habit) => !isEnded(habit));
			const ended = prev.filter((habit) => isEnded(habit));
			return [...move(active, event), ...ended];
		});
	};

	/**
	 * DOCU: Persists the new habit order on drop, or reverts on cancel / no-op reorders. <br>
	 * Triggered: When a dragged habit card is dropped. <br>
	 * Last Updated: May 30, 2026
	 * @author Jhones
	 */
	const handleDragEnd: React.ComponentProps<typeof DragDropProvider>["onDragEnd"] = (event) => {
		if (event.canceled) {
			setOrderedHabits(snapshot_ref.current);
			return;
		}

		const updated_habit_order = ordered_habits.map((habit) => habit.id);
		const snapshot_order = snapshot_ref.current.map((habit) => habit.id);

		if (JSON.stringify(snapshot_order) === JSON.stringify(updated_habit_order)) {
			return;
		}

		reorderHabit({ board_id, updated_habit_order });
	};

	return (
		<DragDropProvider onDragStart={handleDragStart} onDragOver={handleDragOver} onDragEnd={handleDragEnd}>
			<div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-[16]">
				{active_habits.map((habit, index) => (
					<HabitCard
						key={habit.id}
						habit={habit}
						index={index}
						year={year}
						month_num={month_num}
						days_count={days_count}
						today_iso={today_iso}
						done_set={done_set}
						skipped_set={skipped_set}
						note_by_key={note_by_key}
						achieved={achieved_by_habit.get(habit.id) ?? 0}
						stats={buildHabitStats(done_by_habit.get(habit.id) ?? new Set<string>(), skipped_by_habit.get(habit.id) ?? new Set<string>(), today_iso ?? "", habit.maxConsecutiveSkips)}
						is_disabled={toggling_habit_ids.has(habit.id)}
						is_reordering={is_reordering}
						onToggle={onToggle}
					/>
				))}
				<CreateHabitItem />
			</div>

			<EndedHabitsSection count={ended_habits.length}>
				{ended_habits.map((habit, index) => (
					<HabitCard
						key={habit.id}
						habit={habit}
						index={active_habits.length + index}
						year={year}
						month_num={month_num}
						days_count={days_count}
						today_iso={today_iso}
						done_set={done_set}
						skipped_set={skipped_set}
						note_by_key={note_by_key}
						achieved={achieved_by_habit.get(habit.id) ?? 0}
						stats={buildHabitStats(done_by_habit.get(habit.id) ?? new Set<string>(), skipped_by_habit.get(habit.id) ?? new Set<string>(), today_iso ?? "", habit.maxConsecutiveSkips)}
						is_disabled={toggling_habit_ids.has(habit.id)}
						is_reordering={is_reordering}
						is_locked
						onToggle={onToggle}
					/>
				))}
			</EndedHabitsSection>

			<DragOverlay dropAnimation={null}>
				{(source) => {
					const habit = ordered_habits.find((item) => item.id === source.id);
					if (!habit) return null;

					return (
						<HabitCard
							habit={{ ...habit, id: "0" }}
							index={0}
							year={year}
							month_num={month_num}
							days_count={days_count}
							today_iso={today_iso}
							done_set={done_set}
							skipped_set={skipped_set}
							note_by_key={note_by_key}
							achieved={achieved_by_habit.get(habit.id) ?? 0}
							stats={buildHabitStats(done_by_habit.get(habit.id) ?? new Set<string>(), skipped_by_habit.get(habit.id) ?? new Set<string>(), today_iso ?? "", habit.maxConsecutiveSkips)}
							is_disabled={false}
							is_reordering={false}
							onToggle={onToggle}
						/>
					);
				}}
			</DragOverlay>
		</DragDropProvider>
	);
};

export default HabitGrid;
