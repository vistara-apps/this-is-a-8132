import React, { useState, useMemo } from 'react'
import { Search, Filter, Music, Video, Image, Headphones, Play, Download, Lock } from 'lucide-react'
import { AssetCard } from './AssetCard'
import { SearchBar } from './SearchBar'

// Mock data for assets
const mockAssets = [
  {
    id: 1,
    title: 'Upbeat Electronic Loop',
    description: 'Perfect for gaming content and tech reviews',
    type: 'audio',
    duration: '0:45',
    licensor: 'BeatMaker Studios',
    licenseTerms: 'Creative Commons Attribution',
    isClearedForRemix: true,
    tags: ['electronic', 'upbeat', 'gaming', 'tech'],
    url: '/assets/audio/electronic-loop.mp3',
    previewUrl: '/previews/electronic-loop-preview.mp3',
    cost: 'Free with attribution',
    fileSize: '2.1 MB'
  },
  {
    id: 2,
    title: 'Cinematic Background Music',
    description: 'Dramatic orchestral piece for storytelling',
    type: 'audio',
    duration: '2:30',
    licensor: 'Epic Sounds Co.',
    licenseTerms: 'Royalty-free commercial license',
    isClearedForRemix: true,
    tags: ['cinematic', 'orchestral', 'dramatic', 'storytelling'],
    url: '/assets/audio/cinematic-bg.mp3',
    previewUrl: '/previews/cinematic-bg-preview.mp3',
    cost: '$9.99',
    fileSize: '8.5 MB'
  },
  {
    id: 3,
    title: 'City Skyline Timelapse',
    description: '4K footage of urban cityscape transition',
    type: 'video',
    duration: '0:30',
    licensor: 'Urban Visuals',
    licenseTerms: 'Standard license',
    isClearedForRemix: true,
    tags: ['city', 'timelapse', '4k', 'urban', 'architecture'],
    url: '/assets/video/city-timelapse.mp4',
    previewUrl: '/previews/city-timelapse-preview.mp4',
    cost: '$24.99',
    fileSize: '45.2 MB'
  },
  {
    id: 4,
    title: 'Abstract Geometric Pattern',
    description: 'Colorful vector graphics for backgrounds',
    type: 'image',
    dimensions: '3840x2160',
    licensor: 'Design Elements Inc.',
    licenseTerms: 'Extended commercial license',
    isClearedForRemix: true,
    tags: ['abstract', 'geometric', 'colorful', 'vector', 'background'],
    url: '/assets/images/geometric-pattern.svg',
    previewUrl: '/previews/geometric-pattern-thumb.jpg',
    cost: '$4.99',
    fileSize: '156 KB'
  },
  {
    id: 5,
    title: 'Ambient Nature Sounds',
    description: 'Forest ambience with bird calls',
    type: 'audio',
    duration: '10:00',
    licensor: 'Nature Audio',
    licenseTerms: 'Creative Commons Zero',
    isClearedForRemix: true,
    tags: ['nature', 'ambient', 'forest', 'birds', 'relaxing'],
    url: '/assets/audio/nature-ambient.mp3',
    previewUrl: '/previews/nature-ambient-preview.mp3',
    cost: 'Free',
    fileSize: '22.8 MB'
  },
  {
    id: 6,
    title: 'Product Showcase Template',
    description: 'Professional product presentation video',
    type: 'video',
    duration: '1:15',
    licensor: 'Marketing Visuals Pro',
    licenseTerms: 'Premium license required',
    isClearedForRemix: false,
    tags: ['product', 'showcase', 'professional', 'marketing'],
    url: '/assets/video/product-showcase.mp4',
    previewUrl: '/previews/product-showcase-preview.mp4',
    cost: '$49.99',
    fileSize: '67.3 MB'
  }
]

export function AssetLibrary({ onLicense, onAddToProject, currentUser }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedType, setSelectedType] = useState('all')
  const [selectedLicense, setSelectedLicense] = useState('all')
  const [showFilters, setShowFilters] = useState(false)

  const assetTypes = [
    { id: 'all', label: 'All Assets', icon: Filter },
    { id: 'audio', label: 'Audio', icon: Music },
    { id: 'video', label: 'Video', icon: Video },
    { id: 'image', label: 'Images', icon: Image }
  ]

  const licenseTypes = [
    { id: 'all', label: 'All Licenses' },
    { id: 'free', label: 'Free' },
    { id: 'commercial', label: 'Commercial' },
    { id: 'premium', label: 'Premium' }
  ]

  const filteredAssets = useMemo(() => {
    return mockAssets.filter(asset => {
      const matchesSearch = searchQuery === '' || 
        asset.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        asset.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        asset.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      
      const matchesType = selectedType === 'all' || asset.type === selectedType
      
      const matchesLicense = selectedLicense === 'all' || 
        (selectedLicense === 'free' && asset.cost.toLowerCase().includes('free')) ||
        (selectedLicense === 'commercial' && asset.licenseTerms.toLowerCase().includes('commercial')) ||
        (selectedLicense === 'premium' && !asset.isClearedForRemix)
      
      return matchesSearch && matchesType && matchesLicense
    })
  }, [searchQuery, selectedType, selectedLicense])

  const canAccessAsset = (asset) => {
    if (currentUser.subscriptionTier === 'pro') return true
    if (currentUser.subscriptionTier === 'creator') return asset.isClearedForRemix
    return asset.cost.toLowerCase().includes('free')
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-text-primary mb-2">Asset Library</h2>
        <p className="text-text-secondary">Discover and license content for your remixes</p>
      </div>

      {/* Search and Filters */}
      <div className="mb-8 space-y-4">
        <SearchBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          showFilters={showFilters}
          onToggleFilters={() => setShowFilters(!showFilters)}
        />

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {assetTypes.map((type) => {
            const Icon = type.icon
            return (
              <button
                key={type.id}
                onClick={() => setSelectedType(type.id)}
                className={`
                  flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors
                  ${selectedType === type.id
                    ? 'bg-primary text-white'
                    : 'bg-surface text-text-secondary hover:text-text-primary hover:bg-gray-100'
                  }
                `}
              >
                <Icon className="w-4 h-4" />
                <span>{type.label}</span>
              </button>
            )
          })}
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="bg-surface p-6 rounded-lg border animate-slide-up">
            <h3 className="text-lg font-semibold text-text-primary mb-4">Advanced Filters</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">License Type</label>
                <select
                  value={selectedLicense}
                  onChange={(e) => setSelectedLicense(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  {licenseTypes.map((license) => (
                    <option key={license.id} value={license.id}>{license.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      <div className="mb-6">
        <p className="text-text-secondary">
          Showing {filteredAssets.length} of {mockAssets.length} assets
        </p>
      </div>

      {/* Asset Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredAssets.map((asset) => (
          <AssetCard
            key={asset.id}
            asset={asset}
            onLicense={() => onLicense(asset)}
            onAddToProject={() => onAddToProject(asset)}
            canAccess={canAccessAsset(asset)}
            currentUser={currentUser}
          />
        ))}
      </div>

      {filteredAssets.length === 0 && (
        <div className="text-center py-12">
          <Search className="w-12 h-12 text-text-secondary mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-text-primary mb-2">No assets found</h3>
          <p className="text-text-secondary">Try adjusting your search or filters</p>
        </div>
      )}
    </section>
  )
}