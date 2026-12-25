"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

const Toaster = ({ ...props }: ToasterProps) => {
  const { resolvedTheme = "system" } = useTheme()

  return (
    <Sonner
      theme={resolvedTheme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: (
          <CircleCheckIcon className="size-4 text-md-success" />
        ),
        info: (
          <InfoIcon className="size-4 text-md-primary" />
        ),
        warning: (
          <TriangleAlertIcon className="size-4 text-md-warning" />
        ),
        error: (
          <OctagonXIcon className="size-4 text-md-error" />
        ),
        loading: (
          <Loader2Icon className="size-4 animate-spin text-md-primary" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--md-surface-container-high)",
          "--normal-text": "var(--md-on-surface)",
          "--normal-border": "var(--md-outline-variant)",
          "--border-radius": "1.25rem",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast shadow-lg",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
