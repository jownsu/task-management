"use client";

/* REACT */
import { useState } from "react";

/* COMPONENTS */
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

/* UTILITIES */
import { formatLocalDate, formatDateLabel } from "@/lib/date-helpers";
import { cn } from "@/lib/utils";

/* ICONS */
import { MdCalendarToday, MdClose } from "react-icons/md";

interface Props {
	value: string;
	onChange: (value: string) => void;
	placeholder?: string;
	disabled?: boolean;
	disable_past?: boolean;
	error?: string;
}

/**
 * DOCU: Date-picker field built on the shadcn Calendar in a Popover. Works on a `YYYY-MM-DD` string value ("" = none); converts to/from a local Date so the highlighted day matches what the user clicks. Shows a clear button when a date is set. <br>
 * Triggered: Wherever a form needs an optional calendar date (e.g. the habit deadline field). <br>
 * Last Updated: June 27, 2026
 * @author Jhones
 */
function DatePicker({ value, onChange, placeholder = "Pick a date", disabled, disable_past, error }: Props) {
	const [is_open, setIsOpen] = useState(false);

	const today = new Date();

	/* Bound the caption's year dropdown to a useful deadline range (last year — or this year when past dates are blocked — through five years out). */
	const this_year = today.getFullYear();
	const start_month = new Date(disable_past ? this_year : this_year - 1, disable_past ? today.getMonth() : 0);
	const end_month = new Date(this_year + 5, 11);

	const selected_date = value ? (() => {
		const [year, month, day] = value.split("-").map(Number);
		return new Date(year, month - 1, day);
	})() : undefined;

	/**
	 * DOCU: Stores the picked day as a `YYYY-MM-DD` string and closes the popover. <br>
	 * Triggered: When the user clicks a day in the calendar. <br>
	 * Last Updated: June 27, 2026
	 * @author Jhones
	 */
	const handleSelect = (date?: Date) => {
		onChange(date ? formatLocalDate(date) : "");
		setIsOpen(false);
	};

	/**
	 * DOCU: Clears the selected date without opening the popover. <br>
	 * Triggered: When the user clicks the clear (x) button. <br>
	 * Last Updated: June 27, 2026
	 * @author Jhones
	 */
	const handleClear = (event: React.MouseEvent) => {
		event.stopPropagation();
		onChange("");
	};

	return (
		<div className="flex flex-col w-full gap-[8]">
			<Popover open={is_open} onOpenChange={setIsOpen}>
				<PopoverTrigger asChild>
					<button
						type="button"
						disabled={disabled}
						aria-invalid={!!error}
						className={cn(
							"border-lines flex h-[40] w-full min-w-0 items-center gap-[8] rounded-md border-2 bg-transparent px-[16] !text-b-lg shadow-xs outline-none transition-[color,box-shadow] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
							"focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
							"aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
							!value && "text-black/25 dark:text-white/25"
						)}
					>
						<MdCalendarToday className="size-[16] shrink-0 text-medium-grey" />
						<span className="truncate">{value ? formatDateLabel(value) : placeholder}</span>
						{value && (
							<span
								role="button"
								tabIndex={-1}
								aria-label="Clear date"
								onClick={handleClear}
								className="ml-auto shrink-0 text-medium-grey hover:text-destructive"
							>
								<MdClose className="size-[16]" />
							</span>
						)}
					</button>
				</PopoverTrigger>
				<PopoverContent className="bg-foreground border-2 border-lines z-[210] w-auto p-0" align="start">
					<Calendar mode="single" selected={selected_date} onSelect={handleSelect} defaultMonth={selected_date} captionLayout="dropdown" startMonth={start_month} endMonth={end_month} disabled={disable_past ? { before: today } : undefined} autoFocus />
				</PopoverContent>
			</Popover>
			{error && <p className="text-destructive !text-b-lg">{error}</p>}
		</div>
	);
}

export { DatePicker };
