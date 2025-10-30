import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

export interface PDFExportOptions {
  filename?: string
  format?: 'A4' | 'A3' | 'Letter'
  orientation?: 'portrait' | 'landscape'
  quality?: number
  margin?: number
}

export class PDFExporter {
  private static defaultOptions: PDFExportOptions = {
    filename: '田字格练习.pdf',
    format: 'A4',
    orientation: 'portrait',
    quality: 1.0,
    margin: 10
  }

  /**
   * 导出田字格为PDF
   * @param elementId 要导出的元素ID
   * @param options 导出选项
   */
  static async exportToPDF(elementId: string, options: PDFExportOptions = {}): Promise<void> {
    const opts = { ...this.defaultOptions, ...options }
    
    try {
      // 获取要导出的元素
      const element = document.getElementById(elementId)
      if (!element) {
        throw new Error(`找不到ID为 "${elementId}" 的元素`)
      }

      // 显示加载状态
      this.showLoadingState(true)

      // 使用html2canvas将元素转换为canvas
      const canvas = await html2canvas(element, {
        scale: opts.quality,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false
      })

      // 创建PDF文档
      const pdf = new jsPDF({
        orientation: opts.orientation,
        unit: 'mm',
        format: opts.format
      })

      // 获取PDF页面尺寸
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = pdf.internal.pageSize.getHeight()
      
      // 计算图片尺寸（考虑边距）
      const imgWidth = pdfWidth - (opts.margin! * 2)
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      
      // 如果图片高度超过页面，需要分页
      if (imgHeight > pdfHeight - (opts.margin! * 2)) {
        await this.addMultiplePages(pdf, canvas, opts)
      } else {
        // 单页处理
        const imgData = canvas.toDataURL('image/png')
        pdf.addImage(imgData, 'PNG', opts.margin!, opts.margin!, imgWidth, imgHeight)
      }

      // 保存PDF
      pdf.save(opts.filename!)
      
      // 隐藏加载状态
      this.showLoadingState(false)
      
      // 显示成功提示
      this.showSuccessMessage('PDF导出成功！')
      
    } catch (error) {
      this.showLoadingState(false)
      this.showErrorMessage('PDF导出失败：' + (error as Error).message)
      throw error
    }
  }

  /**
   * 生成 PDF 预览链接（Blob URL），用于在页面中预览而不是直接下载
   * @param elementId 要预览的元素ID
   * @param options 导出选项
   * @returns 可用于 iframe/object 的 Blob URL
   */
  static async generatePreviewURL(elementId: string, options: PDFExportOptions = {}): Promise<string> {
    const opts = { ...this.defaultOptions, ...options }
    try {
      const element = document.getElementById(elementId)
      if (!element) {
        throw new Error(`找不到ID为 "${elementId}" 的元素`)
      }

      this.showLoadingState(true)

      const canvas = await html2canvas(element, {
        scale: opts.quality,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false
      })

      const pdf = new jsPDF({
        orientation: opts.orientation,
        unit: 'mm',
        format: opts.format
      })

      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = pdf.internal.pageSize.getHeight()
      const imgWidth = pdfWidth - (opts.margin! * 2)
      const imgHeight = (canvas.height * imgWidth) / canvas.width

      if (imgHeight > pdfHeight - (opts.margin! * 2)) {
        await this.addMultiplePages(pdf, canvas, opts)
      } else {
        const imgData = canvas.toDataURL('image/png')
        pdf.addImage(imgData, 'PNG', opts.margin!, opts.margin!, imgWidth, imgHeight)
      }

      const blob = pdf.output('blob') as Blob
      const blobUrl = URL.createObjectURL(blob)
      this.showLoadingState(false)
      return blobUrl
    } catch (error) {
      this.showLoadingState(false)
      this.showErrorMessage('PDF预览失败：' + (error as Error).message)
      throw error
    }
  }

  /**
   * 处理多页PDF
   */
  private static async addMultiplePages(
    pdf: jsPDF, 
    canvas: HTMLCanvasElement, 
    options: PDFExportOptions
  ): Promise<void> {
    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = pdf.internal.pageSize.getHeight()
    const imgWidth = pdfWidth - (options.margin! * 2)
    const maxImgHeight = pdfHeight - (options.margin! * 2)
    
    const totalHeight = (canvas.height * imgWidth) / canvas.width
    const pages = Math.ceil(totalHeight / maxImgHeight)
    
    for (let i = 0; i < pages; i++) {
      if (i > 0) {
        pdf.addPage()
      }
      
      // 计算当前页的裁剪区域
      const sourceY = (canvas.height / pages) * i
      const sourceHeight = Math.min(canvas.height / pages, canvas.height - sourceY)
      
      // 创建临时canvas用于裁剪
      const tempCanvas = document.createElement('canvas')
      const tempCtx = tempCanvas.getContext('2d')!
      
      tempCanvas.width = canvas.width
      tempCanvas.height = sourceHeight
      
      // 绘制裁剪后的图片
      tempCtx.drawImage(
        canvas,
        0, sourceY, canvas.width, sourceHeight,
        0, 0, canvas.width, sourceHeight
      )
      
      const imgData = tempCanvas.toDataURL('image/png')
      const imgHeight = (sourceHeight * imgWidth) / canvas.width
      
      pdf.addImage(imgData, 'PNG', options.margin!, options.margin!, imgWidth, imgHeight)
    }
  }

  /**
   * 导出当前练习内容
   */
  static async exportCurrentPractice(text: string, options: PDFExportOptions = {}): Promise<void> {
    const elementId = 'tianzige-practice-container'
    const filename = `田字格练习-${text.substring(0, 10)}-${new Date().toLocaleDateString()}.pdf`
    
    return this.exportToPDF(elementId, {
      ...options,
      filename
    })
  }

  /**
   * 批量导出多个练习
   */
  static async exportBatch(texts: string[], options: PDFExportOptions = {}): Promise<void> {
    const filename = `田字格练习合集-${new Date().toLocaleDateString()}.pdf`
    
    try {
      this.showLoadingState(true)
      
      const pdf = new jsPDF({
        orientation: options.orientation || 'portrait',
        unit: 'mm',
        format: options.format || 'A4'
      })

      for (let i = 0; i < texts.length; i++) {
        if (i > 0) {
          pdf.addPage()
        }
        
        // 为每个文本创建临时的田字格元素
        const tempElement = await this.createTempTianZiGe(texts[i])
        document.body.appendChild(tempElement)
        
        try {
          const canvas = await html2canvas(tempElement, {
            scale: options.quality || 1.0,
            useCORS: true,
            allowTaint: true,
            backgroundColor: '#ffffff'
          })
          
          const pdfWidth = pdf.internal.pageSize.getWidth()
          const imgWidth = pdfWidth - ((options.margin || 10) * 2)
          const imgHeight = (canvas.height * imgWidth) / canvas.width
          
          const imgData = canvas.toDataURL('image/png')
          pdf.addImage(imgData, 'PNG', options.margin || 10, options.margin || 10, imgWidth, imgHeight)
          
        } finally {
          document.body.removeChild(tempElement)
        }
      }
      
      pdf.save(filename)
      this.showLoadingState(false)
      this.showSuccessMessage(`批量导出完成！共 ${texts.length} 页`)
      
    } catch (error) {
      this.showLoadingState(false)
      this.showErrorMessage('批量导出失败：' + (error as Error).message)
      throw error
    }
  }

  /**
   * 创建临时田字格元素
   */
  private static async createTempTianZiGe(text: string): Promise<HTMLElement> {
    const container = document.createElement('div')
    container.style.position = 'absolute'
    container.style.left = '-9999px'
    container.style.top = '-9999px'
    container.style.width = '800px'
    container.style.backgroundColor = '#ffffff'
    container.style.padding = '20px'
    
    // 这里需要动态创建田字格内容
    // 由于我们不能直接使用React组件，需要创建纯HTML结构
    container.innerHTML = this.generateTianZiGeHTML(text)
    
    return container
  }

  /**
   * 生成田字格HTML结构
   */
  private static generateTianZiGeHTML(text: string): string {
    const characters = Array.from(text).filter(char => /[\u4e00-\u9fff]/.test(char))
    
    let html = '<div class="tianzige-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(80px, 1fr)); gap: 10px; max-width: 100%;">'
    
    characters.forEach(char => {
      html += `
        <div class="tianzige-cell" style="
          width: 80px;
          height: 80px;
          border: 2px solid #333;
          position: relative;
          background: white;
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <!-- 田字格线条 -->
          <div style="
            position: absolute;
            top: 50%;
            left: 0;
            right: 0;
            height: 1px;
            background: #ccc;
            transform: translateY(-50%);
          "></div>
          <div style="
            position: absolute;
            left: 50%;
            top: 0;
            bottom: 0;
            width: 1px;
            background: #ccc;
            transform: translateX(-50%);
          "></div>
          <div style="
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: linear-gradient(45deg, transparent 49%, #eee 49%, #eee 51%, transparent 51%);
          "></div>
          <div style="
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: linear-gradient(-45deg, transparent 49%, #eee 49%, #eee 51%, transparent 51%);
          "></div>
          <!-- 汉字 -->
          <span style="
            font-size: 32px;
            font-weight: bold;
            color: #333;
            z-index: 10;
            position: relative;
          ">${char}</span>
        </div>
      `
    })
    
    html += '</div>'
    return html
  }

  /**
   * 显示加载状态
   */
  private static showLoadingState(show: boolean): void {
    const existingLoader = document.getElementById('pdf-export-loader')
    
    if (show && !existingLoader) {
      const loader = document.createElement('div')
      loader.id = 'pdf-export-loader'
      loader.innerHTML = `
        <div style="
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
        ">
          <div style="
            background: white;
            padding: 20px;
            border-radius: 8px;
            text-align: center;
          ">
            <div style="
              width: 40px;
              height: 40px;
              border: 4px solid #f3f3f3;
              border-top: 4px solid #3498db;
              border-radius: 50%;
              animation: spin 1s linear infinite;
              margin: 0 auto 10px;
            "></div>
            <p>正在生成PDF...</p>
          </div>
        </div>
        <style>
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        </style>
      `
      document.body.appendChild(loader)
    } else if (!show && existingLoader) {
      document.body.removeChild(existingLoader)
    }
  }

  /**
   * 显示成功消息
   */
  private static showSuccessMessage(message: string): void {
    this.showToast(message, 'success')
  }

  /**
   * 显示错误消息
   */
  private static showErrorMessage(message: string): void {
    this.showToast(message, 'error')
  }

  /**
   * 显示提示消息
   */
  private static showToast(message: string, type: 'success' | 'error'): void {
    const toast = document.createElement('div')
    toast.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 12px 20px;
      border-radius: 6px;
      color: white;
      font-weight: 500;
      z-index: 10000;
      animation: slideIn 0.3s ease-out;
      background: ${type === 'success' ? '#10b981' : '#ef4444'};
    `
    toast.textContent = message
    
    // 添加动画样式
    const style = document.createElement('style')
    style.textContent = `
      @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
    `
    document.head.appendChild(style)
    
    document.body.appendChild(toast)
    
    // 3秒后自动移除
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast)
      }
      if (style.parentNode) {
        style.parentNode.removeChild(style)
      }
    }, 3000)
  }
}