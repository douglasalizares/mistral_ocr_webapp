"use client"

import { useRef, useState } from "react"
import { FolderOpen } from "lucide-react"
import { cn } from "@/lib/utils"

interface FolderSelectorProps {
  onFolderSelected: (files: File[]) => void
}

export function FolderSelector({ onFolderSelected }: FolderSelectorProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files
    if (!fileList) return

    const pdfFiles = Array.from(fileList).filter((f) =>
      f.name.toLowerCase().endsWith(".pdf")
    )
    if (pdfFiles.length > 0) {
      onFolderSelected(pdfFiles)
    }
  }

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragEnter={() => setIsDragging(true)}
      onDragLeave={() => setIsDragging(false)}
      className={cn(
        "border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors",
        isDragging
          ? "border-primary bg-primary/5"
          : "border-muted-foreground/20 hover:border-primary/50 hover:bg-muted/50"
      )}
    >
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={handleChange}
        {...({ webkitdirectory: "", directory: "" } as React.InputHTMLAttributes<HTMLInputElement>)}
      />
      <div className="flex flex-col items-center justify-center gap-2">
        <FolderOpen className="h-10 w-10 text-muted-foreground" />
        <p className="text-sm font-medium">Click to select a folder with PDFs</p>
        <p className="text-xs text-muted-foreground">
          All PDF files in the folder will be processed
        </p>
      </div>
    </div>
  )
}
