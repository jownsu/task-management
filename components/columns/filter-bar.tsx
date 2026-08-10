"use client";

/* NEXT */
import { useParams } from "next/navigation";

/* REACT */
import { useEffect, useState } from "react";

/* COMPONENTS */
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";

/* HOOKS */
import { useFilterParams } from "@/hooks/use-filter-params";

/* MUTATIONS */
import { useToggleColumnVisibility } from "@/hooks/mutations/column.mutation";

/* QUERIES */
import { useGetTaskManagementBoard } from "@/hooks/queries/task-management-board.query";

/* ICONS */
import { MdSearch, MdFilterList, MdClose, MdVisibilityOff, MdUndo } from "react-icons/md";

/* UTILITIES */
import { cn } from "@/lib/utils";

/**
 * DOCU: Renders the filter bar with search input, tag filter, hidden columns popover, and clear button. <br>
 * Triggered: When the board page renders above the column list. <br>
 * Last Updated: August 10, 2026
 * @author Jhones
 */
const FilterBar = () => {
	const { board_id } = useParams() as { board_id: string };
	const { board } = useGetTaskManagementBoard(board_id);

	const [selected_column_ids, setSelectedColumnIds] = useState<string[]>([]);

	const { toggleColumnVisibility, isPending: is_restoring } = useToggleColumnVisibility({
		onSuccess: () => setSelectedColumnIds([])
	});

	const { search_query, selected_tag_ids, setSearchQuery, toggleTagFilter, clearFilters, is_filters_active } = useFilterParams();

	const hidden_columns = board?.hidden_columns || [];
	const is_all_columns_selected = hidden_columns.length > 0 && selected_column_ids.length === hidden_columns.length;

	const [local_search, setLocalSearch] = useState(search_query);

	/**
	 * DOCU: Debounces the local search input and updates the URL search param after 300ms. <br>
	 * Triggered: When the local search input value changes. <br>
	 * Last Updated: May 21, 2026
	 * @author Jhones
	 */
	useEffect(() => {
		if (local_search === search_query) return;
		const timeout = setTimeout(() => {
			setSearchQuery(local_search);
		}, 300);

		return () => clearTimeout(timeout);
	}, [local_search, setSearchQuery, search_query]);

	/**
	 * DOCU: Syncs the local search input when the URL search param is cleared externally. <br>
	 * Triggered: When search_query resets to empty (e.g., via clearFilters). <br>
	 * Last Updated: May 21, 2026
	 * @author Jhones
	 */
	useEffect(() => {
		if (search_query === "") {
			setLocalSearch("");
		}
	}, [search_query, setLocalSearch]);

	/**
	 * DOCU: Adds or removes a hidden column from the restore selection. <br>
	 * Triggered: When a row in the hidden columns popover is clicked. <br>
	 * Last Updated: August 10, 2026
	 * @author Jhones
	 */
	const toggleColumnSelection = (column_id: string) => {
		setSelectedColumnIds((prev) => (prev.includes(column_id) ? prev.filter((id) => id !== column_id) : [...prev, column_id]));
	};

	/**
	 * DOCU: Selects every hidden column, or clears the selection when all are already selected. <br>
	 * Triggered: When the "Select all" checkbox in the hidden columns popover is clicked. <br>
	 * Last Updated: August 10, 2026
	 * @author Jhones
	 */
	const toggleSelectAllColumns = () => {
		setSelectedColumnIds(is_all_columns_selected ? [] : hidden_columns.map((column) => column.id));
	};

	/**
	 * DOCU: Restores every selected hidden column back onto the board in one request. <br>
	 * Triggered: On click of the restore button in the hidden columns popover. <br>
	 * Last Updated: August 10, 2026
	 * @author Jhones
	 */
	const restoreSelectedColumns = () => {
		if (!selected_column_ids.length || is_restoring) return;

		toggleColumnVisibility({ board_id, column_ids: selected_column_ids, is_hidden: false });
	};

	return (
		<div className="flex flex-wrap items-center gap-[12] mb-[24]">
			{/* Search Input */}
			<div className="relative">
				<MdSearch className="absolute left-[12] top-1/2 -translate-y-1/2 size-[18] text-medium-grey z-10" />
				<Input
					value={local_search}
					onChange={(e) => setLocalSearch(e.target.value)}
					placeholder="Search tasks..."
					containerClassName="w-[220] bg-background"
					className="pl-[36]"
				/>
			</div>

			{/* Tag Filter */}
			{board?.tags && board.tags.length > 0 && (
				<Popover>
					<PopoverTrigger asChild>
						<Button variant="secondary" size="default" className={cn("gap-[8]", selected_tag_ids.length > 0 && "ring-2 ring-primary/30")}>
							<MdFilterList className="size-[16]" />
							Tags
							{selected_tag_ids.length > 0 && (
								<span className="bg-primary text-white rounded-full size-[20] flex items-center justify-center t-[11]">
									{selected_tag_ids.length}
								</span>
							)}
						</Button>
					</PopoverTrigger>
					<PopoverContent align="start" className="w-[220] p-[12] bg-foreground border-2 border-lines shadow-lg">
						<p className="text-h-sm text-medium-grey mb-[12]">Filter by Tag</p>
						<div className="flex flex-col gap-[8] max-h-[200] overflow-y-auto">
							{board.tags.map((tag) => (
								<label key={tag.id} className="flex items-center gap-[10] cursor-pointer hover:bg-accent transition-colors rounded-md px-[8] py-[6]">
									<Checkbox
										checked={selected_tag_ids.includes(tag.id)}
										onCheckedChange={() => toggleTagFilter(tag.id)}
									/>
									<span className="size-[10] rounded-full shrink-0" style={{ backgroundColor: tag.color }}></span>
									<span className="text-b-lg truncate">{tag.name}</span>
								</label>
							))}
						</div>
					</PopoverContent>
				</Popover>
			)}

			{/* Hidden Columns */}
			{hidden_columns.length > 0 && (
				<Popover onOpenChange={(is_open) => !is_open && setSelectedColumnIds([])}>
					<PopoverTrigger asChild>
						<Button variant="secondary" size="default" className="gap-[8]">
							<MdVisibilityOff className="size-[16]" />
							Hidden
							<span className="bg-primary text-white rounded-full size-[20] flex items-center justify-center t-[11]">
								{hidden_columns.length}
							</span>
						</Button>
					</PopoverTrigger>
					<PopoverContent align="start" className="w-[260] p-[12] bg-foreground border-2 border-lines shadow-lg">
						<div className="flex items-center justify-between gap-[12] mb-[12]">
							<p className="text-h-sm text-medium-grey">Hidden Columns</p>
							{hidden_columns.length > 1 && (
								<label className={cn("flex items-center gap-[8] cursor-pointer text-b-sm text-medium-grey", is_restoring && "cursor-not-allowed opacity-50")}>
									<Checkbox checked={is_all_columns_selected} disabled={is_restoring} onCheckedChange={toggleSelectAllColumns} />
									Select all
								</label>
							)}
						</div>

						<div className="flex flex-col gap-[8] max-h-[200] overflow-y-auto">
							{hidden_columns.map((column) => (
								<label key={column.id} className={cn("flex items-center gap-[10] cursor-pointer hover:bg-accent transition-colors rounded-md px-[8] py-[6]", is_restoring && "cursor-not-allowed opacity-50 hover:bg-transparent")}>
									<Checkbox
										checked={selected_column_ids.includes(column.id)}
										disabled={is_restoring}
										onCheckedChange={() => toggleColumnSelection(column.id)}
									/>
									<span className="size-[10] rounded-full shrink-0" style={{ backgroundColor: column.theme }}></span>
									<span className="text-b-lg truncate">{column.name}</span>
								</label>
							))}
						</div>

						<Button
							variant="secondary"
							size="sm"
							disabled={is_restoring || !selected_column_ids.length}
							onClick={restoreSelectedColumns}
							className="gap-[6] w-full mt-[12]"
						>
							<MdUndo className="size-[16]" />
							{is_restoring ? "Restoring..." : `Restore${selected_column_ids.length ? ` (${selected_column_ids.length})` : ""}`}
						</Button>
					</PopoverContent>
				</Popover>
			)}

			{/* Clear Filters */}
			{is_filters_active && (
				<Button variant="ghost" size="sm" onClick={clearFilters} className="gap-[6] text-medium-grey hover:text-destructive">
					<MdClose className="size-[16]" />
					Clear Filters
				</Button>
			)}
		</div>
	);
};

export default FilterBar;
