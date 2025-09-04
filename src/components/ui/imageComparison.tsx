import React, { useState } from 'react'
import { Button } from './button'
import { 
  Download,
  Copy,
  ExternalLink,
  Eye,
  X
} from 'lucide-react'

interface ImageComparisonProps {
  originalImages: Array<{
    id: string
    url: string
    preview?: string
    name?: string
  }>
  generatedImages: Array<{
    id: string
    url: string
    dimensions?: {
      width: number
      height: number
    }
    fileSize?: number
  }>
  title?: string
  className?: string
}

export const ImageComparison: React.FC<ImageComparisonProps> = ({
  originalImages,
  generatedImages,
  title = "生成结果",
  className = ""
}) => {
  const [previewImage, setPreviewImage] = useState<string | null>(null)

  const handlePreview = (imageUrl: string) => {
    setPreviewImage(imageUrl)
  }

  const handleDownload = (url: string, filename: string) => {
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.click()
  }

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url)
    } catch (err) {
      console.error('复制失败:', err)
    }
  }

  const handleOpenInNewTab = (url: string) => {
    window.open(url, '_blank')
  }

  const closePreview = () => {
    setPreviewImage(null)
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {title && (
        <h3 className="text-lg font-medium text-gray-900">{title}</h3>
      )}
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {generatedImages.map((image, index) => (
          <div key={image.id} className="relative group">
            <div className="relative overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
              <img
                src={image.url}
                alt={`生成图片 ${index + 1}`}
                className="w-full h-full object-contain max-h-64"
                draggable={false}
              />
            </div>
            
            {/* 工具栏 */}
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="bg-white bg-opacity-90 backdrop-blur-sm rounded-lg p-1 shadow-lg flex space-x-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePreview(image.url)}
                  className="h-8 w-8"
                  title="预览"
                >
                  <Eye className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDownload(image.url, `generated-${index + 1}.jpg`)}
                  className="h-8 w-8"
                  title="下载"
                >
                  <Download className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleCopyUrl(image.url)}
                  className="h-8 w-8"
                  title="复制链接"
                >
                  <Copy className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleOpenInNewTab(image.url)}
                  className="h-8 w-8"
                  title="新窗口打开"
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 图片预览模态框 */}
      {previewImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75">
          <div className="relative max-w-4xl max-h-4xl p-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={closePreview}
              className="absolute top-4 right-4 z-10 h-10 w-10 rounded-full bg-white bg-opacity-20 text-white hover:bg-opacity-30"
            >
              <X className="h-6 w-6" />
            </Button>
            <img
              src={previewImage}
              alt="预览图片"
              className="max-w-full max-h-full object-contain rounded-lg"
            />
          </div>
        </div>
      )}
    </div>
  )
}