// 任务状态类型
export type TaskStatus = 'pending' | 'queued' | 'running' | 'completed' | 'failed' | 'cancelled'

// 图片质量类型
export type ImageQuality = 'low' | 'medium' | 'high'

// 图片尺寸类型
export type ImageSize = '1024x1024' | '1536x1024' | '1024x1536'

// 上传图片类型
export interface UploadedImage {
  id: string
  file: File | null
  preview: string
  url?: string
}

// 任务类型
export interface Task {
  id: string
  prompt: string
  quality: ImageQuality
  size: ImageSize
  count: number
  referenceImages?: string[]
  uploadedImages?: UploadedImage[]
  status: TaskStatus
  createdAt: number
  startedAt?: number
  completedAt?: number
  progress?: number
  results?: TaskResult[]
  error?: string
}

// 任务结果类型
export interface TaskResult {
  id: string
  url: string
  thumbnailUrl?: string
  dimensions?: {
    width: number
    height: number
  }
  fileSize?: number
  revisedPrompt?: string
}

// 模板类型
export interface Template {
  id: string
  name: string
  content: string
  category: string
  createdAt: number
  updatedAt: number
}

// 模板分类类型
export interface TemplateCategory {
  id: string
  name: string
  createdAt: number
}

// 应用设置类型
export interface AppSettings {
  apiBase: string
  apiKey: string
  pixelpunkKey?: string
  defaultQuality: ImageQuality
  defaultSize: ImageSize
  defaultCount: number
  maxConcurrentTasks: number
}

// 存储键类型
export const STORAGE_KEYS = {
  TASKS: 'creative_canvas_tasks',
  SETTINGS: 'creative_canvas_settings',
  TEMPLATES: 'creative_canvas_templates',
  CATEGORIES: 'creative_canvas_categories',
  CURRENT_SESSION: 'creative_canvas_current_session'
} as const

// API 请求类型
export interface GenerateImageRequest {
  prompt: string
  quality: ImageQuality
  size: ImageSize
  count: number
  referenceImages?: string[]
  uploadedImages?: UploadedImage[]
}

// API 响应类型
export interface GenerateImageResponse {
  success: boolean
  data?: TaskResult[]
  error?: string
  taskId: string
}

// 事件类型
export type TaskEvent = 
  | { type: 'task-created'; task: Task }
  | { type: 'task-started'; taskId: string }
  | { type: 'task-progress'; taskId: string; progress: number }
  | { type: 'task-completed'; taskId: string; results: TaskResult[] }
  | { type: 'task-failed'; taskId: string; error: string }
  | { type: 'task-cancelled'; taskId: string }