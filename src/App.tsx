import { useState } from 'react'
import { Camera, Type, Download, FileText } from 'lucide-react'
import { CharacterInput } from './components/CharacterInput'
import { TianZiGeSequentialPractice } from './components/TianZiGe'
import { CameraOCR } from './components/CameraOCR'
import { PDFExport } from './components/PDFExport'
import './App.css'

function App() {
  const [inputText, setInputText] = useState('')
  const [currentView, setCurrentView] = useState<'input' | 'practice' | 'camera'>('input')

  return (
    <div className="app">
      {/* 应用头部 */}
      <header className="app-header">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                <Type className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">田字格汉字练习</h1>
                <p className="text-sm text-gray-600">让汉字练习更简单</p>
              </div>
            </div>
            
            {/* PWA 安装提示 */}
            <div id="pwa-install-prompt" className="pwa-install-prompt hidden">
              <button className="btn btn-primary text-sm">
                添加到主屏幕
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 主要内容区域 */}
      <main className="max-w-6xl mx-auto px-4">
        {/* 功能导航（移除拍照识别与练习模式入口，仅保留文字输入） */}
        <div className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
            <button
              onClick={() => setCurrentView('input')}
              className={`bg-white p-4 rounded-lg shadow-sm border-2 transition-all hover:shadow-md ${currentView === 'input' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}
            >
              <Type className="w-8 h-8 text-blue-500 mx-auto mb-2" />
              <div className="text-lg font-semibold text-gray-900 mb-1">文字输入</div>
              <div className="text-sm text-gray-600">输入汉字并查看拼音</div>
            </button>
          </div>
        </div>

        {/* 内容区域 */}
        <div className="grid gap-6">
          {currentView === 'input' && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-gray-900">输入汉字</h2>
                <p className="text-sm text-gray-600 mt-1">请输入您想要练习的汉字</p>
              </div>
              <div>
                <CharacterInput
                  value={inputText}
                  onChange={setInputText}
                  onGenerate={() => setCurrentView('practice')}
                />
                
                {inputText.trim() && (
                  <div className="flex gap-3 mt-4 pt-4 border-t border-gray-200">
                    <button className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors">
                      <Download className="w-4 h-4" />
                      导出PDF
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {currentView === 'camera' && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-gray-900">拍照识别</h2>
                <p className="text-sm text-gray-600 mt-1">拍摄包含汉字的图片进行识别</p>
              </div>
              <div>
                <CameraOCR
                  onTextRecognized={(text) => {
                    setInputText(text)
                    setCurrentView('input')
                  }}
                  onError={(error) => {
                    console.error('OCR错误:', error)
                  }}
                />
              </div>
            </div>
          )}

          {currentView === 'practice' && inputText && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-gray-900">田字格练习</h2>
                <p className="text-sm text-gray-600 mt-1">练习书写汉字，掌握正确笔画</p>
              </div>
              <div>
                <div id="tianzige-practice-container">
                  <TianZiGeSequentialPractice
                    text={inputText}
                    showGuide={true}
                    cellSize={100}
                    maxPerRow={10}
                  />
                </div>
                <div className="mt-6 flex justify-center">
                  <PDFExport 
                    text={inputText}
                    elementId="tianzige-practice-container"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 应用介绍 */}
        <div className="text-center py-8 md:py-12">
          <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-4">汉字练习助手</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 max-w-4xl mx-auto">
            <div className="bg-white p-4 md:p-6 rounded-lg shadow-sm">
              <Type className="w-10 h-10 md:w-12 md:h-12 text-blue-500 mx-auto mb-3 md:mb-4" />
              <h3 className="text-base md:text-lg font-semibold mb-2">智能输入</h3>
              <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                输入汉字自动显示拼音，支持多种输入方式，让学习更轻松
              </p>
            </div>
            <div className="bg-white p-4 md:p-6 rounded-lg shadow-sm">
              <Camera className="w-10 h-10 md:w-12 md:h-12 text-green-500 mx-auto mb-3 md:mb-4" />
              <h3 className="text-base md:text-lg font-semibold mb-2">拍照识别</h3>
              <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                使用相机拍摄包含汉字的图片，AI自动识别并转换为可练习的文字
              </p>
            </div>
            <div className="bg-white p-4 md:p-6 rounded-lg shadow-sm">
              <FileText className="w-10 h-10 md:w-12 md:h-12 text-purple-500 mx-auto mb-3 md:mb-4" />
              <h3 className="text-base md:text-lg font-semibold mb-2">田字格练习</h3>
              <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                生成标准田字格，支持PDF导出，随时随地进行汉字书写练习
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
