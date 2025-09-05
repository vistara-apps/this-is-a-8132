import React from 'react'
import { Search, Filter } from 'lucide-react'

export function SearchBar({ searchQuery, onSearchChange, showFilters, onToggleFilters }) {
  return (
    <div className="flex space-x-3">
      <div className="flex-1 relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
        <input
          type="text"
          placeholder="Search assets, tags, or creators..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
        />
      </div>
      <button
        onClick={onToggleFilters}
        className={`
          px-4 py-3 border rounded-lg flex items-center space-x-2 text-sm font-medium transition-colors
          ${showFilters 
            ? 'bg-primary text-white border-primary' 
            : 'bg-surface text-text-secondary border-gray-300 hover:bg-gray-50'
          }
        `}
      >
        <Filter className="w-4 h-4" />
        <span className="hidden sm:inline">Filters</span>
      </button>
    </div>
  )
}