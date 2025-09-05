import React from 'react'
import { X, Check, Crown, Zap, Shield } from 'lucide-react'

export function SubscriptionModal({ onClose, currentUser, onUpgrade }) {
  const plans = [
    {
      id: 'free',
      name: 'Free',
      price: '$0',
      period: 'forever',
      icon: Shield,
      features: [
        'Access to free assets',
        'Basic attribution tool',
        '5 downloads per month',
        'Community support'
      ],
      limitations: [
        'Limited asset library',
        'No premium content',
        'Basic features only'
      ],
      current: currentUser.subscriptionTier === 'free'
    },
    {
      id: 'creator',
      name: 'Creator',
      price: '$19',
      period: 'per month',
      icon: Zap,
      features: [
        'Full library access',
        'Advanced attribution tools',
        '10 licenses per month',
        'Premium assets',
        'Priority support',
        'Custom format templates'
      ],
      popular: true,
      current: currentUser.subscriptionTier === 'creator'
    },
    {
      id: 'pro',
      name: 'Pro',
      price: '$49',
      period: 'per month',
      icon: Crown,
      features: [
        'Unlimited licenses',
        'All premium content',
        'Advanced attribution tools',
        'Custom licensing requests',
        'Dedicated support',
        'White-label options',
        'Team collaboration'
      ],
      current: currentUser.subscriptionTier === 'pro'
    }
  ]

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-surface rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-modal">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-2xl font-bold text-text-primary">Choose Your Plan</h2>
            <p className="text-text-secondary">Unlock the full potential of RemixRights Hub</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5 text-text-secondary" />
          </button>
        </div>

        {/* Plans */}
        <div className="p-6">
          <div className="grid md:grid-cols-3 gap-6">
            {plans.map((plan) => {
              const Icon = plan.icon
              return (
                <div
                  key={plan.id}
                  className={`
                    relative p-6 rounded-xl border-2 transition-all
                    ${plan.popular ? 'border-primary bg-primary-50' : 'border-gray-200 bg-surface'}
                    ${plan.current ? 'ring-2 ring-accent' : ''}
                  `}
                >
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <span className="bg-primary text-white px-3 py-1 rounded-full text-xs font-medium">
                        Most Popular
                      </span>
                    </div>
                  )}

                  {plan.current && (
                    <div className="absolute -top-3 right-4">
                      <span className="bg-accent text-white px-3 py-1 rounded-full text-xs font-medium">
                        Current Plan
                      </span>
                    </div>
                  )}

                  {/* Plan Header */}
                  <div className="text-center mb-6">
                    <div className={`w-12 h-12 mx-auto mb-3 rounded-full flex items-center justify-center ${
                      plan.popular ? 'bg-primary text-white' : 'bg-gray-100 text-text-secondary'
                    }`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-text-primary">{plan.name}</h3>
                    <div className="mt-2">
                      <span className="text-3xl font-bold text-text-primary">{plan.price}</span>
                      <span className="text-text-secondary"> {plan.period}</span>
                    </div>
                  </div>

                  {/* Features */}
                  <div className="space-y-3 mb-6">
                    {plan.features.map((feature, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        <Check className="w-4 h-4 text-accent flex-shrink-0" />
                        <span className="text-sm text-text-primary">{feature}</span>
                      </div>
                    ))}
                    {plan.limitations?.map((limitation, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        <X className="w-4 h-4 text-gray-400 flex-shrink-0" />
                        <span className="text-sm text-gray-500">{limitation}</span>
                      </div>
                    ))}
                  </div>

                  {/* Action Button */}
                  <button
                    onClick={() => plan.current ? onClose() : onUpgrade(plan.id)}
                    disabled={plan.current}
                    className={`
                      w-full py-3 px-4 rounded-lg font-medium transition-colors
                      ${plan.current
                        ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                        : plan.popular
                          ? 'bg-primary text-white hover:bg-primary-600'
                          : 'bg-surface border border-gray-300 text-text-primary hover:bg-gray-50'
                      }
                    `}
                  >
                    {plan.current ? 'Current Plan' : `Upgrade to ${plan.name}`}
                  </button>
                </div>
              )
            })}
          </div>

          {/* Additional Info */}
          <div className="mt-8 text-center">
            <p className="text-sm text-text-secondary">
              All plans include secure licensing, legal compliance, and regular content updates.
            </p>
            <p className="text-xs text-text-secondary mt-2">
              Cancel anytime. No long-term commitments.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}