import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Button } from '../ui/button'
import { useAppStore } from '../../store/appStore'
import { TaskStorage } from '../../lib/storage'
import { formatTime } from '../../lib/utils'
import { ImageSize } from '../../types'
import { 
  Image,
  MousePointer,
  Sparkles
} from 'lucide-react'

export const ResultDisplay: React.FC = () => {
  const {
    selectedTaskId,
    openImagePreview
  } = useAppStore()

  const selectedTask = selectedTaskId ? TaskStorage.getTask(selectedTaskId) : null

  // 根据任务尺寸计算骨架屏和图片容器的尺寸
  const getImageDimensions = (size: ImageSize) => {
    const baseWidth = 384 // 基础宽度，保持与现有的 w-96 (384px) 一致
    
    switch (size) {
      case '1024x1024':
        return { width: baseWidth, height: baseWidth } // 1:1
      case '1536x1024':
        return { width: baseWidth, height: Math.round(baseWidth * 1024 / 1536) } // 3:2
      case '1024x1536':
        return { width: baseWidth, height: Math.round(baseWidth * 1536 / 1024) } // 2:3
      default:
        return { width: baseWidth, height: baseWidth }
    }
  }


  // 如果没有选中任务
  if (!selectedTask) {
    return (
      <Card className="h-full glass-effect card-shadow flex flex-col">
        <CardHeader className="flex-shrink-0">
          <CardTitle className="text-xl font-bold gradient-text flex items-center">
            <Image className="text-orange-600 mr-2 h-6 w-6" />
            生成结果
          </CardTitle>
          <p className="text-gray-500 text-sm">点击任务查看生成的图片</p>
        </CardHeader>
        
        <CardContent className="flex-1 flex items-center justify-center">
          <div className="text-center text-gray-500 py-12">
            <MousePointer className="h-16 w-16 mx-auto mb-4 text-gray-400" />
            <p className="text-lg font-medium">选择一个任务查看结果</p>
            <p className="text-sm mt-2">点击左侧任务列表中的任务查看生成的图片</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  // 如果任务还未完成
  if (selectedTask.status !== 'completed' || !selectedTask.results) {
    return (
      <Card className="h-full glass-effect card-shadow flex flex-col">
        <CardHeader className="flex-shrink-0">
          <CardTitle className="text-xl font-bold gradient-text flex items-center">
            <Image className="text-orange-600 mr-2 h-6 w-6" />
            生成结果
          </CardTitle>
          <p className="text-gray-500 text-sm">任务详情</p>
        </CardHeader>
        
        <CardContent className="flex-1 overflow-y-auto custom-scrollbar p-6 min-h-0">
          {/* 任务信息 */}
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">提示词</h3>
              <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                {selectedTask.prompt}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="text-xs font-medium text-gray-500 mb-1">尺寸</h4>
                <p className="text-sm text-gray-700">{selectedTask.size}</p>
              </div>
              <div>
                <h4 className="text-xs font-medium text-gray-500 mb-1">质量</h4>
                <p className="text-sm text-gray-700">{selectedTask.quality}</p>
              </div>
              <div>
                <h4 className="text-xs font-medium text-gray-500 mb-1">数量</h4>
                <p className="text-sm text-gray-700">{selectedTask.count}张</p>
              </div>
              <div>
                <h4 className="text-xs font-medium text-gray-500 mb-1">创建时间</h4>
                <p className="text-sm text-gray-700">{formatTime(selectedTask.createdAt)}</p>
              </div>
            </div>

            {/* 参考图片 */}
            {(selectedTask.uploadedImages && selectedTask.uploadedImages.length > 0) ||
             (selectedTask.referenceImages && selectedTask.referenceImages.length > 0) ? (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">参考图片</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {/* 优先显示uploadedImages中的预览图 */}
                  {selectedTask.uploadedImages?.map((image, index) => (
                    <div key={image.id} className="relative">
                      {image.preview ? (
                        <img
                          src={image.preview}
                          alt={`参考图 ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg border border-gray-200"
                        />
                      ) : image.url ? (
                        <img
                          src={image.url}
                          alt={`参考图 ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg border border-gray-200"
                        />
                      ) : (
                        <div className="w-full h-24 bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                          <span className="text-xs text-gray-500">参考图 {index + 1}</span>
                        </div>
                      )}
                    </div>
                  ))}
                  {/* 如果没有uploadedImages，则显示referenceImages */}
                  {!selectedTask.uploadedImages && selectedTask.referenceImages?.map((imageUrl, index) => (
                    <div key={index}>
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={`参考图 ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg border border-gray-200"
                        />
                      ) : (
                        <div className="w-full h-24 bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                          <span className="text-xs text-gray-500">参考图 {index + 1}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {/* 骨架屏预览 */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3">生成预览</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {Array.from({ length: selectedTask.count }).map((_, index) => (
                  <div key={index} className="relative">
                    <div 
                      className="relative overflow-hidden rounded-lg bg-gray-200 animate-pulse"
                      style={{ 
                        height: getImageDimensions(selectedTask.size).height,
                        maxHeight: '400px'
                      }}
                    >
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-gray-400">
                          <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                          </svg>
                        </div>
                      </div>
                    </div>
                    <div className="mt-2 text-xs text-gray-500 text-center">
                      生成中 {index + 1}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 状态信息 */}
            <div className="text-center py-8">
              {selectedTask.status === 'running' && (
                <div className="flex flex-col items-center space-y-2">
                  <Sparkles className="h-8 w-8 text-indigo-500 animate-spin" />
                  <p className="text-sm text-gray-600">正在生成中...</p>
                  {selectedTask.progress !== undefined && (
                    <p className="text-xs text-gray-500">{selectedTask.progress}%</p>
                  )}
                </div>
              )}

              {(selectedTask.status === 'pending' || selectedTask.status === 'queued') && (
                <div className="flex flex-col items-center space-y-2">
                  <div className="h-8 w-8 border-2 border-gray-300 border-t-indigo-500 rounded-full animate-spin"></div>
                  <p className="text-sm text-gray-600">
                    {selectedTask.status === 'pending' ? '等待中...' : '排队中...'}
                  </p>
                </div>
              )}

              {selectedTask.status === 'failed' && (
                <div className="flex flex-col items-center space-y-2">
                  <div className="h-8 w-8 bg-red-100 rounded-full flex items-center justify-center">
                    <span className="text-red-500 text-sm">✕</span>
                  </div>
                  <p className="text-sm text-red-600">生成失败</p>
                  {selectedTask.error && (
                    <p className="text-xs text-red-500 bg-red-50 p-2 rounded">
                      {selectedTask.error}
                    </p>
                  )}
                </div>
              )}

              {selectedTask.status === 'cancelled' && (
                <div className="flex flex-col items-center space-y-2">
                  <div className="h-8 w-8 bg-gray-100 rounded-full flex items-center justify-center">
                    <span className="text-gray-500 text-sm">⏸</span>
                  </div>
                  <p className="text-sm text-gray-600">任务已取消</p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  // 显示生成结果
  return (
    <Card className="h-full glass-effect card-shadow flex flex-col">
      <CardHeader className="flex-shrink-0">
        <CardTitle className="text-xl font-bold gradient-text flex items-center">
          <Image className="text-orange-600 mr-2 h-6 w-6" />
          生成结果
          <span className="ml-2 text-sm text-gray-500">
            ({selectedTask.results.length}张图片)
          </span>
        </CardTitle>
        <p className="text-gray-500 text-sm">
          生成于 {formatTime(selectedTask.completedAt || selectedTask.createdAt)}
        </p>
      </CardHeader>

      <CardContent className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6 min-h-0">
        {/* 提示词信息 */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-2">生成提示词</h3>
          <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
            {selectedTask.prompt}
          </p>
        </div>

        {/* 生成结果 */}
        <div className="space-y-4">
          {/* 参考图片展示 */}
          {(selectedTask.uploadedImages && selectedTask.uploadedImages.length > 0) ||
           (selectedTask.referenceImages && selectedTask.referenceImages.length > 0) ? (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3">参考图片</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {(selectedTask.uploadedImages || selectedTask.referenceImages || []).map((img, index) => (
                  <div key={typeof img === 'string' ? `ref-${index}` : img.id} className="relative group">
                    <div className="relative overflow-hidden rounded-lg bg-gray-100 cursor-pointer aspect-square"
                         onClick={() => openImagePreview(typeof img === 'string' ? img : img.url || img.preview)}>
                      <img
                        src={typeof img === 'string' ? img : img.url || img.preview}
                        alt={`参考图 ${index + 1}`}
                        className="w-full h-full object-contain p-2"
                        draggable={false}
                      />
                      
                      {/* 预览按钮 */}
                      <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="default"
                          onClick={(e) => {
                            e.stopPropagation()
                            openImagePreview(typeof img === 'string' ? img : img.url || img.preview)
                          }}
                          className="h-10 w-10 bg-white bg-opacity-90 hover:bg-opacity-100 rounded-lg"
                          title="预览"
                        >
                          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        </Button>
                      </div>
                    </div>
                    <div className="mt-2 text-xs text-gray-500 text-center">
                      参考图 {index + 1}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* 生成图片 */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">生成结果</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {selectedTask.results.map((result, index) => (
                <div key={result.id} className="relative group">
                  <div className="relative overflow-hidden rounded-lg bg-gray-100">
                    <img
                      src={result.url}
                      alt={`生成图片 ${index + 1}`}
                      className="w-full h-full object-contain cursor-pointer"
                      style={{ 
                        height: getImageDimensions(selectedTask.size).height,
                        maxHeight: '400px'
                      }}
                      draggable={false}
                      onClick={() => openImagePreview(result.url)}
                    />
                  </div>
                  
                  {/* 工具栏 */}
                  <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="flex space-x-1">
                      <Button
                        variant="ghost"
                        size="default"
                        onClick={(e) => {
                          e.stopPropagation()
                          openImagePreview(result.url)
                        }}
                        className="h-10 w-10 bg-white bg-opacity-90 hover:bg-opacity-100 rounded-lg"
                        title="预览"
                      >
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      </Button>
                      <Button
                        variant="ghost"
                        size="default"
                        onClick={(e) => {
                          e.stopPropagation()
                          const link = document.createElement('a')
                          link.href = result.url
                          link.download = `generated-${index + 1}.jpg`
                          link.click()
                        }}
                        className="h-10 w-10 bg-white bg-opacity-90 hover:bg-opacity-100 rounded-lg"
                        title="下载"
                      >
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </Button>
                    </div>
                  </div>
                  
                  <div className="mt-2 text-xs text-gray-500 text-center">
                    图片 {index + 1}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 任务统计信息 */}
        <div className="pt-4 border-t border-gray-100">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-lg font-semibold text-orange-600">{selectedTask.results.length}</p>
              <p className="text-xs text-gray-500">生成图片</p>
            </div>
            <div>
              <p className="text-lg font-semibold text-green-600">{selectedTask.size}</p>
              <p className="text-xs text-gray-500">图片尺寸</p>
            </div>
            <div>
              <p className="text-lg font-semibold text-purple-600">{selectedTask.quality}</p>
              <p className="text-xs text-gray-500">生成质量</p>
            </div>
            <div>
              <p className="text-lg font-semibold text-orange-600">
                {selectedTask.startedAt && selectedTask.completedAt
                  ? Math.round((selectedTask.completedAt - selectedTask.startedAt) / 1000)
                  : 0}s
              </p>
              <p className="text-xs text-gray-500">用时</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}