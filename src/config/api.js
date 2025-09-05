// API Configuration for RemixRights Hub
import { createClient } from '@supabase/supabase-js'
import { loadStripe } from '@stripe/stripe-js'
import OpenAI from 'openai'

// Environment variables (these would be set in production)
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co'
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key'
const STRIPE_PUBLISHABLE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_your-key'
const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY || 'sk-your-key'
const PINATA_API_KEY = import.meta.env.VITE_PINATA_API_KEY || 'your-pinata-key'
const PINATA_SECRET_KEY = import.meta.env.VITE_PINATA_SECRET_KEY || 'your-pinata-secret'

// Supabase client
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// Stripe client
export const stripe = loadStripe(STRIPE_PUBLISHABLE_KEY)

// OpenAI client
export const openai = new OpenAI({
  apiKey: OPENAI_API_KEY,
  dangerouslyAllowBrowser: true // Note: In production, OpenAI calls should be made from backend
})

// Pinata configuration
export const pinataConfig = {
  apiKey: PINATA_API_KEY,
  secretKey: PINATA_SECRET_KEY,
  baseUrl: 'https://api.pinata.cloud'
}

// API endpoints
export const API_ENDPOINTS = {
  // Supabase endpoints
  users: '/users',
  assets: '/assets',
  projects: '/projects',
  licenseAgreements: '/license_agreements',
  
  // Stripe endpoints
  createSubscription: '/api/stripe/create-subscription',
  updateSubscription: '/api/stripe/update-subscription',
  cancelSubscription: '/api/stripe/cancel-subscription',
  
  // OpenAI endpoints
  generateDescription: '/api/openai/generate-description',
  semanticSearch: '/api/openai/semantic-search',
  
  // Pinata endpoints
  uploadMetadata: '/api/pinata/upload-metadata',
  getMetadata: '/api/pinata/get-metadata'
}

// Subscription tiers configuration
export const SUBSCRIPTION_TIERS = {
  free: {
    id: 'free',
    name: 'Free',
    price: 0,
    features: [
      'Limited access to free assets',
      'Basic attribution tools',
      'Up to 3 projects'
    ],
    limits: {
      projects: 3,
      licensesPerMonth: 0,
      assetAccess: 'free-only'
    }
  },
  creator: {
    id: 'creator',
    name: 'Creator',
    price: 19,
    stripePriceId: 'price_creator_monthly',
    features: [
      'Full library access',
      '10 licenses per month',
      'Advanced attribution tools',
      'Unlimited projects',
      'Priority support'
    ],
    limits: {
      projects: -1, // unlimited
      licensesPerMonth: 10,
      assetAccess: 'full-library'
    }
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    price: 49,
    stripePriceId: 'price_pro_monthly',
    features: [
      'Everything in Creator',
      'Unlimited licenses',
      'Custom licensing requests',
      'API access',
      'White-label attribution',
      'Dedicated support'
    ],
    limits: {
      projects: -1, // unlimited
      licensesPerMonth: -1, // unlimited
      assetAccess: 'full-library-plus'
    }
  }
}
