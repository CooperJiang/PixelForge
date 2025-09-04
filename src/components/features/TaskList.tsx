import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { Progress } from '../ui/progress'
import { useAppStore } from '../../store/appStore'
import { formatTime, formatDuration } from '../../lib/utils'
import { Task, TaskStatus } from '../../types'
import { 
  Clock,
  Pause,
  RotateCcw,
  Trash2,
  Copy,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ClipboardList,
  ArrowRight
} from 'lucide-react'

export const TaskList: React.FC = () => {
  const {
    tasks,
    selectedTaskId,
    selectTask,
    cancelTask,
    retryTask,
    deleteTask,
    setPrompt
  } = useAppStore()

  // 获取状态对应的徽章样式
  const getStatusBadge = (status: TaskStatus) => {
    const statusConfig = {
      pending: { variant: 'secondary' as const, label: '等待中', icon: Clock },
      queued: { variant: 'secondary' as const, label: '排队中', icon: Clock },
      running: { variant: 'default' as const, label: '生成中', icon: Loader2 },
      completed: { variant: 'default' as const, label: '已完成', icon: CheckCircle2 },
      failed: { variant: 'destructive' as const, label: '失败', icon: AlertCircle },
      cancelled: { variant: 'outline' as const, label: '已取消', icon: Pause }
    }

    const config = statusConfig[status]
    const Icon = config.icon

    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    )
  }

  // 处理任务点击
  const handleTaskClick = (taskId: string) => {
    selectTask(selectedTaskId === taskId ? null : taskId)
  }

  // 复制提示词
  const handleCopyPrompt = (prompt: string) => {
    navigator.clipboard.writeText(prompt)
  }

  // 应用提示词到输入框
  const handleApplyPrompt = (prompt: string) => {
    setPrompt(prompt)
  }

  // 获取任务进度显示
  const getProgressDisplay = (task: Task) => {
    if (task.status === 'running' && task.progress !== undefined) {
      return (
        <div className="mt-2">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>进度</span>
            <span>{task.progress}%</span>
          </div>
          <Progress value={task.progress} className="h-1" />
        </div>
      )
    }
    return null
  }

  // 获取任务时间信息
  const getTaskTime = (task: Task) => {
    if (task.status === 'completed' && task.startedAt && task.completedAt) {
      return `耗时 ${formatDuration(task.startedAt, task.completedAt)}`
    } else if (task.status === 'running' && task.startedAt) {
      return `运行 ${formatDuration(task.startedAt)}`
    } else {
      return formatTime(task.createdAt)
    }
  }

  if (tasks.length === 0) {
    return (
      <Card className="h-full glass-effect card-shadow flex flex-col">
        <CardHeader className="flex-shrink-0">
          <CardTitle className="text-lg font-bold gradient-text flex items-center">
            <ClipboardList className="text-orange-600 mr-2 h-5 w-5" />
            任务列表
          </CardTitle>
          <p className="text-gray-500 text-xs">支持同时运行多个生成任务</p>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center">
          <div className="text-center text-gray-500 py-12">
            <ClipboardList className="h-12 w-12 mx-auto mb-3 text-gray-400" />
            <p className="text-sm">暂无任务</p>
            <p className="text-xs text-gray-400 mt-1">创建新任务开始生成图片</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="h-full glass-effect card-shadow flex flex-col">
      <CardHeader className="flex-shrink-0">
        <CardTitle className="text-lg font-bold gradient-text flex items-center">
          <ClipboardList className="text-orange-600 mr-2 h-5 w-5" />
          任务列表
          <span className="ml-2 text-sm text-gray-500">({tasks.length})</span>
        </CardTitle>
        <p className="text-gray-500 text-xs">支持同时运行多个生成任务</p>
      </CardHeader>

      <CardContent className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3 min-h-0">
        {tasks.map((task) => (
          <div
            key={task.id}
            onClick={() => handleTaskClick(task.id)}
            className={`
              p-4 border rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md
              ${selectedTaskId === task.id 
                ? 'border-orange-500 bg-orange-50 ring-2 ring-orange-200' 
                : 'border-gray-200 hover:border-gray-300 bg-white'
              }
            `}
          >
            {/* 任务头部 */}
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center space-x-2 flex-1">
                {getStatusBadge(task.status)}
                <span className="text-xs text-gray-500">
                  {getTaskTime(task)}
                </span>
              </div>
              
              {/* 操作按钮 */}
              <div className="flex items-center space-x-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleApplyPrompt(task.prompt)
                  }}
                  className="h-6 px-2 text-xs text-green-600 hover:text-green-700"
                  title="应用提示词"
                >
                  <ArrowRight className="h-3 w-3 mr-1" />
                  应用
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleCopyPrompt(task.prompt)
                  }}
                  className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600"
                  title="复制提示词"
                >
                  <Copy className="h-3 w-3" />
                </Button>

                {task.status === 'failed' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      retryTask(task.id)
                    }}
                    className="h-6 w-6 p-0 text-blue-400 hover:text-blue-600"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </Button>
                )}

                {(task.status === 'running' || task.status === 'queued') && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      cancelTask(task.id)
                    }}
                    className="h-6 w-6 p-0 text-yellow-400 hover:text-yellow-600"
                  >
                    <Pause className="h-3 w-3" />
                  </Button>
                )}

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    deleteTask(task.id)
                  }}
                  className="h-6 w-6 p-0 text-red-400 hover:text-red-600"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>

            {/* 提示词 */}
            <p className="text-sm text-gray-700 line-clamp-2 mb-2">
              {task.prompt}
            </p>

            {/* 任务参数 */}
            <div className="flex items-center space-x-4 text-xs text-gray-500">
              <span>{task.size}</span>
              <span>{task.quality}</span>
              <span>{task.count}张</span>
              {task.referenceImages && task.referenceImages.length > 0 && (
                <span className="flex items-center">
                  <span className="w-2 h-2 bg-purple-400 rounded-full mr-1"></span>
                  {task.referenceImages.length}个参考图
                </span>
              )}
            </div>

            {/* 进度条 */}
            {getProgressDisplay(task)}

            {/* 错误信息 */}
            {task.status === 'failed' && task.error && (
              <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-600">
                {task.error}
              </div>
            )}

            {/* 结果数量 */}
            {task.status === 'completed' && task.results && (
              <div className="mt-2 text-xs text-green-600">
                生成了 {task.results.length} 张图片
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  )
}