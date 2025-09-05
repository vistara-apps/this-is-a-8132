// Automated Licensing Gateway Component
import React, { useState } from 'react'
import { X, Send, FileText, Globe, Mail, DollarSign, Clock, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { licenseService } from '../services/api.js'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'

export function AutomatedLicensingGateway({ isOpen, onClose, prefilledData = {} }) {
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const { user, canAccessFeature } = useAuth()

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch
  } = useForm({
    defaultValues: {
      assetTitle: prefilledData.title || '',
      assetDescription: prefilledData.description || '',
      assetUrl: prefilledData.url || '',
      licensorContact: prefilledData.licensor || '',
      requestedTerms: 'Commercial use with attribution',
      urgency: 'standard',
      budget: '',
      projectDescription: '',
      intendedUse: '',
      distributionChannels: []
    }
  })

  const urgency = watch('urgency')
  const distributionChannels = watch('distributionChannels')

  if (!isOpen) return null

  const onSubmit = async (data) => {
    if (!user) {
      toast.error('Please sign in to submit licensing requests')
      return
    }

    if (!canAccessFeature('custom_licensing') && user.profile.subscription_tier === 'free') {
      toast.error('Custom licensing requests require a Creator or Pro subscription')
      return
    }

    setLoading(true)
    try {
      await licenseService.requestCustomLicense(user.id, {
        assetTitle: data.assetTitle,
        assetDescription: data.assetDescription,
        assetUrl: data.assetUrl,
        licensorContact: data.licensorContact,
        requestedTerms: data.requestedTerms,
        urgency: data.urgency,
        budget: data.budget,
        projectDescription: data.projectDescription,
        intendedUse: data.intendedUse,
        distributionChannels: data.distributionChannels
      })

      setSubmitted(true)
      toast.success('Licensing request submitted successfully!')
    } catch (error) {
      toast.error('Failed to submit licensing request')
      console.error('Licensing request error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    reset()
    setSubmitted(false)
    onClose()
  }

  const urgencyOptions = [
    { value: 'low', label: 'Low Priority', description: '7-14 business days', icon: Clock },
    { value: 'standard', label: 'Standard', description: '3-5 business days', icon: CheckCircle },
    { value: 'high', label: 'High Priority', description: '1-2 business days', icon: AlertCircle },
    { value: 'urgent', label: 'Urgent', description: 'Same day response', icon: AlertCircle }
  ]

  const distributionOptions = [
    { value: 'youtube', label: 'YouTube' },
    { value: 'instagram', label: 'Instagram' },
    { value: 'tiktok', label: 'TikTok' },
    { value: 'twitter', label: 'Twitter/X' },
    { value: 'farcaster', label: 'Farcaster' },
    { value: 'podcast', label: 'Podcast' },
    { value: 'streaming', label: 'Streaming Platforms' },
    { value: 'broadcast', label: 'TV/Radio Broadcast' },
    { value: 'commercial', label: 'Commercial Advertising' },
    { value: 'film', label: 'Film/Documentary' },
    { value: 'other', label: 'Other' }
  ]

  if (submitted) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-surface rounded-xl shadow-modal max-w-md w-full p-6 text-center">
          <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-accent" />
          </div>
          <h3 className="text-xl font-bold text-text-primary mb-2">Request Submitted!</h3>
          <p className="text-text-secondary mb-6">
            Your licensing request has been submitted successfully. Our team will review it and get back to you within the specified timeframe.
          </p>
          <div className="space-y-2 text-sm text-text-secondary mb-6">
            <p>• You'll receive email updates on the progress</p>
            <p>• Check your dashboard for status updates</p>
            <p>• Our team may contact you for additional information</p>
          </div>
          <button
            onClick={handleClose}
            className="w-full bg-primary text-white py-2 px-4 rounded-lg font-medium hover:bg-primary/90"
          >
            Close
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-surface rounded-xl shadow-modal max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-text-primary">Custom Licensing Request</h2>
            <p className="text-text-secondary">Request licensing for content not in our library</p>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-text-secondary" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          {/* Asset Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-text-primary flex items-center">
              <FileText className="w-5 h-5 mr-2" />
              Asset Information
            </h3>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  Asset Title *
                </label>
                <input
                  type="text"
                  {...register('assetTitle', { required: 'Asset title is required' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="e.g., 'Upbeat Electronic Track'"
                />
                {errors.assetTitle && (
                  <p className="mt-1 text-sm text-red-600">{errors.assetTitle.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  Licensor/Creator
                </label>
                <input
                  type="text"
                  {...register('licensorContact')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Artist or company name"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Asset Description
              </label>
              <textarea
                {...register('assetDescription')}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Describe the asset you want to license..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Asset URL
              </label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
                <input
                  type="url"
                  {...register('assetUrl')}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="https://example.com/asset"
                />
              </div>
            </div>
          </div>

          {/* Licensing Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-text-primary flex items-center">
              <Mail className="w-5 h-5 mr-2" />
              Licensing Details
            </h3>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Intended Use *
              </label>
              <textarea
                {...register('intendedUse', { required: 'Please describe your intended use' })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Describe how you plan to use this asset in your project..."
              />
              {errors.intendedUse && (
                <p className="mt-1 text-sm text-red-600">{errors.intendedUse.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Project Description
              </label>
              <textarea
                {...register('projectDescription')}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Tell us about your project..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Distribution Channels
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {distributionOptions.map((option) => (
                  <label key={option.value} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      value={option.value}
                      {...register('distributionChannels')}
                      className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                    />
                    <span className="text-sm text-text-secondary">{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Requested Terms
              </label>
              <textarea
                {...register('requestedTerms')}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Specify any particular licensing terms you need..."
              />
            </div>
          </div>

          {/* Request Priority & Budget */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-text-primary flex items-center">
              <DollarSign className="w-5 h-5 mr-2" />
              Request Details
            </h3>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-3">
                Request Priority
              </label>
              <div className="grid sm:grid-cols-2 gap-3">
                {urgencyOptions.map((option) => {
                  const Icon = option.icon
                  return (
                    <label
                      key={option.value}
                      className={`
                        flex items-center p-3 border rounded-lg cursor-pointer transition-colors
                        ${urgency === option.value
                          ? 'border-primary bg-primary/5'
                          : 'border-gray-300 hover:border-gray-400'
                        }
                      `}
                    >
                      <input
                        type="radio"
                        value={option.value}
                        {...register('urgency')}
                        className="sr-only"
                      />
                      <Icon className={`w-4 h-4 mr-3 ${urgency === option.value ? 'text-primary' : 'text-text-secondary'}`} />
                      <div>
                        <div className={`font-medium ${urgency === option.value ? 'text-primary' : 'text-text-primary'}`}>
                          {option.label}
                        </div>
                        <div className="text-sm text-text-secondary">{option.description}</div>
                      </div>
                    </label>
                  )
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Budget Range (Optional)
              </label>
              <select
                {...register('budget')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="">Select budget range</option>
                <option value="under-50">Under $50</option>
                <option value="50-100">$50 - $100</option>
                <option value="100-250">$100 - $250</option>
                <option value="250-500">$250 - $500</option>
                <option value="500-1000">$500 - $1,000</option>
                <option value="1000-plus">$1,000+</option>
                <option value="negotiable">Negotiable</option>
              </select>
            </div>
          </div>

          {/* Subscription Notice */}
          {!canAccessFeature('custom_licensing') && user?.profile?.subscription_tier === 'free' && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start">
                <AlertCircle className="w-5 h-5 text-yellow-600 mr-3 mt-0.5" />
                <div>
                  <h4 className="font-medium text-yellow-800">Upgrade Required</h4>
                  <p className="text-sm text-yellow-700 mt-1">
                    Custom licensing requests are available for Creator and Pro subscribers. 
                    Upgrade your plan to submit this request.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="flex space-x-3">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-text-secondary rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || (!canAccessFeature('custom_licensing') && user?.profile?.subscription_tier === 'free')}
              className="flex-1 bg-primary text-white py-2 px-4 rounded-lg font-medium hover:bg-primary/90 focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Submit Request
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
