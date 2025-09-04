import {
  Template,
  TemplateCategory,
  TemplateTag,
  UserTemplateData,
  TemplateFilter,
  TemplateCreateRequest,
  TemplateUpdateRequest,
  CategoryCreateRequest,
  CategoryUpdateRequest,
  TemplateExportData,
  TEMPLATE_STORAGE_KEYS
} from '../types/template'
import { BUILTIN_CATEGORIES, BUILTIN_TEMPLATES } from '../data/builtinTemplates'
import { generateId } from '../lib/utils'

// 模板服务类
export class TemplateService {
  private static instance: TemplateService

  // 单例模式
  static getInstance(): TemplateService {
    if (!TemplateService.instance) {
      TemplateService.instance = new TemplateService()
    }
    return TemplateService.instance
  }

  // 初始化默认数据
  initialize() {
    this.initializeCategories()
    this.initializeTemplates()
    this.migrateOldData()
  }

  // 重置为内置模板（强制重新加载）
  resetToBuiltin() {
    // 清除现有数据
    localStorage.removeItem(TEMPLATE_STORAGE_KEYS.TEMPLATES)
    localStorage.removeItem(TEMPLATE_STORAGE_KEYS.CATEGORIES)
    
    // 重新初始化
    this.initializeCategories()
    this.initializeTemplates()
  }

  // ========== 分类管理 ==========

  // 获取所有分类
  getCategories(): TemplateCategory[] {
    const data = localStorage.getItem(TEMPLATE_STORAGE_KEYS.CATEGORIES)
    return data ? JSON.parse(data) : []
  }

  // 创建分类
  createCategory(request: CategoryCreateRequest): TemplateCategory {
    const categories = this.getCategories()
    const category: TemplateCategory = {
      id: generateId(),
      name: request.name,
      description: request.description,
      icon: request.icon,
      color: request.color,
      parentId: request.parentId,
      sort: request.sort || categories.length + 1,
      templateCount: 0,
      createdAt: Date.now()
    }

    categories.push(category)
    localStorage.setItem(TEMPLATE_STORAGE_KEYS.CATEGORIES, JSON.stringify(categories))
    return category
  }

  // 更新分类
  updateCategory(id: string, request: CategoryUpdateRequest): TemplateCategory | null {
    const categories = this.getCategories()
    const index = categories.findIndex(c => c.id === id)
    
    if (index === -1) return null

    categories[index] = {
      ...categories[index],
      ...request
    }

    localStorage.setItem(TEMPLATE_STORAGE_KEYS.CATEGORIES, JSON.stringify(categories))
    return categories[index]
  }

  // 删除分类
  deleteCategory(id: string): boolean {
    const categories = this.getCategories()
    const index = categories.findIndex(c => c.id === id)
    
    if (index === -1) return false

    // 检查是否有子分类
    const hasChildren = categories.some(c => c.parentId === id)
    if (hasChildren) {
      throw new Error('该分类下还有子分类，无法删除')
    }

    // 检查是否有模板使用此分类
    const templates = this.getTemplates()
    const hasTemplates = templates.some(t => t.categoryId === id)
    if (hasTemplates) {
      throw new Error('该分类下还有模板，无法删除')
    }

    categories.splice(index, 1)
    localStorage.setItem(TEMPLATE_STORAGE_KEYS.CATEGORIES, JSON.stringify(categories))
    return true
  }

  // 获取分类树
  getCategoryTree(): (TemplateCategory & { children?: TemplateCategory[] })[] {
    const categories = this.getCategories()
    const rootCategories = categories.filter(c => !c.parentId)
    
    return rootCategories.map(root => ({
      ...root,
      children: categories.filter(c => c.parentId === root.id)
    }))
  }

  // ========== 模板管理 ==========

  // 获取所有模板
  getTemplates(): Template[] {
    const data = localStorage.getItem(TEMPLATE_STORAGE_KEYS.TEMPLATES)
    return data ? JSON.parse(data) : []
  }

  // 根据筛选条件获取模板
  getFilteredTemplates(filter: TemplateFilter): Template[] {
    let templates = this.getTemplates()

    // 分类筛选
    if (filter.categoryId) {
      templates = templates.filter(t => t.categoryId === filter.categoryId)
    }

    // 标签筛选
    if (filter.tags && filter.tags.length > 0) {
      templates = templates.filter(t => 
        filter.tags!.some(tag => t.tags.includes(tag))
      )
    }

    // 搜索筛选
    if (filter.searchQuery) {
      const query = filter.searchQuery.toLowerCase()
      templates = templates.filter(t =>
        t.name.toLowerCase().includes(query) ||
        t.content.toLowerCase().includes(query) ||
        t.description?.toLowerCase().includes(query) ||
        t.tags.some(tag => tag.toLowerCase().includes(query))
      )
    }

    // 公开/私有筛选
    if (filter.isPublic !== undefined) {
      templates = templates.filter(t => t.isPublic === filter.isPublic)
    }

    // 收藏筛选
    if (filter.isFavorite !== undefined) {
      const userFavorites = this.getUserTemplateData()
        .filter(ud => ud.isFavorite)
        .map(ud => ud.templateId)
      
      templates = templates.filter(t => 
        filter.isFavorite ? userFavorites.includes(t.id) : !userFavorites.includes(t.id)
      )
    }

    // 排序
    if (filter.sortBy) {
      templates.sort((a, b) => {
        let aValue: any, bValue: any
        
        switch (filter.sortBy) {
          case 'name':
            aValue = a.name
            bValue = b.name
            break
          case 'usageCount':
            aValue = a.usageCount
            bValue = b.usageCount
            break
          case 'createdAt':
            aValue = a.createdAt
            bValue = b.createdAt
            break
          case 'lastUsed':
            const userTemplateData = this.getUserTemplateData()
            const aUsed = userTemplateData.find(ud => ud.templateId === a.id)?.lastUsedAt || 0
            const bUsed = userTemplateData.find(ud => ud.templateId === b.id)?.lastUsedAt || 0
            aValue = aUsed
            bValue = bUsed
            break
          default:
            return 0
        }

        if (filter.sortOrder === 'desc') {
          return bValue > aValue ? 1 : bValue < aValue ? -1 : 0
        } else {
          return aValue > bValue ? 1 : aValue < bValue ? -1 : 0
        }
      })
    }

    return templates
  }

  // 创建模板
  createTemplate(request: TemplateCreateRequest): Template {
    const templates = this.getTemplates()
    const template: Template = {
      id: generateId(),
      name: request.name,
      content: request.content,
      description: request.description,
      tags: request.tags,
      categoryId: request.categoryId,
      isPublic: request.isPublic,
      usageCount: 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      version: 1
    }

    templates.push(template)
    localStorage.setItem(TEMPLATE_STORAGE_KEYS.TEMPLATES, JSON.stringify(templates))

    // 更新分类计数
    this.updateCategoryTemplateCount(request.categoryId)

    return template
  }

  // 更新模板
  updateTemplate(id: string, request: TemplateUpdateRequest): Template | null {
    const templates = this.getTemplates()
    const index = templates.findIndex(t => t.id === id)
    
    if (index === -1) return null

    const oldTemplate = templates[index]
    templates[index] = {
      ...templates[index],
      ...request,
      updatedAt: Date.now(),
      version: templates[index].version + 1
    }

    localStorage.setItem(TEMPLATE_STORAGE_KEYS.TEMPLATES, JSON.stringify(templates))

    // 如果分类改变，更新分类计数
    if (request.categoryId && request.categoryId !== oldTemplate.categoryId) {
      this.updateCategoryTemplateCount(oldTemplate.categoryId)
      this.updateCategoryTemplateCount(request.categoryId)
    }

    return templates[index]
  }

  // 删除模板
  deleteTemplate(id: string): boolean {
    const templates = this.getTemplates()
    const index = templates.findIndex(t => t.id === id)
    
    if (index === -1) return false

    const template = templates[index]
    templates.splice(index, 1)
    localStorage.setItem(TEMPLATE_STORAGE_KEYS.TEMPLATES, JSON.stringify(templates))

    // 更新分类计数
    this.updateCategoryTemplateCount(template.categoryId)

    // 删除相关用户数据
    this.deleteUserTemplateDataByTemplateId(id)

    return true
  }

  // 使用模板（增加使用计数）
  useTemplate(id: string): Template | null {
    const template = this.getTemplate(id)
    if (!template) return null

    // this.updateTemplate(id, { usageCount: template.usageCount + 1 })

    // 更新用户使用记录
    const userTemplateData = this.getUserTemplateData()
    const existingData = userTemplateData.find(ud => ud.templateId === id)
    
    if (existingData) {
      existingData.lastUsedAt = Date.now()
    } else {
      userTemplateData.push({
        id: generateId(),
        templateId: id,
        userId: 'default',
        isFavorite: false,
        lastUsedAt: Date.now()
      })
    }

    localStorage.setItem(TEMPLATE_STORAGE_KEYS.USER_TEMPLATE_DATA, JSON.stringify(userTemplateData))

    return this.getTemplate(id)
  }

  // 获取单个模板
  getTemplate(id: string): Template | null {
    const templates = this.getTemplates()
    return templates.find(t => t.id === id) || null
  }

  // ========== 标签管理 ==========

  // 获取所有标签
  getTags(): TemplateTag[] {
    const data = localStorage.getItem(TEMPLATE_STORAGE_KEYS.TAGS)
    return data ? JSON.parse(data) : []
  }

  // 获取或创建标签
  getOrCreateTag(name: string): TemplateTag {
    const tags = this.getTags()
    let tag = tags.find(t => t.name === name)
    
    if (!tag) {
      tag = {
        id: generateId(),
        name,
        usageCount: 0,
        color: this.getRandomTagColor()
      }
      tags.push(tag)
      localStorage.setItem(TEMPLATE_STORAGE_KEYS.TAGS, JSON.stringify(tags))
    }

    return tag
  }

  // 更新标签使用计数
  updateTagUsage(tagName: string, increment: number = 1) {
    const tags = this.getTags()
    const tag = tags.find(t => t.name === tagName)
    
    if (tag) {
      tag.usageCount = Math.max(0, tag.usageCount + increment)
      localStorage.setItem(TEMPLATE_STORAGE_KEYS.TAGS, JSON.stringify(tags))
    }
  }

  // ========== 用户数据管理 ==========

  // 获取用户模板数据
  getUserTemplateData(): UserTemplateData[] {
    const data = localStorage.getItem(TEMPLATE_STORAGE_KEYS.USER_TEMPLATE_DATA)
    return data ? JSON.parse(data) : []
  }

  // 切换收藏状态
  toggleFavorite(templateId: string): boolean {
    const userTemplateData = this.getUserTemplateData()
    const existingData = userTemplateData.find(ud => ud.templateId === templateId)
    
    if (existingData) {
      existingData.isFavorite = !existingData.isFavorite
    } else {
      userTemplateData.push({
        id: generateId(),
        templateId,
        userId: 'default',
        isFavorite: true,
        lastUsedAt: Date.now()
      })
    }

    localStorage.setItem(TEMPLATE_STORAGE_KEYS.USER_TEMPLATE_DATA, JSON.stringify(userTemplateData))
    
    return existingData ? !existingData.isFavorite : true
  }

  // ========== 辅助方法 ==========

  // 更新分类模板计数
  private updateCategoryTemplateCount(categoryId: string) {
    const categories = this.getCategories()
    const templates = this.getTemplates()
    const category = categories.find(c => c.id === categoryId)
    
    if (category) {
      category.templateCount = templates.filter(t => t.categoryId === categoryId).length
      localStorage.setItem(TEMPLATE_STORAGE_KEYS.CATEGORIES, JSON.stringify(categories))
    }
  }

  // 删除模板相关用户数据
  private deleteUserTemplateDataByTemplateId(templateId: string) {
    const userTemplateData = this.getUserTemplateData()
    const filteredData = userTemplateData.filter(ud => ud.templateId !== templateId)
    localStorage.setItem(TEMPLATE_STORAGE_KEYS.USER_TEMPLATE_DATA, JSON.stringify(filteredData))
  }

  // 获取随机标签颜色
  private getRandomTagColor(): string {
    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316']
    return colors[Math.floor(Math.random() * colors.length)]
  }

  // ========== 初始化方法 ==========

  // 初始化默认分类
  private initializeCategories() {
    const existingCategories = this.getCategories()
    if (existingCategories.length > 0) return

    const categories = BUILTIN_CATEGORIES.map(cat => ({
      ...cat,
      templateCount: 0
    }))

    localStorage.setItem(TEMPLATE_STORAGE_KEYS.CATEGORIES, JSON.stringify(categories))
  }

  // 初始化默认模板
  private initializeTemplates() {
    const existingTemplates = this.getTemplates()
    if (existingTemplates.length > 0) return

    const categories = this.getCategories()
    const categoryMap = new Map(categories.map(c => [c.id, c.id]))

    const templates = BUILTIN_TEMPLATES.map(template => {
      const categoryId = template.category
      
      return {
        ...template,
        categoryId,
        usageCount: 0,
        tags: template.tags || [],
        description: template.description || '',
        isPublic: template.isPublic !== undefined ? template.isPublic : true,
        version: 1
      }
    })

    localStorage.setItem(TEMPLATE_STORAGE_KEYS.TEMPLATES, JSON.stringify(templates))

    // 更新分类计数
    categories.forEach(category => {
      this.updateCategoryTemplateCount(category.id)
    })
  }

  
  // 迁移旧数据
  private migrateOldData() {
    // 检查是否有旧版本数据需要迁移
    const oldData = localStorage.getItem('creative_canvas_templates')
    if (!oldData) return

    try {
      const oldTemplates = JSON.parse(oldData)
      if (Array.isArray(oldTemplates) && oldTemplates.length > 0) {
        // 迁移逻辑可以在这里实现
        console.log('发现旧版本模板数据，建议手动迁移到新版本')
      }
    } catch (error) {
      console.error('迁移旧数据失败:', error)
    }
  }

  // ========== 导入导出 ==========

  // 导出模板数据
  exportData(): TemplateExportData {
    return {
      version: '2.0.0',
      exportTime: Date.now(),
      templates: this.getTemplates(),
      categories: this.getCategories(),
      tags: this.getTags()
    }
  }

  // 导入模板数据
  importData(data: TemplateExportData): boolean {
    try {
      // 验证数据格式
      if (!data.version || !data.templates || !data.categories) {
        throw new Error('数据格式不正确')
      }

      // 备份当前数据
      const backup = {
        templates: this.getTemplates(),
        categories: this.getCategories(),
        tags: this.getTags()
      }

      try {
        // 导入新数据
        localStorage.setItem(TEMPLATE_STORAGE_KEYS.TEMPLATES, JSON.stringify(data.templates))
        localStorage.setItem(TEMPLATE_STORAGE_KEYS.CATEGORIES, JSON.stringify(data.categories))
        localStorage.setItem(TEMPLATE_STORAGE_KEYS.TAGS, JSON.stringify(data.tags))

        // 重新计算分类计数
        data.categories.forEach(category => {
          this.updateCategoryTemplateCount(category.id)
        })

        return true
      } catch (error) {
        // 恢复备份
        localStorage.setItem(TEMPLATE_STORAGE_KEYS.TEMPLATES, JSON.stringify(backup.templates))
        localStorage.setItem(TEMPLATE_STORAGE_KEYS.CATEGORIES, JSON.stringify(backup.categories))
        localStorage.setItem(TEMPLATE_STORAGE_KEYS.TAGS, JSON.stringify(backup.tags))
        throw error
      }
    } catch (error) {
      console.error('导入数据失败:', error)
      return false
    }
  }
}