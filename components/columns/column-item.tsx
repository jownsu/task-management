"use client";

/* COMPONENTS */
import TaskItem from "@/components/columns/task-item";
import QuickAddTask from "@/components/columns/quick-add-task";
import CompletedSection from "@/components/columns/completed-section";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

/* PLUGINS */
import { useDroppable } from "@dnd-kit/react";
import { CollisionPriority } from "@dnd-kit/abstract";

/* HOOKS */
import { useFilteredTasks } from "@/hooks/use-filtered-tasks";

/* ICONS */
import { MdMoreVert, MdVisibilityOff } from "react-icons/md";

/* TYPES */
import { Column } from "@/types";

/* UTILITIES */
import { cn } from "@/lib/utils";

interface Props {
	column: Column;
	is_reordering?: boolean;
	/* True while this column's own hide request is in flight — pointer-events-none is what blocks a second click. */
	is_hide_pending?: boolean;
	onHide: () => void;
}

/**
 * DOCU: Renders a single column — its header (with incomplete task count and the hide menu), the draggable incomplete task list, the collapsible completed section, and the quick-add input. <br>
 * Triggered: For each column in the task-management board's ColumnList. <br>
 * Last Updated: August 10, 2026
 * @author Jhones
 */
const ColumnItem = ({ column, is_reordering, is_hide_pending, onHide }: Props) => {

	const filtered_tasks = useFilteredTasks(column.tasks || []);
	const incomplete_tasks = filtered_tasks.filter((task) => !task.isCompleted);
	const completed_tasks = filtered_tasks.filter((task) => task.isCompleted);

	const {ref} = useDroppable({
		id: column.id,
		type: "column",
		accept: "task",
		collisionPriority: CollisionPriority.Low,
	});

	return (
		<div className={cn("shrink-0 w-[280] flex flex-col gap-[24]", is_hide_pending && "opacity-50 pointer-events-none")}>
			<div className="flex items-center gap-[12]">
				<span className="size-[15] rounded-full block border-2 border-lines shrink-0" style={{ backgroundColor: column.theme }}></span>
				<span className="text-h-sm text-medium-grey uppercase truncate">
					{column.name} ({incomplete_tasks.length})
				</span>

				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<button type="button" className="ml-auto shrink-0 cursor-pointer rounded-md p-[2] text-medium-grey outline-none transition-colors hover:text-card-foreground" aria-label={`${column.name} column options`}>
							<MdMoreVert size={18} />
						</button>
					</DropdownMenuTrigger>
					<DropdownMenuContent align="end" sideOffset={6} className="min-w-[160] border-2 border-lines bg-foreground p-[4] shadow-lg">
						<DropdownMenuItem onClick={onHide}>
							<MdVisibilityOff size={16} />
							Hide column
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</div>

			<div
				ref={ref}
				className={cn("flex flex-col gap-[20] min-h-full h-full rounded-lg")}
			>
				{incomplete_tasks.map((task, index) => (
					<TaskItem
						key={task.id}
						task={task}
						column_id={column.id}
						index={index}
						disabled={is_reordering}
					/>
				))}
				<QuickAddTask column_id={column.id} />
				<CompletedSection
					column_id={column.id}
					completed_tasks={completed_tasks}
					index_offset={incomplete_tasks.length}
				/>
			</div>
		</div>
	);
};

export default ColumnItem;
