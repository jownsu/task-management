/* PLUGINS */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

/* ACTIONS */
import { addHabitAction, editHabitAction, deleteHabitAction, reorderHabitAction } from "@/actions/habit-tracker-board.actions";
import { toggleHabitLogAction } from "@/actions/habit-log.actions";

/* UTILITIES */
import { executeAction } from "@/lib/execute-action";

/* CONSTANTS */
import { CACHE_KEY_HABIT_TRACKER_BOARD, CACHE_KEY_HABIT_LOGS } from "@/constants/query-keys";

/* SCHEMA */
import { AddHabitSchema, EditHabitSchema, DeleteHabitSchema, ReorderHabitSchema, ToggleHabitLogSchema } from "@/schema/board-schema";

/* TYPES */
import { Board, CallbackResponse, Habit, HabitLog } from "@/types";

/**
 * DOCU: Creates a new habit on a board and appends it to the board's habit list in the cache. <br>
 * Triggered: On submission of the Add Habit modal. <br>
 * Last Updated: April 25, 2026
 * @author Jhones
 */
export const useAddHabit = (callback?: CallbackResponse) => {
	const queryClient = useQueryClient();

	const { mutate: addHabit, ...rest } = useMutation({
		mutationFn: (payload: AddHabitSchema) => executeAction(addHabitAction(payload)),
		onSuccess: (response) => {
			if (response) {
				const new_habit: Habit = { id: response.id, name: response.name, description: response.description, deadline: response.deadline, theme: response.theme, goal: response.goal, maxConsecutiveSkips: response.maxConsecutiveSkips };

				queryClient.setQueryData<Board>([...CACHE_KEY_HABIT_TRACKER_BOARD, response.board_id], (board) => {
					if (!board) return board;
					return {
						...board,
						habits: [...(board.habits ?? []), new_habit],
						habitOrder: [...board.habitOrder, response.id]
					};
				});

				toast.success("Habit added successfully.");
				callback?.onSuccess?.();
			}
		},
		onError: () => {
			toast.error("Something went wrong. Please try again.");
			callback?.onError?.();
		}
	});

	return { addHabit, ...rest };
};

/**
 * DOCU: Updates a single habit's name, theme, and goal, and refreshes the board cache. <br>
 * Triggered: On submission of the Edit Habit modal. <br>
 * Last Updated: April 25, 2026
 * @author Jhones
 */
export const useEditHabit = (callback?: CallbackResponse) => {
	const queryClient = useQueryClient();

	const { mutate: editHabit, ...rest } = useMutation({
		mutationFn: (payload: EditHabitSchema) => executeAction(editHabitAction(payload)),
		onSuccess: (response) => {
			if (response) {
				queryClient.setQueryData<Board>([...CACHE_KEY_HABIT_TRACKER_BOARD, response.board_id], (board) => {
					if (!board) return board;
					return {
						...board,
						habits: (board.habits ?? []).map((habit) =>
							habit.id === response.id ? { id: response.id, name: response.name, description: response.description, deadline: response.deadline, theme: response.theme, goal: response.goal, maxConsecutiveSkips: response.maxConsecutiveSkips } : habit
						)
					};
				});

				toast.success("Habit updated successfully.");
				callback?.onSuccess?.();
			}
		},
		onError: () => {
			toast.error("Something went wrong. Please try again.");
			callback?.onError?.();
		}
	});

	return { editHabit, ...rest };
};

/**
 * DOCU: Deletes a single habit and removes it from the board cache and habit order. <br>
 * Triggered: On confirming the Delete Habit dialog. <br>
 * Last Updated: July 03, 2026
 * @author Jhones
 */
export const useDeleteHabit = (callback?: CallbackResponse) => {
	const queryClient = useQueryClient();

	const { mutate: deleteHabit, ...rest } = useMutation({
		mutationFn: (payload: DeleteHabitSchema) => executeAction(deleteHabitAction(payload)),
		onSuccess: (response) => {
			if (response) {
				queryClient.setQueryData<Board>([...CACHE_KEY_HABIT_TRACKER_BOARD, response.board_id], (board) => {
					if (!board) return board;
					return {
						...board,
						habits: (board.habits ?? []).filter((habit) => habit.id !== response.id),
						habitOrder: board.habitOrder.filter((habit_id) => habit_id !== response.id)
					};
				});

				toast.success("Habit deleted successfully.");
				callback?.onSuccess?.();
			}
		},
		onError: () => {
			toast.error("Something went wrong. Please try again.");
			callback?.onError?.();
		}
	});

	return { deleteHabit, ...rest };
};

/**
 * DOCU: Toggles a habit log on a given date with optimistic cache update + rollback on failure. Operates on the board's full log cache so both the calendar chips and the today-button stay in sync regardless of the visible month. <br>
 * Triggered: When the user clicks a day chip or the "today" toggle in a habit card. <br>
 * Last Updated: June 27, 2026
 * @author Jhones
 */
export const useToggleHabitLog = (board_id: string) => {
	const queryClient = useQueryClient();
	const queryKey = [...CACHE_KEY_HABIT_LOGS, board_id];

	const { mutate: toggleHabitLog, ...rest } = useMutation({
		mutationFn: (payload: ToggleHabitLogSchema) => executeAction(toggleHabitLogAction(payload)),
		onMutate: async (payload) => {
			await queryClient.cancelQueries({ queryKey });
			const previous_logs = queryClient.getQueryData<HabitLog[]>(queryKey);

			queryClient.setQueryData<HabitLog[]>(queryKey, (logs) => {
				if (!logs) return logs;
				const without = logs.filter((log) => !(log.habitId === payload.habit_id && log.date === payload.date));
				if (payload.status === "NONE") return without;
				const note = payload.status === "SKIPPED" ? payload.note ?? null : null;
				return [...without, { habitId: payload.habit_id, date: payload.date, status: payload.status, note }];
			});

			return { previous_logs };
		},
		onError: (_, __, context) => {
			if (context?.previous_logs) {
				queryClient.setQueryData(queryKey, context.previous_logs);
			}
			toast.error("Failed to update habit. Please try again.");
		}
	});

	return { toggleHabitLog, ...rest };
};

/**
 * DOCU: Persists a reordered habit list to the board's habitOrder with an optimistic cache update + rollback on failure. <br>
 * Triggered: When the user finishes dragging a habit card into a new position. <br>
 * Last Updated: May 30, 2026
 * @author Jhones
 */
export const useReorderHabit = (board_id: string, callback?: CallbackResponse) => {
	const queryClient = useQueryClient();
	const queryKey = [...CACHE_KEY_HABIT_TRACKER_BOARD, board_id];

	const { mutate: reorderHabit, ...rest } = useMutation({
		mutationFn: (payload: ReorderHabitSchema) => executeAction(reorderHabitAction(payload)),
		onMutate: async (payload) => {
			await queryClient.cancelQueries({ queryKey });

			const previous_board = queryClient.getQueryData<Board>(queryKey);

			queryClient.setQueryData<Board>(queryKey, (board) => {
				if (!board) return board;

				const habit_map = new Map((board.habits ?? []).map((habit) => [habit.id, habit]));
				const habits = payload.updated_habit_order.map((id) => habit_map.get(id)).filter(Boolean) as Habit[];

				return { ...board, habits, habitOrder: payload.updated_habit_order };
			});

			return { previous_board };
		},
		onError: (_, __, context) => {
			if (context?.previous_board) {
				queryClient.setQueryData(queryKey, context.previous_board);
			}
			toast.error("Something went wrong. Please try again.");
			callback?.onError?.();
		},
		onSuccess: () => {
			callback?.onSuccess?.();
		}
	});

	return { reorderHabit, ...rest };
};
