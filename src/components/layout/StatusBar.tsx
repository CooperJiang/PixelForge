import React from 'react'
import { Button } from '../ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip'
import { useAppStore } from '../../store/appStore'
import { Pause, Play, Trash2 } from 'lucide-react'

export const StatusBar: React.FC = () => {
  const {
    taskStats,
    isPaused,
    togglePause,
    clearCompletedTasks
  } = useAppStore()

  const handlePauseResume = () => {
    togglePause()
  }

  const handleClearCompleted = () => {
    if (confirm('确定要清理所有已完成的任务吗？')) {
      clearCompletedTasks()
    }
  }

  // 计算平均完成时间（模拟数据）
  const getAverageTime = () => {
    if (taskStats.completed === 0) return '无记录'
    // 模拟平均时间计算
    return '3分15秒'
  }

  return (
    <div className="bg-white border-b border-gray-200 shadow-sm flex-shrink-0">
      <div className="px-6 py-3">
        <div className="flex items-center justify-between">
          {/* 左侧统计信息 */}
          <div className="flex items-center space-x-8">
            {/* 运行中任务 */}
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-green-500 rounded-full pulse-green status-indicator" />
              <span className="text-sm font-medium text-gray-700">
                运行中: <span className="font-bold text-green-600">{taskStats.running}</span>
              </span>
            </div>

            {/* 排队中任务 */}
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-yellow-500 rounded-full status-indicator" />
              <span className="text-sm font-medium text-gray-700">
                排队中: <span className="font-bold text-yellow-600">{taskStats.queued}</span>
              </span>
            </div>

            {/* 总任务数 */}
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-blue-500 rounded-full status-indicator" />
              <span className="text-sm font-medium text-gray-700">
                总任务: <span className="font-bold text-blue-600">{taskStats.total}</span>
              </span>
            </div>

            {/* 平均时间 */}
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-purple-500 rounded-full status-indicator" />
              <span className="text-sm font-medium text-gray-700">
                平均: <span className="font-bold text-purple-600">{getAverageTime()}</span>
              </span>
            </div>
          </div>

          {/* 右侧操作按钮 */}
          <div className="flex items-center space-x-3">
            {/* 暂停/恢复按钮 */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePauseResume}
                  className={`font-medium transition-all shadow-lg ${
                    isPaused 
                      ? 'bg-green-500 hover:bg-green-600 text-white' 
                      : 'bg-yellow-500 hover:bg-yellow-600 text-white'
                  }`}
                >
                  {isPaused ? (
                    <>
                      <Play className="h-4 w-4 mr-2" />
                      恢复全部
                    </>
                  ) : (
                    <>
                      <Pause className="h-4 w-4 mr-2" />
                      暂停全部
                    </>
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent className="whitespace-normal text-center">
                <p>{isPaused ? '恢复所有任务' : '暂停所有任务'}</p>
              </TooltipContent>
            </Tooltip>

            {/* 清理完成任务按钮 */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearCompleted}
                  disabled={taskStats.completed === 0}
                  className="bg-gray-500 hover:bg-gray-600 text-white font-medium transition-all shadow-lg"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  清理完成
                </Button>
              </TooltipTrigger>
              <TooltipContent className="whitespace-normal text-center">
                <p>清理已完成的任务</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>
    </div>
  )
}