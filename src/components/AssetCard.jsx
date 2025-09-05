import React, { useState } from 'react'
import { Play, Pause, Music, Video, Image, Download, Lock, Clock, User, DollarSign } from 'lucide-react'
import { Tag } from './Tag'

export function AssetCard({ asset, onLicense, onAddToProject, canAccess, currentUser }) {
  const [isPlaying, setIsPlaying] = useState(false)

  const getTypeIcon = () => {
    switch (asset.type) {
      case 'audio': return Music
      case 'video': return Video
      case 'image': return Image
      default: return Music
    }
  }

  const TypeIcon = getTypeIcon()

  const handlePlay = (e) => {
    e.stopPropagation()
    setIsPlaying(!isPlaying)
    // In a real app, this would control audio/video playback
  }

  const handleAction = (e, action) => {
    e.stopPropagation()
    if (!canAccess) {
      return // Show upgrade prompt or similar
    }
    action()
  }

  return (
    <div className="bg-surface rounded-lg shadow-card hover:shadow-lg transition-all duration-200 overflow-hidden group">
      {/* Preview/Thumbnail */}
      <div className="relative aspect-video bg-gray-100 overflow-hidden">
        {asset.type === 'image' ? (
          <div className="w-full h-full bg-gradient-to-br from-primary-100 to-accent-100 flex items-center justify-center">
            <Image className="w-8 h-8 text-text-secondary" />
          </div>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-gray-900 to-gray-700 flex items-center justify-center">
            <TypeIcon className="w-8 h-8 text-white" />
          </div>
        )}

        {/* Play Button Overlay */}
        {(asset.type === 'audio' || asset.type === 'video') && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200">
            <button
              onClick={handlePlay}
              className="w-12 h-12 bg-white bg-opacity-90 rounded-full flex items-center justify-center transform scale-0 group-hover:scale-100 transition-all duration-200 hover:bg-opacity-100"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 text-gray-800" />
              ) : (
                <Play className="w-5 h-5 text-gray-800 ml-1" />
              )}
            </button>
          </div>
        )}

        {/* Access Indicator */}
        {!canAccess && (
          <div className="absolute top-2 right-2 w-6 h-6 bg-gray-800 bg-opacity-80 rounded-full flex items-center justify-center">
            <Lock className="w-3 h-3 text-white" />
          </div>
        )}

        {/* Duration/Size Badge */}
        <div className="absolute bottom-2 right-2 px-2 py-1 bg-black bg-opacity-70 rounded text-white text-xs font-medium">
          {asset.duration || asset.dimensions || asset.fileSize}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-semibold text-text-primary text-sm mb-1 line-clamp-1">
          {asset.title}
        </h3>
        <p className="text-xs text-text-secondary mb-3 line-clamp-2">
          {asset.description}
        </p>

        {/* Metadata */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center space-x-1 text-xs text-text-secondary">
            <User className="w-3 h-3" />
            <span>{asset.licensor}</span>
          </div>
          <div className="flex items-center space-x-1 text-xs text-text-secondary">
            <DollarSign className="w-3 h-3" />
            <span>{asset.cost}</span>
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mb-4">
          {asset.tags.slice(0, 3).map((tag) => (
            <Tag key={tag} variant="secondary">{tag}</Tag>
          ))}
          {asset.tags.length > 3 && (
            <span className="text-xs text-text-secondary">+{asset.tags.length - 3}</span>
          )}
        </div>

        {/* Actions */}
        <div className="flex space-x-2">
          {canAccess ? (
            <>
              <button
                onClick={(e) => handleAction(e, onAddToProject)}
                className="flex-1 bg-primary text-white px-3 py-2 rounded-md text-xs font-medium hover:bg-primary-600 transition-colors"
              >
                Add to Project
              </button>
              <button
                onClick={(e) => handleAction(e, onLicense)}
                className="px-3 py-2 border border-gray-300 text-text-secondary rounded-md text-xs font-medium hover:bg-gray-50 transition-colors"
              >
                <Download className="w-3 h-3" />
              </button>
            </>
          ) : (
            <button
              onClick={(e) => handleAction(e, onLicense)}
              className="flex-1 bg-gray-100 text-text-secondary px-3 py-2 rounded-md text-xs font-medium cursor-not-allowed"
            >
              Upgrade to Access
            </button>
          )}
        </div>
      </div>
    </div>
  )
}