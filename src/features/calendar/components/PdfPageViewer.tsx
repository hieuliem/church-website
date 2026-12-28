'use client'

import { ArrowUpRight, Loader2, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import type { PDFDocumentProxy } from 'pdfjs-dist/types/src/display/api'

type PdfPageViewerProps = {
  url: string
  title: string
}

type RenderedPdfPage = {
  pageNumber: number
  src: string
  width: number
  height: number
}

const MIN_ZOOM = 0.75
const MAX_ZOOM = 2
const ZOOM_STEP = 0.25
const MAX_DEVICE_PIXEL_RATIO = 2.5
const RESIZE_THRESHOLD_PX = 24

function canvasToObjectURL(canvas: HTMLCanvasElement): Promise<string> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Could not convert rendered PDF page to image.'))
          return
        }
        resolve(URL.createObjectURL(blob))
      },
      'image/png',
    )
  })
}

export function PdfPageViewer({ url, title }: PdfPageViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null)
  const [numPages, setNumPages] = useState(0)
  const [pages, setPages] = useState<RenderedPdfPage[]>([])
  const [isLoadingDoc, setIsLoadingDoc] = useState(true)
  const [isRendering, setIsRendering] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [containerWidth, setContainerWidth] = useState(0)
  const [zoom, setZoom] = useState(1)

  // Measure available width while ignoring tiny scrollbar-induced width shifts (~15px).
  useEffect(() => {
    const node = containerRef.current
    if (!node) return

    let timeoutId: number | null = null

    const applyWidth = () => {
      const nextWidth = Math.floor(node.clientWidth)
      if (nextWidth <= 0) return

      setContainerWidth((prev) => {
        if (prev === 0 || Math.abs(prev - nextWidth) >= RESIZE_THRESHOLD_PX) {
          return nextWidth
        }
        return prev
      })
    }

    applyWidth()

    const observer = new ResizeObserver(() => {
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId)
      }
      timeoutId = window.setTimeout(applyWidth, 150)
    })

    observer.observe(node)

    return () => {
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId)
      }
      observer.disconnect()
    }
  }, [])

  // Load the PDF document once per URL.
  useEffect(() => {
    let cancelled = false
    let loadingTask: { destroy: () => Promise<void> } | null = null

    async function loadPdf() {
      setIsLoadingDoc(true)
      setLoadError(null)
      setPdf(null)
      setNumPages(0)
      setPages([])

      try {
        const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
        if (cancelled) return

        pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'

        const task = pdfjs.getDocument({ url })
        loadingTask = task
        const doc = await task.promise

        if (cancelled) {
          await task.destroy()
          return
        }

        setPdf(doc)
        setNumPages(doc.numPages)
      } catch (error) {
        if (cancelled) return
        setLoadError(
          error instanceof Error ? error.message : 'Unable to display this PDF inline.',
        )
      } finally {
        if (!cancelled) {
          setIsLoadingDoc(false)
        }
      }
    }

    void loadPdf()

    return () => {
      cancelled = true
      if (loadingTask) {
        void loadingTask.destroy()
      }
    }
  }, [url])

  // Render every page sequentially to a fresh off-screen canvas -> PNG blob URL so
  // React Strict Mode, mobile Safari canvas eviction, and resize events can never drop a page.
  useEffect(() => {
    if (!pdf || containerWidth <= 0) return

    let cancelled = false
    const createdObjectURLs: string[] = []
    let activeRenderTask: { cancel: () => void } | null = null

    async function renderAllPages() {
      if (!pdf) return
      setIsRendering(true)
      setLoadError(null)

      const rendered: RenderedPdfPage[] = []

      try {
        const outputScale = Math.min(window.devicePixelRatio || 1, MAX_DEVICE_PIXEL_RATIO)

        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
          if (cancelled) return

          const page = await pdf.getPage(pageNumber)
          if (cancelled) return

          const unscaledViewport = page.getViewport({ scale: 1 })
          const fitScale = containerWidth / unscaledViewport.width
          const viewport = page.getViewport({ scale: fitScale * zoom })

          const canvas = document.createElement('canvas')
          canvas.width = Math.max(1, Math.floor(viewport.width * outputScale))
          canvas.height = Math.max(1, Math.floor(viewport.height * outputScale))

          const renderTask = page.render({
            canvas,
            transform: outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : undefined,
            viewport,
          })
          activeRenderTask = renderTask
          await renderTask.promise
          activeRenderTask = null

          if (cancelled) {
            canvas.width = 0
            canvas.height = 0
            return
          }

          const objectURL = await canvasToObjectURL(canvas)
          canvas.width = 0
          canvas.height = 0

          if (cancelled) {
            URL.revokeObjectURL(objectURL)
            return
          }

          createdObjectURLs.push(objectURL)
          rendered.push({
            pageNumber,
            src: objectURL,
            width: Math.floor(viewport.width),
            height: Math.floor(viewport.height),
          })

          // Show pages progressively as each page finishes rendering (Page 1, then Page 2, ...).
          setPages([...rendered])
        }
      } catch (error) {
        if (cancelled) return
        if (error instanceof Error && error.name === 'RenderingCancelledException') return
        setLoadError(
          error instanceof Error ? error.message : 'Unable to render all pages of this PDF.',
        )
      } finally {
        if (!cancelled) {
          setIsRendering(false)
        }
      }
    }

    void renderAllPages()

    return () => {
      cancelled = true
      activeRenderTask?.cancel()
      for (const objectURL of createdObjectURLs) {
        URL.revokeObjectURL(objectURL)
      }
    }
  }, [pdf, containerWidth, zoom])

  const showInitialSpinner = isLoadingDoc || (isRendering && pages.length === 0)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/80 bg-card px-4 py-2.5 shadow-xs">
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          {isLoadingDoc
            ? 'Loading score…'
            : numPages > 0
              ? isRendering && pages.length < numPages
                ? `Rendering page ${pages.length + 1} of ${numPages}…`
                : `${numPages} ${numPages === 1 ? 'page' : 'pages'}`
              : 'Sheet music'}
        </span>

        <div className="flex items-center gap-1.5">
          <button
            aria-label="Zoom out"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground transition hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
            disabled={zoom <= MIN_ZOOM || isLoadingDoc}
            onClick={() =>
              setZoom((value) => Math.max(MIN_ZOOM, Number((value - ZOOM_STEP).toFixed(2))))
            }
            type="button"
          >
            <ZoomOut aria-hidden="true" className="h-4 w-4" />
          </button>

          <button
            aria-label="Reset zoom to fit width"
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-border bg-background px-3 text-xs font-semibold tabular-nums text-foreground transition hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
            disabled={zoom === 1 || isLoadingDoc}
            onClick={() => setZoom(1)}
            type="button"
          >
            {zoom === 1 ? 'Fit' : `${Math.round(zoom * 100)}%`}
            {zoom !== 1 ? <RotateCcw aria-hidden="true" className="h-3 w-3" /> : null}
          </button>

          <button
            aria-label="Zoom in"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground transition hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
            disabled={zoom >= MAX_ZOOM || isLoadingDoc}
            onClick={() =>
              setZoom((value) => Math.min(MAX_ZOOM, Number((value + ZOOM_STEP).toFixed(2))))
            }
            type="button"
          >
            <ZoomIn aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="w-full space-y-4" ref={containerRef}>
        {showInitialSpinner ? (
          <div className="flex min-h-[360px] flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card p-8 text-muted-foreground">
            <Loader2 aria-hidden="true" className="h-6 w-6 animate-spin text-primary" />
            <p className="text-sm">Loading {title}…</p>
          </div>
        ) : loadError ? (
          <div className="rounded-2xl border border-border bg-card p-8 text-center">
            <p className="text-sm text-muted-foreground">{loadError}</p>
            <a
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              href={url}
              rel="noreferrer"
              target="_blank"
            >
              Open full PDF
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>
          </div>
        ) : (
          pages.map((page) => (
            <figure
              className="overflow-hidden rounded-xl border border-border/80 bg-white shadow-xs"
              key={`${page.pageNumber}-${page.width}`}
            >
              <div className={zoom > 1 ? 'overflow-x-auto' : 'overflow-hidden'}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt={`${title} — Page ${page.pageNumber} of ${numPages}`}
                  className="mx-auto block max-w-none"
                  height={page.height}
                  src={page.src}
                  style={{ width: zoom === 1 ? '100%' : `${page.width}px`, height: 'auto' }}
                  width={page.width}
                />
              </div>

              {numPages > 1 ? (
                <figcaption className="border-t border-border/60 bg-muted/20 px-4 py-2 text-right text-[11px] font-medium text-muted-foreground">
                  Page {page.pageNumber} of {numPages}
                </figcaption>
              ) : null}
            </figure>
          ))
        )}
      </div>
    </div>
  )
}
