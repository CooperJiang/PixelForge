import { useEffect, useCallback } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from 'sonner'
import { TooltipProvider } from './components/ui/tooltip'
import { Header } from './components/layout/Header'
import { StatusBar } from './components/layout/StatusBar'
import { ControlPanel } from './components/features/ControlPanel'
import { TaskList } from './components/features/TaskList'
import { ResultDisplay } from './components/features/ResultDisplay'
import { SettingsModal } from './components/modals/SettingsModal'
import { TemplateModal } from './components/modals/TemplateModal'
import { ImagePreviewModal } from './components/modals/ImagePreviewModal'
import TemplateManagement from './components/features/TemplateManagement'
import { initializeStore } from './store/appStore'
import { useAppStore } from './store/appStore'
import { ImageService } from './services/imageService'
import { MessageUtils } from './lib/utils'

function App() {
  const { uploadedImages, addUploadedImage } = useAppStore()

  // 全局粘贴事件处理
  const handleGlobalPaste = useCallback(async (e: ClipboardEvent) => {
    // 如果是在输入框中粘贴，让输入框自己处理
    if ((e.target as HTMLElement).tagName === 'TEXTAREA' || (e.target as HTMLElement).tagName === 'INPUT') {
      return
    }

    const clipboardData = e.clipboardData
    if (!clipboardData) return

    try {
      const { success, errors } = await ImageService.handlePastedImages(clipboardData, uploadedImages)
      
      if (success.length > 0) {
        success.forEach(image => {
          addUploadedImage(image)
        })
        MessageUtils.showSuccess(`成功粘贴 ${success.length} 张图片`)
      }

      if (errors.length > 0) {
        errors.forEach(error => MessageUtils.showError(error))
      }
    } catch (error) {
      console.error('处理全局粘贴图片失败:', error)
    }
  }, [uploadedImages, addUploadedImage])

  useEffect(() => {
    // 初始化应用数据
    initializeStore()
    
    // 添加全局粘贴事件监听
    document.addEventListener('paste', handleGlobalPaste)
    
    return () => {
      // 清理事件监听
      document.removeEventListener('paste', handleGlobalPaste)
    }
  }, [handleGlobalPaste])
  
  // 监听uploadedImages变化，更新事件处理函数
  useEffect(() => {
    // 重新绑定事件处理函数以获取最新的uploadedImages
    document.removeEventListener('paste', handleGlobalPaste)
    document.addEventListener('paste', handleGlobalPaste)
    
    return () => {
      document.removeEventListener('paste', handleGlobalPaste)
    }
  }, [uploadedImages, handleGlobalPaste])

  return (
    <Router>
      <TooltipProvider>
        <div className="bg-gradient-to-br from-blue-50 to-indigo-100 h-screen flex flex-col">
          {/* 顶部导航栏 */}
          <Header />
          
          {/* 任务状态栏 */}
          <StatusBar />

          {/* 主体内容区域 */}
          <div className="flex-1 px-6 py-4 min-h-0">
            <Routes>
              {/* 主页面 */}
              <Route path="/" element={
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-full">
                  {/* 左侧控制面板 */}
                  <div className="lg:col-span-1 min-h-0">
                    <ControlPanel />
                  </div>

                  {/* 中间任务列表 */}
                  <div className="lg:col-span-1 min-h-0 flex flex-col">
                    <TaskList />
                  </div>

                  {/* 右侧结果展示区域 */}
                  <div className="lg:col-span-2 min-h-0">
                    <ResultDisplay />
                  </div>
                </div>
              } />

              {/* 模板管理页面 */}
              <Route path="/templates" element={
                <div className="h-full overflow-y-auto">
                  <TemplateManagement />
                </div>
              } />
            </Routes>
          </div>

          {/* 弹窗组件 */}
          <SettingsModal />
          <TemplateModal />
          <ImagePreviewModal />

          {/* 消息提示 */}
          <Toaster position="top-right" richColors />
        </div>
      </TooltipProvider>
    </Router>
  )
}

export default App