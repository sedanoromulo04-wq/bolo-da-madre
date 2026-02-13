import { useEffect, useRef, useState } from 'react'
import { Download, FileSpreadsheet, FileText } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ExportButtonProps {
  onExportPdf: () => void
  onExportExcel: () => void
  className?: string
}

export function ExportButton({
  onExportPdf,
  onExportExcel,
  className,
}: ExportButtonProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  return (
    <div ref={containerRef} className={cn('relative inline-block', className)}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 rounded-md border bg-background px-4 py-2 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <Download className="h-4 w-4" />
        Exportar
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-48 origin-top-right rounded-md border bg-card shadow-lg">
          <div className="py-1">
            <button
              type="button"
              onClick={() => {
                onExportPdf()
                setOpen(false)
              }}
              className="flex w-full items-center gap-2 px-4 py-2 text-sm text-card-foreground transition-colors hover:bg-muted"
            >
              <FileText className="h-4 w-4 text-red-500" />
              Exportar como PDF
            </button>
            <button
              type="button"
              onClick={() => {
                onExportExcel()
                setOpen(false)
              }}
              className="flex w-full items-center gap-2 px-4 py-2 text-sm text-card-foreground transition-colors hover:bg-muted"
            >
              <FileSpreadsheet className="h-4 w-4 text-green-600" />
              Exportar como Excel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
