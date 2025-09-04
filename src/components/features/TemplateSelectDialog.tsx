import React, { useState, useEffect, useCallback } from 'react'
import { Search, X, Eye, Star, Filter } from 'lucide-react'
import { TemplateService } from '../../services/templateService'
import { Template, TemplateCategory, TemplateFilter, TemplateSelectionResult } from '../../types/template'

interface TemplateSelectDialogProps {
  isOpen: boolean
  onClose: () => void
  onApply: (content: string, template: Template) => void
}

export default function TemplateSelectDialog({ isOpen, onClose, onApply }: TemplateSelectDialogProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [sortBy, setSortBy] = useState<'name' | 'usageCount' | 'createdAt' | 'lastUsed'>('usageCount')
  const [templates, setTemplates] = useState<Template[]>([])
  const [categories, setCategories] = useState<TemplateCategory[]>([])
  const [filteredTemplates, setFilteredTemplates] = useState<Template[]>([])
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)

  const templateService = TemplateService.getInstance()

  // 初始化数据
  useEffect(() => {
    if (isOpen) {
      templateService.initialize()
      setCategories(templateService.getCategories())
      setTemplates(templateService.getTemplates())
      setSearchQuery('')
      setSelectedCategory('')
      setSelectedTags([])
      setSelectedTemplate(null)
      setIsPreviewOpen(false)
    }
  }, [isOpen])

  // 应用筛选条件
  useEffect(() => {
    if (!isOpen) return

    const filter: TemplateFilter = {
      searchQuery,
      categoryId: selectedCategory || undefined,
      tags: selectedTags.length > 0 ? selectedTags : undefined,
      sortBy,
      sortOrder: 'desc'
    }

    const filtered = templateService.getFilteredTemplates(filter)
    setFilteredTemplates(filtered)
  }, [searchQuery, selectedCategory, selectedTags, sortBy, templates, isOpen])

  // 处理模板选择
  const handleTemplateSelect = useCallback((template: Template) => {
    setSelectedTemplate(template)
    setIsPreviewOpen(true)
  }, [])

  // 处理模板应用
  const handleTemplateApply = useCallback(() => {
    if (selectedTemplate) {
      templateService.useTemplate(selectedTemplate.id)
      onApply(selectedTemplate.content, selectedTemplate)
      onClose()
    }
  }, [selectedTemplate, onApply, onClose])

  // 获取分类名称
  const getCategoryName = useCallback((categoryId: string) => {
    const category = categories.find(c => c.id === categoryId)
    return category?.name || '未分类'
  }, [categories])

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

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full h-[80vh] flex flex-col">
        {/* 标题栏 */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">🎯 选择模板</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 搜索和筛选区域 */}
        <div className="p-6 border-b space-y-4">
          {/* 搜索框 */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="搜索模板名称、内容或标签..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          {/* 分类筛选 */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory('')}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === ''
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              全部
            </button>
            {categories.map(category => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors flex items-center gap-1 ${
                  selectedCategory === category.id
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span>{category.icon}</span>
                <span>{category.name}</span>
                <span className="text-xs">({category.templateCount})</span>
              </button>
            ))}
          </div>

          {/* 标签筛选和排序 */}
          <div className="flex items-center justify-between">
            <div className="flex flex-wrap gap-2">
              {getAllTags().slice(0, 8).map(tag => (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                    selectedTags.includes(tag)
                      ? 'bg-indigo-100 text-indigo-700'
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
              className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="usageCount">使用频率</option>
              <option value="name">名称</option>
              <option value="createdAt">创建时间</option>
              <option value="lastUsed">最近使用</option>
            </select>
          </div>
        </div>

        {/* 模板列表 */}
        <div className="flex-1 overflow-y-auto p-6 min-h-0">
          {filteredTemplates.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-gray-400 mb-2">📭</div>
              <p className="text-gray-500">没有找到匹配的模板</p>
              <p className="text-sm text-gray-400 mt-1">
                尝试调整搜索条件或创建新模板
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredTemplates.map(template => (
                <div
                  key={template.id}
                  onClick={() => handleTemplateSelect(template)}
                  className="p-4 border border-gray-200 rounded-lg hover:border-indigo-300 hover:bg-orange-50 cursor-pointer transition-all group"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-medium text-gray-900 group-hover:text-indigo-700">
                          {template.name}
                        </h3>
                        <span className="text-xs text-gray-500">
                          {getCategoryName(template.categoryId)}
                        </span>
                        {template.isPublic && (
                          <span className="text-xs bg-green-100 text-green-700 px-1 rounded">
                            公开
                          </span>
                        )}
                      </div>
                      
                      {template.description && (
                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                          {template.description}
                        </p>
                      )}
                      
                      <div className="flex flex-wrap gap-1">
                        {template.tags.slice(0, 3).map(tag => (
                          <span
                            key={tag}
                            className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded"
                          >
                            #{tag}
                          </span>
                        ))}
                        {template.tags.length > 3 && (
                          <span className="text-xs text-gray-400">
                            +{template.tags.length - 3}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 ml-4">
                      <span className="text-xs text-gray-500">
                        👁 {template.usageCount}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleTemplateSelect(template)
                        }}
                        className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-orange-600 transition-all"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 底部操作栏 */}
        <div className="flex items-center justify-between p-4 border-t bg-gray-50">
          <div className="text-sm text-gray-500">
            共找到 {filteredTemplates.length} 个模板
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-3 py-1.5 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm"
            >
              取消
            </button>
            <button
              onClick={handleTemplateApply}
              disabled={!selectedTemplate}
              className={`px-3 py-1.5 rounded-lg transition-colors text-sm ${
                selectedTemplate
                  ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              应用模板
            </button>
            <a
              href="/templates"
              onClick={(e) => {
                e.preventDefault()
                window.location.href = '/templates'
              }}
              className="px-3 py-1.5 text-orange-600 bg-orange-50 border border-orange-200 rounded-lg hover:bg-orange-100 transition-colors text-sm"
            >
              管理模板
            </a>
          </div>
        </div>
      </div>

      {/* 模板预览弹窗 */}
      {isPreviewOpen && selectedTemplate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-900">
                预览模板: {selectedTemplate.name}
              </h3>
              <button
                onClick={() => setIsPreviewOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">模板内容</h4>
                  <div className="bg-gray-50 p-4 rounded-lg border">
                    <pre className="whitespace-pre-wrap text-sm text-gray-700 font-mono">
                      {selectedTemplate.content}
                    </pre>
                  </div>
                </div>

                {selectedTemplate.description && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">描述</h4>
                    <p className="text-gray-600">{selectedTemplate.description}</p>
                  </div>
                )}

                <div>
                  <h4 className="font-medium text-gray-900 mb-2">标签</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedTemplate.tags.map(tag => (
                      <span
                        key={tag}
                        className="text-sm bg-indigo-100 text-indigo-700 px-2 py-1 rounded"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">分类:</span>
                    <span className="ml-2 text-gray-900">
                      {getCategoryName(selectedTemplate.categoryId)}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">使用次数:</span>
                    <span className="ml-2 text-gray-900">
                      {selectedTemplate.usageCount}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">创建时间:</span>
                    <span className="ml-2 text-gray-900">
                      {new Date(selectedTemplate.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">状态:</span>
                    <span className={`ml-2 ${
                      selectedTemplate.isPublic 
                        ? 'text-green-600' 
                        : 'text-gray-600'
                    }`}>
                      {selectedTemplate.isPublic ? '公开' : '私有'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 p-6 border-t">
              <button
                onClick={() => setIsPreviewOpen(false)}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                返回
              </button>
              <button
                onClick={handleTemplateApply}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                应用此模板
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}