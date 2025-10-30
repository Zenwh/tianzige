import React, { useState, useCallback } from 'react'
import { Type, Wand2, RotateCcw } from 'lucide-react'
import { PinyinUtils } from '../utils/pinyin'

interface CharacterInputProps {
  value: string
  onChange: (value: string) => void
  onGenerate: (text: string) => void
  maxLength?: number
  placeholder?: string
}

export const CharacterInput: React.FC<CharacterInputProps> = ({
  value,
  onChange,
  onGenerate,
  maxLength = 100,
  placeholder = "请输入词语，多个词语用中文逗号“，”分隔，例如：学习汉字，春天来了"
}) => {
  const [pinyinPreview, setPinyinPreview] = useState<string>('')
  const [isGenerating, setIsGenerating] = useState(false)

  // 处理输入变化
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value
    onChange(newValue)

    // 实时生成拼音预览
    if (newValue.trim()) {
      try {
        const pinyin = PinyinUtils.convertToPinyin(newValue, { tone: true }) as string
        setPinyinPreview(pinyin)
      } catch (error) {
        console.error('拼音预览生成失败:', error)
        setPinyinPreview('')
      }
    } else {
      setPinyinPreview('')
    }
  }, [onChange])

  // 处理生成田字格
  const handleGenerate = useCallback(async () => {
    if (!value.trim()) return

    setIsGenerating(true)
    try {
      // 模拟生成过程
      await new Promise(resolve => setTimeout(resolve, 500))
      onGenerate(value.trim())
    } catch (error) {
      console.error('生成田字格失败:', error)
    } finally {
      setIsGenerating(false)
    }
  }, [value, onGenerate])

  // 清空输入
  const handleClear = useCallback(() => {
    onChange('')
    setPinyinPreview('')
  }, [onChange])

  // 示例文本
  const exampleTexts = [
    '你好世界',
    '春天来了',
    '学习汉字',
    '美好生活'
  ]

  // 插入示例文本
  const handleInsertExample = useCallback((text: string) => {
    onChange(text)
    const pinyin = PinyinUtils.convertToPinyin(text, { tone: true }) as string
    setPinyinPreview(pinyin)
  }, [onChange])

  // 统计汉字数量
  const chineseCharCount = PinyinUtils.getChineseChars(value).length

  return (
    <div className="space-y-4">
      {/* 输入区域 */}
      <div>
        <label htmlFor="character-input" className="block text-sm font-medium text-gray-700 mb-2">
          <Type className="w-4 h-4 inline mr-1" />
          汉字内容
        </label>
        <div className="relative">
          <textarea
            id="character-input"
            value={value}
            onChange={handleInputChange}
            placeholder={placeholder}
            className="input input-large min-h-[120px] resize-none pr-12"
            maxLength={maxLength}
            rows={4}
          />
          {value && (
            <button
              onClick={handleClear}
              className="absolute top-3 right-3 p-1 text-gray-400 hover:text-gray-600 transition-colors"
              title="清空"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
        
        {/* 输入统计 */}
        <div className="flex justify-between items-center mt-2">
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span>支持输入汉字、标点符号等</span>
            {chineseCharCount > 0 && (
              <span className="text-blue-600 font-medium">
                汉字: {chineseCharCount}个
              </span>
            )}
          </div>
          <span className="text-xs text-gray-400">
            {value.length}/{maxLength}
          </span>
        </div>
      </div>

      {/* 拼音预览 */}
      {pinyinPreview && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            <span className="text-sm font-medium text-blue-700">拼音预览</span>
          </div>
          <div className="text-blue-800 font-mono text-sm leading-relaxed">
            {pinyinPreview}
          </div>
        </div>
      )}

      {/* 示例文本 */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Wand2 className="w-4 h-4 text-gray-500" />
          <span className="text-sm font-medium text-gray-700">快速示例</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {exampleTexts.map((text, index) => (
            <button
              key={index}
              onClick={() => handleInsertExample(text)}
              className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md transition-colors"
            >
              {text}
            </button>
          ))}
        </div>
      </div>

      {/* 操作按钮 */}
      {value.trim() && (
        <div className="flex gap-3 pt-2">
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="btn btn-primary flex-1"
          >
            {isGenerating ? (
              <>
                <div className="loading"></div>
                生成中...
              </>
            ) : (
              <>
                <Type className="w-4 h-4" />
                生成田字格
              </>
            )}
          </button>
        </div>
      )}
    </div>
  )
}