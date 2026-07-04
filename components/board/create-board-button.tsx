"use client";

/* STORE */
import { useBoardStore } from "@/store/board.store";

/* ICONS */
import IconBoardLink from "@/public/icon-board-link.svg";
import { FaPlus } from "react-icons/fa";

const CreateBoardButton = () => {
	const setModal = useBoardStore((state) => state.setModal);

	return (
		<button
			type="button"
			className="mt-[4] flex items-center gap-[12] h-[44] px-[12] rounded-lg text-primary text-h-md hover:bg-primary/10 cursor-pointer transition-colors"
			onClick={() => setModal("add_board", true)}
		>
			<IconBoardLink />{" "}
			<span className="flex items-center gap-[4]">
				<FaPlus className="size-[10]" /> Create New board
			</span>
		</button>
	);
};

export default CreateBoardButton;
