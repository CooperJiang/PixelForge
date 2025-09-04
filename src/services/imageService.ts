import { validateImageFile, compressImage } from '../lib/utils'

export interface UploadedImage {
  id: string
  file: File | null
  preview: string
  url?: string
}

// 图片上传服务类
export class ImageService {
  private static maxImages = 4

  // 处理图片上传
  static async handleImageUpload(files: FileList, existingImages: UploadedImage[] = []): Promise<{
    success: UploadedImage[]
    errors: string[]
  }> {
    const results: UploadedImage[] = []
    const errors: string[] = []

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      
      try {
        const uploadedImage = await this.processImage(file)
        
        // 检测重复图片
        if (this.isDuplicateImage(uploadedImage, existingImages)) {
          errors.push(`${file.name}: 图片已存在，不能重复添加`)
          continue
        }
        
        results.push(uploadedImage)
      } catch (error) {
        errors.push(`${file.name}: ${error instanceof Error ? error.message : '处理失败'}`)
      }

      // 限制最大图片数量
      if (results.length >= this.maxImages) {
        errors.push(`最多只能上传 ${this.maxImages} 张图片`)
        break
      }
    }

    return { success: results, errors }
  }

  // 处理单个图片（仅本地预览）
  private static async processImage(file: File): Promise<UploadedImage> {
    // 验证图片文件
    const validation = validateImageFile(file)
    if (!validation.valid) {
      throw new Error(validation.error!)
    }

    // 生成预览
    const preview = await this.generatePreview(file)

    // 创建上传图片对象（仅本地预览，不立即上传）
    const uploadedImage: UploadedImage = {
      id: `img_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      file,
      preview
    }

    return uploadedImage
  }

  // 生成图片预览
  private static generatePreview(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      
      reader.onload = (e) => {
        resolve(e.target?.result as string)
      }
      
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  }

  // 上传到图床服务（PixelPunk）
  private static async uploadToImageHost(file: File): Promise<string> {
    // 使用老项目的PixelPunk配置
    const API_KEY = 'DUVywIj0KjfHp9YuS3bjPjai19rTY8uM'
    const FOLDER_ID = '443187533528476a'
    
    const formData = new FormData()
    formData.append('file', file)
    formData.append('folderId', FOLDER_ID)
    formData.append('access_level', 'public')
    formData.append('optimize', 'false')

    try {
      const response = await fetch('https://dev.pixelpunk.cc/api/v1/external/upload', {
        method: 'POST',
        headers: {
          'x-pixelpunk-key': API_KEY
        },
        body: formData
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error('PixelPunk upload error:', response.status, errorText)
        
        let errorMessage = `上传失败 (${response.status})`
        try {
          const errorJson = JSON.parse(errorText)
          errorMessage = errorJson.message || errorMessage
        } catch {
          if (errorText.trim()) {
            errorMessage = errorText
          }
        }
        
        throw new Error(errorMessage)
      }

      const result = await response.json()
      
      if (result.code !== 200) {
        throw new Error(result.message || '上传失败，未知错误')
      }
      
      if (!result.data || !result.data.uploaded) {
        throw new Error('上传成功但返回数据格式异常')
      }
      
      const uploaded = result.data.uploaded
      return uploaded.url

    } catch (error) {
      console.warn('PixelPunk上传失败，使用本地预览:', error)
      // 上传失败时返回本地预览URL作为后备
      return this.generatePreview(file)
    }
  }

  // 处理粘贴的图片
  static async handlePastedImages(clipboardData: DataTransfer, existingImages: UploadedImage[] = []): Promise<{
    success: UploadedImage[]
    errors: string[]
  }> {
    const files: File[] = []
    
    // 从剪贴板获取图片文件
    for (let i = 0; i < clipboardData.items.length; i++) {
      const item = clipboardData.items[i]
      
      if (item.type.indexOf('image') !== -1) {
        const file = item.getAsFile()
        if (file) {
          files.push(file)
        }
      }
    }

    if (files.length === 0) {
      return { success: [], errors: ['剪贴板中没有找到图片'] }
    }

    // 创建 FileList 对象
    const fileList = this.createFileList(files)
    return this.handleImageUpload(fileList, existingImages)
  }

  // 创建 FileList 对象
  private static createFileList(files: File[]): FileList {
    const dt = new DataTransfer()
    files.forEach(file => dt.items.add(file))
    return dt.files
  }

  // 检测重复图片
  static isDuplicateImage(newImage: UploadedImage, existingImages: UploadedImage[]): boolean {
    return existingImages.some(img => 
      img.file && newImage.file &&
      img.file.name === newImage.file.name && 
      img.file.size === newImage.file.size &&
      img.file.lastModified === newImage.file.lastModified
    )
  }

  // 压缩图片
  static async compressImage(file: File): Promise<File> {
    try {
      const compressedBlob = await compressImage(file, 0.8)
      return new File([compressedBlob], file.name, {
        type: 'image/jpeg',
        lastModified: Date.now()
      })
    } catch (error) {
      console.warn('图片压缩失败，使用原图:', error)
      return file
    }
  }

  // 获取图片信息
  static async getImageInfo(file: File): Promise<{
    width: number
    height: number
    size: number
    type: string
  }> {
    return new Promise((resolve, reject) => {
      const img = new Image()
      const url = URL.createObjectURL(file)

      img.onload = () => {
        URL.revokeObjectURL(url)
        resolve({
          width: img.naturalWidth,
          height: img.naturalHeight,
          size: file.size,
          type: file.type
        })
      }

      img.onerror = () => {
        URL.revokeObjectURL(url)
        reject(new Error('无法读取图片信息'))
      }

      img.src = url
    })
  }

  // 创建缩略图
  static createThumbnail(file: File, size: number = 150): Promise<string> {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')!
      const img = new Image()
      const url = URL.createObjectURL(file)

      img.onload = () => {
        const { width, height } = img
        const aspectRatio = width / height

        // 计算缩略图尺寸
        let thumbWidth = size
        let thumbHeight = size

        if (aspectRatio > 1) {
          thumbHeight = size / aspectRatio
        } else {
          thumbWidth = size * aspectRatio
        }

        canvas.width = thumbWidth
        canvas.height = thumbHeight

        // 绘制缩略图
        ctx.drawImage(img, 0, 0, thumbWidth, thumbHeight)

        // 转换为 base64
        const thumbnail = canvas.toDataURL('image/jpeg', 0.8)
        
        URL.revokeObjectURL(url)
        resolve(thumbnail)
      }

      img.onerror = () => {
        URL.revokeObjectURL(url)
        reject(new Error('创建缩略图失败'))
      }

      img.src = url
    })
  }

  // 批量删除图片
  static removeImages(imagesToRemove: string[], allImages: UploadedImage[]): UploadedImage[] {
    return allImages.filter(img => !imagesToRemove.includes(img.id))
  }

  // 清空所有图片
  static clearAllImages(): UploadedImage[] {
    return []
  }

  // 验证图片URL
  static async validateImageUrl(url: string): Promise<boolean> {
    try {
      const response = await fetch(url, { method: 'HEAD' })
      return response.ok && response.headers.get('content-type')?.startsWith('image/') === true
    } catch {
      return false
    }
  }

  // 正式上传图片并获取URL
  static async uploadImages(images: UploadedImage[]): Promise<string[]> {
    const urls: string[] = []
    
    for (const image of images) {
      try {
        // 如果已经有URL，直接使用
        if (image.url) {
          urls.push(image.url)
          continue
        }
        
        // 如果没有file对象，使用预览URL
        if (!image.file) {
          urls.push(image.preview)
          continue
        }
        
        // 上传到图床服务
        const url = await this.uploadToImageHost(image.file)
        urls.push(url)
        
        // 更新图片对象的URL
        image.url = url
        
      } catch (error) {
        console.warn(`上传图片 ${image.id} 失败:`, error)
        // 上传失败时使用本地预览URL
        urls.push(image.preview)
      }
    }
    
    return urls
  }
}