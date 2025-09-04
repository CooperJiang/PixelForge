import { Task, TaskStatus, TaskResult, GenerateImageRequest, UploadedImage } from '../types'
import { TaskStorage } from '../lib/storage'
import { generateId } from '../lib/utils'

// 简单的EventEmitter实现
class SimpleEventEmitter {
  private events: { [key: string]: Function[] } = {}

  on(event: string, listener: Function) {
    if (!this.events[event]) {
      this.events[event] = []
    }
    this.events[event].push(listener)
  }

  emit(event: string, data?: any) {
    if (this.events[event]) {
      this.events[event].forEach(listener => listener(data))
    }
  }

  off(event: string, listener: Function) {
    if (this.events[event]) {
      this.events[event] = this.events[event].filter(l => l !== listener)
    }
  }
}

// 任务管理器类
export class TaskManager extends SimpleEventEmitter {
  private static instance: TaskManager
  private maxConcurrent = 3
  private runningTasks = new Map<string, AbortController>()
  private taskQueue: string[] = []

  constructor() {
    super()
    this.processQueue()
  }

  // 单例模式
  static getInstance(): TaskManager {
    if (!TaskManager.instance) {
      TaskManager.instance = new TaskManager()
    }
    return TaskManager.instance
  }

  // 创建任务
  async createTask(request: GenerateImageRequest): Promise<Task> {
    // 立即上传参考图片并获取URL
    let finalReferenceImages: string[] = []
    let finalUploadedImages: UploadedImage[] = []

    if (request.uploadedImages && request.uploadedImages.length > 0) {
      try {
        const { ImageService } = await import('./imageService')
        const uploadedUrls = await ImageService.uploadImages(request.uploadedImages)
        finalReferenceImages = uploadedUrls
        
        // 更新uploadedImages，保留预览但添加URL
        finalUploadedImages = request.uploadedImages.map((img, index) => ({
          ...img,
          url: uploadedUrls[index] || img.preview,
          file: null // 移除File对象以减少存储
        }))
      } catch (error) {
        console.warn('上传参考图片失败，使用本地预览:', error)
        finalReferenceImages = request.uploadedImages.map(img => img.preview)
        finalUploadedImages = request.uploadedImages
      }
    }

    const task: Task = {
      id: generateId(),
      prompt: request.prompt,
      quality: request.quality,
      size: request.size,
      count: request.count,
      referenceImages: finalReferenceImages.length > 0 ? finalReferenceImages : undefined,
      uploadedImages: finalUploadedImages.length > 0 ? finalUploadedImages : undefined,
      status: 'pending',
      createdAt: Date.now()
    }

    // 保存任务到存储
    TaskStorage.addTask(task)

    // 发出任务创建事件
    this.emit('task-created', { type: 'task-created', task })

    // 将任务添加到队列
    this.enqueueTask(task.id)

    return task
  }

  // 将任务加入队列
  private enqueueTask(taskId: string) {
    this.taskQueue.push(taskId)
    this.updateTaskStatus(taskId, 'queued')
    this.processQueue()
  }

  // 处理队列
  private async processQueue() {
    // 如果有空闲槽位且队列中有任务
    while (this.runningTasks.size < this.maxConcurrent && this.taskQueue.length > 0) {
      const taskId = this.taskQueue.shift()!
      await this.executeTask(taskId)
    }
  }

  // 执行任务
  private async executeTask(taskId: string) {
    const task = TaskStorage.getTask(taskId)
    if (!task || task.status !== 'queued') return

    // 创建取消控制器
    const controller = new AbortController()
    this.runningTasks.set(taskId, controller)

    try {
      // 更新任务状态
      this.updateTaskStatus(taskId, 'running')
      this.emit('task-started', { type: 'task-started', taskId })

      // 执行图像生成
      const results = await this.generateImages(task, controller.signal)

      // 任务完成
      this.completeTask(taskId, results)

    } catch (error) {
      // 任务失败
      this.failTask(taskId, error instanceof Error ? error.message : '未知错误')
    } finally {
      // 清理运行中的任务记录
      this.runningTasks.delete(taskId)
      // 继续处理队列
      this.processQueue()
    }
  }

  // 生成图像（真实API调用）
  private async generateImages(task: Task, signal: AbortSignal): Promise<TaskResult[]> {
    const { prompt, quality, size, count, referenceImages } = task

    // 检查是否被取消
    if (signal.aborted) {
      throw new Error('任务已取消')
    }

    // 获取设置
    const { SettingsStorage } = await import('../lib/settingsStorage')
    const settings = SettingsStorage.getSettings()
    
    if (!settings.apiKey) {
      throw new Error('请先配置API Key')
    }

    if (!settings.apiBase) {
      throw new Error('请先配置API Base URL')
    }

    // referenceImages 现在已经包含上传后的URL，直接使用

    // 构建请求体
    const requestBody = {
      model: 'gpt-image-1',
      prompt: this.buildApiPrompt(prompt, referenceImages),
      n: count,
      size: size,
      quality: quality === 'high' ? 'hd' : 'standard',
      response_format: 'url'
    }

    // 进度更新
    let progress = 10
    const progressInterval = setInterval(() => {
      if (signal.aborted) {
        clearInterval(progressInterval)
        return
      }
      
      if (progress < 90) {
        progress += Math.random() * 10
        this.updateTaskProgress(task.id, Math.round(progress))
      }
    }, 1500)

    try {
      // 发起API请求
      const response = await fetch(`${settings.apiBase}/images/generations`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${settings.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody),
        signal
      })

      clearInterval(progressInterval)

      if (!response.ok) {
        let errorMessage = `API请求失败 (${response.status})`
        try {
          const errorData = await response.json()
          errorMessage = errorData.error?.message || errorData.msg || errorMessage
        } catch {
          // 忽略解析错误，使用默认错误信息
        }
        throw new Error(errorMessage)
      }

      const data = await response.json()
      
      // 检查响应格式
      if (!data.data || !Array.isArray(data.data)) {
        throw new Error('API响应格式异常')
      }

      // 转换为TaskResult格式
      const results: TaskResult[] = data.data.map((item: any) => ({
        id: generateId(),
        url: item.url || item.revised_prompt,
        thumbnailUrl: item.url || item.revised_prompt,
        dimensions: {
          width: parseInt(size.split('x')[0]),
          height: parseInt(size.split('x')[1])
        },
        fileSize: 0, // API不返回文件大小
        revisedPrompt: item.revised_prompt
      }))

      return results

    } catch (error) {
      clearInterval(progressInterval)
      
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('任务已取消')
      }
      
      throw error
    }
  }

  // 构建API提示词
  private buildApiPrompt(prompt: string, referenceImages?: string[]): string {
    let fullPrompt = prompt

    // 如果有参考图片，将参考图链接拼接到prompt前面
    if (referenceImages && referenceImages.length > 0) {
      const referenceText = referenceImages.map(url => url).join('\n')
      fullPrompt = `${referenceText}\n\n${prompt}`
    }

    return fullPrompt
  }

  // 更新任务状态
  private updateTaskStatus(taskId: string, status: TaskStatus) {
    const updates: Partial<Task> = { status }
    
    if (status === 'running') {
      updates.startedAt = Date.now()
    } else if (status === 'completed' || status === 'failed') {
      updates.completedAt = Date.now()
    }

    TaskStorage.updateTask(taskId, updates)
  }

  // 更新任务进度
  private updateTaskProgress(taskId: string, progress: number) {
    TaskStorage.updateTask(taskId, { progress })
    this.emit('task-progress', { type: 'task-progress', taskId, progress })
  }

  // 完成任务
  private completeTask(taskId: string, results: TaskResult[]) {
    TaskStorage.updateTask(taskId, {
      status: 'completed',
      results,
      progress: 100,
      completedAt: Date.now()
    })

    this.emit('task-completed', { type: 'task-completed', taskId, results })
  }

  // 任务失败
  private failTask(taskId: string, error: string) {
    TaskStorage.updateTask(taskId, {
      status: 'failed',
      error,
      completedAt: Date.now()
    })

    this.emit('task-failed', { type: 'task-failed', taskId, error })
  }

  // 取消任务
  cancelTask(taskId: string): boolean {
    const task = TaskStorage.getTask(taskId)
    if (!task) return false

    // 如果任务正在运行，取消请求
    const controller = this.runningTasks.get(taskId)
    if (controller) {
      controller.abort()
      this.runningTasks.delete(taskId)
    }

    // 从队列中移除
    const queueIndex = this.taskQueue.indexOf(taskId)
    if (queueIndex > -1) {
      this.taskQueue.splice(queueIndex, 1)
    }

    // 更新状态
    TaskStorage.updateTask(taskId, {
      status: 'cancelled',
      completedAt: Date.now()
    })

    this.emit('task-cancelled', { type: 'task-cancelled', taskId })

    // 继续处理队列
    this.processQueue()

    return true
  }

  // 重试任务
  retryTask(taskId: string): boolean {
    const task = TaskStorage.getTask(taskId)
    if (!task || (task.status !== 'failed' && task.status !== 'cancelled')) {
      return false
    }

    // 重置任务状态
    TaskStorage.updateTask(taskId, {
      status: 'pending',
      error: undefined,
      progress: 0,
      startedAt: undefined,
      completedAt: undefined,
      results: undefined
    })

    // 重新加入队列
    this.enqueueTask(taskId)

    return true
  }

  // 删除任务
  deleteTask(taskId: string): boolean {
    // 先取消任务
    this.cancelTask(taskId)
    
    // 从存储中删除
    return TaskStorage.deleteTask(taskId)
  }

  // 暂停所有任务
  pauseAllTasks() {
    // 取消所有运行中的任务
    for (const [taskId, controller] of this.runningTasks) {
      controller.abort()
      this.updateTaskStatus(taskId, 'queued')
    }
    this.runningTasks.clear()
  }

  // 恢复所有任务
  resumeAllTasks() {
    this.processQueue()
  }

  // 清理已完成的任务
  clearCompletedTasks() {
    return TaskStorage.clearCompletedTasks()
  }

  // 获取任务统计信息
  getTaskStats() {
    return TaskStorage.getTaskStats()
  }

  // 获取所有任务
  getAllTasks(): Task[] {
    return TaskStorage.getTasks()
  }

  // 获取单个任务
  getTask(taskId: string): Task | null {
    return TaskStorage.getTask(taskId)
  }
}

// 导出单例实例
export const taskManager = TaskManager.getInstance()