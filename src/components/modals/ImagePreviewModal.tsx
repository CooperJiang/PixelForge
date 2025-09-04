import React, { useState, useEffect, useRef, useCallback } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog'
import { Button } from '../ui/button'
import { useAppStore } from '../../store/appStore'
import { copyToClipboard, downloadFile, getImageInfo } from '../../lib/utils'
import { 
  X, 
  Download, 
  Copy, 
  ExternalLink,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Info,
  Move,
  Maximize,
  RotateCcw
} from 'lucide-react'

export const ImagePreviewModal: React.FC = () => {
  const {
    isImagePreviewOpen,
    previewImageUrl,
    closeImagePreview
  } = useAppStore()

  const [imageInfo, setImageInfo] = useState<{
    width: number
    height: number
    size?: number
  } | null>(null)

  const [zoom, setZoom] = useState(1)
  const [rotation, setRotation] = useState(0)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [isLoading, setIsLoading] = useState(true)
  const [targetZoom, setTargetZoom] = useState(1)
  const [isZooming, setIsZooming] = useState(false)
  
  const imageContainerRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const animationRef = useRef<number>()

  // 当预览图片URL变化时获取图片信息
  useEffect(() => {
    if (previewImageUrl) {
      setIsLoading(true)
      getImageInfo(previewImageUrl)
        .then(info => setImageInfo(info))
        .catch(() => setImageInfo(null))
      
      // 重置所有状态
      setZoom(1)
      setTargetZoom(1)
      setRotation(0)
      setPosition({ x: 0, y: 0 })
      setIsDragging(false)
      setIsZooming(false)
      
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [previewImageUrl])

  // 平滑缩放动画
  useEffect(() => {
    if (!isZooming) return
    
    const animate = () => {
      setZoom(prev => {
        const diff = targetZoom - prev
        if (Math.abs(diff) < 0.001) {
          setIsZooming(false)
          return targetZoom
        }
        return prev + diff * 0.15 // 缓动系数
      })
      
      if (isZooming) {
        animationRef.current = requestAnimationFrame(animate)
      }
    }
    
    animationRef.current = requestAnimationFrame(animate)
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [isZooming, targetZoom])

  const handleDownload = () => {
    if (previewImageUrl) {
      const filename = `image-${Date.now()}.jpg`
      downloadFile(previewImageUrl, filename)
    }
  }

  const handleCopyUrl = () => {
    if (previewImageUrl) {
      copyToClipboard(previewImageUrl)
    }
  }

  const handleOpenInNewTab = () => {
    if (previewImageUrl) {
      window.open(previewImageUrl, '_blank')
    }
  }

  const handleZoomIn = () => {
    const newZoom = Math.min(targetZoom * 1.2, 5)
    setTargetZoom(newZoom)
    setIsZooming(true)
  }

  const handleZoomOut = () => {
    const newZoom = Math.max(targetZoom / 1.2, 0.2)
    setTargetZoom(newZoom)
    setIsZooming(true)
  }

  const handleRotate = () => {
    setRotation(prev => (prev + 90) % 360)
  }

  const handleResetView = () => {
    setTargetZoom(1)
    setIsZooming(true)
    setRotation(0)
    setPosition({ x: 0, y: 0 })
  }

  const handleFitToScreen = () => {
    if (!imageContainerRef.current || !imageRef.current) return
    
    const container = imageContainerRef.current
    const image = imageRef.current
    
    const containerWidth = container.clientWidth - 64 // 减去padding
    const containerHeight = container.clientHeight - 64
    
    const imageWidth = image.naturalWidth
    const imageHeight = image.naturalHeight
    
    const scaleX = containerWidth / imageWidth
    const scaleY = containerHeight / imageHeight
    const scale = Math.min(scaleX, scaleY, 1) // 不超过原始大小
    
    setTargetZoom(scale)
    setIsZooming(true)
    setPosition({ x: 0, y: 0 })
  }

  // 拖拽功能
  const handleMouseDown = (e: React.MouseEvent) => {
    if (targetZoom <= 1) return // 只有放大时才能拖拽
    
    setIsDragging(true)
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y })
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || targetZoom <= 1) return
    
    const newX = e.clientX - dragStart.x
    const newY = e.clientY - dragStart.y
    
    setPosition({ x: newX, y: newY })
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  // 双击缩放
  const handleDoubleClick = () => {
    if (Math.abs(targetZoom - 1) < 0.01) {
      handleFitToScreen()
    } else {
      handleResetView()
    }
  }

  const handleKeyPress = (e: KeyboardEvent) => {
    if (!isImagePreviewOpen) return
    
    switch (e.key) {
      case 'Escape':
        closeImagePreview()
        break
      case '+':
      case '=':
        e.preventDefault()
        handleZoomIn()
        break
      case '-':
      case '_':
        e.preventDefault()
        handleZoomOut()
        break
      case 'r':
      case 'R':
        e.preventDefault()
        handleRotate()
        break
      case '0':
        e.preventDefault()
        handleResetView()
        break
      case 'f':
      case 'F':
        e.preventDefault()
        handleFitToScreen()
        break
      case 'ArrowLeft':
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault()
          handleRotate()
        }
        break
      case 'ArrowRight':
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault()
          setRotation(prev => (prev - 90) % 360)
        }
        break
    }
  }

  const handleWheel = useCallback((e: WheelEvent) => {
    if (!isImagePreviewOpen) return
    
    e.preventDefault()
    
    if (e.ctrlKey || e.metaKey) {
      // Ctrl/Cmd + 滚轮：精确缩放
      const sensitivity = 0.002
      const delta = -e.deltaY * sensitivity
      const newZoom = Math.max(0.2, Math.min(5, targetZoom + delta))
      setTargetZoom(newZoom)
      setIsZooming(true)
    } else if (e.shiftKey) {
      // Shift + 滚轮：水平移动
      setPosition(prev => ({ ...prev, x: prev.x + e.deltaY }))
    } else if (e.altKey) {
      // Alt + 滚轮：垂直移动
      setPosition(prev => ({ ...prev, y: prev.y + e.deltaY }))
    } else {
      // 普通滚轮：自然缩放
      const sensitivity = 0.001
      const delta = -e.deltaY * sensitivity
      const newZoom = Math.max(0.2, Math.min(5, targetZoom + delta))
      setTargetZoom(newZoom)
      setIsZooming(true)
    }
  }, [isImagePreviewOpen, targetZoom, setTargetZoom, setIsZooming, setPosition])

  useEffect(() => {
    document.addEventListener('keydown', handleKeyPress)
    return () => document.removeEventListener('keydown', handleKeyPress)
  }, [isImagePreviewOpen])

  useEffect(() => {
    const container = imageContainerRef.current
    if (container && isImagePreviewOpen) {
      container.addEventListener('wheel', handleWheel, { passive: false })
      return () => {
        container.removeEventListener('wheel', handleWheel)
      }
    }
  }, [isImagePreviewOpen, handleWheel])

  return (
    <Dialog open={isImagePreviewOpen && !!previewImageUrl} onOpenChange={closeImagePreview}>
      <DialogContent className="max-w-screen w-screen h-screen p-0 bg-black border-0 shadow-none">
        <DialogHeader className="sr-only">
          <DialogTitle>图片预览</DialogTitle>
          <DialogDescription>预览生成的图片</DialogDescription>
        </DialogHeader>
        
        <div className="relative w-full h-full bg-black">
          {/* 关闭按钮 */}
          <Button
            variant="ghost"
            size="sm"
            onClick={closeImagePreview}
            className="absolute top-4 right-4 z-20 h-10 w-10 rounded-full bg-black bg-opacity-50 text-white hover:bg-opacity-70 backdrop-blur-sm"
          >
            <X className="h-5 w-5" />
          </Button>

          {/* 顶部工具栏 */}
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-20">
            <div className="bg-black bg-opacity-80 backdrop-blur-sm rounded-xl px-4 py-3 flex items-center space-x-3 shadow-2xl">
              {/* 缩放控制 */}
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleZoomOut}
                  className="h-8 w-8 rounded-lg text-white hover:bg-white hover:bg-opacity-20"
                  title="缩小 (-)"
                >
                  <ZoomOut className="h-4 w-4" />
                </Button>
                
                <div className="flex items-center space-x-2 min-w-[80px]">
                  <span className="text-white text-sm font-medium">
                    {Math.round(targetZoom * 100)}%
                  </span>
                </div>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleZoomIn}
                  className="h-8 w-8 rounded-lg text-white hover:bg-white hover:bg-opacity-20"
                  title="放大 (+)"
                >
                  <ZoomIn className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="w-px h-6 bg-white bg-opacity-30" />
              
              {/* 旋转控制 */}
              <div className="flex items-center space-x-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setRotation(prev => (prev - 90) % 360)}
                  className="h-8 w-8 rounded-lg text-white hover:bg-white hover:bg-opacity-20"
                  title="逆时针旋转"
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRotate}
                  className="h-8 w-8 rounded-lg text-white hover:bg-white hover:bg-opacity-20"
                  title="顺时针旋转 (R)"
                >
                  <RotateCw className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="w-px h-6 bg-white bg-opacity-30" />
              
              {/* 视图控制 */}
              <div className="flex items-center space-x-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleResetView}
                  className="h-8 w-8 rounded-lg text-white hover:bg-white hover:bg-opacity-20"
                  title="重置视图 (0)"
                >
                  <span className="text-xs font-bold">1:1</span>
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleFitToScreen}
                  className="h-8 w-8 rounded-lg text-white hover:bg-white hover:bg-opacity-20"
                  title="适应屏幕 (F)"
                >
                  <Maximize className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="w-px h-6 bg-white bg-opacity-30" />
              
              {/* 操作按钮 */}
              <div className="flex items-center space-x-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopyUrl}
                  className="h-8 w-8 rounded-lg text-white hover:bg-white hover:bg-opacity-20"
                  title="复制链接"
                >
                  <Copy className="h-4 w-4" />
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleDownload}
                  className="h-8 w-8 rounded-lg text-white hover:bg-white hover:bg-opacity-20"
                  title="下载图片"
                >
                  <Download className="h-4 w-4" />
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleOpenInNewTab}
                  className="h-8 w-8 rounded-lg text-white hover:bg-white hover:bg-opacity-20"
                  title="新窗口打开"
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* 图片信息 */}
          {imageInfo && (
            <div className="absolute bottom-20 left-4 z-20">
              <div className="bg-black bg-opacity-80 backdrop-blur-sm rounded-lg px-4 py-3 text-white">
                <div className="flex items-center space-x-3">
                  <Info className="h-5 w-5 text-blue-400" />
                  <div>
                    <div className="text-sm font-medium">{imageInfo.width} × {imageInfo.height}</div>
                    {imageInfo.size && (
                      <div className="text-xs text-gray-300">
                        {(imageInfo.size / 1024 / 1024).toFixed(1)} MB
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 拖拽提示 */}
          {targetZoom > 1 && (
            <div className="absolute bottom-20 right-4 z-20">
              <div className="bg-black bg-opacity-80 backdrop-blur-sm rounded-lg px-3 py-2 text-white text-xs">
                <div className="flex items-center space-x-2">
                  <Move className="h-4 w-4" />
                  <span>拖拽移动图片</span>
                </div>
              </div>
            </div>
          )}

          {/* 图片容器 */}
          <div 
            ref={imageContainerRef}
            className="w-full h-full flex items-center justify-center overflow-hidden"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onDoubleClick={handleDoubleClick}
            style={{ 
              cursor: targetZoom > 1 ? (isDragging ? 'grabbing' : 'grab') : 'zoom-in' 
            }}
          >
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin" />
              </div>
            )}
            
            <div
              className="transition-all duration-300 ease-out"
              style={{
                transform: `translate(${position.x}px, ${position.y}px) scale(${zoom}) rotate(${rotation}deg)`,
                transformOrigin: 'center',
                opacity: isLoading ? 0 : 1
              }}
            >
              <img
                ref={imageRef}
                src={previewImageUrl}
                alt="预览图片"
                className="max-w-none rounded-lg shadow-2xl"
                onLoad={() => {
                  setIsLoading(false)
                  if (imageRef.current) {
                    const img = imageRef.current
                    setImageInfo({
                      width: img.naturalWidth,
                      height: img.naturalHeight
                    })
                    
                    // 自动适应屏幕
                    setTimeout(() => {
                      handleFitToScreen()
                    }, 100)
                  }
                }}
                onError={() => setIsLoading(false)}
                draggable={false}
              />
            </div>
          </div>

          {/* 底部快捷键提示 */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-20">
            <div className="bg-black bg-opacity-80 backdrop-blur-sm rounded-full px-6 py-2">
              <div className="flex items-center space-x-6 text-white text-xs">
                <span className="flex items-center space-x-1">
                  <kbd className="px-2 py-1 bg-white bg-opacity-20 rounded">ESC</kbd>
                  <span>关闭</span>
                </span>
                <span className="flex items-center space-x-1">
                  <kbd className="px-2 py-1 bg-white bg-opacity-20 rounded">滚轮</kbd>
                  <span>缩放</span>
                </span>
                <span className="flex items-center space-x-1">
                  <kbd className="px-2 py-1 bg-white bg-opacity-20 rounded">+/-</kbd>
                  <span>缩放</span>
                </span>
                <span className="flex items-center space-x-1">
                  <kbd className="px-2 py-1 bg-white bg-opacity-20 rounded">R</kbd>
                  <span>旋转</span>
                </span>
                <span className="flex items-center space-x-1">
                  <kbd className="px-2 py-1 bg-white bg-opacity-20 rounded">0</kbd>
                  <span>重置</span>
                </span>
                <span className="flex items-center space-x-1">
                  <kbd className="px-2 py-1 bg-white bg-opacity-20 rounded">F</kbd>
                  <span>适应</span>
                </span>
                <span className="flex items-center space-x-1">
                  <kbd className="px-2 py-1 bg-white bg-opacity-20 rounded">双击</kbd>
                  <span>缩放</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}