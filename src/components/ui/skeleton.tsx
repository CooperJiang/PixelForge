import React from 'react'
import { cn } from '../../lib/utils'

interface SkeletonProps {
  className?: string
}

export const Skeleton: React.FC<SkeletonProps> = ({ className }) => {
  return (
    <div 
      className={cn(
        "animate-pulse bg-gray-200 rounded-md",
        className
      )}
    />
  )
}

interface ImageSkeletonProps {
  className?: string
  width?: number
  height?: number
}

export const ImageSkeleton: React.FC<ImageSkeletonProps> = ({ className, width, height }) => {
  const style = width && height ? { width: `${width}px`, height: `${height}px` } : undefined
  
  return (
    <div className={cn("relative overflow-hidden rounded-lg bg-gray-100", className)} style={style}>
      <div className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 animate-pulse" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-12 h-12 bg-gray-300 rounded-full animate-pulse" />
      </div>
    </div>
  )
}