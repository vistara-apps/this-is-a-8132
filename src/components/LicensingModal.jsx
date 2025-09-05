import React from 'react'
import { X, Check, FileText, DollarSign, Clock, Shield } from 'lucide-react'

export function LicensingModal({ asset, onClose, onConfirm, currentUser }) {
  if (!asset) return null

  const licenseFeatures = [
    { icon: Shield, text: 'Commercial use allowed' },
    { icon: FileText, text: 'Attribution required' },
    { icon: Clock, text: 'Perpetual license' },
    { icon: Check, text: 'Remix and modify freely' }
  ]

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-surface rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-modal">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-text-primary">License Asset</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5 text-text-secondary" />
          </button>
        </div>

        {/* Asset Info */}
        <div className="p-6 border-b">
          <h3 className="font-semibold text-text-primary mb-2">{asset.title}</h3>
          <p className="text-sm text-text-secondary mb-4">{asset.description}</p>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-text-secondary">Licensor:</span>
              <div className="font-medium text-text-primary">{asset.licensor}</div>
            </div>
            <div>
              <span className="text-text-secondary">Cost:</span>
              <div className="font-medium text-text-primary">{asset.cost}</div>
            </div>
          </div>
        </div>

        {/* License Terms */}
        <div className="p-6 border-b">
          <h4 className="font-semibold text-text-primary mb-4">License Terms</h4>
          <div className="bg-primary-50 p-4 rounded-lg mb-4">
            <p className="text-sm text-primary-800 font-medium">{asset.licenseTerms}</p>
          </div>
          
          <div className="space-y-3">
            {licenseFeatures.map((feature, index) => {
              const Icon = feature.icon
              return (
                <div key={index} className="flex items-center space-x-3">
                  <div className="w-5 h-5 bg-accent-100 rounded-full flex items-center justify-center">
                    <Icon className="w-3 h-3 text-accent-600" />
                  </div>
                  <span className="text-sm text-text-primary">{feature.text}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="p-6">
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-gray-300 text-text-secondary rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 px-4 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-600 transition-colors"
            >
              Accept & License
            </button>
          </div>
          
          <p className="text-xs text-text-secondary mt-3 text-center">
            By accepting, you agree to the license terms and proper attribution requirements.
          </p>
        </div>
      </div>
    </div>
  )
}