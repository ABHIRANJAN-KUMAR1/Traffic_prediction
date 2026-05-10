import * as React from "react"
import { cn } from "../../lib/utils"

function Badge({ className, variant = "default", ...props }) {
  const variants = {
    default: "bg-white/5 text-slate-400 border-white/10",
    primary: "bg-brand-primary/10 text-brand-primary border-brand-primary/20 shadow-[0_0_15px_rgba(0,242,255,0.1)]",
    success: "bg-brand-secondary/10 text-brand-secondary border-brand-secondary/20 shadow-[0_0_15px_rgba(0,255,136,0.1)]",
    warning: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    error: "bg-rose-500/10 text-rose-500 border-rose-500/20 shadow-[0_0_15px_rgba(244,63,94,0.1)]",
    outline: "text-white border-white/20 bg-transparent",
  }

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-lg border px-3 py-1 text-[9px] font-black uppercase tracking-[0.2em] transition-all",
        variants[variant],
        className
      )}
      {...props}
    />
  )
}

export { Badge }
