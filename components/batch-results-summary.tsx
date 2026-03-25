"use client"

import { Download, CheckCircle2, XCircle, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { BatchFileResult } from "@/lib/types/ocr"

interface BatchResultsSummaryProps {
  results: BatchFileResult[]
  isProcessing: boolean
  onDownloadMd: () => void
  onDownloadJson: () => void
}

export function BatchResultsSummary({
  results,
  isProcessing,
  onDownloadMd,
  onDownloadJson,
}: BatchResultsSummaryProps) {
  const completedCount = results.filter((r) => r.status === "done").length
  const errorCount = results.filter((r) => r.status === "error").length
  const hasResults = completedCount > 0

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Results</h2>

      {/* Download buttons */}
      <div className="flex gap-2">
        <Button
          onClick={onDownloadMd}
          disabled={!hasResults || isProcessing}
          className="flex-1 bg-red-600 hover:bg-red-700 text-white"
        >
          <Download className="h-4 w-4 mr-2" />
          Descarga MD
        </Button>
        <Button
          onClick={onDownloadJson}
          disabled={!hasResults || isProcessing}
          variant="outline"
          className="flex-1"
        >
          <Download className="h-4 w-4 mr-2" />
          Descarga JSON
        </Button>
      </div>

      {/* Summary counts */}
      <div className="flex gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <CheckCircle2 className="h-3 w-3 text-green-500" /> {completedCount} done
        </span>
        {errorCount > 0 && (
          <span className="flex items-center gap-1">
            <XCircle className="h-3 w-3 text-red-500" /> {errorCount} errors
          </span>
        )}
      </div>

      {/* File list */}
      <div className="space-y-1 max-h-[60vh] overflow-y-auto">
        {results.map((result, idx) => (
          <div
            key={idx}
            className={`flex items-center gap-2 text-sm p-2 rounded ${
              result.status === "error"
                ? "bg-red-500/10 text-red-500"
                : result.status === "done"
                  ? "bg-muted/30"
                  : ""
            }`}
          >
            {result.status === "done" && <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />}
            {result.status === "error" && <XCircle className="h-4 w-4 text-red-500 shrink-0" />}
            {(result.status === "pending" || result.status === "processing") && (
              <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
            )}
            <span className="truncate flex-1" title={result.fileName}>
              {result.fileName}
            </span>
            {result.status === "done" && result.results?.usage && (
              <span className="text-xs text-muted-foreground shrink-0">
                {result.results.usage.pages_processed}p
              </span>
            )}
            {result.status === "error" && (
              <span className="text-xs truncate max-w-[150px]" title={result.error}>
                {result.error}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
