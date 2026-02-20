import { useCallback, useRef } from 'react'
import { Upload } from 'lucide-react'
import { useAppStore } from '@/store'
import { parseJSONL } from '@/parsers'

export default function UploadButton() {
  const { setFile, setConversation, setIsParsing, setParseErrors, setSelectedSessionPath, reset } = useAppStore()
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback(async (file: File) => {
    if (!file.name.endsWith('.jsonl')) {
      setParseErrors(['请上传 .jsonl 文件'], 0)
      return
    }

    reset()
    setSelectedSessionPath(null)
    setFile(file.name)
    setIsParsing(true)

    try {
      const text = await file.text()
      const result = parseJSONL(text)
      setConversation(result.conversation)
      setParseErrors(result.errors, result.skippedLines)
    } catch (e) {
      setParseErrors([`解析失败: ${e instanceof Error ? e.message : String(e)}`], 0)
    } finally {
      setIsParsing(false)
    }
  }, [reset, setFile, setConversation, setIsParsing, setParseErrors, setSelectedSessionPath])

  const onFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
    if (inputRef.current) inputRef.current.value = ''
  }, [handleFile])

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".jsonl"
        onChange={onFileSelect}
        className="hidden"
      />
      <button
        onClick={() => inputRef.current?.click()}
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
      >
        <Upload className="w-4 h-4" />
        上传文件
      </button>
    </>
  )
}
