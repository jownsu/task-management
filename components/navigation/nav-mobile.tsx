"use client";

/* NEXT */
import dynamic from "next/dynamic";

/* COMPONENTS */
const BoardsDropdown = dynamic(() => import("@/components/navigation/boards-dropdown"), {
	ssr: false
});

/* ICONS */
import FlowBoardSVG from "@/public/icon-kanban.svg";

const NavMobile = () => {
	return (
		<div className="flex items-center gap-[16] md:hidden">
			<FlowBoardSVG className="text-primary" />
			<BoardsDropdown />
		</div>
	);
};

export default NavMobile;
