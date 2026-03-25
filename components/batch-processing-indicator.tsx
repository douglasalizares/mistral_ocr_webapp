"use client"

import { Loader2 } from "lucide-react"
import { Progress } from "@/components/ui/progress"

interface BatchProcessingIndicatorProps {
  currentIndex: number
  totalFiles: number
  currentFileName: string
  completedCount: number
  errorCount: number
}

export function BatchProcessingIndicator({
  currentIndex,
  totalFiles,
  currentFileName,
  completedCount,
  errorCount,
}: BatchProcessingIndicatorProps) {
  const progressValue = totalFiles > 0 ? (completedCount / totalFiles) * 100 : 0

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-center gap-2">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <p className="text-sm font-medium">
          Processing {currentIndex + 1}/{totalFiles}
        </p>
      </div>

      <Progress value={progressValue} className="h-2" />

      <div className="text-xs text-muted-foreground text-center space-y-1">
        <p className="truncate" title={currentFileName}>
          {currentFileName}
        </p>
        <p>
          Completed: {completedCount} | Errors: {errorCount} | Remaining:{" "}
          {totalFiles - completedCount - errorCount}
        </p>
      </div>
    </div>
  )
}
