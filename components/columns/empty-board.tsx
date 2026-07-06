import CreateColumnButton from "@/components/columns/create-column-button";

/* ICONS */
import { MdViewColumn } from "react-icons/md";

const EmptyBoard = () => {
	return (
		<div className="w-full h-full flex items-center justify-center flex-col gap-[24] text-center">
			<div className="grid place-items-center size-[64] rounded-xl bg-primary text-primary-foreground border-2 border-lines shadow-[5px_5px_0_0_var(--shadow-solid)]">
				<MdViewColumn size={28} />
			</div>
			<div className="flex flex-col gap-[8] max-w-[380]">
				<h2 className="!text-h-xl text-card-foreground">This board is empty</h2>
				<p className="text-b-lg text-medium-grey">Create your first column to start organizing tasks.</p>
			</div>
			<CreateColumnButton />
		</div>
	);
};

export default EmptyBoard;
