"use client";

/* REACT */
import { useState } from "react";

/* UTILITIES */
import { cn } from "@/lib/utils";

/* ICONS */
import { MdFlag, MdExpandMore } from "react-icons/md";

interface Props {
	count: number;
	children: React.ReactNode;
}

/**
 * DOCU: Collapsible "N ended" disclosure for habits whose deadline has passed. Collapsed by default; the ended habit cards are passed in as children and only rendered while expanded. <br>
 * Triggered: Below the active habit grid when at least one habit has an elapsed deadline. <br>
 * Last Updated: June 27, 2026
 * @author Jhones
 */
const EndedHabitsSection = ({ count, children }: Props) => {
	const [is_expanded, setIsExpanded] = useState(false);

	if (count === 0) return null;

	return (
		<div className="mt-[24] flex flex-col gap-[16]">
			<button
				type="button"
				onClick={() => setIsExpanded((prev) => !prev)}
				className="flex items-center gap-[8] text-h-sm text-medium-grey uppercase cursor-pointer transition-colors hover:text-primary"
				aria-expanded={is_expanded}
			>
				<MdFlag className="size-[16] text-primary" />
				<span>{count} ended</span>
				<MdExpandMore className={cn("size-[18] transition-transform", is_expanded && "rotate-180")} />
			</button>

			{is_expanded && <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-[16]">{children}</div>}
		</div>
	);
};

export default EndedHabitsSection;
