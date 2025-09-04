import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Button } from '../ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip'
import { useAppStore } from '../../store/appStore'
import { Settings, History, Trash2, Library } from 'lucide-react'

export const Header: React.FC = () => {
  const { openSettingsModal, clearCompletedTasks } = useAppStore()
  const location = useLocation()

  const handleClearAll = () => {
    if (confirm('确定要清空所有已完成的任务吗？此操作不可撤销。')) {
      clearCompletedTasks()
    }
  }

  const handleShowHistory = () => {
    // TODO: 实现历史记录功能
    console.log('显示历史记录')
  }

  return (
    <nav className="bg-white shadow-lg border-b border-gray-200 flex-shrink-0">
      <div className="px-6">
        <div className="flex justify-between items-center h-16">
          {/* 左侧Logo和标题 */}
          <div className="flex items-center">
            <Link
              to="/"
              className="flex items-center"
            >
              <div className="h-10 w-10 flex items-center justify-center mr-3">
                <img src="/images/logo.png" alt="PixelForge Logo" className="h-10 w-10 object-contain" />
              </div>
              <h1 className="text-2xl font-bold gradient-text">PixelForge</h1>
            </Link>
          </div>
          
          {/* 右侧操作按钮 */}
          <div className="flex items-center space-x-4">
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  to="/templates"
                  className={`inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background h-9 px-3 hover:bg-accent hover:text-accent-foreground ${
                    location.pathname === '/templates' ? 'bg-accent text-accent-foreground' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Library className="h-5 w-5" />
                </Link>
              </TooltipTrigger>
              <TooltipContent className="whitespace-normal text-center">
                <p>模板管理</p>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={openSettingsModal}
                  className="text-gray-500 hover:text-gray-700 transition-colors"
                >
                  <Settings className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent className="whitespace-normal text-center">
                <p>设置</p>
              </TooltipContent>
            </Tooltip>
            
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleShowHistory}
                  className="text-gray-500 hover:text-gray-700 transition-colors"
                >
                  <History className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent className="whitespace-normal text-center">
                <p>历史记录</p>
              </TooltipContent>
            </Tooltip>
            
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearAll}
                  className="text-red-500 hover:text-red-700 transition-colors"
                >
                  <Trash2 className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent className="whitespace-normal text-center">
                <p>清空已完成任务</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>
    </nav>
  )
}