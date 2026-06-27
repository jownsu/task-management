import * as React from "react";

import { cn } from "@/lib/utils";
import { ClassValue } from "clsx";

interface Props {
	error?: string;
	floating_error?: boolean;
	containerClassName?: ClassValue;
}

function Input({ className, type, error, floating_error, containerClassName, ...props }: React.ComponentProps<"input"> & Props) {
	const show_counter = props.maxLength != null && !floating_error;
	const value_length = props.value != null ? String(props.value).length : 0;

	return (
		<div className={cn("flex flex-col w-full gap-[8] relative", containerClassName)}>
			<input
				type={type}
				data-slot="input"
				aria-invalid={!!error}
				className={cn(
					"file:text-foreground placeholder:text-black/25 dark:placeholder:text-white/25 selection:bg-primary selection:text-primary-foreground border-lines flex h-[40] w-full min-w-0 rounded-md border bg-transparent px-[16] !text-b-lg shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 tracking-normal font-medium",
					"focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
					"aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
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

export { Input };
