import React, { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Star, 
  Download, 
  Upload, 
  Settings,
  Eye,
  Tag,
  FolderOpen,
  BarChart3,
  X,
  Save,
  XCircle,
  Sparkles,
  Grid,
  List,
  Filter,
  Heart,
  Copy,
  Calendar,
  TrendingUp,
  Users,
  Crown
} from 'lucide-react'
import { TemplateService } from '../../services/templateService'
import { 
  Template, 
  TemplateCategory, 
  TemplateCreateRequest, 
  TemplateUpdateRequest,
  CategoryCreateRequest,
  CategoryUpdateRequest,
  TemplateExportData
} from '../../types/template'

export default function TemplateManagement() {
  const [templates, setTemplates] = useState<Template[]>([])
  const [categories, setCategories] = useState<TemplateCategory[]>([])
  const [filteredTemplates, setFilteredTemplates] = useState<Template[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [sortBy, setSortBy] = useState<'name' | 'usageCount' | 'createdAt' | 'lastUsed'>('createdAt')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [showCreateTemplate, setShowCreateTemplate] = useState(false)
  const [showEditTemplate, setShowEditTemplate] = useState(false)
  const [showManageCategories, setShowManageCategories] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null)
  const [editingCategory, setEditingCategory] = useState<TemplateCategory | null>(null)

  // 表单状态
  const [templateForm, setTemplateForm] = useState({
    name: '',
    content: '',
    description: '',
    tags: '',
    categoryId: '',
    isPublic: false
  })

  const [categoryForm, setCategoryForm] = useState({
    name: '',
    description: '',
    icon: '',
    color: '#3B82F6'
  })

  const templateService = TemplateService.getInstance()

  // 初始化数据
  useEffect(() => {
    loadData()
  }, [])

  // 加载数据
  const loadData = useCallback(() => {
    templateService.initialize()
    setTemplates(templateService.getTemplates())
    setCategories(templateService.getCategories())
    
    // 设置默认分类
    if (categories.length > 0 && !templateForm.categoryId) {
      setTemplateForm(prev => ({ ...prev, categoryId: categories[0].id }))
    }
  }, [categories.length, templateForm.categoryId])

  // 应用筛选条件
  useEffect(() => {
    const filter = {
      searchQuery,
      categoryId: selectedCategory || undefined,
      tags: selectedTags.length > 0 ? selectedTags : undefined,
      sortBy,
      sortOrder: 'desc' as const
    }

    const filtered = templateService.getFilteredTemplates(filter)
    setFilteredTemplates(filtered)
  }, [searchQuery, selectedCategory, selectedTags, sortBy, templates])

  // 获取所有标签
  const getAllTags = useCallback(() => {
    const tagSet = new Set<string>()
    templates.forEach(template => {
      template.tags.forEach(tag => tagSet.add(tag))
    })
    return Array.from(tagSet)
  }, [templates])

  // 切换标签选择
  const toggleTag = useCallback((tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    )
  }, [])

  // 处理模板创建
  const handleCreateTemplate = useCallback(() => {
    try {
      const request: TemplateCreateRequest = {
        name: templateForm.name,
        content: templateForm.content,
        description: templateForm.description || undefined,
        tags: templateForm.tags.split(',').map(t => t.trim()).filter(Boolean),
        categoryId: templateForm.categoryId,
        isPublic: templateForm.isPublic
      }

      templateService.createTemplate(request)
      loadData()
      setShowCreateTemplate(false)
      resetTemplateForm()
    } catch (error) {
      console.error('创建模板失败:', error)
    }
  }, [templateForm, loadData])

  // 处理模板更新
  const handleUpdateTemplate = useCallback(() => {
    if (!editingTemplate) return

    try {
      const request: TemplateUpdateRequest = {
        name: templateForm.name,
        content: templateForm.content,
        description: templateForm.description || undefined,
        tags: templateForm.tags.split(',').map(t => t.trim()).filter(Boolean),
        categoryId: templateForm.categoryId,
        isPublic: templateForm.isPublic
      }

      templateService.updateTemplate(editingTemplate.id, request)
      loadData()
      setShowEditTemplate(false)
      setEditingTemplate(null)
      resetTemplateForm()
    } catch (error) {
      console.error('更新模板失败:', error)
    }
  }, [templateForm, editingTemplate, loadData])

  // 处理模板删除
  const handleDeleteTemplate = useCallback((templateId: string) => {
    if (window.confirm('确定要删除这个模板吗？此操作不可恢复。')) {
      templateService.deleteTemplate(templateId)
      loadData()
    }
  }, [loadData])

  // 切换收藏状态
  const handleToggleFavorite = useCallback((templateId: string) => {
    templateService.toggleFavorite(templateId)
    loadData()
  }, [loadData])

  // 导出数据
  const handleExport = useCallback(() => {
    const data = templateService.exportData()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `templates-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }, [])

  // 导入数据
  const handleImport = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string)
        if (templateService.importData(data)) {
          loadData()
          alert('数据导入成功！')
        } else {
          alert('数据导入失败，请检查文件格式。')
        }
      } catch (error) {
        alert('文件格式错误，请选择正确的备份文件。')
      }
    }
    reader.readAsText(file)
    event.target.value = '' // 重置文件输入
  }, [loadData])

  // 重置为内置模板
  const handleResetToBuiltin = useCallback(() => {
    if (window.confirm('确定要重置为内置模板吗？这将清除所有现有模板和分类数据。')) {
      templateService.resetToBuiltin()
      loadData()
      alert('已重置为内置模板！')
    }
  }, [loadData])

  // 重置表单
  const resetTemplateForm = useCallback(() => {
    setTemplateForm({
      name: '',
      content: '',
      description: '',
      tags: '',
      categoryId: categories[0]?.id || '',
      isPublic: false
    })
  }, [categories])

  // 编辑模板
  const handleEditTemplate = useCallback((template: Template) => {
    setEditingTemplate(template)
    setTemplateForm({
      name: template.name,
      content: template.content,
      description: template.description || '',
      tags: template.tags.join(', '),
      categoryId: template.categoryId,
      isPublic: template.isPublic
    })
    setShowEditTemplate(true)
  }, [])

  // 获取分类名称
  const getCategoryName = useCallback((categoryId: string) => {
    return categories.find(c => c.id === categoryId)?.name || '未分类'
  }, [categories])

  // 统计信息
  const stats = {
    totalTemplates: templates.length,
    publicTemplates: templates.filter(t => t.isPublic).length,
    totalUsage: templates.reduce((sum, t) => sum + t.usageCount, 0),
    favoriteTemplates: templateService.getUserTemplateData().filter(ud => ud.isFavorite).length
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* 顶部标题栏 */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40 backdrop-blur-lg bg-white/90">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
                  <Sparkles className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                    模板管理中心
                  </h1>
                  <p className="text-sm text-gray-500 mt-0.5">管理和创作您的AI提示词模板</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex items-center bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === 'grid' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'
                  }`}
                >
                  <Grid className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === 'list' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
              
              <button
                onClick={() => setShowCreateTemplate(true)}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl"
              >
                <Plus className="h-4 w-4" />
                新建模板
              </button>
              
              <div className="relative group">
                <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                  <Settings className="h-4 w-4" />
                  更多
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <button
                    onClick={handleExport}
                    className="w-full flex items-center gap-2 px-4 py-2 text-left hover:bg-gray-50 transition-colors rounded-t-lg"
                  >
                    <Download className="h-4 w-4" />
                    导出数据
                  </button>
                  <label className="w-full flex items-center gap-2 px-4 py-2 text-left hover:bg-gray-50 transition-colors cursor-pointer">
                    <Upload className="h-4 w-4" />
                    导入数据
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImport}
                      className="hidden"
                    />
                  </label>
                  <button
                    onClick={() => setShowManageCategories(true)}
                    className="w-full flex items-center gap-2 px-4 py-2 text-left hover:bg-gray-50 transition-colors"
                  >
                    <FolderOpen className="h-4 w-4" />
                    分类管理
                  </button>
                  <button
                    onClick={handleResetToBuiltin}
                    className="w-full flex items-center gap-2 px-4 py-2 text-left hover:bg-gray-50 transition-colors rounded-b-lg text-orange-600"
                  >
                    <Settings className="h-4 w-4" />
                    重置内置模板
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 统计信息 */}
      <div className="px-6 py-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl border border-white/20 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">总模板数</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalTemplates}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <BarChart3 className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>
          <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl border border-white/20 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">公开模板</p>
                <p className="text-2xl font-bold text-gray-900">{stats.publicTemplates}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <Eye className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>
          <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl border border-white/20 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">总使用次数</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalUsage}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>
          <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl border border-white/20 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">收藏模板</p>
                <p className="text-2xl font-bold text-gray-900">{stats.favoriteTemplates}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                <Heart className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 搜索和筛选 */}
      <div className="px-6 py-4">
        <div className="bg-white/80 backdrop-blur-sm rounded-xl border border-white/20 shadow-sm p-6">
          <div className="space-y-4">
            {/* 搜索框 */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="搜索模板名称、内容或标签..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gray-50 focus:bg-white transition-colors"
              />
            </div>

            {/* 分类筛选 */}
            <div className="flex items-center gap-3">
              <Filter className="h-4 w-4 text-gray-500" />
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedCategory('')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    selectedCategory === ''
                      ? 'bg-indigo-100 text-indigo-700 shadow-sm'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  全部
                </button>
                {categories.map(category => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                      selectedCategory === category.id
                        ? 'bg-indigo-100 text-indigo-700 shadow-sm'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <span>{category.icon}</span>
                    <span>{category.name}</span>
                    <span className="text-xs bg-white/50 px-2 py-1 rounded-full">
                      {category.templateCount}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* 标签筛选和排序 */}
            <div className="flex items-center justify-between">
              <div className="flex flex-wrap gap-2">
                {getAllTags().slice(0, 12).map(tag => (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                      selectedTags.includes(tag)
                        ? 'bg-indigo-100 text-indigo-700 shadow-sm'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    #{tag}
                  </button>
                ))}
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gray-50 focus:bg-white transition-colors"
              >
                <option value="createdAt">创建时间</option>
                <option value="name">名称</option>
                <option value="usageCount">使用频率</option>
                <option value="lastUsed">最近使用</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* 模板列表 */}
      <div className="px-6 pb-6">
        {filteredTemplates.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-gray-400 mb-4">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
                <FolderOpen className="h-8 w-8" />
              </div>
            </div>
            <p className="text-gray-500 mb-2 text-lg">没有找到匹配的模板</p>
            <p className="text-sm text-gray-400">
              尝试调整搜索条件或创建新模板
            </p>
          </div>
        ) : (
          <div className={
            viewMode === 'grid' 
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              : "space-y-4"
          }>
            {filteredTemplates.map(template => (
              <div
                key={template.id}
                className={`group relative bg-white/80 backdrop-blur-sm rounded-xl border border-white/20 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden ${
                  viewMode === 'grid' ? '' : 'flex items-center gap-4 p-6'
                }`}
              >
                {/* 卡片图片占位 */}
                <div className={`${
                  viewMode === 'grid' 
                    ? 'h-48 bg-gradient-to-br from-orange-100 to-red-100 relative overflow-hidden'
                    : 'w-32 h-24 bg-gradient-to-br from-orange-100 to-red-100 rounded-lg flex-shrink-0 relative overflow-hidden'
                }`}>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 bg-white/50 rounded-full flex items-center justify-center">
                      <Sparkles className="h-8 w-8 text-indigo-500" />
                    </div>
                  </div>
                  {template.isPublic && (
                    <div className="absolute top-3 right-3 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                      <Eye className="h-3 w-3 text-white" />
                    </div>
                  )}
                </div>

                {/* 卡片内容 */}
                <div className={`p-6 ${viewMode === 'grid' ? '' : 'flex-1'}`}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1 group-hover:text-orange-600 transition-colors">
                        {template.name}
                      </h3>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="px-2 py-1 text-xs rounded-full bg-indigo-100 text-indigo-700">
                          {getCategoryName(template.categoryId)}
                        </span>
                        {template.isPublic && (
                          <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-700">
                            公开
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {template.description && (
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                      {template.description}
                    </p>
                  )}

                  <div className="bg-gray-50 rounded-lg p-3 mb-3">
                    <pre className="whitespace-pre-wrap text-xs text-gray-700 font-mono line-clamp-3">
                      {template.content}
                    </pre>
                  </div>

                  {template.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {template.tags.slice(0, 3).map(tag => (
                        <span
                          key={tag}
                          className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full"
                        >
                          #{tag}
                        </span>
                      ))}
                      {template.tags.length > 3 && (
                        <span className="text-xs text-gray-500">
                          +{template.tags.length - 3}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        {template.usageCount}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(template.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                      v{template.version}
                    </span>
                  </div>
                </div>

                {/* 悬停操作按钮 */}
                <div className={`absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${
                  viewMode === 'grid' ? '' : 'static opacity-100 flex-row gap-2'
                }`}>
                  <button
                    onClick={() => handleToggleFavorite(template.id)}
                    className="w-8 h-8 bg-white/90 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-yellow-100 hover:text-yellow-600 transition-colors shadow-sm"
                    title="收藏"
                  >
                    <Heart className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleEditTemplate(template)}
                    className="w-8 h-8 bg-white/90 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-blue-100 hover:text-blue-600 transition-colors shadow-sm"
                    title="编辑"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteTemplate(template.id)}
                    className="w-8 h-8 bg-white/90 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-red-100 hover:text-red-600 transition-colors shadow-sm"
                    title="删除"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 创建模板弹窗 */}
      {showCreateTemplate && (
        <TemplateFormDialog
          title="创建模板"
          form={templateForm}
          categories={categories}
          onChange={setTemplateForm}
          onSave={handleCreateTemplate}
          onCancel={() => {
            setShowCreateTemplate(false)
            resetTemplateForm()
          }}
        />
      )}

      {/* 编辑模板弹窗 */}
      {showEditTemplate && editingTemplate && (
        <TemplateFormDialog
          title="编辑模板"
          form={templateForm}
          categories={categories}
          onChange={setTemplateForm}
          onSave={handleUpdateTemplate}
          onCancel={() => {
            setShowEditTemplate(false)
            setEditingTemplate(null)
            resetTemplateForm()
          }}
        />
      )}

      {/* 分类管理弹窗 */}
      {showManageCategories && (
        <CategoryManagementDialog
          categories={categories}
          onClose={() => setShowManageCategories(false)}
          onSave={loadData}
        />
      )}
    </div>
  )
}

// 模板表单弹窗组件
interface TemplateFormDialogProps {
  title: string
  form: {
    name: string
    content: string
    description: string
    tags: string
    categoryId: string
    isPublic: boolean
  }
  categories: TemplateCategory[]
  onChange: (form: any) => void
  onSave: () => void
  onCancel: () => void
}

function TemplateFormDialog({ title, form, categories, onChange, onSave, onCancel }: TemplateFormDialogProps) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col border border-gray-200">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <h2 className="text-xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
              {title}
            </h2>
          </div>
          <button 
            onClick={onCancel} 
            className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center transition-colors"
          >
            <X className="h-4 w-4 text-gray-600" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              模板名称
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => onChange({ ...form, name: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gray-50 focus:bg-white transition-colors"
              placeholder="输入模板名称"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              分类
            </label>
            <select
              value={form.categoryId}
              onChange={(e) => onChange({ ...form, categoryId: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gray-50 focus:bg-white transition-colors"
            >
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.icon} {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              模板内容
            </label>
            <textarea
              value={form.content}
              onChange={(e) => onChange({ ...form, content: e.target.value })}
              rows={8}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gray-50 focus:bg-white transition-colors font-mono text-sm resize-none"
              placeholder="输入模板内容..."
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              描述
            </label>
            <textarea
              value={form.description}
              onChange={(e) => onChange({ ...form, description: e.target.value })}
              rows={3}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gray-50 focus:bg-white transition-colors resize-none"
              placeholder="输入模板描述（可选）"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              标签
            </label>
            <input
              type="text"
              value={form.tags}
              onChange={(e) => onChange({ ...form, tags: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gray-50 focus:bg-white transition-colors"
              placeholder="输入标签，用逗号分隔"
            />
          </div>

          <div className="flex items-center p-4 bg-gray-50 rounded-xl">
            <input
              type="checkbox"
              id="isPublic"
              checked={form.isPublic}
              onChange={(e) => onChange({ ...form, isPublic: e.target.checked })}
              className="h-4 w-4 text-orange-600 focus:ring-indigo-500 border-gray-300 rounded"
            />
            <label htmlFor="isPublic" className="ml-3 block text-sm font-medium text-gray-900">
              公开模板
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-3 p-6 border-t border-gray-100">
          <button
            onClick={onCancel}
            className="px-6 py-3 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium transition-colors"
          >
            取消
          </button>
          <button
            onClick={onSave}
            disabled={!form.name || !form.content}
            className={`px-6 py-3 rounded-xl font-medium transition-all ${
              form.name && form.content
                ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white hover:from-indigo-600 hover:to-purple-700 shadow-lg hover:shadow-xl'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            保存模板
          </button>
        </div>
      </div>
    </div>
  )
}

// 分类管理弹窗组件
interface CategoryManagementDialogProps {
  categories: TemplateCategory[]
  onClose: () => void
  onSave: () => void
}

function CategoryManagementDialog({ categories, onClose, onSave }: CategoryManagementDialogProps) {
  const [showCreateCategory, setShowCreateCategory] = useState(false)
  const [editingCategory, setEditingCategory] = useState<TemplateCategory | null>(null)
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    description: '',
    icon: '',
    color: '#3B82F6'
  })

  const templateService = TemplateService.getInstance()

  const handleCreateCategory = () => {
    templateService.createCategory(categoryForm)
    onSave()
    setShowCreateCategory(false)
    setCategoryForm({ name: '', description: '', icon: '', color: '#3B82F6' })
  }

  const handleUpdateCategory = () => {
    if (!editingCategory) return
    templateService.updateCategory(editingCategory.id, categoryForm)
    onSave()
    setEditingCategory(null)
    setCategoryForm({ name: '', description: '', icon: '', color: '#3B82F6' })
  }

  const handleDeleteCategory = (categoryId: string) => {
    try {
      templateService.deleteCategory(categoryId)
      onSave()
    } catch (error) {
      alert(error instanceof Error ? error.message : '删除失败')
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">分类管理</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-medium text-gray-900">分类列表</h3>
            <button
              onClick={() => setShowCreateCategory(true)}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              新建分类
            </button>
          </div>

          <div className="grid gap-4">
            {categories.map(category => (
              <div key={category.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="text-2xl">{category.icon}</div>
                  <div>
                    <h4 className="font-medium text-gray-900">{category.name}</h4>
                    <p className="text-sm text-gray-600">{category.description}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {category.templateCount} 个模板
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setEditingCategory(category)
                      setCategoryForm({
                        name: category.name,
                        description: category.description || '',
                        icon: category.icon || '',
                        color: category.color || '#3B82F6'
                      })
                    }}
                    className="p-2 text-gray-400 hover:text-blue-600"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteCategory(category.id)}
                    className="p-2 text-gray-400 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 创建分类弹窗 */}
        {showCreateCategory && (
          <CategoryFormDialog
            title="创建分类"
            form={categoryForm}
            onChange={setCategoryForm}
            onSave={handleCreateCategory}
            onCancel={() => setShowCreateCategory(false)}
          />
        )}

        {/* 编辑分类弹窗 */}
        {editingCategory && (
          <CategoryFormDialog
            title="编辑分类"
            form={categoryForm}
            onChange={setCategoryForm}
            onSave={handleUpdateCategory}
            onCancel={() => setEditingCategory(null)}
          />
        )}
      </div>
    </div>
  )
}

// 分类表单弹窗组件
interface CategoryFormDialogProps {
  title: string
  form: {
    name: string
    description: string
    icon: string
    color: string
  }
  onChange: (form: any) => void
  onSave: () => void
  onCancel: () => void
}

function CategoryFormDialog({ title, form, onChange, onSave, onCancel }: CategoryFormDialogProps) {
  const iconOptions = ['🎨', '👤', '🌅', '🏢', '🚗', '🔧', '📚', '🎭', '🌟', '🎪', '🎯', '🎲']

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
          <button onClick={onCancel} className="text-gray-400 hover:text-gray-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              分类名称
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => onChange({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="输入分类名称"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              图标
            </label>
            <div className="grid grid-cols-8 gap-2">
              {iconOptions.map(icon => (
                <button
                  key={icon}
                  onClick={() => onChange({ ...form, icon })}
                  className={`p-2 text-xl rounded-lg border-2 transition-colors ${
                    form.icon === icon
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              颜色
            </label>
            <input
              type="color"
              value={form.color}
              onChange={(e) => onChange({ ...form, color: e.target.value })}
              className="w-full h-10 rounded-lg border border-gray-300 cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              描述
            </label>
            <textarea
              value={form.description}
              onChange={(e) => onChange({ ...form, description: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="输入分类描述"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 p-6 border-t">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            取消
          </button>
          <button
            onClick={onSave}
            disabled={!form.name}
            className={`px-4 py-2 rounded-lg ${
              form.name
                ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            保存
          </button>
        </div>
      </div>
    </div>
  )
}