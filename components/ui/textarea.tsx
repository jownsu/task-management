import * as React from "react";

import { cn } from "@/lib/utils";

interface Props {
	error?: string;
	floating_error?: boolean;
}

function Textarea({ className, error, floating_error, ...props }: React.ComponentProps<"textarea"> & Props) {
	const show_counter = props.maxLength != null && !floating_error;
	const value_length = props.value != null ? String(props.value).length : 0;

	return (
		<div className="flex flex-col w-full min-w-0 gap-[8] relative">
			<textarea
				data-slot="textarea"
				aria-invalid={!!error}
				className={cn(
					"border-lines !text-b-lg placeholder:text-black/40 focus-visible:shadow-[3px_3px_0_0_var(--shadow-solid)] focus-visible:-translate-x-[1px] focus-visible:-translate-y-[1px] dark:placeholder:text-white/30 aria-invalid:border-destructive flex field-sizing-content min-h-16 w-full min-w-0 rounded-md border-2 bg-card px-[16] py-[12] text-base transition-[color,box-shadow,transform] outline-none [overflow-wrap:anywhere] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
					className
				)}
				{...props}
			/>
			{
				error && (
					<p 
						className={cn("text-destructive !text-b-lg", {
							["absolute top-[10] right-[16]"]: floating_error
						})}
					>
						{error}
					</p>
				)
			}
			{show_counter && <p className="text-medium-grey !text-b-lg absolute right-0 bottom-full mb-[8]">{value_length}/{props.maxLength}</p>}
		</div>
	);
}

export { Textarea };
