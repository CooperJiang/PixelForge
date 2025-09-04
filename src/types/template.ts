// 模板相关类型定义

// 1. 模板基础结构
export interface Template {
  id: string
  name: string
  content: string
  description?: string
  tags: string[]
  categoryId: string
  authorId?: string
  isPublic: boolean
  usageCount: number
  createdAt: number
  updatedAt: number
  version: number
}

// 2. 分类结构
export interface TemplateCategory {
  id: string
  name: string
  description?: string
  icon?: string
  color?: string
  parentId?: string
  sort: number
  templateCount: number
  createdAt: number
}

// 3. 标签系统
export interface TemplateTag {
  id: string
  name: string
  color?: string
  usageCount: number
}

// 4. 用户模板数据
export interface UserTemplateData {
  id: string
  templateId: string
  userId: string
  isFavorite: boolean
  personalNotes?: string
  customOrder?: number
  lastUsedAt?: number
}

// 5. 模板统计
export interface TemplateStats {
  id: string
  templateId: string
  dailyUsage: number
  weeklyUsage: number
  monthlyUsage: number
  totalUsage: number
  lastUpdated: number
}

// 6. 模板选择相关类型
export interface TemplateFilter {
  categoryId?: string
  tags?: string[]
  searchQuery?: string
  sortBy?: 'name' | 'usageCount' | 'createdAt' | 'lastUsed'
  sortOrder?: 'asc' | 'desc'
  isPublic?: boolean
  isFavorite?: boolean
}

export interface TemplateSelectionResult {
  template: Template
  category: TemplateCategory
  tags: TemplateTag[]
}

// 7. 模板管理相关类型
export interface TemplateCreateRequest {
  name: string
  content: string
  description?: string
  tags: string[]
  categoryId: string
  isPublic: boolean
}

export interface TemplateUpdateRequest {
  name?: string
  content?: string
  description?: string
  tags?: string[]
  categoryId?: string
  isPublic?: boolean
}

export interface CategoryCreateRequest {
  name: string
  description?: string
  icon?: string
  color?: string
  parentId?: string
  sort?: number
}

export interface CategoryUpdateRequest {
  name?: string
  description?: string
  icon?: string
  color?: string
  parentId?: string
  sort?: number
}

// 8. 导入导出类型
export interface TemplateExportData {
  version: string
  exportTime: number
  templates: Template[]
  categories: TemplateCategory[]
  tags: TemplateTag[]
}

// 9. 存储键常量
export const TEMPLATE_STORAGE_KEYS = {
  TEMPLATES: 'creative_canvas_templates_v2',
  CATEGORIES: 'creative_canvas_categories_v2',
  TAGS: 'creative_canvas_template_tags_v2',
  USER_TEMPLATE_DATA: 'creative_canvas_user_template_data',
  TEMPLATE_STATS: 'creative_canvas_template_stats',
  TEMPLATE_CACHE: 'creative_canvas_template_cache'
} as const

// 10. 默认分类
export const DEFAULT_CATEGORIES: Omit<TemplateCategory, 'id' | 'createdAt' | 'templateCount'>[] = [
  {
    name: '人物',
    description: '人物描述相关模板',
    icon: '👤',
    color: '#3B82F6',
    parentId: undefined,
    sort: 1
  },
  {
    name: '场景',
    description: '场景描述相关模板',
    icon: '🌅',
    color: '#10B981',
    parentId: undefined,
    sort: 2
  },
  {
    name: '风格',
    description: '艺术风格相关模板',
    icon: '🎨',
    color: '#F59E0B',
    parentId: undefined,
    sort: 3
  },
  {
    name: '工具',
    description: '实用工具模板',
    icon: '🔧',
    color: '#6B7280',
    parentId: undefined,
    sort: 4
  }
]

// 11. 默认模板
export const DEFAULT_TEMPLATES: Omit<Template, 'id' | 'createdAt' | 'updatedAt' | 'usageCount' | 'version'>[] = [
  {
    name: '基础人物描述',
    content: '请生成一个[年龄]岁的[性别]，[外貌特征]，穿着[服装风格]，表情[表情]，姿态[姿态]。',
    description: '适用于快速生成人物基础信息',
    tags: ['人物', '基础', '常用'],
    categoryId: '', // 将在初始化时设置
    isPublic: true,
    authorId: undefined
  },
  {
    name: '风景场景描述',
    content: '请生成一个[时间]的[场景类型]，[天气条件]，[光线效果]，[主要元素]，背景[背景描述]。',
    description: '适用于各种自然风景生成',
    tags: ['风景', '自然', '户外'],
    categoryId: '', // 将在初始化时设置
    isPublic: true,
    authorId: undefined
  },
  {
    name: '艺术风格转换',
    content: '请将以下内容以[艺术风格]的风格重新描述：[原始描述]。\n\n要求：\n1. 保持核心内容不变\n2. 融入[艺术风格]的典型特征\n3. 语言风格符合[艺术风格]特点',
    description: '将描述转换为特定艺术风格',
    tags: ['风格', '转换', '艺术'],
    categoryId: '', // 将在初始化时设置
    isPublic: true,
    authorId: undefined
  }
]