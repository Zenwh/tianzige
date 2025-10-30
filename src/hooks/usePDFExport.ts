import { useState } from 'react'
import { PDFExporter } from '../utils/pdfExport'
import type { PDFExportOptions } from '../utils/pdfExport'

/**
 * React Hook for PDF export functionality
 */
export function usePDFExport() {
  const [isExporting, setIsExporting] = useState(false)

  const exportToPDF = async (elementId: string, options?: PDFExportOptions) => {
    setIsExporting(true)
    try {
      await PDFExporter.exportToPDF(elementId, options)
    } finally {
      setIsExporting(false)
    }
  }

  const exportCurrentPractice = async (text: string, options?: PDFExportOptions) => {
    setIsExporting(true)
    try {
      await PDFExporter.exportCurrentPractice(text, options)
    } finally {
      setIsExporting(false)
    }
  }

  const exportBatch = async (texts: string[], options?: PDFExportOptions) => {
    setIsExporting(true)
    try {
      await PDFExporter.exportBatch(texts, options)
    } finally {
      setIsExporting(false)
    }
  }

  const previewPDF = async (elementId: string, options?: PDFExportOptions) => {
    setIsExporting(true)
    try {
      return await PDFExporter.generatePreviewURL(elementId, options)
    } finally {
      setIsExporting(false)
    }
  }

  return {
    exportToPDF,
    exportCurrentPractice,
    exportBatch,
    previewPDF,
    isExporting
  }
}

// Re-export types for convenience
export type { PDFExportOptions } from '../utils/pdfExport'