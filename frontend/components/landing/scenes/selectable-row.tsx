"use client"

import type { KeyboardEvent, ReactNode } from "react"
import { ChevronRight } from "@/lib/icons"
import { cn } from "@/lib/utils"

interface SelectableRowProps {
  isSelected: boolean
  onSelect: () => void
  children: ReactNode
  className?: string
}

export function SelectableRow({
  isSelected,
  onSelect,
  children,
  className,
}: SelectableRowProps) {
  const handleClick = () => {
    if (window.getSelection()?.toString().trim()) return
    onSelect()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Enter" && event.key !== " ") return
    event.preventDefault()
    onSelect()
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={cn(
        "group flex w-full cursor-pointer items-center gap-3 px-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--brand-accent)]",
        isSelected ? "bg-secondary" : "hover:bg-secondary/60",
        className
      )}
    >
      <div className="min-w-0 flex-1">{children}</div>
      <ChevronRight
        aria-hidden="true"
        className={cn(
          "size-3.5 shrink-0 transition-colors",
          isSelected
            ? "text-foreground"
            : "text-muted-foreground/60 group-hover:text-muted-foreground"
        )}
      />
    </div>
  )
}
