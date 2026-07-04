"use client";

/* STORE */
import { useColumnStore } from "@/store/column.store";

/* ICONS */
import { FaPlus } from "react-icons/fa";

const CreateColumnItem = () => {
	const setModal = useColumnStore((state) => state.setModal);

	return (
		<button
			className="flex items-center w-[280] justify-center rounded-xl cursor-pointer text-h-lg text-medium-grey border-2 border-dashed border-lines bg-transparent gap-[8] hover:text-primary hover:border-primary/40 hover:bg-accent/40 transition-colors shrink-0 mt-[39]"
			type="button"
			onClick={() => setModal("add_column", true)}
		>
			<FaPlus className="size-[16]" /> New Column
		</button>
	);
};

export default CreateColumnItem;
