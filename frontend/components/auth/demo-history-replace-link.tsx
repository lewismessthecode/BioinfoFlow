"use client"

import Link from "next/link"
import type { ComponentProps, MouseEvent } from "react"

export function DemoHistoryReplaceLink({
  href,
  children,
  onClick,
  ...props
}: ComponentProps<typeof Link>) {
  return (
    <Link
      href={href}
      {...props}
      onClick={(event: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        event.preventDefault()
        window.location.replace(typeof href === "string" ? href : href.toString())
      }}
    >
      {children}
    </Link>
  )
}
