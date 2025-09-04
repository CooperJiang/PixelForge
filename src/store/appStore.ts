import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import { Task, Template, TemplateCategory, AppSettings, ImageQuality, ImageSize } from '../types'
import { TaskStorage, TemplateStorage, CategoryStorage } from '../lib/storage'
import { SettingsStorage } from '../lib/settingsStorage'
import { taskManager } from '../services/taskManager'
import { UploadedImage } from '../services/imageService'
import { getRandomBuiltinTemplate } from '../data/builtinTemplates'

// 应用状态接口
interface AppState {
  // 任务相关
  tasks: Task[]
  selectedTaskId: string | null
  taskStats: {
    total: number
    running: number
    queued: number
    completed: number
    failed: number
  }

  // 表单状态
  prompt: string
  quality: ImageQuality
  size: ImageSize
  count: number
  uploadedImages: UploadedImage[]

  // 模板相关
  templates: Template[]
  categories: TemplateCategory[]
  selectedCategory: string
  templateSearchQuery: string
  isTemplateModalOpen: boolean
  editingTemplate: Template | null

  // 设置
  settings: AppSettings
  isSettingsModalOpen: boolean

  // UI状态
  isGenerating: boolean
  isImagePreviewOpen: boolean
  previewImageUrl: string
  isPaused: boolean

  // Actions
  // 任务相关
  loadTasks: () => void
  selectTask: (taskId: string | null) => void
  createTask: () => void
  cancelTask: (taskId: string) => void
  retryTask: (taskId: string) => void
  deleteTask: (taskId: string) => void
  pauseAllTasks: () => void
  resumeAllTasks: () => void
  clearCompletedTasks: () => void

  // 表单相关
  setPrompt: (prompt: string) => void
  setQuality: (quality: ImageQuality) => void
  setSize: (size: ImageSize) => void
  setCount: (count: number) => void
  setUploadedImages: (images: UploadedImage[]) => void
  addUploadedImage: (image: UploadedImage) => void
  removeUploadedImage: (imageId: string) => void
  clearUploadedImages: () => void

  // 模板相关
  loadTemplates: () => void
  loadCategories: () => void
  setSelectedCategory: (category: string) => void
  setTemplateSearchQuery: (query: string) => void
  openTemplateModal: () => void
  closeTemplateModal: () => void
  setEditingTemplate: (template: Template | null) => void
  saveTemplate: (template: Omit<Template, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateTemplate: (templateId: string, updates: Partial<Template>) => void
  deleteTemplate: (templateId: string) => void
  applyTemplate: (template: Template) => void
  getRandomTemplate: () => void

  // 分类相关
  addCategory: (category: Omit<TemplateCategory, 'id' | 'createdAt'>) => void
  updateCategory: (categoryId: string, updates: Partial<TemplateCategory>) => void
  deleteCategory: (categoryId: string) => void

  // 设置相关
  loadSettings: () => void
  updateSettings: (updates: Partial<AppSettings>) => void
  openSettingsModal: () => void
  closeSettingsModal: () => void

  // UI相关
  setIsGenerating: (isGenerating: boolean) => void
  openImagePreview: (url: string) => void
  closeImagePreview: () => void
  togglePause: () => void
}

// 创建应用状态store
export const useAppStore = create<AppState>()(
  subscribeWithSelector((set, get) => ({
    // 初始状态
    tasks: [],
    selectedTaskId: null,
    taskStats: {
      total: 0,
      running: 0,
      queued: 0,
      completed: 0,
      failed: 0
    },

    prompt: '一只可爱的橘猫坐在窗台上，阳光透过玻璃洒在它身上',
    quality: 'medium',
    size: '1536x1024',
    count: 1,
    uploadedImages: [],

    templates: [],
    categories: [],
    selectedCategory: 'all',
    templateSearchQuery: '',
    isTemplateModalOpen: false,
    editingTemplate: null,

    settings: SettingsStorage.getSettings(),
    isSettingsModalOpen: false,

    isGenerating: false,
    isImagePreviewOpen: false,
    previewImageUrl: '',
    isPaused: false,

    // 任务相关Actions
    loadTasks: () => {
      const tasks = TaskStorage.getTasks()
      const stats = TaskStorage.getTaskStats()
      set({ tasks, taskStats: stats })
    },

    selectTask: (taskId) => {
      set({ selectedTaskId: taskId })
    },

    createTask: async () => {
      const { prompt, quality, size, count, uploadedImages } = get()
      
      if (!prompt.trim()) return

      set({ isGenerating: true })

      try {
        const task = await taskManager.createTask({
          prompt: prompt.trim(),
          quality,
          size,
          count,
          // 传递原始上传图片信息，taskManager会处理上传
          uploadedImages: uploadedImages.length > 0 ? uploadedImages : undefined
        })

        // 更新任务列表和统计
        get().loadTasks()
        
        // 选中新创建的任务
        set({ selectedTaskId: task.id })
        
        // 清空输入框和参考图
        set({ 
          prompt: '', 
          uploadedImages: [] 
        })

      } catch (error) {
        console.error('创建任务失败:', error)
      } finally {
        set({ isGenerating: false })
      }
    },

    cancelTask: (taskId) => {
      taskManager.cancelTask(taskId)
      get().loadTasks()
    },

    retryTask: (taskId) => {
      taskManager.retryTask(taskId)
      get().loadTasks()
    },

    deleteTask: (taskId) => {
      taskManager.deleteTask(taskId)
      const { selectedTaskId } = get()
      if (selectedTaskId === taskId) {
        set({ selectedTaskId: null })
      }
      get().loadTasks()
    },

    pauseAllTasks: () => {
      taskManager.pauseAllTasks()
      set({ isPaused: true })
      get().loadTasks()
    },

    resumeAllTasks: () => {
      taskManager.resumeAllTasks()
      set({ isPaused: false })
      get().loadTasks()
    },

    clearCompletedTasks: () => {
      taskManager.clearCompletedTasks()
      get().loadTasks()
    },

    // 表单相关Actions
    setPrompt: (prompt) => set({ prompt }),
    setQuality: (quality) => set({ quality }),
    setSize: (size) => set({ size }),
    setCount: (count) => set({ count }),
    setUploadedImages: (images) => set({ uploadedImages: images }),
    
    addUploadedImage: (image) => {
      const { uploadedImages } = get()
      set({ uploadedImages: [...uploadedImages, image] })
    },

    removeUploadedImage: (imageId) => {
      const { uploadedImages } = get()
      set({ uploadedImages: uploadedImages.filter(img => img.id !== imageId) })
    },

    clearUploadedImages: () => set({ uploadedImages: [] }),

    // 模板相关Actions
    loadTemplates: () => {
      const templates = TemplateStorage.getTemplates()
      set({ templates })
    },

    loadCategories: () => {
      const categories = CategoryStorage.getCategories()
      set({ categories })
    },

    setSelectedCategory: (category) => set({ selectedCategory: category }),
    setTemplateSearchQuery: (query) => set({ templateSearchQuery: query }),
    openTemplateModal: () => set({ isTemplateModalOpen: true }),
    closeTemplateModal: () => set({ 
      isTemplateModalOpen: false, 
      editingTemplate: null 
    }),

    setEditingTemplate: (template) => set({ editingTemplate: template }),

    saveTemplate: (templateData) => {
      const template: Template = {
        ...templateData,
        id: `tpl_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        createdAt: Date.now(),
        updatedAt: Date.now()
      }

      TemplateStorage.addTemplate(template)
      get().loadTemplates()
    },

    updateTemplate: (templateId, updates) => {
      TemplateStorage.updateTemplate(templateId, updates)
      get().loadTemplates()
      
      // 如果正在编辑这个模板，更新编辑状态
      const { editingTemplate } = get()
      if (editingTemplate?.id === templateId) {
        const updatedTemplate = TemplateStorage.getTemplates().find(t => t.id === templateId)
        if (updatedTemplate) {
          set({ editingTemplate: updatedTemplate })
        }
      }
    },

    deleteTemplate: (templateId) => {
      TemplateStorage.deleteTemplate(templateId)
      get().loadTemplates()
      
      // 如果正在编辑这个模板，清除编辑状态
      const { editingTemplate } = get()
      if (editingTemplate?.id === templateId) {
        set({ editingTemplate: null })
      }
    },

    applyTemplate: (template) => {
      set({ prompt: template.content })
    },

    getRandomTemplate: () => {
      try {
        const randomTemplate = getRandomBuiltinTemplate()
        if (randomTemplate) {
          set({ prompt: randomTemplate.content })
        }
      } catch (error) {
        console.error('获取随机模板失败:', error)
      }
    },

    // 分类相关Actions
    addCategory: (categoryData) => {
      const category: TemplateCategory = {
        ...categoryData,
        id: `cat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        createdAt: Date.now()
      }

      CategoryStorage.addCategory(category)
      get().loadCategories()
    },

    updateCategory: (categoryId, updates) => {
      CategoryStorage.updateCategory(categoryId, updates)
      get().loadCategories()
    },

    deleteCategory: (categoryId) => {
      CategoryStorage.deleteCategory(categoryId)
      get().loadCategories()
      
      // 如果删除的是当前选中的分类，切换到全部
      const { selectedCategory } = get()
      if (selectedCategory === categoryId) {
        set({ selectedCategory: 'all' })
      }
    },

    // 设置相关Actions
    loadSettings: () => {
      const settings = SettingsStorage.getSettings()
      set({ settings })
    },

    updateSettings: (updates) => {
      const { settings } = get()
      const newSettings = { ...settings, ...updates }
      SettingsStorage.saveSettings(newSettings)
      set({ settings: newSettings })
    },

    openSettingsModal: () => set({ isSettingsModalOpen: true }),
    closeSettingsModal: () => set({ isSettingsModalOpen: false }),

    // UI相关Actions
    setIsGenerating: (isGenerating) => set({ isGenerating }),
    openImagePreview: (url) => set({ 
      isImagePreviewOpen: true, 
      previewImageUrl: url 
    }),
    closeImagePreview: () => set({ 
      isImagePreviewOpen: false, 
      previewImageUrl: '' 
    }),

    togglePause: () => {
      const { isPaused } = get()
      if (isPaused) {
        get().resumeAllTasks()
      } else {
        get().pauseAllTasks()
      }
    }
  }))
)

// 初始化数据加载
export const initializeStore = () => {
  const store = useAppStore.getState()
  
  // 检查并清理存储（如果需要）
  try {
    const tasks = TaskStorage.getTasks()
    if (tasks.length > 50) {
      console.log('检测到大量历史任务，自动清理...')
      TaskStorage.forceCleanup()
    }
  } catch (error) {
    console.error('初始化时清理存储失败:', error)
  }
  
  // 加载数据
  store.loadTasks()
  store.loadTemplates()
  store.loadCategories()
  store.loadSettings()

  // 初始化默认分类
  CategoryStorage.initializeDefaultCategories()
  store.loadCategories()

  // 监听任务管理器事件
  taskManager.on('task-created', () => store.loadTasks())
  taskManager.on('task-started', () => store.loadTasks())
  taskManager.on('task-progress', () => store.loadTasks())
  taskManager.on('task-completed', () => store.loadTasks())
  taskManager.on('task-failed', () => store.loadTasks())
  taskManager.on('task-cancelled', () => store.loadTasks())
}