"use client"

import React from "react"
import { motion, type HTMLMotionProps } from "framer-motion"
import { cn } from "@/lib/utils"

interface ShinyButtonProps extends HTMLMotionProps<"button"> {
  children: React.ReactNode
  className?: string
  variant?: "primary" | "outline" | "ghost"
  size?: "default" | "lg"
}

export function ShinyButton({
  children,
  className,
  variant = "primary",
  size = "default",
  ...props
}: ShinyButtonProps) {
  const baseStyles =
    "relative inline-flex items-center justify-center font-semibold rounded-xl overflow-hidden cursor-pointer select-none transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:ring-offset-2 focus:ring-offset-transparent disabled:pointer-events-none disabled:opacity-50"

  const variantStyles = {
    primary:
      "bg-gradient-to-r from-red-600 via-red-500 to-red-600 text-white border border-red-500/30 shadow-[0_0_20px_-6px_rgba(227,25,38,0.4)]",
    outline:
      "bg-transparent text-slate-200 border border-slate-600 hover:border-red-500/60 hover:text-white hover:bg-white/5",
    ghost:
      "bg-transparent text-slate-300 hover:text-white hover:bg-white/5 border border-transparent",
  }

  const sizeStyles = {
    default: "h-11 px-6 text-sm gap-2",
    lg: "h-14 px-8 text-base gap-3",
  }

  return (
    <motion.button
      className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
      whileHover={{
        scale: 1.03,
        boxShadow:
          variant === "primary"
            ? "0 0 35px -5px rgba(227, 25, 38, 0.5)"
            : "0 0 20px -5px rgba(148, 163, 184, 0.2)",
      }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
      {...props}
    >
      {/* Shiny sweep overlay — only on primary */}
      {variant === "primary" && (
        <motion.span
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.25) 45%, rgba(255,255,255,0.35) 50%, rgba(255,255,255,0.25) 55%, transparent 70%)",
            backgroundSize: "250% 100%",
          }}
          initial={{ backgroundPosition: "200% 0" }}
          whileHover={{ backgroundPosition: "-50% 0" }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
        />
      )}

      {/* Content */}
      <span className="relative z-10 flex items-center gap-2">{children}</span>
    </motion.button>
  )
}
