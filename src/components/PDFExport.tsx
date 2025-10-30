import { useState } from 'react'
import { Download, FileText, Settings, Loader2, Eye } from 'lucide-react'
import { usePDFExport } from '../hooks/usePDFExport'
import type { PDFExportOptions } from '../hooks/usePDFExport'

interface PDFExportProps {
  text: string
  elementId?: string
  className?: string
}

export function PDFExport({ text, elementId = 'tianzige-practice-container', className = '' }: PDFExportProps) {
  const [isExporting, setIsExporting] = useState(false)
  const [showOptions, setShowOptions] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [showPreview, setShowPreview] = useState(false)
  const [options, setOptions] = useState<PDFExportOptions>({
    format: 'A4',
    orientation: 'portrait',
    quality: 1.0,
    margin: 10
  })

  const { exportCurrentPractice, exportToPDF, previewPDF } = usePDFExport()

  const handleExport = async () => {
    if (!text.trim()) {
      alert('请先输入要练习的汉字')
      return
    }

    setIsExporting(true)
    try {
      await exportCurrentPractice(text, options)
    } catch (error) {
      console.error('PDF导出失败:', error)
    } finally {
      setIsExporting(false)
    }
  }

  const handleQuickExport = async () => {
    if (!text.trim()) {
      alert('请先输入要练习的汉字')
      return
    }

    setIsExporting(true)
    try {
      await exportToPDF(elementId, {
        filename: `田字格练习-${text.substring(0, 10)}.pdf`
      })
    } catch (error) {
      console.error('PDF导出失败:', error)
    } finally {
      setIsExporting(false)
    }
  }

  const handlePreview = async () => {
    if (!text.trim()) {
      alert('请先输入要练习的汉字')
      return
    }
    setIsExporting(true)
    try {
      const url = await previewPDF(elementId, {
        filename: `田字格练习-${text.substring(0, 10)}.pdf`
      })
      if (previewUrl) URL.revokeObjectURL(previewUrl)
      setPreviewUrl(url)
      setShowPreview(true)
    } catch (error) {
      console.error('PDF预览失败:', error)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className={`pdf-export-container ${className}`}>
      {/* 快速导出按钮 */}
      <div className="flex gap-2">
        <button
          onClick={handleQuickExport}
          disabled={isExporting || !text.trim()}
          className="btn btn-primary flex-1"
        >
          {isExporting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              导出中...
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              导出PDF
            </>
          )}
        </button>

        <button
          onClick={handlePreview}
          disabled={isExporting || !text.trim()}
          className="btn btn-secondary"
          title="预览PDF"
        >
          {isExporting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              生成中...
            </>
          ) : (
            <>
              <Eye className="w-4 h-4" />
              预览PDF
            </>
          )}
        </button>

        <button
          onClick={() => setShowOptions(!showOptions)}
          className="btn btn-secondary"
          title="导出设置"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>

      {/* 导出选项面板 */}
      {showOptions && (
        <div className="mt-4 p-4 bg-gray-50 rounded-lg border">
          <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
            <FileText className="w-4 h-4 mr-2" />
            导出设置
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 纸张格式 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                纸张格式
              </label>
              <select
                value={options.format}
                onChange={(e) => setOptions(prev => ({ ...prev, format: e.target.value as any }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="A4">A4</option>
                <option value="A3">A3</option>
                <option value="Letter">Letter</option>
              </select>
            </div>

            {/* 页面方向 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                页面方向
              </label>
              <select
                value={options.orientation}
                onChange={(e) => setOptions(prev => ({ ...prev, orientation: e.target.value as any }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="portrait">竖向</option>
                <option value="landscape">横向</option>
              </select>
            </div>

            {/* 图片质量 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                图片质量
              </label>
              <select
                value={options.quality}
                onChange={(e) => setOptions(prev => ({ ...prev, quality: parseFloat(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={0.8}>标准 (0.8x)</option>
                <option value={1.0}>高质量 (1.0x)</option>
                <option value={1.5}>超高质量 (1.5x)</option>
                <option value={2.0}>最高质量 (2.0x)</option>
              </select>
            </div>

            {/* 页边距 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                页边距 (mm)
              </label>
              <input
                type="number"
                min="0"
                max="50"
                value={options.margin}
                onChange={(e) => setOptions(prev => ({ ...prev, margin: parseInt(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* 高级导出按钮 */}
          <div className="mt-4 pt-3 border-t border-gray-200">
            <button
              onClick={handleExport}
              disabled={isExporting || !text.trim()}
              className="btn btn-orange w-full"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  正在生成PDF...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  使用自定义设置导出
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* 导出提示 */}
      {text.trim() && (
        <div className="mt-3 text-xs text-gray-500">
          将导出 "{text.substring(0, 20)}{text.length > 20 ? '...' : ''}" 的田字格练习
        </div>
      )}

      {/* PDF 预览面板 */}
      {showPreview && previewUrl && (
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm text-gray-700">PDF 预览</span>
            <button
              onClick={() => { setShowPreview(false); if (previewUrl) { URL.revokeObjectURL(previewUrl); setPreviewUrl(null) } }}
              className="btn btn-secondary"
            >
              关闭预览
            </button>
          </div>
          <div className="border rounded-lg overflow-hidden bg-white" style={{ height: 600 }}>
            <iframe title="PDF预览" src={previewUrl} style={{ width: '100%', height: '100%' }} />
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * 简化的PDF导出按钮组件
 */
export function SimplePDFExport({ text, className = '' }: { text: string; className?: string }) {
  const [isExporting, setIsExporting] = useState(false)
  const { exportCurrentPractice } = usePDFExport()

  const handleExport = async () => {
    if (!text.trim()) {
      alert('请先输入要练习的汉字')
      return
    }

    setIsExporting(true)
    try {
      await exportCurrentPractice(text)
    } catch (error) {
      console.error('PDF导出失败:', error)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <button
      onClick={handleExport}
      disabled={isExporting || !text.trim()}
      className={`btn btn-primary ${className}`}
    >
      {isExporting ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          导出中...
        </>
      ) : (
        <>
          <Download className="w-4 h-4" />
          导出PDF
        </>
      )}
    </button>
  )
}

/**
 * 批量导出组件
 */
export function BatchPDFExport({ 
  texts, 
  className = '' 
}: { 
  texts: string[]; 
  className?: string 
}) {
  const [isExporting, setIsExporting] = useState(false)
  const { exportBatch } = usePDFExport()

  const handleBatchExport = async () => {
    if (!texts.length) {
      alert('没有可导出的内容')
      return
    }

    setIsExporting(true)
    try {
      await exportBatch(texts)
    } catch (error) {
      console.error('批量导出失败:', error)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <button
      onClick={handleBatchExport}
      disabled={isExporting || !texts.length}
      className={`btn btn-orange ${className}`}
    >
      {isExporting ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          批量导出中...
        </>
      ) : (
        <>
          <FileText className="w-4 h-4" />
          批量导出 ({texts.length})
        </>
      )}
    </button>
  )
}