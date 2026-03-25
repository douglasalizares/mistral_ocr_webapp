export interface ImageData {
  id: string
  url: string
  coordinates: { x: number; y: number; width: number; height: number }
  originalCoordinates: {
    top_left_x: number
    top_left_y: number
    bottom_right_x: number
    bottom_right_y: number
  }
}

export interface PageData {
  index: number
  markdown: string
  rawMarkdown: string
  images: ImageData[]
  dimensions: {
    dpi: number
    height: number
    width: number
  }
}

export interface ResultsData {
  text: string
  rawText: string
  pages: PageData[]
  images: ImageData[]
  usage?: {
    pages_processed: number
    doc_size_bytes: number
  }
  model?: string
}

export interface BatchFileResult {
  fileName: string
  baseName: string
  status: "pending" | "processing" | "done" | "error"
  results: ResultsData | null
  error?: string
}
