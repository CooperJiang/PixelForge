import React, { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { useAppStore } from '../../store/appStore'
import { MessageUtils } from '../../lib/utils'
import { Settings, Save, RotateCcw } from 'lucide-react'

export const SettingsModal: React.FC = () => {
  const {
    isSettingsModalOpen,
    settings,
    closeSettingsModal,
    updateSettings
  } = useAppStore()

  const [formData, setFormData] = useState({
    apiBase: settings.apiBase,
    apiKey: settings.apiKey
  })

  // 当设置或模态框状态变化时更新表单数据
  useEffect(() => {
    if (isSettingsModalOpen) {
      setFormData({
        apiBase: settings.apiBase,
        apiKey: settings.apiKey
      })
    }
  }, [isSettingsModalOpen, settings])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.apiBase.trim()) {
      MessageUtils.showError('请输入API地址')
      return
    }

    if (!formData.apiKey.trim()) {
      MessageUtils.showError('请输入API Key')
      return
    }

    // 验证API地址格式
    try {
      new URL(formData.apiBase)
    } catch {
      MessageUtils.showError('请输入有效的API地址')
      return
    }

    // 更新设置
    updateSettings({
      apiBase: formData.apiBase.trim(),
      apiKey: formData.apiKey.trim()
    })

    MessageUtils.showSuccess('设置已保存')
    closeSettingsModal()
  }

  const handleCancel = () => {
    closeSettingsModal()
  }

  const handleReset = () => {
    if (confirm('确定要重置为默认设置吗？')) {
      setFormData({
        apiBase: 'https://api.gptgod.online/v1',
        apiKey: ''
      })
    }
  }

  return (
    <Dialog open={isSettingsModalOpen} onOpenChange={closeSettingsModal}>
      <DialogContent className="w-full max-w-md mx-4 fade-in glass-effect">
        <DialogHeader>
          <DialogTitle className="gradient-text flex items-center">
            <Settings className="text-orange-600 mr-2" />
            设置
          </DialogTitle>
          <DialogDescription>
            配置API连接设置
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="apiBase" className="block text-sm font-medium text-gray-700 mb-2">
                API 地址
              </label>
              <Input
                id="apiBase"
                type="url"
                value={formData.apiBase}
                onChange={(e) => setFormData({ ...formData, apiBase: e.target.value })}
                placeholder="https://api.gptgod.online/v1"
                required
              />
            </div>
            
            <div>
              <label htmlFor="apiKey" className="block text-sm font-medium text-gray-700 mb-2">
                API Key
              </label>
              <Input
                id="apiKey"
                type="password"
                value={formData.apiKey}
                onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                placeholder="sk-xxxxxxxxxxxxx"
                required
              />
            </div>
            
            <DialogFooter className="flex justify-between items-center pt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleReset}
                className="text-gray-600 hover:text-gray-800"
              >
                <RotateCcw className="h-4 w-4 mr-1" />
                重置
              </Button>
              
              <div className="flex space-x-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancel}
                  className="text-gray-700 bg-gray-100 hover:bg-gray-200"
                >
                  取消
                </Button>
                <Button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  <Save className="h-4 w-4 mr-1" />
                  保存
                </Button>
              </div>
            </DialogFooter>
          </form>
      </DialogContent>
    </Dialog>
  )
}