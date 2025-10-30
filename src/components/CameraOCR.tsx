import React, { useState, useRef, useCallback } from 'react'
import { Camera, Upload, RotateCcw, Loader2, CheckCircle, AlertCircle } from 'lucide-react'
import Tesseract from 'tesseract.js'

interface CameraOCRProps {
  onTextRecognized: (text: string) => void
  onError?: (error: string) => void
}

export const CameraOCR: React.FC<CameraOCRProps> = ({
  onTextRecognized,
  onError
}) => {
  const [isProcessing, setIsProcessing] = useState(false)
  const [recognizedText, setRecognizedText] = useState('')
  const [progress, setProgress] = useState(0)
  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  
  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [showCamera, setShowCamera] = useState(false)

  // 启动相机
  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'environment', // 后置摄像头
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      })
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
        setStream(mediaStream)
        setShowCamera(true)
      }
    } catch (error) {
      console.error('启动相机失败:', error)
      setErrorMessage('无法启动相机，请检查权限设置')
      setStatus('error')
      onError?.('无法启动相机，请检查权限设置')
    }
  }, [onError])

  // 停止相机
  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop())
      setStream(null)
      setShowCamera(false)
    }
  }, [stream])

  // 拍照
  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return

    const video = videoRef.current
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')

    if (!context) return

    // 设置画布尺寸
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    // 绘制视频帧到画布
    context.drawImage(video, 0, 0, canvas.width, canvas.height)

    // 获取图片数据
    const imageDataUrl = canvas.toDataURL('image/jpeg', 0.8)
    setPreviewImage(imageDataUrl)
    
    // 停止相机
    stopCamera()

    // 开始OCR识别
    processImage(imageDataUrl)
  }, [stopCamera])

  // 处理文件上传
  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // 检查文件类型
    if (!file.type.startsWith('image/')) {
      setErrorMessage('请选择图片文件')
      setStatus('error')
      return
    }

    // 检查文件大小 (限制为 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage('图片文件过大，请选择小于10MB的图片')
      setStatus('error')
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      const imageDataUrl = e.target?.result as string
      setPreviewImage(imageDataUrl)
      processImage(imageDataUrl)
    }
    reader.readAsDataURL(file)
  }, [])

  // OCR图片识别
  const processImage = useCallback(async (imageData: string) => {
    setIsProcessing(true)
    setStatus('processing')
    setProgress(0)
    setRecognizedText('')
    setErrorMessage('')

    try {
      const result = await Tesseract.recognize(
        imageData,
        'chi_sim+eng', // 简体中文 + 英文
        {
          logger: (m) => {
            if (m.status === 'recognizing text') {
              setProgress(Math.round(m.progress * 100))
            }
          }
        }
      )

      const text = result.data.text.trim()
      
      if (text) {
        // 过滤和清理识别结果
        const cleanedText = cleanRecognizedText(text)
        setRecognizedText(cleanedText)
        setStatus('success')
        onTextRecognized(cleanedText)
      } else {
        setErrorMessage('未识别到文字，请尝试更清晰的图片')
        setStatus('error')
        onError?.('未识别到文字')
      }
    } catch (error) {
      console.error('OCR识别失败:', error)
      setErrorMessage('文字识别失败，请重试')
      setStatus('error')
      onError?.('文字识别失败')
    } finally {
      setIsProcessing(false)
    }
  }, [onTextRecognized, onError])

  // 清理识别结果
  const cleanRecognizedText = (text: string): string => {
    return text
      .replace(/\s+/g, '') // 移除多余空格
      .replace(/[^\u4e00-\u9fa5a-zA-Z0-9，。！？；：""''（）【】]/g, '') // 只保留汉字、字母、数字和常用标点
      .trim()
  }

  // 重置状态
  const reset = useCallback(() => {
    setPreviewImage(null)
    setRecognizedText('')
    setStatus('idle')
    setProgress(0)
    setErrorMessage('')
    setIsProcessing(false)
    stopCamera()
    
    // 清空文件输入
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }, [stopCamera])

  // 使用识别结果
  const useRecognizedText = useCallback(() => {
    if (recognizedText) {
      onTextRecognized(recognizedText)
      reset()
    }
  }, [recognizedText, onTextRecognized, reset])

  return (
    <div className="camera-ocr space-y-6">
      {/* 操作按钮 */}
      {!showCamera && !previewImage && (
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={startCamera}
            className="btn btn-primary"
            disabled={isProcessing}
          >
            <Camera className="w-5 h-5" />
            拍摄照片
          </button>
          
          <button
            onClick={() => fileInputRef.current?.click()}
            className="btn btn-secondary"
            disabled={isProcessing}
          >
            <Upload className="w-5 h-5" />
            选择图片
          </button>
          
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>
      )}

      {/* 相机预览 */}
      {showCamera && (
        <div className="camera-preview">
          <div className="relative bg-black rounded-lg overflow-hidden">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full h-auto max-h-96 object-cover"
            />
            
            {/* 拍照按钮 */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-4">
              <button
                onClick={capturePhoto}
                className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg hover:bg-gray-100 transition-colors"
              >
                <Camera className="w-8 h-8 text-gray-700" />
              </button>
              
              <button
                onClick={stopCamera}
                className="w-12 h-12 bg-gray-600 rounded-full flex items-center justify-center shadow-lg hover:bg-gray-700 transition-colors"
              >
                <RotateCcw className="w-6 h-6 text-white" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 图片预览 */}
      {previewImage && (
        <div className="image-preview">
          <div className="bg-gray-50 rounded-lg p-4">
            <img
              src={previewImage}
              alt="预览图片"
              className="w-full h-auto max-h-96 object-contain rounded-lg shadow-md mx-auto"
            />
          </div>
        </div>
      )}

      {/* 处理状态 */}
      {isProcessing && (
        <div className="processing-status bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center gap-3 mb-3">
            <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
            <span className="text-blue-800 font-medium">正在识别文字...</span>
          </div>
          
          <div className="w-full bg-blue-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          
          <div className="text-sm text-blue-600 mt-2 text-center">
            {progress}%
          </div>
        </div>
      )}

      {/* 识别结果 */}
      {status === 'success' && recognizedText && (
        <div className="recognition-result bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <span className="text-green-800 font-medium">识别成功</span>
          </div>
          
          <div className="bg-white border border-green-200 rounded-lg p-3 mb-4">
            <div className="text-gray-700 font-mono text-lg leading-relaxed">
              {recognizedText}
            </div>
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={useRecognizedText}
              className="btn btn-primary flex-1"
            >
              使用此文字
            </button>
            
            <button
              onClick={reset}
              className="btn btn-secondary"
            >
              <RotateCcw className="w-4 h-4" />
              重新识别
            </button>
          </div>
        </div>
      )}

      {/* 错误状态 */}
      {status === 'error' && errorMessage && (
        <div className="error-status bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <span className="text-red-800 font-medium">识别失败</span>
          </div>
          
          <p className="text-red-700 mb-4">{errorMessage}</p>
          
          <button
            onClick={reset}
            className="btn btn-secondary"
          >
            <RotateCcw className="w-4 h-4" />
            重新尝试
          </button>
        </div>
      )}

      {/* 使用提示 */}
      {status === 'idle' && (
        <div className="usage-tips bg-gray-50 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-2">使用提示</h4>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>• 确保图片中的文字清晰可见</li>
            <li>• 避免模糊、倾斜或光线不足的图片</li>
            <li>• 支持识别简体中文和英文</li>
            <li>• 建议使用高分辨率图片以获得更好的识别效果</li>
          </ul>
        </div>
      )}

      {/* 隐藏的画布用于拍照 */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  )
}