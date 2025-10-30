// React import not required with modern JSX runtime
import { PinyinUtils } from '../utils/pinyin'

interface TianZiGeProps {
  char: string
  pinyin?: string
  showPinyin?: boolean
  showGuide?: boolean
  size?: number
  className?: string
}

export const TianZiGe: React.FC<TianZiGeProps> = ({
  char,
  pinyin,
  showPinyin = true,
  showGuide = true,
  size = 120,
  className = ''
}) => {
  // 自动获取拼音
  const displayPinyin = pinyin || (PinyinUtils.isChinese(char) ? PinyinUtils.getCharPinyin(char) : '')

  return (
    <div className={`tianzige-container ${className}`} style={{ width: size, height: size + (showPinyin ? 30 : 0) }}>
      {/* 拼音显示 */}
      {showPinyin && displayPinyin && (
        <div className="tianzige-pinyin">
          {displayPinyin}
        </div>
      )}
      
      {/* 田字格主体 */}
      <div className="tianzige-grid" style={{ width: size, height: size }}>
        {/* 外边框 */}
        <div className="tianzige-border"></div>
        
        {/* 辅助线 */}
        {showGuide && (
          <>
            {/* 垂直中线 */}
            <div className="tianzige-line tianzige-line-vertical"></div>
            {/* 水平中线 */}
            <div className="tianzige-line tianzige-line-horizontal"></div>
            {/* 对角线 */}
            <div className="tianzige-line tianzige-line-diagonal-1"></div>
            <div className="tianzige-line tianzige-line-diagonal-2"></div>
          </>
        )}
        
        {/* 汉字显示 */}
        <div className="tianzige-char">
          {char}
        </div>
      </div>
    </div>
  )
}

interface TianZiGeGridProps {
  text: string
  showPinyin?: boolean
  showGuide?: boolean
  gridSize?: number
  cellSize?: number
  className?: string
}

export const TianZiGeGrid: React.FC<TianZiGeGridProps> = ({
  text,
  showPinyin = true,
  showGuide = true,
  gridSize = 4,
  cellSize = 120,
  className = ''
}) => {
  // 获取汉字和拼音对应关系
  const charPairs = PinyinUtils.getCharPinyinPairs(text)
  
  // 过滤出需要显示的字符（汉字和重要标点）
  const displayChars = charPairs.filter(pair => 
    PinyinUtils.isChinese(pair.char) || /[，。！？；：""''（）【】]/.test(pair.char)
  )

  // 计算网格布局
  const totalCells = Math.max(displayChars.length, gridSize)
  const cols = Math.min(gridSize, Math.ceil(Math.sqrt(totalCells)))

  return (
    <div className={`tianzige-grid-container ${className}`}>
      <div 
        className="tianzige-grid-layout"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gap: '16px',
          justifyItems: 'center'
        }}
      >
        {/* 渲染字符 */}
        {displayChars.map((pair, index) => (
          <TianZiGe
            key={index}
            char={pair.char}
            pinyin={pair.pinyin}
            showPinyin={showPinyin && pair.isChinese}
            showGuide={showGuide}
            size={cellSize}
          />
        ))}
        
        {/* 填充空白格子 */}
        {Array.from({ length: Math.max(0, gridSize - displayChars.length) }).map((_, index) => (
          <TianZiGe
            key={`empty-${index}`}
            char=""
            showPinyin={false}
            showGuide={showGuide}
            size={cellSize}
            className="tianzige-empty"
          />
        ))}
      </div>
    </div>
  )
}

interface TianZiGePracticeProps {
  text: string
  showPinyin?: boolean
  showGuide?: boolean
  practiceMode?: 'trace' | 'copy' | 'free'
  onCharacterComplete?: (char: string, index: number) => void
}

export const TianZiGePractice: React.FC<TianZiGePracticeProps> = ({
  text,
  showPinyin = true,
  showGuide = true,
  practiceMode = 'copy',
  // onCharacterComplete
}) => {
  const charPairs = PinyinUtils.getCharPinyinPairs(text)
  const chineseChars = charPairs.filter(pair => pair.isChinese)

  return (
    <div className="tianzige-practice">
      {/* 练习说明 */}
      <div className="practice-header mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          汉字练习 - {text}
        </h3>
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <span>共 {chineseChars.length} 个汉字</span>
          <span>模式: {practiceMode === 'trace' ? '描红' : practiceMode === 'copy' ? '临摹' : '自由练习'}</span>
        </div>
      </div>

      {/* 示例行 - 显示标准字形 */}
      <div className="practice-section mb-8">
        <h4 className="text-md font-medium text-gray-800 mb-3">示例</h4>
        <div className="flex flex-wrap gap-4">
          {chineseChars.map((pair, index) => (
            <TianZiGe
              key={`example-${index}`}
              char={pair.char}
              pinyin={pair.pinyin}
              showPinyin={showPinyin}
              showGuide={showGuide}
              size={100}
              className="tianzige-example"
            />
          ))}
        </div>
      </div>

      {/* 练习行 - 空白田字格供练习 */}
      <div className="practice-section">
        <h4 className="text-md font-medium text-gray-800 mb-3">练习</h4>
        <div className="space-y-6">
          {chineseChars.map((pair, charIndex) => (
            <div key={`practice-${charIndex}`} className="practice-row">
              <div className="flex items-center gap-4 mb-2">
                <span className="text-sm font-medium text-gray-700 min-w-[60px]">
                  {pair.char} ({pair.pinyin})
                </span>
                <div className="flex-1 h-px bg-gray-200"></div>
              </div>
              <div className="flex flex-wrap gap-4">
                {/* 生成多个练习格子 */}
                {Array.from({ length: 6 }).map((_, practiceIndex) => (
                  <TianZiGe
                    key={`practice-${charIndex}-${practiceIndex}`}
                    char={practiceIndex === 0 && practiceMode === 'trace' ? pair.char : ''}
                    showPinyin={false}
                    showGuide={showGuide}
                    size={100}
                    className={`tianzige-practice-cell ${
                      practiceIndex === 0 && practiceMode === 'trace' ? 'tianzige-trace' : 'tianzige-blank'
                    }`}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

interface TianZiGeWordPracticeProps {
  text: string
  showGuide?: boolean
  cellSize?: number
  separators?: string[]
  maxPerRow?: number
}

// 词语练习：按“，”或“,”分词；每个词语显示一行空白田字格，上方仅显示词语拼音
export const TianZiGeWordPractice: React.FC<TianZiGeWordPracticeProps> = ({
  text,
  showGuide = true,
  cellSize = 100,
  separators = ['，', ','],
  maxPerRow = 10
}) => {
  // 分词：支持中文逗号与英文逗号
  const splitRegex = new RegExp(`[${separators.join('')}]`, 'g')
  const words = text
    .split(splitRegex)
    .map(w => w.trim())
    .filter(w => w.length > 0)

  const wordItems = words.map(word => {
    const chars = PinyinUtils.getChineseChars(word)
    const pinyin = PinyinUtils.convertToPinyin(word, { tone: true, type: 'string', separator: ' ' }) as string
    return { word, chars, pinyin }
  }).filter(item => item.chars.length > 0)

  return (
    <div className="tianzige-practice">
      {/* 练习说明 */}
      <div className="practice-header mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          词语练习
        </h3>
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <span>共 {wordItems.length} 个词语</span>
        </div>
      </div>

      {/* 按词语分组显示：上方拼音，下面为该词语对应的空白田字格（按字数） */}
      <div className="practice-section">
        <div className="space-y-6">
          {wordItems.map((item, index) => (
            <div key={`word-${index}`} className="practice-row tianzige-word-row">
              {/* 将该词的格子按每行最多 maxPerRow 个进行分行 */}
              {Array.from({ length: Math.ceil(item.chars.length / maxPerRow) }).map((_, rowIndex) => {
                const start = rowIndex * maxPerRow
                const end = Math.min(start + maxPerRow, item.chars.length)
                const rowCells = item.chars.slice(start, end)
                return (
                  <div key={`word-${index}-row-${rowIndex}`} className="tianzige-word-cells-row">
                    {rowCells.map((ch, i) => (
                      <TianZiGe
                        key={`word-${index}-cell-${start + i}`}
                        char=""
                        pinyin={PinyinUtils.getCharPinyin(ch)}
                        showPinyin={true}
                        showGuide={showGuide}
                        size={cellSize}
                        className="tianzige-blank"
                      />
                    ))}
                    {Array.from({ length: Math.max(0, maxPerRow - rowCells.length) }).map((_, fillIndex) => (
                      <TianZiGe
                        key={`word-${index}-fill-${rowIndex}-${fillIndex}`}
                        char=""
                        showPinyin={false}
                        showGuide={showGuide}
                        size={cellSize}
                        className="tianzige-blank"
                      />
                    ))}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

interface TianZiGeSequentialPracticeProps {
  text: string
  showGuide?: boolean
  cellSize?: number
  maxPerRow?: number
}

// 顺序练习：按字符顺序排列，不按词分组；每行固定 maxPerRow 个格，格上方显示该字拼音
export const TianZiGeSequentialPractice: React.FC<TianZiGeSequentialPracticeProps> = ({
  text,
  showGuide = true,
  cellSize = 100,
  maxPerRow = 10
}) => {
  const chars = PinyinUtils.getChineseChars(text)

  return (
    <div className="tianzige-practice">
      <div className="practice-header mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">顺序练习</h3>
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <span>共 {chars.length} 个汉字</span>
        </div>
      </div>

      <div className="practice-section">
        <div className="space-y-6">
          {Array.from({ length: Math.ceil(chars.length / maxPerRow) }).map((_, rowIndex) => {
            const start = rowIndex * maxPerRow
            const end = Math.min(start + maxPerRow, chars.length)
            const rowChars = chars.slice(start, end)
            return (
              <div key={`seq-row-${rowIndex}`} className="tianzige-word-cells-row">
                {rowChars.map((ch, i) => (
                  <TianZiGe
                    key={`seq-cell-${start + i}`}
                    char=""
                    pinyin={PinyinUtils.getCharPinyin(ch)}
                    showPinyin={true}
                    showGuide={showGuide}
                    size={cellSize}
                    className="tianzige-blank"
                  />
                ))}
                {Array.from({ length: Math.max(0, maxPerRow - rowChars.length) }).map((_, fillIndex) => (
                  <TianZiGe
                    key={`seq-fill-${rowIndex}-${fillIndex}`}
                    char=""
                    showPinyin={false}
                    showGuide={showGuide}
                    size={cellSize}
                    className="tianzige-blank"
                  />
                ))}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}