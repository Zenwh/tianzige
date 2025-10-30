import { pinyin } from 'pinyin-pro'

/**
 * 汉字拼音转换工具类
 */
export class PinyinUtils {
  /**
   * 将汉字转换为拼音
   * @param text 输入的汉字文本
   * @param options 转换选项
   * @returns 拼音结果
   */
  static convertToPinyin(
    text: string,
    options: {
      tone?: boolean // 是否包含声调
      type?: 'array' | 'string' // 返回类型
      separator?: string // 分隔符
    } = {}
  ): string | string[] {
    const { tone = true, type = 'string', separator = ' ' } = options

    if (!text || text.trim() === '') {
      return type === 'array' ? [] : ''
    }

    try {
      if (type === 'array') {
        // 返回数组格式，每个汉字对应一个拼音
        return text.split('').map(char => {
          if (this.isChinese(char)) {
            return pinyin(char, { 
              toneType: tone ? 'symbol' : 'none',
              type: 'string'
            })
          }
          return char
        })
      } else {
        // 返回字符串格式
        return pinyin(text, {
          toneType: tone ? 'symbol' : 'none',
          type: 'string',
          separator
        })
      }
    } catch (error) {
      console.error('拼音转换失败:', error)
      return type === 'array' ? [] : text
    }
  }

  /**
   * 获取单个汉字的拼音
   * @param char 单个汉字
   * @param withTone 是否包含声调
   * @returns 拼音字符串
   */
  static getCharPinyin(char: string, withTone: boolean = true): string {
    if (!char || !this.isChinese(char)) {
      return char
    }

    try {
      return pinyin(char, {
        toneType: withTone ? 'symbol' : 'none',
        type: 'string'
      })
    } catch (error) {
      console.error('单字拼音转换失败:', error)
      return char
    }
  }

  /**
   * 判断字符是否为汉字
   * @param char 字符
   * @returns 是否为汉字
   */
  static isChinese(char: string): boolean {
    return /[\u4e00-\u9fa5]/.test(char)
  }

  /**
   * 获取文本中的汉字字符
   * @param text 输入文本
   * @returns 汉字字符数组
   */
  static getChineseChars(text: string): string[] {
    if (!text) return []
    
    return text.split('').filter(char => this.isChinese(char))
  }

  /**
   * 获取汉字和拼音的对应关系
   * @param text 输入文本
   * @returns 汉字拼音对应数组
   */
  static getCharPinyinPairs(text: string): Array<{ char: string; pinyin: string; isChinese: boolean }> {
    if (!text) return []

    return text.split('').map(char => ({
      char,
      pinyin: this.isChinese(char) ? this.getCharPinyin(char) : char,
      isChinese: this.isChinese(char)
    }))
  }

  /**
   * 格式化拼音显示
   * @param pinyin 拼音字符串
   * @returns 格式化后的拼音
   */
  static formatPinyin(pinyin: string): string {
    if (!pinyin) return ''
    
    // 首字母大写
    return pinyin.charAt(0).toUpperCase() + pinyin.slice(1).toLowerCase()
  }

  /**
   * 批量转换汉字为拼音，保持原有格式
   * @param text 输入文本
   * @returns 转换结果
   */
  static convertWithFormat(text: string): {
    original: string
    pinyin: string
    chars: Array<{ char: string; pinyin: string; isChinese: boolean }>
  } {
    const chars = this.getCharPinyinPairs(text)
    const pinyinText = chars.map(item => 
      item.isChinese ? item.pinyin : item.char
    ).join(' ')

    return {
      original: text,
      pinyin: pinyinText,
      chars
    }
  }
}

/**
 * 拼音转换的 React Hook
 */
export const usePinyin = () => {
  const convertToPinyin = (text: string, withTone: boolean = true) => {
    return PinyinUtils.convertToPinyin(text, { tone: withTone })
  }

  const getCharPinyin = (char: string, withTone: boolean = true) => {
    return PinyinUtils.getCharPinyin(char, withTone)
  }

  const getCharPinyinPairs = (text: string) => {
    return PinyinUtils.getCharPinyinPairs(text)
  }

  const convertWithFormat = (text: string) => {
    return PinyinUtils.convertWithFormat(text)
  }

  return {
    convertToPinyin,
    getCharPinyin,
    getCharPinyinPairs,
    convertWithFormat,
    isChinese: PinyinUtils.isChinese,
    formatPinyin: PinyinUtils.formatPinyin
  }
}