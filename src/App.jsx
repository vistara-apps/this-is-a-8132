import React, { useState, useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { AssetLibrary } from './components/AssetLibrary'
import { AttributionTool } from './components/AttributionTool'
import { LicensingModal } from './components/LicensingModal'
import { SubscriptionModal } from './components/SubscriptionModal'
import { AuthModal } from './components/AuthModal'
import { AutomatedLicensingGateway } from './components/AutomatedLicensingGateway'
import { projectService, assetService } from './services/api.js'

function AppContent() {
  const { user, isAuthenticated, loading } = useAuth()
  const [activeTab, setActiveTab] = useState('discover')
  const [selectedAsset, setSelectedAsset] = useState(null)
  const [showLicensingModal, setShowLicensingModal] = useState(false)
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [showLicensingGateway, setShowLicensingGateway] = useState(false)
  const [authModalMode, setAuthModalMode] = useState('signin')
  const [userProjects, setUserProjects] = useState([])
  const [assets, setAssets] = useState([])
  const [loadingAssets, setLoadingAssets] = useState(false)

  // Load user projects when authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      loadUserProjects()
    } else {
      setUserProjects([])
    }
  }, [isAuthenticated, user])

  // Load assets on component mount
  useEffect(() => {
    loadAssets()
  }, [])

  const loadUserProjects = async () => {
    try {
      const projects = await projectService.getUserProjects(user.id)
      setUserProjects(projects || [])
    } catch (error) {
      console.error('Failed to load user projects:', error)
    }
  }

  const loadAssets = async () => {
    setLoadingAssets(true)
    try {
      const assetsData = await assetService.getAssets()
      setAssets(assetsData || [])
    } catch (error) {
      console.error('Failed to load assets:', error)
      // Fallback to mock data if API fails
      setAssets([])
    } finally {
      setLoadingAssets(false)
    }
  }

  const handleLicenseAsset = (asset) => {
    if (!isAuthenticated) {
      setAuthModalMode('signin')
      setShowAuthModal(true)
      return
    }
    setSelectedAsset(asset)
    setShowLicensingModal(true)
  }

  const handleAddToProject = async (asset) => {
    if (!isAuthenticated) {
      setAuthModalMode('signin')
      setShowAuthModal(true)
      return
    }

    try {
      // Create a new project for this asset
      const newProject = await projectService.createProject(user.id, {
        name: `Project with ${asset.title}`,
        description: `Project created for ${asset.title}`,
        metadata: { createdFrom: 'asset-library' }
      })

      // Add asset to the project
      await projectService.addAssetToProject(newProject.project_id, asset.asset_id || asset.id)
      
      // Reload projects
      await loadUserProjects()
      
      setActiveTab('attribution')
    } catch (error) {
      console.error('Failed to add asset to project:', error)
      // Fallback to local state for demo
      const newProject = {
        id: Date.now(),
        project_name: `Project with ${asset.title}`,
        project_assets: [{ assets: asset }],
        created_at: new Date().toISOString()
      }
      setUserProjects(prev => [...prev, newProject])
      setActiveTab('attribution')
    }
  }

  const handleUpgradeSubscription = () => {
    if (!isAuthenticated) {
      setAuthModalMode('signin')
      setShowAuthModal(true)
      return
    }
    setShowSubscriptionModal(true)
  }

  const handleShowAuth = (mode = 'signin') => {
    setAuthModalMode(mode)
    setShowAuthModal(true)
  }

  const handleRequestCustomLicense = () => {
    if (!isAuthenticated) {
      setAuthModalMode('signin')
      setShowAuthModal(true)
      return
    }
    setShowLicensingGateway(true)
  }

  return (
    <div className="min-h-screen bg-bg">
      <Header 
        activeTab={activeTab} 
        onTabChange={setActiveTab}
        currentUser={user}
        isAuthenticated={isAuthenticated}
        onUpgrade={handleUpgradeSubscription}
        onShowAuth={handleShowAuth}
        onRequestCustomLicense={handleRequestCustomLicense}
      />
      
      {loading ? (
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : (
        <>
          {activeTab === 'discover' && (
            <>
              <Hero 
                onGetStarted={() => setActiveTab('library')} 
                onShowAuth={handleShowAuth}
                isAuthenticated={isAuthenticated}
              />
              <AssetLibrary 
                onLicense={handleLicenseAsset}
                onAddToProject={handleAddToProject}
                currentUser={user}
                assets={assets}
                loading={loadingAssets}
                onRequestCustomLicense={handleRequestCustomLicense}
              />
            </>
          )}
          
          {activeTab === 'library' && (
            <AssetLibrary 
              onLicense={handleLicenseAsset}
              onAddToProject={handleAddToProject}
              currentUser={user}
              assets={assets}
              loading={loadingAssets}
              onRequestCustomLicense={handleRequestCustomLicense}
            />
          )}
          
          {activeTab === 'attribution' && (
            <AttributionTool 
              projects={userProjects}
              currentUser={user}
              isAuthenticated={isAuthenticated}
              onShowAuth={handleShowAuth}
            />
          )}
        </>
      )}

      {/* Modals */}
      {showAuthModal && (
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          initialMode={authModalMode}
        />
      )}

      {showLicensingModal && (
        <LicensingModal
          asset={selectedAsset}
          onClose={() => setShowLicensingModal(false)}
          onConfirm={() => {
            handleAddToProject(selectedAsset)
            setShowLicensingModal(false)
          }}
          currentUser={user}
        />
      )}

      {showSubscriptionModal && (
        <SubscriptionModal
          onClose={() => setShowSubscriptionModal(false)}
          currentUser={user}
          onUpgrade={(tier) => {
            setShowSubscriptionModal(false)
          }}
        />
      )}

      {showLicensingGateway && (
        <AutomatedLicensingGateway
          isOpen={showLicensingGateway}
          onClose={() => setShowLicensingGateway(false)}
        />
      )}
    </div>
  )
}

// Main App component with providers
function App() {
  return (
    <AuthProvider>
      <AppContent />
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
        }}
      />
    </AuthProvider>
  )
}

export default App
