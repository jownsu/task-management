"use client";

/* NEXT */
import { useParams } from "next/navigation";

/* COMPONENTS */
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/* STORE */
import { useBoardStore } from "@/store/board.store";

/* MUTATIONS */
import { useDeleteHabit } from "@/hooks/mutations/habit.mutation";

/**
 * DOCU: Modal for confirming deletion of a habit and its logged days. Reads board_id from URL params and the target habit from the board store. <br>
 * Triggered: When the user clicks the delete icon on a habit card. <br>
 * Last Updated: July 03, 2026
 * @author Jhones
 */
const DeleteHabitModal = () => {
	const { board_id } = useParams() as { board_id: string };
	const modals = useBoardStore((state) => state.modals);
	const setModal = useBoardStore((state) => state.setModal);
	const selected_habit = useBoardStore((state) => state.selected_habit);

	const { deleteHabit, isPending } = useDeleteHabit({
		onSuccess: () => {
			setModal("delete_habit", false);
		}
	});

	/**
	 * DOCU: Fires the delete habit mutation for the selected habit. <br>
	 * Triggered: When the user clicks the delete button. <br>
	 * Last Updated: July 03, 2026
	 * @author Jhones
	 */
	const handleDeleteHabit = () => {
		if (!selected_habit) return;

		deleteHabit({ id: selected_habit.id, board_id });
	};

	return (
		<Dialog open={modals.delete_habit} onOpenChange={(value) => !isPending && setModal("delete_habit", value)}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle className="text-h-lg text-destructive">Delete this habit?</DialogTitle>
				</DialogHeader>

				<DialogDescription className="break-words">
					Are you sure you want to delete the &apos;{selected_habit?.name}&apos; habit and all its logged days? This action cannot be reversed.
				</DialogDescription>

				<div className="flex flex-col gap-[16] md:flex-row">
					<Button type="button" variant="secondary" className="flex-1" disabled={isPending} onClick={() => setModal("delete_habit", false)}>
						Cancel
					</Button>
					<Button type="button" variant="destructive" className="flex-1" disabled={isPending} onClick={handleDeleteHabit}>
						{isPending ? "Deleting..." : "Delete"}
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	);
};

export default DeleteHabitModal;
