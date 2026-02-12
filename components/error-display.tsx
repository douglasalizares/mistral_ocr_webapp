"use client"

import { AlertCircle } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

interface ErrorDisplayProps {
  message: string
  details?: string
  onRetry?: () => void
}

export function ErrorDisplay({ message, details, onRetry }: ErrorDisplayProps) {
  return (
    <Alert variant="destructive">
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>Error</AlertTitle>
      <AlertDescription>
        <p>{message}</p>
        {details && process.env.NODE_ENV === "development" && (
          <details className="mt-2 text-xs">
            <summary>Technical details</summary>
            <pre className="mt-1 whitespace-pre-wrap overflow-auto max-h-40 p-2 bg-background/50 rounded">
              {details}
            </pre>
          </details>
        )}
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry} className="mt-4">
            Try Again
          </Button>
        )}
      </AlertDescription>
    </Alert>
  )
}

