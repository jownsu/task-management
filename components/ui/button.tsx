import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-header font-bold !text-b-lg disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:border-destructive cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground border-2 border-lines neo-btn-fx",
        destructive:
          "bg-destructive text-white border-2 border-lines neo-btn-fx focus-visible:ring-destructive/40",
        outline:
          "bg-card text-card-foreground border-2 border-lines neo-btn-fx",
        secondary:
          "bg-secondary text-secondary-foreground border-2 border-lines neo-btn-fx",
        ghost: "text-card-foreground rounded-md transition-colors hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-[40] px-[20] has-[>svg]:px-[16]",
        lg: "h-[48] px-[24] has-[>svg]:px-[20]",
        sm: "h-[32] px-[16] has-[>svg]:px-[12]",
        icon: "size-[40]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
