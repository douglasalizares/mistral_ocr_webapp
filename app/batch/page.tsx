"use client"

import { useState, useCallback } from "react"
import Link from "next/link"
import JSZip from "jszip"
import { ArrowLeft, FolderOpen, Play } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { FolderSelector } from "@/components/folder-selector"
import { BatchProcessingIndicator } from "@/components/batch-processing-indicator"
import { BatchResultsSummary } from "@/components/batch-results-summary"
import type { BatchFileResult } from "@/lib/types/ocr"

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function getUniqueFileName(baseName: string, ext: string, usedNames: Set<string>): string {
  let name = `${baseName}.${ext}`
  let counter = 1
  while (usedNames.has(name)) {
    name = `${baseName}_${counter}.${ext}`
    counter++
  }
  usedNames.add(name)
  return name
}

export default function BatchPage() {
  const [files, setFiles] = useState<File[]>([])
  const [batchResults, setBatchResults] = useState<BatchFileResult[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)

  const handleFolderSelected = (pdfFiles: File[]) => {
    setFiles(pdfFiles)
    setBatchResults(
      pdfFiles.map((f) => ({
        fileName: f.name,
        baseName: f.name.replace(/\.pdf$/i, ""),
        status: "pending",
        results: null,
      }))
    )
  }

  const handleProcessBatch = useCallback(async () => {
    if (files.length === 0) return

    setIsProcessing(true)

    // Reset all to pending
    setBatchResults((prev) => prev.map((r) => ({ ...r, status: "pending", results: null, error: undefined })))

    for (let i = 0; i < files.length; i++) {
      setCurrentIndex(i)

      // Mark current as processing
      setBatchResults((prev) =>
        prev.map((r, idx) => (idx === i ? { ...r, status: "processing" } : r))
      )

      const formData = new FormData()
      formData.append("pdf", files[i])
      formData.append("isSample", "false")

      try {
        const response = await fetch("/api/parse-pdf", {
          method: "POST",
          body: formData,
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || data.error || "Failed to process PDF")
        }

        setBatchResults((prev) =>
          prev.map((r, idx) => (idx === i ? { ...r, status: "done", results: data } : r))
        )
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error"
        setBatchResults((prev) =>
          prev.map((r, idx) => (idx === i ? { ...r, status: "error", error: message } : r))
        )
      }
    }

    setIsProcessing(false)
  }, [files])

  const handleDownloadMd = useCallback(async () => {
    const zip = new JSZip()
    const usedNames = new Set<string>()

    batchResults
      .filter((r) => r.status === "done" && r.results)
      .forEach((r) => {
        const fileName = getUniqueFileName(r.baseName, "md", usedNames)
        zip.file(fileName, r.results!.text)
      })

    const blob = await zip.generateAsync({ type: "blob" })
    triggerDownload(blob, "ocr-results-md.zip")
  }, [batchResults])

  const handleDownloadJson = useCallback(async () => {
    const zip = new JSZip()
    const usedNames = new Set<string>()

    batchResults
      .filter((r) => r.status === "done" && r.results)
      .forEach((r) => {
        const fileName = getUniqueFileName(r.baseName, "json", usedNames)
        zip.file(fileName, JSON.stringify(r.results, null, 2))
      })

    const blob = await zip.generateAsync({ type: "blob" })
    triggerDownload(blob, "ocr-results-json.zip")
  }, [batchResults])

  const completedCount = batchResults.filter((r) => r.status === "done").length
  const errorCount = batchResults.filter((r) => r.status === "error").length
  const hasStarted = batchResults.some((r) => r.status !== "pending")

  return (
    <main className="min-h-screen p-4 md:p-8 bg-background">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="icon" aria-label="Back to home">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <h1 className="text-3xl font-bold">Batch PDF Processing</h1>
          </div>
          <ThemeToggle />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left panel - Controls */}
          <div className="space-y-6">
            <div className="bg-card rounded-lg p-6 shadow-sm">
              <h2 className="text-xl font-semibold mb-4">Select Folder</h2>
              <FolderSelector onFolderSelected={handleFolderSelected} />

              {files.length > 0 && (
                <div className="mt-4 space-y-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <FolderOpen className="h-4 w-4" />
                    <span>{files.length} PDF files found</span>
                  </div>

                  {!isProcessing && (
                    <Button
                      onClick={handleProcessBatch}
                      className="w-full bg-red-600 hover:bg-red-700 text-white"
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Process All PDFs
                    </Button>
                  )}
                </div>
              )}
            </div>

            {isProcessing && (
              <div className="bg-card rounded-lg p-6 shadow-sm">
                <BatchProcessingIndicator
                  currentIndex={currentIndex}
                  totalFiles={files.length}
                  currentFileName={files[currentIndex]?.name || ""}
                  completedCount={completedCount}
                  errorCount={errorCount}
                />
              </div>
            )}
          </div>

          {/* Right panel - Results */}
          <div className="bg-card rounded-lg p-6 shadow-sm lg:col-span-2">
            {hasStarted ? (
              <BatchResultsSummary
                results={batchResults}
                isProcessing={isProcessing}
                onDownloadMd={handleDownloadMd}
                onDownloadJson={handleDownloadJson}
              />
            ) : (
              <div>
                <h2 className="text-xl font-semibold mb-4">Results</h2>
                <div className="flex flex-col items-center justify-center h-64 text-center">
                  <FolderOpen className="h-12 w-12 text-muted-foreground/50 mb-4" />
                  <p className="text-muted-foreground">
                    Select a folder with PDFs and click &quot;Process All PDFs&quot; to start
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
