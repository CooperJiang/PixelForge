import React from 'react'
import { Textarea } from '../ui/textarea'
import { UploadedImage } from '../../types'
import { X } from 'lucide-react'

interface ImageInputTextareaProps {
  value: string
  onChange: (value: string) => void
  onImageRemove: (imageId: string) => void
  uploadedImages: UploadedImage[]
  placeholder?: string
  rows?: number
  onPaste?: (e: React.ClipboardEvent<HTMLTextAreaElement>) => void
}

export const ImageInputTextarea: React.FC<ImageInputTextareaProps> = ({
  value,
  onChange,
  onImageRemove,
  uploadedImages,
  placeholder,
  rows = 4,
  onPaste
}) => {
  return (
    <div className="w-full">
      {/* 图片显示区域 - 输入框外面的左上角 */}
      {uploadedImages.length > 0 && (
        <div className="mb-3">
          <div className="flex flex-wrap gap-2">
            {uploadedImages.map((image) => (
              <div key={image.id} className="relative group">
                <div className="w-16 h-16 overflow-hidden rounded-lg border-2 border-gray-200 bg-gray-50">
                  <img
                    src={image.preview}
                    alt="参考图片"
                    className="w-full h-full object-cover"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onImageRemove(image.id)}
                  className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-red-600 shadow-lg"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 文本输入区域 */}
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onPaste={onPaste}
        placeholder={placeholder}
        rows={rows}
        className="w-full resize-none border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:ring-0 transition-colors p-3"
      />
    </div>
  )
}