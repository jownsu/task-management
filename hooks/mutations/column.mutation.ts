/* ACTIONS */
import { createColumnAction, deleteColumnAction, toggleColumnVisibilityAction } from "@/actions/column.actions";

/* UTILITIES */
import { executeAction } from "@/lib/execute-action";

/* SCHEMA */
import { AddColumnSchema, DeleteColumnSchemaType, ToggleColumnVisibilitySchema } from "@/schema/column-schema";

/* TYPES */
import { Board, CallbackResponse, Column } from "@/types";

/* CONSTANTS */
import { CACHE_KEY_TASK_MANAGEMENT_BOARD } from "@/constants/query-keys";

/* PLUGINS */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

/**
 * DOCU: Will create a new column for the current board. <br>
 * Triggered: On submission of add column form. <br>
 * Last Updated: March 11, 2026
 * @author Jhones
 */
export const useCreateColumn = (callback?: CallbackResponse<Column>) => {
	const queryClient = useQueryClient();

	const { mutate: createColumn, ...rest } = useMutation({
		mutationFn: (payload: AddColumnSchema) => executeAction(createColumnAction(payload)),
		onSuccess: (response, payload) => {
			if (response) {
				queryClient.setQueryData<Board>([...CACHE_KEY_TASK_MANAGEMENT_BOARD, payload.board_id], (board) => {
					if (board) {
						return {
							...board,
							columnOrder: [...board.columnOrder, response.id],
							columns: [...(board.columns || []), response]
						};
					}
				});

				callback?.onSuccess?.(response);
			}
		},
		onError: () => {
			toast.error("Something went wrong. Please try again.");
		}
	});

	return { createColumn, ...rest };
};

/**
 * DOCU: Will delete the selected column. <br>
 * Triggered: On submission of delete column form. <br>
 * Last Updated: March 07, 2026
 * @author Jhones
 */
export const useDeleteColumn = (callback?: CallbackResponse) => {
	const queryClient = useQueryClient();

	const { mutate: deleteColumn, ...rest } = useMutation({
		mutationFn: (payload: DeleteColumnSchemaType) => executeAction(deleteColumnAction(payload)),
		onSuccess: (_, payload) => {
			queryClient.setQueryData<Board>([...CACHE_KEY_TASK_MANAGEMENT_BOARD, payload.board_id], (board) => {
				if (board) {
					board.columns = board?.columns?.filter(column => column.id != payload.column_id);
				}
				return board;
			});

			toast.success("Column deleted successfully.");
			callback?.onSuccess?.();
		},
		onError: () => {
			toast.error("Something went wrong. Please try again.");
		}
	});

	return { deleteColumn, ...rest };
};

/**
 * DOCU: Will hide the selected columns from the board, or restore hidden ones. <br>
 * Triggered: On "Hide column" from the column menu, or on restore from the hidden columns popover. <br>
 * Last Updated: August 10, 2026
 * @author Jhones
 */
export const useToggleColumnVisibility = (callback?: CallbackResponse) => {
	const queryClient = useQueryClient();

	const { mutate: toggleColumnVisibility, ...rest } = useMutation({
		mutationFn: (payload: ToggleColumnVisibilitySchema) => executeAction(toggleColumnVisibilityAction(payload)),
		/* Awaited so isPending stays true until the board has refetched — otherwise the controls re-enable against stale columns. */
		onSuccess: async (_, payload) => {
			/* Restoring needs the columns' tasks, which the client never received — refetch instead of patching the cache. */
			await queryClient.invalidateQueries({ queryKey: [...CACHE_KEY_TASK_MANAGEMENT_BOARD, payload.board_id] });

			const label = payload.column_ids.length > 1 ? `${payload.column_ids.length} columns` : "Column";

			toast.success(payload.is_hidden ? `${label} hidden.` : `${label} restored.`);
			callback?.onSuccess?.();
		},
		onError: () => {
			toast.error("Something went wrong. Please try again.");
		}
	});

	return { toggleColumnVisibility, ...rest };
};
