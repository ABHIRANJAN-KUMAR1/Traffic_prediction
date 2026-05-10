import * as React from "react"
import { cn } from "../../lib/utils"

const Button = React.forwardRef(({ className, variant = "primary", ...props }, ref) => {
  const variants = {
    primary: "bg-brand-primary/10 border-brand-primary text-brand-primary hover:bg-brand-primary hover:text-bg-dark shadow-[0_0_20px_rgba(0,242,255,0.2)]",
    secondary: "bg-brand-secondary/10 border-brand-secondary text-brand-secondary hover:bg-brand-secondary hover:text-bg-dark",
    outline: "border-slate-800 bg-transparent hover:bg-white/5 text-slate-400",
    danger: "bg-rose-500/10 border-rose-500 text-rose-500 hover:bg-rose-500 hover:text-white",
    ghost: "border-transparent hover:bg-white/5 text-slate-400",
  }

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all border px-6 py-4 disabled:opacity-50",
        variants[variant],
        className
      )}
      ref={ref}
      {...props}
    />
  )
})
Button.displayName = "Button"

export { Button }
