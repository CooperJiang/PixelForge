import { AppSettings } from '../types'

const STORAGE_KEY = 'pixelforge_settings'

// 默认设置
const DEFAULT_SETTINGS: AppSettings = {
  apiBase: 'https://api.openai.com/v1',
  apiKey: 'sk-proj-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  pixelpunkKey: '',
  defaultQuality: 'medium',
  defaultSize: '1536x1024',
  defaultCount: 1,
  maxConcurrentTasks: 3
}

export class SettingsStorage {
  // 获取设置
  static getSettings(): AppSettings {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const settings = JSON.parse(stored)
        return { ...DEFAULT_SETTINGS, ...settings }
      }
      return DEFAULT_SETTINGS
    } catch (error) {
      console.error('Failed to load settings:', error)
      return DEFAULT_SETTINGS
    }
  }

  // 保存设置
  static saveSettings(settings: AppSettings): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    } catch (error) {
      console.error('Failed to save settings:', error)
    }
  }

  // 更新部分设置
  static updateSettings(updates: Partial<AppSettings>): AppSettings {
    const current = this.getSettings()
    const updated = { ...current, ...updates }
    this.saveSettings(updated)
    return updated
  }

  // 重置设置
  static resetSettings(): AppSettings {
    try {
      localStorage.removeItem(STORAGE_KEY)
      return DEFAULT_SETTINGS
    } catch (error) {
      console.error('Failed to reset settings:', error)
      return DEFAULT_SETTINGS
    }
  }

  // 验证设置
  static validateSettings(settings: Partial<AppSettings>): string[] {
    const errors: string[] = []
    
    if (settings.apiBase && !this.isValidUrl(settings.apiBase)) {
      errors.push('API Base URL格式不正确')
    }
    
    if (settings.apiKey && settings.apiKey.length < 10) {
      errors.push('API Key长度不能少于10个字符')
    }
    
    if (settings.maxConcurrentTasks && 
        (settings.maxConcurrentTasks < 1 || settings.maxConcurrentTasks > 10)) {
      errors.push('并发任务数应在1-10之间')
    }
    
    return errors
  }

  private static isValidUrl(url: string): boolean {
    try {
      new URL(url)
      return true
    } catch {
      return false
    }
  }
}