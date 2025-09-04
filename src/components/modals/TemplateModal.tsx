import React, { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Textarea } from '../ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { Badge } from '../ui/badge'
import { useAppStore } from '../../store/appStore'
import { Template } from '../../types'
import { MessageUtils } from '../../lib/utils'
import { isBuiltinTemplate } from '../../data/builtinTemplates'
import { 
  X, 
  Layers, 
  Plus, 
  Edit, 
  Search,
  MousePointer,
  Play,
  Check,
  Save,
  Trash2,
  RotateCcw,
  Folder,
  Tag
} from 'lucide-react'

export const TemplateModal: React.FC = () => {
  const {
    isTemplateModalOpen,
    templates,
    categories,
    selectedCategory,
    templateSearchQuery,
    editingTemplate,
    closeTemplateModal,
    setSelectedCategory,
    setTemplateSearchQuery,
    setEditingTemplate,
    saveTemplate,
    updateTemplate,
    deleteTemplate,
    applyTemplate,
    addCategory
  } = useAppStore()

  const [newCategoryName, setNewCategoryName] = useState('')
  const [showNewCategoryInput, setShowNewCategoryInput] = useState(false)

  // 表单状态
  const [formData, setFormData] = useState({
    name: '',
    category: selectedCategory === 'all' ? categories[0]?.id || '' : selectedCategory,
    content: ''
  })

  // 当编辑模板变化时更新表单
  useEffect(() => {
    if (editingTemplate) {
      setFormData({
        name: editingTemplate.name,
        category: editingTemplate.category,
        content: editingTemplate.content
      })
    } else {
      setFormData({
        name: '',
        category: selectedCategory === 'all' ? categories[0]?.id || '' : selectedCategory,
        content: ''
      })
    }
  }, [editingTemplate, selectedCategory, categories])

  // 过滤模板
  const filteredTemplates = templates.filter(template => {
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory
    const matchesSearch = !templateSearchQuery || 
      template.name.toLowerCase().includes(templateSearchQuery.toLowerCase()) ||
      template.content.toLowerCase().includes(templateSearchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const handleSave = () => {
    if (!formData.name.trim()) {
      MessageUtils.showError('请输入模板名称')
      return
    }

    if (!formData.content.trim()) {
      MessageUtils.showError('请输入模板内容')
      return
    }

    if (editingTemplate) {
      // 检查是否为内置模板
      if (isBuiltinTemplate(editingTemplate.id)) {
        MessageUtils.showError('内置模板不能修改')
        return
      }
      
      updateTemplate(editingTemplate.id, {
        name: formData.name.trim(),
        category: formData.category,
        content: formData.content.trim()
      })
      MessageUtils.showSuccess('模板已更新')
    } else {
      saveTemplate({
        name: formData.name.trim(),
        category: formData.category,
        content: formData.content.trim()
      })
      MessageUtils.showSuccess('模板已保存')
    }

    setEditingTemplate(null)
  }

  const handleDelete = (template: Template) => {
    if (isBuiltinTemplate(template.id)) {
      MessageUtils.showError('内置模板不能删除')
      return
    }

    if (confirm(`确定要删除模板"${template.name}"吗？`)) {
      deleteTemplate(template.id)
      MessageUtils.showSuccess('模板已删除')
      
      if (editingTemplate?.id === template.id) {
        setEditingTemplate(null)
      }
    }
  }

  const handleApply = (template: Template) => {
    applyTemplate(template)
    MessageUtils.showSuccess('模板已应用')
    closeTemplateModal()
  }

  const handleNewCategory = () => {
    if (!newCategoryName.trim()) {
      MessageUtils.showError('请输入分类名称')
      return
    }

    addCategory({ name: newCategoryName.trim() })
    setNewCategoryName('')
    setShowNewCategoryInput(false)
    MessageUtils.showSuccess('分类已添加')
  }

  const getCategoryName = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId)
    return category?.name || categoryId
  }

  return (
    <Dialog open={isTemplateModalOpen} onOpenChange={closeTemplateModal}>
      <DialogContent className="w-full max-w-6xl mx-4 h-[80vh] flex flex-col glass-effect">
        <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4 border-b flex-shrink-0">
          <DialogTitle className="gradient-text flex items-center">
            <Layers className="text-orange-600 mr-3" />
            提示词模板管理
          </DialogTitle>
          <DialogDescription>
            管理和使用AI绘画提示词模板
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 flex min-h-0">
          {/* 左侧：分类和模板列表 */}
          <div className="w-1/2 border-r border-gray-200 flex flex-col min-h-0">
            {/* 分类管理 */}
            <div className="border-b border-gray-200 flex-shrink-0">
              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-gray-800 flex items-center text-sm">
                    <Folder className="text-purple-600 mr-2 h-4 w-4" />
                    模板分类
                  </h4>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowNewCategoryInput(true)}
                    className="text-purple-600 hover:text-purple-800 h-6 w-6 p-0"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="flex flex-wrap gap-2 max-h-20 overflow-y-auto custom-scrollbar">
                  <Badge
                    variant={selectedCategory === 'all' ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => setSelectedCategory('all')}
                  >
                    全部 ({templates.length})
                  </Badge>
                  {categories.map(category => {
                    const count = templates.filter(t => t.category === category.id).length
                    return (
                      <Badge
                        key={category.id}
                        variant={selectedCategory === category.id ? 'default' : 'outline'}
                        className="cursor-pointer"
                        onClick={() => setSelectedCategory(category.id)}
                      >
                        {category.name} ({count})
                      </Badge>
                    )
                  })}
                </div>

                {/* 新建分类输入 */}
                {showNewCategoryInput && (
                  <div className="flex items-center space-x-2 mt-2">
                    <Input
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder="分类名称"
                      className="flex-1 h-8"
                      onKeyPress={(e) => e.key === 'Enter' && handleNewCategory()}
                    />
                    <Button size="sm" onClick={handleNewCategory} className="h-8">
                      <Check className="h-3 w-3" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => {
                        setShowNewCategoryInput(false)
                        setNewCategoryName('')
                      }}
                      className="h-8"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* 模板列表 */}
            <div className="flex flex-col flex-1 min-h-0">
              <div className="p-4 border-b border-gray-200 flex-shrink-0">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-gray-800 flex items-center text-sm">
                    <Tag className="mr-2 h-4 w-4 text-orange-600" />
                    <span>{getCategoryName(selectedCategory)}</span>
                    <span className="ml-2 text-xs text-gray-500">({filteredTemplates.length})</span>
                  </h4>
                  <Button
                    size="sm"
                    onClick={() => setEditingTemplate(null)}
                    className="h-8"
                  >
                    <Plus className="mr-1 h-3 w-3" />
                    新建
                  </Button>
                </div>
                
                <div className="relative">
                  <Input
                    value={templateSearchQuery}
                    onChange={(e) => setTemplateSearchQuery(e.target.value)}
                    placeholder="搜索模板..."
                    className="pl-8 h-8"
                  />
                  <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar min-h-0">
                {filteredTemplates.map(template => (
                  <div
                    key={template.id}
                    onClick={() => setEditingTemplate(template)}
                    className={`
                      p-3 border rounded-lg cursor-pointer transition-colors
                      ${editingTemplate?.id === template.id 
                        ? 'border-indigo-500 bg-indigo-50' 
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }
                    `}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-medium text-sm text-gray-900 line-clamp-1">
                        {template.name}
                      </h5>
                      <div className="flex items-center space-x-1">
                        {isBuiltinTemplate(template.id) && (
                          <Badge variant="secondary" className="text-xs">
                            内置
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <p className="text-xs text-gray-600 line-clamp-2 mb-2">
                      {template.content}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-purple-600">
                        {getCategoryName(template.category)}
                      </span>
                      
                      <div className="flex space-x-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleApply(template)
                          }}
                          className="h-6 px-2 text-xs text-green-600 hover:text-green-700"
                        >
                          应用
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}

                {filteredTemplates.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <Search className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                    <p className="text-sm">没有找到匹配的模板</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 右侧：模板编辑 */}
          <div className="w-1/2 flex flex-col">
            <div className="p-4 border-b border-gray-200 flex-shrink-0">
              <h4 className="font-semibold text-gray-800 flex items-center">
                <Edit className="mr-2 h-4 w-4 text-green-600" />
                模板编辑
              </h4>
            </div>

            <div className="flex-1 p-4 min-h-0">
              {editingTemplate || true ? (
                <div className="h-full flex flex-col space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Tag className="mr-1 h-3 w-3 inline" />
                      模板名称
                    </label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="输入模板名称..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Folder className="mr-1 h-3 w-3 inline" />
                      分类
                    </label>
                    <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="选择分类" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(category => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex-1 flex flex-col">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Edit className="mr-1 h-3 w-3 inline" />
                      提示词内容
                    </label>
                    <Textarea
                      value={formData.content}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                      placeholder="输入提示词内容..."
                      className="flex-1 resize-none"
                    />
                    <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                      <span>支持多行文本，详细描述有助于生成更好的图片</span>
                      <span>{formData.content.length} 字符</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setFormData({ ...formData, content: formData.content })}
                        disabled={!formData.content}
                        className="h-8"
                      >
                        <Play className="mr-1 h-3 w-3" />
                        预览
                      </Button>
                      
                      {editingTemplate && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setFormData({
                            name: editingTemplate.name,
                            category: editingTemplate.category,
                            content: editingTemplate.content
                          })}
                          className="h-8"
                        >
                          <RotateCcw className="mr-1 h-3 w-3" />
                          还原
                        </Button>
                      )}
                    </div>

                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        onClick={handleSave}
                        disabled={!formData.name.trim() || !formData.content.trim()}
                        className="h-8"
                      >
                        <Save className="mr-1 h-3 w-3" />
                        保存
                      </Button>
                      
                      {editingTemplate && !isBuiltinTemplate(editingTemplate.id) && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDelete(editingTemplate)}
                          className="h-8 text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="mr-1 h-3 w-3" />
                          删除
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center text-center text-gray-500">
                  <div>
                    <MousePointer className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                    <p className="text-lg font-medium">选择一个模板进行编辑</p>
                    <p className="text-sm mt-2">或者点击"新建"创建新模板</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}