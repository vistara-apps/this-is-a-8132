// Authentication Context for RemixRights Hub
import React, { createContext, useContext, useEffect, useState } from 'react'
import { authService } from '../services/api.js'
import { supabase } from '../config/api.js'
import toast from 'react-hot-toast'

const AuthContext = createContext({})

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [session, setSession] = useState(null)

  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession()
        if (error) throw error
        
        setSession(session)
        
        if (session?.user) {
          const userData = await authService.getCurrentUser()
          setUser(userData)
        }
      } catch (error) {
        console.error('Error getting initial session:', error)
      } finally {
        setLoading(false)
      }
    }

    getInitialSession()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session)
        
        if (session?.user) {
          try {
            const userData = await authService.getCurrentUser()
            setUser(userData)
          } catch (error) {
            console.error('Error getting user data:', error)
            setUser(null)
          }
        } else {
          setUser(null)
        }
        
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const signUp = async (email, password, userData = {}) => {
    try {
      setLoading(true)
      const result = await authService.signUp(email, password, userData)
      
      if (result.user && !result.user.email_confirmed_at) {
        toast.success('Please check your email to confirm your account')
      } else {
        toast.success('Account created successfully!')
      }
      
      return result
    } catch (error) {
      toast.error(error.message || 'Failed to create account')
      throw error
    } finally {
      setLoading(false)
    }
  }

  const signIn = async (email, password) => {
    try {
      setLoading(true)
      const result = await authService.signIn(email, password)
      toast.success('Welcome back!')
      return result
    } catch (error) {
      toast.error(error.message || 'Failed to sign in')
      throw error
    } finally {
      setLoading(false)
    }
  }

  const signOut = async () => {
    try {
      setLoading(true)
      await authService.signOut()
      setUser(null)
      setSession(null)
      toast.success('Signed out successfully')
    } catch (error) {
      toast.error(error.message || 'Failed to sign out')
      throw error
    } finally {
      setLoading(false)
    }
  }

  const updateProfile = async (updates) => {
    try {
      if (!user) throw new Error('No user logged in')
      
      const { error } = await supabase
        .from('users')
        .update(updates)
        .eq('user_id', user.id)
      
      if (error) throw error
      
      // Refresh user data
      const userData = await authService.getCurrentUser()
      setUser(userData)
      
      toast.success('Profile updated successfully')
    } catch (error) {
      toast.error(error.message || 'Failed to update profile')
      throw error
    }
  }

  const updateSubscription = async (tier) => {
    try {
      if (!user) throw new Error('No user logged in')
      
      await updateProfile({ subscription_tier: tier })
      toast.success(`Subscription updated to ${tier}`)
    } catch (error) {
      toast.error(error.message || 'Failed to update subscription')
      throw error
    }
  }

  const resetPassword = async (email) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`
      })
      
      if (error) throw error
      
      toast.success('Password reset email sent')
    } catch (error) {
      toast.error(error.message || 'Failed to send reset email')
      throw error
    }
  }

  const updatePassword = async (newPassword) => {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      })
      
      if (error) throw error
      
      toast.success('Password updated successfully')
    } catch (error) {
      toast.error(error.message || 'Failed to update password')
      throw error
    }
  }

  // Helper functions
  const isAuthenticated = !!user && !!session
  
  const hasSubscription = (tier = null) => {
    if (!user?.profile) return false
    if (!tier) return user.profile.subscription_tier !== 'free'
    return user.profile.subscription_tier === tier
  }
  
  const canAccessFeature = (feature) => {
    if (!user?.profile) return false
    
    const tier = user.profile.subscription_tier
    
    switch (feature) {
      case 'unlimited_projects':
        return tier === 'creator' || tier === 'pro'
      case 'unlimited_licenses':
        return tier === 'pro'
      case 'custom_licensing':
        return tier === 'pro'
      case 'api_access':
        return tier === 'pro'
      case 'priority_support':
        return tier === 'creator' || tier === 'pro'
      default:
        return true
    }
  }
  
  const getRemainingLicenses = () => {
    if (!user?.profile) return 0
    
    const tier = user.profile.subscription_tier
    
    switch (tier) {
      case 'free':
        return 0
      case 'creator':
        // In a real app, you'd track usage and calculate remaining
        return 10
      case 'pro':
        return -1 // unlimited
      default:
        return 0
    }
  }

  const value = {
    // State
    user,
    session,
    loading,
    
    // Auth methods
    signUp,
    signIn,
    signOut,
    updateProfile,
    updateSubscription,
    resetPassword,
    updatePassword,
    
    // Helper methods
    isAuthenticated,
    hasSubscription,
    canAccessFeature,
    getRemainingLicenses
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
