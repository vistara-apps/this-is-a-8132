import React, { useState } from 'react'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { AssetLibrary } from './components/AssetLibrary'
import { AttributionTool } from './components/AttributionTool'
import { LicensingModal } from './components/LicensingModal'
import { SubscriptionModal } from './components/SubscriptionModal'

function App() {
  const [activeTab, setActiveTab] = useState('discover')
  const [selectedAsset, setSelectedAsset] = useState(null)
  const [showLicensingModal, setShowLicensingModal] = useState(false)
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false)
  const [userProjects, setUserProjects] = useState([])
  const [currentUser, setCurrentUser] = useState({
    id: 1,
    email: 'creator@example.com',
    subscriptionTier: 'free'
  })

  const handleLicenseAsset = (asset) => {
    setSelectedAsset(asset)
    setShowLicensingModal(true)
  }

  const handleAddToProject = (asset) => {
    const newProject = {
      id: Date.now(),
      name: `New Project with ${asset.title}`,
      assets: [asset],
      createdAt: new Date().toISOString()
    }
    setUserProjects(prev => [...prev, newProject])
    setActiveTab('attribution')
  }

  const handleUpgradeSubscription = () => {
    setShowSubscriptionModal(true)
  }

  return (
    <div className="min-h-screen bg-bg">
      <Header 
        activeTab={activeTab} 
        onTabChange={setActiveTab}
        currentUser={currentUser}
        onUpgrade={handleUpgradeSubscription}
      />
      
      {activeTab === 'discover' && (
        <>
          <Hero onGetStarted={() => setActiveTab('library')} />
          <AssetLibrary 
            onLicense={handleLicenseAsset}
            onAddToProject={handleAddToProject}
            currentUser={currentUser}
          />
        </>
      )}
      
      {activeTab === 'library' && (
        <AssetLibrary 
          onLicense={handleLicenseAsset}
          onAddToProject={handleAddToProject}
          currentUser={currentUser}
        />
      )}
      
      {activeTab === 'attribution' && (
        <AttributionTool 
          projects={userProjects}
          currentUser={currentUser}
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
          currentUser={currentUser}
        />
      )}

      {showSubscriptionModal && (
        <SubscriptionModal
          onClose={() => setShowSubscriptionModal(false)}
          currentUser={currentUser}
          onUpgrade={(tier) => {
            setCurrentUser(prev => ({ ...prev, subscriptionTier: tier }))
            setShowSubscriptionModal(false)
          }}
        />
      )}
    </div>
  )
}

export default App