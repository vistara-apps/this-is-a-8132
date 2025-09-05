// API Services for RemixRights Hub
import { supabase, stripe, openai, pinataConfig } from '../config/api.js'
import toast from 'react-hot-toast'

// Error handling utility
const handleApiError = (error, context = '') => {
  console.error(`API Error ${context}:`, error)
  const message = error.message || 'An unexpected error occurred'
  toast.error(message)
  throw error
}

// Authentication Services
export const authService = {
  async signUp(email, password, userData = {}) {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: userData
        }
      })
      
      if (error) throw error
      
      // Create user profile
      if (data.user) {
        await this.createUserProfile(data.user.id, { email, ...userData })
      }
      
      return data
    } catch (error) {
      handleApiError(error, 'signUp')
    }
  },

  async signIn(email, password) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })
      
      if (error) throw error
      
      // Update last login
      if (data.user) {
        await supabase
          .from('users')
          .update({ last_login: new Date().toISOString() })
          .eq('user_id', data.user.id)
      }
      
      return data
    } catch (error) {
      handleApiError(error, 'signIn')
    }
  },

  async signOut() {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
    } catch (error) {
      handleApiError(error, 'signOut')
    }
  },

  async getCurrentUser() {
    try {
      const { data: { user }, error } = await supabase.auth.getUser()
      if (error) throw error
      
      if (user) {
        // Get full user profile
        const { data: profile, error: profileError } = await supabase
          .from('users')
          .select('*')
          .eq('user_id', user.id)
          .single()
        
        if (profileError) throw profileError
        return { ...user, profile }
      }
      
      return null
    } catch (error) {
      handleApiError(error, 'getCurrentUser')
    }
  },

  async createUserProfile(userId, userData) {
    try {
      const { data, error } = await supabase
        .from('users')
        .insert([{
          user_id: userId,
          email: userData.email,
          subscription_tier: 'free',
          profile_data: userData
        }])
        .select()
        .single()
      
      if (error) throw error
      return data
    } catch (error) {
      handleApiError(error, 'createUserProfile')
    }
  }
}

// Asset Services
export const assetService = {
  async getAssets(filters = {}) {
    try {
      let query = supabase
        .from('assets')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
      
      // Apply filters
      if (filters.type && filters.type !== 'all') {
        query = query.eq('type', filters.type)
      }
      
      if (filters.search) {
        query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`)
      }
      
      if (filters.licenseType) {
        switch (filters.licenseType) {
          case 'free':
            query = query.eq('cost', 0)
            break
          case 'commercial':
            query = query.ilike('license_terms', '%commercial%')
            break
          case 'premium':
            query = query.eq('is_cleared_for_remix', false)
            break
        }
      }
      
      if (filters.tags && filters.tags.length > 0) {
        query = query.overlaps('tags', filters.tags)
      }
      
      const { data, error } = await query
      
      if (error) throw error
      return data
    } catch (error) {
      handleApiError(error, 'getAssets')
    }
  },

  async getAssetById(assetId) {
    try {
      const { data, error } = await supabase
        .from('assets')
        .select('*')
        .eq('asset_id', assetId)
        .eq('is_active', true)
        .single()
      
      if (error) throw error
      return data
    } catch (error) {
      handleApiError(error, 'getAssetById')
    }
  },

  async searchAssetsWithAI(query, userId) {
    try {
      // Log the search for analytics
      await analyticsService.logAction(userId, null, 'search', { query })
      
      // Use OpenAI for semantic search
      const embedding = await openai.embeddings.create({
        model: "text-embedding-ada-002",
        input: query,
      })
      
      // In a real implementation, you would store embeddings in the database
      // and perform vector similarity search. For now, we'll use traditional search
      // with AI-enhanced query expansion
      
      const expandedQuery = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{
          role: "system",
          content: "You are a search query expander for a music and media asset library. Given a user query, return related keywords and synonyms that would help find relevant audio, video, and image assets. Return only keywords separated by commas, no explanations."
        }, {
          role: "user",
          content: query
        }],
        max_tokens: 100
      })
      
      const keywords = expandedQuery.choices[0].message.content.split(',').map(k => k.trim())
      
      // Search with expanded keywords
      return await this.getAssets({
        search: query,
        tags: keywords.slice(0, 5) // Use top 5 keywords
      })
    } catch (error) {
      // Fallback to regular search if AI fails
      console.warn('AI search failed, falling back to regular search:', error)
      return await this.getAssets({ search: query })
    }
  }
}

// Project Services
export const projectService = {
  async getUserProjects(userId) {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select(`
          *,
          project_assets (
            asset_id,
            added_at,
            assets (*)
          )
        `)
        .eq('user_id', userId)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      return data
    } catch (error) {
      handleApiError(error, 'getUserProjects')
    }
  },

  async createProject(userId, projectData) {
    try {
      const { data, error } = await supabase
        .from('projects')
        .insert([{
          user_id: userId,
          project_name: projectData.name,
          description: projectData.description,
          metadata: projectData.metadata || {}
        }])
        .select()
        .single()
      
      if (error) throw error
      return data
    } catch (error) {
      handleApiError(error, 'createProject')
    }
  },

  async updateProject(projectId, updates) {
    try {
      const { data, error } = await supabase
        .from('projects')
        .update(updates)
        .eq('project_id', projectId)
        .select()
        .single()
      
      if (error) throw error
      return data
    } catch (error) {
      handleApiError(error, 'updateProject')
    }
  },

  async deleteProject(projectId) {
    try {
      const { error } = await supabase
        .from('projects')
        .update({ status: 'deleted' })
        .eq('project_id', projectId)
      
      if (error) throw error
    } catch (error) {
      handleApiError(error, 'deleteProject')
    }
  },

  async addAssetToProject(projectId, assetId, agreementId = null) {
    try {
      const { data, error } = await supabase
        .from('project_assets')
        .insert([{
          project_id: projectId,
          asset_id: assetId,
          agreement_id: agreementId
        }])
        .select()
        .single()
      
      if (error) throw error
      return data
    } catch (error) {
      handleApiError(error, 'addAssetToProject')
    }
  },

  async removeAssetFromProject(projectId, assetId) {
    try {
      const { error } = await supabase
        .from('project_assets')
        .delete()
        .eq('project_id', projectId)
        .eq('asset_id', assetId)
      
      if (error) throw error
    } catch (error) {
      handleApiError(error, 'removeAssetFromProject')
    }
  }
}

// License Services
export const licenseService = {
  async createLicenseAgreement(userId, assetId, projectId, terms, cost = 0) {
    try {
      const { data, error } = await supabase
        .from('license_agreements')
        .insert([{
          user_id: userId,
          asset_id: assetId,
          project_id: projectId,
          terms,
          cost,
          status: cost > 0 ? 'pending' : 'active'
        }])
        .select()
        .single()
      
      if (error) throw error
      return data
    } catch (error) {
      handleApiError(error, 'createLicenseAgreement')
    }
  },

  async getUserLicenses(userId) {
    try {
      const { data, error } = await supabase
        .from('license_agreements')
        .select(`
          *,
          assets (*),
          projects (project_name)
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      return data
    } catch (error) {
      handleApiError(error, 'getUserLicenses')
    }
  },

  async requestCustomLicense(userId, requestData) {
    try {
      const { data, error } = await supabase
        .from('licensing_requests')
        .insert([{
          user_id: userId,
          asset_title: requestData.assetTitle,
          asset_description: requestData.assetDescription,
          asset_url: requestData.assetUrl,
          licensor_contact: requestData.licensorContact,
          requested_terms: requestData.requestedTerms
        }])
        .select()
        .single()
      
      if (error) throw error
      return data
    } catch (error) {
      handleApiError(error, 'requestCustomLicense')
    }
  }
}

// Payment Services
export const paymentService = {
  async createSubscription(userId, priceId) {
    try {
      // This would typically be handled by a backend endpoint
      // For demo purposes, we'll simulate the process
      
      const { data: user } = await supabase
        .from('users')
        .select('stripe_customer_id')
        .eq('user_id', userId)
        .single()
      
      let customerId = user?.stripe_customer_id
      
      if (!customerId) {
        // Create Stripe customer (this should be done on backend)
        // For demo, we'll just generate a mock customer ID
        customerId = `cus_mock_${Date.now()}`
        
        await supabase
          .from('users')
          .update({ stripe_customer_id: customerId })
          .eq('user_id', userId)
      }
      
      // In production, this would create a Stripe subscription
      const mockSubscriptionId = `sub_mock_${Date.now()}`
      
      // Update user subscription
      const tierMap = {
        'price_creator_monthly': 'creator',
        'price_pro_monthly': 'pro'
      }
      
      await supabase
        .from('users')
        .update({
          subscription_tier: tierMap[priceId] || 'free',
          stripe_subscription_id: mockSubscriptionId
        })
        .eq('user_id', userId)
      
      return { subscriptionId: mockSubscriptionId }
    } catch (error) {
      handleApiError(error, 'createSubscription')
    }
  },

  async cancelSubscription(userId) {
    try {
      await supabase
        .from('users')
        .update({
          subscription_tier: 'free',
          stripe_subscription_id: null
        })
        .eq('user_id', userId)
    } catch (error) {
      handleApiError(error, 'cancelSubscription')
    }
  }
}

// Attribution Services
export const attributionService = {
  async getAttributionTemplates(userId = null, platform = null) {
    try {
      let query = supabase
        .from('attribution_templates')
        .select('*')
        .or(`is_public.eq.true${userId ? `,user_id.eq.${userId}` : ''}`)
      
      if (platform) {
        query = query.eq('platform', platform)
      }
      
      const { data, error } = await query.order('is_default', { ascending: false })
      
      if (error) throw error
      return data
    } catch (error) {
      handleApiError(error, 'getAttributionTemplates')
    }
  },

  async createAttributionTemplate(userId, templateData) {
    try {
      const { data, error } = await supabase
        .from('attribution_templates')
        .insert([{
          user_id: userId,
          name: templateData.name,
          platform: templateData.platform,
          template_text: templateData.templateText,
          is_public: templateData.isPublic || false
        }])
        .select()
        .single()
      
      if (error) throw error
      return data
    } catch (error) {
      handleApiError(error, 'createAttributionTemplate')
    }
  },

  generateAttribution(assets, template) {
    return assets.map(asset => {
      let attribution = template.template_text
      attribution = attribution.replace(/\{title\}/g, asset.title)
      attribution = attribution.replace(/\{licensor\}/g, asset.licensor)
      attribution = attribution.replace(/\{license\}/g, asset.license_terms)
      attribution = attribution.replace(/\{url\}/g, asset.url)
      return attribution
    }).join('\n\n')
  }
}

// Analytics Services
export const analyticsService = {
  async logAction(userId, assetId, action, metadata = {}) {
    try {
      const { error } = await supabase
        .from('usage_analytics')
        .insert([{
          user_id: userId,
          asset_id: assetId,
          action,
          metadata
        }])
      
      if (error) throw error
    } catch (error) {
      // Don't throw errors for analytics, just log them
      console.warn('Analytics logging failed:', error)
    }
  },

  async getUserAnalytics(userId, dateRange = 30) {
    try {
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - dateRange)
      
      const { data, error } = await supabase
        .from('usage_analytics')
        .select('*')
        .eq('user_id', userId)
        .gte('created_at', startDate.toISOString())
        .order('created_at', { ascending: false })
      
      if (error) throw error
      return data
    } catch (error) {
      handleApiError(error, 'getUserAnalytics')
    }
  }
}

// Pinata Services (for IPFS storage)
export const pinataService = {
  async uploadMetadata(metadata) {
    try {
      const response = await fetch(`${pinataConfig.baseUrl}/pinning/pinJSONToIPFS`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'pinata_api_key': pinataConfig.apiKey,
          'pinata_secret_api_key': pinataConfig.secretKey
        },
        body: JSON.stringify({
          pinataContent: metadata,
          pinataMetadata: {
            name: `asset-metadata-${Date.now()}`
          }
        })
      })
      
      if (!response.ok) throw new Error('Failed to upload to IPFS')
      
      const data = await response.json()
      return data.IpfsHash
    } catch (error) {
      handleApiError(error, 'uploadMetadata')
    }
  },

  async getMetadata(ipfsHash) {
    try {
      const response = await fetch(`https://gateway.pinata.cloud/ipfs/${ipfsHash}`)
      if (!response.ok) throw new Error('Failed to fetch from IPFS')
      
      return await response.json()
    } catch (error) {
      handleApiError(error, 'getMetadata')
    }
  }
}
