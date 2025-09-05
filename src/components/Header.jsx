import React from 'react'
import { Music, Search, FileText, User, Crown } from 'lucide-react'

export function Header({ activeTab, onTabChange, currentUser, onUpgrade }) {
  const tabs = [
    { id: 'discover', label: 'Discover', icon: Search },
    { id: 'library', label: 'Library', icon: Music },
    { id: 'attribution', label: 'Attribution', icon: FileText },
  ]

  const getSubscriptionBadge = () => {
    const badges = {
      free: { label: 'Free', color: 'bg-gray-100 text-gray-800' },
      creator: { label: 'Creator', color: 'bg-primary-100 text-primary-800' },
      pro: { label: 'Pro', color: 'bg-accent-100 text-accent-800' }
    }
    return badges[currentUser.subscriptionTier] || badges.free
  }

  return (
    <header className="bg-surface border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Music className="w-5 h-5 text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-xl font-bold text-text-primary">RemixRights Hub</h1>
              <p className="text-xs text-text-secondary">Find, License, and Attribute</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex space-x-1">
            {tabs.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`
                    flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors
                    ${isActive 
                      ? 'bg-primary-100 text-primary-700' 
                      : 'text-text-secondary hover:text-text-primary hover:bg-gray-100'
                    }
                  `}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              )
            })}
          </nav>

          {/* User Menu */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSubscriptionBadge().color}`}>
                {getSubscriptionBadge().label}
              </span>
              {currentUser.subscriptionTier === 'free' && (
                <button
                  onClick={onUpgrade}
                  className="flex items-center space-x-1 px-3 py-1 bg-accent text-white rounded-md text-sm font-medium hover:bg-accent-600 transition-colors"
                >
                  <Crown className="w-3 h-3" />
                  <span className="hidden sm:inline">Upgrade</span>
                </button>
              )}
            </div>
            <button className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors">
              <User className="w-4 h-4 text-text-secondary" />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}