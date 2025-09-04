import { Task, Template, TemplateCategory, AppSettings, STORAGE_KEYS } from '../types'
import { BUILTIN_TEMPLATES, BUILTIN_CATEGORIES } from '../data/builtinTemplates'

// 通用存储类
export class Storage {
  // 获取数据
  static get<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : null
    } catch (error) {
      console.error(`读取存储失败 [${key}]:`, error)
      return null
    }
  }

  // 设置数据
  static set<T>(key: string, value: T): boolean {
    try {
      localStorage.setItem(key, JSON.stringify(value))
      return true
    } catch (error) {
      console.error(`存储数据失败 [${key}]:`, error)
      return false
    }
  }

  // 删除数据
  static remove(key: string): boolean {
    try {
      localStorage.removeItem(key)
      return true
    } catch (error) {
      console.error(`删除存储失败 [${key}]:`, error)
      return false
    }
  }

  // 清空所有数据
  static clear(): boolean {
    try {
      localStorage.clear()
      return true
    } catch (error) {
      console.error('清空存储失败:', error)
      return false
    }
  }

  // 获取存储大小
  static getSize(): number {
    let total = 0
    for (const key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        total += localStorage[key].length + key.length
      }
    }
    return total
  }
}

// 任务存储管理
export class TaskStorage {
  private static readonly MAX_TASKS = 50 // 最大任务数量限制
  private static readonly MAX_COMPLETED_TASKS = 20 // 最大已完成任务数量

  // 获取所有任务
  static getTasks(): Task[] {
    return Storage.get<Task[]>(STORAGE_KEYS.TASKS) || []
  }

  // 立即清理存储（用于解决当前存储限制问题）
  static forceCleanup(): boolean {
    try {
      const tasks = this.getTasks()
      console.log(`开始清理存储，当前任务数: ${tasks.length}`)
      
      // 只保留最近的少量任务
      const recentTasks = tasks
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, 10) // 只保留最近10个任务
      
      console.log(`清理后任务数: ${recentTasks.length}`)
      return Storage.set(STORAGE_KEYS.TASKS, recentTasks)
    } catch (error) {
      console.error('强制清理失败:', error)
      // 如果还是失败，尝试完全清空
      try {
        Storage.remove(STORAGE_KEYS.TASKS)
        return true
      } catch {
        return false
      }
    }
  }

  // 保存任务（带存储优化）
  static saveTasks(tasks: Task[]): boolean {
    // 清理过多任务，优先保留运行中和最近的任务
    const cleanedTasks = this.cleanupTasks(tasks)
    // 优化任务数据大小
    const optimizedTasks = this.optimizeTasksForStorage(cleanedTasks)
    
    // 尝试保存
    const success = Storage.set(STORAGE_KEYS.TASKS, optimizedTasks)
    
    // 如果存储失败，尝试强制清理后重试
    if (!success) {
      console.log('任务存储失败，尝试强制清理...')
      if (this.forceCleanup()) {
        console.log('强制清理成功，重新保存当前任务...')
        // 重新获取并保存当前任务（可能数量更少）
        const currentTasks = this.cleanupTasks(tasks).slice(0, 5) // 只保留最近5个
        return Storage.set(STORAGE_KEYS.TASKS, this.optimizeTasksForStorage(currentTasks))
      }
    }
    
    return success
  }

  // 添加任务
  static addTask(task: Task): boolean {
    const tasks = this.getTasks()
    tasks.unshift(task) // 新任务添加到开头
    return this.saveTasks(tasks)
  }

  // 清理任务数据
  private static cleanupTasks(tasks: Task[]): Task[] {
    if (tasks.length <= this.MAX_TASKS) {
      return tasks
    }

    // 分类任务
    const runningTasks = tasks.filter(t => t.status === 'running' || t.status === 'queued' || t.status === 'pending')
    const completedTasks = tasks.filter(t => t.status === 'completed')
    const failedTasks = tasks.filter(t => t.status === 'failed' || t.status === 'cancelled')

    // 构建最终任务列表
    let result: Task[] = []
    
    // 保留所有运行中的任务
    result.push(...runningTasks)
    
    // 保留最近的已完成任务
    result.push(...completedTasks.slice(0, this.MAX_COMPLETED_TASKS))
    
    // 如果还有空间，保留一些失败的任务
    const remainingSpace = this.MAX_TASKS - result.length
    if (remainingSpace > 0) {
      result.push(...failedTasks.slice(0, remainingSpace))
    }

    // 按创建时间排序
    return result.sort((a, b) => b.createdAt - a.createdAt)
  }

  // 优化任务数据以减少存储空间
  private static optimizeTasksForStorage(tasks: Task[]): Task[] {
    return tasks.map(task => {
      // 对于所有任务，移除File对象但保留预览和URL
      return {
        ...task,
        // referenceImages现在已经是URL，不需要优化
        referenceImages: task.referenceImages,
        // 保留uploadedImages的预览和URL，移除file对象
        uploadedImages: task.uploadedImages?.map(img => ({
          ...img,
          file: null, // 移除File对象以减少存储
          preview: img.preview, // 保留预览图用于展示
          url: img.url // 保留上传后的URL
        }))
      }
    })
  }

  // 更新任务
  static updateTask(taskId: string, updates: Partial<Task>): boolean {
    const tasks = this.getTasks()
    const index = tasks.findIndex(t => t.id === taskId)
    
    if (index !== -1) {
      tasks[index] = { ...tasks[index], ...updates }
      return this.saveTasks(tasks)
    }
    
    return false
  }

  // 删除任务
  static deleteTask(taskId: string): boolean {
    const tasks = this.getTasks().filter(t => t.id !== taskId)
    return this.saveTasks(tasks)
  }

  // 获取单个任务
  static getTask(taskId: string): Task | null {
    const tasks = this.getTasks()
    return tasks.find(t => t.id === taskId) || null
  }

  // 清理完成的任务
  static clearCompletedTasks(): boolean {
    const tasks = this.getTasks().filter(t => 
      t.status !== 'completed' && t.status !== 'failed'
    )
    return this.saveTasks(tasks)
  }

  // 获取任务统计
  static getTaskStats() {
    const tasks = this.getTasks()
    return {
      total: tasks.length,
      running: tasks.filter(t => t.status === 'running').length,
      queued: tasks.filter(t => t.status === 'queued').length,
      completed: tasks.filter(t => t.status === 'completed').length,
      failed: tasks.filter(t => t.status === 'failed').length
    }
  }
}

// 模板存储管理
export class TemplateStorage {
  // 获取所有模板（包括内置模板）
  static getTemplates(): Template[] {
    const userTemplates = Storage.get<Template[]>(STORAGE_KEYS.TEMPLATES) || []
    return [...BUILTIN_TEMPLATES, ...userTemplates]
  }

  // 保存模板
  static saveTemplates(templates: Template[]): boolean {
    return Storage.set(STORAGE_KEYS.TEMPLATES, templates)
  }

  // 添加模板
  static addTemplate(template: Template): boolean {
    const templates = this.getTemplates()
    templates.push(template)
    return this.saveTemplates(templates)
  }

  // 更新模板
  static updateTemplate(templateId: string, updates: Partial<Template>): boolean {
    const templates = this.getTemplates()
    const index = templates.findIndex(t => t.id === templateId)
    
    if (index !== -1) {
      templates[index] = { ...templates[index], ...updates, updatedAt: Date.now() }
      return this.saveTemplates(templates)
    }
    
    return false
  }

  // 删除模板
  static deleteTemplate(templateId: string): boolean {
    const templates = this.getTemplates().filter(t => t.id !== templateId)
    return this.saveTemplates(templates)
  }

  // 根据分类获取模板
  static getTemplatesByCategory(category: string): Template[] {
    const templates = this.getTemplates()
    return category === 'all' 
      ? templates 
      : templates.filter(t => t.category === category)
  }

  // 搜索模板
  static searchTemplates(query: string): Template[] {
    const templates = this.getTemplates()
    const lowerQuery = query.toLowerCase()
    return templates.filter(t => 
      t.name.toLowerCase().includes(lowerQuery) ||
      t.content.toLowerCase().includes(lowerQuery)
    )
  }

  // 获取随机模板
  static getRandomTemplate(): Template | null {
    const templates = this.getTemplates()
    return templates.length > 0 
      ? templates[Math.floor(Math.random() * templates.length)]
      : null
  }
}

// 分类存储管理
export class CategoryStorage {
  // 获取所有分类（包括内置分类）
  static getCategories(): TemplateCategory[] {
    const userCategories = Storage.get<TemplateCategory[]>(STORAGE_KEYS.CATEGORIES) || []
    // 合并分类并去重，用户分类覆盖内置分类
    const allCategories = [...BUILTIN_CATEGORIES]
    
    userCategories.forEach(userCategory => {
      const existingIndex = allCategories.findIndex(c => c.id === userCategory.id)
      if (existingIndex !== -1) {
        // 如果已存在相同ID，替换为用户分类
        allCategories[existingIndex] = userCategory
      } else {
        // 添加新的用户分类
        allCategories.push(userCategory)
      }
    })
    
    return allCategories
  }

  // 保存分类
  static saveCategories(categories: TemplateCategory[]): boolean {
    return Storage.set(STORAGE_KEYS.CATEGORIES, categories)
  }

  // 添加分类
  static addCategory(category: TemplateCategory): boolean {
    const userCategories = Storage.get<TemplateCategory[]>(STORAGE_KEYS.CATEGORIES) || []
    const allCategories = this.getCategories()
    
    // 检查是否已存在相同ID的分类
    if (allCategories.some(c => c.id === category.id)) {
      console.warn(`分类ID "${category.id}" 已存在，跳过添加`)
      return false
    }
    
    // 只添加到用户分类中
    userCategories.push(category)
    return Storage.set(STORAGE_KEYS.CATEGORIES, userCategories)
  }

  // 更新分类
  static updateCategory(categoryId: string, updates: Partial<TemplateCategory>): boolean {
    const categories = this.getCategories()
    const index = categories.findIndex(c => c.id === categoryId)
    
    if (index !== -1) {
      categories[index] = { ...categories[index], ...updates }
      return this.saveCategories(categories)
    }
    
    return false
  }

  // 删除分类
  static deleteCategory(categoryId: string): boolean {
    const categories = this.getCategories().filter(c => c.id !== categoryId)
    return this.saveCategories(categories)
  }

  // 初始化默认分类
  static initializeDefaultCategories(): boolean {
    // 清理可能的重复分类
    this.cleanupDuplicateCategories()
    return true
  }

  // 清理重复的分类
  private static cleanupDuplicateCategories(): void {
    try {
      const userCategories = Storage.get<TemplateCategory[]>(STORAGE_KEYS.CATEGORIES) || []
      const builtinIds = BUILTIN_CATEGORIES.map(c => c.id)
      
      // 过滤掉与内置分类ID重复的用户分类
      const cleanedUserCategories = userCategories.filter(category => {
        if (builtinIds.includes(category.id)) {
          console.log(`清理重复分类: ${category.id}`)
          return false
        }
        return true
      })
      
      // 如果有变化，保存清理后的分类
      if (cleanedUserCategories.length !== userCategories.length) {
        Storage.set(STORAGE_KEYS.CATEGORIES, cleanedUserCategories)
        console.log(`已清理 ${userCategories.length - cleanedUserCategories.length} 个重复分类`)
      }
    } catch (error) {
      console.error('清理重复分类失败:', error)
    }
  }
}

// 设置存储管理
export class SettingsStorage {
  // 获取设置
  static getSettings(): AppSettings {
    return Storage.get<AppSettings>(STORAGE_KEYS.SETTINGS) || this.getDefaultSettings()
  }

  // 保存设置
  static saveSettings(settings: AppSettings): boolean {
    return Storage.set(STORAGE_KEYS.SETTINGS, settings)
  }

  // 更新部分设置
  static updateSettings(updates: Partial<AppSettings>): boolean {
    const currentSettings = this.getSettings()
    const newSettings = { ...currentSettings, ...updates }
    return this.saveSettings(newSettings)
  }

  // 获取默认设置
  static getDefaultSettings(): AppSettings {
    return {
      apiBase: 'https://api.gptgod.online/v1',
      apiKey: '',
      pixelpunkKey: '',
      defaultQuality: 'medium',
      defaultSize: '1536x1024',
      defaultCount: 1,
      maxConcurrentTasks: 3
    }
  }

  // 重置设置
  static resetSettings(): boolean {
    return this.saveSettings(this.getDefaultSettings())
  }
}

// 会话存储管理
export class SessionStorage {
  // 保存当前会话状态
  static saveCurrentSession(data: any): boolean {
    return Storage.set(STORAGE_KEYS.CURRENT_SESSION, data)
  }

  // 获取当前会话状态
  static getCurrentSession<T>(): T | null {
    return Storage.get<T>(STORAGE_KEYS.CURRENT_SESSION)
  }

  // 清除会话状态
  static clearCurrentSession(): boolean {
    return Storage.remove(STORAGE_KEYS.CURRENT_SESSION)
  }
}