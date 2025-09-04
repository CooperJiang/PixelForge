import React, { useRef, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Button } from '../ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { RadioGroup, RadioGroupItem } from '../ui/radio-group'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip'
import { ImageInputTextarea } from '../ui/ImageInputTextarea'
import { useAppStore } from '../../store/appStore'
import { ImageService } from '../../services/imageService'
import { MessageUtils } from '../../lib/utils'
import { ImageSize } from '../../types'
import TemplateSelectDialog from './TemplateSelectDialog'

import { 
  Sliders, 
  Layers, 
  Shuffle, 
  PenTool,
  Expand,
  Gem,
  Sparkles,
  Upload,
  Image as ImageIcon
} from 'lucide-react'

export const ControlPanel: React.FC = () => {
  const {
    prompt,
    quality,
    size,
    count,
    uploadedImages,
    isGenerating,
    setPrompt,
    setQuality,
    setSize,
    setCount,
    addUploadedImage,
    removeUploadedImage,
    createTask,
    getRandomTemplate
  } = useAppStore()

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [showTemplateDialog, setShowTemplateDialog] = useState(false)

  // 处理表单提交
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!prompt.trim()) {
      MessageUtils.showError('请输入描述文字')
      return
    }
    createTask()
  }

  // 处理图片上传
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    try {
      const { success, errors } = await ImageService.handleImageUpload(files, uploadedImages)
      
      // 添加成功上传的图片
      success.forEach(image => {
        addUploadedImage(image)
      })

      // 显示错误信息
      if (errors.length > 0) {
        errors.forEach(error => MessageUtils.showError(error))
      }

      if (success.length > 0) {
        MessageUtils.showSuccess(`成功上传 ${success.length} 张图片`)
      }
    } catch (error) {
      MessageUtils.showError('上传图片失败')
    }

    // 清空input值以便重复选择同一文件
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // 触发图片上传
  const triggerImageUpload = () => {
    fileInputRef.current?.click()
  }

  // 处理粘贴事件
  const handlePaste = async (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const clipboardData = e.clipboardData
    if (!clipboardData) return

    try {
      const { success, errors } = await ImageService.handlePastedImages(clipboardData, uploadedImages)
      
      if (success.length > 0) {
        success.forEach(image => {
          addUploadedImage(image)
        })
        MessageUtils.showSuccess(`成功粘贴 ${success.length} 张图片`)
      }

      if (errors.length > 0) {
        errors.forEach(error => MessageUtils.showError(error))
      }
    } catch (error) {
      console.error('处理粘贴图片失败:', error)
    }
  }

  
  // 随机模板
  const handleRandomTemplate = () => {
    getRandomTemplate()
  }

  // 处理模板应用
  const handleTemplateApply = (content: string) => {
    setPrompt(content)
  }

  return (
    <>
      <Card className="h-full glass-effect card-shadow flex flex-col">
      <CardHeader className="pb-4 flex-shrink-0">
        <CardTitle className="text-xl font-bold gradient-text flex items-center">
          <Sliders className="text-orange-600 mr-2" />
          生成设置
        </CardTitle>
      </CardHeader>

      <CardContent className="flex-1 overflow-y-auto custom-scrollbar p-6 min-h-0">
        <div className="space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* 描述文字输入 */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700 flex items-center">
                <PenTool className="mr-1 h-4 w-4" />
                描述文字
              </label>
              
              <div className="flex items-center space-x-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={triggerImageUpload}
                      className="text-orange-600 hover:text-orange-800"
                    >
                      <Upload className="mr-1 h-3 w-3" />
                      上传图片
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="whitespace-normal text-center">
                    <p>上传参考图片</p>
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowTemplateDialog(true)}
                      className="text-orange-600 hover:text-orange-800"
                    >
                      <Layers className="mr-1 h-3 w-3" />
                      模板库
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="whitespace-normal text-center">
                    <p>模板库</p>
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleRandomTemplate}
                      className="bg-purple-100 hover:bg-purple-200 text-purple-700 font-medium"
                    >
                      <Shuffle className="mr-1 h-4 w-4" />
                      随机模板
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="whitespace-normal text-center">
                    <p>随机选择一个模板</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>
            
            {/* 集成图片的输入框 */}
            <ImageInputTextarea
              value={prompt}
              onChange={setPrompt}
              onImageRemove={removeUploadedImage}
              uploadedImages={uploadedImages}
              placeholder="描述你想要生成的图片... (支持直接粘贴图片作为参考)"
              rows={4}
              onPaste={handlePaste}
            />
            
            {/* 隐藏的文件输入 */}
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleImageUpload}
            />
          </div>

          {/* 图片尺寸 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center">
              <Expand className="mr-1 h-4 w-4" />
              图片尺寸
            </label>
            <RadioGroup value={size} onValueChange={(v) => setSize(v as ImageSize)} className="space-y-2">
              {[
                { value: '1536x1024', label: '横屏 (1536×1024)', desc: '适合风景、全景图' },
                { value: '1024x1024', label: '正方形 (1024×1024)', desc: '经典正方形格式' },
                { value: '1024x1536', label: '竖屏 (1024×1536)', desc: '适合人物、建筑' }
              ].map((option) => (
                <label 
                  key={option.value}
                  htmlFor={`size-${option.value}`}
                  className={`flex items-center space-x-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                    size === option.value 
                      ? 'border-indigo-600 bg-indigo-50' 
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <RadioGroupItem value={option.value} id={`size-${option.value}`} />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900">{option.label}</div>
                    <p className="text-xs text-gray-500 mt-1">{option.desc}</p>
                  </div>
                </label>
              ))}
            </RadioGroup>
          </div>

          {/* 图片质量 */}
          <div>
            <label htmlFor="quality" className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
              <Gem className="mr-1 h-4 w-4" />
              图片质量
            </label>
            <Select value={quality} onValueChange={setQuality}>
              <SelectTrigger>
                <SelectValue placeholder="选择质量" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">低质量</SelectItem>
                <SelectItem value="medium">中等</SelectItem>
                <SelectItem value="high">高质量</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 生成数量 */}
          <div>
            <label htmlFor="count" className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
              <ImageIcon className="mr-1 h-4 w-4" />
              生成数量
            </label>
            <Select value={count.toString()} onValueChange={(value) => setCount(parseInt(value))}>
              <SelectTrigger>
                <SelectValue placeholder="选择数量" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1张</SelectItem>
                <SelectItem value="2">2张</SelectItem>
                <SelectItem value="3">3张</SelectItem>
                <SelectItem value="4">4张</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 生成按钮 */}
          <Button
            type="submit"
            variant="default"
            size="lg"
            disabled={isGenerating || !prompt.trim()}
            className="w-full py-4 text-lg font-semibold transform hover:scale-105 will-change-transform bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700"
          >
            <Sparkles className="mr-2 h-5 w-5" />
            {isGenerating ? '生成中...' : '生成图片'}
          </Button>
          </form>
        </div>
      </CardContent>
    </Card>

    {/* 模板选择弹窗 */}
    <TemplateSelectDialog
      isOpen={showTemplateDialog}
      onClose={() => setShowTemplateDialog(false)}
      onApply={handleTemplateApply}
    />
    </>
  )
}